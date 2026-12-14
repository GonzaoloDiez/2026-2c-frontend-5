import { api } from './api.js'

// Provincias y localidades que el back tiene en su caché de la API de geoinformación
// (GET /geoinformation/provinces y /geoinformation/locations). Se precargan para ofrecerlas
// en los formularios y evitar errores de tipeo. Mientras la caché del back no tenga datos,
// responde null: en ese caso el pedido se considera fallido.

// La API trae CABA como una provincia más, pero en la ubicación tiene su propio tipo.
const ID_CABA = '02'

const ordenar = (a, b) => a.localeCompare(b, 'es')

// Una promesa por recurso: se pide una sola vez por sesión del navegador.
// Si falla, se descarta para poder reintentar la próxima vez.
const cache = {}
const unaVez = (clave, pedir) => {
    if (!cache[clave]) {
        cache[clave] = pedir().catch((error) => {
            delete cache[clave]
            throw error
        })
    }
    return cache[clave]
}

const listaDe = (respuesta) => {
    if (!Array.isArray(respuesta.data)) throw new Error('El listado todavía no está disponible.')
    return respuesta.data
}

// Nombres de las 23 provincias, ordenados.
export const obtenerProvincias = () =>
    unaVez('provincias', () =>
        api.get('/geoinformation/provinces').then((respuesta) =>
            listaDe(respuesta)
                .filter((provincia) => provincia.id !== ID_CABA)
                .map((provincia) => provincia.nombre)
                .sort(ordenar)
        )
    )

// Localidades como { nombre, provincia }, sin repetidos y ordenadas por nombre.
export const obtenerLocalidades = () =>
    unaVez('localidades', () =>
        api.get('/geoinformation/locations').then((respuesta) => {
            const unicas = new Map()
            listaDe(respuesta).forEach((localidad) => {
                const provincia = localidad.provincia?.nombre ?? ''
                unicas.set(`${localidad.nombre}|${provincia}`, { nombre: localidad.nombre, provincia })
            })
            return [...unicas.values()].sort((a, b) => ordenar(a.nombre, b.nombre) || ordenar(a.provincia, b.provincia))
        })
    )
