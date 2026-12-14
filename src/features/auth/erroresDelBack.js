// Traduce los errores de validación del back (ErrorApi.campos, con rutas como 'contacto.mail')
// a los campos del formulario, para mostrarlos al lado de cada uno.
//
//   alias:    { 'contacto.mail': 'contactoMail', ... } para las rutas que se llaman distinto
//   campos:   los nombres de campo que tiene el formulario
//
// Devuelve { errores, sinCampo }: sinCampo son los mensajes que no corresponden a ningún campo
// del formulario (se muestran en el aviso general para no perderlos).
export const erroresDelBack = (error, { alias = {}, campos = [] } = {}) => {
    const errores = {}
    const sinCampo = []

    Object.entries(error?.campos ?? {}).forEach(([ruta, mensaje]) => {
        const campo = alias[ruta] ?? ruta
        if (campos.includes(campo)) {
            errores[campo] = mensaje
        } else {
            sinCampo.push(mensaje)
        }
    })

    return { errores, sinCampo }
}

// Mensaje general: el del back, más los detalles que no se pudieron ubicar en un campo.
export const mensajeGeneral = (error, sinCampo = []) =>
    [error.message, ...sinCampo].filter(Boolean).join(' ')
