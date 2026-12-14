import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Box, Button, Container, Skeleton, Stack, Tab, Tabs, Typography } from '@mui/material'
import PageState from '../../components/layout/PageState.jsx'
import EncabezadoProyecto from './EncabezadoProyecto.jsx'
import PerfilesProyecto from './PerfilesProyecto.jsx'
import AvanceProyecto from './AvanceProyecto.jsx'
import { useSesion } from '../../context/SesionContext.jsx'
import { useAsync } from '../../hooks/useAsync'
import { obtenerDetalleProyecto } from '../../services/proyectosService'

// Lo que se ve mientras carga: más o menos la forma de la página
const Cargando = (
    <Stack spacing={2}>
        <Skeleton variant="text" width="60%" height={56} />
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="rounded" height={200} />
        <Skeleton variant="rounded" height={200} />
    </Stack>
)

const VolverAProyectos = () => (
    <Button component={Link} to="/proyectos" size="small">
        <span aria-hidden="true">←&nbsp;</span>Volver a proyectos
    </Button>
)

// Detalle de un proyecto (/proyectos/:id), con dos pestañas: "Perfiles y datos" y "Estado de avance".
const ProyectoDetalle = () => {
    const { id } = useParams()
    const { usuario } = useSesion()
    const colectivoId = usuario?.rol === 'COLECTIVO' ? usuario.colectivoId : null
    return <Detalle key={JSON.stringify([id, colectivoId])} id={id} colectivoId={colectivoId} />
}

const Detalle = ({ id, colectivoId }) => {
    // useCallback: useAsync necesita la misma función en cada render (si no, cargaría sin parar).
    // Cambia solo si cambia el id de la URL.
    const cargar = useCallback(() => obtenerDetalleProyecto(id, colectivoId), [id, colectivoId])
    const { data: proyecto, loading, error, reload } = useAsync(cargar)
    const [pestana, setPestana] = useState('perfiles')
    const titulo = useRef(null)
    const { hash, state } = useLocation()
    const noExiste = error?.status === 404

    const cabecera = useRef(null)
    const pagina = useRef(null)
    useLayoutEffect(() => {
        if (!proyecto || !cabecera.current) return
        const medir = () => pagina.current.style.setProperty('--alto-intro', cabecera.current.offsetHeight + 'px')
        medir()
        if (typeof ResizeObserver === 'undefined') return
        const observer = new ResizeObserver(medir)
        observer.observe(cabecera.current)
        return () => observer.disconnect()
    }, [proyecto])

    // Cuando termina de cargar: título de la pestaña del navegador y foco en el h1
    useEffect(() => {
        if (proyecto) document.title = `${proyecto.titulo} · Código a Voluntad`
        else if (noExiste) document.title = 'Proyecto no encontrado · Código a Voluntad'
        else return
        const perfiles = proyecto?.perfiles ?? []
        const anteriores = perfiles.filter((perfil) => perfil.descripcion === state?.descripcionPerfil)
        const destino = hash ? perfiles.find((perfil) => '#perfil-' + perfil.id === hash)
            : anteriores.length === 1 ? anteriores[0] : null
        if (destino) {
            setPestana('perfiles')
            document.getElementById('perfil-' + destino.id)?.focus()
        } else {
            titulo.current?.focus()
        }
    }, [proyecto, noExiste, hash, state])

    if (noExiste) {
        return (
            <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
                <Typography ref={titulo} tabIndex={-1} variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
                    No encontramos este proyecto
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                    Puede que el enlace esté mal o que el colectivo lo haya eliminado.
                </Typography>
                <Button component={Link} to="/proyectos" variant="contained">Ver todos los proyectos</Button>
            </Container>
        )
    }

    return (
        <Container ref={pagina} className="project-detail" maxWidth="lg">
            {(loading || error) && <VolverAProyectos />}
            <PageState loading={loading} error={error} onRetry={reload} skeleton={Cargando}>
                {proyecto && (
                    <>
                        <div ref={cabecera} className="project-detail-intro">
                            <VolverAProyectos />
                            <EncabezadoProyecto proyecto={proyecto} tituloRef={titulo} />

                            <Tabs
                                value={pestana}
                                onChange={(_evento, valor) => setPestana(valor)}
                                variant="scrollable" allowScrollButtonsMobile aria-label="Secciones del proyecto"
                                sx={{ borderBottom: 1, borderColor: 'divider' }}
                            >
                                <Tab value="perfiles" label="Perfiles y datos" id="pestana-perfiles" aria-controls="panel-perfiles" />
                                <Tab value="avance" label="Estado de avance" id="pestana-avance" aria-controls="panel-avance" />
                            </Tabs>
                        </div>

                        {/* Los dos paneles quedan montados (hidden oculta el que no se ve):
                            así no se pierde lo que pasó en una pestaña al ir a la otra. */}
                        <Box role="tabpanel" id="panel-perfiles" aria-labelledby="pestana-perfiles" hidden={pestana !== 'perfiles'}>
                            {/* key: si cambia el proyecto, el estado de las postulaciones empieza de cero */}
                            <PerfilesProyecto key={proyecto.id} proyecto={proyecto} />
                        </Box>
                        <Box tabIndex={0} role="tabpanel" id="panel-avance" aria-labelledby="pestana-avance" hidden={pestana !== 'avance'}>
                            <AvanceProyecto logros={proyecto.logros} />
                        </Box>
                    </>
                )}
            </PageState>
        </Container>
    )
}

export default ProyectoDetalle
