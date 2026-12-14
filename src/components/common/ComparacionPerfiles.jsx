import { Box, Paper, Stack, Typography } from '@mui/material'
import SkillChips from './SkillChips.jsx'
import { nombreDeColaboradora } from '../../utils/colaboradoras'
import { describirCompromiso } from '../../utils/proyectos'

const seccion = { p: { xs: 1.25, sm: 1.5 }, minWidth: 0 }
const titulo = { color: 'primary.main', fontWeight: 700, lineHeight: 1.3 }

export default function ComparacionPerfiles({ colaboradora, proyecto, perfil, anonima = false, habilidadesCoincidentes }) {
    const habilidades = anonima
        ? habilidadesCoincidentes?.map((habilidad) => habilidad.codigo)
        : colaboradora?.habilidades.map((habilidad) => habilidad.codigo)
    const compromiso = describirCompromiso(perfil?.tipoCompromiso)
    const contexto = [proyecto?.titulo, compromiso].filter(Boolean).join(' · ')
    const hayCoincidencias = [...(perfil?.habilidadesRequeridas ?? []), ...(perfil?.habilidadesOpcionales ?? [])]
        .some((habilidad) => habilidades?.includes(habilidad.codigo))

    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 1 }}>
            <Paper component="section" variant="outlined" sx={seccion}>
                <Stack spacing={0.75} useFlexGap>
                    <Typography component="h3" variant="subtitle1" sx={titulo}>Perfil de la colaboradora</Typography>
                    {anonima ? (
                        <>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>Postulación anónima</Typography>
                            {habilidadesCoincidentes?.length > 0
                                ? <SkillChips habilidades={habilidadesCoincidentes} etiqueta="Habilidades en común" />
                                : <Typography variant="body2" color="text.secondary">
                                    {habilidadesCoincidentes ? 'Sin habilidades en común.' : 'La identidad de la colaboradora está reservada.'}
                                </Typography>}
                        </>
                    ) : colaboradora ? (
                        <>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{nombreDeColaboradora(colaboradora)}</Typography>
                            {colaboradora.presentacion && <Typography variant="body2">{colaboradora.presentacion}</Typography>}
                            {habilidades.length > 0 ? <SkillChips habilidades={colaboradora.habilidades} etiqueta="Habilidades de la colaboradora" />
                                : <Typography variant="body2" color="text.secondary">Sin habilidades cargadas.</Typography>}
                        </>
                    ) : <Typography variant="body2">Este perfil ya no está disponible.</Typography>}
                </Stack>
            </Paper>
            <Paper component="section" variant="outlined" sx={seccion}>
                <Stack spacing={0.75} useFlexGap>
                    <Typography component="h3" variant="subtitle1" sx={titulo}>Perfil del proyecto</Typography>
                    {perfil && <Typography variant="body2" sx={{ fontWeight: 600 }}>{perfil.descripcion}</Typography>}
                    {contexto && <Typography variant="body2" color="text.secondary">{contexto}</Typography>}
                    {perfil ? (
                        <>
                            <Stack spacing={0.5}>
                                <Typography component="h4" variant="subtitle2">Habilidades requeridas</Typography>
                                <SkillChips habilidades={perfil.habilidadesRequeridas} etiqueta="Habilidades requeridas" marcadas={habilidades} textoMarcada="coincide" />
                            </Stack>
                            <Stack spacing={0.5}>
                                <Typography component="h4" variant="subtitle2">Habilidades opcionales</Typography>
                                {perfil.habilidadesOpcionales.length > 0
                                    ? <SkillChips habilidades={perfil.habilidadesOpcionales} etiqueta="Habilidades opcionales" marcadas={habilidades} textoMarcada="coincide" />
                                    : <Typography variant="body2" color="text.secondary">
                                        <span aria-hidden="true">—</span>
                                        <span className="sr-only">Sin habilidades opcionales.</span>
                                    </Typography>}
                            </Stack>
                            {hayCoincidencias && <Typography variant="caption" color="text.secondary">✓ Habilidad en común</Typography>}
                        </>
                    ) : <Typography variant="body2">El perfil asociado ya no está disponible.</Typography>}
                </Stack>
            </Paper>
        </Box>
    )
}
