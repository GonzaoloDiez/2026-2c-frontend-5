import { screen } from '@testing-library/react'
import { usuarioDePrueba } from '../../testInteracciones.js'
import Login from './Login.jsx'
import { renderConSesion } from '../../testUtils.jsx'
import * as authService from '../../services/authService.js'
import { ErrorApi } from '../../services/api.js'

jest.mock('../../services/authService.js')

const renderLogin = () => renderConSesion(<Login />)

describe('Login', () => {
    test('muestra el formulario con los campos etiquetados y el foco en el título', () => {
        renderLogin()

        expect(screen.getByRole('heading', { level: 1, name: 'Ingresar' })).toHaveFocus()
        expect(screen.getByRole('group', { name: 'Tu cuenta' })).toBeInTheDocument()
        expect(screen.getByLabelText(/email/i)).toHaveAttribute('type', 'email')
        expect(screen.getByLabelText(/contraseña/i)).toHaveAttribute('type', 'password')
        expect(screen.getByRole('link', { name: 'Crear una cuenta' })).toHaveAttribute('href', '/sign-up')
    })

    test('sin datos marca los dos campos y enfoca el primero', async () => {
        renderLogin()

        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Ingresar' }))

        const email = screen.getByLabelText(/email/i)
        expect(email).toHaveAttribute('aria-invalid', 'true')
        expect(email).toHaveAccessibleDescription(/ingresá tu email/i)
        expect(screen.getByLabelText(/contraseña/i)).toHaveAccessibleDescription(/ingresá tu contraseña/i)
        expect(email).toHaveFocus()
    })

    test('un email mal escrito se marca y el error desaparece al corregirlo', async () => {
        renderLogin()
        const email = screen.getByLabelText(/email/i)

        await usuarioDePrueba.type(email, 'dami-sin-arroba')
        await usuarioDePrueba.type(screen.getByLabelText(/contraseña/i), 'una-clave')
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Ingresar' }))

        expect(email).toHaveAccessibleDescription(/nombre@dominio.org/)
        await usuarioDePrueba.type(email, '@ejemplo.org')
        expect(email).not.toHaveAttribute('aria-invalid')
    })

    test('con los datos completos intenta ingresar y muestra el error del back', async () => {
        authService.iniciarSesion.mockRejectedValue(
            new ErrorApi('Email o contraseña incorrectos', { status: 401 })
        )
        renderLogin()

        await usuarioDePrueba.type(screen.getByLabelText(/email/i), 'dami@ejemplo.org')
        await usuarioDePrueba.type(screen.getByLabelText(/contraseña/i), 'una-clave')
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Ingresar' }))

        expect(await screen.findByRole('alert')).toHaveTextContent(/email o contraseña incorrectos/i)
        expect(authService.iniciarSesion).toHaveBeenCalledWith({ email: 'dami@ejemplo.org', password: 'una-clave' })
    })
})
