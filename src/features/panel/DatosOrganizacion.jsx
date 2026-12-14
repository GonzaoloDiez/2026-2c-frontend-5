import { useCallback, useId } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Paper, Skeleton, Stack, Typography } from '@mui/material'
import PageState from '../../components/layout/PageState.jsx'
import { useAsync } from '../../hooks/useAsync'
import { obtenerColectivo } from '../../services/colectivosService'
import { describirUbicacion } from '../../utils/proyectos'
import { TIPOS_COLECTIVO, etiquetaDe } from '../../utils/etiquetas'

// Pestaña "Datos de la organización": se ven acá y se editan en "Mi cuenta"
// (la organización se registra junto con la cuenta, así que siempre existe).
const DatosOrganizacion = ({ colectivoId }) => {
    const cargar = useCallback(() => obtenerColectivo(colectivoId), [colectivoId])
    const { data: colectivo, loading, error, reload } = useAsync(cargar)
    const idNombre = useId()

    const datos = colectivo && [
        ['Tipo de colectivo', etiquetaDe(TIPOS_COLECTIVO, colectivo.tipo)],
        ['Ubicación', describirUbicacion(colectivo.ubicacion) || 'Sin ubicación informada'],
    ]

    return (
        <PageState loading={loading} error={error} onRetry={reload} skeleton={<Skeleton variant="rounded" height={200} />}>
            {colectivo && (
                <Paper component="section" aria-labelledby={idNombre} variant="outlined" sx={{ overflow: 'hidden' }}>
                    <Box component="header" sx={{
                        p: { xs: 2, sm: 3 },
                        background: 'linear-gradient(120deg, var(--pale), #f5faf6)',
                        borderBottom: 1, borderColor: 'divider',
                    }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>Nombre del colectivo</Typography>
                        <Typography id={idNombre} variant="h5" component="h2" sx={{ fontWeight: 700 }}>
                            {colectivo.nombre}
                        </Typography>
                    </Box>
                    <Box component="dl" sx={{
                        display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
                        gap: { xs: 1.5, sm: 2 }, p: { xs: 2, sm: 3 }, m: 0,
                    }}>
                        {datos.map(([nombre, valor]) => (
                            <Box key={nombre} sx={{ bgcolor: '#f4f7f3', borderRadius: 1, px: 2, py: 1.25 }}>
                                <Typography component="dt" variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{nombre}</Typography>
                                <Typography component="dd" sx={{ m: 0, fontWeight: 600 }}>{valor}</Typography>
                            </Box>
                        ))}
                        <Box sx={{ gridColumn: '1 / -1', pt: 1 }}>
                            <Typography component="dt" variant="subtitle1" sx={{ fontWeight: 650, mb: 0.5 }}>Descripción</Typography>
                            <Typography component="dd" sx={{ m: 0, whiteSpace: 'pre-wrap', maxWidth: '72ch' }}>
                                {colectivo.descripcion || 'Sin descripción'}
                            </Typography>
                        </Box>
                    </Box>
                    <Stack direction="row" spacing={1} useFlexGap sx={{
                        flexWrap: 'wrap', px: { xs: 2, sm: 3 }, py: 1.5, borderTop: 1, borderColor: 'divider',
                    }}>
                        <Button component={RouterLink} to="/mi-cuenta" variant="contained">Editar en Mi cuenta</Button>
                        <Button component={RouterLink} to={`/colectivos/${colectivo.id}`} variant="outlined">Ver página pública</Button>
                    </Stack>
                </Paper>
            )}
        </PageState>
    )
}

export default DatosOrganizacion
