import { useCallback, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Button, Card, Container, Link, Skeleton, Snackbar, TextField, Typography } from '@mui/material'
import PageHeader from '../../components/layout/PageHeader.jsx'
import PageState from '../../components/layout/PageState.jsx'
import Paginado from '../../components/common/Paginado.jsx'
import ConfirmDialog from '../../components/feedback/ConfirmDialog.jsx'
import { useAsync } from '../../hooks/useAsync'
import { usePaginaEnUrl } from '../../hooks/usePaginaEnUrl'
import { useSesion } from '../../context/SesionContext.jsx'
import { darmeDeBaja } from '../../services/colaboradorasService'
import { obtenerMisPostulaciones } from '../../services/postulacionesService'
import { formatearFecha } from '../../utils/fecha'
import { nombreDeColaboradora } from '../../utils/colaboradoras'

const ESTADOS = {
    PENDIENTE: 'Pendiente',
    ACEPTADA: 'Aceptada',
    RECHAZADA: 'Rechazada',
    DESANOTADA: 'Dada de baja',
}
// Se puede dar de baja mientras está pendiente o aceptada (después ya terminó)
const VIGENTES = ['PENDIENTE', 'ACEPTADA']

// Mis colaboraciones (/mis-colaboraciones): todas sus postulaciones, en cualquier estado
// (también las anónimas, que solo ve ella), con "Darme de baja" en las vigentes.
const MisColaboraciones = () => {
    const { usuario } = useSesion()
    const [pagina, irAPagina] = usePaginaEnUrl()
    const cargar = useCallback(() => obtenerMisPostulaciones(usuario.colaboradorId, pagina), [usuario.colaboradorId, pagina])
    const { data, loading, error, reload } = useAsync(cargar)
    const [aDarDeBaja, setADarDeBaja] = useState(null)
    const [razon, setRazon] = useState('')
    const [aviso, setAviso] = useState('')

    const confirmarBaja = async () => {
        await darmeDeBaja(aDarDeBaja.id, usuario.colaboradorId, razon.trim())
        setADarDeBaja(null)
        setRazon('')
        setAviso('Listo, te diste de baja.')
        reload()
    }

    return (
        <Container className="directory-page" maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
            <PageHeader titulo="Mis colaboraciones" bajada="Tus postulaciones y los proyectos en los que colaborás o colaboraste.">
                <Button component={RouterLink} to={`/colaboradoras/${usuario.colaboradorId}`} size="small" sx={{ mt: 1 }}>
                    Ver mi perfil público
                </Button>
            </PageHeader>
            <PageState
                loading={loading}
                error={error}
                onRetry={reload}
                isEmpty={data?.items.length === 0}
                emptyMessage="Todavía no te postulaste a ningún proyecto. Buscá uno en Proyectos."
                skeleton={<Skeleton variant="rounded" height={140} />}
            >
                <div className="collaboration-list">
                    {data?.items.map((colaboracion) => (
                        <Card key={colaboracion.id} variant="outlined" component="article">
                            <header>
                                <Typography variant="h6" component="h2">
                                    <Link component={RouterLink} to={`/proyectos/${colaboracion.proyecto.id}`}>{colaboracion.proyecto.titulo}</Link>
                                </Typography>
                                {colaboracion.anonima === false && colaboracion.colaborador && (
                                    <Typography variant="body2" color="text.secondary">
                                        Por {nombreDeColaboradora(colaboracion.colaborador)}
                                    </Typography>
                                )}
                            </header>
                            <dl>
                                <div><dt>Estado</dt><dd>{colaboracion.estadoAntesDeBaja
                                    ? (colaboracion.estadoAntesDeBaja === 'ACEPTADA' ? 'Colaboración finalizada' : 'Postulación cancelada')
                                    : (ESTADOS[colaboracion.estado] ?? colaboracion.estado)}</dd></div>
                                {colaboracion.estadoAntesDeBaja && <div><dt>Motivo</dt><dd>{colaboracion.razonDesanotado}</dd></div>}
                                <div><dt>Postulación</dt><dd><time dateTime={colaboracion.fecha}>{formatearFecha(colaboracion.fecha)}</time></dd></div>
                            </dl>
                            {VIGENTES.includes(colaboracion.estado) && (
                                <Button size="small" color="error" onClick={() => setADarDeBaja(colaboracion)} aria-label={`Darme de baja de ${colaboracion.proyecto.titulo}`}>
                                    Darme de baja
                                </Button>
                            )}
                        </Card>
                    ))}
                </div>
            </PageState>
            <Paginado pagina={pagina} totalPaginas={data?.totalPages ?? 0} onCambio={irAPagina} etiqueta="Páginas de colaboraciones" />

            {aDarDeBaja && (
                <ConfirmDialog
                    titulo="¿Darte de baja?"
                    textoConfirmar="Darme de baja"
                    onConfirmar={confirmarBaja}
                    onCancelar={() => setADarDeBaja(null)}
                    contenido={
                        <TextField label="Razón (opcional)" value={razon} onChange={(evento) => setRazon(evento.target.value)} multiline fullWidth sx={{ mt: 2 }} slotProps={{ htmlInput: { maxLength: 500 } }} />
                    }
                >
                    {aDarDeBaja.estado === 'PENDIENTE'
                        ? `Vas a retirar tu postulación a «${aDarDeBaja.proyecto.titulo}».`
                        : `Vas a dejar de colaborar en «${aDarDeBaja.proyecto.titulo}».`}{' '}
                    La baja no se puede deshacer (si querés volver, tenés que postularte de nuevo).
                </ConfirmDialog>
            )}
            <Snackbar open={Boolean(aviso)} autoHideDuration={6000} onClose={() => setAviso('')} message={aviso} />
        </Container>
    )
}

export default MisColaboraciones
