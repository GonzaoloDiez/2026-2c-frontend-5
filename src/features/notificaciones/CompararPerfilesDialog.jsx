import { useCallback, useState } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material'
import ComparacionPerfiles from '../../components/common/ComparacionPerfiles.jsx'
import PageState from '../../components/layout/PageState.jsx'
import MensajeDialog from '../gestion/MensajeDialog.jsx'
import { useAsync } from '../../hooks/useAsync'
import { obtenerColaboradora } from '../../services/colaboradorasService'
import { obtenerMiProyecto } from '../../services/panelService'
import { obtenerContactosEnviados } from '../../services/mensajesService'
import { nombreDeColaboradora } from '../../utils/colaboradoras'

export default function CompararPerfilesDialog({ aviso, colectivoId, onCerrar, onEnviado }) {
    const { proyectoId, perfilId } = aviso.referenciaPerfil
    const { colaboradorId } = aviso.referenciaColaboradora
    const [redactando, setRedactando] = useState(false)
    const [yaEnviado, setYaEnviado] = useState(false)
    const cargar = useCallback(async () => {
        const [proyecto, colaboradora, contactos] = await Promise.all([
            obtenerMiProyecto(colectivoId, proyectoId),
            obtenerColaboradora(colaboradorId),
            obtenerContactosEnviados(colectivoId),
        ])
        return { proyecto, perfil: proyecto.perfiles.find((item) => item.id === perfilId), colaboradora, contactos }
    }, [colectivoId, proyectoId, perfilId, colaboradorId])
    const { data, loading, error, reload } = useAsync(cargar)
    const { proyecto, perfil, colaboradora } = data ?? {}
    const nombre = colaboradora ? nombreDeColaboradora(colaboradora) : aviso.referenciaColaboradora.nombre
    const enviado = yaEnviado || data?.contactos.has(colaboradorId)

    if (redactando) return (
        <MensajeDialog datos={{ colectivoId, proyectoId, perfilId, colaboradorId, nombre }}
            onCerrar={() => setRedactando(false)} onEnviado={onEnviado}
            onYaEnviado={() => { setRedactando(false); setYaEnviado(true) }} />
    )

    return (
        <Dialog open onClose={onCerrar} fullWidth maxWidth="sm" aria-labelledby="comparar-perfiles">
            <DialogTitle id="comparar-perfiles" sx={{ px: 2, py: 1.5 }}>Comparar perfiles</DialogTitle>
            <DialogContent sx={{ px: 2, pb: 1 }}>
                <PageState loading={loading} error={error} onRetry={reload} isEmpty={!perfil}
                    emptyMessage="El perfil asociado ya no está disponible.">
                    {perfil && (
                        <Stack spacing={1}>
                            <ComparacionPerfiles colaboradora={colaboradora} proyecto={proyecto} perfil={perfil} />
                            {!colaboradora.aceptaContacto && <Typography variant="body2" color="text.secondary">No acepta recibir mensajes.</Typography>}
                        </Stack>
                    )}
                </PageState>
            </DialogContent>
            <DialogActions sx={{ px: 2, pb: 1.5 }}>
                <Button onClick={onCerrar}>Cerrar</Button>
                {perfil && <Button variant="contained" disabled={enviado || !colaboradora.aceptaContacto} onClick={() => setRedactando(true)}>
                    {enviado ? 'Enviado' : 'Enviar mensaje'}
                </Button>}
            </DialogActions>
        </Dialog>
    )
}
