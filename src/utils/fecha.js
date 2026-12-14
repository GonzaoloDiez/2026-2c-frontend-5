// Muestra una fecha del back ('2026-12-15' o '2026-12-15T00:00:00.000Z') como '15/12/2026'.
// Toma la parte de la fecha tal como viene, sin convertirla a la zona horaria local
// (si no, '2026-12-15T00:00:00.000Z' se vería como 14/12 en Argentina).
export function formatearFecha(fecha) {
    const [anio, mes, dia] = fecha.slice(0, 10).split('-')
    return `${dia}/${mes}/${anio}`
}
