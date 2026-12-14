import { screen } from '@testing-library/react'
import { renderApp } from './testUtils.jsx'

jest.mock('./services/proyectosService', () => ({ obtenerBusquedasAbiertas: () => Promise.resolve([]) }))

test('la app arranca en el inicio y, sin sesión, ofrece ingresar', async () => {
    renderApp('/')

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Conectamos a colectivos')
    expect(screen.getAllByRole('link', { name: /ingresar/i }).length).toBeGreaterThan(0)
    expect(await screen.findByText(/por ahora no hay búsquedas abiertas/i)).toBeInTheDocument()
})

test('el enlace para saltar la navegación lleva al contenido del inicio', async () => {
    renderApp('/')

    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute('href', '#' + screen.getByRole('main').id)
    expect(await screen.findByText(/por ahora no hay búsquedas abiertas/i)).toBeInTheDocument()
})
