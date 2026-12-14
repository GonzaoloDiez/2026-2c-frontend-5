import { render, screen, within } from '@testing-library/react'
import { usuarioDePrueba } from '../../testInteracciones.js'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ProyectoDetalle from './ProyectoDetalle.jsx'
import { obtenerDetalleProyecto } from '../../services/proyectosService'
import { obtenerTodasMisPostulaciones, postularse } from '../../services/postulacionesService'
import { obtenerColaboradora } from '../../services/colaboradorasService'
import { useSesion } from '../../context/SesionContext.jsx'
import { ErrorApi } from '../../services/api.js'

// Back simulado: ningún test hace pedidos de verdad
jest.mock('../../services/proyectosService', () => ({ obtenerDetalleProyecto: jest.fn() }))
jest.mock('../../services/postulacionesService', () => ({ postularse: jest.fn(), obtenerTodasMisPostulaciones: jest.fn() }))
jest.mock('../../services/colaboradorasService', () => ({ obtenerColaboradora: jest.fn() }))
jest.mock('../../context/SesionContext.jsx', () => ({ useSesion: jest.fn() }))

const REACT = { codigo: 'react', titulo: 'React' }
const NODE = { codigo: 'node', titulo: 'Node.js' }

const PROYECTO = {
    id: 'p1',
    titulo: 'Mapa de murales',
    descripcion: 'Un mapa con los murales del barrio',
    colectivoId: 'k1',
    estado: 'VIGENTE',
    colectivo: { id: 'k1', nombre: 'Furgoneta', tipo: 'ASOCIACION_BARRIAL', ubicacion: { tipo: 'CIUDAD_BARRIO', texto: 'La Plata' } },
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
            ocupantes: [
                { id: 'col1', perfilId: 'f1', colaborador: { id: 'c9', nombreFantasia: null, nombre: 'Robert', apellido: 'Daniro' } },
                { id: 'col2', perfilId: 'f1', colaborador: null },
            ],
        },
        {
            id: 'f2',
            descripcion: 'API del mapa',
            habilidadesRequeridas: [NODE],
            habilidadesOpcionales: [REACT],
            tipoCompromiso: { cantidad: 20, tipo: 'HORAS_TOTALES' },
            modalidadesColaboracion: ['GRATUITA', 'INCENTIVO'],
            limiteColaboraciones: null,
            busquedaAbierta: true,
            abiertaHasta: null,
            ocupantes: [],
        },
    ],
    logros: [
        { id: 'l2', fecha: '2026-10-01T12:00:00.000Z', titulo: 'Mapa navegable', descripcion: '', porcentajeConcrecion: 60, urlSistema: null, urlCodigoFuente: 'https://git.example.org/mapa' },
        { id: 'l1', fecha: '2026-09-01T12:00:00.000Z', titulo: 'Relevamiento', descripcion: 'Fotos', porcentajeConcrecion: 20, urlSistema: 'https://murales.example.org', urlCodigoFuente: null },
    ],
}

const COLABORADORA = { rol: 'COLABORADOR', colaboradorId: 'c1', email: 'dami@ejemplo.org' }

const renderDetalle = ({ usuario = null } = {}) => {
    useSesion.mockReturnValue({ usuario, estaLogueado: Boolean(usuario) })
    return render(
        <MemoryRouter initialEntries={['/proyectos/p1']}>
            <Routes>
                <Route path="/proyectos/:id" element={<ProyectoDetalle />} />
            </Routes>
        </MemoryRouter>
    )
}

const tarjeta = (nombre) => screen.getByRole('article', { name: nombre })

beforeEach(() => {
    obtenerDetalleProyecto.mockResolvedValue(PROYECTO)
    obtenerColaboradora.mockResolvedValue({ id: 'c1', habilidades: [REACT] })
    obtenerTodasMisPostulaciones.mockResolvedValue([])
})

afterEach(() => jest.clearAllMocks())

test('una visita ve el proyecto, sus perfiles con el cupo y quiénes colaboran', async () => {
    renderDetalle()

    expect(await screen.findByRole('heading', { level: 1, name: 'Mapa de murales' })).toHaveFocus()
    expect(obtenerDetalleProyecto).toHaveBeenCalledWith('p1', null)
    expect(screen.getByRole('link', { name: 'Furgoneta' })).toHaveAttribute('href', '/colectivos/k1')
    expect(screen.getByText(/· Asociación barrial · La Plata/)).toHaveTextContent('Furgoneta · Asociación barrial · La Plata')

    const frontend = tarjeta('Frontend del mapa')
    expect(within(frontend).getByText('10 horas por semana')).toBeInTheDocument()
    expect(within(frontend).getByText('2 de 2 lugares ocupados')).toBeInTheDocument()
    expect(within(frontend).getByRole('link', { name: 'Robert Daniro' })).toHaveAttribute('href', '/colaboradoras/c9')
    expect(within(frontend).getByText('Contribución anónima')).toBeInTheDocument()
    expect(within(tarjeta('API del mapa')).getByText('Sin límite de lugares')).toBeInTheDocument()

    // Sin sesión: el botón lleva a ingresar
    expect(within(frontend).getByRole('link', { name: 'Ingresá para postularte' })).toHaveAttribute('href', '/login')
})

