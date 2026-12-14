const PROYECTO_APTO = 'ProyectoTestBackend'
const PROYECTO_NO_APTO = 'ProyectoTestFrontend'
const PERFIL_APTO = 'backendero'

const urlApi = (ruta) => new URL(ruta, Cypress.env('API_URL')).href
const credenciales = (rol) => ({
    email: Cypress.env('E2E_EMAIL_' + rol),
    password: Cypress.env('E2E_PASSWORD_' + rol),
})

const espiar = (method, pathname, alias) =>
    cy.intercept({ method, hostname: new URL(urlApi('/')).hostname, pathname }).as(alias)

const buscarProyecto = (titulo) => {
    cy.intercept({ method: 'GET', hostname: new URL(urlApi('/')).hostname, pathname: '/proyectos', query: { q: titulo } })
        .as('buscarProyecto')
    cy.contains('nav[aria-label="Navegación principal"] a', 'Proyectos').click()
    cy.location('pathname').should('eq', '/proyectos')
    cy.get('h1').should('contain', 'Proyectos')
    cy.get('form[aria-label="Buscar proyectos"] input[name="q"]').type(titulo + '{enter}')
    cy.wait('@buscarProyecto').its('response.statusCode').should('be.oneOf', [200, 304])
    cy.get('a[aria-label="Ver proyecto ' + titulo + '"]').should('be.visible').click()
    cy.location('pathname').should('match', /^\/proyectos\/[a-f0-9]+$/)
}

const ingresar = ({ email, password }) => {
    cy.get('input[name="email"]').type(email)
    cy.get('input[name="password"]').type(password, { log: false })
    cy.contains('button', /^Ingresar$/).click()
    cy.wait('@login').its('response.statusCode').should('eq', 200)
}

const postularse = () => {
    cy.get('button[aria-label^="Postularme"]').click()
    cy.get('[role="dialog"]').within(() => {
        cy.contains('Postularte a este perfil').should('be.visible')
        cy.contains('label', 'Anónima').click()
        cy.contains('button', 'Enviar postulación').click()
    })
}

