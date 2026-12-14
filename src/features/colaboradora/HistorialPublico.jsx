import { useCallback } from 'react'
import GrillaProyectos from '../../components/cards/GrillaProyectos.jsx'
import { Box, Skeleton, Typography } from '@mui/material'
import PageState from '../../components/layout/PageState.jsx'
import Paginado from '../../components/common/Paginado.jsx'
import { useAsync } from '../../hooks/useAsync'
import { usePaginaEnUrl } from '../../hooks/usePaginaEnUrl'
import { obtenerProyectosPublicosDeColaboradora } from '../../services/proyectosService'

// Proyectos en los que colabora o colaboró (las anónimas no aparecen: así lo decide el back)
const HistorialPublico = ({ colaboradoraId }) => {
    const [pagina, irAPagina] = usePaginaEnUrl()
    const cargar = useCallback(() => obtenerProyectosPublicosDeColaboradora(colaboradoraId, pagina), [colaboradoraId, pagina])
    const { data, loading, error, reload } = useAsync(cargar)

    return (
        <Box component="section" aria-labelledby="historial-titulo">
            <Typography id="historial-titulo" variant="h6" component="h2" gutterBottom>Proyectos</Typography>
            <PageState
                loading={loading}
                error={error}
                onRetry={reload}
                isEmpty={data?.items.length === 0}
                emptyMessage="Todavía no tiene colaboraciones públicas."
                skeleton={<Skeleton variant="rounded" height={240} />}
            >
                <GrillaProyectos proyectos={data?.items ?? []} />
            </PageState>
            <Paginado pagina={pagina} totalPaginas={data?.totalPages ?? 0} onCambio={irAPagina} etiqueta="Páginas del historial" />
        </Box>
    )
}

export default HistorialPublico
