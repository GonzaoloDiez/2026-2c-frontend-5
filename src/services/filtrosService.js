// Opciones de los filtros de Explorar ("Habilidad" y "Ubicación del colectivo").
// Las arma el back en un solo pedido (GET /proyectos/filtros): el catálogo de habilidades y las
// ubicaciones de los colectivos ya sin repetir. Antes se traían todas las páginas de habilidades y
// de colectivos y se quitaban las repetidas acá.
import { api } from './api.js'
import { describirUbicacion } from '../utils/proyectos'

const porEtiqueta = (a, b) => a.etiqueta.localeCompare(b.etiqueta)

// Devuelve { habilidades, ubicaciones }, cada una como [{ valor, etiqueta }] ordenada por etiqueta:
// - habilidad: valor = código, etiqueta = título;
// - ubicación: valor = el texto que filtra el back, etiqueta = como se muestra en las tarjetas
//   (por ejemplo, "Todo el país").
export async function obtenerOpcionesDeFiltros() {
    const { data } = await api.get('/proyectos/filtros')
    return {
        habilidades: data.habilidades
            .map((habilidad) => ({ valor: habilidad.codigo, etiqueta: habilidad.titulo }))
            .sort(porEtiqueta),
        ubicaciones: data.ubicaciones
            .map((ubicacion) => ({ valor: ubicacion.texto, etiqueta: describirUbicacion(ubicacion) }))
            .sort(porEtiqueta),
    }
}
