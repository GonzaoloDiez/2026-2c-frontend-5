import { Link as RouterLink } from 'react-router-dom'
import { Button, Card, CardActions, CardContent, IconButton, Stack, SvgIcon, Tooltip, Typography } from '@mui/material'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import { tieneBusquedaAbierta } from '../../utils/proyectos'

// Tarjeta de un proyecto en el panel del colectivo, con sus acciones.
// onAccion(tipo, proyecto): 'busqueda' | 'finalizar' | 'eliminar' (las resuelve MisProyectos)
const ProyectoPanelCard = ({ proyecto, onAccion }) => {
    const finalizado = proyecto.estado === 'FINALIZADO'
    const abierta = tieneBusquedaAbierta(proyecto)
    const puedeCambiarBusqueda = proyecto.estado === 'VIGENTE' && proyecto.perfiles.length > 0
    const sobre = ` ${proyecto.titulo}` // para que cada botón diga de qué proyecto es

    return (
        <Card variant="outlined" component="article" className="panel-project-card">
            <CardContent className="panel-project-content">
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                    <StatusBadge proyecto={proyecto} />
                    <Tooltip title="Eliminar proyecto" describeChild>
                        <IconButton color="error" className="panel-project-delete" onClick={() => onAccion('eliminar', proyecto)} aria-label={`Eliminar${sobre}`}>
                            <SvgIcon fontSize="small"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6zm13-15h-3.5l-1-1h-5l-1 1H5v2h14z" /></SvgIcon>
                        </IconButton>
                    </Tooltip>
                </Stack>
                <Typography variant="h6" component="h2" sx={{ mt: 1 }}>{proyecto.titulo}</Typography>
                <Typography variant="body2" color="text.secondary">
                    {proyecto.perfiles.length === 1 ? '1 perfil' : `${proyecto.perfiles.length} perfiles`}
                </Typography>
            </CardContent>
            <CardActions disableSpacing className="panel-project-actions">
                <Button component={RouterLink} to={`/panel/proyectos/${proyecto.id}`} variant="contained" size="small" aria-label={`Gestionar${sobre}`}>
                    Gestionar
                </Button>
                {!finalizado && (
                    <Button component={RouterLink} to={`/panel/proyectos/${proyecto.id}/editar`} size="small" aria-label={`Editar${sobre}`}>
                        Editar
                    </Button>
                )}
                {puedeCambiarBusqueda && (
                    <Button size="small" onClick={() => onAccion('busqueda', proyecto)} aria-label={`${abierta ? 'Cerrar' : 'Abrir'} búsqueda de${sobre}`}>
                        {abierta ? 'Cerrar búsqueda' : 'Abrir búsqueda'}
                    </Button>
                )}
                {!finalizado && (
                    <Button size="small" color="error" onClick={() => onAccion('finalizar', proyecto)} aria-label={`Finalizar${sobre}`}>
                        Finalizar
                    </Button>
                )}
            </CardActions>
        </Card>
    )
}

export default ProyectoPanelCard
