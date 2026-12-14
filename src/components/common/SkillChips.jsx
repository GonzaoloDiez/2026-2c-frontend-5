import { Chip, Stack } from '@mui/material'

// Muestra una lista de habilidades como chips.
// - habilidades: array de objetos { codigo, titulo }
// - etiqueta: nombre de la lista para los lectores de pantalla
// - marcadas: códigos de las habilidades que tiene la persona (se marcan con ✓), o null
const SkillChips = ({ habilidades, etiqueta = 'Habilidades', marcadas = null, textoMarcada = 'la tenés' }) => {
    return (
        <Stack
            component="ul"
            aria-label={etiqueta}
            direction="row"
            useFlexGap
            spacing={0.75}
            sx={{ flexWrap: 'wrap', listStyle: 'none', p: 0, m: 0 }}
        >
            {habilidades.map((habilidad) => {
                const laTiene = Boolean(marcadas?.includes(habilidad.codigo))
                // El ✓ es solo visual: el lector de pantalla lee "(la tenés)"
                const texto = laTiene ? (
                    <>
                        <span aria-hidden="true">✓ </span>
                        {habilidad.titulo}
                        <span className="sr-only"> ({textoMarcada})</span>
                    </>
                ) : (
                    habilidad.titulo
                )
                return (
                    <Chip
                        key={habilidad.codigo}
                        component="li"
                        label={texto}
                        size="small"
                        variant={laTiene ? 'filled' : 'outlined'}
                        color={laTiene ? 'primary' : 'default'}
                    />
                )
            })}
        </Stack>
    )
}

export default SkillChips
