import { estadoPostulacion } from './postulaciones'

const AHORA = new Date('2026-11-17T12:00:00Z')

const REACT = { codigo: 'react', titulo: 'React' }
const NODE = { codigo: 'node', titulo: 'Node.js' }

const perfil = (cambios = {}) => ({
    id: 'p1',
    habilidadesRequeridas: [REACT, NODE],
    busquedaAbierta: true,
    abiertaHasta: null,
    ocupantes: [],
    ...cambios,
})
const PROYECTO = { id: 'x', estado: 'VIGENTE' }
const COLABORADORA = { rol: 'COLABORADOR', colaboradorId: 'c1' }
const COLECTIVO = { rol: 'COLECTIVO', colectivoId: 'k1' }

const estado = (datos) =>
    estadoPostulacion({ proyecto: PROYECTO, perfil: perfil(), usuario: COLABORADORA, misHabilidades: ['react', 'node'], ahora: AHORA, ...datos })

test('una colaboradora con todas las habilidades requeridas puede postularse', () => {
    expect(estado()).toEqual({ tipo: 'postularme' })
})

test('si le falta alguna habilidad requerida, dice cuáles le faltan (el back las pide todas)', () => {
    expect(estado({ misHabilidades: ['react'] })).toEqual({ tipo: 'faltanHabilidades', faltan: [NODE] })
})

test('si no se conocen sus habilidades, la deja intentar (valida el back)', () => {
    expect(estado({ misHabilidades: null })).toEqual({ tipo: 'postularme' })
})

test('una visita tiene que ingresar y otros roles no se postulan', () => {
    expect(estado({ usuario: null, misHabilidades: null }).tipo).toBe('visitante')
    expect(estado({ usuario: COLECTIVO, misHabilidades: null }).tipo).toBe('otroRol')
})

test('el proyecto finalizado y la búsqueda cerrada no reciben postulaciones', () => {
    expect(estado({ proyecto: { ...PROYECTO, estado: 'FINALIZADO' } }).tipo).toBe('finalizado')
    expect(estado({ perfil: perfil({ busquedaAbierta: false }) }).tipo).toBe('cerrada')
    expect(estado({ perfil: perfil({ abiertaHasta: '2026-11-16T23:59:59Z' }) }).tipo).toBe('cerrada')
    // Una visita también ve que está cerrada (no tiene sentido mandarla a ingresar)
    expect(estado({ usuario: null, perfil: perfil({ busquedaAbierta: false }) }).tipo).toBe('cerrada')
})

test('si colabora en el perfil lo dice, aunque el proyecto ya esté finalizado', () => {
    const ocupada = perfil({ ocupantes: [{ id: 'col1', colaborador: { id: 'c1' } }] })
    expect(estado({ perfil: ocupada, proyecto: { ...PROYECTO, estado: 'FINALIZADO' } }).tipo).toBe('aceptada')
})

test('una colaboración anónima de otra persona no se confunde con la propia', () => {
    const conAnonima = perfil({ ocupantes: [{ id: 'col1', colaborador: null }] })
    expect(estado({ perfil: conAnonima }).tipo).toBe('postularme')
    expect(estado({ perfil: conAnonima, usuario: null, misHabilidades: null }).tipo).toBe('visitante')
})

test('recuerda las postulaciones de esta visita y las que el back dijo que ya existían', () => {
    expect(estado({ propia: 'ENVIADA' }).tipo).toBe('enviada')
    expect(estado({ propia: 'EXISTENTE' }).tipo).toBe('existente')
})

test('usa el estado de su última postulación según el back', () => {
    expect(estado({ propia: 'PENDIENTE' }).tipo).toBe('enviada')
    expect(estado({ propia: 'ACEPTADA' }).tipo).toBe('aceptada')
    // Después de un rechazo o una baja puede volver a postularse (regla del back)
    expect(estado({ propia: 'RECHAZADA' })).toEqual({ tipo: 'postularme', anterior: 'RECHAZADA' })
    expect(estado({ propia: 'DESANOTADA', misHabilidades: ['react'] })).toEqual({ tipo: 'faltanHabilidades', faltan: [NODE], anterior: 'DESANOTADA' })
})
