import { useState } from 'react'
import { Alert, TextField } from '@mui/material'
import DialogoFormulario from '../../components/forms/DialogoFormulario.jsx'
import { enviarMensaje } from '../../services/mensajesService'

// Diálogo para escribirle a una colaboradora (solo a las que aceptan mensajes).
// `datos`: { colectivoId, colaboradorId, proyectoId, perfilId, nombre }. onEnviado(): al terminar.
const MensajeDialog = ({ datos, onCerrar, onEnviado, onYaEnviado }) => {
    const [asunto, setAsunto] = useState('')
    const [texto, setTexto] = useState('')
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    const enviar = async (evento) => {
        evento.preventDefault()
        if (enviando) return
        if (!asunto.trim()) return setError('Escribí el asunto.')
        if (!texto.trim()) return setError('Escribí el mensaje.')
        setEnviando(true)
        setError('')
        try {
            const { nombre: _nombre, ...destino } = datos
            await enviarMensaje({ ...destino, asunto: asunto.trim(), texto: texto.trim() })
            onEnviado()
        } catch (problema) {
            if (problema.status === 409 && onYaEnviado) {
                onYaEnviado()
                return
            }
            setError(problema.message)
            setEnviando(false)
        }
    }

    return (
        <DialogoFormulario idTitulo="mensaje-titulo" titulo={`Mensaje para ${datos.nombre}`}
            onCerrar={onCerrar} onSubmit={enviar} enviando={enviando} fullWidth textoSubmit="Enviar" textoEnviando="Enviando…">
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <TextField label="Asunto" value={asunto} onChange={(evento) => setAsunto(evento.target.value)} fullWidth required autoFocus sx={{ my: 1 }} slotProps={{ htmlInput: { maxLength: 120 } }} />
            <TextField label="Mensaje" value={texto} onChange={(evento) => setTexto(evento.target.value)} multiline minRows={4} fullWidth required sx={{ mt: 1 }} />
        </DialogoFormulario>
    )
}

export default MensajeDialog
