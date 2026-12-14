import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'

export default function DialogoFormulario({
    idTitulo, titulo, onCerrar, onSubmit, enviando, fullWidth = false,
    textoSubmit = 'Guardar', textoEnviando = 'Guardando…', children,
}) {
    return (
        <Dialog open onClose={enviando ? undefined : onCerrar} aria-labelledby={idTitulo} fullWidth={fullWidth} maxWidth="sm">
            <Box component="form" onSubmit={onSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <DialogTitle id={idTitulo}>{titulo}</DialogTitle>
                <DialogContent>{children}</DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={onCerrar} disabled={enviando}>Cancelar</Button>
                    {/* aria-disabled mantiene el foco mientras el formulario está enviando. */}
                    <Button type="submit" variant="contained" aria-disabled={enviando}
                        startIcon={enviando ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : null}>
                        {enviando ? textoEnviando : textoSubmit}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    )
}
