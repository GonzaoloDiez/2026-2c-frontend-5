import { useEffect, useState } from 'react'
import { useSesion } from '../context/SesionContext.jsx'
import { obtenerColaboradora } from '../services/colaboradorasService'

// Códigos de las habilidades de la colaboradora que tiene la sesión abierta.
// Devuelve null si no hay sesión, si la cuenta no es de colaboradora o si no se pudieron leer.
export function useMisHabilidades() {
    const { usuario } = useSesion()
    const colaboradorId = usuario?.rol === 'COLABORADOR' ? usuario.colaboradorId : null
    const [codigos, setCodigos] = useState(null)

    useEffect(() => {
        if (!colaboradorId) {
            setCodigos(null)
            return
        }
        // "vigente": si el componente se desmonta antes de la respuesta, no se guarda nada
        let vigente = true
        obtenerColaboradora(colaboradorId)
            .then((colaboradora) => {
                if (vigente) setCodigos(colaboradora.habilidades.map((habilidad) => habilidad.codigo))
            })
            .catch(() => {
                if (vigente) setCodigos(null)
            })
        return () => {
            vigente = false
        }
    }, [colaboradorId])

    return codigos
}
