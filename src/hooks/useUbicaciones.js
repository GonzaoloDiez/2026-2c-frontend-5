import { useEffect, useState } from 'react'
import { obtenerLocalidades, obtenerProvincias } from '../services/geoService.js'
import { PROVINCIAS } from '../features/auth/registro.js'

// Opciones precargadas para la ubicación de un colectivo.
// - provincias: las del back; si no se pueden leer, la lista fija (son siempre las mismas 23).
// - localidades: solo se piden si `conLocalidades` (pesan ~1,4 MB). Si fallan, quedan vacías
//   y el campo sigue aceptando texto libre (el back valida igual).
export function useUbicaciones({ conLocalidades = false } = {}) {
    const [provincias, setProvincias] = useState(PROVINCIAS)
    const [localidades, setLocalidades] = useState({ cargando: false, error: false, lista: [] })

    useEffect(() => {
        let vigente = true
        obtenerProvincias()
            .then((lista) => vigente && lista.length > 0 && setProvincias(lista))
            .catch(() => {})
        return () => { vigente = false }
    }, [])

    useEffect(() => {
        if (!conLocalidades) return undefined
        let vigente = true
        setLocalidades((actual) => ({ ...actual, cargando: true, error: false }))
        obtenerLocalidades()
            .then((lista) => vigente && setLocalidades({ cargando: false, error: false, lista }))
            .catch(() => vigente && setLocalidades({ cargando: false, error: true, lista: [] }))
        return () => { vigente = false }
    }, [conLocalidades])

    return { provincias, localidades }
}
