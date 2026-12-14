import { useEffect, useState } from 'react'
import { useSesion } from '../context/SesionContext.jsx'
import { useMisHabilidades } from './useMisHabilidades'
import { estadoPostulacion } from '../utils/postulaciones'
import { obtenerTodasMisPostulaciones, postularse } from '../services/postulacionesService'

// Estado del botón de postulación de cada perfil de un proyecto, y la acción de postularse.
// Para una colaboradora, trae sus postulaciones del back (todas, con su estado) y se queda
// con la última de cada perfil de este proyecto. Lo que hace en esta visita se recuerda acá.
export function usePostulacionEstado(proyecto) {
    const { usuario } = useSesion()
    const misHabilidades = useMisHabilidades()
    const colaboradorId = usuario?.rol === 'COLABORADOR' ? usuario.colaboradorId : null
    // perfilId → estado de su última postulación según el back
    const [delBack, setDelBack] = useState({})
    // perfilId → 'ENVIADA' o 'EXISTENTE' (lo que pasó en esta visita)
    const [propias, setPropias] = useState({})

    useEffect(() => {
        if (!colaboradorId) return
        let vigente = true
        obtenerTodasMisPostulaciones(colaboradorId)
            .then((postulaciones) => {
                // El back las manda de la más reciente a la más vieja: la primera de cada perfil es la última
                const porPerfil = {}
                postulaciones
                    .filter((postulacion) => postulacion.proyecto?.id === proyecto.id)
                    .forEach((postulacion) => {
                        if (!(postulacion.perfilId in porPerfil)) porPerfil[postulacion.perfilId] = postulacion.estado
                    })
                if (vigente) setDelBack(porPerfil)
            })
            .catch(() => {}) // sin ese dato, el back igual impide postularse dos veces (409)
        return () => {
            vigente = false
        }
    }, [colaboradorId, proyecto.id])

    const recordar = (perfilId, como) => setPropias((anteriores) => ({ ...anteriores, [perfilId]: como }))

    const estadoDe = (perfil) =>
        estadoPostulacion({ proyecto, perfil, usuario, misHabilidades, propia: propias[perfil.id] ?? delBack[perfil.id] })

    // Devuelve true si la postulación quedó enviada, o false si ya existía.
    // Cualquier otro error del back se relanza para mostrarlo.
    const postular = async (perfil, anonima) => {
        try {
            await postularse(proyecto.id, { perfilId: perfil.id, colaboradorId: usuario.colaboradorId, anonima })
            recordar(perfil.id, 'ENVIADA')
            return true
        } catch (error) {
            if (error.status !== 409) throw error
            recordar(perfil.id, 'EXISTENTE')
            return false
        }
    }

    return { estadoDe, postular, misHabilidades }
}
