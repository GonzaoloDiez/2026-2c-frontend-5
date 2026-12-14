import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Box, Container, Snackbar, Tab, Tabs } from '@mui/material'
import PageHeader from '../../components/layout/PageHeader.jsx'
import MisProyectos from './MisProyectos.jsx'
import DatosOrganizacion from './DatosOrganizacion.jsx'
import { useSesion } from '../../context/SesionContext.jsx'

// Panel del colectivo (/panel): "Mis proyectos" y "Datos de la organización"
const Panel = () => {
    const { usuario } = useSesion()
    const [pestana, setPestana] = useState('proyectos')
    // Al volver del formulario de proyecto llega un aviso ("Listo, publicaste el proyecto.")
    const [aviso, setAviso] = useState(useLocation().state?.aviso ?? '')

    return (
        <Container className="directory-page" maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
            <PageHeader titulo="Mi panel" bajada="Tus proyectos y los datos de tu organización." />
            <Tabs value={pestana} onChange={(_evento, valor) => setPestana(valor)} variant="scrollable" allowScrollButtonsMobile aria-label="Secciones del panel" sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                <Tab value="proyectos" label="Mis proyectos" id="pestana-proyectos" aria-controls="panel-proyectos" />
                <Tab value="organizacion" label="Datos de la organización" id="pestana-organizacion" aria-controls="panel-organizacion" />
            </Tabs>
            <Box role="tabpanel" id="panel-proyectos" aria-labelledby="pestana-proyectos" hidden={pestana !== 'proyectos'}>
                <MisProyectos colectivoId={usuario.colectivoId} />
            </Box>
            <Box role="tabpanel" id="panel-organizacion" aria-labelledby="pestana-organizacion" hidden={pestana !== 'organizacion'}>
                {pestana === 'organizacion' && <DatosOrganizacion colectivoId={usuario.colectivoId} />}
            </Box>
            <Snackbar open={Boolean(aviso)} autoHideDuration={6000} onClose={() => setAviso('')} message={aviso} />
        </Container>
    )
}

export default Panel
