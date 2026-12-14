import { useCallback, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Alert, Button, Skeleton, Snackbar } from '@mui/material'
import PageState from '../../components/layout/PageState.jsx'
import Paginado from '../../components/common/Paginado.jsx'
import ConfirmDialog from '../../components/feedback/ConfirmDialog.jsx'
import ProyectoPanelCard from './ProyectoPanelCard.jsx'
import { useAsync } from '../../hooks/useAsync'
import { usePaginaEnUrl } from '../../hooks/usePaginaEnUrl'
import { cambiarBusqueda, eliminarProyecto, finalizarProyecto, obtenerMisProyectos } from '../../services/panelService'
import { tieneBusquedaAbierta } from '../../utils/proyectos'

// Textos de las confirmaciones (acciones permanentes)
const CONFIRMACIONES = {
    finalizar: {
        titulo: '¿Finalizar el proyecto?',
        boton: 'Finalizar',
        texto: (p) => `«${p.titulo}» deja de recibir postulaciones y ya no se puede editar. Finalizar no se puede deshacer.`,
        aviso: 'Listo, finalizaste el proyecto.',
    },
    eliminar: {
        titulo: '¿Eliminar el proyecto?',
        boton: 'Eliminar',
        texto: (p) => `«${p.titulo}» deja de verse en la plataforma, con sus perfiles. No se puede deshacer.`,
        aviso: 'Listo, eliminaste el proyecto.',
    },
}

// Pestaña "Mis proyectos" del panel: una página de proyectos del colectivo, con sus acciones
const MisProyectos = ({ colectivoId }) => {
    const [pagina, irAPagina] = usePaginaEnUrl()
    const cargar = useCallback(() => obtenerMisProyectos(colectivoId, pagina), [colectivoId, pagina])
    const { data, loading, error, reload } = useAsync(cargar)
    const [confirmando, setConfirmando] = useState(null) // { tipo, proyecto }
    const [aviso, setAviso] = useState('')
    const [errorAccion, setErrorAccion] = useState('')

    const accion = async (tipo, proyecto) => {
        setErrorAccion('')
        if (tipo !== 'busqueda') return setConfirmando({ tipo, proyecto })
        // Cerrar o abrir la búsqueda no es permanente: se hace sin confirmar
        const abrir = !tieneBusquedaAbierta(proyecto)
        try {
            await cambiarBusqueda(colectivoId, proyecto, abrir)
            setAviso(abrir ? 'Listo, abriste la búsqueda.' : 'Listo, cerraste la búsqueda.')
            reload()
        } catch (problema) {
            setErrorAccion(problema.message)
        }
    }

    const confirmar = async () => {
        const { tipo, proyecto } = confirmando
        if (tipo === 'finalizar') await finalizarProyecto(colectivoId, proyecto.id)
        else await eliminarProyecto(colectivoId, proyecto.id)
        setConfirmando(null)
        setAviso(CONFIRMACIONES[tipo].aviso)
        if (tipo === 'eliminar' && pagina > 1 && data.items.length === 1) irAPagina(pagina - 1)
        else reload()
    }

    const datos = confirmando && CONFIRMACIONES[confirmando.tipo]

    return (
        <>
            <Button component={RouterLink} to="/panel/proyectos/nuevo" variant="contained" sx={{ mb: 3 }}>Nuevo proyecto</Button>
            {errorAccion && <Alert severity="error" sx={{ mb: 2 }}>{errorAccion}</Alert>}
            <PageState
                loading={loading}
                error={error}
                onRetry={reload}
                isEmpty={data?.items.length === 0}
                emptyMessage="Todavía no publicaste proyectos. Creá el primero con «Nuevo proyecto»."
                skeleton={<Skeleton variant="rounded" height={160} />}
            >
                <div className="panel-project-grid">
                    {data?.items.map((proyecto) => <ProyectoPanelCard key={proyecto.id} proyecto={proyecto} onAccion={accion} />)}
                </div>
            </PageState>
            <Paginado pagina={pagina} totalPaginas={data?.totalPages ?? 0} onCambio={irAPagina} etiqueta="Páginas de mis proyectos" />

            {confirmando && (
                <ConfirmDialog titulo={datos.titulo} textoConfirmar={datos.boton} onConfirmar={confirmar} onCancelar={() => setConfirmando(null)}>
                    {datos.texto(confirmando.proyecto)}
                </ConfirmDialog>
            )}
            <Snackbar open={Boolean(aviso)} autoHideDuration={6000} onClose={() => setAviso('')} message={aviso} />
        </>
    )
}

export default MisProyectos
