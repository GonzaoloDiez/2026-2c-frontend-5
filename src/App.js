import './App.css';
import { Routes, Route } from 'react-router-dom'
import Layout from './features/layout/Layout.jsx'
import Home from './features/home/Home.jsx'
import Explorar from './features/explorar/Explorar.jsx'
import ProyectoDetalle from './features/proyecto/ProyectoDetalle.jsx'
import ColectivosLista from './features/colectivos/ColectivosLista.jsx'
import ColectivoDetalle from './features/colectivos/ColectivoDetalle.jsx'
import ColaboradoraPublica from './features/colaboradora/ColaboradoraPublica.jsx'
import MisColaboraciones from './features/colaboraciones/MisColaboraciones.jsx'
import Mensajes from './features/mensajes/Mensajes.jsx'
import Notificaciones from './features/notificaciones/Notificaciones.jsx'
import Panel from './features/panel/Panel.jsx'
import ProyectoForm from './features/proyectoForm/ProyectoForm.jsx'
import GestionProyecto from './features/gestion/GestionProyecto.jsx'
import Catalogo from './features/catalogo/Catalogo.jsx'
import Login from './features/auth/Login.jsx'
import Registro from './features/auth/Registro.jsx'
import MiCuenta from './features/cuenta/MiCuenta.jsx'
import { RutaInvitado, RutaPrivada } from './components/rutas/Rutas.jsx'

import { createTheme, ThemeProvider } from '@mui/material';

const focoVisible = { outline: '3px solid #87501e', outlineOffset: 2 }

const theme = createTheme({
  palette: {
    primary: {
      main: '#087b6d'
    }
  },
  shape: { borderRadius: 14 },
  components: {
    MuiButtonBase: { styleOverrides: { root: { '&.Mui-focusVisible': focoVisible } } },
    MuiTab: { styleOverrides: { root: { '&.Mui-focusVisible': { ...focoVisible, outlineOffset: -4 } } } },
    MuiCheckbox: { styleOverrides: { root: { '&:has(input:focus-visible)': { ...focoVisible, outlineOffset: -3 } } } },
    MuiRadio: { styleOverrides: { root: { '&:has(input:focus-visible)': { ...focoVisible, outlineOffset: -3 } } } },
    MuiSwitch: { styleOverrides: { root: { '&:has(input:focus-visible)': { ...focoVisible, borderRadius: 24 } } } },
    MuiButton: { styleOverrides: { root: { borderRadius: 24, textTransform: 'none', fontWeight: 650 } } },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 20 } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 12, backgroundColor: '#fff' } } },
    MuiCard: { styleOverrides: { root: { borderColor: '#cfddd6', boxShadow: '0 4px 16px rgba(19, 62, 47, .05)' } } },
  },
  typography: {
    fontFamily: "Inter, Arial, sans-serif"
  }
})

function App() {
  return (
    <>
      <ThemeProvider theme={theme}>
        <Routes>
          <Route path="/" element={<Layout/>}>
            <Route index element={<Home />} />
            <Route path="/proyectos" element={<Explorar />} />
            <Route path="/proyectos/:id" element={<ProyectoDetalle />} />
            <Route path="/colectivos" element={<ColectivosLista />} />
            <Route path="/colectivos/:id" element={<ColectivoDetalle />} />
            <Route path="/colaboradoras/:id" element={<ColaboradoraPublica />} />
            <Route element={<RutaInvitado />}>
              <Route path="/login" element={<Login />} />
              <Route path="/sign-up" element={<Registro />} />
            </Route>
            <Route element={<RutaPrivada />}>
              <Route path="/mi-cuenta" element={<MiCuenta />} />
            </Route>
            <Route element={<RutaPrivada roles={['COLABORADOR']} />}>
              <Route path="/mis-colaboraciones" element={<MisColaboraciones />} />
            </Route>
            <Route element={<RutaPrivada roles={['COLABORADOR', 'COLECTIVO']} />}>
              <Route path="/mensajes" element={<Mensajes />} />
              <Route path="/notificaciones" element={<Notificaciones />} />
            </Route>
            <Route element={<RutaPrivada roles={['COLECTIVO']} />}>
              <Route path="/panel" element={<Panel />} />
              <Route path="/panel/proyectos/nuevo" element={<ProyectoForm />} />
              <Route path="/panel/proyectos/:id" element={<GestionProyecto />} />
              <Route path="/panel/proyectos/:id/editar" element={<ProyectoForm />} />
            </Route>
            {/* Público para leer; editarlo pide la clave de mantenimiento (no hay rol de administración) */}
            <Route path="/catalogo" element={<Catalogo />} />
          </Route>
        </Routes>
      </ThemeProvider>
    </>
  );
}

export default App;
