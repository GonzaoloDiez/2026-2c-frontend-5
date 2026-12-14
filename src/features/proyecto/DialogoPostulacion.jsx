import { useState } from 'react'
import {
    Alert,
    Box,
    DialogContentText,
    FormControl,
    FormControlLabel,
    FormLabel,
    Radio,
    RadioGroup,
    Typography,
} from '@mui/material'
import DialogoFormulario from '../../components/forms/DialogoFormulario.jsx'

// Texto de cada opción: el nombre y abajo qué significa
const Opcion = ({ titulo, detalle }) => (
    <Box sx={{ py: 0.5 }}>
        <Typography component="span" sx={{ display: 'block', fontWeight: 600 }}>{titulo}</Typography>
        <Typography component="span" variant="body2" color="text.secondary" sx={{ display: 'block' }}>{detalle}</Typography>
    </Box>
)

// Diálogo para confirmar la postulación a un perfil y elegir si es pública o anónima.
// onEnviar(anonima): hace el pedido al back. Si falla, el error se muestra acá.
const DialogoPostulacion = ({ perfil, onEnviar, onCerrar }) => {
    const [visibilidad, setVisibilidad] = useState('publica')
    const [enviando, setEnviando] = useState(false)
    const [error, setError] = useState('')

    const enviar = async (evento) => {
        evento.preventDefault()
        if (enviando) return
        setEnviando(true)
        setError('')
        try {
            await onEnviar(visibilidad === 'anonima')
        } catch (problema) {
            setError(problema.message)
            setEnviando(false)
        }
    }

    return (
        <DialogoFormulario idTitulo="postulacion-titulo" titulo="Postularte a este perfil"
            onCerrar={onCerrar} onSubmit={enviar} enviando={enviando} textoSubmit="Enviar postulación" textoEnviando="Enviando…">
            <DialogContentText sx={{ mb: 2 }}>{perfil.descripcion}</DialogContentText>

            {/* Alert ya trae role="alert" */}
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <FormControl>
                <FormLabel id="postulacion-visibilidad">¿Cómo querés que se vea tu colaboración?</FormLabel>
                <RadioGroup
                    aria-labelledby="postulacion-visibilidad"
                    value={visibilidad}
                    onChange={(evento) => setVisibilidad(evento.target.value)}
                >
                    <FormControlLabel
                        value="publica"
                        control={<Radio />}
                        label={<Opcion titulo="Pública" detalle="Si te aceptan, tu nombre aparece en la página del proyecto y en tu perfil público." />}
                    />
                    <FormControlLabel
                        value="anonima"
                        control={<Radio />}
                        label={<Opcion titulo="Anónima" detalle="El público verá «Contribución anónima». Si te acepta, el colectivo podrá ver tu perfil y tus datos de contacto." />}
                    />
                </RadioGroup>
            </FormControl>

            <DialogContentText variant="body2" sx={{ mt: 2 }}>
                Tu postulación queda pendiente hasta que el colectivo la acepte o la rechace.
            </DialogContentText>
        </DialogoFormulario>
    )
}

export default DialogoPostulacion
