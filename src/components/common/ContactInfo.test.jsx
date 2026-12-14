import { screen } from '@testing-library/react'
import ContactInfo from './ContactInfo.jsx'
import { renderConSesion, USUARIO_COLABORADORA, USUARIO_COLECTIVO } from '../../testUtils.jsx'
import * as authService from '../../services/authService.js'
import { obtenerContacto } from '../../services/colaboradorasService.js'
import { ErrorApi } from '../../services/api.js'

jest.mock('../../services/authService.js')
jest.mock('../../services/colaboradorasService.js')

const LUCIA = { id: 'c9', nombreFantasia: 'lu_datos' }

const mostrarPerfil = (usuario, colaboradora = LUCIA) => {
    if (usuario) authService.obtenerMiUsuario.mockResolvedValue(usuario)
    renderConSesion(<ContactInfo colaboradora={colaboradora} />, { usuario })
}

beforeEach(() => {
    jest.resetAllMocks()
})

describe('Datos de contacto de una colaboradora', () => {
    test('un colectivo con acceso ve el mail y el teléfono que devuelve el back', async () => {
        obtenerContacto.mockResolvedValue({ mail: 'lu@ejemplo.org', numeroTelefono: '+54 11 5555-1234' })
        mostrarPerfil(USUARIO_COLECTIVO)

        expect(await screen.findByRole('link', { name: 'lu@ejemplo.org' })).toHaveAttribute('href', 'mailto:lu@ejemplo.org')
        expect(screen.getByRole('link', { name: '+54 11 5555-1234' })).toHaveAttribute('href', 'tel:+541155551234')
        expect(obtenerContacto).toHaveBeenCalledWith('c9')
        expect(screen.queryByRole('button', { name: 'Ver datos de contacto' })).not.toBeInTheDocument()
    })

    test('si el back responde 403 (sin acceso), el pedido falla y se avisa', async () => {
        obtenerContacto.mockRejectedValue(new ErrorApi('No tenés acceso al contacto de esta colaboradora', { status: 403 }))
        mostrarPerfil(USUARIO_COLECTIVO)

        expect(await screen.findByText('No tenés acceso a los datos de contacto.')).toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /@/ })).not.toBeInTheDocument()
    })

    test('sin sesión no se pide nada y se invita a ingresar', () => {
        mostrarPerfil(null)

        expect(screen.getByText(/ingresá con tu cuenta/i)).toBeInTheDocument()
        expect(obtenerContacto).not.toHaveBeenCalled()
    })

    test('la titular ve el contacto que ya incluye su perfil', async () => {
        mostrarPerfil({ ...USUARIO_COLABORADORA, colaboradorId: 'c9' }, { ...LUCIA, contacto: { mail: 'lu@ejemplo.org' } })

        expect(await screen.findByRole('link', { name: 'lu@ejemplo.org' })).toBeVisible()
        expect(obtenerContacto).not.toHaveBeenCalled()
    })

    test('otra colaboradora no ve el contacto', async () => {
        mostrarPerfil(USUARIO_COLABORADORA, { ...LUCIA, contacto: { mail: 'lu@ejemplo.org' } })

        expect(await screen.findByText('No tenés acceso a los datos de contacto.')).toBeVisible()
        expect(screen.queryByRole('link', { name: 'lu@ejemplo.org' })).not.toBeInTheDocument()
        expect(obtenerContacto).not.toHaveBeenCalled()
    })
})
