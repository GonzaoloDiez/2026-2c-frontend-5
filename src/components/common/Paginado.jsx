import { Pagination } from '@mui/material'

// Textos de los botones para los lectores de pantalla (MUI los trae en inglés)
const etiquetaDePagina = (tipo, pagina, seleccionada) => {
    if (tipo === 'page') return seleccionada ? `Página ${pagina}, la actual` : `Ir a la página ${pagina}`
    return {
        first: 'Ir a la primera página',
        last: 'Ir a la última página',
        next: 'Ir a la página siguiente',
        previous: 'Ir a la página anterior',
    }[tipo]
}

// Números de página de un listado paginado por el back.
// - pagina: la actual (empieza en 1); totalPaginas: el totalPages que devuelve el back
// - onCambio(nueva): se llama con el número de la página elegida
// - etiqueta: nombre del paginado para los lectores de pantalla ("Páginas de proyectos")
const Paginado = ({ pagina, totalPaginas, onCambio, etiqueta, mostrarConUnaPagina = false }) => {
    if (totalPaginas < (mostrarConUnaPagina ? 1 : 2)) return null
    return (
        <Pagination
            siblingCount={0}
            count={totalPaginas}
            page={Math.min(pagina, totalPaginas)}
            onChange={(_evento, nueva) => onCambio(nueva)}
            color="primary"
            aria-label={etiqueta}
            getItemAriaLabel={etiquetaDePagina}
            sx={{ mt: 4, '& ul': { justifyContent: 'center' } }}
        />
    )
}

export default Paginado
