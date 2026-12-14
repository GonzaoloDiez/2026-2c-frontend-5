import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Catalogo from './Catalogo.jsx'
import { renderConSesion } from '../../testUtils.jsx'
import * as habilidadService from '../../services/habilidadService.js'
import { ErrorApi } from '../../services/api.js'

jest.mock('../../services/habilidadService.js')

const PAGINA = {
    items: [{ codigo: 'desarrollo_web_react', titulo: 'Desarrollo Web React', descripcion: 'SPA con React' }],
    page: 1,
    totalPages: 1
}

beforeEach(() => {
    jest.resetAllMocks()
    habilidadService.obtenerPaginaDeHabilidades.mockResolvedValue(PAGINA)
})

const ingresarClave = (clave = 'clave-secreta') => {
    userEvent.type(screen.getByLabelText(/clave de mantenimiento/i), clave)
    userEvent.click(screen.getByRole('button', { name: 'Administrar' }))
}

describe('Catálogo de habilidades', () => {
    test('cualquiera lo consulta, sin opciones de edición', async () => {
        renderConSesion(<Catalogo />)

        expect(await screen.findByRole('heading', { name: 'Desarrollo Web React' })).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Nueva habilidad' })).not.toBeInTheDocument()
    })

    test('con la clave de mantenimiento se puede dar de alta una habilidad', async () => {
        habilidadService.crearHabilidad.mockResolvedValue({})
        renderConSesion(<Catalogo />)
        await screen.findByRole('heading', { name: 'Desarrollo Web React' })

        ingresarClave()
        userEvent.click(screen.getByRole('button', { name: 'Nueva habilidad' }))
        const dialogo = await screen.findByRole('dialog')
        userEvent.type(within(dialogo).getByLabelText(/título/i), 'Testing E2E con Cypress')
        userEvent.type(within(dialogo).getByLabelText(/descripción/i), 'Pruebas de punta a punta')
        userEvent.click(within(dialogo).getByRole('button', { name: 'Guardar' }))

        expect(await screen.findByText('Listo, agregaste la habilidad.')).toBeInTheDocument()
        expect(habilidadService.crearHabilidad).toHaveBeenCalledWith(
            { titulo: 'Testing E2E con Cypress', descripcion: 'Pruebas de punta a punta' },
            'clave-secreta'
        )
    })

    test('si el back rechaza la clave, vuelve a pedirla', async () => {
        habilidadService.eliminarHabilidad.mockRejectedValue(new ErrorApi('Clave de mantenimiento inválida', { status: 401 }))
        renderConSesion(<Catalogo />)
        await screen.findByRole('heading', { name: 'Desarrollo Web React' })

        ingresarClave('equivocada')
        userEvent.click(screen.getByRole('button', { name: 'Dar de baja Desarrollo Web React' }))
        userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Dar de baja' }))

        expect(await screen.findByText(/la clave de mantenimiento no es válida/i)).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Nueva habilidad' })).not.toBeInTheDocument()
    })
})
