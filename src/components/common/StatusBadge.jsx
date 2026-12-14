import { Chip } from '@mui/material'
import { tieneBusquedaAbierta } from '../../utils/proyectos'

// Muestra el estado del proyecto. Si está vigente, dice si su búsqueda está abierta o cerrada.
const StatusBadge = ({ proyecto }) => {
    if (proyecto.estado === 'FINALIZADO') {
        return <Chip size="small" variant="outlined" label="Finalizado" />
    }
    if (tieneBusquedaAbierta(proyecto)) {
        return <Chip size="small" color="primary" label="Búsqueda abierta" />
    }
    return <Chip size="small" label="Búsqueda cerrada" />
}

export default StatusBadge
