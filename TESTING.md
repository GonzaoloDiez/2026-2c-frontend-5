# Tests de integración y E2E

## Integración (Jest + Testing Library)
`src/integration/postulacion.integration.test.jsx`

Monta la app completa (rutas, `SesionProvider`, pantallas, services y axios con sus interceptores).
Solo se reemplaza el adaptador HTTP de axios (`src/integration/backFalso.js`).
Cubre: visita → login → vuelve al proyecto → postulación (con token y body correctos), login
inválido y 409 al postularse dos veces.

    npm run test:integration

## E2E (Cypress)

`cypress/e2e/postulacion.cy.js` usa el navegador y la API real. Comprueba el login
inválido y válido, la postulación anónima y su baja, el rechazo por falta de
habilidades y la aceptación y desasociación desde el colectivo. Antes del flujo
consulta `/health` para darle tiempo al backend de responder. Los
`cy.intercept()` observan las peticiones reales para sincronizar las pruebas.

Para correrlo en PowerShell, levantá el backend con una base de prueba y ajustá
la URL al puerto que esté usando.

```powershell
npm.cmd install
$env:REACT_APP_API_URL = 'http://localhost:4000'
npm.cmd run test:e2e
```

El comando abre el frontend de la rama actual en `http://localhost:3001` y lo
cierra al terminar. Si omitís `REACT_APP_API_URL`, usa el backend local en el
puerto 4000. Para elegir el test en el navegador, configurá la misma URL del
backend antes de correr `npm.cmd run e2e:server` en una terminal y ejecutá esto
en otra.

```powershell
$env:REACT_APP_API_URL = 'http://localhost:4000'
$env:CYPRESS_BASE_URL = 'http://localhost:3001'
npm.cmd run cypress:open
```

Prepará una colaboradora con la habilidad requerida por el perfil abierto
`backendero` de `ProyectoTestBackend`, y un colectivo dueño de ese proyecto y de
`ProyectoTestFrontend`. Este último debe tener un perfil abierto con una
habilidad que la colaboradora no tenga. El perfil `backendero` debe tener cupo
para aceptar una postulación. Usá las cuentas de prueba de `cypress.config.js` o
configurá `E2E_EMAIL_COLABORADOR`, `E2E_PASSWORD_COLABORADOR`,
`E2E_EMAIL_COLECTIVO` y `E2E_PASSWORD_COLECTIVO` en la terminal.

Los E2E escriben postulaciones reales. Al terminar las dan de baja y conservan
el historial. Si una corrida anterior se cerró antes de completar la baja,
retirá la postulación pendiente o activa de la cuenta de prueba antes de
volver a correrlos.

### Demostración en Edge

Con las URLs de Render configuradas en `.env.development`, este comando corre
solo el archivo de postulación y deja abierta la ventana del navegador.

```powershell
npm.cmd run cypress:run -- --headed --no-exit --browser edge --spec "cypress/e2e/postulacion.cy.js"
```

Para correr todos los archivos en una sola ejecución, usá
`npm.cmd run cypress:run -- --browser electron`. Con Cypress 13 y Edge 158,
la ejecución puede interrumpirse al pasar al segundo archivo.
