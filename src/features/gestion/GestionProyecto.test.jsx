import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import GestionProyecto from './GestionProyecto.jsx'
import { renderConSesion, USUARIO_COLECTIVO } from '../../testUtils.jsx'
import * as authService from '../../services/authService.js'
import { obtenerMiProyecto } from '../../services/panelService.js'
import { buscarColaboradoras } from '../../services/gestionService.js'
import { obtenerContactosEnviados } from '../../services/mensajesService.js'

jest.mock('../../services/authService.js')
jest.mock('../../services/panelService.js')
jest.mock('../../services/gestionService.js')
jest.mock('../../services/mensajesService.js')

const PROYECTO = {
    id: 'p1',
    titulo: 'Mapa de murales',
    estado: 'VIGENTE',
    colectivoId: 'k1',
    perfiles: [
        { id: 'f1', descripcion: 'Frontend', habilidadesRequeridas: [], habilidadesOpcionales: [], modalidadesColaboracion: [], busquedaAbierta: true },
        { id: 'f2', descripcion: 'Datos', habilidadesRequeridas: [], habilidadesOpcionales: [], modalidadesColaboracion: [], busquedaAbierta: true }
    ]
}

const abrir = (ruta) =>
    renderConSesion(
        <Routes>
            <Route path="/panel/proyectos/:id" element={<GestionProyecto />} />
        </Routes>,
        { ruta, usuario: USUARIO_COLECTIVO }
    )

beforeEach(() => {
    jest.resetAllMocks()
    authService.obtenerMiUsuario.mockResolvedValue(USUARIO_COLECTIVO)
    obtenerMiProyecto.mockResolvedValue(PROYECTO)
    buscarColaboradoras.mockResolvedValue({ items: [], page: 1, totalPages: 0, total: 0 })
    obtenerContactosEnviados.mockResolvedValue(new Set())
})

describe('Gestión de proyecto: enlace del aviso de colaboradora compatible', () => {
    test('?pestana=buscar&perfil= abre la búsqueda con ese perfil elegido', async () => {
        abrir('/panel/proyectos/p1?pestana=buscar&perfil=f2')

        expect(await screen.findByRole('tab', { name: 'Buscar colaboradoras' })).toHaveAttribute('aria-selected', 'true')
        expect(screen.getByLabelText('Perfil')).toHaveValue('f2')
        expect(buscarColaboradoras).toHaveBeenCalledWith(expect.objectContaining({ proyectoId: 'p1', perfilId: 'f2' }))
    })

    test('un perfil que no es del proyecto cae en el primero', async () => {
        abrir('/panel/proyectos/p1?pestana=buscar&perfil=otro')

        expect(await screen.findByLabelText('Perfil')).toHaveValue('f1')
    })
})
