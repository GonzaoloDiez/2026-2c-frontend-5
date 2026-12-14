import { Alert, Box, Checkbox, FormControl, FormControlLabel, FormHelperText, FormLabel } from '@mui/material'
import { useState } from 'react'
import { validarContacto } from '../auth/validaciones.js'
import CampoTexto from '../../components/forms/CampoTexto.jsx'

// Dos columnas en escritorio, una en el celular
const columnas = {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
    gap: 2,
    alignItems: 'start',
    // Mantiene fijos los controles cuando aparece un error al salir del campo.
    '& .MuiFormHelperText-root': { minHeight: '3.4em' },
}

// Contacto y preferencia de contacto de la colaboradora (solo en "Mi cuenta").
// Va dentro de la tarjeta "Tu perfil", como un grupo más.
// contactoDisponible: false si no se pudo leer el contacto guardado (ver perfilService).
const ContactoColaboradora = ({ datos, errores, onCambio, contactoDisponible = true }) => {
    const [revisados, setRevisados] = useState({})
    const errorAlGuardar = Boolean(errores.contactoMail || errores.contactoTelefono)
    const revisar = (evento) => {
        const campo = evento.target.name
        setRevisados((anteriores) => anteriores[campo] ? anteriores : { ...anteriores, [campo]: true })
    }
    const formato = validarContacto(datos)
    const cambiar = (evento) => {
        revisar(evento)
        onCambio(evento.target.name, evento.target.value)
    }

    return (
        <FormControl component="fieldset" variant="standard" fullWidth>
            <FormLabel component="legend">Contacto</FormLabel>
            <FormHelperText sx={{ mb: 2 }}>
                Solo lo ve un colectivo cuando acepta tu postulación a uno de sus proyectos.
            </FormHelperText>
            {!contactoDisponible && (
                // role="none": es un aviso fijo, no una alerta que haya que anunciar al aparecer
                <Alert severity="warning" role="none" sx={{ mb: 2 }}>
                    No pudimos mostrar el contacto que tenés guardado. Si completás estos campos,
                    reemplazan al anterior.
                </Alert>
            )}
            {errorAlGuardar && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    Tus cambios quedaron sin guardar. Revisá los campos de contacto marcados.
                </Alert>
            )}
            <Box sx={columnas}>
                <CampoTexto
                    etiqueta="Mail de contacto"
                    nombre="contactoMail"
                    tipo="email"
                    valor={datos.contactoMail}
                    onChange={cambiar}
                    onBlur={revisar}
                    error={errores.contactoMail || (revisados.contactoMail && formato.contactoMail)}
                    ayuda="Opcional. Por ejemplo, nombre@dominio.org."
                    autoComplete="email"
                    inputMode="email"
                />
                <CampoTexto
                    etiqueta="Teléfono"
                    nombre="contactoTelefono"
                    tipo="tel"
                    valor={datos.contactoTelefono}
                    onChange={cambiar}
                    onBlur={revisar}
                    error={errores.contactoTelefono || (revisados.contactoTelefono && formato.contactoTelefono)}
                    ayuda="Opcional. En Argentina, 10 dígitos con código de área."
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="+54 11 5555-1234"
                />
            </Box>
            <FormControlLabel
                sx={{ alignItems: 'flex-start', mt: 2, mx: 0, p: 1, border: 1, borderColor: 'divider', borderRadius: 1 }}
                control={
                    <Checkbox
                        name="aceptaContacto"
                        checked={datos.aceptaContacto}
                        onChange={(evento) => onCambio('aceptaContacto', evento.target.checked)}
                        sx={{ pt: 0.25 }}
                    />
                }
                label="Quiero que los colectivos me escriban por la mensajería interna cuando haya proyectos para mis habilidades."
            />
        </FormControl>
    )
}

export default ContactoColaboradora
