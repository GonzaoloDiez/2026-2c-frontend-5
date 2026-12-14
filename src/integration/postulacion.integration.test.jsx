import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { SesionProvider } from '../context/SesionContext.jsx'
import { api } from '../services/api.js'
import { instalarBackFalso, TOKEN, USUARIO } from './backFalso.js'

// Test de INTEGRACIÓN del front: la app completa (rutas, sesión, pantallas, services y axios con
// sus interceptores). Lo único simulado es el transporte HTTP (ver backFalso.js).
//
// Caso: una visita entra a un proyecto, ingresa y se postula a un perfil.

const renderApp = (ruta) =>
    render(
        <MemoryRouter initialEntries={[ruta]}>
            <SesionProvider>
                <App />
            </SesionProvider>
        </MemoryRouter>
    )

const adaptadorOriginal = api.defaults.adapter

beforeEach(() => window.localStorage.clear())
afterEach(() => {
    api.defaults.adapter = adaptadorOriginal
})

describe('Integración: ingresar y postularse a un perfil', () => {
    test('una visita ingresa desde el proyecto, vuelve a él y se postula (el pedido lleva token y perfil)', async () => {
        const pedidos = instalarBackFalso()
        renderApp('/proyectos/p1')

        // 1. Visita: ve el proyecto y el botón la manda a ingresar
        expect(await screen.findByRole('heading', { level: 1, name: 'Mapa de murales' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Furgoneta' })).toBeInTheDocument()
        userEvent.click(await screen.findByRole('link', { name: 'Ingresá para postularte' }))

        // 2. Login contra el back
        expect(await screen.findByRole('heading', { level: 1, name: 'Ingresar' })).toBeInTheDocument()
        userEvent.type(screen.getByLabelText(/email/i), USUARIO.email)
        userEvent.type(screen.getByLabelText(/contraseña/i), 'clave-correcta')
        userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

        // 3. Vuelve al proyecto (no a "Mi cuenta") y se guardó la sesión
        expect(await screen.findByRole('heading', { level: 1, name: 'Mapa de murales' })).toBeInTheDocument()
        expect(JSON.parse(window.localStorage.getItem('cav.sesion')).token).toBe(TOKEN)

        // 4. Postulación: botón → diálogo → enviar
        userEvent.click(await screen.findByRole('button', { name: 'Postularme a Frontend del mapa' }))
        const dialogo = await screen.findByRole('dialog', { name: 'Postularte a este perfil' })
        userEvent.click(within(dialogo).getByRole('radio', { name: /anónima/i }))
        userEvent.click(within(dialogo).getByRole('button', { name: 'Enviar postulación' }))

        // 5. La pantalla refleja el resultado...
        expect(await screen.findByText('Tu postulación está pendiente hasta que el colectivo la revise.')).toBeInTheDocument()
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

        // ...y el pedido que salió hacia el back es el correcto
        const postulacion = pedidos.find((p) => p.metodo === 'post' && p.ruta === '/proyectos/p1/colaboraciones')
        expect(postulacion.cuerpo).toEqual({ perfilId: 'f1', colaboradorId: 'c1', anonima: true })
        expect(postulacion.authorization).toBe(`Bearer ${TOKEN}`)

        // El colectivo llega dentro del proyecto: no se pide aparte
        expect(pedidos.some((p) => p.ruta === '/colectivos/k1')).toBe(false)
    })

    test('con credenciales incorrectas muestra el error del back y no abre sesión', async () => {
        instalarBackFalso()
        renderApp('/login')

        userEvent.type(await screen.findByLabelText(/email/i), USUARIO.email)
        userEvent.type(screen.getByLabelText(/contraseña/i), 'clave-incorrecta')
        userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

        expect(await screen.findByRole('alert')).toHaveTextContent('Email o contraseña incorrectos.')
        expect(window.localStorage.getItem('cav.sesion')).toBeNull()
    })

    test('si el back responde 409 (ya se había postulado) avisa y no duplica', async () => {
        window.localStorage.setItem('cav.sesion', JSON.stringify({ token: TOKEN, usuario: USUARIO }))
        instalarBackFalso({ respuestaPostular: [409, { message: 'Ya existe una postulación.' }] })
        renderApp('/proyectos/p1')

        userEvent.click(await screen.findByRole('button', { name: 'Postularme a Frontend del mapa' }))
        userEvent.click(await screen.findByRole('button', { name: 'Enviar postulación' }))

        expect(await screen.findByText('Ya tenés una postulación para este perfil.')).toBeInTheDocument()
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    })
})
