import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
    AppBar, Avatar, Badge, Box, Button, Container, Divider, Drawer, IconButton, List, ListItemButton, ListItemText, SvgIcon, Toolbar, Tooltip,
} from '@mui/material'
import { useSesion } from '../../context/SesionContext.jsx'
import { contarNoLeidos } from '../../services/mensajesService'
import { contarNotificacionesNoLeidas } from '../../services/notificacionesService'

const BUZONES = [
    { ruta: 'mensajes', nombre: 'Mensajes', icono: 'M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z' },
    { ruta: 'notificaciones', nombre: 'Notificaciones', icono: 'M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6v-5a6 6 0 0 0-4.5-5.8V4a1.5 1.5 0 0 0-3 0v1.2A6 6 0 0 0 6 11v5l-2 2v1h16v-1z' },
]

const TIPO_DE_CUENTA = { COLECTIVO: 'Colectivo', COLABORADOR: 'Colaboradora', ADMIN: 'Administración' }

// Links de la barra: los públicos y los de cada rol
function linksPara(rol) {
    const publicos = [
        { a: '/', texto: 'Inicio', exacto: true },
        { a: '/proyectos', texto: 'Proyectos' },
        { a: '/colectivos', texto: 'Colectivos' },
    ]
    const porRol = {
        COLABORADOR: [
            { a: '/mis-colaboraciones', texto: 'Mis colaboraciones' },
        ],
        COLECTIVO: [
            { a: '/panel', texto: 'Mi panel' },
        ],
    }
    return [...publicos, ...(porRol[rol] ?? [])]
}

// Cuántos mensajes (solo colaboradoras) y notificaciones sin leer hay. Lo cuenta el back;
// se vuelve a pedir al cambiar de página.
function useNoLeidos(usuario, versionBandejas) {
    const { pathname } = useLocation()
    const [cantidades, setCantidades] = useState({ mensajes: 0, notificaciones: 0 })
    useEffect(() => {
        if (!usuario || usuario.rol === 'ADMIN') return setCantidades({ mensajes: 0, notificaciones: 0 })
        let vigente = true
        Promise.all([
            usuario.rol === 'COLABORADOR' ? contarNoLeidos(usuario.colaboradorId).catch(() => 0) : 0,
            contarNotificacionesNoLeidas(usuario).catch(() => 0),
        ]).then(([mensajes, notificaciones]) => vigente && setCantidades({ mensajes, notificaciones }))
        return () => { vigente = false }
    }, [usuario, pathname, versionBandejas])
    return cantidades
}

