import { Alert, Box, Button, Skeleton, Typography } from '@mui/material'

// Decide qué mostrar según el estado de una carga de datos:
// cargando → skeleton, error → aviso con "Reintentar", vacío → mensaje, y si no, el contenido.
const PageState = ({ loading, error, onRetry, isEmpty, emptyMessage, skeleton, children }) => {
    let contenido = children

    if (loading) {
        contenido = skeleton || <Skeleton variant="rounded" height={200} />
    } else if (error) {
        contenido = (
            <Alert
                severity="error"
                action={<Button color="inherit" size="small" onClick={onRetry}>Reintentar</Button>}
            >
                {error.message}
            </Alert>
        )
    } else if (isEmpty) {
        contenido = <Typography color="text.secondary">{emptyMessage}</Typography>
    }

    // aria-live avisa a los lectores de pantalla cuando cambia el contenido
    return (
        <Box aria-live="polite" aria-busy={loading}>
            {contenido}
        </Box>
    )
}

export default PageState
