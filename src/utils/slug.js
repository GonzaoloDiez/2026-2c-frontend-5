// Código de una habilidad a partir de su título: la misma regla que usa el back
// (sin tildes, en minúsculas y con "_" como separador). "Diseño Gráfico" → "diseno_grafico".
export function codigoDeHabilidad(titulo) {
    return titulo
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
}
