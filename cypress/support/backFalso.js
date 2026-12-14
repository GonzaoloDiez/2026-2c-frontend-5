// Back simulado para los tests E2E.
//
// Por qué simulado: el back real vive en Render (plan gratuito: arranca en frío y tarda) y guarda
// datos en una base compartida, así que un test contra él sería lento y cambiaría de resultado.
// Con cy.intercept el test valida TODO el front (rutas, sesión, pantallas, axios) de forma
// determinista, y además permite comprobar qué pedidos salen hacia el back.

const REACT = { codigo: 'react', titulo: 'React' }

const COLECTIVO = {
    id: 'k1',
    nombre: 'Furgoneta',
    descripcion: 'Arte urbano',
    tipo: 'ASOCIACION_BARRIAL',
    ubicacion: { tipo: 'CIUDAD_BARRIO', texto: 'La Plata' },
}

const PROYECTO = {
    id: 'p1',
    titulo: 'Mapa de murales',
    descripcion: 'Un mapa con los murales del barrio',
    colectivoId: 'k1',
    // Como el back: el colectivo viene poblado en el proyecto (no hace falta pedirlo aparte).
    colectivo: COLECTIVO,
    estado: 'VIGENTE',
    perfiles: [
        {
            id: 'f1',
            descripcion: 'Frontend del mapa',
            habilidadesRequeridas: [REACT],
            habilidadesOpcionales: [],
            tipoCompromiso: { cantidad: 10, tipo: 'HORAS_SEMANALES' },
            modalidadesColaboracion: ['GRATUITA'],
            limiteColaboraciones: 2,
            busquedaAbierta: true,
            abiertaHasta: null,
        },
    ],
}

const USUARIO = { rol: 'COLABORADOR', colaboradorId: 'c1', email: 'dami@ejemplo.org' }
const TOKEN = 'token-e2e'

const pagina = (items, extra = {}) => ({ items, page: 1, limit: 10, total: items.length, totalPages: 1, ...extra })
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }

// Registra las rutas del back que usa el flujo. Cada ruta tiene alias (@login, @postular...)
// para poder esperarla y revisar el pedido.
Cypress.Commands.add('simularBack', () => {
    const url = new URL(Cypress.env('API_URL'))
    const hostname = url.hostname
    // url.port es '' cuando no hay puerto explícito (https://algo.onrender.com): en ese caso no se filtra por puerto.
    const puerto = url.port ? { port: Number(url.port) } : {}
    // Matcher por host + ruta (ignora el query string). Así no se confunde con las rutas del front
    // (por ejemplo /proyectos/p1 también es una URL de página).
    const en = (method, pathname) => ({ method, hostname, ...puerto, pathname })
    const json = (body, statusCode = 200) => ({ statusCode, body, headers: CORS })

    // Preflight de CORS (el pedido lleva Authorization y Content-Type: application/json)
    cy.intercept({ method: 'OPTIONS', hostname, ...puerto }, { statusCode: 204, headers: CORS })

    // Pantallas públicas
    cy.intercept(en('GET', '/proyectos'), json(pagina([PROYECTO]))).as('proyectos')
    cy.intercept(en('GET', '/proyectos/p1'), json(PROYECTO)).as('proyecto')
    cy.intercept(en('GET', '/proyectos/p1/colaboraciones'), json(pagina([])))
    cy.intercept(en('GET', '/proyectos/p1/logros'), json(pagina([])))
    cy.intercept(en('GET', '/colectivos'), json(pagina([COLECTIVO])))
    cy.intercept(en('GET', '/proyectos/filtros'), json({ habilidades: [REACT], ubicaciones: [COLECTIVO.ubicacion] }))
    cy.intercept(en('GET', '/colectivos/k1'), json(COLECTIVO))
    cy.intercept(en('GET', '/habilidades'), json(pagina([REACT])))

    // Sesión
    cy.intercept(en('POST', '/auth/login'), (req) => {
        req.reply(
            req.body.password === 'clave-correcta'
                ? json({ token: TOKEN, usuario: USUARIO })
                : json({ message: 'Email o contraseña incorrectos.' }, 401)
        )
    }).as('login')
    cy.intercept(en('GET', '/auth/me'), json(USUARIO))

    // Datos de la colaboradora con sesión
    cy.intercept(en('GET', '/colaboradores/c1'), json({ id: 'c1', habilidades: [REACT] }))
    cy.intercept(en('GET', '/colaboradores/c1/postulaciones'), json(pagina([])))
    cy.intercept(en('GET', '/colaboradores/c1/mensajes'), json(pagina([], { noLeidas: 0 })))
    cy.intercept(en('GET', '/colaboradores/c1/notificaciones'), json(pagina([], { noLeidas: 0 })))

    // Acción bajo prueba
    cy.intercept(en('POST', '/proyectos/p1/colaboraciones'), (req) => {
        req.reply(json({ id: 'col-nueva', perfilId: req.body.perfilId, estado: 'PENDIENTE' }, 201))
    }).as('postular')
})
