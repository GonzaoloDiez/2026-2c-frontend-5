import { useState } from 'react'
import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'

// Confirmación de una acción destructiva o permanente.
// - titulo y children: qué se va a hacer y qué consecuencia tiene
// - textoConfirmar: el botón de la acción ("Finalizar", "Eliminar")
// - onConfirmar(): hace el pedido; si falla, el error se muestra acá y el diálogo sigue abierto
// - contenido: campos extra (por ejemplo, una razón opcional)
// Se muestra mientras está montado: quien lo usa decide cuándo renderizarlo.
const ConfirmDialog = ({ titulo, children, textoConfirmar, onConfirmar, onCancelar, contenido = null }) => {
    const [enviando, setEnviando] = useState(false)
    const [error, setError] = useState('')

    const confirmar = async () => {
        if (enviando) return
        setEnviando(true)
        setError('')
        try {
            await onConfirmar()
        } catch (problema) {
            setError(problema.message)
            setEnviando(false)
        }
    }

    return (
        <Dialog open onClose={enviando ? undefined : onCancelar} aria-labelledby="confirmar-titulo" aria-describedby="confirmar-texto">
            <DialogTitle id="confirmar-titulo">{titulo}</DialogTitle>
            <DialogContent>
                <DialogContentText id="confirmar-texto">{children}</DialogContentText>
                {contenido}
                {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button autoFocus onClick={onCancelar} disabled={enviando}>Cancelar</Button>
                {/* aria-disabled y no disabled: un botón deshabilitado pierde el foco */}
                <Button
                    variant="contained"
                    color="error"
                    onClick={confirmar}
                    aria-disabled={enviando}
                    startIcon={enviando ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : null}
                >
                    {textoConfirmar}
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default ConfirmDialog