// Barra superior. En pantallas chicas (menos de 1200 px), los links van en un menú lateral (Drawer).
const Header = ({ versionBandejas }) => {
    const { usuario, estaLogueado, cerrarSesion } = useSesion()
    const navegar = useNavigate()
    const [menuAbierto, setMenuAbierto] = useState(false)
    const noLeidos = useNoLeidos(usuario, versionBandejas)
    const links = linksPara(usuario?.rol)

    // Primero salir de la página privada y después cerrar la sesión (si no, la ruta privada
    // mandaría al login).
    const salir = () => {
        setMenuAbierto(false)
        navegar('/')
        cerrarSesion()
    }

    const inicial = usuario?.email?.charAt(0).toUpperCase() ?? '?'
    const estiloLink = { color: 'text.primary', '&.active': { color: 'primary.main', fontWeight: 700 } }

    return (
        <AppBar aria-label="Código a Voluntad" position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Container maxWidth="lg">
                <Toolbar disableGutters sx={{ gap: { xs: 0.5, sm: 1.5 } }}>
                    <IconButton aria-label="Abrir menú" aria-expanded={menuAbierto} aria-controls={menuAbierto ? 'menu-movil' : undefined}
                        onClick={() => setMenuAbierto(true)} sx={{ display: { lg: 'none' }, width: 44, height: 44, flexShrink: 0 }}>
                        <SvgIcon><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z" /></SvgIcon>
                    </IconButton>
                    <Box component={Link} to="/" aria-label="Código a Voluntad, inicio" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.primary', textDecoration: 'none', fontWeight: 800, lineHeight: 1.2, minWidth: 0, mr: 'auto' }}>
                        <Box component="span" aria-hidden="true" sx={{ display: { xs: 'none', sm: 'inline' }, bgcolor: 'primary.main', color: 'primary.contrastText', borderRadius: 1, px: 0.75, fontSize: 14 }}>&lt;/&gt;</Box>
                        Código a Voluntad
                    </Box>

                    {/* NavLink marca el link de la página actual (clase "active" y aria-current="page") */}
                    <Box component="nav" aria-label="Navegación principal" sx={{ display: { xs: 'none', lg: 'flex' }, gap: 0.5 }}>
                        {links.map((link) => (
                            <Button key={link.a} component={NavLink} to={link.a} end={link.exacto} sx={estiloLink}>
                                {link.texto}
                            </Button>
                        ))}
                    </Box>

                    {['COLECTIVO', 'COLABORADOR'].includes(usuario?.rol) && (
                        <Box component="nav" aria-label="Bandejas" sx={{ display: 'flex', flexShrink: 0 }}>
                            {BUZONES.map(({ ruta, nombre, icono }) => {
                                const cantidad = noLeidos[ruta]
                                const etiqueta = cantidad ? `${nombre} (${cantidad} sin leer)` : nombre
                                return (
                                    <Tooltip key={ruta} title={etiqueta} describeChild>
                                        <IconButton component={NavLink} to={'/' + ruta}
                                            sx={{ ...estiloLink, width: 44, height: 44 }}>
                                            <span className="sr-only">{nombre}</span>
                                            {/* El ícono es un <a> y Layout.css les pone overflow-wrap: anywhere a los
                                                links: sin esto, un número de dos cifras ("10") se parte en dos líneas */}
                                            <Badge badgeContent={cantidad || null} color="error"
                                                sx={{ '& .MuiBadge-badge': { overflowWrap: 'normal', whiteSpace: 'nowrap' } }}>
                                                <SvgIcon><path d={icono} /></SvgIcon>
                                            </Badge>
                                            {cantidad > 0 && <span className="sr-only"> sin leer</span>}
                                        </IconButton>
                                    </Tooltip>
                                )
                            })}
                        </Box>
                    )}
                    <Box sx={{ display: { xs: 'none', lg: 'flex' }, gap: 1, alignItems: 'center' }}>
                        {estaLogueado ? (
                            <>
                                <IconButton
                                    component={Link}
                                    to="/mi-cuenta"
                                    id="account-avatar"
                                    aria-label={`Mi cuenta: ${usuario.email} (${TIPO_DE_CUENTA[usuario.rol] ?? usuario.rol})`}
                                >
                                    <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 16 }} aria-hidden="true">{inicial}</Avatar>
                                </IconButton>
                                <Button id="logout-button" variant="outlined" size="small" onClick={salir}>Salir</Button>
                            </>
                        ) : (
                            <>
                                <Button component={Link} to="/login" variant="outlined" id="login-link">Ingresar</Button>
                                <Button component={Link} to="/sign-up" variant="contained" id="signup-link">Crear cuenta</Button>
                            </>
                        )}
                    </Box>
                </Toolbar>
            </Container>

            <Drawer anchor="left" slotProps={{ paper: { 'aria-label': 'Menú principal' } }} open={menuAbierto} onClose={() => setMenuAbierto(false)}>
                <Box id="menu-movil" component="nav" aria-label="Navegación principal" sx={{ width: 280, maxWidth: '85vw' }}>
                    <Button autoFocus onClick={() => setMenuAbierto(false)} sx={{ m: 1 }}>Cerrar menú</Button>
                    <List component="div">
                        {links.map((link) => (
                            <ListItemButton key={link.a} component={NavLink} to={link.a} end={link.exacto} onClick={() => setMenuAbierto(false)} sx={estiloLink}>
                                <ListItemText primary={link.texto} />
                            </ListItemButton>
                        ))}
                    </List>
                    <Divider />
                    <List component="div">
                        {estaLogueado ? (
                            <>
                                <ListItemButton component={Link} to="/mi-cuenta" onClick={() => setMenuAbierto(false)}>
                                    <ListItemText primary="Mi cuenta" secondary={usuario.email} sx={{ overflowWrap: 'anywhere' }} />
                                </ListItemButton>
                                <ListItemButton onClick={salir}><ListItemText primary="Salir" /></ListItemButton>
                            </>
                        ) : (
                            <>
                                <ListItemButton component={Link} to="/login" onClick={() => setMenuAbierto(false)}><ListItemText primary="Ingresar" /></ListItemButton>
                                <ListItemButton component={Link} to="/sign-up" onClick={() => setMenuAbierto(false)}><ListItemText primary="Crear cuenta" /></ListItemButton>
                            </>
                        )}
                    </List>
                </Box>
            </Drawer>
        </AppBar>
    )
}

export default Header
