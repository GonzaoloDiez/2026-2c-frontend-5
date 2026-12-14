import { api } from './api.js'


export const iniciarSesion = ({ email, password }) =>
    api.post('/auth/login', { email, password }).then((respuesta) => respuesta.data)

export const registrarColaboradora = (datos) =>
    api.post('/auth/registro/colaborador', datos).then((respuesta) => respuesta.data)

export const registrarColectivo = (datos) =>
    api.post('/auth/registro/colectivo', datos).then((respuesta) => respuesta.data)

export const obtenerMiUsuario = () => api.get('/auth/me').then((respuesta) => respuesta.data)