import { useState } from 'react'
import { Snackbar, Typography } from '@mui/material'
import PerfilCard from '../../components/cards/PerfilCard.jsx'
import BotonPostulacion from './BotonPostulacion.jsx'
import DialogoPostulacion from './DialogoPostulacion.jsx'
import { usePostulacionEstado } from '../../hooks/usePostulacionEstado'

// Pestaña "Perfiles y datos": una tarjeta por perfil, cada una con su botón de postulación.
const PerfilesProyecto = ({ proyecto }) => {
    const { estadoDe, postular, misHabilidades } = usePostulacionEstado(proyecto)
    // Perfil al que se está postulando (el diálogo se muestra mientras no sea null)
    const [elegido, setElegido] = useState(null)
    const [aviso, setAviso] = useState('')

    // Si el back responde con un error, postular lo relanza y el diálogo lo muestra.
    const enviar = async (anonima) => {
        const enviada = await postular(elegido, anonima)
        setElegido(null)
        setAviso(enviada ? 'Listo, te postulaste.' : 'Ya tenías una postulación para este perfil.')
    }

    if (proyecto.perfiles.length === 0) {
        return <Typography color="text.secondary">Este proyecto todavía no publicó perfiles.</Typography>
    }

    return (
        <>
            <div className="project-detail-profiles">
                {proyecto.perfiles.map((perfil) => (
                    <PerfilCard key={perfil.id} perfil={perfil} misHabilidades={misHabilidades}>
                        <BotonPostulacion
                            estado={estadoDe(perfil)}
                            perfil={perfil}
                            proyectoId={proyecto.id}
                            onPostularme={setElegido}
                        />
                    </PerfilCard>
                ))}
            </div>

            {elegido && <DialogoPostulacion perfil={elegido} onEnviar={enviar} onCerrar={() => setElegido(null)} />}

            <Snackbar open={Boolean(aviso)} autoHideDuration={6000} onClose={() => setAviso('')} message={aviso} />
        </>
    )
}

export default PerfilesProyecto
