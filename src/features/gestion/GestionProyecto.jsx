import { useCallback } from 'react'
import { Link as RouterLink, useParams, useSearchParams } from 'react-router-dom'
import { Box, Button, Container, Skeleton, Tab, Tabs } from '@mui/material'
import PageHeader from '../../components/layout/PageHeader.jsx'
import PageState from '../../components/layout/PageState.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import PostulacionesTab from './PostulacionesTab.jsx'
import LogrosTab from './LogrosTab.jsx'
import BuscarColaboradorasTab from './BuscarColaboradorasTab.jsx'
import { useAsync } from '../../hooks/useAsync'
import { useSesion } from '../../context/SesionContext.jsx'
import { obtenerMiProyecto } from '../../services/panelService'

const PESTANAS = [
    { valor: 'postulaciones', etiqueta: 'Postulaciones', Componente: PostulacionesTab },
    { valor: 'logros', etiqueta: 'Logros', Componente: LogrosTab },
    { valor: 'buscar', etiqueta: 'Buscar colaboradoras', Componente: BuscarColaboradorasTab },
]

// Gestión de un proyecto del colectivo (/panel/proyectos/:id)
const GestionProyecto = () => {
    const { id } = useParams()
    const { usuario } = useSesion()
    const cargar = useCallback(() => obtenerMiProyecto(usuario.colectivoId, id), [usuario.colectivoId, id])
    const { data: proyecto, loading, error, reload } = useAsync(cargar)
    const [parametros, setParametros] = useSearchParams()
    const solicitada = parametros.get('pestana')
    const pestana = PESTANAS.some(({ valor }) => valor === solicitada) ? solicitada : 'postulaciones'
    const perfilInicial = parametros.get('perfil')
    const cambiarPestana = (_evento, valor) => setParametros((actuales) => {
        const siguientes = new URLSearchParams(actuales)
        siguientes.delete('postulacion')
        siguientes.delete('perfil')
        siguientes.set('pestana', valor)
        return siguientes
    }, { replace: true })

    return (
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
            <Button component={RouterLink} to="/panel" size="small" sx={{ mb: 2 }}>
                <span aria-hidden="true">←&nbsp;</span>Volver al panel
            </Button>
            <PageState loading={loading} error={error} onRetry={reload} skeleton={<Skeleton variant="rounded" height={200} />}>
                {proyecto && (
                    <>
                        <StatusBadge proyecto={proyecto} />
                        <PageHeader titulo={proyecto.titulo}>
                            <Button component={RouterLink} to={`/proyectos/${proyecto.id}`} size="small" sx={{ mt: 1 }}>Ver página pública</Button>
                        </PageHeader>
                        <Tabs value={pestana} onChange={cambiarPestana} aria-label="Gestión del proyecto" variant="scrollable" allowScrollButtonsMobile sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                            {PESTANAS.map(({ valor, etiqueta }) => (
                                <Tab key={valor} value={valor} label={etiqueta} id={`pestana-${valor}`} aria-controls={`panel-${valor}`} />
                            ))}
                        </Tabs>
                        {/* Cada pestaña carga sus datos recién cuando se abre */}
                        {PESTANAS.map(({ valor, Componente }) => (
                            <Box key={valor} role="tabpanel" id={`panel-${valor}`} aria-labelledby={`pestana-${valor}`} hidden={pestana !== valor}>
                                {pestana === valor && <Componente colectivoId={usuario.colectivoId} proyecto={proyecto} perfilInicial={perfilInicial} />}
                            </Box>
                        ))}
                    </>
                )}
            </PageState>
        </Container>
    )
}

export default GestionProyecto
