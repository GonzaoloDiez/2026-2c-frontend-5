# Supuestos y decisiones

Acá juntamos lo que decidimos cuando el enunciado no era claro, o cuando preferimos hacer algo distinto de lo que pedía (y por qué).

## En general

- **Diseño:** usamos componentes de Material UI, pero con nuestro propio tema (verde `#087b6d` y la fuente Inter), en vez del `createTheme()` que viene por defecto.
- **Carpetas:** respetamos la estructura que ya había. Las páginas van en `src/features/<pagina>/` y los componentes que se reusan, en `src/components/<grupo>/` (`cards`, `common`, `layout`).
- **Datos:** en lugar de los datos mock que propone el enunciado, usamos el back real (`src/services/api.js`, con la URL en `REACT_APP_API_URL`), porque el back ya tiene todos los endpoints. Así que no hay una fecha de "hoy" fija ni errores simulados: las fechas y los errores que ves son los de verdad.
- **Cómo es el back:** la búsqueda abierta es de cada perfil (`busquedaAbierta`, `abiertaHasta`), no del proyecto, y el proyecto no tiene ubicación propia. Entonces, para nosotros un proyecto "tiene búsqueda abierta" si está `VIGENTE` y alguno de sus perfiles está abierto (la misma regla que `Perfil.estaAbierto` del back). La ubicación que mostramos es la del colectivo.
- **Menos pedidos:** el back manda los datos relacionados adentro de cada respuesta (el colectivo en cada proyecto; el colectivo, la colaboradora y el proyecto en cada mensaje; `aceptaContacto` en las postulaciones aceptadas). Así el front no tiene que salir a buscarlos de a uno.

## Inicio

- Mostramos las **primeras 3 búsquedas abiertas, en el orden en que las devuelve el back** (`GET /proyectos?busqueda=ABIERTA&limit=3`). No las ordenamos por fecha porque el proyecto no tiene fecha de publicación.
- "Busco colaborar" y "Somos un colectivo" te llevan a `/sign-up?tipo=colaboradora` y `/sign-up?tipo=colectivo`. Usamos `/sign-up` porque es la ruta que ya usaba la barra. El Registro lee `tipo` y abre la pestaña que corresponde; si no viene, arranca en "Soy colaboradora".
- El enunciado solo da los títulos de los pasos, así que les sumamos un textito abajo a cada uno.
- Una ubicación de tipo `PAIS` la mostramos como "Todo el país".
- "Ver proyecto" te lleva al detalle (`/proyectos/:id`).

## Explorar (`/proyectos`)

- Reemplaza al "Buscador" (`/search`) del sitio estático, que sacamos junto con su link de la barra.
- **El back filtra y pagina.** Cada vez que cambiás un filtro o la página, se hace un pedido a `GET /proyectos` y se muestra solo esa página (hasta el límite del back: 10 por defecto). El contador muestra el `total` que manda el back ("12 proyectos · página 2 de 3").
- **Los filtros los resuelve el back:** `q`, `habilidad`, `modalidad`, `compromiso`, `estado`, `busqueda` (`ABIERTA`/`CERRADA`), `tipoColectivo`, `ubicacion` y `aptoPara`.
- Los filtros y la página quedan en la URL (`/proyectos?modalidad=GRATUITA&page=2`): si recargás, compartís el link o volvés con "Atrás", ves lo mismo. Si cambiás un filtro, volvés a la página 1.
- Los filtros no se aplican solos: elegís las opciones, escribís el texto o marcás "Solo perfiles que puedo cubrir", y recién cuando apretás "Buscar" (o Enter) se busca con todo junto. Así no se manda un pedido por cada letra ni por cada opción. "Limpiar filtros" y el cambio de página sí actúan al instante.
- El buscador mira el título, la descripción, la descripción de los perfiles, el nombre del colectivo y los títulos de las habilidades, sin importar mayúsculas ni tildes.
- Habilidad, modalidad, compromiso y "aptos para mí" se tienen que cumplir en un mismo perfil del proyecto.
- Las opciones de "Habilidad" y "Ubicación del colectivo" llegan en un solo pedido (`GET /proyectos/filtros`, en `services/filtrosService.js`): el back ya las manda ordenadas y sin repetir, así que no hace falta traer todos los colectivos para armarlas. "Habilidad" ofrece todo el catálogo, así que puede haber alguna que ningún proyecto pide (da 0 resultados). "Ubicación del colectivo" ofrece las ubicaciones de los colectivos activos y filtra por el texto completo ("La Plata", "CABA"; "Todo el país" es `Argentina`).
- "Solo proyectos con perfiles para los que tengo todas las habilidades requeridas" aparece solo si entraste como colaboradora, y usa la regla del back: todas las requeridas, igual que para postularse (antes era "al menos una").

