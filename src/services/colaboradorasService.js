import { api } from './api.js'

// Perfil público de una colaboradora (sin datos de contacto)
export const obtenerColaboradora = (id) =>
    api.get(`/colaboradores/${id}`).then((respuesta) => respuesta.data)

// Una página del historial público: colaboraciones aceptadas o dadas de baja que no son anónimas
export const obtenerColaboracionesPublicas = (id, page) =>
    api.get(`/colaboradores/${id}/colaboraciones`, { params: { page } }).then((respuesta) => respuesta.data)

// La colaboradora se da de baja de una colaboración (es permanente)
export const darmeDeBaja = (colaboracionId, colaboradorId, razon) =>
    api
        .patch(`/colaboraciones/${colaboracionId}/estado`, {
            estado: 'DESANOTADA',
            colaboradorId,
            ...(razon && { razon }),
        })
        .then((respuesta) => respuesta.data)

// Datos de contacto de una colaboradora (GET /colaboradores/:id/contacto, con token).
// El back decide quién puede verlos: la titular, o un colectivo con una postulación aceptada
// de ella. A cualquier otra cuenta le responde 403 (ErrorApi con status 403).
// Devuelve { mail, numeroTelefono } o null si no cargó ninguno.
export const obtenerContacto = (colaboradorId) =>
    api.get(`/colaboradores/${colaboradorId}/contacto`).then((respuesta) => respuesta.data.contacto)
