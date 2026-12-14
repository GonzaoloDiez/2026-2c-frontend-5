import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HomeHero from './HomeHero.jsx'
import { useSesion } from '../../context/SesionContext.jsx'

jest.mock('../../context/SesionContext.jsx', () => ({ useSesion: jest.fn() }))

const renderHero = () => render(<MemoryRouter><HomeHero /></MemoryRouter>)

test('sin sesión invita a registrarse como colaboradora o como colectivo', () => {
    useSesion.mockReturnValue({ estaLogueado: false })
    renderHero()

    expect(screen.getByRole('link', { name: 'Busco colaborar' })).toHaveAttribute('href', '/sign-up?tipo=colaboradora')
    expect(screen.getByRole('link', { name: 'Somos un colectivo' })).toHaveAttribute('href', '/sign-up?tipo=colectivo')
})

test('con la sesión abierta no muestra los botones de registro', () => {
    useSesion.mockReturnValue({ estaLogueado: true })
    renderHero()

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Busco colaborar' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Somos un colectivo' })).not.toBeInTheDocument()
})
