import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert, Box, Button, CircularProgress, Container, Stack, Tab, Tabs, Typography } from '@mui/material'
import PasoCuenta from './PasoCuenta.jsx'
import PasoPerfilColaboradora from './PasoPerfilColaboradora.jsx'
import PasoDatosColectivo from './PasoDatosColectivo.jsx'
import { validarCuenta, validarDatosColectivo, validarPerfilColaboradora } from './validaciones.js'
import {
    TIPOS_CUENTA,
    CUENTA_INICIAL,
    PERFIL_INICIAL,
    COLECTIVO_INICIAL,
    armarRegistroColaboradora,
    armarRegistroColectivo
} from './registro.js'
import { useSesion } from '../../context/SesionContext.jsx'
import { erroresDelBack, mensajeGeneral } from './erroresDelBack.js'
import { useEnfocarPrimerError } from '../../hooks/useEnfocarPrimerError.js'

const CAMPOS_IDENTIFICACION = ['nombreFantasia', 'urlPerfilGit', 'nombre', 'apellido']

// Campos de cada paso, para ubicar los errores que devuelve el back.
const CAMPOS_PASO_1 = ['email', 'password']
const CAMPOS_COLABORADORA = [...CAMPOS_IDENTIFICACION, 'pronombres', 'presentacion', 'habilidadesCodigo']
const CAMPOS_COLECTIVO = ['nombre', 'tipo', 'descripcion', 'ubicacionTipo', 'ubicacionTexto']
const ALIAS_DEL_BACK = { 'ubicacion.texto': 'ubicacionTexto', 'ubicacion.tipo': 'ubicacionTipo', ubicacion: 'ubicacionTipo' }

const PESTANAS = [
    { tipo: TIPOS_CUENTA.COLABORADORA, etiqueta: 'Soy colaboradora' },
    { tipo: TIPOS_CUENTA.COLECTIVO, etiqueta: 'Somos un colectivo' }
]

// Pestañas con el patrón ARIA de tabs: Tabs de MUI ya lo implementa
// (flechas, Inicio y Fin cambian de pestaña, y solo la seleccionada está en el orden de tabulación).
// selectionFollowsFocus: al moverse con las flechas, la pestaña también queda seleccionada.
const PestanasTipoCuenta = ({ seleccionada, onSeleccionar, idPanel }) => {
    return (
        <Tabs
            value={seleccionada}
            onChange={(_evento, tipo) => onSeleccionar(tipo)}
            aria-label="Tipo de cuenta"
            selectionFollowsFocus
            variant="fullWidth"
            sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
            {PESTANAS.map(({ tipo, etiqueta }) => (
                <Tab key={tipo} value={tipo} label={etiqueta} id={`pestana-${tipo}`} aria-controls={idPanel} />
            ))}
        </Tabs>
    )
}