## Detalle de proyecto (`/proyectos/:id`)

- **De dónde salen los datos:** `GET /proyectos/:id` (que ya trae el colectivo adentro), las colaboraciones públicas (`GET /proyectos/:id/colaboraciones`) y los logros (`GET /proyectos/:id/logros`). Si el colectivo fue dado de baja, la página se muestra igual, sin esa línea.
- **Para postularse usamos las reglas del back, no las del enunciado:**
  - Tenés que tener **todas** las habilidades requeridas del perfil (el enunciado dice "al menos una").
  - Te postulás **a un perfil**: podés estar en más de un perfil del mismo proyecto (el enunciado dice "una por proyecto").
  - Si te rechazan o te das de baja, el back te deja volver a postularte (el enunciado dice que es para siempre).
- **Cómo sabemos en qué estado están tus postulaciones:** con `GET /colaboradores/:id/postulaciones` (lo agregamos al back; solo lo ve la dueña, con su token). Trae todas, en cualquier estado, también las anónimas. Nos quedamos con la última de cada perfil: pendiente, aceptada, o rechazada / dada de baja. En estos dos últimos casos te avisamos y el botón dice "Postularme de nuevo", porque el back lo permite. Si al postularte el back responde 409, mostramos "Ya tenés una postulación para este perfil".
- Si no pudimos leer tus habilidades, te dejamos intentar igual y que valide el back (400).
- El back te deja postularte aunque el perfil tenga el cupo lleno (lo que bloquea es aceptar). El front hace lo mismo y muestra el cupo en la tarjeta.
- **Anonimato:** una colaboración anónima aparece en la plataforma como «Contribución anónima» y no figura en el perfil público de la persona. El colectivo tampoco sabe quién es mientras la postulación está pendiente; **cuando la acepta, ve a la persona y sus datos de contacto**, como pide el enunciado (el contacto queda a disposición del colectivo recién al aceptar). Si la rechaza, nunca se entera de quién era.
- Los nombres de quienes colaboran y el del colectivo son links a sus páginas.
- **Estado de avance:** el porcentaje es el del logro más reciente. "Ver el sistema" y "Ver el código fuente" salen del logro más reciente que los tenga, porque un logro nuevo puede no repetirlos.
- Cuando te postulás bien, te avisamos con un `Snackbar` y el foco pasa al mensaje que reemplaza al botón.

## Ingresar, Registro y Mi cuenta

- Las pasamos a MUI con el mismo estilo del Inicio, sin tocar la lógica (validación, errores del back, foco, sesión y guardado con PATCH).
- `CampoTexto` y `GrupoOpciones` (`src/components/forms/`) ahora usan MUI por dentro, pero reciben las mismas props. Las tarjetas de cada formulario usan `FormSection`.
- Los `select` son nativos (`select: { native: true }`): andan mejor con teclado, en el celular y con lectores de pantalla.
- Si un campo tiene error, mostramos el error en lugar del texto de ayuda.
- Los avisos de "Mi cuenta" ("Guardamos tus cambios.", "No hay cambios para guardar.", "Descartamos los cambios.") son todos `Alert` de tipo `info`.
- El mensaje de carga con spinner es un componente (`components/feedback/LoadingMessage.jsx`) que usan "Mi cuenta", el Registro y la ruta privada ("Verificando tu sesión…").
- Ya no quedan `Auth.css`, `CampoTexto.css` ni `MiCuenta.css`: todo el estilo de estas páginas sale de MUI.
- **Ubicación del colectivo (datos precargados):** las provincias salen de `GET /geoinformation/provinces` y las ciudades o barrios de `GET /geoinformation/locations`, que el back tiene en su caché de la API de geoinformación (`services/geoService.js`, `hooks/useUbicaciones.js`). Las localidades (unas 4000) se piden recién cuando elegís "Ciudad o barrio", y se ofrecen en un autocompletado que también busca por provincia y muestra las primeras 50 que coinciden. Si el back todavía no tiene el listado, las provincias usan la lista fija de las 23 y la ciudad la podés escribir igual: la que valida la ubicación contra su caché es el back.

