import { conFiltro, conFiltros, conPagina, hayFiltrosActivos, leerFiltros, leerPagina, parametrosParaElBack } from './filtrosProyectos'

test('lee los filtros y la página de la URL', () => {
    const filtros = leerFiltros(new URLSearchParams('q=mapa&modalidad=GRATUITA&coinciden=1&page=2'))
    expect(filtros).toMatchObject({ q: 'mapa', modalidad: 'GRATUITA', habilidad: '', coinciden: true })
    expect(hayFiltrosActivos(filtros)).toBe(true)
    expect(hayFiltrosActivos(leerFiltros(new URLSearchParams('page=3')))).toBe(false)
})

test('una página que falta o no es válida es la primera', () => {
    expect(leerPagina(new URLSearchParams('page=3'))).toBe(3)
    expect(leerPagina(new URLSearchParams(''))).toBe(1)
    expect(leerPagina(new URLSearchParams('page=0'))).toBe(1)
    expect(leerPagina(new URLSearchParams('page=abc'))).toBe(1)
})

test('al back se mandan solo los filtros elegidos, y "coinciden" como aptoPara', () => {
    const filtros = leerFiltros(new URLSearchParams('busqueda=ABIERTA&coinciden=1'))
    expect(parametrosParaElBack(filtros, 2, 'c1')).toEqual({ busqueda: 'ABIERTA', aptoPara: 'c1', page: 2 })
    // Sin colaboradora con sesión, "coinciden" no se manda
    expect(parametrosParaElBack(filtros, 1, null)).toEqual({ busqueda: 'ABIERTA', page: 1 })
})

test('cambiar un filtro vuelve a la página 1; vaciarlo lo saca de la URL', () => {
    const actuales = new URLSearchParams('modalidad=GRATUITA&page=3')
    expect(conFiltro(actuales, 'estado', 'VIGENTE').toString()).toBe('modalidad=GRATUITA&estado=VIGENTE')
    expect(conFiltro(actuales, 'modalidad', '').toString()).toBe('')
    expect(conFiltro(actuales, 'coinciden', true).toString()).toBe('modalidad=GRATUITA&coinciden=1')
})

test('la página 1 no se escribe en la URL', () => {
    const actuales = new URLSearchParams('q=mapa&page=2')
    expect(conPagina(actuales, 3).toString()).toBe('q=mapa&page=3')
    expect(conPagina(actuales, 1).toString()).toBe('q=mapa')
})

test('conFiltros arma la URL con todos los filtros elegidos, sin página', () => {
    const elegidos = { ...leerFiltros(new URLSearchParams()), estado: 'VIGENTE', busqueda: 'CERRADA', coinciden: true }
    expect(conFiltros(elegidos).toString()).toBe('estado=VIGENTE&busqueda=CERRADA&coinciden=1')
    expect(conFiltros(leerFiltros(new URLSearchParams('page=3'))).toString()).toBe('')
})
