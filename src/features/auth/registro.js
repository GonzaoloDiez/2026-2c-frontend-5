export const TIPOS_CUENTA = {
    COLABORADORA: 'colaboradora',
    COLECTIVO: 'colectivo'
}

export const PRONOMBRES = [
    { valor: 'ELLA', etiqueta: 'Ella' },
    { valor: 'EL', etiqueta: 'Él' },
    { valor: 'ELLE', etiqueta: 'Elle' },
    { valor: 'ELLO', etiqueta: 'Ello' }
]

export const TIPOS_COLECTIVO = [
    { valor: 'ASOCIACION_BARRIAL', etiqueta: 'Asociación barrial' },
    { valor: 'ASAMBLEA', etiqueta: 'Asamblea' },
    { valor: 'FUNDACION', etiqueta: 'Fundación' },
    { valor: 'ONG', etiqueta: 'ONG' }
]

export const TIPOS_UBICACION = [
    { valor: 'CIUDAD_BARRIO', etiqueta: 'Ciudad o barrio', textoFijo: null, etiquetaTexto: 'Ciudad o barrio' },
    { valor: 'CABA', etiqueta: 'Ciudad Autónoma de Buenos Aires', textoFijo: 'CABA' },
    { valor: 'PROVINCIA', etiqueta: 'Provincia', textoFijo: null, etiquetaTexto: 'Provincia' },
    { valor: 'PAIS', etiqueta: 'Todo el país', textoFijo: 'Argentina' }
]

export const PROVINCIAS = [
    'Buenos Aires', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes', 'Entre Ríos',
    'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza', 'Misiones', 'Neuquén', 'Río Negro',
    'Salta', 'San Juan', 'San Luis', 'Santa Cruz', 'Santa Fe', 'Santiago del Estero',
    'Tierra del Fuego, Antártida e Islas del Atlántico Sur', 'Tucumán'
]

export const tipoDeUbicacion = (valor) => TIPOS_UBICACION.find((tipo) => tipo.valor === valor)

export const CUENTA_INICIAL = { email: '', password: '', confirmacion: '' }

export const PERFIL_INICIAL = {
    nombreFantasia: '',
    urlPerfilGit: '',
    nombre: '',
    apellido: '',
    pronombres: [],
    presentacion: '',
    habilidadesCodigo: []
}

export const COLECTIVO_INICIAL = {
    nombre: '',
    tipo: '',
    descripcion: '',
    ubicacionTipo: '',
    ubicacionTexto: ''
}

const sinVacios = (objeto) =>
    Object.fromEntries(
        Object.entries(objeto).filter(([, valor]) =>
            Array.isArray(valor) ? valor.length > 0 : typeof valor === 'string' ? valor !== '' : valor != null
        )
    )

const recortar = (objeto) =>
    Object.fromEntries(
        Object.entries(objeto).map(([clave, valor]) => [clave, typeof valor === 'string' ? valor.trim() : valor])
    )

const credenciales = (cuenta) => ({ email: cuenta.email.trim(), password: cuenta.password })

export const armarRegistroColaboradora = (cuenta, perfil) => ({
    ...credenciales(cuenta),
    ...sinVacios(recortar(perfil))
})

export const armarRegistroColectivo = (cuenta, colectivo) => {
    const { ubicacionTipo, ubicacionTexto, ...datos } = recortar(colectivo)
    const tipoUbicacion = tipoDeUbicacion(ubicacionTipo)
    const ubicacion = tipoUbicacion
        ? { tipo: tipoUbicacion.valor, texto: tipoUbicacion.textoFijo ?? ubicacionTexto }
        : undefined

    return { ...credenciales(cuenta), ...datos, ...(ubicacion && { ubicacion }) }
}
