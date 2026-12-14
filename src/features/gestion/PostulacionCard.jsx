import { useCallback, useId, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Card, CardActions, CardContent, Link, Skeleton, Typography } from '@mui/material'
import ComparacionPerfiles from '../../components/common/ComparacionPerfiles.jsx'
import PageState from '../../components/layout/PageState.jsx'
import { useAsync } from '../../hooks/useAsync'
import { obtenerColaboradora } from '../../services/colaboradorasService'
import { nombreDeColaboradora } from '../../utils/colaboradoras'
import { formatearFecha } from '../../utils/fecha'

function CompararPostulacion({ postulacion, proyecto, perfil }) {
    const id = postulacion.anonima ? null : postulacion.colaborador?.id
    const cargar = useCallback(() => id ? obtenerColaboradora(id).catch((error) => {
        if (error.status === 404) return null
        throw error
    }) : Promise.resolve(null), [id])
    const { data, loading, error, reload } = useAsync(cargar)

    return (
        <PageState loading={loading} error={error} onRetry={reload} skeleton={<Skeleton variant="rounded" height={120} />}>
            <ComparacionPerfiles colaboradora={data} proyecto={proyecto} perfil={perfil}
                anonima={postulacion.anonima} habilidadesCoincidentes={postulacion.habilidadesCoincidentes} />
        </PageState>
    )
}

export default function PostulacionCard({ postulacion, proyecto, perfil, motivoNoAceptar, onAccion }) {
    const { colaborador, estado } = postulacion
    const bajaDeCuenta = Boolean(postulacion.estadoAntesDeBaja)
    const nombre = colaborador ? nombreDeColaboradora(colaborador) : 'Contribución anónima'
    const [abierta, setAbierta] = useState(false)
    const idDetalle = useId()

    return (
        <Card variant="outlined" component="article" id={`postulacion-${postulacion.id}`} tabIndex={-1}
            sx={{ scrollMarginBlockStart: 'calc(var(--alto-barra) + 16px)', '&:focus': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 } }}>
            <CardContent>
                <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
                    {colaborador && !bajaDeCuenta ? <Link component={RouterLink} to={`/colaboradoras/${colaborador.id}`}>{nombre}</Link> : nombre}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {perfil?.descripcion ?? 'Perfil eliminado'} · se postuló el {formatearFecha(postulacion.fecha)}
                </Typography>
                {estado === 'ACEPTADA' && colaborador?.contacto && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                        Contacto: {[colaborador.contacto.mail, colaborador.contacto.numeroTelefono].filter(Boolean).join(' · ')}
                    </Typography>
                )}
                {estado === 'DESANOTADA' && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                        {bajaDeCuenta
                            ? (postulacion.estadoAntesDeBaja === 'ACEPTADA' ? 'Colaboración finalizada.' : 'Postulación cancelada.')
                            : (postulacion.desanotadaPor === 'COLECTIVO' ? 'La desasociaron.' : 'Se dio de baja.')}
                        {postulacion.razonDesanotado && ` Razón: ${postulacion.razonDesanotado}`}
                    </Typography>
                )}
                {!bajaDeCuenta && <Button size="small" sx={{ mt: 0.5 }} aria-expanded={abierta} aria-controls={idDetalle}
                    onClick={() => setAbierta(!abierta)}>
                    {abierta ? 'Ver menos' : 'Ver más'}
                    <span className="message-chevron" aria-hidden="true" />
                </Button>}
                <Box id={idDetalle} hidden={!abierta} sx={{ mt: 1 }}>
                    {abierta && <CompararPostulacion postulacion={postulacion} proyecto={proyecto} perfil={perfil} />}
                </Box>
            </CardContent>
            {(estado === 'ACEPTADA' || (estado === 'PENDIENTE' && abierta)) && (
                <CardActions sx={{ flexWrap: 'wrap', gap: 1, px: 2, pb: 2 }}>
                    {estado === 'PENDIENTE' ? (
                        <>
                            <Button variant="contained" size="small" disabled={Boolean(motivoNoAceptar)} onClick={() => onAccion('aceptar')} aria-label={`Aceptar a ${nombre}`}>Aceptar</Button>
                            <Button size="small" color="error" onClick={() => onAccion('rechazar')} aria-label={`Rechazar a ${nombre}`}>Rechazar</Button>
                            {motivoNoAceptar && <Typography variant="body2" color="text.secondary" sx={{ width: '100%' }}>No se puede aceptar: {motivoNoAceptar}</Typography>}
                        </>
                    ) : (
                        <Button size="small" color="error" onClick={() => onAccion('desasociar')} aria-label={`Desasociar a ${nombre}`}>Desasociar</Button>
                    )}
                </CardActions>
            )}
        </Card>
    )
}
