import { api } from './api.js'
import { obtenerOpcionesDeFiltros } from './filtrosService'

jest.mock('./api.js', () => ({ api: { get: jest.fn() } }))

test('pide las opciones en un solo pedido y las arma para los selects, ordenadas', async () => {
    api.get.mockResolvedValue({
        data: {
            habilidades: [
                { codigo: 'react', titulo: 'React' },
                { codigo: 'analisis_de_datos', titulo: 'Análisis de Datos' },
            ],
            ubicaciones: [
                { tipo: 'CIUDAD_BARRIO', texto: 'La Plata' },
                { tipo: 'PAIS', texto: 'Argentina' },
                { tipo: 'CABA', texto: 'CABA' },
            ],
        },
    })

    const opciones = await obtenerOpcionesDeFiltros()

    expect(api.get).toHaveBeenCalledTimes(1)
    expect(api.get).toHaveBeenCalledWith('/proyectos/filtros')
    expect(opciones.habilidades).toEqual([
        { valor: 'analisis_de_datos', etiqueta: 'Análisis de Datos' },
        { valor: 'react', etiqueta: 'React' },
    ])
    // El valor es el texto que filtra el back; la etiqueta, como se ve en las tarjetas
    expect(opciones.ubicaciones.map((u) => u.valor)).toEqual(expect.arrayContaining(['La Plata', 'Argentina', 'CABA']))
    expect(opciones.ubicaciones.find((u) => u.valor === 'Argentina').etiqueta).toBe('Todo el país')
    const etiquetas = opciones.ubicaciones.map((u) => u.etiqueta)
    expect(etiquetas).toEqual([...etiquetas].sort((a, b) => a.localeCompare(b)))
})
