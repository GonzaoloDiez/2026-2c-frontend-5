import { Box, Button, Stack, Typography } from '@mui/material'
import { Link } from 'react-router-dom'
import { useSesion } from '../../context/SesionContext.jsx'

const HomeHero = () => {
    // Los botones llevan al registro: con la sesión abierta no tienen sentido
    const { estaLogueado } = useSesion()

    return (
        <Box component="header">
            <Typography variant="overline" component="p" color="primary" sx={{ fontWeight: 700 }}>
                Código abierto · UTN FRBA
            </Typography>
            <Typography
                variant="h3"
                component="h1"
                gutterBottom
                sx={{ fontWeight: 700, fontSize: { xs: '2rem', md: '3rem' } }}
            >
                Conectamos a colectivos que necesitan software con personas que saben hacerlo.
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3, fontSize: '1.1rem' }}>
                Fundaciones, ONGs, asambleas y organizaciones barriales publican proyectos que no pueden pagar.
                Personas del desarrollo aportan trabajo y asesoramiento.
            </Typography>

            {/* En móvil los botones van uno abajo del otro; desde "sm" quedan en fila */}
            {!estaLogueado && (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <Button variant="contained" size="large" component={Link} to="/sign-up?tipo=colaboradora">
                        Busco colaborar
                    </Button>
                    <Button variant="outlined" size="large" component={Link} to="/sign-up?tipo=colectivo">
                        Somos un colectivo
                    </Button>
                </Stack>
            )}
        </Box>
    )
}

export default HomeHero
