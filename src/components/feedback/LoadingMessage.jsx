import { Box, CircularProgress, Typography } from '@mui/material'

// Mensaje de "cargando" con un spinner.
// role="status": el lector de pantalla anuncia el texto sin interrumpir.
const LoadingMessage = ({ children }) => {
    return (
        <Box role="status" sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <CircularProgress size={20} aria-hidden="true" />
            <Typography variant="body2" color="text.secondary">{children}</Typography>
        </Box>
    )
}

export default LoadingMessage
