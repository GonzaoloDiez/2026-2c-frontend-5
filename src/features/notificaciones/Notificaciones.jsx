import { useCallback, useState } from 'react'
import { Link as RouterLink, useOutletContext } from 'react-router-dom'
import { Alert, Button, Card, CardActions, CardContent, Chip, Container, Snackbar, Stack, Typography } from '@mui/material'
import PageHeader from '../../components/layout/PageHeader.jsx'
import ListaBandeja from '../../components/layout/ListaBandeja.jsx'
import { useAsync } from '../../hooks/useAsync'
import { useSesion } from '../../context/SesionContext.jsx'
import { marcarNotificacionLeida, obtenerNotificaciones } from '../../services/notificacionesService'
import { formatearFecha } from '../../utils/fecha'
import CompararPerfilesDialog from './CompararPerfilesDialog.jsx'

function accionDelAviso({ enlace, titulo, texto }) {
    if (texto?.startsWith('Te aceptaron en el proyecto.')) return { tipo: 'postulacion', accion: 'Ver perfil' }
    if (enlace?.startsWith('/panel/proyectos/') && new URLSearchParams(enlace.split('?')[1]).get('pestana') === 'buscar') {
        return { tipo: 'candidata', accion: 'Ver colaboradoras para este perfil' }
    }
    if (enlace?.startsWith('/proyectos?')) return { tipo: 'perfil', accion: 'Ver proyectos compatibles' }
    if (enlace?.includes('#perfil-') || titulo.startsWith('Un proyecto busca tu perfil')) {
        return { tipo: 'perfil', accion: 'Ver perfil' }
    }
    return { tipo: 'postulacion', accion: enlace?.startsWith('/panel/') ? 'Ver postulación' : 'Ver proyecto' }
}

