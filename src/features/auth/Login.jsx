import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert, Box, Button, CircularProgress, Container, Stack, Typography } from '@mui/material'
import CampoTexto from '../../components/forms/CampoTexto.jsx'
import FormSection from '../../components/forms/FormSection.jsx'
import { validarLogin } from './validaciones.js'
import { erroresDelBack, mensajeGeneral } from './erroresDelBack.js'
import { useSesion } from '../../context/SesionContext.jsx'

const Login = () => {
    const { iniciarSesion, motivoCierre } = useSesion()
    const navegar = useNavigate()
    // Si llegó desde una página privada (RutaPrivada), al ingresar vuelve a esa página.
    const desde = useLocation().state?.desde
    const vieneDePaginaPrivada = Boolean(desde)
    const [datos, setDatos] = useState({ email: '', password: '' })
    const [errores, setErrores] = useState({})
    const [errorGeneral, setErrorGeneral] = useState('')
    const [enviando, setEnviando] = useState(false)

    const titulo = useRef(null)
    const emailRef = useRef(null)
    const passwordRef = useRef(null)
    const campos = { email: emailRef, password: passwordRef }

    // Al llegar a la página, el foco va al título: el lector de pantalla anuncia dónde está
    // (mismo patrón que el resto de las vistas: h1 con tabIndex -1).
    useEffect(() => {
        document.title = 'Ingresar · Código a Voluntad'
        titulo.current?.focus()
    }, [])

    const cambiar = (evento) => {
        const { name, value } = evento.target
        setDatos((anteriores) => ({ ...anteriores, [name]: value }))
        // Al corregir un campo, su error desaparece.
        if (errores[name]) {
            setErrores(({ [name]: _corregido, ...resto }) => resto)
        }
    }

    const enviar = async (evento) => {
        evento.preventDefault()
        if (enviando) return

        setErrorGeneral('')
        const encontrados = validarLogin(datos)
        setErrores(encontrados)

        const primerError = Object.keys(encontrados)[0]
        if (primerError) {
            campos[primerError].current?.focus()
            return
        }

        setEnviando(true)
        try {
            await iniciarSesion({ email: datos.email.trim(), password: datos.password })
            // Sesión abierta: a la página que se había pedido, o a "Mi cuenta".
            navegar(desde ?? '/mi-cuenta', { replace: true })
        } catch (error) {
            const { errores: delBack, sinCampo } = erroresDelBack(error, { campos: ['email', 'password'] })
            setErrores(delBack)
            setErrorGeneral(mensajeGeneral(error, sinCampo))
        } finally {
            setEnviando(false)
        }
    }

    return (
        <Container className="account-page" component="section" maxWidth="sm" aria-labelledby="login-titulo" sx={{ py: { xs: 4, md: 8 } }}>
            <Box component="header" sx={{ mb: 3 }}>
                <Typography
                    id="login-titulo"
                    ref={titulo}
                    tabIndex={-1}
                    variant="h3"
                    component="h1"
                    gutterBottom
                    sx={{ fontWeight: 700, fontSize: { xs: '2rem', md: '2.5rem' } }}
                >
                    Ingresar
                </Typography>
                <Typography color="text.secondary">Entrá con tu email y tu contraseña.</Typography>
            </Box>

            {/* noValidate: los mensajes de error son los nuestros, no los del navegador. */}
            <form onSubmit={enviar} noValidate aria-busy={enviando}>
                <FormSection titulo="Tu cuenta">
                    {/* Por qué está acá: la sesión venció, o quiso entrar a una página privada. */}
                    {(motivoCierre || vieneDePaginaPrivada) && !errorGeneral && (
                        <Alert severity="info" role="status">
                            {motivoCierre ?? 'Ingresá para ver esa página.'}
                        </Alert>
                    )}

                    {/* Alert ya trae role="alert": el lector de pantalla lo lee apenas aparece */}
                    {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}

                    <CampoTexto
                        etiqueta="Email"
                        nombre="email"
                        tipo="email"
                        valor={datos.email}
                        onChange={cambiar}
                        error={errores.email}
                        requerido
                        autoComplete="email"
                        inputMode="email"
                        inputRef={emailRef}
                    />
                    <CampoTexto
                        etiqueta="Contraseña"
                        nombre="password"
                        tipo="password"
                        valor={datos.password}
                        onChange={cambiar}
                        error={errores.password}
                        requerido
                        autoComplete="current-password"
                        inputRef={passwordRef}
                    />

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                        {/* aria-disabled y no disabled: un botón deshabilitado pierde el foco. */}
                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            aria-disabled={enviando}
                            startIcon={enviando ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : null}
                        >
                            {enviando ? 'Ingresando…' : 'Ingresar'}
                        </Button>
                        <Button component={Link} to="/sign-up" variant="outlined" size="large">
                            Crear una cuenta
                        </Button>
                    </Stack>
                </FormSection>

                <p className="sr-only" role="status">{enviando ? 'Ingresando…' : ''}</p>
            </form>
        </Container>
    )
}

export default Login
