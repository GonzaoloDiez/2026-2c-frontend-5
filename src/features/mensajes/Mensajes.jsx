import { useCallback, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Alert, Container } from '@mui/material'
import PageHeader from '../../components/layout/PageHeader.jsx'
import ListaBandeja from '../../components/layout/ListaBandeja.jsx'
import Paginado from '../../components/common/Paginado.jsx'
import { useAsync } from '../../hooks/useAsync'
import { usePaginaEnUrl } from '../../hooks/usePaginaEnUrl'
import { useSesion } from '../../context/SesionContext.jsx'
import { marcarComoLeido, obtenerMensajes } from '../../services/mensajesService'
import { TarjetaMensajeRecibido } from './TarjetaMensaje.jsx'
import MensajesEnviados from './MensajesEnviados.jsx'

// Mensajes (/mensajes): la colaboradora ve los recibidos; el colectivo, los que envió
const Mensajes = () => {
    const { usuario } = useSesion()
    return usuario.rol === 'COLECTIVO' ? <MensajesEnviados /> : <MensajesRecibidos usuario={usuario} />
}

// Los que los colectivos le escribieron a la colaboradora
const MensajesRecibidos = ({ usuario }) => {
    const { actualizarBandejas } = useOutletContext()
    const [pagina, irAPagina] = usePaginaEnUrl()
    const cargar = useCallback(() => obtenerMensajes(usuario.colaboradorId, pagina), [usuario.colaboradorId, pagina])
    const { data, loading, error, reload } = useAsync(cargar)
    const [leidos, setLeidos] = useState([]) // los que marcó en esta visita
    const [errorAccion, setErrorAccion] = useState('')

    const marcar = async (mensaje) => {
        setErrorAccion('')
        try {
            await marcarComoLeido(mensaje.id)
            actualizarBandejas()
            setLeidos((anteriores) => anteriores.includes(mensaje.id) ? anteriores : [...anteriores, mensaje.id])
        } catch (problema) {
            setErrorAccion(problema.message)
        }
    }

    return (
        <Container maxWidth="md" className="inbox-page">
            <PageHeader titulo="Mensajes" bajada="Lo que te escribieron los colectivos." />
            {errorAccion && <Alert severity="error" sx={{ mb: 2 }}>{errorAccion}</Alert>}
            <ListaBandeja etiqueta="Mensajes recibidos" key={pagina}
                loading={loading}
                error={error}
                onRetry={reload}
                isEmpty={data?.items.length === 0}
                emptyMessage="Todavía no recibiste mensajes. Los colectivos solo pueden escribirte si aceptás recibirlos (lo elegís en Mi cuenta)."
            >
                {data?.items.map((mensaje) => (
                    <TarjetaMensajeRecibido key={mensaje.id} mensaje={mensaje} leido={mensaje.leido || leidos.includes(mensaje.id)} onLeer={() => marcar(mensaje)} />
                ))}
            </ListaBandeja>
            <Paginado pagina={pagina} totalPaginas={data?.totalPages ?? 0} onCambio={irAPagina} etiqueta="Páginas de mensajes" />
        </Container>
    )
}

export default Mensajes
