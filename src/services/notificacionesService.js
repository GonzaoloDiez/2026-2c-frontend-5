// Notificaciones automáticas del back (postulaciones, cambios de estado, mensajes, proyectos
// nuevos). Solo las ve su destinatario: el back pide el token.
import { api } from './api.js'
import { traerTodasLasPaginas } from './paginacion.js'

const bandejaDe = (usuario) =>
    usuario.rol === 'COLECTIVO'
        ? `/colectivos/${usuario.colectivoId}/notificaciones`
        : `/colaboradores/${usuario.colaboradorId}/notificaciones`

export async function obtenerNotificaciones(usuario) {
    const avisos = await traerTodasLasPaginas(bandejaDe(usuario))
    return avisos.filter(({ enlace }) => enlace !== '/mensajes')
}

// Cuántas hay sin leer (para el contador de la barra)
export const contarNotificacionesNoLeidas = (usuario) =>
    api.get(bandejaDe(usuario), { params: { page: 1, limit: 1 } }).then((respuesta) => respuesta.data.noLeidas ?? 0)

export const marcarNotificacionLeida = (id) => api.patch(`/notificaciones/${id}/leida`).then((respuesta) => respuesta.data)
