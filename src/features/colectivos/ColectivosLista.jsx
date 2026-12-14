import { useCallback } from 'react'
import { Container, Skeleton } from '@mui/material'
import PageHeader from '../../components/layout/PageHeader.jsx'
import PageState from '../../components/layout/PageState.jsx'
import Paginado from '../../components/common/Paginado.jsx'
import ColectivoCard from '../../components/cards/ColectivoCard.jsx'
import { useAsync } from '../../hooks/useAsync'
import { usePaginaEnUrl } from '../../hooks/usePaginaEnUrl'
import { COLECTIVOS_POR_PAGINA, obtenerPaginaDeColectivos } from '../../services/colectivosService'

const tarjetasCargando = (
    <div className="groups-grid" aria-hidden="true">
        {Array.from({ length: COLECTIVOS_POR_PAGINA }, (_, indice) => (
            <Skeleton key={indice} variant="rounded" height="100%" />
        ))}
    </div>
)

// Colectivos (/colectivos): una página del back por vez
const ColectivosLista = () => {
    const [pagina, irAPagina] = usePaginaEnUrl()
    const cargar = useCallback(() => obtenerPaginaDeColectivos(pagina), [pagina])
    const { data, loading, error, reload } = useAsync(cargar)

    return (
        <Container className="directory-page groups-page" maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
            <PageHeader titulo="Colectivos" bajada="Fundaciones, ONGs, asambleas y asociaciones barriales que publican proyectos." />
            <PageState
                loading={loading}
                error={error}
                onRetry={reload}
                isEmpty={data?.items.length === 0}
                emptyMessage="Todavía no hay colectivos registrados."
                skeleton={tarjetasCargando}
            >
                <div className="groups-grid">
                    {data?.items.map((colectivo) => (
                        <ColectivoCard key={colectivo.id} colectivo={colectivo} />
                    ))}
                </div>
            </PageState>
            <div className="groups-pagination">
                <Paginado pagina={pagina} totalPaginas={data?.totalPages ?? 0} onCambio={irAPagina} etiqueta="Páginas de colectivos" />
            </div>
        </Container>
    )
}

export default ColectivosLista
