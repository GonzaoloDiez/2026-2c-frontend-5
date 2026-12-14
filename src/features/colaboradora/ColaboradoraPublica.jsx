import { useSesion } from '../../context/SesionContext.jsx'
import { useCallback } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { Box, Button, Container, Link, Paper, Skeleton, Stack, Typography } from '@mui/material'
import PageHeader from '../../components/layout/PageHeader.jsx'
import PageState from '../../components/layout/PageState.jsx'
import SkillChips from '../../components/common/SkillChips.jsx'
import ContactInfo from '../../components/common/ContactInfo.jsx'
import HistorialPublico from './HistorialPublico.jsx'
import { useAsync } from '../../hooks/useAsync'
import { obtenerColaboradora } from '../../services/colaboradorasService'
import { nombreDeColaboradora } from '../../utils/colaboradoras'
import { PRONOMBRES } from '../../features/auth/registro.js'
import { etiquetaDe } from '../../utils/etiquetas'

// Perfil público de una colaboradora (/colaboradoras/:id)
const ColaboradoraPublica = () => {
    const { id } = useParams()
    const { usuario } = useSesion()
    const cargar = useCallback(() => obtenerColaboradora(id), [id])
    const { data: colaboradora, loading, error, reload } = useAsync(cargar)

    if (error?.status === 404) {
        return (
            <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
                <PageHeader titulo="No encontramos este perfil" bajada="Puede que el enlace esté mal o que la cuenta se haya dado de baja." />
                <Button component={RouterLink} to="/proyectos" variant="contained">Ver proyectos</Button>
            </Container>
        )
    }

    const pronombres = colaboradora?.pronombres.map((valor) => etiquetaDe(PRONOMBRES, valor)).join(', ')

    return (
        <Container maxWidth="lg" sx={{
            py: 'clamp(6px, 1.5dvh, 16px)',
            '& header, & header h1': { mb: 0 },
            '& .MuiPagination-root': { mt: 1 },
            '& .project-card-grid': { '--alto-tarjeta-proyecto': 'auto' },
            '@media (max-width: 599px)': { '& .project-card-grid': { rowGap: 0.75 } },
            '@media (max-height: 720px)': {
                py: 0.75,
                '& header h1': { fontSize: '1.85rem', lineHeight: 1.15 },
                '& header p, & header a, & .MuiCardContent-root h3': { lineHeight: 1.2 },
                '& .MuiPaper-root > .MuiStack-root > p': { lineHeight: 1.3 },
                '& .MuiCardContent-root': { gap: 0.25 },
                '& .MuiPagination-root': { mt: 0.5 },
            },
            '@media (max-width: 599px) and (max-height: 860px)': {
                px: 1.25, py: 0.25,
                '& .MuiStack-root > header ~ *': { mt: '5px' },
                '& .perfil-datos': { px: 1.25, py: 0.5 },
                '& .perfil-datos > .MuiStack-root > * + *': { mt: 0.75 },
                '& .project-card-grid': { rowGap: 0.5 },
                '& .summary-card .MuiCardContent-root': { py: 0.5, px: 1, gap: '1px' },
                '& .summary-card .MuiCardActions-root': { p: '0 2px' },
                '& .summary-card h3': { lineHeight: 1.1 },
            },
        }}>
            <PageState loading={loading} error={error} onRetry={reload} skeleton={<Skeleton variant="rounded" height={240} />}>
                {colaboradora && (
                    <Stack spacing={1.25}>
                        <PageHeader titulo={nombreDeColaboradora(colaboradora)} bajada={pronombres || null}>
                            {colaboradora.urlPerfilGit && (
                                <Link href={colaboradora.urlPerfilGit} target="_blank" rel="noopener noreferrer" sx={{ display: 'inline-block' }}>
                                    Perfil de Git<span className="sr-only"> (se abre en otra pestaña)</span>
                                </Link>
                            )}
                        </PageHeader>

                        <Paper className="perfil-datos" variant="outlined" sx={{ px: { xs: 2, md: 3 }, py: 1.25 }}>
                            <Stack spacing={1.75}>
                                {colaboradora.presentacion && <Typography>{colaboradora.presentacion}</Typography>}
                                <Box>
                                    <Typography variant="subtitle2" component="h2" gutterBottom>Habilidades</Typography>
                                    {colaboradora.habilidades.length > 0
                                        ? <SkillChips habilidades={colaboradora.habilidades} />
                                        : <Typography variant="body2" color="text.secondary">Todavía no cargó habilidades.</Typography>}
                                </Box>
                                <ContactInfo key={JSON.stringify([colaboradora.id, usuario?.id])} colaboradora={colaboradora} />
                            </Stack>
                        </Paper>

                        <HistorialPublico colaboradoraId={colaboradora.id} />
                    </Stack>
                )}
            </PageState>
        </Container>
    )
}

export default ColaboradoraPublica
