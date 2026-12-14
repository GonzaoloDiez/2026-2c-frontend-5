import { useCallback } from 'react'
import { obtenerContactosEnviados } from '../services/mensajesService'
import { useAsync } from './useAsync'

export function useContactosEnviados(colectivoId) {
    const cargar = useCallback(
        () => colectivoId ? obtenerContactosEnviados(colectivoId) : Promise.resolve(null),
        [colectivoId],
    )
    return useAsync(cargar)
}
