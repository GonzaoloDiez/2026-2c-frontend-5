import { api } from './api.js'

// El back devuelve los listados de a páginas: { items, page, limit, total, totalPages }.
// Esta función pide una página tras otra y junta todos los items en un solo array.
// Sirve para listados chicos que se filtran en el navegador (como los proyectos en Explorar).
export async function traerTodasLasPaginas(ruta) {
    const items = []
    let pagina = 1
    let totalPaginas = 1

    do {
        const { data } = await api.get(ruta, { params: { page: pagina } })
        items.push(...data.items)
        totalPaginas = data.totalPages
        pagina += 1
    } while (pagina <= totalPaginas)

    return items
}
