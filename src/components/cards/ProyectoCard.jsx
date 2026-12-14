import { Button, Card, CardActions, CardContent, Typography } from '@mui/material'
import { Link } from 'react-router-dom'
import SkillChips from '../common/SkillChips.jsx'
import StatusBadge from '../common/StatusBadge.jsx'
import { describirUbicacion, proximoCierre } from '../../utils/proyectos'
import { TIPOS_COLECTIVO, etiquetaDe } from '../../utils/etiquetas'
import { formatearFecha } from '../../utils/fecha'

// Tarjeta con el resumen de un proyecto.
// Recibe el proyecto ya armado por el service (con su colectivo y sus habilidades).
const ProyectoCard = ({ proyecto, encabezado = 'h3' }) => {
    const { colectivo, perfiles } = proyecto
    const cierre = proximoCierre(proyecto)

    // Une los datos que haya: "La Plata · 2 perfiles · Cierra el 15/12/2026"
    const detalle = [
        describirUbicacion(colectivo?.ubicacion),
        perfiles.length === 1 ? '1 perfil' : `${perfiles.length} perfiles`,
        cierre && `Cierra el ${formatearFecha(cierre)}`,
    ].filter(Boolean).join(' · ')

    return (
        <Card className="summary-card" variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
                <StatusBadge proyecto={proyecto} />
                <Typography variant="h6" component={encabezado} sx={{ mt: 1.5 }}>
                    {proyecto.titulo}
                </Typography>
                {colectivo && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                        {colectivo.nombre} · {etiquetaDe(TIPOS_COLECTIVO, colectivo.tipo)}
                    </Typography>
                )}
                <Typography className="summary-description" variant="body2" sx={{ mb: 2 }}>
                    {proyecto.descripcion}
                </Typography>
                <SkillChips habilidades={proyecto.habilidades} />
                <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 2 }}>
                    {detalle}
                </Typography>
            </CardContent>
            <CardActions>
                {/* aria-label: así el lector de pantalla no lee solo "Ver proyecto" en cada tarjeta */}
                <Button
                    component={Link}
                    to={`/proyectos/${proyecto.id}`}
                    size="small"
                    aria-label={`Ver proyecto ${proyecto.titulo}`}
                >
                    Ver proyecto
                </Button>
            </CardActions>
        </Card>
    )
}

export default ProyectoCard
