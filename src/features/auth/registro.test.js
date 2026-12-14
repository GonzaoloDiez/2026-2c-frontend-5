import {
    armarRegistroColaboradora,
    armarRegistroColectivo,
    PERFIL_INICIAL,
    COLECTIVO_INICIAL
} from './registro.js'
import { validarCuenta, validarPerfilColaboradora, validarDatosColectivo } from './validaciones.js'

const cuenta = { email: '  lu@ejemplo.org ', password: 'una-clave-segura', confirmacion: 'una-clave-segura' }

describe('armado del pedido de registro', () => {
    test('colaboradora: manda solo lo completado, recortado, sin la confirmación', () => {
        const pedido = armarRegistroColaboradora(cuenta, {
            ...PERFIL_INICIAL,
            nombreFantasia: '  lu_datos ',
            habilidadesCodigo: ['analisis_de_datos']
        })

        expect(pedido).toEqual({
            email: 'lu@ejemplo.org',
            password: 'una-clave-segura',
            nombreFantasia: 'lu_datos',
            habilidadesCodigo: ['analisis_de_datos']
        })
    })

    test('colectivo: arma la ubicación con el formato del back', () => {
        const base = { ...COLECTIVO_INICIAL, nombre: 'La Huerta', tipo: 'ASAMBLEA', descripcion: 'Huerta comunitaria' }

        expect(armarRegistroColectivo(cuenta, base)).not.toHaveProperty('ubicacion')
        expect(
            armarRegistroColectivo(cuenta, { ...base, ubicacionTipo: 'PROVINCIA', ubicacionTexto: 'Córdoba' }).ubicacion
        ).toEqual({ tipo: 'PROVINCIA', texto: 'Córdoba' })
        expect(armarRegistroColectivo(cuenta, { ...base, ubicacionTipo: 'CABA' }).ubicacion).toEqual({
            tipo: 'CABA',
            texto: 'CABA'
        })
        expect(armarRegistroColectivo(cuenta, { ...base, ubicacionTipo: 'PAIS' }).ubicacion).toEqual({
            tipo: 'PAIS',
            texto: 'Argentina'
        })
    })
})

describe('validaciones del registro (mismas reglas que el back)', () => {
    test('la contraseña tiene entre 8 y 72 caracteres', () => {
        expect(validarCuenta({ ...cuenta, password: 'x'.repeat(73), confirmacion: 'x'.repeat(73) })).toHaveProperty('password')
        expect(validarCuenta(cuenta)).toEqual({})
    })

    test.each([
        ['nombre de fantasía', { nombreFantasia: 'lu' }],
        ['perfil de git', { urlPerfilGit: 'https://github.com/lu' }],
        ['nombre y apellido', { nombre: 'Lucía', apellido: 'Pérez' }]
    ])('alcanza con identificarse por %s', (_forma, identificacion) => {
        const errores = validarPerfilColaboradora({ ...PERFIL_INICIAL, ...identificacion, habilidadesCodigo: ['x'] })
        expect(errores).toEqual({})
    })

    test('el perfil de git tiene que ser una URL http(s)', () => {
        const errores = validarPerfilColaboradora({ ...PERFIL_INICIAL, urlPerfilGit: 'github.com/lu', habilidadesCodigo: ['x'] })
        expect(errores).toHaveProperty('urlPerfilGit')
    })

    test('la ciudad o barrio es obligatoria si se eligió ese tipo de ubicación', () => {
        const base = { ...COLECTIVO_INICIAL, nombre: 'A', tipo: 'ONG', descripcion: 'B' }
        expect(validarDatosColectivo({ ...base, ubicacionTipo: 'CIUDAD_BARRIO' })).toHaveProperty('ubicacionTexto')
        expect(validarDatosColectivo({ ...base, ubicacionTipo: 'CABA' })).toEqual({})
    })
})
