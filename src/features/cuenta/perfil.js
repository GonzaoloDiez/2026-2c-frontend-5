import { PERFIL_INICIAL, COLECTIVO_INICIAL, armarRegistroColectivo } from '../auth/registro.js'

const texto = (valor) => valor ?? ''

export const aFormularioColaboradora = (colaboradora, contacto = null) => ({
    ...PERFIL_INICIAL,
    nombreFantasia: texto(colaboradora.nombreFantasia),
    urlPerfilGit: texto(colaboradora.urlPerfilGit),
    nombre: texto(colaboradora.nombre),
    apellido: texto(colaboradora.apellido),
    pronombres: colaboradora.pronombres ?? [],
    presentacion: texto(colaboradora.presentacion),
    habilidadesCodigo: (colaboradora.habilidades ?? []).map((habilidad) => habilidad.codigo),
    contactoMail: texto(contacto?.mail),
    contactoTelefono: texto(contacto?.numeroTelefono),
    aceptaContacto: colaboradora.aceptaContacto === true
})

const aPedidoColaboradora = (formulario) => {
    const mail = formulario.contactoMail.trim()
    const numeroTelefono = formulario.contactoTelefono.trim()
    return {
        nombreFantasia: formulario.nombreFantasia.trim(),
        urlPerfilGit: formulario.urlPerfilGit.trim(),
        nombre: formulario.nombre.trim(),
        apellido: formulario.apellido.trim(),
        pronombres: [...formulario.pronombres].sort(),
        presentacion: formulario.presentacion.trim(),
        habilidadesCodigo: [...formulario.habilidadesCodigo].sort(),
        contacto: mail || numeroTelefono ? { mail: mail || null, numeroTelefono: numeroTelefono || null } : null,
        aceptaContacto: formulario.aceptaContacto
    }
}


export const aFormularioColectivo = (colectivo) => ({
    ...COLECTIVO_INICIAL,
    nombre: texto(colectivo.nombre),
    tipo: texto(colectivo.tipo),
    descripcion: texto(colectivo.descripcion),
    ubicacionTipo: texto(colectivo.ubicacion?.tipo),
    ubicacionTexto: texto(colectivo.ubicacion?.texto)
})

const aPedidoColectivo = (formulario) => {
    const { email: _email, password: _password, ...datos } = armarRegistroColectivo(
        { email: '', password: '' },
        formulario
    )
    return datos
}

const diferencias = (original, actual) =>
    Object.fromEntries(
        Object.entries(actual).filter(([campo, valor]) => JSON.stringify(valor) !== JSON.stringify(original[campo]))
    )

export const cambiosColaboradora = (original, actual) =>
    diferencias(aPedidoColaboradora(original), aPedidoColaboradora(actual))

export const cambiosColectivo = (original, actual) =>
    diferencias(aPedidoColectivo(original), aPedidoColectivo(actual))
