// Reglas de la gestión de un proyecto (funciones puras, testeadas aparte).

// Orden y títulos de los grupos de postulaciones
export const GRUPOS_DE_POSTULACIONES = [
    { estado: 'PENDIENTE', titulo: 'Pendientes' },
    { estado: 'ACEPTADA', titulo: 'Aceptadas' },
    { estado: 'RECHAZADA', titulo: 'Rechazadas' },
    { estado: 'DESANOTADA', titulo: 'Dadas de baja' },
]

// ¿Se puede aceptar otra postulación en este perfil? El back bloquea si alcanzó su límite.
// Devuelve null si se puede, o el motivo si no.
export function motivoParaNoAceptar(perfil, postulaciones) {
    if (!perfil) return 'El perfil ya no existe en el proyecto.'
    if (perfil.limiteColaboraciones == null) return null
    const aceptadas = postulaciones.filter((p) => p.perfilId === perfil.id && p.estado === 'ACEPTADA').length
    return aceptadas >= perfil.limiteColaboraciones
        ? `El perfil ya tiene ${aceptadas} de ${perfil.limiteColaboraciones} lugares ocupados.`
        : null
}

const esUrlHttp = (valor) => {
    try {
        return ['http:', 'https:'].includes(new URL(valor).protocol)
    } catch {
        return false
    }
}

export const LOGRO_VACIO = { titulo: '', descripcion: '', porcentaje: '', urlSistema: '', urlCodigoFuente: '' }

export const logroAFormulario = (logro) => ({
    titulo: logro.titulo,
    descripcion: logro.descripcion ?? '',
    porcentaje: String(logro.porcentajeConcrecion),
    urlSistema: logro.urlSistema ?? '',
    urlCodigoFuente: logro.urlCodigoFuente ?? '',
})

// Como lo pide el back (LogroSchema): las URLs vacías van como null
export const logroAlBack = (datos) => ({
    titulo: datos.titulo.trim(),
    descripcion: datos.descripcion.trim(),
    porcentajeConcrecion: Number(datos.porcentaje),
    urlSistema: datos.urlSistema.trim() || null,
    urlCodigoFuente: datos.urlCodigoFuente.trim() || null,
})

export function validarLogro(datos) {
    const errores = {}
    if (!datos.titulo.trim()) errores.titulo = 'Escribí un título.'
    const porcentaje = Number(datos.porcentaje)
    if (datos.porcentaje === '' || !Number.isInteger(porcentaje) || porcentaje < 0 || porcentaje > 100) {
        errores.porcentaje = 'Indicá un número entero entre 0 y 100.'
    }
    if (datos.urlSistema.trim() && !esUrlHttp(datos.urlSistema.trim())) errores.urlSistema = 'Tiene que ser una URL que empiece con http:// o https://.'
    if (datos.urlCodigoFuente.trim() && !esUrlHttp(datos.urlCodigoFuente.trim())) errores.urlCodigoFuente = 'Tiene que ser una URL que empiece con http:// o https://.'
    return errores
}
