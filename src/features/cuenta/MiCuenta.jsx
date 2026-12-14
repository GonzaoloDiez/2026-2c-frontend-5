import { useCallback, useEffect, useRef, useState } from 'react'
import { Link as RouterLink, useOutletContext } from 'react-router-dom'
import { Alert, Box, Button, CircularProgress, Container, Paper, Stack, Typography } from '@mui/material'
import BajaDeCuenta from './BajaDeCuenta.jsx'
import LoadingMessage from '../../components/feedback/LoadingMessage.jsx'
import PasoPerfilColaboradora from '../auth/PasoPerfilColaboradora.jsx'
import PasoDatosColectivo from '../auth/PasoDatosColectivo.jsx'
import ContactoColaboradora from './ContactoColaboradora.jsx'
import { validarContacto, validarDatosColectivo, validarPerfilColaboradora } from '../auth/validaciones.js'
import { aFormularioColaboradora, aFormularioColectivo, cambiosColaboradora, cambiosColectivo } from './perfil.js'
import { guardarColaboradora, guardarColectivo, obtenerMiCuenta } from '../../services/perfilService.js'
import { useEnfocarPrimerError } from '../../hooks/useEnfocarPrimerError.js'
import { useSesion } from '../../context/SesionContext.jsx'
import { erroresDelBack, mensajeGeneral } from '../auth/erroresDelBack.js'

const CAMPOS_IDENTIFICACION = ['nombreFantasia', 'urlPerfilGit', 'nombre', 'apellido']

// Para ubicar al lado de cada campo los errores de validación que devuelve el PATCH.
const CAMPOS_COLABORADORA = [
    ...CAMPOS_IDENTIFICACION, 'pronombres', 'presentacion', 'habilidadesCodigo', 'contactoMail', 'contactoTelefono'
]
const CAMPOS_COLECTIVO = ['nombre', 'tipo', 'descripcion', 'ubicacionTipo', 'ubicacionTexto']
const ALIAS_DEL_BACK = {
    'contacto.mail': 'contactoMail',
    'contacto.numeroTelefono': 'contactoTelefono',
    contacto: 'contactoMail',
    'ubicacion.texto': 'ubicacionTexto',
    'ubicacion.tipo': 'ubicacionTipo',
    ubicacion: 'ubicacionTipo'
}

