import { PERFIL_VACIO, aFormulario, aPerfilDelBack, validarProyecto } from './proyectoForm'

const perfilValido = { ...PERFIL_VACIO, descripcion: 'Frontend', requeridas: ['react'], cantidad: '10', modalidades: ['GRATUITA'] }
const proyecto = (perfiles) => ({ titulo: 'Mapa', descripcion: 'Un mapa', perfiles })

test('un proyecto completo no tiene errores', () => {
    expect(validarProyecto(proyecto([perfilValido]), '2026-11-17')).toEqual({})
})

test('marca los campos obligatorios del proyecto y de cada perfil', () => {
    const errores = validarProyecto({ titulo: ' ', descripcion: '', perfiles: [{ ...PERFIL_VACIO }] }, '2026-11-17')
    expect(Object.keys(errores).sort()).toEqual([
        'descripcion', 'perfiles.0.cantidad', 'perfiles.0.descripcion', 'perfiles.0.modalidades', 'perfiles.0.requeridas', 'titulo',
    ])
    expect(validarProyecto(proyecto([]), '2026-11-17').perfiles).toMatch(/al menos un perfil/)
})

test('valida el límite, la fecha de cierre y las habilidades repetidas', () => {
    const errores = validarProyecto(
        proyecto([{ ...perfilValido, limite: '1.5', abiertaHasta: '2026-11-16', opcionales: ['react'] }]),
        '2026-11-17'
    )
    expect(errores['perfiles.0.limite']).toBeDefined()
    expect(errores['perfiles.0.abiertaHasta']).toMatch(/anterior a hoy/)
    expect(errores['perfiles.0.opcionales']).toMatch(/requerida y opcional/)
    expect(validarProyecto(proyecto([{ ...perfilValido, limite: '2', abiertaHasta: '2026-11-17' }]), '2026-11-17')).toEqual({})
})

test('arma el perfil como lo pide el back y vuelve al formulario sin perder datos', () => {
    const delBack = aPerfilDelBack({ ...perfilValido, id: 'f1', limite: '2', abiertaHasta: '2026-12-31' })
    expect(delBack).toMatchObject({
        id: 'f1',
        habilidadesRequeridasCodigo: ['react'],
        tipoCompromiso: { cantidad: 10, tipo: 'HORAS_SEMANALES' },
        limiteColaboraciones: 2,
    })
    const ida = aFormulario({
        titulo: 'Mapa',
        descripcion: 'Un mapa',
        perfiles: [{
            ...delBack,
            habilidadesRequeridas: [{ codigo: 'react' }],
            habilidadesOpcionales: [],
        }],
    })
    expect(ida.perfiles[0]).toMatchObject({ id: 'f1', requeridas: ['react'], cantidad: '10', limite: '2', abiertaHasta: '2026-12-31' })
    expect(aPerfilDelBack({ ...perfilValido }).limiteColaboraciones).toBeNull()
})
