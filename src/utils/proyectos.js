// Reglas sobre los proyectos que devuelve el back.
// Un proyecto es { id, titulo, descripcion, colectivoId, estado, perfiles[] } y cada perfil trae
// su propia búsqueda: { busquedaAbierta, abiertaHasta, habilidadesRequeridas, ... }.

// Un perfil recibe postulaciones si el proyecto está vigente, el colectivo dejó la búsqueda
// abierta y todavía no pasó la fecha de cierre (si tiene). Es la misma regla que usa el back.
export function perfilAbierto(perfil, proyecto, ahora = new Date()) {
    const antesDelCierre = !perfil.abiertaHasta || ahora <= new Date(perfil.abiertaHasta)
    return proyecto.estado === 'VIGENTE' && perfil.busquedaAbierta && antesDelCierre
}

// El proyecto tiene búsqueda abierta si al menos uno de sus perfiles la tiene
export function tieneBusquedaAbierta(proyecto) {
    return proyecto.perfiles.some((perfil) => perfilAbierto(perfil, proyecto))
}

// Habilidades requeridas de todos los perfiles, sin repetir: [{ codigo, titulo }]
export function habilidadesRequeridas(proyecto) {
    const porCodigo = new Map()
    proyecto.perfiles
        .flatMap((perfil) => perfil.habilidadesRequeridas)
        .forEach((habilidad) => porCodigo.set(habilidad.codigo, habilidad))
    return [...porCodigo.values()]
}

// La fecha de cierre más cercana entre los perfiles abiertos, o null si ninguno tiene.
// Las fechas del back vienen en formato ISO, que se ordena bien como texto.
export function proximoCierre(proyecto) {
    const fechas = proyecto.perfiles
        .filter((perfil) => perfil.abiertaHasta && perfilAbierto(perfil, proyecto))
        .map((perfil) => perfil.abiertaHasta)
        .sort()
    return fechas[0] ?? null
}

// Texto para el compromiso de un perfil ({ cantidad, tipo }): "10 horas por semana", "1 hora en total"
export function describirCompromiso(compromiso) {
    if (!compromiso) return null
    const horas = compromiso.cantidad === 1 ? '1 hora' : `${compromiso.cantidad} horas`
    const periodo = {
        HORAS_TOTALES: 'en total',
        HORAS_SEMANALES: 'por semana',
        HORAS_MENSUALES: 'por mes',
    }[compromiso.tipo]
    return periodo ? `${horas} ${periodo}` : horas
}

// Texto para el cupo de un perfil: "1 de 2 lugares ocupados" o "Sin límite de lugares".
// limiteColaboraciones null quiere decir que no tiene límite.
export function describirCupo(limite, ocupados) {
    if (limite == null) return 'Sin límite de lugares'
    return limite === 1 ? `${ocupados} de 1 lugar ocupado` : `${ocupados} de ${limite} lugares ocupados`
}

// Texto para la ubicación de un colectivo ({ tipo, texto }). Sin ubicación, devuelve null.
export function describirUbicacion(ubicacion) {
    if (!ubicacion) return null
    if (ubicacion.tipo === 'PAIS') return 'Todo el país'
    if (ubicacion.tipo === 'CABA') return 'CABA'
    return ubicacion.texto
}
