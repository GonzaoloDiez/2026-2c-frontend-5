import { useSearchParams } from 'react-router-dom'

// Número de página guardado en la URL (?page=2), para los listados paginados por el back.
// Al recargar o compartir el enlace se ve la misma página. La página 1 no se escribe.
export function usePaginaEnUrl() {
    const [parametros, setParametros] = useSearchParams()
    const pagina = Math.max(1, Number.parseInt(parametros.get('page'), 10) || 1)

    const irAPagina = (nueva) => {
        const nuevos = new URLSearchParams(parametros)
        if (nueva > 1) nuevos.set('page', String(nueva))
        else nuevos.delete('page')
        setParametros(nuevos)
    }

    return [pagina, irAPagina]
}
