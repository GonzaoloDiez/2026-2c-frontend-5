const { spawn } = require('node:child_process')
const { once } = require('node:events')
const { dirname, join } = require('node:path')
const { setTimeout: esperar } = require('node:timers/promises')

const puerto = '3001'
const frontendUrl = 'http://localhost:' + puerto
const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:4000'

const ejecutar = (programa, args, env) => spawn(process.execPath, [require.resolve(programa), ...args], {
    stdio: 'inherit',
    env: { ...process.env, REACT_APP_API_URL: apiUrl, ...env },
})

async function esperarAlFrontend(signal) {
    const limite = Date.now() + 120000
    while (Date.now() < limite) {
        try {
            const respuesta = await fetch(frontendUrl, {
                method: 'HEAD',
                signal: AbortSignal.any([signal, AbortSignal.timeout(2000)]),
            })
            if (respuesta.ok) return
        } catch (error) {
            if (signal.aborted) throw error
        }
        await esperar(500, undefined, { signal })
    }
    throw new Error('El frontend no respondió en ' + frontendUrl)
}

async function probar() {
    // Arranca el servidor como hijo directo para poder cerrarlo sin wmic.exe.
    const frontend = ejecutar('react-scripts/scripts/start.js', [], { PORT: puerto, BROWSER: 'none' })
    const frontendTerminado = once(frontend, 'exit').then(([codigo]) => {
        throw new Error('El frontend se cerró antes de terminar Cypress (código ' + codigo + ')')
    })
    const espera = new AbortController()

    try {
        await Promise.race([esperarAlFrontend(espera.signal), frontendTerminado])
        const cli = join(dirname(require.resolve('cypress/package.json')), 'bin', 'cypress')
        const cypress = ejecutar(cli, ['run', ...process.argv.slice(2)], { CYPRESS_BASE_URL: frontendUrl })
        const [codigo] = await once(cypress, 'exit')
        process.exitCode = codigo ?? 1
    } finally {
        espera.abort()
        frontend.kill()
    }
}

probar().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
})
