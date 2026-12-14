import { TextField } from '@mui/material'

// Campo de formulario hecho con TextField de MUI.
// Mantiene las mismas props de siempre, así los formularios que lo usan no cambian.
//   como: 'input' (por defecto), 'textarea' o 'select' (con <option> como children)
//   ayuda: texto debajo del campo. Si hay error, se muestra el error en su lugar.
const CampoTexto = ({
    etiqueta,
    nombre,
    valor,
    onChange,
    tipo = 'text',
    como = 'input',
    error,
    ayuda,
    requerido = false,
    inputRef,
    inputMode,
    maxLength,
    children,
    ...resto
}) => {
    const esSelect = como === 'select'

    return (
        <TextField
            label={etiqueta}
            name={nombre}
            value={valor}
            onChange={onChange}
            type={como === 'input' ? tipo : undefined}
            multiline={como === 'textarea'}
            select={esSelect}
            required={requerido}
            error={Boolean(error)}
            helperText={error || ayuda}
            inputRef={inputRef}
            fullWidth
            slotProps={{
                // Sin error, el campo no lleva aria-invalid (MUI pondría "false").
                // Así el foco automático encuentra solo los campos con [aria-invalid="true"].
                htmlInput: { 'aria-invalid': error ? true : undefined, inputMode, maxLength },
                // Select nativo: se usa mejor con teclado, en el celular y con lectores de pantalla.
                select: esSelect ? { native: true } : undefined,
                // En los select la etiqueta va siempre arriba (si no, se pisa con la opción vacía).
                inputLabel: esSelect ? { shrink: true } : undefined,
            }}
            {...resto}
        >
            {children}
        </TextField>
    )
}

export default CampoTexto
