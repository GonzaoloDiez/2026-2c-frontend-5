import { Navigate, Outlet, useLocation, useOutletContext } from 'react-router-dom'
import { Container, Typography } from '@mui/material'
import { useSesion } from '../../context/SesionContext.jsx'
import LoadingMessage from '../feedback/LoadingMessage.jsx'

const Verificando = () => (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
        <LoadingMessage>Verificando tu sesión…</LoadingMessage>
    </Container>
)

// Con sesión, pero con un rol que no puede entrar a esta sección
const SinAcceso = () => (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
            No tenés acceso a esta sección
        </Typography>
        <Typography color="text.secondary">Esta sección es para otro tipo de cuenta.</Typography>
    </Container>
)

// Sin sesión → al login (que vuelve acá después de ingresar).
// `roles`: si se indica, solo esos roles entran (COLABORADOR, COLECTIVO, ADMIN).
export const RutaPrivada = ({ roles }) => {
    const contexto = useOutletContext()
    const { estaLogueado, verificando, usuario } = useSesion()
    const ubicacion = useLocation()

    if (!estaLogueado) {
        return <Navigate to="/login" replace state={{ desde: ubicacion.pathname + ubicacion.search }} />
    }
    if (verificando) return <Verificando />
    if (roles && !roles.includes(usuario?.rol)) return <SinAcceso />
    return <Outlet context={contexto} />
}

export const RutaInvitado = () => {
    const { estaLogueado } = useSesion()
    const ubicacion = useLocation()
    return estaLogueado ? <Navigate to={ubicacion.state?.desde ?? '/mi-cuenta'} replace /> : <Outlet />
}
