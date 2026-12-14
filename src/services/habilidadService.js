import { api } from './api.js'

export const obtenerHabilidades = async () => {
    const habilidades = []
    let pagina = 1
    let totalPaginas = 1

    do {
        const { data } = await api.get('/habilidades', { params: { page: pagina } })
        habilidades.push(...data.items)
        totalPaginas = data.totalPages
        pagina += 1
    } while (pagina <= totalPaginas)

    return habilidades
}

// CATÁLOGO. Leerlo es público. Darlo de alta, editarlo o darlo de baja es tarea del equipo
// administrativo de Código a Voluntad: el back lo pide con la clave de mantenimiento
// (header X-Clave-Mantenimiento), no con una cuenta. El código lo genera el back a partir
// del título y no cambia.
export const obtenerPaginaDeHabilidades = (page) =>
    api.get('/habilidades', { params: { page } }).then((respuesta) => respuesta.data)

const conClave = (clave) => ({ headers: { 'X-Clave-Mantenimiento': clave }, sinSesion: true })

export const crearHabilidad = ({ titulo, descripcion }, clave) =>
    api.post('/habilidades', { titulo, descripcion }, conClave(clave)).then((respuesta) => respuesta.data)

export const actualizarHabilidad = (codigo, { titulo, descripcion }, clave) =>
    api.put(`/habilidades/${codigo}`, { titulo, descripcion }, conClave(clave)).then((respuesta) => respuesta.data)

export const eliminarHabilidad = (codigo, clave) => api.delete(`/habilidades/${codigo}`, conClave(clave))
