import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import Explorar from './Explorar.jsx'
import { obtenerPaginaDeProyectos } from '../../services/proyectosService'
import { obtenerOpcionesDeFiltros } from '../../services/filtrosService'
import { useSesion } from '../../context/SesionContext.jsx'

// Back simulado: ningún test hace pedidos de verdad
jest.mock('../../services/proyectosService', () => ({
    obtenerPaginaDeProyectos: jest.fn(),
}))
jest.mock('../../services/filtrosService', () => ({
    obtenerOpcionesDeFiltros: jest.fn(),
}))
jest.mock('../../context/SesionContext.jsx', () => ({ useSesion: jest.fn() }))

const PROYECTO = {
    id: 'p1',
    titulo: 'Mapa de murales',
    descripcion: 'Un mapa',
    colectivoId: 'k1',
    estado: 'VIGENTE',
    colectivo: { id: 'k1', nombre: 'Furgoneta', tipo: 'ASOCIACION_BARRIAL', ubicacion: null },
    habilidades: [{ codigo: 'react', titulo: 'React' }],
    perfiles: [],
}

// Muestra la URL actual, para ver qué filtros y qué página quedaron escritos
const UrlActual = () => <span data-testid="url">{useLocation().search}</span>

const renderExplorar = ({ url = '/proyectos', usuario = null } = {}) => {
    useSesion.mockReturnValue({ usuario })
    return render(
        <MemoryRouter initialEntries={[url]}>
            <Routes>
                <Route path="/proyectos" element={<><Explorar /><UrlActual /></>} />
            </Routes>
        </MemoryRouter>
    )
}

// Lo que se le pidió al back en el último pedido
const ultimoPedido = () => obtenerPaginaDeProyectos.mock.calls.at(-1)[0]

beforeEach(() => {
    obtenerPaginaDeProyectos.mockResolvedValue({ items: [PROYECTO], page: 1, limit: 10, total: 12, totalPages: 2 })
    obtenerOpcionesDeFiltros.mockResolvedValue({
        habilidades: [{ valor: 'react', etiqueta: 'React' }],
        ubicaciones: [{ valor: 'La Plata', etiqueta: 'La Plata' }],
    })
})

afterEach(() => jest.clearAllMocks())

test('pide la primera página al back y muestra el total y el paginado', async () => {
    renderExplorar()

    // Mientras espera la respuesta, el resumen lo dice
    expect(screen.getByRole('status')).toHaveTextContent('Buscando proyectos…')

    expect(await screen.findByRole('heading', { name: 'Mapa de murales' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('12 proyectos · página 1 de 2')
    expect(ultimoPedido()).toEqual({ page: 1 })
    expect(screen.getByRole('navigation', { name: 'Páginas de proyectos' })).toBeInTheDocument()
})

test('con una sola página las flechas quedan visibles y deshabilitadas debajo de los proyectos', async () => {
    obtenerPaginaDeProyectos.mockResolvedValue({ items: [PROYECTO], page: 1, limit: 3, total: 1, totalPages: 1 })
    renderExplorar()

    const tarjeta = await screen.findByRole('heading', { name: PROYECTO.titulo })
    const paginado = screen.getByRole('navigation', { name: 'Páginas de proyectos' })
    expect(tarjeta.compareDocumentPosition(paginado) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Ir a la página anterior' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Ir a la página siguiente' })).toBeDisabled()
})

test('los filtros y la página de la URL se mandan al back', async () => {
    renderExplorar({ url: '/proyectos?modalidad=GRATUITA&page=2' })

    await screen.findByRole('heading', { name: 'Mapa de murales' })
    expect(ultimoPedido()).toEqual({ modalidad: 'GRATUITA', page: 2 })
    expect(screen.getByLabelText('Modalidad')).toHaveValue('GRATUITA')
})

test('elegir filtros no consulta al back hasta apretar "Buscar", y busca desde la página 1', async () => {
    renderExplorar({ url: '/proyectos?page=2' })
    await screen.findByRole('heading', { name: 'Mapa de murales' })
    const pedidosAntes = obtenerPaginaDeProyectos.mock.calls.length

    userEvent.selectOptions(screen.getByLabelText('Estado del proyecto'), 'VIGENTE')
    userEvent.selectOptions(screen.getByLabelText('Búsqueda'), 'CERRADA')
    expect(obtenerPaginaDeProyectos).toHaveBeenCalledTimes(pedidosAntes)
    expect(screen.getByTestId('url')).toHaveTextContent('?page=2')

    userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    await waitFor(() => expect(ultimoPedido()).toEqual({ estado: 'VIGENTE', busqueda: 'CERRADA', page: 1 }))
    expect(screen.getByTestId('url')).toHaveTextContent('?estado=VIGENTE&busqueda=CERRADA')
    expect(screen.getByRole('button', { name: 'Limpiar filtros' })).toBeInTheDocument()
})

test('el texto se busca al apretar "Buscar", no con cada letra', async () => {
    renderExplorar()
    await screen.findByRole('heading', { name: 'Mapa de murales' })
    const pedidosAntes = obtenerPaginaDeProyectos.mock.calls.length

    userEvent.type(screen.getByRole('searchbox', { name: 'Buscar' }), 'mapa')
    expect(obtenerPaginaDeProyectos).toHaveBeenCalledTimes(pedidosAntes)

    userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    await waitFor(() => expect(ultimoPedido()).toEqual({ q: 'mapa', page: 1 }))
})

test('cambiar de página pide esa página y sube el foco al resumen', async () => {
    renderExplorar()
    await screen.findByRole('heading', { name: 'Mapa de murales' })

    userEvent.click(screen.getByRole('button', { name: 'Ir a la página 2' }))

    await waitFor(() => expect(ultimoPedido()).toEqual({ page: 2 }))
    expect(screen.getByTestId('url')).toHaveTextContent('?page=2')
    expect(screen.getByRole('status')).toHaveFocus()
})

test('una colaboradora puede pedir solo los proyectos para los que es apta', async () => {
    renderExplorar({ usuario: { rol: 'COLABORADOR', colaboradorId: 'c1' } })
    await screen.findByRole('heading', { name: 'Mapa de murales' })

    const interruptor = screen.getByRole('switch', { name: 'Solo perfiles que puedo cubrir' })
    const buscar = screen.getByRole('button', { name: 'Buscar' })
    const pedidosAntes = obtenerPaginaDeProyectos.mock.calls.length
    userEvent.click(interruptor)
    expect(obtenerPaginaDeProyectos).toHaveBeenCalledTimes(pedidosAntes)

    userEvent.click(buscar)
    await waitFor(() => expect(ultimoPedido()).toEqual({ aptoPara: 'c1', page: 1 }))
    expect(interruptor).toBeChecked()
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()
    userEvent.click(interruptor)
    userEvent.click(buscar)
    await waitFor(() => expect(ultimoPedido()).toEqual({ page: 1 }))
    expect(interruptor).not.toBeChecked()
})

test('sin resultados con filtros, lo dice; "Limpiar filtros" vuelve a pedir todo', async () => {
    obtenerPaginaDeProyectos.mockResolvedValue({ items: [], page: 1, limit: 10, total: 0, totalPages: 0 })
    renderExplorar({ url: '/proyectos?q=zzz' })

    expect(await screen.findByText(/ningún proyecto coincide/i)).toBeInTheDocument()
    userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))

    await waitFor(() => expect(ultimoPedido()).toEqual({ page: 1 }))
    expect(screen.getByRole('searchbox', { name: 'Buscar' })).toHaveValue('')
})
