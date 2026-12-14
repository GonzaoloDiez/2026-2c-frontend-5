import { useCallback, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Card, CardActions, CardContent, FormControlLabel, Link, Skeleton, Snackbar, Stack, Switch, Typography } from '@mui/material'
import CampoTexto from '../../components/forms/CampoTexto.jsx'
import PageState from '../../components/layout/PageState.jsx'
import Paginado from '../../components/common/Paginado.jsx'
import SkillChips from '../../components/common/SkillChips.jsx'
import MensajeDialog from './MensajeDialog.jsx'
import { useAsync } from '../../hooks/useAsync'
import { useContactosEnviados } from '../../hooks/useContactosEnviados'
import { buscarColaboradoras } from '../../services/gestionService'
import { nombreDeColaboradora } from '../../utils/colaboradoras'

// Pestaña "Buscar colaboradoras": las aptas para un perfil (tienen todas sus requeridas y no
// están en ese perfil), primero las que tienen más opcionales. El back filtra, ordena y pagina.
const BuscarColaboradorasTab = ({ colectivoId, proyecto, perfilInicial = null }) => {
    const [perfilId, setPerfilId] = useState(
        proyecto.perfiles.some((perfil) => perfil.id === perfilInicial) ? perfilInicial : proyecto.perfiles[0]?.id ?? ''
    )
    const contactos = useContactosEnviados(colectivoId)
    const [soloAceptanMensajes, setSoloAceptanMensajes] = useState(false)
    const [pagina, setPagina] = useState(1)
    const [mensaje, setMensaje] = useState(null)
    const [aviso, setAviso] = useState('')

    const cargar = useCallback(
        () => (perfilId ? buscarColaboradoras({ colectivoId, proyectoId: proyecto.id, perfilId, aceptaContacto: soloAceptanMensajes, page: pagina }) : Promise.resolve(null)),
        [colectivoId, proyecto.id, perfilId, soloAceptanMensajes, pagina]
    )
    const { data, loading, error, reload } = useAsync(cargar)
    const actualizarEnviados = () => { setMensaje(null); contactos.reload() }

    if (proyecto.perfiles.length === 0) return <Typography color="text.secondary">El proyecto no tiene perfiles.</Typography>

    return (
        <>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 2, alignItems: 'center', mb: 3 }}>
                <CampoTexto como="select" etiqueta="Perfil" nombre="perfil" valor={perfilId} onChange={(evento) => { setPerfilId(evento.target.value); setPagina(1) }}>
                    {proyecto.perfiles.map((perfil) => <option key={perfil.id} value={perfil.id}>{perfil.descripcion}</option>)}
                </CampoTexto>
                <FormControlLabel
                    control={<Switch size="small" checked={soloAceptanMensajes}
                        onChange={({ target }) => { setSoloAceptanMensajes(target.checked); setPagina(1) }}
                        slotProps={{ input: { role: 'switch' } }} />}
                    label="Solo quienes aceptan mensajes"
                    sx={{ m: 0, gap: 1 }}
                />
            </Box>
            <PageState loading={loading} error={error} onRetry={reload} isEmpty={data?.items.length === 0} emptyMessage="No hay colaboradoras con todas las habilidades requeridas de este perfil." skeleton={<Skeleton variant="rounded" height={140} />}>
                <Typography color="text.secondary" sx={{ mb: 2 }} role="status">{data && (data.total === 1 ? '1 colaboradora' : `${data.total} colaboradoras`)}</Typography>
                <Stack spacing={2}>
                    {data?.items.map((candidata) => {
                        const nombre = nombreDeColaboradora(candidata)
                        const enviado = contactos.data?.has(candidata.id)
                        return (
                            <Card key={candidata.id} variant="outlined" component="article">
                                <CardContent>
                                    <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
                                        <Link component={RouterLink} to={`/colaboradoras/${candidata.id}`}>{nombre}</Link>
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                        {candidata.coincidenciasOpcionales === 1 ? '1 habilidad opcional' : `${candidata.coincidenciasOpcionales} habilidades opcionales`} del perfil
                                    </Typography>
                                    <SkillChips habilidades={candidata.habilidades} />
                                </CardContent>
                                <CardActions sx={{ px: 2, pb: 2 }}>
                                    <Button size="small" variant="outlined" disabled={enviado || contactos.loading || !candidata.aceptaContacto} onClick={() => setMensaje({ colectivoId, colaboradorId: candidata.id, proyectoId: proyecto.id, perfilId, nombre })} aria-label={enviado ? `Enviado a ${nombre}` : `Enviar mensaje a ${nombre}`}>
                                        {enviado ? 'Enviado' : 'Enviar mensaje'}
                                    </Button>
                                    {!candidata.aceptaContacto && <Typography variant="body2" color="text.secondary">No acepta recibir mensajes.</Typography>}
                                </CardActions>
                            </Card>
                        )
                    })}
                </Stack>
            </PageState>
            <Paginado pagina={pagina} totalPaginas={data?.totalPages ?? 0} onCambio={setPagina} etiqueta="Páginas de colaboradoras" />
            {mensaje && <MensajeDialog datos={mensaje} onCerrar={() => setMensaje(null)} onYaEnviado={actualizarEnviados}
                onEnviado={() => { actualizarEnviados(); setAviso('Listo, enviaste el mensaje.') }} />}
            <Snackbar open={Boolean(aviso)} autoHideDuration={6000} onClose={() => setAviso('')} message={aviso} />
        </>
    )
}

export default BuscarColaboradorasTab
