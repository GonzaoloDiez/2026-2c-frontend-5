import { useCallback, useState } from 'react'
import { Button, Card, CardActions, CardContent, Skeleton, Snackbar, Stack, Typography } from '@mui/material'
import PageState from '../../components/layout/PageState.jsx'
import Paginado from '../../components/common/Paginado.jsx'
import ConfirmDialog from '../../components/feedback/ConfirmDialog.jsx'
import LogroDialog from './LogroDialog.jsx'
import { useAsync } from '../../hooks/useAsync'
import { actualizarLogro, crearLogro, eliminarLogro, obtenerLogros } from '../../services/gestionService'
import { formatearFecha } from '../../utils/fecha'

// Pestaña "Logros": avances del proyecto (del más reciente al más viejo), paginados por el back
const LogrosTab = ({ colectivoId, proyecto }) => {
    const [pagina, setPagina] = useState(1)
    const cargar = useCallback(() => obtenerLogros(colectivoId, proyecto.id, pagina), [colectivoId, proyecto.id, pagina])
    const { data, loading, error, reload } = useAsync(cargar)
    const [editando, setEditando] = useState(undefined) // undefined: cerrado; null: nuevo; logro: edición
    const [eliminando, setEliminando] = useState(null)
    const [aviso, setAviso] = useState('')
    const editable = proyecto.estado !== 'FINALIZADO'

    const guardar = async (datos) => {
        if (editando) await actualizarLogro(colectivoId, proyecto.id, editando.id, datos)
        else await crearLogro(colectivoId, proyecto.id, datos)
        setAviso(editando ? 'Listo, guardaste el logro.' : 'Listo, cargaste el logro.')
        setEditando(undefined)
        reload()
    }

    const eliminar = async () => {
        await eliminarLogro(colectivoId, proyecto.id, eliminando.id)
        setEliminando(null)
        setAviso('Listo, eliminaste el logro.')
        reload()
    }

    return (
        <>
            {editable
                ? <Button variant="contained" onClick={() => setEditando(null)} sx={{ mb: 3 }}>Nuevo logro</Button>
                : <Typography color="text.secondary" sx={{ mb: 2 }}>El proyecto está finalizado: los logros ya no se pueden cambiar.</Typography>}
            <PageState loading={loading} error={error} onRetry={reload} isEmpty={data?.items.length === 0} emptyMessage="Todavía no cargaste logros." skeleton={<Skeleton variant="rounded" height={120} />}>
                <Stack spacing={2}>
                    {data?.items.map((logro) => (
                        <Card key={logro.id} variant="outlined" component="article">
                            <CardContent>
                                <Typography variant="body2" color="text.secondary">{formatearFecha(logro.fecha)} · {logro.porcentajeConcrecion}%</Typography>
                                <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>{logro.titulo}</Typography>
                                {logro.descripcion && <Typography variant="body2">{logro.descripcion}</Typography>}
                            </CardContent>
                            {editable && (
                                <CardActions sx={{ px: 2, pb: 2 }}>
                                    <Button size="small" onClick={() => setEditando(logro)} aria-label={`Editar el logro ${logro.titulo}`}>Editar</Button>
                                    <Button size="small" color="error" onClick={() => setEliminando(logro)} aria-label={`Eliminar el logro ${logro.titulo}`}>Eliminar</Button>
                                </CardActions>
                            )}
                        </Card>
                    ))}
                </Stack>
            </PageState>
            <Paginado pagina={pagina} totalPaginas={data?.totalPages ?? 0} onCambio={setPagina} etiqueta="Páginas de logros" />

            {editando !== undefined && <LogroDialog logro={editando} onGuardar={guardar} onCerrar={() => setEditando(undefined)} />}
            {eliminando && (
                <ConfirmDialog titulo="¿Eliminar el logro?" textoConfirmar="Eliminar" onConfirmar={eliminar} onCancelar={() => setEliminando(null)}>
                    «{eliminando.titulo}» deja de aparecer en el historial del proyecto. No se puede deshacer.
                </ConfirmDialog>
            )}
            <Snackbar open={Boolean(aviso)} autoHideDuration={6000} onClose={() => setAviso('')} message={aviso} />
        </>
    )
}

export default LogrosTab
