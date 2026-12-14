import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Box, Button, Typography } from '@mui/material'

// Textos de los estados que no tienen botón (los tipos salen de utils/postulaciones.js)
const MENSAJES = {
    aceptada: 'Colaborás en este perfil.',
    enviada: 'Tu postulación está pendiente hasta que el colectivo la revise.',
    existente: 'Ya tenés una postulación para este perfil.',
    finalizado: 'El proyecto está finalizado: ya no recibe postulaciones.',
    cerrada: 'La búsqueda de este perfil está cerrada.',
    otroRol: 'Solo las colaboradoras se pueden postular.',
}

// Lo que pasó con su postulación anterior a este perfil
const ANTERIOR = {
    RECHAZADA: 'El colectivo rechazó tu postulación anterior a este perfil.',
    DESANOTADA: 'Tu colaboración anterior en este perfil se dio de baja.',
}

// Los que hablan de una postulación propia se destacan con el color principal
const PROPIOS = ['aceptada', 'enviada', 'existente']

// Acción de la tarjeta de un perfil, según el estado de la postulación.
// onPostularme(perfil): abre el diálogo para confirmar.
const BotonPostulacion = ({ estado, perfil, proyectoId, onPostularme }) => {
    const mensaje = useRef(null)
    const solicitadoAqui = useRef(false)
    const { tipo } = estado

    // Al postularse, el botón desaparece y el foco quedaría en ningún lado:
    // pasa al mensaje que lo reemplaza.
    useEffect(() => {
        if (solicitadoAqui.current && (tipo === 'enviada' || tipo === 'existente')) mensaje.current?.focus()
    }, [tipo])

    if (tipo === 'postularme') {
        // Si ya tuvo una postulación rechazada o dada de baja, se lo recuerda (el back deja volver a postularse)
        return (
            <Box>
                {estado.anterior && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {ANTERIOR[estado.anterior]}
                    </Typography>
                )}
                <Button variant="contained" onClick={() => {
                    solicitadoAqui.current = true
                    onPostularme(perfil)
                }} aria-label={`${estado.anterior ? 'Postularme de nuevo' : 'Postularme'} a ${perfil.descripcion}`}>
                    {estado.anterior ? 'Postularme de nuevo' : 'Postularme'}
                </Button>
            </Box>
        )
    }

    if (tipo === 'visitante') {
        // Después de ingresar, el login la trae de vuelta a este proyecto
        return (
            <Button component={Link} to="/login" state={{ desde: `/proyectos/${proyectoId}` }} variant="outlined">
                Ingresá para postularte
            </Button>
        )
    }

    if (tipo === 'faltanHabilidades') {
        const nombres = estado.faltan.map((habilidad) => habilidad.titulo).join(', ')
        return (
            <Box>
                <Button variant="contained" disabled>Postularme</Button>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {estado.faltan.length === 1 ? 'Te falta la habilidad requerida' : 'Te faltan las habilidades requeridas'}: {nombres}.
                </Typography>
            </Box>
        )
    }

    const estilo = PROPIOS.includes(tipo) ? { fontWeight: 600, color: 'primary.main' } : { color: 'text.secondary' }
    return (
        <Typography ref={mensaje} tabIndex={-1} variant="body2" sx={estilo}>
            {MENSAJES[tipo]}
        </Typography>
    )
}

export default BotonPostulacion
