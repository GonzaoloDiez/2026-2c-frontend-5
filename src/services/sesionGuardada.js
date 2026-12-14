const CLAVE = 'cav.sesion'

export const leerSesion = () => {
    try {
        const guardada = JSON.parse(window.localStorage.getItem(CLAVE))
        return guardada?.token && guardada?.usuario ? guardada : null
    } catch {
        return null
    }
}

export const guardarSesion = (sesion) => {
    try {
        window.localStorage.setItem(CLAVE, JSON.stringify(sesion))
    } catch {
        // Sin almacenamiento: la sesión queda solo en memoria (en el contexto).
    }
}

export const borrarSesion = () => {
    try {
        window.localStorage.removeItem(CLAVE)
    } catch {
    }
}

export const leerToken = () => leerSesion()?.token ?? null
