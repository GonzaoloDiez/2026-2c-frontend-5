import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { SesionProvider } from './context/SesionContext.jsx'
import { borrarSesion, guardarSesion } from './services/sesionGuardada.js'

export const USUARIO_COLABORADORA = {
    id: 'u1',
    email: 'dami@ejemplo.org',
    rol: 'COLABORADOR',
    colectivoId: null,
    colaboradorId: 'c1'
}

export const USUARIO_COLECTIVO = {
    id: 'u2',
    email: 'furgoneta@ejemplo.org',
    rol: 'COLECTIVO',
    colectivoId: 'k1',
    colaboradorId: null
}

// Deja (o borra) la sesión guardada antes de montar: el SesionProvider la lee al iniciar.
const prepararSesion = (usuario) => {
    if (usuario) guardarSesion({ token: 'token-de-prueba', usuario })
    else borrarSesion()
}

// Un componente suelto con router y sesión (sin sesión, salvo que se pase `usuario`).
export const renderConSesion = (ui, { ruta = '/', usuario = null } = {}) => {
    prepararSesion(usuario)
    return render(
        <MemoryRouter initialEntries={[ruta]}>
            <SesionProvider>{ui}</SesionProvider>
        </MemoryRouter>
    )
}

// La app completa (rutas, layout y navbar) en `ruta`.
export const renderApp = (ruta = '/', { usuario = null } = {}) =>
    renderConSesion(<App />, { ruta, usuario })
