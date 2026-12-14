import { useMediaQuery, Paper, Step, StepContent, StepLabel, Stepper, Typography } from '@mui/material'

// Los tres pasos del funcionamiento de la plataforma
const PASOS = [
    {
        titulo: 'El colectivo publica un proyecto',
        texto: 'Define los perfiles, habilidades y modalidad que necesita.',
    },
    {
        titulo: 'Una colaboradora se postula',
        texto: 'Elige un perfil compatible con sus habilidades y se postula de forma pública o anónima.',
    },
    {
        titulo: 'El colectivo acepta y se comparte el contacto',
        texto: 'Al aceptar la postulación, el colectivo puede ver los datos de contacto de la colaboradora para coordinar el trabajo.',
    },
]

const HowItWorks = () => {
    const compacto = useMediaQuery('(max-width: 899px)')
    const pasos = (
        <Stepper orientation="vertical">
            {PASOS.map((paso) => (
                <Step key={paso.titulo} active>
                    <StepLabel>
                        <Typography sx={{ fontWeight: 600 }}>{paso.titulo}</Typography>
                    </StepLabel>
                    <StepContent>
                        <Typography variant="body2" color="text.secondary">
                            {paso.texto}
                        </Typography>
                    </StepContent>
                </Step>
            ))}
        </Stepper>
    )
    if (compacto) return (
        <Paper component="details" className="home-steps" variant="outlined">
            <summary>Cómo funciona</summary>
            {pasos}
        </Paper>
    )
    return (
        <Paper component="section" variant="outlined" aria-labelledby="como-funciona" sx={{ p: { xs: 2, md: 4 } }}>
            <Typography id="como-funciona" variant="overline" component="h2" color="primary" sx={{ fontWeight: 700 }}>
                Cómo funciona
            </Typography>
            {pasos}
        </Paper>
    )
}

export default HowItWorks
