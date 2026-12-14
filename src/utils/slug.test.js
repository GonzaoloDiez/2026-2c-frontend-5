import { codigoDeHabilidad } from './slug'

test('genera el código como el back: sin tildes, en minúsculas y con guion bajo', () => {
    expect(codigoDeHabilidad('Diseño Gráfico')).toBe('diseno_grafico')
    expect(codigoDeHabilidad('  Node.js Backend ')).toBe('node_js_backend')
    expect(codigoDeHabilidad('C++ / Qt')).toBe('c_qt')
})
