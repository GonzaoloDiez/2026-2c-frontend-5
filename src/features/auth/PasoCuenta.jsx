import { Typography } from '@mui/material'
import CampoTexto from '../../components/forms/CampoTexto.jsx'
import FormSection from '../../components/forms/FormSection.jsx'
import { TIPOS_CUENTA } from './registro.js'

const QUE_SIGUE = {
    [TIPOS_CUENTA.COLABORADORA]: 'Después te pedimos tu perfil: cómo te identificás y tus habilidades.',
    [TIPOS_CUENTA.COLECTIVO]: 'Después te pedimos los datos del colectivo: nombre, tipo y a qué se dedica.'
}

const PasoCuenta = ({ tipo, datos, errores, onCambio, aviso, children }) => {
    const cambiar = (evento) => onCambio(evento.target.name, evento.target.value)

    return (
        <FormSection titulo="Tu cuenta">
            {aviso}
            <CampoTexto
                etiqueta="Email"
                nombre="email"
                tipo="email"
                valor={datos.email}
                onChange={cambiar}
                error={errores.email}
                requerido
                autoComplete="email"
                inputMode="email"
            />
            <CampoTexto
                etiqueta="Contraseña"
                nombre="password"
                tipo="password"
                valor={datos.password}
                onChange={cambiar}
                error={errores.password}
                ayuda="Al menos 8 caracteres."
                requerido
                autoComplete="new-password"
            />
            <CampoTexto
                etiqueta="Repetí la contraseña"
                nombre="confirmacion"
                tipo="password"
                valor={datos.confirmacion}
                onChange={cambiar}
                error={errores.confirmacion}
                requerido
                autoComplete="new-password"
            />
            <Typography variant="body2" color="text.secondary">{QUE_SIGUE[tipo]}</Typography>
            {children}
        </FormSection>
    )
}

export default PasoCuenta