test('la pestaña "Estado de avance" muestra el porcentaje del último logro, los enlaces y el historial', async () => {
    renderDetalle()
    await usuarioDePrueba.click(await screen.findByRole('tab', { name: 'Estado de avance' }))

    const panel = screen.getByRole('tabpanel', { name: 'Estado de avance' })
    expect(within(panel).getByRole('progressbar', { name: /avance del proyecto: 60%/i })).toHaveAttribute('aria-valuenow', '60')
    // Cada enlace sale del logro más reciente que lo tenga
    expect(within(panel).getByRole('link', { name: /ver el sistema/i })).toHaveAttribute('href', 'https://murales.example.org')
    expect(within(panel).getByRole('link', { name: /ver el código fuente/i })).toHaveAttribute('href', 'https://git.example.org/mapa')
    expect(within(panel).getAllByRole('heading', { level: 3 }).map((titulo) => titulo.textContent)).toEqual(['Mapa navegable', 'Relevamiento'])
})

test('a la colaboradora le marca sus habilidades y le dice cuáles le faltan', async () => {
    renderDetalle({ usuario: COLABORADORA })

    const api = await screen.findByRole('article', { name: 'API del mapa' })
    expect(await within(api).findByText(/te falta la habilidad requerida: node\.js/i)).toBeInTheDocument()
    expect(within(api).getByRole('button', { name: 'Postularme' })).toBeDisabled()
    // React es opcional en este perfil y la tiene: se marca
    expect(within(api).getByRole('list', { name: 'Habilidades opcionales' })).toHaveTextContent('React (la tenés)')
})

test('se postula en forma anónima y el botón pasa a "pendiente"', async () => {
    postularse.mockResolvedValue({ id: 'nueva', estado: 'PENDIENTE' })
    renderDetalle({ usuario: COLABORADORA })

    const frontend = await screen.findByRole('article', { name: 'Frontend del mapa' })
    await usuarioDePrueba.click(await within(frontend).findByRole('button', { name: 'Postularme a Frontend del mapa' }))

    const dialogo = screen.getByRole('dialog', { name: 'Postularte a este perfil' })
    await usuarioDePrueba.click(within(dialogo).getByRole('radio', { name: /anónima/i }))
    await usuarioDePrueba.click(within(dialogo).getByRole('button', { name: 'Enviar postulación' }))

    const mensaje = await within(frontend).findByText(/tu postulación está pendiente/i)
    expect(postularse).toHaveBeenCalledWith('p1', { perfilId: 'f1', colaboradorId: 'c1', anonima: true })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(mensaje).toHaveFocus()
    expect(screen.getByText('Listo, te postulaste.')).toBeInTheDocument()
})

test('si el back dice que ya tenía una postulación (409), lo muestra en la tarjeta', async () => {
    postularse.mockRejectedValue(new ErrorApi('El colaborador ya tiene una postulación vigente para ese perfil', { status: 409 }))
    renderDetalle({ usuario: COLABORADORA })

    const frontend = await screen.findByRole('article', { name: 'Frontend del mapa' })
    await usuarioDePrueba.click(await within(frontend).findByRole('button', { name: 'Postularme a Frontend del mapa' }))
    await usuarioDePrueba.click(screen.getByRole('button', { name: 'Enviar postulación' }))

    expect(await within(frontend).findByText('Ya tenés una postulación para este perfil.')).toHaveFocus()
})

test('otro error del back se muestra en el diálogo, que queda abierto', async () => {
    postularse.mockRejectedValue(new ErrorApi('La búsqueda de colaboraciones de este perfil está cerrada', { status: 400 }))
    renderDetalle({ usuario: COLABORADORA })

    const frontend = await screen.findByRole('article', { name: 'Frontend del mapa' })
    await usuarioDePrueba.click(await within(frontend).findByRole('button', { name: 'Postularme a Frontend del mapa' }))
    await usuarioDePrueba.click(screen.getByRole('button', { name: 'Enviar postulación' }))

    const dialogo = screen.getByRole('dialog')
    expect(await within(dialogo).findByRole('alert')).toHaveTextContent('La búsqueda de colaboraciones de este perfil está cerrada')
})

test('si el proyecto no existe, lo dice y ofrece volver a la lista', async () => {
    obtenerDetalleProyecto.mockRejectedValue(new ErrorApi("No se encontró un proyecto con el id 'p1'.", { status: 404 }))
    renderDetalle()

    expect(await screen.findByRole('heading', { level: 1, name: 'No encontramos este proyecto' })).toHaveFocus()
    expect(screen.getByRole('link', { name: 'Ver todos los proyectos' })).toHaveAttribute('href', '/proyectos')
})

test('la colaboradora ve el estado de sus postulaciones que vienen del back', async () => {
    obtenerTodasMisPostulaciones.mockResolvedValue([
        { id: 'x1', perfilId: 'f1', estado: 'PENDIENTE', proyecto: { id: 'p1' } },
        { id: 'x2', perfilId: 'f2', estado: 'RECHAZADA', proyecto: { id: 'p1' } },
        { id: 'x3', perfilId: 'f2', estado: 'PENDIENTE', proyecto: { id: 'otro' } },
    ])
    obtenerColaboradora.mockResolvedValue({ id: 'c1', habilidades: [REACT, NODE] })
    renderDetalle({ usuario: COLABORADORA })

    const frontend = await screen.findByRole('article', { name: 'Frontend del mapa' })
    expect(await within(frontend).findByText(/tu postulación está pendiente/i)).toBeInTheDocument()
    const api = screen.getByRole('article', { name: 'API del mapa' })
    expect(within(api).getByText(/rechazó tu postulación anterior/i)).toBeInTheDocument()
    expect(await within(api).findByRole('button', { name: 'Postularme de nuevo a API del mapa' })).toBeEnabled()
})
