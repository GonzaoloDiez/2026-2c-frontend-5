import { useId } from 'react'
import {
    Checkbox,
    FormControl,
    FormControlLabel,
    FormGroup,
    FormHelperText,
    FormLabel,
    Typography,
} from '@mui/material'

// Grupo de casillas (checkbox) con leyenda, ayuda y error, hecho con MUI.
//   enFila: las opciones van una al lado de la otra (para listas cortas, como pronombres).
//   Si no, van en dos columnas en escritorio y en una en el celular.
const GrupoOpciones = ({
    leyenda,
    nombre,
    opciones,
    seleccionadas,
    onChange,
    error,
    ayuda,
    requerido = false,
    primeraRef,
    enFila = false
}) => {
    const id = useId()
    const idAyuda = ayuda ? `${id}-ayuda` : undefined
    const idError = error ? `${id}-error` : undefined
    const describedBy = [idAyuda, idError].filter(Boolean).join(' ') || undefined

    const alternar = (valor) => {
        onChange(
            seleccionadas.includes(valor)
                ? seleccionadas.filter((v) => v !== valor)
                : [...seleccionadas, valor]
        )
    }

    const columnas = { display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, columnGap: 2 }

    return (
        // component="fieldset": el grupo se anuncia con su leyenda.
        // aria-invalid en el fieldset: el foco automático va a su primera casilla.
        // variant="standard": la ayuda y el error quedan alineados con la leyenda.
        <FormControl
            component="fieldset"
            variant="standard"
            fullWidth
            required={requerido}
            error={Boolean(error)}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
        >
            <FormLabel component="legend">{leyenda}</FormLabel>
            {ayuda && <FormHelperText id={idAyuda} error={false}>{ayuda}</FormHelperText>}
            <FormGroup row={enFila} sx={enFila ? undefined : columnas}>
                {opciones.map((opcion, indice) => (
                    <FormControlLabel
                        key={opcion.valor}
                        sx={{ alignItems: 'flex-start', mt: 0.5 }}
                        control={
                            <Checkbox
                                name={nombre}
                                value={opcion.valor}
                                checked={seleccionadas.includes(opcion.valor)}
                                onChange={() => alternar(opcion.valor)}
                                slotProps={{ input: { ref: indice === 0 ? primeraRef : undefined } }}
                                sx={{ pt: 0.25 }}
                            />
                        }
                        label={
                            <>
                                {opcion.etiqueta}
                                {opcion.descripcion && (
                                    <Typography variant="caption" color="text.secondary" component="span" sx={{ display: 'block' }}>
                                        {opcion.descripcion}
                                    </Typography>
                                )}
                            </>
                        }
                    />
                ))}
            </FormGroup>
            {error && <FormHelperText id={idError}>{error}</FormHelperText>}
        </FormControl>
    )
}

export default GrupoOpciones
