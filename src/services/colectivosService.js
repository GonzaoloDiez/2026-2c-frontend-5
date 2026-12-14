// Colectivos del back y sus proyectos (todo paginado por el back).
import { api } from './api.js'
import { habilidadesRequeridas } from '../utils/proyectos'

export const COLECTIVOS_POR_PAGINA = 6

// Una página de colectivos: { items, page, limit, total, totalPages }
export async function obtenerPaginaDeColectivos(page) {
    const { data } = await api.get('/colectivos', { params: { page, limit: COLECTIVOS_POR_PAGINA } })
    return data
}

export async function obtenerColectivo(id) {
    const { data } = await api.get(`/colectivos/${id}`)
    return data
}

// Una página de los proyectos de un colectivo, armados para ProyectoCard
export async function obtenerProyectosDelColectivo(colectivo, page) {
    const { data } = await api.get(`/colectivos/${colectivo.id}/proyectos`, { params: { page, limit: 3 } })
    return {
        ...data,
        items: data.items.map((proyecto) => ({ ...proyecto, colectivo, habilidades: habilidadesRequeridas(proyecto) })),
    }
}
