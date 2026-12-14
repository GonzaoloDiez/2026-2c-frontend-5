import { screen, within } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { renderConSesion, USUARIO_COLABORADORA } from '../../testUtils.jsx'
import ColaboradoraPublica from './ColaboradoraPublica.jsx'
import { obtenerMiUsuario } from '../../services/authService.js'
import { obtenerProyectosPublicosDeColaboradora } from '../../services/proyectosService'
import { obtenerColaboradora } from '../../services/colaboradorasService'

jest.mock('../../services/authService.js')
jest.mock('../../services/proyectosService')
jest.mock('../../services/colaboradorasService')

test('el perfil propio muestra los datos y las tarjetas de proyectos sin la acción de baja', async () => {
    obtenerMiUsuario.mockResolvedValue(USUARIO_COLABORADORA)
    obtenerColaboradora.mockResolvedValue({
        id: 'c1', nombreFantasia: 'Luz', presentacion: 'Diseñadora web', habilidades: [], pronombres: [],
        contacto: { mail: 'luz@ejemplo.org' }
    })
    obtenerProyectosPublicosDeColaboradora.mockResolvedValue({
        items: [
            { id: 'p1', titulo: 'Biblioteca barrial', descripcion: 'Catálogo digital', estado: 'VIGENTE', perfiles: [], habilidades: [] },
            { id: 'p2', titulo: 'Huerta', descripcion: 'Huerta comunitaria', estado: 'FINALIZADO', perfiles: [], habilidades: [] }
        ],
        totalPages: 1
    })
    renderConSesion(
        <Routes><Route path="/colaboradoras/:id" element={<ColaboradoraPublica />} /></Routes>,
        { ruta: '/colaboradoras/c1', usuario: USUARIO_COLABORADORA }
    )

    expect(await screen.findByText('Diseñadora web')).toBeVisible()
    expect(screen.getByRole('link', { name: 'luz@ejemplo.org' })).toHaveAttribute('href', 'mailto:luz@ejemplo.org')
    const historial = within(screen.getByRole('region', { name: 'Proyectos' }))
    expect(await historial.findByRole('link', { name: 'Ver proyecto Biblioteca barrial' })).toHaveAttribute('href', '/proyectos/p1')
    expect(historial.getByRole('link', { name: 'Ver proyecto Huerta' })).toHaveAttribute('href', '/proyectos/p2')
    expect(historial.getByText('Catálogo digital')).toBeVisible()
    expect(obtenerProyectosPublicosDeColaboradora).toHaveBeenCalledWith('c1', 1)
    expect(screen.queryByRole('button', { name: 'Dar de baja mi cuenta' })).not.toBeInTheDocument()
})
