import { Box, Button, LinearProgress, Paper, Stack, Typography } from '@mui/material'
import { formatearFecha } from '../../utils/fecha'
import { resumirAvance } from '../../utils/logros'

// Enlace a otro sitio: se abre en otra pestaña y lo avisa a los lectores de pantalla
const EnlaceExterno = ({ href, children }) => (
    <Button variant="outlined" size="small" component="a" href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <span className="sr-only"> (se abre en otra pestaña)</span>
    </Button>
)

const Logro = ({ logro, component }) => (
    <Paper component={component} variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
        <Typography variant="body2" color="text.secondary">
            {formatearFecha(logro.fecha)} · {logro.porcentajeConcrecion}%
        </Typography>
        <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
            {logro.titulo}
        </Typography>
        {logro.descripcion && <Typography variant="body2">{logro.descripcion}</Typography>}
    </Paper>
)

// Pestaña "Estado de avance": porcentaje, enlaces e historial de logros.
const AvanceProyecto = ({ logros }) => {
    if (logros.length === 0) {
        return <Typography color="text.secondary">Todavía no hay logros cargados para este proyecto.</Typography>
    }

    const { porcentaje, urlSistema, urlCodigoFuente } = resumirAvance(logros)
    const [primero, ...restantes] = logros

    return (
        <>
            <Stack className="project-progress-first" spacing={1.5}>
                <Box>
                    <Typography id="avance-titulo" variant="h6" component="h2" gutterBottom>
                        Avance del proyecto: {porcentaje}%
                    </Typography>
                    <LinearProgress
                        variant="determinate"
                        value={porcentaje}
                        aria-labelledby="avance-titulo"
                        sx={{ height: 10, borderRadius: 5 }}
                    />
                    {(urlSistema || urlCodigoFuente) && (
                        <Stack direction="row" useFlexGap spacing={1} sx={{ mt: 1.5, flexWrap: 'wrap' }}>
                            {urlSistema && <EnlaceExterno href={urlSistema}>Ver el sistema</EnlaceExterno>}
                            {urlCodigoFuente && <EnlaceExterno href={urlCodigoFuente}>Ver el código fuente</EnlaceExterno>}
                        </Stack>
                    )}
                </Box>

                <Typography id="historial-logros" variant="h6" component="h2">
                    Historial de logros
                </Typography>
                <Logro logro={primero} component="article" />
            </Stack>
            {restantes.length > 0 && (
                <Stack component="ol" start={2} aria-labelledby="historial-logros" spacing={2} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                    {restantes.map((logro) => <Logro key={logro.id} logro={logro} component="li" />)}
                </Stack>
            )}
        </>
    )
}

export default AvanceProyecto
