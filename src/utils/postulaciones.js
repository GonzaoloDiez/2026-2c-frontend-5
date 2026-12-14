import { perfilAbierto } from './proyectos'

// Qué ve la persona con la sesión abierta en el botón de postulación de un perfil.
// Devuelve un objeto { tipo } (y { tipo, faltan } si le faltan habilidades). Si antes tuvo una
// postulación rechazada o dada de baja, agrega `anterior` ('RECHAZADA' | 'DESANOTADA').
//
// Usa las reglas del back:
// - para postularse hay que tener TODAS las habilidades requeridas del perfil;
// - la postulación es por perfil: se puede estar en más de un perfil del mismo proyecto;
// - después de un rechazo o una baja se puede volver a postular.
//
// Parámetros:
// - perfil: con `ocupantes`, las colaboraciones aceptadas (las anónimas vienen sin colaborador)
// - usuario: el de la sesión, o null si es una visita
// - misHabilidades: códigos de las habilidades de la colaboradora, o null si no se conocen
// - propia: el estado de su última postulación a este perfil. Del back: 'PENDIENTE',
//   'ACEPTADA', 'RECHAZADA' o 'DESANOTADA'. De esta visita: 'ENVIADA' (recién se postuló) o
//   'EXISTENTE' (el back respondió 409: ya tenía una). undefined si nunca se postuló.
export function estadoPostulacion({ proyecto, perfil, usuario, misHabilidades, propia, ahora = new Date() }) {
    const esColaboradora = usuario?.rol === 'COLABORADOR'
    const miId = esColaboradora ? usuario.colaboradorId : null

    // Primero lo que ya hizo la persona: le importa más que el estado de la búsqueda.
    const figuraComoOcupante = miId && perfil.ocupantes.some((ocupante) => ocupante.colaborador?.id === miId)
    if (propia === 'ACEPTADA' || figuraComoOcupante) return { tipo: 'aceptada' }
    if (propia === 'PENDIENTE' || propia === 'ENVIADA') return { tipo: 'enviada' }
    if (propia === 'EXISTENTE') return { tipo: 'existente' }

    const base = sinPostulacionVigente({ proyecto, perfil, usuario, esColaboradora, misHabilidades, ahora })
    return propia === 'RECHAZADA' || propia === 'DESANOTADA' ? { ...base, anterior: propia } : base
}

function sinPostulacionVigente({ proyecto, perfil, usuario, esColaboradora, misHabilidades, ahora }) {
    if (proyecto.estado === 'FINALIZADO') return { tipo: 'finalizado' }
    if (!perfilAbierto(perfil, proyecto, ahora)) return { tipo: 'cerrada' }

    if (!usuario) return { tipo: 'visitante' }
    if (!esColaboradora) return { tipo: 'otroRol' }

    // Si no se pudieron leer sus habilidades (null), se la deja intentar: el back valida igual.
    const faltan = misHabilidades
        ? perfil.habilidadesRequeridas.filter((habilidad) => !misHabilidades.includes(habilidad.codigo))
        : []
    if (faltan.length > 0) return { tipo: 'faltanHabilidades', faltan }

    return { tipo: 'postularme' }
}
