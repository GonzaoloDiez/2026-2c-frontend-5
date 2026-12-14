import { api } from './api.js'
import { obtenerDetalleProyecto, obtenerProyectosPublicosDeColaboradora } from './proyectosService'

jest.mock('./api.js', () => ({ api: { get: jest.fn() } }))

// Como el back: el colectivo viene poblado en el proyecto.
const proyecto = { id: 'p1', colectivoId: 'duenio', colectivo: { id: 'duenio', nombre: 'Furgoneta' }, perfiles: [{ id: 'f1' }] }
const aceptada = { perfilId: 'f1', estado: 'ACEPTADA', anonima: true, colaborador: { id: 'c1' } }
const rutaPublica = '/proyectos/p1/colaboraciones'
const rutaPrivada = '/colectivos/duenio/proyectos/p1/colaboraciones'

beforeEach(() => {
    api.get.mockClear()
    api.get.mockImplementation(async (ruta) => {
        const respuestas = {
            '/proyectos/p1': proyecto,
            '/proyectos/p1/logros': { items: [], totalPages: 0 },
            [rutaPublica]: { items: [{ ...aceptada, colaborador: null }], totalPages: 1 },
            [rutaPrivada]: { items: [aceptada, { ...aceptada, estado: 'PENDIENTE' }], totalPages: 1 },
        }
        if (!(ruta in respuestas)) throw new Error('Ruta inesperada ' + ruta)
        return { data: respuestas[ruta] }
    })
})

test('el colectivo dueño ve quién ocupa el perfil aunque la contribución sea anónima', async () => {
    const { perfiles } = await obtenerDetalleProyecto('p1', 'duenio')
    expect(perfiles[0].ocupantes).toEqual([aceptada])
})

test.each([null, 'otro-colectivo'])('fuera del colectivo dueño (%s) se usa el listado público', async (colectivoId) => {
    const { perfiles } = await obtenerDetalleProyecto('p1', colectivoId)
    expect(perfiles[0].ocupantes).toEqual([{ ...aceptada, colaborador: null }])
    expect(api.get).not.toHaveBeenCalledWith(rutaPrivada, expect.anything())
})

test('con el back anterior pagina proyectos únicos a partir de participaciones públicas', async () => {
    const raiz = '/colaboradores/c1'
    const participacion = (id, estado = 'ACEPTADA', datos = {}) => ({ proyecto: { id }, estado, anonima: false, ...datos })
    const paginas = [
        [participacion('a'), participacion('a'), participacion('privado', 'ACEPTADA', { anonima: true }),
            participacion('pendiente', 'PENDIENTE'), participacion('cancelada', 'DESANOTADA', { desanotadaPor: 'COLABORADORA' })],
        [participacion('b', 'DESANOTADA', { desanotadaPor: 'COLECTIVO' }), participacion('c'), participacion('borrado'), participacion('d')],
    ]
    api.get.mockImplementation(async (ruta, opciones) => {
        if (ruta === raiz + '/proyectos') throw Object.assign(new Error('Ruta ' + ruta + '?limit=3&page=2 no encontrada'), { status: 404 })
        if (ruta === raiz + '/colaboraciones') return { data: { items: paginas[opciones.params.page - 1], totalPages: 2 } }
        if (ruta === '/proyectos/borrado') throw Object.assign(new Error('Proyecto eliminado'), { status: 404 })
        if (ruta === '/colectivos/org') return { data: { nombre: 'Biblioteca' } }
        if (/^\/proyectos\/[abcd]$/.test(ruta)) return { data: { id: ruta.slice(-1), colectivoId: 'org', perfiles: [] } }
        throw new Error('Pedido inesperado ' + ruta)
    })
    const pagina = await obtenerProyectosPublicosDeColaboradora('c1', 2)
    expect(pagina).toMatchObject({ page: 2, total: 4, totalPages: 2, items: [{ id: 'd', colectivo: { nombre: 'Biblioteca' }, habilidades: [] }] })
    expect(api.get.mock.calls.filter(([ruta]) => ruta === '/proyectos/a')).toHaveLength(1)
})

test('un perfil inexistente conserva su error', async () => {
    const error = Object.assign(new Error('Colaborador no encontrado'), { status: 404 })
    api.get.mockRejectedValueOnce(error)
    await expect(obtenerProyectosPublicosDeColaboradora('c1', 1)).rejects.toBe(error)
    expect(api.get).toHaveBeenCalledTimes(1)
})

test('usa el colectivo que viene en el proyecto, sin pedirlo aparte', async () => {
    const { colectivo } = await obtenerDetalleProyecto('p1')
    expect(colectivo).toEqual({ id: 'duenio', nombre: 'Furgoneta' })
    expect(api.get).not.toHaveBeenCalledWith('/colectivos/duenio')
})
