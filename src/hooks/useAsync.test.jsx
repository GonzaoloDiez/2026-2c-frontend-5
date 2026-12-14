import { StrictMode } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useAsync } from './useAsync'

function Componente({ cargar }) {
    const { data, loading, error, reload } = useAsync(cargar)
    if (loading) return <p>Cargando</p>
    if (error) return <p>Error: {error.message}</p>
    return (
        <>
            <p>Dato: {data}</p>
            <button onClick={reload}>Recargar</button>
        </>
    )
}

test('con StrictMode (doble montaje en desarrollo) hace un solo pedido', async () => {
    const cargar = jest.fn().mockResolvedValue('proyectos')

    render(
        <StrictMode>
            <Componente cargar={cargar} />
        </StrictMode>
    )

    expect(await screen.findByText('Dato: proyectos')).toBeInTheDocument()
    expect(cargar).toHaveBeenCalledTimes(1)
})

test('recargar después de terminar hace un pedido nuevo', async () => {
    const cargar = jest.fn().mockResolvedValueOnce('primero').mockResolvedValueOnce('segundo')

    render(<Componente cargar={cargar} />)
    expect(await screen.findByText('Dato: primero')).toBeInTheDocument()

    userEvent.click(screen.getByRole('button', { name: 'Recargar' }))
    expect(await screen.findByText('Dato: segundo')).toBeInTheDocument()
    expect(cargar).toHaveBeenCalledTimes(2)
})

test('si falla, muestra el error y el próximo intento vuelve a pedir', async () => {
    const cargar = jest.fn().mockRejectedValueOnce(new Error('sin conexión')).mockResolvedValueOnce('ok')

    const { rerender } = render(<Componente cargar={cargar} />)
    expect(await screen.findByText('Error: sin conexión')).toBeInTheDocument()

    // Otra pantalla con la misma función, después del error: no reutiliza la promesa fallida
    rerender(<Componente key="otra" cargar={cargar} />)
    expect(await screen.findByText('Dato: ok')).toBeInTheDocument()
    expect(cargar).toHaveBeenCalledTimes(2)
})
