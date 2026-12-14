import { Box, Container, Grid, Skeleton, Typography } from '@mui/material'
import ProyectoCard from '../../components/cards/ProyectoCard.jsx'
import PageState from '../../components/layout/PageState.jsx'
import { useAsync } from '../../hooks/useAsync'
import { obtenerBusquedasAbiertas } from '../../services/proyectosService'

const CANTIDAD = 3

// Definida fuera del componente para que useAsync no la vuelva a ejecutar en cada render
const cargarBusquedas = () => obtenerBusquedasAbiertas(CANTIDAD)

// Mientras carga: tres tarjetas "fantasma" con la misma grilla que las reales
const tarjetasCargando = (
    <Grid container spacing={2}>
        {[1, 2, 3].map((numero) => (
            <Grid key={numero} size={{ xs: 12, sm: 4 }}>
                <Skeleton variant="rounded" height={280} />
            </Grid>
        ))}
    </Grid>
)

// Sección de Inicio con las primeras búsquedas abiertas
const OpenSearches = () => {
    const { data: proyectos, loading, error, reload } = useAsync(cargarBusquedas)

    return (
        <Box
            className="home-searches" component="section"
            aria-labelledby="busquedas-titulo"
            sx={{ py: { xs: 4, md: 6 }, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}
        >
            <Container maxWidth="lg">
                <Typography id="busquedas-titulo" variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700 }}>
                    Búsquedas abiertas
                </Typography>
                <PageState
                    loading={loading}
                    error={error}
                    onRetry={reload}
                    isEmpty={proyectos?.length === 0}
                    emptyMessage="Por ahora no hay búsquedas abiertas. Volvé a pasar en unos días."
                    skeleton={tarjetasCargando}
                >
                    <Grid container spacing={2}>
                        {proyectos?.map((proyecto) => (
                            <Grid key={proyecto.id} size={{ xs: 12, sm: 4 }}>
                                <ProyectoCard proyecto={proyecto} />
                            </Grid>
                        ))}
                    </Grid>
                </PageState>
            </Container>
        </Box>
    )
}

export default OpenSearches
