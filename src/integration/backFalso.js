// Back falso para los tests de integración.
//
// En vez de mockear los services (como hacen los tests unitarios), se reemplaza SOLO el
// adaptador HTTP de axios: así corren de verdad los services, los interceptores
// (token Bearer, normalización de errores) y el contexto de sesión.
import { api } from '../services/api.js'

const pagina = (items) => ({ items, page: 1, limit: 10, total: items.length, totalPages: 1 })

export const REACT = { codigo: 'react', titulo: 'React' }

export const COLECTIVO = {
    id: 'k1',
    nombre: 'Furgoneta',
    descripcion: 'Arte urbano',
    tipo: 'ASOCIACION_BARRIAL',
    ubicacion: { tipo: 'CIUDAD_BARRIO', texto: 'La Plata' },
}

export const PROYECTO = {
    id: 'p1',
    titulo: 'Mapa de murales',
    descripcion: 'Un mapa con los murales del barrio',
    colectivoId: 'k1',
    // Como el back: el colectivo viene poblado en el proyecto (no hace falta pedirlo aparte).
    colectivo: COLECTIVO,
    estado: 'VIGENTE',
    perfiles: [
        {
            id: 'f1',
            descripcion: 'Frontend del mapa',
            habilidadesRequeridas: [REACT],
            habilidadesOpcionales: [],
            tipoCompromiso: { cantidad: 10, tipo: 'HORAS_SEMANALES' },
            modalidadesColaboracion: ['GRATUITA'],
            limiteColaboraciones: 2,
            busquedaAbierta: true,
            abiertaHasta: null,
        },
    ],
}

export const USUARIO = { rol: 'COLABORADOR', colaboradorId: 'c1', email: 'dami@ejemplo.org' }
export const TOKEN = 'token-de-prueba'

// Instala el back falso y devuelve el registro de pedidos (para hacer asserts sobre ellos).
// `postulaciones`: lo que ya tiene guardada la colaboradora en el back.
export function instalarBackFalso({ postulaciones = [], respuestaPostular } = {}) {
    const pedidos = []

    const responder = (config) => {
        const metodo = config.method.toLowerCase()
        const ruta = config.url
        const cuerpo = typeof config.data === 'string' ? JSON.parse(config.data) : config.data

        if (metodo === 'post' && ruta === '/auth/login') {
            return cuerpo.password === 'clave-correcta'
                ? [200, { token: TOKEN, usuario: USUARIO }]
                : [401, { message: 'Email o contraseña incorrectos.' }]
        }
        if (metodo === 'get' && ruta === '/auth/me') return [200, USUARIO]
        if (metodo === 'get' && ruta === '/proyectos/p1') return [200, PROYECTO]
        if (metodo === 'get' && ruta === '/colectivos/k1') return [200, COLECTIVO]
        if (metodo === 'get' && ruta === '/proyectos/p1/colaboraciones') return [200, pagina([])]
        if (metodo === 'get' && ruta === '/proyectos/p1/logros') return [200, pagina([])]
        if (metodo === 'get' && ruta === '/colaboradores/c1') return [200, { id: 'c1', habilidades: [REACT] }]
        if (metodo === 'get' && ruta === '/colaboradores/c1/postulaciones') return [200, pagina(postulaciones)]
        // Contadores de la barra superior
        if (metodo === 'get' && ruta === '/colaboradores/c1/mensajes') return [200, { ...pagina([]), noLeidas: 0 }]
        if (metodo === 'get' && ruta === '/colaboradores/c1/notificaciones') return [200, { ...pagina([]), noLeidas: 0 }]
        if (metodo === 'post' && ruta === '/proyectos/p1/colaboraciones') {
            return respuestaPostular ?? [201, { id: 'col-nueva', perfilId: cuerpo.perfilId, estado: 'PENDIENTE' }]
        }
        return [404, { message: `Ruta sin simular: ${metodo.toUpperCase()} ${ruta}` }]
    }

    api.defaults.adapter = async (config) => {
        const [status, data] = responder(config)
        const cuerpo = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
        pedidos.push({ metodo: config.method.toLowerCase(), ruta: config.url, cuerpo, authorization: config.headers?.Authorization })

        const respuesta = { status, statusText: String(status), data, headers: {}, config, request: {} }
        if (status >= 200 && status < 300) return respuesta
        const error = new Error(`Request failed with status code ${status}`)
        error.response = respuesta
        error.config = config
        throw error
    }

    return pedidos
}
