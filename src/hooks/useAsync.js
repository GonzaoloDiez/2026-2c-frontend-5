import { useCallback, useEffect, useState } from 'react'

// Promesas de los pedidos en curso, por función. Si la misma función se vuelve a ejecutar
// antes de que termine (en desarrollo, React.StrictMode monta cada componente dos veces), se
// reutiliza la misma promesa en lugar de repetir el pedido al back. Cuando termina, se olvida:
// una carga posterior (reload, volver a la pantalla) sí hace un pedido nuevo.
const enCurso = new Map()

function ejecutarSinRepetir(funcion) {
    if (!enCurso.has(funcion)) {
        const promesa = Promise.resolve()
            .then(() => funcion())
            .finally(() => enCurso.delete(funcion))
        enCurso.set(funcion, promesa)
    }
    return enCurso.get(funcion)
}

// Ejecuta una función asíncrona (por ejemplo, un service) y guarda su estado:
// - data: lo que devolvió
// - loading: true mientras espera
// - error: el error si falló, o null
// - reload: función para volver a intentar
//
// IMPORTANTE: la función tiene que estar definida FUERA del componente
// (o con useCallback). Si se crea en cada render, se volvería a cargar sin parar.
export function useAsync(funcion) {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const cargar = useCallback(() => {
        setLoading(true)
        setError(null)
        return ejecutarSinRepetir(funcion)
            .then((resultado) => setData(resultado))
            .catch((err) => setError(err))
            .finally(() => setLoading(false))
    }, [funcion])

    // Carga los datos la primera vez que se muestra el componente
    useEffect(() => {
        cargar()
    }, [cargar])

    return { data, loading, error, reload: cargar }
}