## Barra de arriba (AppBar)

- Reemplaza a la barra del sitio estático (borramos `Navbar.css`). En el celular, los links van en un menú lateral (`Drawer`).
- Links para todos: Inicio, Proyectos y Colectivos. El catálogo de habilidades (`/catalogo`) no está en la barra: se entra escribiendo la URL. Si sos colaboradora: Mis colaboraciones, Mensajes y Notificaciones (con el contador de no leídos). Si sos colectivo: Mi panel, Mensajes y Notificaciones.
- Los contadores de mensajes y notificaciones sin leer los da el back. Como hay muchos links, la barra completa se ve desde 1200 px; en pantallas más chicas van al menú lateral.

## Rutas privadas y "Sin acceso"

- `RutaPrivada` recibe `roles`. Si no tenés sesión, te manda al login (con el aviso "Esta sección es privada"). Si tu rol no corresponde, ves "No tenés acceso a esta sección".
- Colaboradora: `/mis-colaboraciones`. Colaboradora y colectivo: `/mensajes` y `/notificaciones`. Colectivo: `/panel`, `/panel/proyectos/nuevo`, `/panel/proyectos/:id` y `/panel/proyectos/:id/editar`.
- No hay un rol de administración, porque el back no tiene cuentas de administración. `/catalogo` es público y para editarlo hace falta la clave de mantenimiento (ver Catálogo de habilidades).

## Colectivos (`/colectivos`, `/colectivos/:id`)

- La lista y los proyectos de cada colectivo los pagina el back; la página queda en la URL (`?page=2`).

## Perfil público de colaboradora (`/colaboradoras/:id`)

- Muestra la identificación, los pronombres, la presentación, las habilidades y su historial público (`GET /colaboradores/:id/colaboraciones`: las aceptadas y las dadas de baja, sin las anónimas).
- **Contacto** (`ContactInfo`): "Ver datos de contacto" hace `GET /colaboradores/:id/contacto`, y **quién lo puede ver lo decide el back**: la propia persona o un colectivo que tenga una postulación suya aceptada. A cualquier otra cuenta (otra colaboradora, o un colectivo sin una postulación aceptada) el back le responde **403**, y la pantalla dice "No tenés acceso a los datos de contacto". Si no tenés sesión, no hacemos el pedido (necesita token) y te invitamos a ingresar. La propia persona ve un aviso con el link a Mi cuenta. Si no cargó mail ni teléfono, se lo avisamos.

## Mis colaboraciones (`/mis-colaboraciones`)

- Reemplaza a las pestañas "Vista pública" (que era un link al perfil público) y "Mis colaboraciones" de "Mi perfil". Tu perfil lo seguís editando en "Mi cuenta".
- Lista todas tus postulaciones con `GET /colaboradores/:id/postulaciones` (pendientes, aceptadas, rechazadas, dadas de baja y anónimas). "Darme de baja" (en las pendientes y las aceptadas) te pide que confirmes y, si querés, una razón.

## Panel del colectivo (`/panel`)

- "Mis proyectos" (paginado): Gestionar, Editar, Cerrar/Abrir búsqueda, Finalizar y Eliminar (estas dos te piden que confirmes). Cerrar o abrir la búsqueda cambia la de todos los perfiles, porque en el back la búsqueda es de cada perfil.
- "Datos de la organización": se ven acá y se editan en "Mi cuenta". Como la organización se registra junto con la cuenta, no hace falta el formulario de alta que pide el enunciado.

## Formulario de proyecto

- La búsqueda abierta y la fecha de cierre van **en cada perfil** (así está armado el back). La fecha cierra al final de ese día (hora local) y no puede ser anterior a hoy.
- Al crear: primero se crea el proyecto y después cada perfil. Al editar: los perfiles que quedan se reemplazan (PUT), los nuevos se crean y los que sacaste se borran.
- Cuando publicás, el back les avisa a las colaboradoras aptas de cada perfil nuevo y el panel te muestra "Avisamos a N colaboradoras".

## Gestión de proyecto (`/panel/proyectos/:id`)

