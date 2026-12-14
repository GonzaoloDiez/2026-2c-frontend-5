import { aFormularioColaboradora, aFormularioColectivo, cambiosColaboradora, cambiosColectivo } from './perfil.js'

const colaboradora = {
    nombreFantasia: 'dami_dev',
    urlPerfilGit: null,
    nombre: 'Damián',
    apellido: 'Pérez',
    pronombres: ['EL'],
    presentacion: null,
    aceptaContacto: true,
    habilidades: [{ codigo: 'b' }, { codigo: 'a' }]
}

describe('cambios para el PATCH', () => {
    test('lo que viene null del back se edita como texto vacío', () => {
        const formulario = aFormularioColaboradora(colaboradora)
        expect(formulario.urlPerfilGit).toBe('')
        expect(formulario.contactoMail).toBe('')
        expect(formulario.habilidadesCodigo).toEqual(['b', 'a'])
    })

    test('sin cambios (ni de orden) no hay nada que mandar', () => {
        const original = aFormularioColaboradora(colaboradora)
        expect(cambiosColaboradora(original, { ...original, habilidadesCodigo: ['a', 'b'] })).toEqual({})
    })

    test('vaciar un texto lo manda como "" y borrar mail y teléfono manda contacto null', () => {
        const original = aFormularioColaboradora(colaboradora, { mail: 'd@e.org' })
        const cambios = cambiosColaboradora(original, { ...original, nombre: '', apellido: '', contactoMail: '' })
        expect(cambios).toEqual({ nombre: '', apellido: '', contacto: null })
    })

    test('colectivo: solo los campos tocados, recortados', () => {
        const original = aFormularioColectivo({
            nombre: 'La Huerta',
            descripcion: 'Huerta',
            tipo: 'ASAMBLEA',
            ubicacion: { tipo: 'PROVINCIA', texto: 'Córdoba' }
        })
        expect(cambiosColectivo(original, { ...original, descripcion: '  Huerta comunitaria ' })).toEqual({
            descripcion: 'Huerta comunitaria'
        })
    })
})
