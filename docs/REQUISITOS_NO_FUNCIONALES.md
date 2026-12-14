# Requisitos no funcionales de la interfaz

Código a Voluntad · Grupo 5 · UTN FRBA · MxN · 2C 2026

Esta guía justifica los siete lineamientos de UI de la **Tercera Entrega** del enunciado (pág. 8) y responde al entregable de justificación (pág. 9). Cada requisito incluye una pantalla, la decisión de diseño que lo atiende y un resultado que se puede comprobar durante la defensa.

Para revisar las pantallas se necesita el frontend conectado a la API, con proyectos publicados y catálogos cargados. Para comprobar un guardado exitoso, usá una cuenta de prueba. Las rutas de abajo son relativas a la URL del frontend.

## 1. Interfaz intuitiva

**Pantalla de ejemplo — Proyectos (`/proyectos`).** La navegación principal muestra «Proyectos» con el mismo nombre que el encabezado de la pantalla. El listado presenta el título, el estado de la búsqueda y una acción visible para abrir cada proyecto. Esto permite pasar del inicio al detalle en dos pasos.

**Cómo verificarlo.** Desde Inicio, elegí **Proyectos** en la navegación y **Ver proyecto** en una tarjeta. Deberías llegar al detalle del proyecto que elegiste y poder identificarlo por su título. [Navegación](../src/components/headers/Navbar.jsx) · [Tarjeta de proyecto](../src/components/cards/ProyectoCard.jsx)

## 2. Aprendizaje rápido

**Pantalla de ejemplo — Crear una cuenta (`/sign-up`).** El registro usa un patrón de formulario por pasos. Primero se elige el tipo de cuenta y se ingresan las credenciales. Después se piden los datos del perfil o del colectivo. El encabezado «Paso 1 de 2» ubica a la persona en el proceso, y los botones «Continuar» y «Volver» indican cómo avanzar o revisar los datos.

**Cómo verificarlo.** Abrí el registro en una sesión sin iniciar, elegí un tipo de cuenta, completá el email y la contraseña y pulsá **Continuar**. Comprobá que aparece el segundo paso con los campos del rol elegido y que **Volver** permite revisar el primero. Podés verificarlo antes de enviar el registro. [Registro](../src/features/auth/Registro.jsx)

## 3. Feedback visual y notificaciones

**Pantallas de ejemplo — Proyectos (`/proyectos`) y Mi cuenta (`/mi-cuenta`).** El listado muestra tarjetas de carga y un mensaje mientras consulta la API. Si la consulta falla, ofrece «Reintentar». Los formularios muestran errores junto a los campos y confirman los cambios guardados. Las bandejas de Mensajes y Notificaciones tienen indicadores de elementos sin leer.

**Cómo verificarlo.** En las herramientas del navegador, reducí la velocidad de red y recargá **Proyectos**. Durante la consulta deberían verse el indicador de carga y el mensaje «Buscando proyectos…». Bloqueá temporalmente el pedido del listado para ver el aviso y el botón **Reintentar**. Quitá el bloqueo y reintentá para recuperar las tarjetas. En **Mi cuenta**, guardá un cambio válido con una cuenta de prueba y comprobá el mensaje «Guardamos tus cambios.». [Estados de carga y error](../src/components/layout/PageState.jsx) · [Mi cuenta](../src/features/cuenta/MiCuenta.jsx) · [Indicadores de bandejas](../src/components/headers/Navbar.jsx)

## 4. Diseño responsivo

**Pantalla de ejemplo — Proyectos (`/proyectos`).** La grilla adapta el ancho de cada tarjeta al dispositivo. En pantallas angostas se muestra una tarjeta por fila, los filtros se pueden desplegar y la navegación principal pasa a un menú. La búsqueda y el acceso al detalle siguen disponibles en esos tamaños.

**Cómo verificarlo.** Con el modo adaptable del navegador, probá a **1440 px**, **768 px** y **390 px** de ancho. En cada tamaño, buscá un proyecto, abrí su detalle y volvé al listado. En móvil, comprobá que **Filtros** despliega los controles y que las tarjetas, el buscador y la paginación se pueden usar sin desplazamiento horizontal. [Grilla adaptable](../src/components/cards/GrillaProyectos.jsx) · [Buscador y filtros](../src/features/explorar/FiltrosProyectos.jsx)

## 5. Accesibilidad

**Pantalla de ejemplo — Proyectos (`/proyectos`).** La página ofrece «Saltar al contenido», nombres accesibles para búsqueda y paginación, y un indicador visible de foco. El botón móvil **Filtros** comunica con `aria-expanded` si su panel está abierto. El resumen de resultados usa `role="status"` para anunciar cambios.

**Cómo verificarlo.** Recorré la pantalla con **Tab** y **Shift + Tab**. Comprobá que se ve el foco, que podés activar «Saltar al contenido» con **Enter** y que llegás al buscador y a las tarjetas sin mouse. En móvil, activá **Filtros** con el teclado y comprobá en el árbol de accesibilidad que cambia su estado expandido. Con el inspector del navegador, revisá el contraste del texto, la visibilidad del foco y el tamaño de los controles táctiles en los estados que presentes. [Salto al contenido](../src/features/layout/Layout.jsx) · [Tema y foco](../src/App.js) · [Resumen de resultados](../src/features/explorar/Explorar.jsx)

## 6. Consistencia en la UI

**Pantallas de ejemplo — Inicio (`/`) y Proyectos (`/proyectos`).** El tema de Material UI define una paleta, tipografía, estilo de botones y bordes compartidos. Inicio y Proyectos usan el mismo componente de tarjeta, que mantiene la jerarquía de estado, título, información y acción.

**Cómo verificarlo.** Elegí un proyecto de **Búsquedas abiertas** en Inicio y buscá el mismo título en **Proyectos** con el mismo ancho de pantalla. Compará el orden de la información, los colores y el botón **Ver proyecto**. [Tema compartido](../src/App.js) · [Búsquedas abiertas](../src/features/home/OpenSearches.jsx) · [Tarjeta de proyecto](../src/components/cards/ProyectoCard.jsx)

## 7. Precarga de datos

**Pantalla de ejemplo — Registro de un colectivo (`/sign-up`, paso 2).** El formulario ofrece provincias en una lista y carga sugerencias de localidades cuando se elige **Ciudad o barrio**. En el registro de colaboradoras, las habilidades también se eligen del catálogo. Usar opciones conocidas reduce diferencias de escritura y hace más fácil completar los datos.

**Cómo verificarlo.** Avanzá al segundo paso del registro como colectivo. En **¿Dónde trabaja?** elegí **Provincia** para comprobar que aparece la lista. Cambiá a **Ciudad o barrio**, escribí el comienzo de una localidad y verificá que el formulario sugiere coincidencias. En el registro de colaboradoras, comprobá que las habilidades se pueden marcar desde el catálogo. [Ubicación del colectivo](../src/features/auth/PasoDatosColectivo.jsx) · [Carga de provincias y localidades](../src/hooks/useUbicaciones.js) · [Perfil de colaboradora](../src/features/auth/PasoPerfilColaboradora.jsx)
