import { useCallback, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, CardActions, CardContent, Chip, Skeleton, Stack, Typography } from '@mui/material'
import ComparacionPerfiles from '../../components/common/ComparacionPerfiles.jsx'
import PageState from '../../components/layout/PageState.jsx'
import { useAsync } from '../../hooks/useAsync'
import { obtenerDetallesMensaje } from '../../services/mensajesService'
import { formatearFecha } from '../../utils/fecha'

export function TarjetaMensajeRecibido({ mensaje, leido, onLeer }) {
    const { asunto, proyectoId, perfilId, colectivo, fecha, texto } = mensaje
    const enlace = proyectoId && perfilId && `/proyectos/${proyectoId}#perfil-${perfilId}`

    return (
        <Card variant="outlined" component="article" className="message-card" data-unread={!leido}>
            <CardContent sx={{ pb: 1 }}>
                <Stack spacing={0.5}>
                    <Typography variant="h6" component="h2">{asunto || 'Mensaje sin asunto'}</Typography>
                    {!leido && <span className="sr-only">Mensaje sin leer</span>}
                    <Typography variant="body2" color="text.secondary">
                        {colectivo && `De ${colectivo.nombre} · `}{formatearFecha(fecha)}
                    </Typography>
                    <Typography className="message-full" variant="body2">{texto}</Typography>
                </Stack>
            </CardContent>
            {(enlace || !leido) && (
                <CardActions sx={{ px: 2, pb: 1.5, pt: 0 }}>
                    {enlace && <Button component={Link} to={enlace} size="small" variant="outlined" onClick={leido ? undefined : onLeer}>Ver perfil</Button>}
                    {!leido && <Button size="small" onClick={onLeer}>Marcar como leído</Button>}
                </CardActions>
            )}
        </Card>
    )
}

function DetallesMensaje({ mensaje, leido }) {
    const cargar = useCallback(() => obtenerDetallesMensaje(mensaje), [mensaje])
    const { data, loading, error, reload } = useAsync(cargar)

    return (
        <Stack spacing={1} sx={{ mt: 0.5 }}>
            <Stack direction="row" useFlexGap spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <Typography variant="body2" color="text.secondary">
                    {formatearFecha(mensaje.fecha)}
                </Typography>
                <Chip size="small" variant="outlined" label={leido ? 'Leído' : 'Sin leer'} />
            </Stack>
            <Typography className="message-full" variant="body2">{mensaje.texto}</Typography>
            <PageState loading={loading} error={error} onRetry={reload} skeleton={<Skeleton variant="rounded" height={88} />}>
                {data && <ComparacionPerfiles {...data} />}
            </PageState>
        </Stack>
    )
}

export default function TarjetaMensaje({ mensaje, leido }) {
    const [abierto, setAbierto] = useState(false)
    const contenidoId = useId()
    const asunto = mensaje.asunto || 'Mensaje sin asunto'
    const etiqueta = abierto ? 'Ocultar detalles' : 'Ver detalles'
    return (
        <Card variant="outlined" component="article" className="message-card">
            <CardContent>
                <Typography variant="h6" component="h2" sx={{ mb: 0.5 }}>{asunto}</Typography>
                {!abierto && <Typography className="message-preview" variant="body2">{mensaje.texto}</Typography>}
                <Button size="small" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} aria-controls={contenidoId}
                    aria-label={`${etiqueta}: ${asunto}`} sx={{ mt: 0.5 }}>
                    {etiqueta}
                    <span className="message-chevron" aria-hidden="true" />
                </Button>
                <div id={contenidoId} hidden={!abierto}>
                    {abierto && <DetallesMensaje mensaje={mensaje} leido={leido} />}
                </div>
            </CardContent>
        </Card>
    )
}
