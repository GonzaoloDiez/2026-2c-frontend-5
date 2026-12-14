// Datos del formulario de proyecto: cómo se arman, cómo se validan y cómo se mandan al back.
// En el back, la búsqueda (abierta y fecha de cierre) es de cada perfil.

export const PERFIL_VACIO = {
    descripcion: '',
    requeridas: [],
    opcionales: [],
    cantidad: '',
    tipo: 'HORAS_SEMANALES',
    modalidades: [],
    limite: '',
    busquedaAbierta: true,
    abiertaHasta: '', // AAAA-MM-DD, vacía = sin fecha de cierre
}

export const PROYECTO_VACIO = { titulo: '', descripcion: '', perfiles: [{ ...PERFIL_VACIO }] }

// Fecha de hoy en la zona horaria de quien usa la página, como AAAA-MM-DD
export function hoy(ahora = new Date()) {
    const dos = (n) => String(n).padStart(2, '0')
    return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`
}

// De lo que manda el back (GET del proyecto) a los datos del formulario
export function aFormulario(proyecto) {
    return {
        titulo: proyecto.titulo,
        descripcion: proyecto.descripcion,
        perfiles: proyecto.perfiles.map((perfil) => ({
            id: perfil.id,
            descripcion: perfil.descripcion,
            requeridas: perfil.habilidadesRequeridas.map((habilidad) => habilidad.codigo),
            opcionales: perfil.habilidadesOpcionales.map((habilidad) => habilidad.codigo),
            cantidad: String(perfil.tipoCompromiso.cantidad),
            tipo: perfil.tipoCompromiso.tipo,
            modalidades: perfil.modalidadesColaboracion,
            limite: perfil.limiteColaboraciones == null ? '' : String(perfil.limiteColaboraciones),
            busquedaAbierta: perfil.busquedaAbierta,
            // La fecha del back es el final de ese día en hora local: se muestra ese día
            abiertaHasta: perfil.abiertaHasta ? hoy(new Date(perfil.abiertaHasta)) : '',
        })),
    }
}

// Un perfil del formulario, como lo pide el back (PerfilSchema). Conserva el id si tiene.
export function aPerfilDelBack(perfil) {
    return {
        ...(perfil.id && { id: perfil.id }),
        descripcion: perfil.descripcion.trim(),
        habilidadesRequeridasCodigo: perfil.requeridas,
        habilidadesOpcionalesCodigo: perfil.opcionales,
        tipoCompromiso: { cantidad: Number(perfil.cantidad), tipo: perfil.tipo },
        modalidadesColaboracion: perfil.modalidades,
        limiteColaboraciones: perfil.limite === '' ? null : Number(perfil.limite),
        busquedaAbierta: perfil.busquedaAbierta,
        // Cierra al final de ese día (hora local)
        abiertaHasta: perfil.abiertaHasta ? new Date(`${perfil.abiertaHasta}T23:59:59`).toISOString() : null,
    }
}

// Errores del formulario: { campo: mensaje }. Los de cada perfil van como "perfiles.0.descripcion".
export function validarProyecto(datos, fechaDeHoy = hoy()) {
    const errores = {}
    if (!datos.titulo.trim()) errores.titulo = 'Escribí el título del proyecto.'
    if (!datos.descripcion.trim()) errores.descripcion = 'Escribí una descripción.'
    if (datos.perfiles.length === 0) errores.perfiles = 'Agregá al menos un perfil.'

    datos.perfiles.forEach((perfil, indice) => {
        const campo = (nombre) => `perfiles.${indice}.${nombre}`
        if (!perfil.descripcion.trim()) errores[campo('descripcion')] = 'Describí qué tiene que hacer este perfil.'
        if (perfil.requeridas.length === 0) errores[campo('requeridas')] = 'Elegí al menos una habilidad requerida.'
        const repetidas = perfil.opcionales.filter((codigo) => perfil.requeridas.includes(codigo))
        if (repetidas.length > 0) errores[campo('opcionales')] = 'Una habilidad no puede ser requerida y opcional a la vez.'
        if (!(Number(perfil.cantidad) > 0)) errores[campo('cantidad')] = 'Indicá una cantidad de horas mayor a 0.'
        if (perfil.modalidades.length === 0) errores[campo('modalidades')] = 'Elegí al menos una modalidad.'
        if (perfil.limite !== '' && !(Number.isInteger(Number(perfil.limite)) && Number(perfil.limite) >= 1)) {
            errores[campo('limite')] = 'El límite tiene que ser un número entero mayor o igual a 1, o quedar vacío.'
        }
        if (perfil.abiertaHasta && perfil.abiertaHasta < fechaDeHoy) {
            errores[campo('abiertaHasta')] = 'La fecha de cierre no puede ser anterior a hoy.'
        }
    })
    return errores
}
