import { useEffect, useRef } from 'react'
import { Box, Typography } from '@mui/material'

// Encabezado de una página: título (h1) y bajada opcional.
// Al montarse pone el título de la pestaña del navegador y lleva el foco al h1,
// como el resto de las páginas (así el lector de pantalla anuncia dónde estás).
const PageHeader = ({ titulo, bajada, children }) => {
    const h1 = useRef(null)

    useEffect(() => {
        document.title = `${titulo} · Código a Voluntad`
        h1.current?.focus()
    }, [titulo])

    return (
        <Box component="header" sx={{ mb: 3 }}>
            <Typography
                ref={h1}
                tabIndex={-1}
                variant="h3"
                component="h1"
                gutterBottom
                sx={{ fontWeight: 700, fontSize: { xs: '2rem', md: '2.5rem' } }}
            >
                {titulo}
            </Typography>
            {bajada && <Typography color="text.secondary">{bajada}</Typography>}
            {children}
        </Box>
    )
}

export default PageHeader
