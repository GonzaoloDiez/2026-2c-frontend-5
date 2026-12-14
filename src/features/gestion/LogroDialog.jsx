import { useState } from 'react'
import { Alert, Stack } from '@mui/material'
import DialogoFormulario from '../../components/forms/DialogoFormulario.jsx'
import CampoTexto from '../../components/forms/CampoTexto.jsx'
import { LOGRO_VACIO, logroAFormulario, logroAlBack, validarLogro } from './gestion'

// Alta o edición de un logro. `logro`: el que se edita, o null para uno nuevo.
// onGuardar(datosParaElBack): hace el pedido; si falla, el error se muestra acá.
const LogroDialog = ({ logro, onGuardar, onCerrar }) => {
    const [datos, setDatos] = useState(logro ? logroAFormulario(logro) : LOGRO_VACIO)
    const [errores, setErrores] = useState({})
    const [errorGeneral, setErrorGeneral] = useState('')
    const [enviando, setEnviando] = useState(false)

    const cambiar = (campo) => (evento) => {
        setDatos((anteriores) => ({ ...anteriores, [campo]: evento.target.value }))
        setErrores(({ [campo]: _corregido, ...resto }) => resto)
    }

    const guardar = async (evento) => {
        evento.preventDefault()
        if (enviando) return
        const encontrados = validarLogro(datos)
        setErrores(encontrados)
        if (Object.keys(encontrados).length > 0) return
        setEnviando(true)
        setErrorGeneral('')
        try {
            await onGuardar(logroAlBack(datos))
        } catch (problema) {
            setErrorGeneral(problema.message)
            setEnviando(false)
        }
    }

    return (
        <DialogoFormulario idTitulo="logro-titulo" titulo={logro ? 'Editar logro' : 'Nuevo logro'}
            onCerrar={onCerrar} onSubmit={guardar} enviando={enviando} fullWidth>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
                {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}
                <CampoTexto etiqueta="Título" nombre="titulo" valor={datos.titulo} onChange={cambiar('titulo')} error={errores.titulo} requerido />
                <CampoTexto como="textarea" etiqueta="Descripción (opcional)" nombre="descripcion" valor={datos.descripcion} onChange={cambiar('descripcion')} />
                <CampoTexto etiqueta="Porcentaje de avance" nombre="porcentaje" tipo="number" inputMode="numeric" valor={datos.porcentaje} onChange={cambiar('porcentaje')} error={errores.porcentaje} ayuda="Entre 0 y 100." requerido />
                <CampoTexto etiqueta="Enlace al sistema (opcional)" nombre="urlSistema" tipo="url" valor={datos.urlSistema} onChange={cambiar('urlSistema')} error={errores.urlSistema} />
                <CampoTexto etiqueta="Enlace al código fuente (opcional)" nombre="urlCodigoFuente" tipo="url" valor={datos.urlCodigoFuente} onChange={cambiar('urlCodigoFuente')} error={errores.urlCodigoFuente} />
            </Stack>
        </DialogoFormulario>
    )
}

export default LogroDialog
