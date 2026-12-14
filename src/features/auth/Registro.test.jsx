import { act, screen, within } from '@testing-library/react'
import { usuarioDePrueba } from '../../testInteracciones.js'
import Registro from './Registro.jsx'
import { renderConSesion } from '../../testUtils.jsx'
import * as authService from '../../services/authService.js'
import * as habilidadService from '../../services/habilidadService.js'
import * as geoService from '../../services/geoService.js'
import { ErrorApi } from '../../services/api.js'

jest.mock('../../services/authService.js')
jest.mock('../../services/habilidadService.js')
jest.mock('../../services/geoService.js')

beforeEach(() => {
    jest.resetAllMocks()
    habilidadService.obtenerHabilidades.mockResolvedValue([
        { codigo: 'analisis_de_datos', titulo: 'Análisis de Datos', descripcion: 'Pandas, SQL' }
    ])
    geoService.obtenerProvincias.mockResolvedValue(['Buenos Aires', 'Córdoba', 'Mendoza'])
    geoService.obtenerLocalidades.mockResolvedValue([
        { nombre: 'La Plata', provincia: 'Buenos Aires' },
        { nombre: 'La Floresta', provincia: 'Córdoba' }
    ])
})

const renderRegistro = () => renderConSesion(<Registro />)

const completarCuenta = async () => {
    await usuarioDePrueba.type(screen.getByLabelText(/^email/i), 'lu@ejemplo.org')
    await usuarioDePrueba.type(screen.getByLabelText(/^contraseña/i), 'una-clave-segura')
    await usuarioDePrueba.type(screen.getByLabelText(/repetí la contraseña/i), 'una-clave-segura')
    await usuarioDePrueba.click(screen.getByRole('button', { name: 'Continuar' }))
}

