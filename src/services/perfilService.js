import { api } from './api.js'

//   COLABORADOR → GET /colaboradores/:id incluye contacto para la propia cuenta
//   COLECTIVO   → GET /colectivos/:id
//   ADMIN       → no tiene perfil para editar
export const obtenerMiCuenta = async (usuario) => {
    if (usuario.rol === 'COLECTIVO') {
        const { data: colectivo } = await api.get(`/colectivos/${usuario.colectivoId}`)
        return { usuario, colectivo }
    }

    if (usuario.rol === 'COLABORADOR') {
        const { data: colaboradora } = await api.get(`/colaboradores/${usuario.colaboradorId}`)
        return { usuario, colaboradora, contacto: colaboradora.contacto, contactoDisponible: 'contacto' in colaboradora }
    }

    return { usuario }
}

export const guardarColaboradora = (id, cambios) =>
    api.patch(`/colaboradores/${id}`, cambios).then((respuesta) => respuesta.data)

export const guardarColectivo = (id, cambios) =>
    api.patch(`/colectivos/${id}`, cambios).then((respuesta) => respuesta.data)

// La baja lógica del perfil invalida la sesión de esa cuenta.
export function darDeBajaMiCuenta(usuario) {
    if (usuario.rol === 'COLECTIVO') return api.delete(`/colectivos/${usuario.colectivoId}`)
    if (usuario.rol === 'COLABORADOR') return api.delete(`/colaboradores/${usuario.colaboradorId}`)
    throw new Error('Este tipo de cuenta no admite la baja de perfil.')
}
