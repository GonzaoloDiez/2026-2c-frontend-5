import { screen, within } from '@testing-library/react'
import { usuarioDePrueba } from '../testInteracciones.js'
import { renderApp, USUARIO_COLABORADORA } from '../testUtils.jsx'
import * as authService from '../services/authService.js'
import * as perfilService from '../services/perfilService.js'
import * as habilidadService from '../services/habilidadService.js'
import { ErrorApi } from '../services/api.js'
import { leerSesion } from '../services/sesionGuardada.js'
import { act } from 'react'

jest.mock('../services/authService.js')
jest.mock('../services/perfilService.js')
jest.mock('../services/habilidadService.js')
// Contadores de no leídos del navbar: sin back en los tests.
jest.mock('../services/mensajesService.js')
jest.mock('../services/notificacionesService.js')

// Para disparar "a mano" el aviso de sesión vencida que da el interceptor de api.js.
jest.mock('../services/api.js', () => {
    const real = jest.requireActual('../services/api.js')
    let manejador = () => {}
    return {
        ...real,
        cuandoExpireLaSesion: (nuevo) => {
            manejador = nuevo
        },
        __expirar: () => manejador()
    }
})

jest.mock('../services/proyectosService', () => ({
    obtenerBusquedasAbiertas: () => Promise.resolve([]),
    obtenerPaginaDeProyectos: () => Promise.resolve({ items: [], total: 0 }),
}))

jest.mock('../services/filtrosService', () => ({
    obtenerOpcionesDeFiltros: () => Promise.resolve({ habilidades: [], ubicaciones: [] })
}))

// La barra superior (el AppBar tiene aria-label con el nombre del sitio).
const navbar = () => within(screen.getByRole('banner', { name: 'Código a Voluntad' }))

beforeEach(() => {
    localStorage.clear()
    jest.resetAllMocks()
    habilidadService.obtenerHabilidades.mockResolvedValue([])
    require('../services/mensajesService.js').contarNoLeidos.mockResolvedValue(0)
    require('../services/notificacionesService.js').contarNotificacionesNoLeidas.mockResolvedValue(0)
    perfilService.obtenerMiCuenta.mockResolvedValue({
        usuario: USUARIO_COLABORADORA,
        colaboradora: { id: 'c1', nombreFantasia: 'dami_dev', habilidades: [] },
        contacto: null
    })
})

describe('Sesión y navbar', () => {
    test('sin sesión, el navbar ofrece ingresar y crear cuenta', async () => {
        renderApp('/')

        expect(navbar().getByRole('link', { name: 'Ingresar' })).toHaveAttribute('href', '/login')
        expect(navbar().getByRole('link', { name: 'Crear cuenta' })).toHaveAttribute('href', '/sign-up')
        expect(navbar().queryByRole('button', { name: 'Salir' })).not.toBeInTheDocument()
        expect(await screen.findByText(/por ahora no hay búsquedas abiertas/i)).toBeInTheDocument()
    })

    test('el link de la página actual queda marcado', async () => {
        renderApp('/proyectos')

        expect(navbar().getByRole('link', { name: 'Proyectos' })).toHaveAttribute('aria-current', 'page')
        expect(navbar().getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current')
        expect(await screen.findByText('Todavía no hay proyectos publicados.')).toBeInTheDocument()
    })

    test('con sesión guardada, la verifica con el back y muestra la cuenta', async () => {
        authService.obtenerMiUsuario.mockResolvedValue(USUARIO_COLABORADORA)
        renderApp('/', { usuario: USUARIO_COLABORADORA })

        expect(navbar().getByRole('link', { name: /mi cuenta: dami@ejemplo.org \(colaboradora\)/i })).toHaveAttribute(
            'href',
            '/mi-cuenta'
        )
        expect(navbar().getByRole('link', { name: 'Mensajes' })).toHaveAttribute('href', '/mensajes')
        expect(navbar().getByRole('link', { name: 'Notificaciones' })).toHaveAttribute('href', '/notificaciones')
        expect(authService.obtenerMiUsuario).toHaveBeenCalled()
        expect(navbar().getByRole('button', { name: 'Salir' })).toBeInTheDocument()
        expect(await screen.findByText(/por ahora no hay búsquedas abiertas/i)).toBeInTheDocument()
    })

    test('"Salir" cierra la sesión, borra la guardada y vuelve al inicio', async () => {
        authService.obtenerMiUsuario.mockResolvedValue(USUARIO_COLABORADORA)
        renderApp('/mi-cuenta', { usuario: USUARIO_COLABORADORA })
        await screen.findByRole('heading', { level: 1, name: 'Mi cuenta' })

        await usuarioDePrueba.click(navbar().getByRole('button', { name: 'Salir' }))

        expect(navbar().getByRole('link', { name: 'Ingresar' })).toBeInTheDocument()
        expect(screen.queryByRole('heading', { level: 1, name: 'Mi cuenta' })).not.toBeInTheDocument()
        expect(leerSesion()).toBeNull()
    })

    test('si el token guardado ya no vale, la sesión se cierra', async () => {
        authService.obtenerMiUsuario.mockImplementation(() => {
            // Lo que hace el interceptor ante un 401 con token.
            require('../services/api.js').__expirar()
            return Promise.reject(new ErrorApi('La sesión venció', { status: 401 }))
        })
        renderApp('/mi-cuenta', { usuario: USUARIO_COLABORADORA })

        expect(await screen.findByText('Tu sesión venció. Volvé a ingresar.')).toBeInTheDocument()
        expect(screen.getByRole('heading', { level: 1, name: 'Ingresar' })).toBeInTheDocument()
        expect(leerSesion()).toBeNull()
    })

    test('una sesión que vence mientras se usa la app lleva al login con el aviso', async () => {
        authService.obtenerMiUsuario.mockResolvedValue(USUARIO_COLABORADORA)
        renderApp('/mi-cuenta', { usuario: USUARIO_COLABORADORA })
        await screen.findByRole('heading', { level: 1, name: 'Mi cuenta' })

        act(() => require('../services/api.js').__expirar())

        expect(screen.getByRole('heading', { level: 1, name: 'Ingresar' })).toBeInTheDocument()
        expect(screen.getByText('Tu sesión venció. Volvé a ingresar.')).toBeInTheDocument()
    })
})
