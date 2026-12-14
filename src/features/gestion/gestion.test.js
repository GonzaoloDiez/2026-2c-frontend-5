import { LOGRO_VACIO, logroAlBack, motivoParaNoAceptar, validarLogro } from './gestion'

test('no se puede aceptar si el perfil alcanzó su límite; sin límite, siempre se puede', () => {
    const postulaciones = [
        { perfilId: 'f1', estado: 'ACEPTADA' },
        { perfilId: 'f1', estado: 'PENDIENTE' },
        { perfilId: 'f2', estado: 'ACEPTADA' },
    ]
    expect(motivoParaNoAceptar({ id: 'f1', limiteColaboraciones: 1 }, postulaciones)).toMatch(/1 de 1 lugares/)
    expect(motivoParaNoAceptar({ id: 'f1', limiteColaboraciones: 2 }, postulaciones)).toBeNull()
    expect(motivoParaNoAceptar({ id: 'f1', limiteColaboraciones: null }, postulaciones)).toBeNull()
})

test('valida el logro: título, porcentaje entero entre 0 y 100 y URLs http(s)', () => {
    expect(validarLogro({ ...LOGRO_VACIO, titulo: 'Maqueta', porcentaje: '30' })).toEqual({})
    const errores = validarLogro({ titulo: ' ', descripcion: '', porcentaje: '101', urlSistema: 'ftp://x.org', urlCodigoFuente: 'no es url' })
    expect(Object.keys(errores).sort()).toEqual(['porcentaje', 'titulo', 'urlCodigoFuente', 'urlSistema'])
    expect(validarLogro({ ...LOGRO_VACIO, titulo: 'x', porcentaje: '2.5' }).porcentaje).toBeDefined()
})

test('arma el logro para el back, con las URLs vacías como null', () => {
    expect(logroAlBack({ titulo: ' Maqueta ', descripcion: '', porcentaje: '30', urlSistema: '', urlCodigoFuente: 'https://git.org/x' })).toEqual({
        titulo: 'Maqueta', descripcion: '', porcentajeConcrecion: 30, urlSistema: null, urlCodigoFuente: 'https://git.org/x',
    })
})
