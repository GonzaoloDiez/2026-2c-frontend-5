import { useCallback, useEffect, useRef } from 'react'

// Después de validar un formulario, lleva el foco al primer campo marcado con aria-invalid
// (cuando ya se dibujó el error). Si lo marcado es un grupo (fieldset), enfoca su primer control.
// Así el lector de pantalla lee el campo y su error, y con el teclado no hay que buscarlo.
//
// Uso:
//   const formulario = useRef(null)
//   const pedirFoco = useEnfocarPrimerError(formulario, errores)
//   ...si la validación falla: pedirFoco(); setErrores(encontrados)
export const useEnfocarPrimerError = (formulario, errores) => {
    const pendiente = useRef(false)

    useEffect(() => {
        if (!pendiente.current) return
        pendiente.current = false
        const invalido = formulario.current?.querySelector('[aria-invalid="true"]')
        const destino = invalido?.matches('fieldset')
            ? invalido.querySelector('input, select, textarea')
            : invalido
        destino?.focus()
    }, [errores, formulario])

    return useCallback(() => {
        pendiente.current = true
    }, [])
}