// Postulaciones de las colaboradoras a los perfiles de un proyecto.
// En el back se llaman "colaboraciones": nacen PENDIENTE y el colectivo las acepta o rechaza.
import { api } from './api.js'
import { traerTodasLasPaginas } from './paginacion.js'

// Postularse a un perfil. `anonima`: si es true, en las páginas públicas no se dice quién es.
// Errores del back: 400 si le faltan habilidades o la búsqueda está cerrada,
// 409 si ya tiene una postulación pendiente o aceptada para ese perfil.
export async function postularse(proyectoId, { perfilId, colaboradorId, anonima }) {
    const { data } = await api.post(`/proyectos/${proyectoId}/colaboraciones`, {
        perfilId,
        colaboradorId,
        anonima,
    })
    return data
}

// Una página de TODAS las postulaciones de la colaboradora (pendientes, aceptadas, rechazadas,
// dadas de baja y anónimas). Solo la dueña: el back pide su token.
export async function obtenerMisPostulaciones(colaboradorId, page) {
    const { data } = await api.get(`/colaboradores/${colaboradorId}/postulaciones`, { params: { page, limit: 3 } })
    return data
}

// Todas, para saber el estado de cada perfil en el detalle de un proyecto.
export async function obtenerTodasMisPostulaciones(colaboradorId) {
    return traerTodasLasPaginas(`/colaboradores/${colaboradorId}/postulaciones`)
}