describe('Registro', () => {
    test('arranca en el paso 1 de colaboradora, con el foco en el título', () => {
        renderRegistro()

        expect(screen.getByRole('heading', { level: 1, name: 'Crear una cuenta' })).toHaveFocus()
        expect(screen.getByRole('tab', { name: 'Soy colaboradora' })).toHaveAttribute('aria-selected', 'true')
        expect(screen.getByRole('heading', { level: 2, name: 'Paso 1 de 2' })).toBeInTheDocument()
        expect(screen.getByRole('group', { name: 'Tu cuenta' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Ya tengo cuenta' })).toHaveAttribute('href', '/login')
    })

    test('las pestañas se recorren con las flechas del teclado', async () => {
        renderRegistro()
        const colaboradora = screen.getByRole('tab', { name: 'Soy colaboradora' })
        const colectivo = screen.getByRole('tab', { name: 'Somos un colectivo' })

        await act(async () => colaboradora.focus())
        await usuarioDePrueba.keyboard('{arrowright}')

        expect(colectivo).toHaveFocus()
        expect(colectivo).toHaveAttribute('aria-selected', 'true')
        expect(colectivo).toHaveAttribute('tabindex', '0')
        expect(colaboradora).toHaveAttribute('tabindex', '-1')
        expect(screen.getByText(/datos del colectivo: nombre, tipo/i)).toBeInTheDocument()
    })

    test('no avanza si la cuenta tiene errores, y enfoca el primero', async () => {
        renderRegistro()

        await usuarioDePrueba.type(screen.getByLabelText(/^contraseña/i), 'corta')
        await usuarioDePrueba.type(screen.getByLabelText(/repetí la contraseña/i), 'otra')
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Continuar' }))

        const email = screen.getByLabelText(/^email/i)
        expect(email).toHaveFocus()
        expect(email).toHaveAccessibleDescription(/ingresá tu email/i)
        expect(screen.getByLabelText(/^contraseña/i)).toHaveAccessibleDescription(/al menos 8 caracteres/i)
        expect(screen.getByLabelText(/repetí la contraseña/i)).toHaveAccessibleDescription(/no coinciden/i)
        expect(screen.getByRole('heading', { name: 'Paso 1 de 2' })).toBeInTheDocument()
    })

    test('colaboradora: pasa al perfil y exige identificarse y elegir habilidades', async () => {
        renderRegistro()
        await completarCuenta()

        expect(screen.getByRole('heading', { name: 'Paso 2 de 2' })).toHaveFocus()
        const habilidades = await screen.findByRole('group', { name: /tus habilidades/i })

        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Crear cuenta' }))

        const identificacion = screen.getByRole('group', { name: /cómo te identificás/i })
        expect(identificacion).toHaveAttribute('aria-invalid', 'true')
        expect(screen.getByLabelText('Nombre de fantasía')).toHaveFocus()
        expect(habilidades).toHaveAccessibleDescription(/elegí al menos una habilidad/i)
    })

    test('colaboradora: nombre sin apellido se marca en el apellido', async () => {
        renderRegistro()
        await completarCuenta()
        await screen.findByRole('group', { name: /tus habilidades/i })

        await usuarioDePrueba.type(screen.getByLabelText('Nombre'), 'Lucía')
        await usuarioDePrueba.click(screen.getByRole('checkbox', { name: /análisis de datos/i }))
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Crear cuenta' }))

        expect(screen.getByLabelText('Apellido')).toHaveAccessibleDescription(/poné también tu apellido/i)
        expect(screen.getByLabelText('Apellido')).toHaveFocus()
    })

    test('colaboradora: con todo completo intenta registrar y muestra el error del back', async () => {
        authService.registrarColaboradora.mockRejectedValue(
            new ErrorApi('Error interno del servidor', { status: 500 })
        )
        renderRegistro()
        await completarCuenta()
        await screen.findByRole('group', { name: /tus habilidades/i })

        await usuarioDePrueba.type(screen.getByLabelText('Nombre de fantasía'), 'lu_datos')
        await usuarioDePrueba.click(screen.getByRole('checkbox', { name: /análisis de datos/i }))
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Crear cuenta' }))

        expect(await screen.findByRole('alert')).toHaveTextContent(/error interno del servidor/i)
        expect(authService.registrarColaboradora).toHaveBeenCalled()
    })

    test('"Volver" regresa a la cuenta con los datos cargados', async () => {
        renderRegistro()
        await completarCuenta()
        await screen.findByRole('group', { name: /tus habilidades/i })

        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Volver' }))

        expect(screen.getByRole('heading', { name: 'Paso 1 de 2' })).toHaveFocus()
        expect(screen.getByLabelText(/^email/i)).toHaveValue('lu@ejemplo.org')
    })

    test('colectivo: exige nombre, tipo y descripción; la provincia sale de una lista', async () => {
        renderRegistro()
        await usuarioDePrueba.click(screen.getByRole('tab', { name: 'Somos un colectivo' }))
        await completarCuenta()

        const datos = screen.getByRole('group', { name: 'Datos del colectivo' })
        await usuarioDePrueba.selectOptions(within(datos).getByLabelText('¿Dónde trabaja?'), 'PROVINCIA')
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Crear cuenta' }))

        expect(screen.getByLabelText(/nombre del colectivo/i)).toHaveFocus()
        expect(screen.getByLabelText(/tipo de colectivo/i)).toHaveAccessibleDescription(/elegí qué tipo/i)
        expect(screen.getByLabelText(/a qué se dedica/i)).toHaveAttribute('aria-invalid', 'true')
        expect(screen.getByLabelText(/^provincia/i)).toHaveAccessibleDescription(/indicá la provincia/i)
        expect(within(screen.getByLabelText(/^provincia/i)).getByRole('option', { name: 'Córdoba' })).toBeInTheDocument()
    })

    test('colectivo: la provincia y la ciudad salen de los datos precargados del back', async () => {
        renderRegistro()
        await usuarioDePrueba.click(screen.getByRole('tab', { name: 'Somos un colectivo' }))
        await completarCuenta()

        const datos = screen.getByRole('group', { name: 'Datos del colectivo' })
        await usuarioDePrueba.selectOptions(within(datos).getByLabelText('¿Dónde trabaja?'), 'PROVINCIA')
        expect(await within(screen.getByLabelText(/^provincia/i)).findByRole('option', { name: 'Mendoza' })).toBeInTheDocument()

        await usuarioDePrueba.selectOptions(within(datos).getByLabelText('¿Dónde trabaja?'), 'CIUDAD_BARRIO')
        const ciudad = screen.getByRole('combobox', { name: /ciudad o barrio/i })
        await usuarioDePrueba.type(ciudad, 'La Pl')
        await usuarioDePrueba.click(await screen.findByRole('option', { name: /la plata/i }))

        expect(ciudad).toHaveValue('La Plata')
        expect(geoService.obtenerLocalidades).toHaveBeenCalled()
    })
})
