import { act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// user-event 13 dispara los eventos en forma sincrónica. Esperamos también
// las actualizaciones de React que MUI agenda después del evento.
const interactuar = (accion) => async (...args) => {
    await act(async () => {
        await accion(...args)
    })
}

export const usuarioDePrueba = {
    click: interactuar(userEvent.click),
    type: interactuar(userEvent.type),
    clear: interactuar(userEvent.clear),
    keyboard: interactuar(userEvent.keyboard),
    selectOptions: interactuar(userEvent.selectOptions),
}