const Registro = () => {
    const { registrarColaboradora, registrarColectivo } = useSesion()
    const navegar = useNavigate()
    // Los botones del Inicio mandan ?tipo=colaboradora o ?tipo=colectivo para abrir esa pestaña.
    // Sin parámetro (por ejemplo, desde "Crear cuenta" del navbar) arranca en colaboradora.
    const [parametros] = useSearchParams()
    const tipoInicial = parametros.get('tipo') === TIPOS_CUENTA.COLECTIVO
        ? TIPOS_CUENTA.COLECTIVO
        : TIPOS_CUENTA.COLABORADORA
    const [tipo, setTipo] = useState(tipoInicial)
    const [paso, setPaso] = useState(1)
    const [cuenta, setCuenta] = useState(CUENTA_INICIAL)
    const [perfil, setPerfil] = useState(PERFIL_INICIAL)
    const [colectivo, setColectivo] = useState(COLECTIVO_INICIAL)
    const [errores, setErrores] = useState({})
    const [errorGeneral, setErrorGeneral] = useState('')
    const [enviando, setEnviando] = useState(false)

    const titulo = useRef(null)
    const tituloPaso = useRef(null)
    const formulario = useRef(null)
    const cambioDePaso = useRef(false)
    // Después de validar, el foco va al primer campo con error.
    const pedirFoco = useEnfocarPrimerError(formulario, errores)

    const esColaboradora = tipo === TIPOS_CUENTA.COLABORADORA

    useEffect(() => {
        document.title = 'Crear una cuenta · Código a Voluntad'
        titulo.current?.focus()
    }, [])

    // Al pasar de paso, el foco va al indicador "Paso N de 2" para anunciar el cambio.
    useEffect(() => {
        if (!cambioDePaso.current) return
        cambioDePaso.current = false
        tituloPaso.current?.focus()
    }, [paso])

    const limpiarMensajes = () => {
        setErrores({})
        setErrorGeneral('')
    }

    const seleccionarTipo = (nuevo) => {
        if (nuevo === tipo) return
        setTipo(nuevo)
        limpiarMensajes()
    }

    // Cada cambio borra el error de ese campo. Los cuatro campos de identificación
    // además borran el error del grupo ("completá al menos una forma de identificarte").
    const cambiarCampo = (setter) => (campo, valor) => {
        setter((anteriores) => ({ ...anteriores, [campo]: valor }))
        setErrores(({ [campo]: _corregido, ...resto }) => {
            if (CAMPOS_IDENTIFICACION.includes(campo)) delete resto.identificacion
            return resto
        })
    }

    const mostrarErrores = (encontrados) => {
        pedirFoco()
        setErrores(encontrados)
    }

    const irAPaso = (nuevo) => {
        cambioDePaso.current = true
        limpiarMensajes()
        setPaso(nuevo)
    }

    const continuar = () => {
        const encontrados = validarCuenta(cuenta)
        if (Object.keys(encontrados).length > 0) return mostrarErrores(encontrados)
        irAPaso(2)
    }

    const crearCuenta = async () => {
        const encontrados = esColaboradora ? validarPerfilColaboradora(perfil) : validarDatosColectivo(colectivo)
        if (Object.keys(encontrados).length > 0) return mostrarErrores(encontrados)

        setEnviando(true)
        try {
            if (esColaboradora) {
                await registrarColaboradora(armarRegistroColaboradora(cuenta, perfil))
            } else {
                await registrarColectivo(armarRegistroColectivo(cuenta, colectivo))
            }
            // El back devuelve el token al registrar: la sesión ya quedó abierta, así que no hace
            // falta pasar por el login. Se va directo a "Mi cuenta".
            navegar('/mi-cuenta', { replace: true })
        } catch (error) {
            mostrarErrorDelBack(error)
        } finally {
            setEnviando(false)
        }
    }

    // Errores del back: los de validación van al lado de su campo. Si alguno es del paso 1
    // (ej.: el email ya tiene cuenta, 409), se vuelve a ese paso para poder corregirlo.
    const mostrarErrorDelBack = (error) => {
        const camposPaso2 = esColaboradora ? CAMPOS_COLABORADORA : CAMPOS_COLECTIVO
        const { errores: delBack, sinCampo } = erroresDelBack(error, {
            alias: ALIAS_DEL_BACK,
            campos: [...CAMPOS_PASO_1, ...camposPaso2]
        })
        if (error.status === 409 && /email/i.test(error.message)) delBack.email = error.message
        if (error.status === 409 && /colectivo/i.test(error.message)) delBack.nombre = error.message

        const delPaso1 = Object.fromEntries(Object.entries(delBack).filter(([campo]) => CAMPOS_PASO_1.includes(campo)))
        if (Object.keys(delPaso1).length > 0) {
            setPaso(1)
            mostrarErrores(delPaso1)
            return
        }

        const tieneCampos = Object.keys(delBack).length > 0
        if (tieneCampos) mostrarErrores(delBack)
        // Si el error ya quedó al lado de su campo (409), no se repite arriba.
        setErrorGeneral(error.status === 409 && tieneCampos ? '' : mensajeGeneral(error, sinCampo))
    }

    const enviar = (evento) => {
        evento.preventDefault()
        if (enviando) return
        setErrorGeneral('')
        if (paso === 1) continuar()
        else crearCuenta()
    }

    const idPanel = 'panel-registro'

    // Error del servidor: va arriba de la tarjeta del paso, como en el login.
    // Alert ya trae role="alert".
    const aviso = errorGeneral && <Alert severity="error">{errorGeneral}</Alert>

    // Botones: van al pie de la tarjeta del paso.
    const acciones = (
        <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
            {paso === 1 ? (
                <>
                    <Button type="submit" variant="contained">Continuar</Button>
                    <Button component={Link} to="/login" variant="outlined">Ya tengo cuenta</Button>
                </>
            ) : (
                <>
                    {/* aria-disabled y no disabled: un botón deshabilitado pierde el foco. */}
                    <Button
                        type="submit"
                        variant="contained"
                        aria-disabled={enviando}
                        startIcon={enviando ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : null}
                    >
                        {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
                    </Button>
                    <Button variant="outlined" onClick={() => irAPaso(1)} disabled={enviando}>
                        Volver
                    </Button>
                </>
            )}
        </Stack>
    )

    return (
        <Container className="account-page register-page" component="section" maxWidth="md" aria-labelledby="registro-titulo">
            <Box component="header">
                <Typography
                    id="registro-titulo"
                    ref={titulo}
                    tabIndex={-1}
                    variant="h3"
                    component="h1"
                    sx={{ fontWeight: 700, fontSize: { xs: '1.6rem', md: '2rem' } }}
                >
                    Crear una cuenta
                </Typography>
            </Box>

            <PestanasTipoCuenta seleccionada={tipo} onSeleccionar={seleccionarTipo} idPanel={idPanel} />

            <Box id={idPanel} role="tabpanel" aria-labelledby={`pestana-${tipo}`}>
                <Typography
                    ref={tituloPaso}
                    tabIndex={-1}
                    variant="overline"
                    component="h2"
                    color="primary"
                    sx={{ fontWeight: 700, mb: 1 }}
                >
                    Paso {paso} de 2
                </Typography>

                <form ref={formulario} onSubmit={enviar} noValidate aria-busy={enviando}>
                    {paso === 1 && (
                        <PasoCuenta tipo={tipo} datos={cuenta} errores={errores} onCambio={cambiarCampo(setCuenta)} aviso={aviso}>
                            {acciones}
                        </PasoCuenta>
                    )}
                    {paso === 2 && esColaboradora && (
                        <PasoPerfilColaboradora compacto datos={perfil} errores={errores} onCambio={cambiarCampo(setPerfil)} aviso={aviso}>
                            {acciones}
                        </PasoPerfilColaboradora>
                    )}
                    {paso === 2 && !esColaboradora && (
                        <PasoDatosColectivo datos={colectivo} errores={errores} onCambio={cambiarCampo(setColectivo)} aviso={aviso}>
                            {acciones}
                        </PasoDatosColectivo>
                    )}

                    <p className="sr-only" role="status">{enviando ? 'Creando cuenta…' : ''}</p>
                </form>
            </Box>
        </Container>
    )
}

export default Registro
