import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import * as authService from '../services/authService.js'
import { cuandoExpireLaSesion } from '../services/api.js'
import { borrarSesion, guardarSesion, leerSesion } from '../services/sesionGuardada.js'

const SesionContext = createContext(null)

export const SesionProvider = ({ children }) => {
    const sesionInicial = useRef(leerSesion())
    const [sesion, setSesion] = useState(sesionInicial.current)
    const [verificando, setVerificando] = useState(sesionInicial.current !== null)
    const [motivoCierre, setMotivoCierre] = useState(null)

    const abrir = useCallback((nueva) => {
        guardarSesion(nueva)
        setSesion(nueva)
        setMotivoCierre(null)
        return nueva
    }, [])

    const cerrarSesion = useCallback((motivo = null) => {
        borrarSesion()
        setSesion(null)
        setMotivoCierre(motivo)
    }, [])

    // Un 401 con token en cualquier pedido: la sesión venció o la cuenta ya no vale.
    useEffect(() => {
        cuandoExpireLaSesion(() => cerrarSesion('Tu sesión venció. Volvé a ingresar.'))
        return () => cuandoExpireLaSesion(() => {})
    }, [cerrarSesion])

    useEffect(() => {
        const guardada = sesionInicial.current
        if (!guardada) return

        authService
            .obtenerMiUsuario()
            .then((usuario) => abrir({ token: guardada.token, usuario }))
            .catch(() => {
            })
            .finally(() => setVerificando(false))
    }, [abrir])

    const valor = useMemo(
        () => ({
            usuario: sesion?.usuario ?? null,
            estaLogueado: sesion !== null,
            verificando,
            motivoCierre,
            iniciarSesion: (credenciales) => authService.iniciarSesion(credenciales).then(abrir),
            registrarColaboradora: (datos) => authService.registrarColaboradora(datos).then(abrir),
            registrarColectivo: (datos) => authService.registrarColectivo(datos).then(abrir),
            cerrarSesion
        }),
        [sesion, verificando, motivoCierre, abrir, cerrarSesion]
    )

    return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>
}

export const useSesion = () => {
    const sesion = useContext(SesionContext)
    if (!sesion) {
        throw new Error('useSesion se usa dentro de <SesionProvider>')
    }
    return sesion
}
