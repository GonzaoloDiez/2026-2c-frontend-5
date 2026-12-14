import { Button, Card, CardActions, CardContent, Typography } from '@mui/material'
import { Link } from 'react-router-dom'
import { describirUbicacion } from '../../utils/proyectos'
import { TIPOS_COLECTIVO, etiquetaDe } from '../../utils/etiquetas'

// Tarjeta con el resumen de un colectivo
const ColectivoCard = ({ colectivo }) => {
    const detalle = [etiquetaDe(TIPOS_COLECTIVO, colectivo.tipo), describirUbicacion(colectivo.ubicacion)]
        .filter(Boolean)
        .join(' · ')

    return (
        <Card className="summary-card" variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" component="h2">{colectivo.nombre}</Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>{detalle}</Typography>
                <Typography className="summary-description" variant="body2">{colectivo.descripcion}</Typography>
            </CardContent>
            <CardActions>
                <Button component={Link} to={`/colectivos/${colectivo.id}`} size="small" aria-label={`Ver colectivo ${colectivo.nombre}`}>
                    Ver colectivo
                </Button>
            </CardActions>
        </Card>
    )
}

export default ColectivoCard