- **Postulaciones:** traemos todas y las agrupamos por estado. Si el perfil llegó a su límite, Aceptar queda deshabilitado y te dice por qué. Rechazar y Desasociar te piden que confirmes (y al desasociar podés poner una razón). En las aceptadas ves el contacto y "Enviar mensaje", que se deshabilita si la persona no acepta mensajes (ese dato, `aceptaContacto`, ya viene en la postulación). Las anónimas se muestran como «Contribución anónima» mientras están pendientes o si las rechazás; cuando las aceptás, el back manda quién es y su contacto, y la tarjeta los muestra como en cualquier otra aceptada.
- **Logros:** podés cargarlos, editarlos y borrarlos (porcentaje entero de 0 a 100, URLs http/https). Si el proyecto está finalizado, ya no se pueden tocar.
- **Buscar colaboradoras:** por perfil, con `GET /colaboradores/sugeridos` (aptas = las que tienen todas las requeridas, ordenadas por cuántas opcionales tienen). "Solo quienes aceptan mensajes" lo filtra el back (`aceptaContacto=true`). Para buscar hace falta la sesión del colectivo dueño del proyecto.

## Mensajes (`/mensajes`)

- La colaboradora ve los que recibió (paginados), con el colectivo y el proyecto, y los marca como leídos. El colectivo ve los que mandó (`GET /colectivos/:id/mensajes`, que agregamos al back; solo el dueño, con token), con la colaboradora, el proyecto y si ya lo leyó. Todos esos datos ya vienen adentro de cada mensaje.
- El contador de no leídos de la barra lo da el back (`noLeidos` en la bandeja).

## Notificaciones (`/notificaciones`)

- Están en el back: `GET /colaboradores/:id/notificaciones` y `GET /colectivos/:id/notificaciones` (solo la cuenta dueña, con token; la página trae `noLeidas`), y `PATCH /notificaciones/:id/leida` (solo quien la recibió).
- Se generan solas:
  - postulación nueva (le llega al colectivo);
  - aceptada, rechazada o desasociada (le llega a la colaboradora);
  - baja de la colaboradora (al colectivo);
  - mensaje nuevo (a la colaboradora);
  - perfil publicado (a las colaboradoras aptas);
  - registro de una colaboradora o cambio en sus habilidades: por cada perfil abierto que ahora le encaja (y antes no), se les avisa **a las dos partes**: a ella, que hay un perfil para ella, y al colectivo dueño, que hay una colaboradora apta.

  Si falla un aviso, la operación se hace igual.
- **Cómo leímos las notificaciones automáticas del enunciado** ("al cargar un proyecto o colaborador, se buscan candidatos/as compatibles y se los notifica"): cuando se carga un proyecto (al publicar cada perfil), los candidatos son las colaboradoras aptas, y les avisamos a ellas. Cuando se carga una colaboradora, los candidatos son los perfiles abiertos que le encajan: le avisamos a ella y también al colectivo de cada perfil. El aviso al colectivo muestra solo el nombre público de la colaboradora (nunca su contacto), y su botón "Ver colaboradoras para este perfil" abre la gestión del proyecto en "Buscar colaboradoras" con ese perfil ya elegido (`/panel/proyectos/:id?pestana=buscar&perfil=:perfilId`).
- Es una página aparte (no una pestaña adentro de Mensajes), con su propio link y contador en la barra.

## Catálogo de habilidades (`/catalogo`)

- Lo puede ver cualquiera entrando a `/catalogo`, pero no está en la barra porque es una herramienta del equipo administrativo. El enunciado dice que las habilidades las precarga el equipo administrativo de Código a Voluntad y, como el back no tiene cuentas de administración, crear, editar y borrar habilidades se protege con la **clave de mantenimiento** (header `X-Clave-Mantenimiento`, la misma que se usa desde Swagger).
- Para administrarlo, escribís la clave en "Administración del catálogo". Queda solo en memoria mientras estás en la página (no se guarda en el navegador) y el back la valida en cada pedido. Si la rechaza (401), salís del modo administración y te la vuelve a pedir. Esos pedidos no llevan el token de la sesión, así que si te equivocás de clave no se te cierra la sesión.
- El código lo genera el back a partir del título y no cambia cuando editás. El formulario te muestra cómo va a quedar, con la misma regla (`utils/slug.js`).
