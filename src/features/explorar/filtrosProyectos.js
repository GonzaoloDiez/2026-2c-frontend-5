// Los filtros de Explorar viven en la URL (?q=mapa&modalidad=GRATUITA&page=2): al recargar
// o compartir el enlace se ve lo mismo, y el botón "Atrás" vuelve a los filtros anteriores.
// Los nombres son los mismos que entiende GET /proyectos del back.

// Un string vacío significa "cualquiera" (no se manda al back)
export const FILTROS_INICIALES = {
    q: '',
    habilidad: '',
    modalidad: '',
    compromiso: '',
    estado: '',
    busqueda: '', // 'ABIERTA' | 'CERRADA'
    tipoColectivo: '',
    ubicacion: '',
    coinciden: false, // solo colaboradoras: perfiles para los que tiene todas las habilidades requeridas
}

// Lee los filtros de la URL (`parametros` es un URLSearchParams)
export function leerFiltros(parametros) {
    const filtros = { ...FILTROS_INICIALES }
    Object.keys(FILTROS_INICIALES).forEach((nombre) => {
        if (nombre !== 'coinciden') filtros[nombre] = parametros.get(nombre) ?? ''
    })
    filtros.coinciden = parametros.get('coinciden') === '1'
    return filtros
}

// Número de página de la URL. Si falta o no es válido, la primera.
export function leerPagina(parametros) {
    const pagina = Number.parseInt(parametros.get('page'), 10)
    return pagina > 0 ? pagina : 1
}

export function hayFiltrosActivos(filtros) {
    return Object.keys(FILTROS_INICIALES).some((nombre) => filtros[nombre] !== FILTROS_INICIALES[nombre])
}

// Lo que se le pide al back: la página y solo los filtros elegidos.
// "coinciden" se manda como aptoPara, con el id de la colaboradora que tiene la sesión.
export function parametrosParaElBack(filtros, pagina, colaboradorId) {
    const { coinciden, ...resto } = filtros
    const parametros = Object.fromEntries(Object.entries(resto).filter(([, valor]) => valor !== ''))
    if (coinciden && colaboradorId) parametros.aptoPara = colaboradorId
    return { ...parametros, page: pagina }
}

// Nueva URL con todos los filtros elegidos (al apretar "Buscar"). Solo escribe los que no están
// en su valor inicial y no lleva página: vuelve a la 1, porque la que estaba puede no existir.
export function conFiltros(filtros) {
    const nuevos = new URLSearchParams()
    Object.keys(FILTROS_INICIALES).forEach((nombre) => {
        const valor = filtros[nombre]
        if (valor === FILTROS_INICIALES[nombre] || valor === undefined) return
        nuevos.set(nombre, valor === true ? '1' : valor)
    })
    return nuevos
}

// Nueva URL al cambiar un filtro. Vuelve a la página 1: la que estaba puede no existir con el filtro.
export function conFiltro(parametros, nombre, valor) {
    const nuevos = new URLSearchParams(parametros)
    if (valor === '' || valor === false) nuevos.delete(nombre)
    else nuevos.set(nombre, valor === true ? '1' : valor)
    nuevos.delete('page')
    return nuevos
}

// Nueva URL al cambiar de página (la página 1 no se escribe)
export function conPagina(parametros, pagina) {
    const nuevos = new URLSearchParams(parametros)
    if (pagina > 1) nuevos.set('page', String(pagina))
    else nuevos.delete('page')
    return nuevos
}