describe('Postulaciones contra el backend real', () => {
    let postulacionCreada

    before(() => {
        // El primer pedido puede demorar si Render todavía está arrancando.
        cy.request({ url: urlApi('/health'), timeout: 120000, retryOnStatusCodeFailure: true })
            .its('body.status').should('eq', 'ok')
    })

    beforeEach(() => {
        postulacionCreada = null
        espiar('POST', '/auth/login', 'login')
        espiar('POST', /^\/proyectos\/[^/]+\/colaboraciones$/, 'postular')
        espiar('PATCH', /^\/colaboraciones\/[^/]+\/estado$/, 'cambiarEstado')
    })

    const sesionColaboradora = () => cy.request({
        method: 'POST',
        url: urlApi('/auth/login'),
        body: credenciales('COLABORADOR'),
        log: false,
    }).its('body')

    afterEach(() => {
        // Si se interrumpió un flujo después del alta, retiramos solo su propia postulación.
        if (!postulacionCreada) return
        sesionColaboradora().then(({ token, usuario }) => {
            cy.request({
                method: 'PATCH',
                url: urlApi('/colaboraciones/' + postulacionCreada + '/estado'),
                headers: { Authorization: 'Bearer ' + token },
                body: { estado: 'DESANOTADA', colaboradorId: usuario.colaboradorId },
                log: false,
            }).its('status').should('eq', 200)
        })
    })

    const verificarCambio = (estado) => cy.wait('@cambiarEstado').then(({ request, response }) => {
        expect(new URL(request.url).pathname).to.eq('/colaboraciones/' + postulacionCreada + '/estado')
        expect(request.headers.authorization).to.match(/^Bearer .+/)
        expect(request.body).to.include({ estado })
        expect(response.statusCode).to.eq(200)
        if (estado === 'DESANOTADA') postulacionCreada = null
    })

    it('una visita encuentra un proyecto, corrige el login, se postula en forma anónima y después se da de baja', () => {
        const datos = credenciales('COLABORADOR')

        cy.visit('/')
        buscarProyecto(PROYECTO_APTO)
        cy.location('pathname').as('rutaProyecto', { type: 'static' })
        cy.get('h1').should('contain', PROYECTO_APTO)
        cy.contains(PERFIL_APTO).should('be.visible')

        cy.contains('a', 'Ingresá para postularte').click()
        cy.location('pathname').should('eq', '/login')
        cy.get('[role="status"]').should('contain', 'Ingresá para ver esa página.')

        cy.get('input[name="email"]').type(datos.email)
        cy.get('input[name="password"]').type('clave-incorrecta-e2e')
        cy.contains('button', /^Ingresar$/).click()
        cy.wait('@login').its('response.statusCode').should('eq', 401)
        cy.get('[role="alert"]').should('be.visible')
        cy.location('pathname').should('eq', '/login')
        cy.window().its('localStorage').invoke('getItem', 'cav.sesion').should('be.null')

        cy.get('input[name="email"]').clear()
        cy.get('input[name="password"]').clear()
        ingresar(datos)
        cy.get('@rutaProyecto').then((ruta) => cy.location('pathname').should('eq', ruta))
        cy.window().then((ventana) => {
            const sesion = JSON.parse(ventana.localStorage.getItem('cav.sesion'))
            expect(sesion.token).to.be.a('string').and.have.length.greaterThan(0)
        })
        cy.contains('button', 'Salir').should('be.visible')

        postularse()
        cy.wait('@postular').then(({ request, response }) => {
            expect(response.statusCode).to.eq(201)
            postulacionCreada = response.body.id
            expect(request.headers.authorization).to.match(/^Bearer .+/)
            expect(request.body).to.include({ anonima: true })
            expect(request.body.perfilId).to.be.a('string').and.have.length.greaterThan(0)
        })
        cy.get('[role="dialog"]').should('not.exist')
        cy.contains('Tu postulación está pendiente hasta que el colectivo la revise.').should('be.visible')

        cy.contains('nav[aria-label="Navegación principal"] a', 'Mis colaboraciones').click()
        cy.location('pathname').should('eq', '/mis-colaboraciones')
        cy.get('button[aria-label="Darme de baja de ' + PROYECTO_APTO + '"]').click()
        cy.get('[role="dialog"]').contains('button', 'Darme de baja').click()
        verificarCambio('DESANOTADA')
        cy.contains('Listo, te diste de baja.').should('be.visible')
    })

    it('impide postularse a un perfil si le faltan habilidades', () => {
        cy.visit('/login')
        ingresar(credenciales('COLABORADOR'))
        buscarProyecto(PROYECTO_NO_APTO)

        postularse()
        cy.wait('@postular').then(({ response }) => {
            if (response.statusCode === 201) postulacionCreada = response.body.id
            expect(response.statusCode).to.eq(400)
        })
        cy.get('[role="dialog"]').within(() => {
            cy.contains('El colaborador no tiene las habilidades requeridas del perfil').should('be.visible')
            cy.contains('button', 'Cancelar').click()
        })
    })

    it('un colectivo acepta su postulación anónima y después desasocia a esa misma colaboradora', () => {
        // Prepara su propia postulación por HTTP, para poder correr este caso por separado.
        cy.request({ url: urlApi('/proyectos'), qs: { q: PROYECTO_APTO } }).then(({ body }) => {
            const proyecto = body.items.find(({ titulo }) => titulo === PROYECTO_APTO)
            expect(proyecto, PROYECTO_APTO + ' precargado').to.exist
            const perfil = proyecto.perfiles.find(({ descripcion }) => descripcion === PERFIL_APTO)
            expect(perfil, 'perfil precargado: ' + PERFIL_APTO).to.exist

            sesionColaboradora().then(({ token, usuario }) => {
                cy.request({
                    method: 'POST',
                    url: urlApi('/proyectos/' + proyecto.id + '/colaboraciones'),
                    headers: { Authorization: 'Bearer ' + token },
                    body: { perfilId: perfil.id, colaboradorId: usuario.colaboradorId, anonima: true },
                    log: false,
                }).then(({ status, body }) => {
                    expect(status).to.eq(201)
                    postulacionCreada = body.id
                })
            })
        })

        cy.visit('/login')
        ingresar(credenciales('COLECTIVO'))
        cy.contains('nav[aria-label="Navegación principal"] a', 'Mi panel').click()
        cy.get('a[aria-label="Gestionar ' + PROYECTO_APTO + '"]').click()
        cy.contains('h1', PROYECTO_APTO).should('be.visible')

        cy.then(() => {
            const tarjeta = '#postulacion-' + postulacionCreada
            cy.get('section[aria-label="Pendientes"] ' + tarjeta).within(() => {
                cy.contains('Contribución anónima').should('be.visible')
                cy.contains('button', 'Ver más').click()
                cy.get('button[aria-label="Aceptar a Contribución anónima"]').click()
            })
            verificarCambio('ACEPTADA')

            cy.get('section[aria-label="Aceptadas"] ' + tarjeta)
                .find('button[aria-label^="Desasociar a "]').click()
            cy.get('[role="dialog"]').within(() => {
                cy.contains('¿Desasociar del proyecto?').should('be.visible')
                cy.contains('button', 'Desasociar').click()
            })
            verificarCambio('DESANOTADA')
            cy.get('section[aria-label="Dadas de baja"] ' + tarjeta).should('be.visible')
        })
    })
})