// "Mi cuenta": datos de la cuenta (solo lectura) y edición del perfil de la colaboradora
// o de los datos del colectivo, según el rol. Guarda con PATCH solo lo que cambió.
const MiCuenta = () => {
    const { usuario } = useSesion()
    const contexto = useOutletContext()
    const [carga, setCarga] = useState({ estado: 'cargando', error: null })
    const [cuenta, setCuenta] = useState(null)
    const [original, setOriginal] = useState(null)
    const [datos, setDatos] = useState(null)
    const [errores, setErrores] = useState({})
    const [errorGeneral, setErrorGeneral] = useState('')
    const [aviso, setAviso] = useState('')
    const [enviando, setEnviando] = useState(false)

    const titulo = useRef(null)
    const formulario = useRef(null)
    const pedirFoco = useEnfocarPrimerError(formulario, errores)

    const esColectivo = cuenta?.usuario.rol === 'COLECTIVO'
    const esAdmin = cuenta?.usuario.rol === 'ADMIN'

    useEffect(() => {
        document.title = 'Mi cuenta · Código a Voluntad'
        titulo.current?.focus()
    }, [])

    const cargar = useCallback(() => {
        setCarga({ estado: 'cargando', error: null })
        obtenerMiCuenta(usuario)
            .then((cargada) => {
                const formularioInicial = {
                    COLECTIVO: () => aFormularioColectivo(cargada.colectivo),
                    COLABORADOR: () => aFormularioColaboradora(cargada.colaboradora, cargada.contacto)
                }[cargada.usuario.rol]?.() ?? null
                setCuenta(cargada)
                setOriginal(formularioInicial)
                setDatos(formularioInicial)
                setCarga({ estado: 'listo', error: null })
            })
            .catch((error) =>
                setCarga({ estado: 'error', error: `No pudimos cargar tu cuenta. ${error.message ?? ''}`.trim() })
            )
    }, [usuario])

    useEffect(cargar, [cargar])

    // Cada cambio borra el error de ese campo (los de identificación, también el del grupo)
    // y el aviso de "guardado", que ya no describe lo que hay en pantalla.
    const cambiarCampo = (campo, valor) => {
        setDatos((anteriores) => ({ ...anteriores, [campo]: valor }))
        setErrores(({ [campo]: _corregido, ...resto }) => {
            if (CAMPOS_IDENTIFICACION.includes(campo)) delete resto.identificacion
            return resto
        })
        setAviso('')
    }

    const descartar = () => {
        setDatos(original)
        setErrores({})
        setErrorGeneral('')
        setAviso('Descartamos los cambios.')
    }

    const guardar = async (evento) => {
        evento.preventDefault()
        if (enviando) return
        setErrorGeneral('')
        setAviso('')

        const cambios = esColectivo ? cambiosColectivo(original, datos) : cambiosColaboradora(original, datos)
        const encontrados = esColectivo ? validarDatosColectivo(datos) : validarPerfilColaboradora(datos)
        if (!esColectivo && Object.hasOwn(cambios, 'contacto')) Object.assign(encontrados, validarContacto(datos))
        if (Object.keys(encontrados).length > 0) {
            pedirFoco()
            setErrores(encontrados)
            return
        }

        if (Object.keys(cambios).length === 0) {
            setAviso('No hay cambios para guardar.')
            return
        }

        setEnviando(true)
        try {
            // Lo guardado pasa a ser el nuevo punto de partida, con los valores que devolvió el
            // back (por ejemplo, la ciudad escrita como la tiene la API de geoinformación).
            // El contacto no viene en la respuesta: se conserva el del formulario.
            const guardado = esColectivo
                ? aFormularioColectivo(await guardarColectivo(cuenta.usuario.colectivoId, cambios))
                : {
                      ...aFormularioColaboradora(await guardarColaboradora(cuenta.usuario.colaboradorId, cambios)),
                      contactoMail: datos.contactoMail,
                      contactoTelefono: datos.contactoTelefono
                  }
            setOriginal(guardado)
            setDatos(guardado)
            setAviso('Guardamos tus cambios.')
            if (cambios.habilidadesCodigo) contexto?.actualizarBandejas()
        } catch (error) {
            const { errores: delBack, sinCampo } = erroresDelBack(error, {
                alias: ALIAS_DEL_BACK,
                campos: esColectivo ? CAMPOS_COLECTIVO : CAMPOS_COLABORADORA
            })
            if (error.status === 409 && esColectivo) delBack.nombre = error.message
            if (Object.keys(delBack).length > 0) {
                pedirFoco()
                setErrores(delBack)
            }
            setErrorGeneral(error.status === 409 ? '' : mensajeGeneral(error, sinCampo))
        } finally {
            setEnviando(false)
        }
    }

    // Alert ya trae role="alert".
    const alertaError = errorGeneral && <Alert severity="error">{errorGeneral}</Alert>

    const acciones = (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            {/* aria-disabled y no disabled: un botón deshabilitado pierde el foco. */}
            <Button
                type="submit"
                variant="contained"
                size="large"
                aria-disabled={enviando}
                startIcon={enviando ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : null}
            >
                {enviando ? 'Guardando…' : 'Guardar cambios'}
            </Button>
            <Button variant="outlined" size="large" onClick={descartar} disabled={enviando}>
                Descartar cambios
            </Button>
        </Stack>
    )

    const subtitulo = !cuenta || esAdmin
        ? 'Tus datos y tu perfil.'
        : esColectivo
            ? `Los datos de ${original.nombre}: así lo ven las colaboradoras.`
            : 'Tu perfil de colaboradora: así te ven los colectivos.'

    // Estilo de los datos de solo lectura (email y tipo de cuenta)
    const estiloDato = { m: 0, fontWeight: 600, overflowWrap: 'anywhere' }

    return (
        <Container className="account-page" component="section" maxWidth="md" aria-labelledby="cuenta-titulo" sx={{ py: { xs: 4, md: 8 } }}>
            <Box component="header" sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                    <Typography
                        id="cuenta-titulo"
                        ref={titulo}
                        tabIndex={-1}
                        variant="h3"
                        component="h1"
                        sx={{ fontWeight: 700, fontSize: { xs: '2rem', md: '2.5rem' } }}
                    >
                        Mi cuenta
                    </Typography>
                    {cuenta?.usuario.rol === 'COLABORADOR' && (
                        <Button variant="outlined" component={RouterLink} to={`/colaboradoras/${cuenta.usuario.colaboradorId}`} sx={{ ml: 'auto' }}>
                            Ver mi perfil
                        </Button>
                    )}
                </Box>
                <Typography color="text.secondary">{subtitulo}</Typography>
            </Box>

            {carga.estado === 'cargando' && <LoadingMessage>Cargando tu cuenta…</LoadingMessage>}

            {carga.estado === 'error' && (
                <Alert
                    severity="error"
                    action={<Button color="inherit" size="small" onClick={cargar}>Reintentar</Button>}
                >
                    {carga.error}
                </Alert>
            )}

            {carga.estado === 'listo' && (
                <Stack spacing={3}>
                    <Paper component="section" variant="outlined" aria-labelledby="cuenta-datos" sx={{ p: { xs: 2, md: 4 } }}>
                        <Typography id="cuenta-datos" variant="overline" component="h2" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                            Tu cuenta
                        </Typography>
                        {/* Lista de datos: cada <dt> es el nombre y cada <dd> su valor */}
                        <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, m: 0, mb: 2 }}>
                            <div>
                                <Typography component="dt" variant="body2" color="text.secondary">Email</Typography>
                                <Typography component="dd" sx={estiloDato}>{cuenta.usuario.email}</Typography>
                            </div>
                            <div>
                                <Typography component="dt" variant="body2" color="text.secondary">Tipo de cuenta</Typography>
                                <Typography component="dd" sx={estiloDato}>
                                    {{ COLECTIVO: 'Colectivo', COLABORADOR: 'Colaboradora', ADMIN: 'Administración' }[cuenta.usuario.rol]}
                                </Typography>
                            </div>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                            Por ahora el email y la contraseña no se pueden cambiar.
                        </Typography>
                    </Paper>

                    {esAdmin && (
                        <Typography color="text.secondary">
                            Las cuentas de administración no tienen un perfil para editar.
                        </Typography>
                    )}

                    {!esAdmin && (
                        <form ref={formulario} onSubmit={guardar} noValidate aria-busy={enviando}>
                            {/* Siempre presente (aunque vacío) para que el lector de pantalla anuncie cada aviso.
                                role="none" en el Alert: el anuncio lo hace este contenedor, no el Alert. */}
                            <Box role="status" sx={{ mb: aviso ? 2 : 0 }}>
                                {aviso && <Alert severity="info" role="none">{aviso}</Alert>}
                            </Box>

                            {esColectivo ? (
                                <PasoDatosColectivo
                                    datos={datos}
                                    errores={errores}
                                    onCambio={cambiarCampo}
                                    aviso={alertaError}
                                    ubicacionOpcional={!original.ubicacionTipo}
                                >
                                    {acciones}
                                </PasoDatosColectivo>
                            ) : (
                                <PasoPerfilColaboradora
                                    datos={datos}
                                    errores={errores}
                                    onCambio={cambiarCampo}
                                    aviso={alertaError}
                                >
                                    <ContactoColaboradora
                                        datos={datos}
                                        errores={errores}
                                        onCambio={cambiarCampo}
                                        contactoDisponible={cuenta.contactoDisponible !== false}
                                    />
                                    {acciones}
                                </PasoPerfilColaboradora>
                            )}
                        </form>
                    )}
                    {(esColectivo || cuenta.usuario.rol === 'COLABORADOR') && (
                        <BajaDeCuenta usuario={cuenta.usuario} disabled={enviando} />
                    )}
                </Stack>
            )}
        </Container>
    )
}

export default MiCuenta
