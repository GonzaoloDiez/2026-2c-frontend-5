import { useId } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Card, CardActions, CardContent, Link, Typography } from '@mui/material'
import SkillChips from '../common/SkillChips.jsx'
import { describirCompromiso, describirCupo } from '../../utils/proyectos'
import { MODALIDADES, etiquetaDe } from '../../utils/etiquetas'
import { nombreDeColaboradora } from '../../utils/colaboradoras'
import { formatearFecha } from '../../utils/fecha'

// Subtítulo de cada bloque de la tarjeta
const Subtitulo = ({ children }) => (
    <Typography variant="subtitle2" component="p" sx={{ mt: 2, mb: 1 }}>
        {children}
    </Typography>
)

// Quiénes ocupan el perfil: las colaboraciones aceptadas, con enlace al perfil público.
// Las anónimas no dicen quién es (y no tienen enlace).
const Ocupantes = ({ ocupantes }) => {
    if (ocupantes.length === 0) {
        return <Typography variant="body2" color="text.secondary">Todavía no colabora nadie.</Typography>
    }
    return (
        <Box component="ul" aria-label="Quiénes colaboran" sx={{ m: 0, pl: 2.5 }}>
            {ocupantes.map((ocupante) => (
                <Typography component="li" variant="body2" color="primary.main" key={ocupante.id}>
                    {ocupante.colaborador ? (
                        <Link component={RouterLink} to={`/colaboradoras/${ocupante.colaborador.id}`}>
                            {nombreDeColaboradora(ocupante.colaborador)}
                        </Link>
                    ) : (
                        <span>Contribución anónima</span>
                    )}
                </Typography>
            ))}
        </Box>
    )
}

// Tarjeta de un perfil que busca un proyecto.
// - perfil: con `ocupantes` (lo arma obtenerDetalleProyecto)
// - misHabilidades: códigos de las habilidades de la colaboradora (marca con ✓ las que tiene), o null
// - children: la acción de la tarjeta (en el detalle, el botón de postulación)
const PerfilCard = ({ perfil, misHabilidades = null, children }) => {
    const idTitulo = useId()

    // Pares [nombre, valor] para la lista de datos. El cierre solo si tiene fecha.
    const datos = [
        ['Compromiso', describirCompromiso(perfil.tipoCompromiso)],
        ['Modalidades', perfil.modalidadesColaboracion.map((valor) => etiquetaDe(MODALIDADES, valor)).join(', ')],
        ['Cupo', describirCupo(perfil.limiteColaboraciones, perfil.ocupantes.length)],
        perfil.abiertaHasta && ['Cierre de la búsqueda', formatearFecha(perfil.abiertaHasta)],
    ].filter(Boolean)

    return (
        <Card id={'perfil-' + perfil.id} className="perfil-destacado" tabIndex={-1} component="article" variant="outlined" aria-labelledby={idTitulo}>
            <CardContent>
                <Typography id={idTitulo} variant="h6" component="h2" gutterBottom>
                    {perfil.descripcion}
                </Typography>

                {/* Lista de datos: cada <dt> es el nombre y cada <dd> su valor */}
                <Box
                    component="dl"
                    sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.5, m: 0 }}
                >
                    {datos.map(([nombre, valor]) => (
                        <div key={nombre}>
                            <Typography component="dt" variant="body2" color="text.secondary">{nombre}</Typography>
                            <Typography component="dd" sx={{ m: 0 }}>{valor}</Typography>
                        </div>
                    ))}
                </Box>

                <div className="profile-sections">
                    <section>
                        <Subtitulo>Habilidades requeridas</Subtitulo>
                        <SkillChips habilidades={perfil.habilidadesRequeridas} etiqueta="Habilidades requeridas" marcadas={misHabilidades} />
                    </section>
                    <section>
                        <Subtitulo>Habilidades opcionales</Subtitulo>
                        {perfil.habilidadesOpcionales.length > 0 ? (
                            <SkillChips habilidades={perfil.habilidadesOpcionales} etiqueta="Habilidades opcionales" marcadas={misHabilidades} />
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                <span aria-hidden="true">—</span>
                                <span className="sr-only">Sin habilidades opcionales.</span>
                            </Typography>
                        )}
                    </section>
                    <section>
                        <Subtitulo>Quiénes colaboran</Subtitulo>
                        <Ocupantes ocupantes={perfil.ocupantes} />
                    </section>
                </div>
            </CardContent>
            <CardActions sx={{ px: 2, pb: 2 }}>{children}</CardActions>
        </Card>
    )
}

export default PerfilCard
