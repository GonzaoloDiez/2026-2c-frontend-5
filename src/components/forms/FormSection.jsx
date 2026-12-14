import { useId } from 'react'
import { Paper, Stack, Typography } from '@mui/material'

// Tarjeta que agrupa los campos de un formulario bajo un título (cumple el papel de un fieldset).
// role="group" + aria-labelledby: el lector de pantalla anuncia, por ejemplo, "Tu cuenta, grupo".
const FormSection = ({ titulo, children }) => {
    const idTitulo = useId()

    return (
        <Paper variant="outlined" role="group" aria-labelledby={idTitulo} sx={{ p: { xs: 2, md: 4 } }}>
            <Typography id={idTitulo} variant="overline" component="p" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                {titulo}
            </Typography>
            <Stack spacing={2.5}>{children}</Stack>
        </Paper>
    )
}

export default FormSection
