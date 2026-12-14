import { useEffect, useState } from 'react'
import { Box, Button, FormControlLabel, Paper, Stack, Switch } from '@mui/material'
import CampoTexto from '../../components/forms/CampoTexto.jsx'
import { COMPROMISOS, ESTADOS_PROYECTO, MODALIDADES, TIPOS_COLECTIVO } from '../../utils/etiquetas'

// Valores que entiende el back (GET /proyectos?busqueda=)
const OPCIONES_BUSQUEDA = [
    { valor: 'ABIERTA', etiqueta: 'Abierta' },
    { valor: 'CERRADA', etiqueta: 'Cerrada' },
]

// Lista desplegable de un filtro, con "Cualquiera" como primera opción (= sin filtrar)
const SelectFiltro = ({ etiqueta, nombre, valor, opciones, onChange }) => (
    <CampoTexto como="select" etiqueta={etiqueta} nombre={nombre} valor={valor} onChange={onChange} size="small">
        <option value="">Cualquiera</option>
        {opciones.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor}>{opcion.etiqueta}</option>
        ))}
    </CampoTexto>
)

// Buscador y filtros de Explorar. Nada se aplica mientras se elige: el texto, las listas y el
// interruptor se guardan en un borrador, y recién al apretar "Buscar" (o Enter) se consulta al
// back con todo junto. Así no se hace un pedido por cada letra ni por cada opción.
// - filtros: los aplicados (los de la URL); onAplicar(borrador): busca con los elegidos.
// - mostrarCoinciden: el interruptor "Solo perfiles que puedo cubrir" (solo colaboradoras).
const FiltrosProyectos = ({ filtros, opciones, onAplicar, mostrarCoinciden, compacto }) => {
    const [abiertos, setAbiertos] = useState(false)
    const [borrador, setBorrador] = useState(filtros)

    // Si los filtros aplicados cambian por otro lado (Limpiar filtros, botón Atrás), el borrador
    // los acompaña. Depende del texto de los filtros: el objeto se arma de nuevo en cada render.
    const aplicados = JSON.stringify(filtros)
    useEffect(() => setBorrador(JSON.parse(aplicados)), [aplicados])

    const cambiar = (evento) => setBorrador({ ...borrador, [evento.target.name]: evento.target.value })

    const buscar = (evento) => {
        evento.preventDefault() // si no, Enter recargaría la página
        onAplicar({ ...borrador, q: borrador.q.trim() })
    }

    return (
        // role="search": los lectores de pantalla lo anuncian como zona de búsqueda.
        <Paper
            component="form"
            role="search"
            aria-label="Buscar proyectos"
            variant="outlined"
            onSubmit={buscar}
            className="project-search"
        >
            <Stack direction="row" spacing={1} className="search-row">
                <CampoTexto
                    size="small" etiqueta="Buscar"
                    nombre="q"
                    tipo="search"
                    valor={borrador.q}
                    onChange={cambiar}
                    placeholder="Título, colectivo, perfil o habilidad"
                />
                <Button type="submit" variant="contained" sx={{ flexShrink: 0, px: 2 }}>
                    Buscar
                </Button>
                {compacto && (
                    <Button variant="outlined" aria-expanded={abiertos} aria-controls="filtros-proyectos"
                        onClick={() => setAbiertos(!abiertos)}>Filtros</Button>
                )}
            </Stack>
            <Box id="filtros-proyectos" hidden={compacto && !abiertos}>
                <Box className="filter-grid">
                    <SelectFiltro etiqueta="Habilidad" nombre="habilidad" valor={borrador.habilidad} opciones={opciones.habilidades} onChange={cambiar} />
                    <SelectFiltro etiqueta="Modalidad" nombre="modalidad" valor={borrador.modalidad} opciones={MODALIDADES} onChange={cambiar} />
                    <SelectFiltro etiqueta="Compromiso" nombre="compromiso" valor={borrador.compromiso} opciones={COMPROMISOS} onChange={cambiar} />
                    <SelectFiltro etiqueta="Estado del proyecto" nombre="estado" valor={borrador.estado} opciones={ESTADOS_PROYECTO} onChange={cambiar} />
                    <SelectFiltro etiqueta="Búsqueda" nombre="busqueda" valor={borrador.busqueda} opciones={OPCIONES_BUSQUEDA} onChange={cambiar} />
                    <SelectFiltro etiqueta="Tipo de colectivo" nombre="tipoColectivo" valor={borrador.tipoColectivo} opciones={TIPOS_COLECTIVO} onChange={cambiar} />
                    <SelectFiltro etiqueta="Ubicación del colectivo" nombre="ubicacion" valor={borrador.ubicacion} opciones={opciones.ubicaciones} onChange={cambiar} />
                </Box>
                {mostrarCoinciden && (
                    <FormControlLabel
                        className="project-skills-switch"
                        control={
                            <Switch size="small" checked={borrador.coinciden}
                                onChange={(_, marcado) => setBorrador({ ...borrador, coinciden: marcado })}
                                slotProps={{ input: { role: 'switch' } }} />
                        }
                        label="Solo perfiles que puedo cubrir"
                    />
                )}
            </Box>
        </Paper>
    )
}

export default FiltrosProyectos
