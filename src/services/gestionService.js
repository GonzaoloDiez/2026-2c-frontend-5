// Gestión de un proyecto por su colectivo: postulaciones, logros y búsqueda de colaboradoras.
import { api } from './api.js'
import { traerTodasLasPaginas } from './paginacion.js'

const proyecto = (colectivoId, proyectoId) => `/colectivos/${colectivoId}/proyectos/${proyectoId}`
const datos = (respuesta) => respuesta.data

// Todas las postulaciones del proyecto (se agrupan por estado en la pantalla).
export const obtenerPostulaciones = (colectivoId, proyectoId) =>
    traerTodasLasPaginas(`${proyecto(colectivoId, proyectoId)}/colaboraciones`)

// Aceptar, rechazar o desasociar (DESANOTADA). `razon` solo al desasociar.
export const cambiarEstadoPostulacion = (id, colectivoId, estado, razon) =>
    api.patch(`/colaboraciones/${id}/estado`, { estado, colectivoId, ...(razon && { razon }) }).then(datos)

// LOGROS
export const obtenerLogros = (colectivoId, proyectoId, page) =>
    api.get(`${proyecto(colectivoId, proyectoId)}/logros`, { params: { page } }).then(datos)

export const crearLogro = (colectivoId, proyectoId, logro) =>
    api.post(`${proyecto(colectivoId, proyectoId)}/logros`, logro).then(datos)

export const actualizarLogro = (colectivoId, proyectoId, logroId, logro) =>
    api.put(`${proyecto(colectivoId, proyectoId)}/logros/${logroId}`, logro).then(datos)

export const eliminarLogro = (colectivoId, proyectoId, logroId) =>
    api.delete(`${proyecto(colectivoId, proyectoId)}/logros/${logroId}`)

// Colaboradoras aptas para un perfil, ordenadas por coincidencias (las ordena y pagina el back)
export const buscarColaboradoras = ({ colectivoId, proyectoId, perfilId, aceptaContacto, page }) =>
    api
        .get('/colaboradores/sugeridos', {
            params: { colectivoId, proyectoId, perfilId, page, ...(aceptaContacto && { aceptaContacto: true }) },
        })
        .then(datos)
