import { useCallback, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Box, Button, Container, Grid, Skeleton, Typography, useMediaQuery } from '@mui/material'
import GrillaProyectos from '../../components/cards/GrillaProyectos.jsx'
import PageState from '../../components/layout/PageState.jsx'
import Paginado from '../../components/common/Paginado.jsx'
import { useAsync } from '../../hooks/useAsync'
import { useSesion } from '../../context/SesionContext.jsx'
import { obtenerPaginaDeProyectos } from '../../services/proyectosService'
import { obtenerOpcionesDeFiltros } from '../../services/filtrosService'
import FiltrosProyectos from './FiltrosProyectos.jsx'
import { conFiltros, conPagina, hayFiltrosActivos, leerFiltros, leerPagina, parametrosParaElBack } from './filtrosProyectos'

// Mientras carga: tarjetas "fantasma" con la misma grilla que las reales
const tarjetasCargando = (
    <Grid container spacing={2} className="project-card-grid">
        {[1, 2, 3].map((numero) => (
            <Grid key={numero} size={{ xs: 12, sm: 4 }}>
                <Skeleton variant="rounded" />
            </Grid>
        ))}
    </Grid>
)

// Explorar (/proyectos): una página de proyectos por vez, con buscador y filtros.
// El back filtra y pagina; los filtros y la página están en la URL (ver filtrosProyectos.js).
const Explorar = () => {
    const [parametros, setParametros] = useSearchParams()
    const { usuario } = useSesion()
    const colaboradorId = usuario?.rol === 'COLABORADOR' ? usuario.colaboradorId : null
    const filtros = leerFiltros(parametros)
    const pagina = leerPagina(parametros)
    const esMovil = useMediaQuery('(max-width: 599px)')

    // useAsync necesita una función que cambie solo cuando cambia lo que se pide: la URL
    // (filtros y página) o la colaboradora con sesión. Por eso depende del texto de la URL.
    const consulta = parametros.toString()
    const cargarPagina = useCallback(() => {
        const desdeUrl = new URLSearchParams(consulta)
        return obtenerPaginaDeProyectos(parametrosParaElBack(leerFiltros(desdeUrl), leerPagina(desdeUrl), colaboradorId))
    }, [consulta, colaboradorId])
    const { data, loading, error, reload } = useAsync(cargarPagina)
    const { data: opciones } = useAsync(obtenerOpcionesDeFiltros)

    const titulo = useRef(null)
    const resumen = useRef(null)

    // Al llegar a la página, el foco va al título (mismo patrón que Login y Mi cuenta)
    useEffect(() => {
        document.title = 'Proyectos · Código a Voluntad'
        titulo.current?.focus()
    }, [])

    // "Buscar": todos los filtros elegidos van juntos a la URL (y de ahí, al back), desde la página 1
    const aplicarFiltros = (elegidos) => setParametros(conFiltros(elegidos))
    const limpiarFiltros = () => setParametros(new URLSearchParams())
    // Al cambiar de página, anunciar el resumen de los resultados.
    const irAPagina = (nueva) => {
        setParametros(conPagina(parametros, nueva))
        resumen.current?.focus()
    }

    const hayFiltros = hayFiltrosActivos(filtros)
    const mostrarLimpiar = hayFiltrosActivos({ ...filtros, coinciden: false })
    const totalPaginas = data?.totalPages ?? 0
    const proyectos = data?.items ?? []

    // "12 proyectos · página 2 de 3"
    let textoResumen = ''
    if (loading) textoResumen = 'Buscando proyectos…'
    else if (data) {
        textoResumen = [
            data.total === 1 ? '1 proyecto' : `${data.total} proyectos`,
            totalPaginas > 1 && `página ${pagina} de ${totalPaginas}`,
        ].filter(Boolean).join(' · ')
    }

    // Sin resultados: puede que no haya proyectos, que los filtros no encuentren nada,
    // o que la página de la URL ya no exista (por ejemplo, ?page=9 con 2 páginas).
    let sinResultados = null
    if (data?.total === 0) {
        sinResultados = hayFiltros
            ? 'Ningún proyecto coincide con lo que buscás. Probá con otros filtros o limpialos.'
            : 'Todavía no hay proyectos publicados.'
    } else if (data && proyectos.length === 0) {
        sinResultados = 'Esta página no tiene proyectos.'
    }

    return (
        <Container className="directory-page projects-page" component="section" maxWidth="lg" aria-labelledby="explorar-titulo" sx={{ py: { xs: 4, md: 6 } }}>
            <Box component="header" sx={{ mb: 3 }}>
                <Typography
                    id="explorar-titulo"
                    ref={titulo}
                    tabIndex={-1}
                    variant="h3"
                    component="h1"
                    gutterBottom
                    sx={{ fontWeight: 700, fontSize: { xs: '2rem', md: '2.5rem' } }}
                >
                    Proyectos
                </Typography>
                <Typography color="text.secondary">
                    Buscá proyectos de colectivos que necesitan software y encontrá dónde aportar.
                </Typography>
            </Box>

            <FiltrosProyectos
                filtros={filtros}
                opciones={opciones ?? { habilidades: [], ubicaciones: [] }}
                onAplicar={aplicarFiltros}
                mostrarCoinciden={Boolean(colaboradorId)}
                compacto={esMovil}
            />

            <Box className="project-results-tools">
                {/* role="status": el lector de pantalla anuncia cada resultado nuevo */}
                <Typography ref={resumen} tabIndex={-1} role="status" color="text.secondary">
                    {textoResumen}
                </Typography>
                {mostrarLimpiar && <Button variant="outlined" size="small" onClick={limpiarFiltros}>Limpiar filtros</Button>}
            </Box>

            <PageState loading={loading} error={error} onRetry={reload} skeleton={tarjetasCargando}>
                {sinResultados ? (
                    <Typography color="text.secondary">{sinResultados}</Typography>
                ) : (
                    <GrillaProyectos proyectos={proyectos} encabezado="h2" />
                )}
            </PageState>

            <Paginado pagina={pagina} totalPaginas={totalPaginas} onCambio={irAPagina} etiqueta="Páginas de proyectos" mostrarConUnaPagina />
        </Container>
    )
}

export default Explorar
