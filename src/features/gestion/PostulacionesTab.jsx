import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Alert, Box, Skeleton, Snackbar, Stack, TextField, Typography } from '@mui/material'
import PageState from '../../components/layout/PageState.jsx'
import ConfirmDialog from '../../components/feedback/ConfirmDialog.jsx'
import PostulacionCard from './PostulacionCard.jsx'
import { GRUPOS_DE_POSTULACIONES, motivoParaNoAceptar } from './gestion'
import { useAsync } from '../../hooks/useAsync'
import { cambiarEstadoPostulacion, obtenerPostulaciones } from '../../services/gestionService'
import { nombreDeColaboradora } from '../../utils/colaboradoras'

// Pestaña "Postulaciones": agrupadas por estado, con sus acciones
const PostulacionesTab = ({ colectivoId, proyecto }) => {
    const cargar = useCallback(() => obtenerPostulaciones(colectivoId, proyecto.id), [colectivoId, proyecto.id])
    const { data: postulaciones, loading, error, reload } = useAsync(cargar)
    const [confirmando, setConfirmando] = useState(null) // { tipo: 'rechazar' | 'desasociar', postulacion }
    const [razon, setRazon] = useState('')
    const [aviso, setAviso] = useState('')
    const [errorAccion, setErrorAccion] = useState('')
    const [parametros] = useSearchParams()
    const destino = parametros.get('postulacion')
    const enfocado = useRef(null)

    useEffect(() => {
        if (loading || !destino || enfocado.current === destino || !postulaciones?.some(({ id }) => id === destino)) return
        const tarjeta = document.getElementById(`postulacion-${destino}`)
        if (tarjeta) {
            enfocado.current = destino
            tarjeta.focus()
        }
    }, [destino, loading, postulaciones])

    const perfilDe = (postulacion) => proyecto.perfiles.find((perfil) => perfil.id === postulacion.perfilId)
    const nombreDe = (postulacion) => (postulacion.colaborador ? nombreDeColaboradora(postulacion.colaborador) : 'la contribución anónima')

    const accion = async (tipo, postulacion) => {
        setErrorAccion('')
        if (tipo !== 'aceptar') return setConfirmando({ tipo, postulacion })
        try {
            await cambiarEstadoPostulacion(postulacion.id, colectivoId, 'ACEPTADA')
            setAviso(`Listo, aceptaste a ${nombreDe(postulacion)}.`)
            reload()
        } catch (problema) {
            setErrorAccion(problema.message)
        }
    }

    const confirmar = async () => {
        const { tipo, postulacion } = confirmando
        await cambiarEstadoPostulacion(postulacion.id, colectivoId, tipo === 'rechazar' ? 'RECHAZADA' : 'DESANOTADA', tipo === 'desasociar' ? razon.trim() : undefined)
        setConfirmando(null)
        setRazon('')
        setAviso(tipo === 'rechazar' ? 'Listo, rechazaste la postulación.' : 'Listo, la desasociaste del proyecto.')
        reload()
    }

    return (
        <>
            {errorAccion && <Alert severity="error" sx={{ mb: 2 }}>{errorAccion}</Alert>}
            <PageState loading={loading} error={error} onRetry={reload} isEmpty={postulaciones?.length === 0} emptyMessage="Todavía no hay postulaciones." skeleton={<Skeleton variant="rounded" height={160} />}>
                <Stack spacing={4}>
                    {GRUPOS_DE_POSTULACIONES.map(({ estado, titulo }) => {
                        const delGrupo = (postulaciones ?? []).filter((p) => p.estado === estado)
                        if (delGrupo.length === 0) return null
                        return (
                            <Box component="section" key={estado} aria-label={titulo}>
                                <Typography variant="h6" component="h2" gutterBottom>{titulo} ({delGrupo.length})</Typography>
                                <Stack spacing={2}>
                                    {delGrupo.map((postulacion) => (
                                        <PostulacionCard
                                            key={postulacion.id}
                                            postulacion={postulacion}
                                            perfil={perfilDe(postulacion)}
                                            proyecto={proyecto}
                                            motivoNoAceptar={estado === 'PENDIENTE' ? motivoParaNoAceptar(perfilDe(postulacion), postulaciones) : null}
                                            onAccion={(tipo) => accion(tipo, postulacion)}
                                        />
                                    ))}
                                </Stack>
                            </Box>
                        )
                    })}
                </Stack>
            </PageState>

            {confirmando && (
                <ConfirmDialog
                    titulo={confirmando.tipo === 'rechazar' ? '¿Rechazar la postulación?' : '¿Desasociar del proyecto?'}
                    textoConfirmar={confirmando.tipo === 'rechazar' ? 'Rechazar' : 'Desasociar'}
                    onConfirmar={confirmar}
                    onCancelar={() => setConfirmando(null)}
                    contenido={confirmando.tipo === 'desasociar' && (
                        <TextField label="Razón (opcional)" value={razon} onChange={(evento) => setRazon(evento.target.value)} multiline fullWidth sx={{ mt: 2 }} slotProps={{ htmlInput: { maxLength: 500 } }} />
                    )}
                >
                    {confirmando.tipo === 'rechazar'
                        ? `Vas a rechazar la postulación de ${nombreDe(confirmando.postulacion)}. No se puede deshacer.`
                        : `${nombreDe(confirmando.postulacion)} deja de colaborar en el proyecto. No se puede deshacer.`}
                </ConfirmDialog>
            )}
            <Snackbar open={Boolean(aviso)} autoHideDuration={6000} onClose={() => setAviso('')} message={aviso} />
        </>
    )
}

export default PostulacionesTab
