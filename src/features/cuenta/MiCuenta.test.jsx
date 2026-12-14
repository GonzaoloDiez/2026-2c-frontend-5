import { screen } from '@testing-library/react'
import { usuarioDePrueba } from '../../testInteracciones.js'
import MiCuenta from './MiCuenta.jsx'
import { renderConSesion } from '../../testUtils.jsx'
import { obtenerHabilidades } from '../../services/habilidadService.js'
import { obtenerLocalidades, obtenerProvincias } from '../../services/geoService.js'
import { darDeBajaMiCuenta, obtenerMiCuenta, guardarColaboradora, guardarColectivo } from '../../services/perfilService.js'

jest.mock('../../services/perfilService.js')
jest.mock('../../services/habilidadService.js')
jest.mock('../../services/geoService.js')

const colaboradora = {
    usuario: { id: 'u1', email: 'dami@ejemplo.org', rol: 'COLABORADOR', colectivoId: null, colaboradorId: 'c1' },
    colaboradora: {
        id: 'c1',
        nombreFantasia: 'dami_dev',
        urlPerfilGit: null,
        nombre: null,
        apellido: null,
        pronombres: [],
        presentacion: null,
        aceptaContacto: false,
        habilidades: [{ codigo: 'analisis_de_datos', titulo: 'Análisis de Datos' }]
    },
    contacto: { mail: 'dami@ejemplo.org' }
}

const colectivo = {
    usuario: { id: 'u2', email: 'furgoneta@ejemplo.org', rol: 'COLECTIVO', colectivoId: 'k1', colaboradorId: null },
    colectivo: {
        id: 'k1',
        nombre: 'La Furgoneta Solidaria',
        descripcion: 'Viandas y abrigo',
        ubicacion: { tipo: 'CIUDAD_BARRIO', texto: 'La Plata' },
        tipo: 'ASOCIACION_BARRIAL'
    }
}

const renderMiCuenta = () => renderConSesion(<MiCuenta />)

beforeEach(() => {
    jest.resetAllMocks()
    obtenerHabilidades.mockResolvedValue([
        { codigo: 'analisis_de_datos', titulo: 'Análisis de Datos', descripcion: 'Pandas, SQL' }
    ])
    obtenerProvincias.mockResolvedValue(['Buenos Aires', 'Córdoba'])
    obtenerLocalidades.mockResolvedValue([
        { nombre: 'La Plata', provincia: 'Buenos Aires' },
        { nombre: 'La Floresta', provincia: 'Córdoba' }
    ])
})

describe('Mi cuenta: colaboradora', () => {
    beforeEach(() => {
        obtenerMiCuenta.mockResolvedValue(colaboradora)
    })

    test('muestra la cuenta y el perfil cargado para editar', async () => {
        renderMiCuenta()

        expect(screen.getByRole('status')).toHaveTextContent(/cargando tu cuenta/i)
        expect(await screen.findByText('dami@ejemplo.org', { selector: 'dd' })).toBeInTheDocument()
        expect(screen.getByLabelText('Nombre de fantasía')).toHaveValue('dami_dev')
        expect(screen.getByLabelText('Mail de contacto')).toHaveValue('dami@ejemplo.org')
        expect(await screen.findByRole('checkbox', { name: /análisis de datos/i })).toBeChecked()
    })

    test('la última acción de Mi cuenta permite iniciar la baja', async () => {
        renderMiCuenta()
        const perfil = await screen.findByRole('link', { name: 'Ver mi perfil' })
        expect(perfil).toHaveAttribute('href', '/colaboradoras/c1')
        expect(perfil.closest('header')).toContainElement(screen.getByRole('heading', { name: 'Mi cuenta' }))
        const baja = screen.getByRole('button', { name: 'Dar de baja mi cuenta' })
        expect(screen.getAllByRole('button').pop()).toBe(baja)
        await usuarioDePrueba.click(baja)
        expect(screen.getByRole('dialog')).toHaveTextContent('Tus postulaciones pendientes se cancelarán')
        expect(darDeBajaMiCuenta).not.toHaveBeenCalled()
    })

    test('guarda solo lo que cambió y avisa', async () => {
        guardarColaboradora.mockResolvedValue({})
        renderMiCuenta()
        await screen.findByRole('checkbox', { name: /análisis de datos/i })

        await usuarioDePrueba.type(screen.getByLabelText('Teléfono'), '+54 11 5555-1234')
        await usuarioDePrueba.click(screen.getByRole('checkbox', { name: /mensajería interna/i }))
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Guardar cambios' }))

        expect(await screen.findByText('Guardamos tus cambios.')).toBeInTheDocument()
        expect(guardarColaboradora).toHaveBeenCalledWith('c1', {
            contacto: { mail: 'dami@ejemplo.org', numeroTelefono: '+54 11 5555-1234' },
            aceptaContacto: true
        })
    })

    test('los errores de formato aparecen al editar y no se guarda un teléfono argentino con un dígito extra', async () => {
        renderMiCuenta()
        const mail = await screen.findByLabelText('Mail de contacto')
        await usuarioDePrueba.clear(mail)
        await usuarioDePrueba.type(mail, 'persona@dominio..org')
        expect(mail).toHaveAccessibleDescription(/revisá el mail/i)
        await usuarioDePrueba.clear(mail)
        await usuarioDePrueba.type(mail, 'persona@gmail.coma')
        expect(mail).toHaveAccessibleDescription(/terminación del dominio no está registrada/i)
        const telefono = screen.getByLabelText('Teléfono')
        await usuarioDePrueba.type(telefono, '1155551234')
        expect(telefono).not.toHaveAttribute('aria-invalid', 'true')
        await usuarioDePrueba.type(telefono, '0')
        expect(telefono).toHaveAccessibleDescription(/10 dígitos/i)
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Guardar cambios' }))
        expect(mail).toHaveFocus()
        expect(mail).toHaveAccessibleDescription(/revisá el mail/i)
        expect(telefono).toHaveAccessibleDescription(/10 dígitos/i)
        expect(screen.getByRole('alert')).toHaveTextContent('Tus cambios quedaron sin guardar.')
        expect(guardarColaboradora).not.toHaveBeenCalled()

        guardarColaboradora.mockResolvedValue(colaboradora.colaboradora)
        await usuarioDePrueba.clear(mail)
        await usuarioDePrueba.type(mail, 'persona@dominio.org')
        await usuarioDePrueba.clear(telefono)
        await usuarioDePrueba.type(telefono, '+54 (11) 5555-1234')
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Guardar cambios' }))

        expect(await screen.findByText('Guardamos tus cambios.')).toBeInTheDocument()
        expect(guardarColaboradora).toHaveBeenCalledTimes(1)
        expect(guardarColaboradora).toHaveBeenCalledWith('c1', {
            contacto: { mail: 'persona@dominio.org', numeroTelefono: '+54 (11) 5555-1234' },
        })
    })

    test('sin cambios no llama al back', async () => {
        renderMiCuenta()
        await screen.findByRole('checkbox', { name: /análisis de datos/i })

        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Guardar cambios' }))

        expect(screen.getByText('No hay cambios para guardar.')).toBeInTheDocument()
        expect(guardarColaboradora).not.toHaveBeenCalled()
    })

    test('valida igual que el registro y enfoca el primer error', async () => {
        renderMiCuenta()
        await screen.findByRole('checkbox', { name: /análisis de datos/i })

        await usuarioDePrueba.clear(screen.getByLabelText('Nombre de fantasía'))
        await usuarioDePrueba.type(screen.getByLabelText('Teléfono'), 'abc')
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Guardar cambios' }))

        expect(screen.getByRole('group', { name: /cómo te identificás/i })).toHaveAttribute('aria-invalid', 'true')
        expect(screen.getByLabelText('Nombre de fantasía')).toHaveFocus()
        expect(screen.getByLabelText('Teléfono')).toHaveAccessibleDescription(/revisá el teléfono/i)
        expect(guardarColaboradora).not.toHaveBeenCalled()
    })

    test('"Descartar cambios" vuelve a lo cargado', async () => {
        renderMiCuenta()
        await screen.findByRole('checkbox', { name: /análisis de datos/i })

        await usuarioDePrueba.type(screen.getByLabelText('Nombre de fantasía'), '_nuevo')
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Descartar cambios' }))

        expect(screen.getByLabelText('Nombre de fantasía')).toHaveValue('dami_dev')
    })

    test('si el back rechaza el guardado, muestra el error', async () => {
        guardarColaboradora.mockRejectedValue(new Error('El mail no es válido'))
        renderMiCuenta()
        await screen.findByRole('checkbox', { name: /análisis de datos/i })

        await usuarioDePrueba.type(screen.getByLabelText('Presentación (opcional)'), 'Hola')
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Guardar cambios' }))

        expect(await screen.findByRole('alert')).toHaveTextContent('El mail no es válido')
    })
})

