import { useEffect, useRef, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import { Alert, Button, CircularProgress, Container, Stack } from '@mui/material'
import PageHeader from '../../components/layout/PageHeader.jsx'
import LoadingMessage from '../../components/feedback/LoadingMessage.jsx'
import CampoTexto from '../../components/forms/CampoTexto.jsx'
import FormSection from '../../components/forms/FormSection.jsx'
import PerfilFields from './PerfilFields.jsx'
import { PERFIL_VACIO, PROYECTO_VACIO, aFormulario, aPerfilDelBack, validarProyecto } from './proyectoForm'
import { useSesion } from '../../context/SesionContext.jsx'
import { useEnfocarPrimerError } from '../../hooks/useEnfocarPrimerError.js'
import { obtenerHabilidades } from '../../services/habilidadService.js'
import { actualizarProyecto, crearProyecto, obtenerMiProyecto } from '../../services/panelService'

// Formulario de proyecto: alta (/panel/proyectos/nuevo) y edición (/panel/proyectos/:id/editar)
const ProyectoForm = () => {
    const { id } = useParams()
    const esEdicion = Boolean(id)
    const { usuario } = useSesion()
    const navegar = useNavigate()
    const [carga, setCarga] = useState({ estado: 'cargando', error: '' })
    const [habilidades, setHabilidades] = useState([])
    const [datos, setDatos] = useState(PROYECTO_VACIO)
    const [idsOriginales, setIdsOriginales] = useState([])
    const [errores, setErrores] = useState({})
    const [errorGeneral, setErrorGeneral] = useState('')
    const [enviando, setEnviando] = useState(false)
    const formulario = useRef(null)
    const pedirFoco = useEnfocarPrimerError(formulario, errores)

    // Carga el catálogo de habilidades y, si es edición, el proyecto
    useEffect(() => {
        Promise.all([obtenerHabilidades(), esEdicion ? obtenerMiProyecto(usuario.colectivoId, id) : null])
            .then(([catalogo, proyecto]) => {
                setHabilidades(catalogo.map((habilidad) => ({ valor: habilidad.codigo, etiqueta: habilidad.titulo })))
                if (proyecto?.estado === 'FINALIZADO') {
                    return setCarga({ estado: 'error', error: 'El proyecto está finalizado: ya no se puede editar.' })
                }
                if (proyecto) {
                    setDatos(aFormulario(proyecto))
                    setIdsOriginales(proyecto.perfiles.map((perfil) => perfil.id))
                }
                setCarga({ estado: 'listo', error: '' })
            })
            .catch((error) => setCarga({ estado: 'error', error: `No pudimos cargar el formulario. ${error.message}` }))
    }, [esEdicion, id, usuario.colectivoId])

    // Cada cambio borra el error de ese campo
    const sacarError = (campo) => setErrores(({ [campo]: _corregido, ...resto }) => resto)
    const cambiar = (campo) => (evento) => {
        setDatos((anteriores) => ({ ...anteriores, [campo]: evento.target.value }))
        sacarError(campo)
    }
    const cambiarPerfil = (indice) => (campo, valor) => {
        setDatos((anteriores) => ({
            ...anteriores,
            perfiles: anteriores.perfiles.map((perfil, i) => (i === indice ? { ...perfil, [campo]: valor } : perfil)),
        }))
        sacarError(`perfiles.${indice}.${campo}`)
    }
    const agregarPerfil = () => setDatos((anteriores) => ({ ...anteriores, perfiles: [...anteriores.perfiles, { ...PERFIL_VACIO }] }))
    // Al quitar un perfil cambian los índices: se limpian los errores (se vuelven a validar al guardar)
    const quitarPerfil = (indice) => () => {
        setDatos((anteriores) => ({ ...anteriores, perfiles: anteriores.perfiles.filter((_perfil, i) => i !== indice) }))
        setErrores({})
    }

    const guardar = async (evento) => {
        evento.preventDefault()
        if (enviando) return
        setErrorGeneral('')
        const encontrados = validarProyecto(datos)
        if (Object.keys(encontrados).length > 0) {
            pedirFoco()
            return setErrores(encontrados)
        }
        setEnviando(true)
        try {
            const basicos = { titulo: datos.titulo.trim(), descripcion: datos.descripcion.trim() }
            const perfiles = datos.perfiles.map(aPerfilDelBack)
            const { avisadas } = esEdicion
                ? await actualizarProyecto(usuario.colectivoId, id, basicos, perfiles, idsOriginales)
                : await crearProyecto(usuario.colectivoId, basicos, perfiles)
            // El back avisa a las colaboradoras con las habilidades de cada perfil nuevo
            const avisos = avisadas === 1 ? ' Avisamos a 1 colaboradora.' : avisadas > 1 ? ` Avisamos a ${avisadas} colaboradoras.` : ''
            const listo = esEdicion ? 'Listo, guardaste los cambios.' : 'Listo, publicaste el proyecto.'
            navegar('/panel', { state: { aviso: listo + avisos } })
        } catch (error) {
            setErrorGeneral(error.message)
            setEnviando(false)
        }
    }

    const titulo = esEdicion ? 'Editar proyecto' : 'Nuevo proyecto'

    return (
        <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
            <PageHeader titulo={titulo} bajada="Contá qué necesitan y qué perfiles buscan." />
            {carga.estado === 'cargando' && <LoadingMessage>Cargando el formulario…</LoadingMessage>}
            {carga.estado === 'error' && <Alert severity="error">{carga.error}</Alert>}
            {carga.estado === 'listo' && (
                <form ref={formulario} onSubmit={guardar} noValidate aria-busy={enviando}>
                    <Stack spacing={3}>
                        {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}
                        <FormSection titulo="El proyecto">
                            <CampoTexto etiqueta="Título" nombre="titulo" valor={datos.titulo} onChange={cambiar('titulo')} error={errores.titulo} requerido maxLength={120} />
                            <CampoTexto como="textarea" etiqueta="Descripción" nombre="descripcion" valor={datos.descripcion} onChange={cambiar('descripcion')} error={errores.descripcion} requerido minRows={3} />
                        </FormSection>

                        {errores.perfiles && <Alert severity="error">{errores.perfiles}</Alert>}
                        {datos.perfiles.map((perfil, indice) => (
                            <PerfilFields
                                key={perfil.id ?? `nuevo-${indice}`}
                                perfil={perfil}
                                indice={indice}
                                errores={errores}
                                onCambio={cambiarPerfil(indice)}
                                onQuitar={datos.perfiles.length > 1 ? quitarPerfil(indice) : null}
                                habilidades={habilidades}
                            />
                        ))}
                        <Button variant="outlined" onClick={agregarPerfil} sx={{ alignSelf: 'flex-start' }}>Agregar otro perfil</Button>

                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            <Button type="submit" variant="contained" size="large" aria-disabled={enviando} startIcon={enviando ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : null}>
                                {enviando ? 'Guardando…' : esEdicion ? 'Guardar cambios' : 'Publicar proyecto'}
                            </Button>
                            <Button component={RouterLink} to="/panel" variant="outlined" size="large">Cancelar</Button>
                        </Stack>
                    </Stack>
                </form>
            )}
        </Container>
    )
}

export default ProyectoForm
