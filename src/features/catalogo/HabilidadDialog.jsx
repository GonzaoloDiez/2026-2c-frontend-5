import { useState } from 'react'
import { Alert, Stack, Typography } from '@mui/material'
import DialogoFormulario from '../../components/forms/DialogoFormulario.jsx'
import CampoTexto from '../../components/forms/CampoTexto.jsx'
import { codigoDeHabilidad } from '../../utils/slug'

// Alta o edición de una habilidad. El código lo genera el back a partir del título
// y no cambia nunca: en la edición se muestra el que ya tiene.
const HabilidadDialog = ({ habilidad, onGuardar, onCerrar }) => {
    const [titulo, setTitulo] = useState(habilidad?.titulo ?? '')
    const [descripcion, setDescripcion] = useState(habilidad?.descripcion ?? '')
    const [errores, setErrores] = useState({})
    const [errorGeneral, setErrorGeneral] = useState('')
    const [enviando, setEnviando] = useState(false)
    const codigo = habilidad ? habilidad.codigo : codigoDeHabilidad(titulo)

    const guardar = async (evento) => {
        evento.preventDefault()
        if (enviando) return
        const encontrados = {}
        if (!titulo.trim()) encontrados.titulo = 'Escribí el título.'
        else if (!codigoDeHabilidad(titulo)) encontrados.titulo = 'El título tiene que tener al menos una letra o un número.'
        if (!descripcion.trim()) encontrados.descripcion = 'Escribí una descripción.'
        setErrores(encontrados)
        if (Object.keys(encontrados).length > 0) return
        setEnviando(true)
        setErrorGeneral('')
        try {
            await onGuardar({ titulo: titulo.trim(), descripcion: descripcion.trim() })
        } catch (problema) {
            setErrorGeneral(problema.message)
            setEnviando(false)
        }
    }

    return (
        <DialogoFormulario idTitulo="habilidad-titulo" titulo={habilidad ? 'Editar habilidad' : 'Nueva habilidad'}
            onCerrar={onCerrar} onSubmit={guardar} enviando={enviando} fullWidth>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
                {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}
                <CampoTexto etiqueta="Título" nombre="titulo" valor={titulo} onChange={(evento) => setTitulo(evento.target.value)} error={errores.titulo} requerido maxLength={100} />
                <Typography variant="body2" color="text.secondary">
                    Código: <strong>{codigo || '—'}</strong>{habilidad ? ' (no se puede cambiar)' : ' (se genera solo a partir del título)'}
                </Typography>
                <CampoTexto como="textarea" etiqueta="Descripción" nombre="descripcion" valor={descripcion} onChange={(evento) => setDescripcion(evento.target.value)} error={errores.descripcion} requerido maxLength={500} />
            </Stack>
        </DialogoFormulario>
    )
}

export default HabilidadDialog
