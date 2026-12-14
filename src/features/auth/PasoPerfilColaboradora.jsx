import { useCallback, useEffect, useId, useState } from 'react'
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormHelperText, FormLabel, Stack } from '@mui/material'
import LoadingMessage from '../../components/feedback/LoadingMessage.jsx'
import CampoTexto from '../../components/forms/CampoTexto.jsx'
import FormSection from '../../components/forms/FormSection.jsx'
import GrupoOpciones from '../../components/forms/GrupoOpciones.jsx'
import { obtenerHabilidades } from '../../services/habilidadService.js'
import { PRONOMBRES } from './registro.js'

// Dos columnas en escritorio, una en el celular
const columnas = { display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }

const useHabilidades = () => {
    const [estado, setEstado] = useState({ cargando: true, error: null, habilidades: [] })

    const cargar = useCallback(() => {
        setEstado({ cargando: true, error: null, habilidades: [] })
        obtenerHabilidades()
            .then((habilidades) => setEstado({ cargando: false, error: null, habilidades }))
            .catch(() =>
                setEstado({ cargando: false, error: 'No pudimos cargar las habilidades.', habilidades: [] })
            )
    }, [])

    useEffect(cargar, [cargar])

    return { ...estado, reintentar: cargar }
}

const PasoPerfilColaboradora = ({ datos, errores, onCambio, aviso, compacto = false, children }) => {
    const cambiar = (evento) => onCambio(evento.target.name, evento.target.value)
    const { cargando, error, habilidades, reintentar } = useHabilidades()
    const [opcionalesAbiertos, setOpcionalesAbiertos] = useState(false)
    const errorOpcional = errores.presentacion || errores.pronombres

    useEffect(() => {
        if (compacto && errorOpcional) setOpcionalesAbiertos(true)
    }, [compacto, errorOpcional])

    const idIdentificacion = useId()
    const idAyudaIdentificacion = `${idIdentificacion}-ayuda`
    const idErrorIdentificacion = `${idIdentificacion}-error`
    const idOpcionales = useId()

    const datosOpcionales = (
        <>
            <GrupoOpciones
                leyenda="Pronombres (opcional)"
                nombre="pronombres"
                opciones={PRONOMBRES}
                seleccionadas={datos.pronombres}
                onChange={(pronombres) => onCambio('pronombres', pronombres)}
                enFila
            />
            <CampoTexto
                como="textarea"
                etiqueta="Presentación (opcional)"
                nombre="presentacion"
                valor={datos.presentacion}
                onChange={cambiar}
                error={errores.presentacion}
                ayuda="Contá en pocas líneas qué hacés o qué te interesa. Hasta 500 caracteres."
                rows={3}
                maxLength={500}
            />
        </>
    )

    return (
        <FormSection titulo="Tu perfil">
            {aviso}

            {/* Sigue siendo un fieldset con aria-invalid: si falta identificarse,
                el foco automático va a su primer campo. */}
            <FormControl
                component="fieldset"
                variant="standard"
                fullWidth
                required
                error={Boolean(errores.identificacion)}
                aria-describedby={[idAyudaIdentificacion, errores.identificacion && idErrorIdentificacion]
                    .filter(Boolean)
                    .join(' ')}
                aria-invalid={errores.identificacion ? true : undefined}
            >
                <FormLabel component="legend">¿Cómo te identificás?</FormLabel>
                <FormHelperText id={idAyudaIdentificacion} error={false} sx={{ mb: compacto ? 1 : 2 }}>
                    Completá tu nombre de fantasía, tu perfil de Git o tu nombre y apellido.
                </FormHelperText>
                <Box sx={compacto ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: 1.5 } : columnas}>
                    <CampoTexto
                        etiqueta="Nombre de fantasía"
                        nombre="nombreFantasia"
                        valor={datos.nombreFantasia}
                        onChange={cambiar}
                        error={errores.nombreFantasia}
                        autoComplete="nickname"
                        maxLength={50}
                    />
                    <CampoTexto
                        etiqueta={compacto ? 'Perfil de Git' : 'Perfil de GitHub o GitLab'}
                        nombre="urlPerfilGit"
                        tipo="url"
                        valor={datos.urlPerfilGit}
                        onChange={cambiar}
                        error={errores.urlPerfilGit}
                        placeholder="https://github.com/tu-usuario"
                        inputMode="url"
                    />
                    <CampoTexto
                        etiqueta="Nombre"
                        nombre="nombre"
                        valor={datos.nombre}
                        onChange={cambiar}
                        error={errores.nombre}
                        autoComplete="given-name"
                        maxLength={50}
                    />
                    <CampoTexto
                        etiqueta="Apellido"
                        nombre="apellido"
                        valor={datos.apellido}
                        onChange={cambiar}
                        error={errores.apellido}
                        autoComplete="family-name"
                        maxLength={50}
                    />
                </Box>
                {errores.identificacion && (
                    <FormHelperText id={idErrorIdentificacion}>{errores.identificacion}</FormHelperText>
                )}
            </FormControl>

            {compacto ? (
                <>
                    <Button size="small" onClick={() => setOpcionalesAbiertos(true)} sx={{ alignSelf: 'flex-start' }}>
                        Pronombres y presentación {errorOpcional && '· Revisar'}
                    </Button>
                    <Dialog open={opcionalesAbiertos} onClose={() => setOpcionalesAbiertos(false)} aria-labelledby={idOpcionales} fullWidth>
                        <DialogTitle id={idOpcionales}>Pronombres y presentación</DialogTitle>
                        <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>{datosOpcionales}</Stack></DialogContent>
                        <DialogActions><Button onClick={() => setOpcionalesAbiertos(false)}>Listo</Button></DialogActions>
                    </Dialog>
                </>
            ) : datosOpcionales}

            {cargando && <LoadingMessage>Cargando habilidades…</LoadingMessage>}
            {error && (
                <Alert
                    severity="error"
                    action={<Button color="inherit" size="small" onClick={reintentar}>Reintentar</Button>}
                >
                    {error}
                </Alert>
            )}
            {!cargando && !error && (
                <GrupoOpciones
                    leyenda="Tus habilidades"
                    nombre="habilidadesCodigo"
                    opciones={habilidades.map((h) => ({ valor: h.codigo, etiqueta: h.titulo, descripcion: h.descripcion }))}
                    seleccionadas={datos.habilidadesCodigo}
                    onChange={(codigos) => onCambio('habilidadesCodigo', codigos)}
                    error={errores.habilidadesCodigo}
                    ayuda="Elegí al menos una. Con ellas te sugerimos proyectos."
                    requerido
                />
            )}
            {children}
        </FormSection>
    )
}

export default PasoPerfilColaboradora
