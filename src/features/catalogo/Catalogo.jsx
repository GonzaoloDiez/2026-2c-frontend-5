import { useCallback, useState } from 'react'
import { Alert, Box, Button, Card, CardActions, CardContent, Container, Skeleton, Snackbar, Stack, Typography } from '@mui/material'
import PageHeader from '../../components/layout/PageHeader.jsx'
import PageState from '../../components/layout/PageState.jsx'
import Paginado from '../../components/common/Paginado.jsx'
import ConfirmDialog from '../../components/feedback/ConfirmDialog.jsx'
import CampoTexto from '../../components/forms/CampoTexto.jsx'
import FormSection from '../../components/forms/FormSection.jsx'
import HabilidadDialog from './HabilidadDialog.jsx'
import { useAsync } from '../../hooks/useAsync'
import { usePaginaEnUrl } from '../../hooks/usePaginaEnUrl'
import { actualizarHabilidad, crearHabilidad, eliminarHabilidad, obtenerPaginaDeHabilidades } from '../../services/habilidadService'

// Catálogo de habilidades (/catalogo). Cualquiera lo puede consultar.
// El alta, la edición y la baja son del equipo administrativo: se habilitan con la clave de
// mantenimiento, que el back valida en cada pedido. La clave queda solo en memoria (no se guarda).
const Catalogo = () => {
    const [pagina, irAPagina] = usePaginaEnUrl()
    const cargar = useCallback(() => obtenerPaginaDeHabilidades(pagina), [pagina])
    const { data, loading, error, reload } = useAsync(cargar)
    const [editando, setEditando] = useState(undefined) // undefined: cerrado; null: nueva; habilidad: edición
    const [eliminando, setEliminando] = useState(null)
    const [aviso, setAviso] = useState('')
    const [clave, setClave] = useState('')
    const [claveEscrita, setClaveEscrita] = useState('')
    const [errorClave, setErrorClave] = useState('')
    const administrando = clave !== ''

    // Si el back rechaza la clave (401), se sale del modo administración.
    const conClave = async (accion) => {
        try {
            return await accion()
        } catch (problema) {
            if (problema.status === 401) {
                setClave('')
                setEditando(undefined)
                setEliminando(null)
                setErrorClave('La clave de mantenimiento no es válida. Volvé a ingresarla.')
            }
            throw problema
        }
    }

    const habilitar = (evento) => {
        evento.preventDefault()
        if (!claveEscrita.trim()) return setErrorClave('Escribí la clave de mantenimiento.')
        setErrorClave('')
        setClave(claveEscrita.trim())
        setClaveEscrita('')
    }

    const guardar = (datos) => conClave(async () => {
        if (editando) await actualizarHabilidad(editando.codigo, datos, clave)
        else await crearHabilidad(datos, clave)
        setAviso(editando ? 'Listo, guardaste la habilidad.' : 'Listo, agregaste la habilidad.')
        setEditando(undefined)
        reload()
    })

    const eliminar = () => conClave(async () => {
        await eliminarHabilidad(eliminando.codigo, clave)
        setEliminando(null)
        setAviso('Listo, diste de baja la habilidad.')
        reload()
    })

    return (
        <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
            <PageHeader titulo="Catálogo de habilidades" bajada="Las habilidades que pueden pedir los perfiles y cargar las colaboradoras." />

            {administrando ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', mb: 3 }}>
                    <Button variant="contained" onClick={() => setEditando(null)}>Nueva habilidad</Button>
                    <Button variant="outlined" onClick={() => setClave('')}>Salir de la administración</Button>
                </Box>
            ) : (
                <Box component="form" onSubmit={habilitar} noValidate sx={{ mb: 3 }}>
                    <FormSection titulo="Administración del catálogo">
                        <Typography variant="body2" color="text.secondary">
                            Solo para el equipo administrativo de Código a Voluntad. Con la clave de mantenimiento
                            podés agregar, editar y dar de baja habilidades.
                        </Typography>
                        {errorClave && <Alert severity="error">{errorClave}</Alert>}
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-start' }}>
                            <Box sx={{ flex: '1 1 240px' }}>
                                <CampoTexto
                                    etiqueta="Clave de mantenimiento"
                                    nombre="claveMantenimiento"
                                    tipo="password"
                                    valor={claveEscrita}
                                    onChange={(evento) => setClaveEscrita(evento.target.value)}
                                    autoComplete="off"
                                />
                            </Box>
                            <Button type="submit" variant="outlined" sx={{ minHeight: 56 }}>Administrar</Button>
                        </Box>
                    </FormSection>
                </Box>
            )}

            <PageState loading={loading} error={error} onRetry={reload} isEmpty={data?.items.length === 0} emptyMessage="El catálogo está vacío." skeleton={<Skeleton variant="rounded" height={160} />}>
                <Stack spacing={2}>
                    {data?.items.map((habilidad) => (
                        <Card key={habilidad.codigo} variant="outlined" component="article">
                            <CardContent>
                                <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>{habilidad.titulo}</Typography>
                                <Typography variant="body2" color="text.secondary" gutterBottom>Código: {habilidad.codigo}</Typography>
                                <Typography variant="body2">{habilidad.descripcion}</Typography>
                            </CardContent>
                            {administrando && (
                                <CardActions sx={{ px: 2, pb: 2 }}>
                                    <Button size="small" onClick={() => setEditando(habilidad)} aria-label={`Editar ${habilidad.titulo}`}>Editar</Button>
                                    <Button size="small" color="error" onClick={() => setEliminando(habilidad)} aria-label={`Dar de baja ${habilidad.titulo}`}>Dar de baja</Button>
                                </CardActions>
                            )}
                        </Card>
                    ))}
                </Stack>
            </PageState>
            <Paginado pagina={pagina} totalPaginas={data?.totalPages ?? 0} onCambio={irAPagina} etiqueta="Páginas del catálogo" />

            {editando !== undefined && <HabilidadDialog habilidad={editando} onGuardar={guardar} onCerrar={() => setEditando(undefined)} />}
            {eliminando && (
                <ConfirmDialog titulo="¿Dar de baja la habilidad?" textoConfirmar="Dar de baja" onConfirmar={eliminar} onCancelar={() => setEliminando(null)}>
                    «{eliminando.titulo}» deja de estar en el catálogo: ya no se va a poder elegir en perfiles nuevos.
                </ConfirmDialog>
            )}
            <Snackbar open={Boolean(aviso)} autoHideDuration={6000} onClose={() => setAviso('')} message={aviso} />
        </Container>
    )
}

export default Catalogo
