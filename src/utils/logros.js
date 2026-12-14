// Reglas sobre los logros (avances) de un proyecto.

// Resume el avance a partir de los logros, ordenados del más reciente al más viejo:
// - el porcentaje vigente es el del logro más reciente;
// - cada enlace sale del logro más reciente que lo tenga (un logro nuevo puede no repetirlo).
export function resumirAvance(logros) {
    return {
        porcentaje: logros[0]?.porcentajeConcrecion ?? 0,
        urlSistema: logros.find((logro) => logro.urlSistema)?.urlSistema ?? null,
        urlCodigoFuente: logros.find((logro) => logro.urlCodigoFuente)?.urlCodigoFuente ?? null,
    }
}
