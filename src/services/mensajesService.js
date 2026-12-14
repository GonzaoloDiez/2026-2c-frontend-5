// Mensajes internos: los colectivos escriben a colaboradoras que aceptan recibirlos.
import { api } from './api.js'
import { traerTodasLasPaginas } from './paginacion.js'
import { obtenerColaboradora } from './colaboradorasService'

export async function obtenerContactosEnviados(colectivoId) {
    const mensajes = await traerTodasLasPaginas(`/colectivos/${colectivoId}/mensajes`)
    return new Set(mensajes.map(({ colaboradorId }) => colaboradorId))
}

// Cada mensaje ya trae, en la misma respuesta, el colectivo (`colectivo.nombre`), la colaboradora
// (`colaborador`, solo datos públicos) y el proyecto (`proyecto.titulo`). Si alguno fue dado de
// baja, viene en null.

// Una página de la bandeja de la colaboradora
export const obtenerMensajes = (colaboradorId, page) =>
    api.get(`/colaboradores/${colaboradorId}/mensajes`, { params: { page } }).then((respuesta) => respuesta.data)

export const marcarComoLeido = (id) =>
    api.patch(`/mensajes/${id}`, { leido: true }).then((respuesta) => respuesta.data)

// Cuántos mensajes sin leer tiene (para el contador de la barra): lo cuenta el back.
export async function contarNoLeidos(colaboradorId) {
    const { data } = await api.get(`/colaboradores/${colaboradorId}/mensajes`, { params: { page: 1, limit: 1 } })
    return data.noLeidos ?? 0
}

export const obtenerMensajesEnviados = (colectivoId, page) =>
    api.get(`/colectivos/${colectivoId}/mensajes`, { params: { page } }).then(({ data }) => data)

const siExiste = (peticion) => peticion.catch((error) => {
    if (error.status === 404) return null
    throw error
})

// El mensaje sigue disponible si el proyecto o la persona se dieron de baja.
export async function obtenerDetallesMensaje({ colaboradorId, proyectoId, perfilId }) {
    const [colaboradora, proyecto] = await Promise.all([
        colaboradorId && siExiste(obtenerColaboradora(colaboradorId)),
        proyectoId && siExiste(api.get(`/proyectos/${proyectoId}`).then(({ data }) => data)),
    ])
    return {
        colaboradora,
        proyecto,
        perfil: proyecto?.perfiles?.find((item) => item.id === perfilId),
    }
}

export const enviarMensaje = ({ colectivoId, colaboradorId, proyectoId, perfilId, asunto, texto }) =>
    api.post('/mensajes', { colectivoId, colaboradorId, proyectoId, perfilId, asunto, texto }).then((respuesta) => respuesta.data)
