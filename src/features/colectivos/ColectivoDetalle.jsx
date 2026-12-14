import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Box, Button, Container, Grid, Skeleton, Typography } from '@mui/material'
import PageHeader from '../../components/layout/PageHeader.jsx'
import PageState from '../../components/layout/PageState.jsx'
import Paginado from '../../components/common/Paginado.jsx'
import ProyectoCard from '../../components/cards/ProyectoCard.jsx'
import { useAsync } from '../../hooks/useAsync'
import { usePaginaEnUrl } from '../../hooks/usePaginaEnUrl'
import { obtenerColectivo, obtenerProyectosDelColectivo } from '../../services/colectivosService'
import { describirUbicacion } from '../../utils/proyectos'
import { TIPOS_COLECTIVO, etiquetaDe } from '../../utils/etiquetas'

// Proyectos del colectivo, paginados por el back
const ProyectosDelColectivo = ({ colectivo }) => {
    const [pagina, irAPagina] = usePaginaEnUrl()
    const cargar = useCallback(() => obtenerProyectosDelColectivo(colectivo, pagina), [colectivo, pagina])
    const { data, loading, error, reload } = useAsync(cargar)

    return (
        <Box component="section" aria-labelledby="proyectos-del-colectivo">
            <Typography id="proyectos-del-colectivo" variant="h5" component="h2" gutterBottom sx={{ fontWeight: 700 }}>
                Proyectos {data && `(${data.total})`}
            </Typography>
            <PageState
                loading={loading}
                error={error}
                onRetry={reload}
                isEmpty={data?.items.length === 0}
                emptyMessage="Este colectivo todavía no publicó proyectos."
                skeleton={<Skeleton variant="rounded" height={240} />}
            >
                <Grid container spacing={2}>
                    {data?.items.map((proyecto) => (
                        <Grid key={proyecto.id} size={{ xs: 12, sm: 6, md: 4 }}>
                            <ProyectoCard proyecto={proyecto} />
                        </Grid>
                    ))}
                </Grid>
            </PageState>
            <Paginado pagina={pagina} totalPaginas={data?.totalPages ?? 0} onCambio={irAPagina} etiqueta="Páginas de proyectos del colectivo" />
        </Box>
    )
}

// Detalle de un colectivo (/colectivos/:id): sus datos y sus proyectos
const ColectivoDetalle = () => {
    const { id } = useParams()
    const cargar = useCallback(() => obtenerColectivo(id), [id])
    const { data: colectivo, loading, error, reload } = useAsync(cargar)

    if (error?.status === 404) {
        return (
            <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
                <PageHeader titulo="No encontramos este colectivo" bajada="Puede que el enlace esté mal o que el colectivo se haya dado de baja." />
                <Button component={Link} to="/colectivos" variant="contained">Ver todos los colectivos</Button>
            </Container>
        )
    }

    return (
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
            <Button component={Link} to="/colectivos" size="small" sx={{ mb: 2 }}>
                <span aria-hidden="true">←&nbsp;</span>Volver a colectivos
            </Button>
            <PageState loading={loading} error={error} onRetry={reload} skeleton={<Skeleton variant="rounded" height={160} />}>
                {colectivo && (
                    <>
                        <PageHeader
                            titulo={colectivo.nombre}
                            bajada={[etiquetaDe(TIPOS_COLECTIVO, colectivo.tipo), describirUbicacion(colectivo.ubicacion)].filter(Boolean).join(' · ')}
                        >
                            <Typography sx={{ mt: 1 }}>{colectivo.descripcion}</Typography>
                        </PageHeader>
                        <ProyectosDelColectivo key={colectivo.id} colectivo={colectivo} />
                    </>
                )}
            </PageState>
        </Container>
    )
}

export default ColectivoDetalle
