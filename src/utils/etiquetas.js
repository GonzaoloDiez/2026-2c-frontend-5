// Textos para mostrar los valores fijos que usa el back (enums).
// Los tipos de colectivo ya estaban definidos para el registro: se reusan.
import { TIPOS_COLECTIVO } from '../features/auth/registro.js'

export { TIPOS_COLECTIVO }

export const ESTADOS_PROYECTO = [
    { valor: 'VIGENTE', etiqueta: 'Vigente' },
    { valor: 'FINALIZADO', etiqueta: 'Finalizado' },
]

export const MODALIDADES = [
    { valor: 'GRATUITA', etiqueta: 'Gratuita' },
    { valor: 'INCENTIVO', etiqueta: 'Con incentivo' },
    { valor: 'CONTRATACION', etiqueta: 'Contratación' },
]

export const COMPROMISOS = [
    { valor: 'HORAS_TOTALES', etiqueta: 'Horas totales' },
    { valor: 'HORAS_SEMANALES', etiqueta: 'Horas por semana' },
    { valor: 'HORAS_MENSUALES', etiqueta: 'Horas por mes' },
]

// Devuelve la etiqueta de un valor dentro de una lista (o el valor tal cual, si no está)
export function etiquetaDe(lista, valor) {
    return lista.find((opcion) => opcion.valor === valor)?.etiqueta ?? valor
}
