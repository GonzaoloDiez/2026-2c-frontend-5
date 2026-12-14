import { Grid } from '@mui/material'
import ProyectoCard from './ProyectoCard.jsx'

export default function GrillaProyectos({ proyectos, encabezado = 'h3' }) {
    return (
        <Grid container spacing={2} className="project-card-grid">
            {proyectos.map((proyecto) => (
                <Grid key={proyecto.id} size={{ xs: 12, sm: 4 }}>
                    <ProyectoCard proyecto={proyecto} encabezado={encabezado} />
                </Grid>
            ))}
        </Grid>
    )
}