describe('Mi cuenta: colectivo', () => {
    test('la baja requiere confirmación y permite reintentar si falla', async () => {
        obtenerMiCuenta.mockResolvedValue(colectivo)
        darDeBajaMiCuenta.mockRejectedValueOnce(new Error('Falló la baja. Volvé a intentar.'))
        renderMiCuenta()
        const boton = await screen.findByRole('button', { name: 'Dar de baja mi cuenta' })
        await usuarioDePrueba.click(boton)
        expect(screen.getByRole('dialog')).toHaveTextContent('Todos tus proyectos deben estar finalizados')
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Cancelar' }))
        expect(darDeBajaMiCuenta).not.toHaveBeenCalled()
        await usuarioDePrueba.click(boton)
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Confirmar baja' }))
        expect(await screen.findByText('Falló la baja. Volvé a intentar.')).toBeInTheDocument()
        expect(darDeBajaMiCuenta).toHaveBeenCalledWith(colectivo.usuario)
    })

    test('edita los datos del colectivo; la ubicación ya cargada no se puede quitar', async () => {
        obtenerMiCuenta.mockResolvedValue(colectivo)
        guardarColectivo.mockResolvedValue({})
        renderMiCuenta()

        const nombre = await screen.findByLabelText(/nombre del colectivo/i)
        expect(nombre).toHaveValue('La Furgoneta Solidaria')
        expect(screen.getByRole('combobox', { name: /ciudad o barrio/i })).toHaveValue('La Plata')
        expect(screen.queryByRole('option', { name: 'Sin indicar' })).not.toBeInTheDocument()

        await usuarioDePrueba.selectOptions(screen.getByLabelText('¿Dónde trabaja?'), 'CABA')
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Guardar cambios' }))

        expect(await screen.findByText('Guardamos tus cambios.')).toBeInTheDocument()
        expect(guardarColectivo).toHaveBeenCalledWith('k1', { ubicacion: { tipo: 'CABA', texto: 'CABA' } })
    })
})

describe('Mi cuenta: error de carga', () => {
    test('ofrece reintentar', async () => {
        obtenerMiCuenta.mockRejectedValueOnce(new Error('caído')).mockResolvedValueOnce(colaboradora)
        renderMiCuenta()

        expect(await screen.findByRole('alert')).toHaveTextContent(/no pudimos cargar tu cuenta/i)
        await usuarioDePrueba.click(screen.getByRole('button', { name: 'Reintentar' }))

        expect(await screen.findByLabelText('Nombre de fantasía')).toHaveValue('dami_dev')
    })
})
