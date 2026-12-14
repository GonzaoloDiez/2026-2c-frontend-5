import { Link as RouterLink } from 'react-router-dom'
import { Box, Link, Typography } from '@mui/material'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import { describirUbicacion, proximoCierre } from '../../utils/proyectos'
import { TIPOS_COLECTIVO, etiquetaDe } from '../../utils/etiquetas'
import { formatearFecha } from '../../utils/fecha'

// Encabezado del detalle: estado, título, colectivo, descripción y cierre de la búsqueda.
// tituloRef: para mandar el foco al h1 cuando termina de cargar.
const EncabezadoProyecto = ({ proyecto, tituloRef }) => {
    const { colectivo } = proyecto
    const cierre = proximoCierre(proyecto)

    // "Furgoneta · Asociación barrial · La Plata" (el nombre es un enlace al colectivo)
    const datosColectivo = colectivo && [
        etiquetaDe(TIPOS_COLECTIVO, colectivo.tipo),
        describirUbicacion(colectivo.ubicacion),
    ].filter(Boolean).join(' · ')

    return (
        <Box component="header" sx={{ mb: 3 }}>
            <StatusBadge proyecto={proyecto} />
            <Typography
                ref={tituloRef}
                tabIndex={-1}
                variant="h3"
                component="h1"
                gutterBottom
                sx={{ fontWeight: 700, fontSize: { xs: '2rem', md: '2.5rem' }, mt: 1.5 }}
            >
                {proyecto.titulo}
            </Typography>
            {colectivo && (
                <Typography color="text.secondary" gutterBottom>
                    <Link component={RouterLink} to={`/colectivos/${colectivo.id}`}>{colectivo.nombre}</Link>
                    {datosColectivo && ` · ${datosColectivo}`}
                </Typography>
            )}
            {proyecto.descripcion?.length > 220 ? (
                <details>
                    <summary>Descripción del proyecto</summary>
                    <Typography>{proyecto.descripcion}</Typography>
                </details>
            ) : <Typography>{proyecto.descripcion}</Typography>}
            {cierre && (
                <Typography variant="body2" color="text.secondary">
                    La búsqueda cierra el {formatearFecha(cierre)}.
                </Typography>
            )}
        </Box>
    )
}

export default EncabezadoProyecto
