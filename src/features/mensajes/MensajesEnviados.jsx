import { useCallback } from 'react'
import { Container } from '@mui/material'
import PageHeader from '../../components/layout/PageHeader.jsx'
import ListaBandeja from '../../components/layout/ListaBandeja.jsx'
import Paginado from '../../components/common/Paginado.jsx'
import { useAsync } from '../../hooks/useAsync'
import { usePaginaEnUrl } from '../../hooks/usePaginaEnUrl'
import { useSesion } from '../../context/SesionContext.jsx'
import { obtenerMensajesEnviados } from '../../services/mensajesService'
import TarjetaMensaje from './TarjetaMensaje.jsx'

// Mensajes enviados por el colectivo (/mensajes con sesión de colectivo)
const MensajesEnviados = () => {
    const { usuario } = useSesion()
    const [pagina, irAPagina] = usePaginaEnUrl()
    const cargar = useCallback(() => obtenerMensajesEnviados(usuario.colectivoId, pagina), [usuario.colectivoId, pagina])
    const { data, loading, error, reload } = useAsync(cargar)

    return (
        <Container maxWidth="md" className="inbox-page">
            <PageHeader titulo="Mensajes enviados" bajada="Lo que le escribiste a cada colaboradora. Para escribir uno nuevo, entrá a la gestión de un proyecto." />
            <ListaBandeja etiqueta="Mensajes enviados" key={pagina} enviados
                loading={loading}
                error={error}
                onRetry={reload}
                isEmpty={data?.items.length === 0}
                emptyMessage="Todavía no enviaste mensajes."
            >
                {data?.items.map((mensaje) => (
                    <TarjetaMensaje key={mensaje.id} mensaje={mensaje} leido={mensaje.leido} />
                ))}
            </ListaBandeja>
            <Paginado pagina={pagina} totalPaginas={data?.totalPages ?? 0} onCambio={irAPagina} etiqueta="Páginas de mensajes enviados" />
        </Container>
    )
}

export default MensajesEnviados
