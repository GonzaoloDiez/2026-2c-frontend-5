import { Box, Container, Grid } from '@mui/material'
import HomeHero from './HomeHero.jsx'
import HowItWorks from './HowItWorks.jsx'
import OpenSearches from './OpenSearches.jsx'

// Página de inicio: presentación, cómo funciona y primeras búsquedas abiertas
const Home = () => {
    return (
        <>
            <Box className="home-intro">
                <Container maxWidth="lg">
                    {/* En escritorio: texto a la izquierda y pasos a la derecha. En móvil: uno abajo del otro */}
                    <Grid container spacing={{ xs: 4, md: 8 }} sx={{ alignItems: 'center' }}>
                        <Grid size={{ xs: 12, md: 7 }}>
                            <HomeHero />
                        </Grid>
                        <Grid size={{ xs: 12, md: 5 }}>
                            <HowItWorks />
                        </Grid>
                    </Grid>
                </Container>
            </Box>
            <OpenSearches />
        </>
    )
}

export default Home
