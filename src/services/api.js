import axios from 'axios'
import { leerToken } from './sesionGuardada.js'

export const API_URL = (process.env.REACT_APP_API_URL ?? '').replace(/\/+$/, '')

if (!API_URL && process.env.NODE_ENV !== 'test') {
    console.error('Falta REACT_APP_API_URL: el front no sabe dónde está el back (ver .env.example).')
}

export const api = axios.create({
    baseURL: API_URL,
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' }
})

export class ErrorApi extends Error {
    constructor(message, { status = 0, campos = {} } = {}) {
        super(message)
        this.name = 'ErrorApi'
        this.status = status
        this.campos = campos
    }
}

const camposDeDetalles = (detalles) =>
    Array.isArray(detalles)
        ? Object.fromEntries(
              detalles
                  .filter((detalle) => detalle?.message)
                  .map((detalle) => [(detalle.path ?? []).join('.'), detalle.message])
          )
        : {}

export const normalizarError = (error) => {
    if (error instanceof ErrorApi) return error

    if (error.response) {
        const { status, data } = error.response
        return new ErrorApi(data?.message ?? `El servidor respondió con un error (${status}).`, {
            status,
            campos: camposDeDetalles(data?.details)
        })
    }

    if (error.code === 'ECONNABORTED') {
        return new ErrorApi('El servidor tardó demasiado en responder. Probá de nuevo en un momento.')
    }

    if (error.request) {
        return new ErrorApi('No pudimos conectarnos con el servidor. Revisá tu conexión y probá de nuevo.')
    }

    return new ErrorApi(error.message ?? 'Ocurrió un error inesperado.')
}

// `sinSesion: true` en la config del pedido: no se manda el token (lo usan los pedidos con
// la clave de mantenimiento; así un 401 por clave incorrecta no cierra la sesión).
api.interceptors.request.use((config) => {
    const token = leerToken()
    if (token && !config.sinSesion) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

let alExpirarSesion = () => {}
export const cuandoExpireLaSesion = (manejador) => {
    alExpirarSesion = manejador
}

api.interceptors.response.use(
    (respuesta) => respuesta,
    (error) => {
        if (error.response?.status === 401 && error.config?.headers?.Authorization) {
            alExpirarSesion()
        }
        return Promise.reject(normalizarError(error))
    }
)
