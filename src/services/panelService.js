// Lo que hace un colectivo con sus proyectos: listarlos, crearlos, editarlos, cerrar o abrir
// la búsqueda, finalizarlos y eliminarlos. Todo va por /colectivos/:colectivoId/proyectos.
import { api } from './api.js'

const proyectosDe = (colectivoId) => `/colectivos/${colectivoId}/proyectos`
const datos = (respuesta) => respuesta.data

// Una página de los proyectos del colectivo
export const obtenerMisProyectos = (colectivoId, page) =>
    api.get(proyectosDe(colectivoId), { params: { page, limit: 3 } }).then(datos)

// Un proyecto del colectivo (404 si no es suyo)
export const obtenerMiProyecto = (colectivoId, proyectoId) =>
    api.get(`${proyectosDe(colectivoId)}/${proyectoId}`).then(datos)

// Finalizar es irreversible: el proyecto deja de recibir postulaciones
export const finalizarProyecto = (colectivoId, proyectoId) =>
    api.patch(`${proyectosDe(colectivoId)}/${proyectoId}`, { estado: 'FINALIZADO' }).then(datos)

export const eliminarProyecto = (colectivoId, proyectoId) => api.delete(`${proyectosDe(colectivoId)}/${proyectoId}`)

// En el back la búsqueda es de cada perfil: cerrar o abrir la del proyecto es cambiar la de todos
export const cambiarBusqueda = (colectivoId, proyecto, abierta) =>
    Promise.all(
        proyecto.perfiles.map((perfil) =>
            api.patch(`${proyectosDe(colectivoId)}/${proyecto.id}/perfiles/${perfil.id}`, { busquedaAbierta: abierta })
        )
    )

// Crea un perfil. El back avisa a las colaboradoras aptas y dice a cuántas (colaboradorasAvisadas).
const crearPerfil = (base, perfil) => api.post(`${base}/perfiles`, perfil).then((r) => r.data.colaboradorasAvisadas ?? 0)

// Alta: primero el proyecto (título y descripción) y después cada perfil.
// Devuelve { proyecto, avisadas }: a cuántas colaboradoras se avisó en total.
export async function crearProyecto(colectivoId, { titulo, descripcion }, perfiles) {
    const proyecto = await api.post(proyectosDe(colectivoId), { titulo, descripcion }).then(datos)
    let avisadas = 0
    for (const perfil of perfiles) {
        avisadas += await crearPerfil(`${proyectosDe(colectivoId)}/${proyecto.id}`, perfil)
    }
    return { proyecto, avisadas }
}

// Edición: título y descripción, y los perfiles (los que siguen se reemplazan, los nuevos se
// crean y los que se sacaron se borran). `perfiles` trae `id` en los que ya existían.
// Devuelve { avisadas }.
export async function actualizarProyecto(colectivoId, proyectoId, { titulo, descripcion }, perfiles, idsOriginales) {
    const base = `${proyectosDe(colectivoId)}/${proyectoId}`
    await api.patch(base, { titulo, descripcion })
    const quedan = perfiles.filter((perfil) => perfil.id).map((perfil) => perfil.id)
    for (const id of idsOriginales.filter((original) => !quedan.includes(original))) {
        await api.delete(`${base}/perfiles/${id}`)
    }
    let avisadas = 0
    for (const { id, ...perfil } of perfiles) {
        if (id) await api.put(`${base}/perfiles/${id}`, perfil)
        else avisadas += await crearPerfil(base, perfil)
    }
    return { avisadas } // a cuántas se avisó por los perfiles nuevos
}
