import { PROVINCIAS, tipoDeUbicacion } from './registro.js'
import { TERMINACIONES_DE_DOMINIO } from '../../utils/dominiosCorreo'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const URL_HTTP = /^https?:\/\/[^\s.]+\.[^\s]+$/i

const validarEmail = (email) => {
    const limpio = email.trim()
    if (!limpio) return 'Ingresá tu email.'
    if (!EMAIL.test(limpio)) return 'Revisá el email: tiene que tener la forma nombre@dominio.org.'
    return null
}

const largoMaximo = (valor, maximo) =>
    valor.trim().length > maximo ? `No puede superar los ${maximo} caracteres.` : null

const agregar = (errores, campo, error) => {
    if (error) errores[campo] = error
}

// LOGIN

export const validarLogin = ({ email, password }) => {
    const errores = {}
    agregar(errores, 'email', validarEmail(email))
    if (!password) errores.password = 'Ingresá tu contraseña.'
    return errores
}


export const validarCuenta = ({ email, password, confirmacion }) => {
    const errores = {}
    agregar(errores, 'email', validarEmail(email))

    // bcrypt (en el back) solo usa los primeros 72 caracteres.
    if (!password) errores.password = 'Elegí una contraseña.'
    else if (password.length < 8) errores.password = 'La contraseña tiene que tener al menos 8 caracteres.'
    else if (password.length > 72) errores.password = 'La contraseña no puede superar los 72 caracteres.'

    if (!confirmacion) errores.confirmacion = 'Repetí la contraseña.'
    else if (password && confirmacion !== password) errores.confirmacion = 'Las contraseñas no coinciden.'

    return errores
}

export const validarPerfilColaboradora = (perfil) => {
    const errores = {}
    const fantasia = perfil.nombreFantasia.trim()
    const git = perfil.urlPerfilGit.trim()
    const nombre = perfil.nombre.trim()
    const apellido = perfil.apellido.trim()

    if (!fantasia && !git && !nombre && !apellido) {
        errores.identificacion =
            'Completá al menos una forma de identificarte: nombre de fantasía, perfil de git, o nombre y apellido.'
    }

    agregar(errores, 'nombreFantasia', largoMaximo(perfil.nombreFantasia, 50))

    if (git && !URL_HTTP.test(git)) {
        errores.urlPerfilGit = 'Revisá la dirección: tiene que empezar con https:// (por ejemplo, https://github.com/tu-usuario).'
    }

    if (nombre && !apellido) errores.apellido = 'Si ponés tu nombre, poné también tu apellido.'
    if (apellido && !nombre) errores.nombre = 'Si ponés tu apellido, poné también tu nombre.'
    agregar(errores, 'nombre', errores.nombre ?? largoMaximo(perfil.nombre, 50))
    agregar(errores, 'apellido', errores.apellido ?? largoMaximo(perfil.apellido, 50))

    agregar(errores, 'presentacion', largoMaximo(perfil.presentacion, 500))

    if (perfil.habilidadesCodigo.length === 0) {
        errores.habilidadesCodigo = 'Elegí al menos una habilidad: con ellas te sugerimos proyectos.'
    }

    return errores
}


export const validarDatosColectivo = (colectivo) => {
    const errores = {}

    if (!colectivo.nombre.trim()) errores.nombre = 'Ingresá el nombre del colectivo.'
    if (!colectivo.tipo) errores.tipo = 'Elegí qué tipo de colectivo es.'
    if (!colectivo.descripcion.trim()) errores.descripcion = 'Contá brevemente qué hace el colectivo.'

    const tipoUbicacion = tipoDeUbicacion(colectivo.ubicacionTipo)
    const texto = colectivo.ubicacionTexto.trim()
    if (tipoUbicacion && !tipoUbicacion.textoFijo) {
        if (!texto) {
            errores.ubicacionTexto = `Indicá ${tipoUbicacion.valor === 'PROVINCIA' ? 'la provincia' : 'la ciudad o el barrio'}.`
        } else if (tipoUbicacion.valor === 'PROVINCIA' && !PROVINCIAS.includes(texto)) {
            errores.ubicacionTexto = 'Elegí una provincia de la lista.'
        }
    }

    return errores
}

const MAIL_CONTACTO = /^(?:[a-z0-9_'+-]+\.)*[a-z0-9_'+-]*[a-z0-9_+-]@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i
const TELEFONO = /^\+?(?:\d+[ -]?)?(?:\(\d+\)[ -]?)?\d+(?:[ -]\d+)*$/

const validarTelefono = (telefono) => {
    if (!telefono) return null
    if (telefono.length > 21 || !TELEFONO.test(telefono)) return 'Revisá el teléfono. Usá un formato como +54 11 5555-1234.'

    const digitos = telefono.replace(/\D/g, '')
    if (telefono.startsWith('+') && !digitos.startsWith('54')) {
        return /^[1-9]\d{6,14}$/.test(digitos) ? null : 'Revisá el teléfono. Incluí el código de país y entre 7 y 15 dígitos.'
    }

    // Quitamos el código internacional argentino y el 9 de celular, o el 0 de larga distancia.
    const nacional = telefono.startsWith('+')
        ? digitos.slice(digitos.startsWith('549') ? 3 : 2)
        : digitos.replace(/^0/, '')
    return /^[1-9]\d{9}$/.test(nacional) ? null : 'Revisá el teléfono. El código de área y el número deben sumar 10 dígitos.'
}

export const validarContacto = ({ contactoMail, contactoTelefono }) => {
    const errores = {}
    const mail = contactoMail.trim()
    if (mail) {
        const [nombre, dominio] = mail.split('@')
        if (mail.length > 254 || nombre.length > 64 || dominio?.split('.').some((parte) => parte.length > 63)) {
            errores.contactoMail = 'Revisá el mail. La dirección es demasiado larga.'
        } else if (!MAIL_CONTACTO.test(mail)) {
            errores.contactoMail = 'Revisá el mail. Usá el formato nombre@dominio.org.'
        } else if (!TERMINACIONES_DE_DOMINIO.has(dominio.split('.').pop().toLowerCase())) {
            errores.contactoMail = 'Revisá el mail. La terminación del dominio no está registrada.'
        }
    }
    agregar(errores, 'contactoTelefono', validarTelefono(contactoTelefono.trim()))
    return errores
}
