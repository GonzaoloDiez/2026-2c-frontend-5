// Proyectos del back, con los datos que necesitan las tarjetas y los filtros.
import { api } from './api.js'
import { traerTodasLasPaginas } from './paginacion.js'
import { habilidadesRequeridas } from '../utils/proyectos'

// El back ya manda el colectivo de cada proyecto (nombre, ubicación, tipo) en la misma respuesta:
// acá solo se agrega la lista de habilidades requeridas (para los chips de la tarjeta).
// Si el colectivo fue dado de baja, `colectivo` viene en null.
function armarResumen(proyecto) {
    return {
        ...proyecto,
        colectivo: proyecto.colectivo ?? null,
        habilidades: habilidadesRequeridas(proyecto),
    }
}

// Una página de proyectos, ya filtrada por el back (GET /proyectos).
// `parametros`: page, limit y los filtros (q, habilidad, modalidad, compromiso, estado,
// busqueda, tipoColectivo, ubicacion, aptoPara). Devuelve { items, page, limit, total, totalPages }
// con cada proyecto armado para su tarjeta.
export async function obtenerPaginaDeProyectos(parametros) {
    const { data } = await api.get('/proyectos', { params: parametros })
    return { ...data, items: data.items.map(armarResumen) }
}

export async function obtenerProyectosPublicosDeColaboradora(id, page) {
    const ruta = `/colaboradores/${id}/proyectos`
    try {
        return await obtenerPaginaConTarjetas(ruta, { page })
    } catch (error) {
        if (error.status !== 404 || !error.message.startsWith(`Ruta ${ruta}`)) throw error
    }

    // Las versiones anteriores del back publican el historial por colaboración.
    const historial = await traerTodasLasPaginas(`/colaboradores/${id}/colaboraciones`)
    const ids = new Set(historial.filter(esParticipacionPublica).map(c => c.proyecto?.id).filter(Boolean))
    const proyectos = await Promise.all(Array.from(ids, async proyectoId => {
        try {
            const { data } = await api.get(`/proyectos/${proyectoId}`)
            return data
        } catch (error) {
            if (error.status === 404) return null
            throw error
        }
    }))
    const disponibles = proyectos.filter(Boolean)
    const limit = 3
    return completarTarjetas({
        items: disponibles.slice((page - 1) * limit, page * limit),
        total: disponibles.length, totalPages: Math.ceil(disponibles.length / limit), page, limit,
    })
}

function esParticipacionPublica(colaboracion) {
    if (colaboracion.anonima) return false
    if (colaboracion.estado === 'ACEPTADA') return true
    if (colaboracion.estado !== 'DESANOTADA') return false
    if (colaboracion.estadoAntesDeBaja) return colaboracion.estadoAntesDeBaja === 'ACEPTADA'
    if (typeof colaboracion.fueAceptada === 'boolean') return colaboracion.fueAceptada
    // En el modelo anterior el colectivo solo podía desasociar a alguien ya aceptado.
    return colaboracion.desanotadaPor !== 'COLABORADORA'
}

async function obtenerPaginaConTarjetas(ruta, parametros) {
    const { data } = await api.get(ruta, { params: { limit: 3, ...parametros } })
    return completarTarjetas(data)
}

async function completarTarjetas(data) {
    const ids = [...new Set(data.items.filter((proyecto) => proyecto.colectivo === undefined)
        .map((proyecto) => proyecto.colectivoId).filter(Boolean))]
    const colectivos = new Map(await Promise.all(ids.map(async (id) => {
        const colectivo = await api.get(`/colectivos/${id}`).then(({ data }) => data).catch(() => null)
        return [id, colectivo]
    })))
    const items = data.items.map((proyecto) => armarResumen({
        ...proyecto,
        colectivo: proyecto.colectivo === undefined ? colectivos.get(proyecto.colectivoId) : proyecto.colectivo,
    }))
    return { ...data, items }
}

// Todo lo que muestra el detalle de un proyecto:
// - el proyecto con su colectivo, que viene en la misma respuesta (null si fue dado de baja);
// - cada perfil con `ocupantes`: sus colaboraciones aceptadas (el back solo publica esas);
// - los logros, del más reciente al más viejo (así los ordena el back).
export async function obtenerDetalleProyecto(id, colectivoId = null) {
    const { data: proyecto } = await api.get(`/proyectos/${id}`)
    const esDuenio = Boolean(colectivoId) && proyecto.colectivoId === colectivoId
    const rutaColaboraciones = esDuenio
        ? `/colectivos/${colectivoId}/proyectos/${id}/colaboraciones`
        : `/proyectos/${id}/colaboraciones`
    const [colaboraciones, logros] = await Promise.all([
        traerTodasLasPaginas(rutaColaboraciones),
        traerTodasLasPaginas(`/proyectos/${id}/logros`),
    ])
    const aceptadas = colaboraciones.filter((c) => c.estado === 'ACEPTADA')
    return {
        ...proyecto,
        colectivo: proyecto.colectivo ?? null,
        perfiles: proyecto.perfiles.map((perfil) => ({
            ...perfil,
            ocupantes: aceptadas.filter((colaboracion) => colaboracion.perfilId === perfil.id),
        })),
        logros,
    }
}

// Las primeras búsquedas abiertas (para el Inicio): las filtra el back.
export async function obtenerBusquedasAbiertas(cantidad) {
    const { items } = await obtenerPaginaDeProyectos({ busqueda: 'ABIERTA', limit: cantidad })
    return items
}