// Notificaciones (/notificaciones): avisos automáticos para colaboradoras y colectivos
const Notificaciones = () => {
    const { usuario } = useSesion()
    const { actualizarBandejas } = useOutletContext()
    const cargar = useCallback(() => obtenerNotificaciones(usuario), [usuario])
    const { data, loading, error, reload } = useAsync(cargar)
    const [leidas, setLeidas] = useState([]) // las que marcó en esta visita
    const [errorAccion, setErrorAccion] = useState('')
    const [comparando, setComparando] = useState(null)
    const [mensajeEnviado, setMensajeEnviado] = useState(false)

    const marcar = async (notificacion) => {
        setErrorAccion('')
        try {
            await marcarNotificacionLeida(notificacion.id)
            actualizarBandejas()
            setLeidas((anteriores) => anteriores.includes(notificacion.id) ? anteriores : [...anteriores, notificacion.id])
        } catch (problema) {
            setErrorAccion(problema.message)
        }
    }

    const noLeidas = data?.filter((n) => !n.leida && !leidas.includes(n.id)).length ?? 0

    return (
        <Container maxWidth="md" className="inbox-page">
            <PageHeader titulo="Notificaciones" bajada={data ? (noLeidas === 1 ? 'Tenés 1 sin leer.' : `Tenés ${noLeidas} sin leer.`) : null} />
            {errorAccion && <Alert severity="error" sx={{ mb: 2 }}>{errorAccion}</Alert>}
            <ListaBandeja etiqueta="Notificaciones" altoCarga={120}
                loading={loading}
                error={error}
                onRetry={reload}
                isEmpty={data?.length === 0}
                emptyMessage="Todavía no tenés notificaciones."
            >
                {data?.map((notificacion) => {
                    const leida = notificacion.leida || leidas.includes(notificacion.id)
                    const referencia = notificacion.referenciaPerfil
                    const coincidencia = usuario.rol === 'COLECTIVO' && referencia && notificacion.referenciaColaboradora
                    const { tipo, accion } = coincidencia ? { tipo: 'perfil' } : accionDelAviso(notificacion)
                    const esPostulacionDelColectivo = usuario.rol === 'COLECTIVO' && accion === 'Ver postulación'
                    const esAceptacion = tipo === 'postulacion' && accion === 'Ver perfil'
                    // Formato anterior del aviso de compatibilidad.
                    const proyectoAnterior = !referencia && tipo === 'perfil'
                        ? notificacion.titulo.match(/^Un proyecto busca tu perfil: «(.+)»$/s)?.[1] : null
                    const proyecto = referencia?.proyectoTitulo ?? proyectoAnterior
                    const perfil = referencia?.descripcion ?? (proyectoAnterior ? notificacion.texto : null)
                    const enlacePerfil = esPostulacionDelColectivo || tipo === 'candidata' ? null : referencia
                        ? `/proyectos/${referencia.proyectoId}#perfil-${referencia.perfilId}`
                        : (esAceptacion || (tipo === 'perfil' && !notificacion.enlace?.startsWith('/proyectos?'))) ? notificacion.enlace : null
                    return (
                        <Card data-kind={tipo} data-unread={!leida} key={notificacion.id} variant="outlined" component="article" sx={leida ? undefined : { borderColor: 'primary.main' }}>
                            <CardContent>
                                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                                    <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>{proyectoAnterior ? 'Un proyecto busca tu perfil' : notificacion.titulo}</Typography>
                                    {!leida && <Chip size="small" color="primary" label="Sin leer" />}
                                </Stack>
                                <Typography variant="body2" color="text.secondary" gutterBottom>{formatearFecha(notificacion.fecha)}</Typography>
                                {proyecto && <Typography><strong>Proyecto</strong> · {proyecto}</Typography>}
                                {perfil && <Typography><strong>Perfil</strong> · {perfil}</Typography>}
                                {coincidencia && <Typography><strong>Colaboradora</strong> · {coincidencia.nombre}</Typography>}
                                {!coincidencia && notificacion.texto && notificacion.texto !== perfil && <Typography>{notificacion.texto}</Typography>}
                            </CardContent>
                            <CardActions sx={{ px: 2, pb: 2 }}>
                                {coincidencia ? (
                                    <Button size="small" variant="outlined" onClick={() => {
                                        setComparando(notificacion)
                                        if (!leida) marcar(notificacion)
                                    }}>
                                        Ver perfil
                                    </Button>
                                ) : enlacePerfil && (
                                    <Button component={RouterLink} to={enlacePerfil} state={{ descripcionPerfil: perfil }} size="small" variant="outlined" onClick={() => !leida && marcar(notificacion)}>
                                        {esAceptacion || tipo === 'perfil' ? 'Ver perfil' : 'Ver más'}
                                    </Button>
                                )}
                                {!coincidencia && !esAceptacion && notificacion.enlace && notificacion.enlace !== enlacePerfil && (
                                    <Button component={RouterLink} to={notificacion.enlace} state={tipo === 'perfil' ? { descripcionPerfil: notificacion.texto } : undefined} size="small" variant="outlined" onClick={() => !leida && marcar(notificacion)}>
                                        {accion}
                                    </Button>
                                )}
                                {!leida && !esPostulacionDelColectivo && !esAceptacion && (
                                    <Button size="small" onClick={() => marcar(notificacion)} aria-label={`Marcar como leída: ${notificacion.titulo}`}>
                                        Marcar como leída
                                    </Button>
                                )}
                            </CardActions>
                        </Card>
                    )
                })}
            </ListaBandeja>
            {comparando && (
                <CompararPerfilesDialog aviso={comparando} colectivoId={usuario.colectivoId}
                    onCerrar={() => setComparando(null)}
                    onEnviado={() => { setComparando(null); setMensajeEnviado(true) }} />
            )}
            <Snackbar open={mensajeEnviado} message="Listo, enviaste el mensaje." autoHideDuration={6000}
                onClose={() => setMensajeEnviado(false)} />
        </Container>
    )
}

export default Notificaciones
