# PostHub — Especificación maestra de desarrollo

## 1. Instrucciones para Claude

Actúa como desarrollador frontend especializado en React. Construye desde cero una aplicación funcional llamada **PostHub**, siguiendo esta especificación. Genera todos los archivos necesarios, código completo (sin pseudocódigo, TODO pendientes ni fragmentos omitidos), configuración, estilos y documentación. Si tienes acceso a un workspace, crea los archivos allí; de lo contrario, entrega su contenido con las rutas correspondientes. No sobrescribas trabajo existente sin inspeccionarlo. Ejecuta las verificaciones disponibles y reporta sus resultados reales. No inventes enlaces de producción, repositorios, resultados de pruebas ni despliegues.

El proyecto es una actividad académica individual. Prioriza claridad, código comprensible para el estudiante, modularidad y cumplimiento de la rúbrica. Explica las decisiones técnicas y cómo ejecutar y defender el proyecto. El estudiante revisará el resultado y lo auditará posteriormente con Codex.

## 2. Contexto académico y entrega

- Actividad: API JSONPlaceholder con React.
- Participación: individual. Tipo: carga de archivo (la entrega descrita consiste en pegar dos enlaces en Moodle).
- Ponderación: 50%.
- Objetivo: desarrollar una aplicación web con React.js que consuma JSONPlaceholder, aplicando consumo de API, rutas, formularios, hooks y buenas prácticas frontend.
- Fecha límite informada: domingo 13 de diciembre de 2026, 11:55 p. m., hora de El Salvador. Confirmar en Moodle.
- Entregables: URL pública de la aplicación en producción y URL pública del repositorio GitHub con el código completo.
- Moodle: Agregar entrega → pegar ambos enlaces → comprobarlos → Guardar cambios → Enviar tarea.

## 3. Requisitos originales obligatorios

1. Crear un proyecto React desde cero (Vite o Create React App permitidos).
2. Instalar React Router y usarlo para navegar.
3. Implementar Inicio, Usuarios, Publicaciones y Detalle por usuario.
4. Consumir la API pública mediante fetch o axios.
5. Utilizar useState y useEffect para manejar datos.
6. Permitir crear, editar y eliminar publicaciones. Los formularios no pueden aceptar campos vacíos.
7. Mostrar mensajes claros cuando se cree, edite o elimine una publicación y cuando no existan datos.
8. Organizar el código en componentes reutilizables.
9. Verificar navegación, conexión API y ausencia de errores de consola.
10. Publicar la aplicación y su código fuente en producción y GitHub respectivamente.

### Rúbrica (10 puntos)

| Criterio | Máximo | Evidencia necesaria para aspirar al máximo |
|---|---:|---|
| Diseño y estructura | 2.5 | Cuatro vistas completas, interfaz profesional, navegación fluida, estados claros |
| API y librerías | 2.5 | React, react-router-dom, GET/POST/PUT o PATCH/DELETE, useState/useEffect, validación estricta |
| Calidad y arquitectura | 2.5 | Código limpio, componentes modulares y reutilizables, sin errores de consola, repositorio público completo |
| Producción | 2.5 | Aplicación pública funcional, sin 404 al acceder a rutas, entrega correcta en Moodle |

La calificación final depende del evaluador; no asumir que implementar esta especificación garantiza 10 puntos.

## 4. Decisiones técnicas propuestas (no exigencias adicionales del docente)

- Nombre: PostHub. Interfaz en español; identificadores de código en inglés.
- React con JavaScript y JSX, Vite, react-router-dom, Fetch API, CSS convencional.
- Usar versiones estables compatibles entre sí, verificar requisitos de Node.js de Vite y documentar versiones realmente instaladas. Incluir package-lock.json generado por npm, no fabricarlo.
- Hosting propuesto: Vercel. GitHub para control de versiones.
- Sin backend propio, autenticación, base de datos, dependencias de UI innecesarias ni claves de API.
- Responsive, accesible y fácil de mantener. No introducir complejidad empresarial innecesaria.
- Usar BrowserRouter y configurar fallback SPA para Vercel. Si se cambia de hosting, adaptar su configuración.

## 5. API y contrato de datos

Base URL: `https://jsonplaceholder.typicode.com`.

| Método | Ruta | Uso |
|---|---|---|
| GET | /users | Listar usuarios y obtener autores disponibles |
| GET | /users/:id | Consultar detalle de usuario |
| GET | /posts | Listar publicaciones |
| GET | /posts?userId=:id | Consultar publicaciones de un usuario |
| POST | /posts | Crear publicación |
| PUT o PATCH | /posts/:id | Actualizar publicación existente |
| DELETE | /posts/:id | Eliminar publicación existente |

Ejemplo de usuario (estructura ilustrativa):

```json
{"id": 1, "name": "Nombre", "email": "usuario@example.com", "company": {"name": "Empresa"}}
```

Ejemplo de publicación:

```json
{"id": 1, "userId": 1, "title": "Título", "body": "Contenido"}
```

POST: enviar `userId` numérico, `title` y `body`. PUT: enviar representación completa con id, userId, title y body; alternativamente PATCH con campos modificados. Utilizar Content-Type application/json cuando corresponda. Verificar `response.ok` y gestionar errores HTTP, de red y cancelaciones. DELETE puede retornar cuerpo vacío o un objeto; no depender de un JSON obligatorio en esa operación.

### Limitación crítica: la API es simulada

JSONPlaceholder no persiste realmente las escrituras. Un POST puede retornar repetidamente el mismo ID (habitualmente 101), y editar un ID nuevo mediante PUT puede fallar porque no existe en el servidor. No ocultar estas limitaciones ni fingir persistencia real.

Implementar una fuente de estado compartida para que los cambios se reflejen tanto en Publicaciones como en Detalle por usuario. Estrategia propuesta:

- Obtener publicaciones remotas al iniciar y mantenerlas en un estado compartido (Context + hook, o una alternativa sencilla equivalente).
- Crear identificadores locales únicos para publicaciones nuevas, por ejemplo `local-${crypto.randomUUID()}`; conservar aparte el ID devuelto por la API si se desea, pero no usarlo como clave única.
- Ejecutar POST real antes de añadir una nueva publicación al estado. Para publicaciones originales ejecutar PUT/PATCH y DELETE reales antes de actualizar el estado.
- Para publicaciones creadas localmente, editar y eliminar localmente, explicando expresamente por qué no se pueden aplicar esos métodos a un recurso inexistente en el servidor simulado. Las operaciones PUT/PATCH y DELETE sí deben demostrarse sobre publicaciones originales.
- Evitar que un GET posterior sobrescriba modificaciones locales: mantener un registro de altas, modificaciones y eliminaciones o reconciliar las respuestas con el estado compartido. El detalle debe consumir GET /posts?userId=:id y aplicar el mismo registro de cambios, incluso si cambia el autor de una publicación.
- Como mínimo conservar modificaciones durante la navegación de la sesión. Opcional: localStorage con claves versionadas y manejo seguro de errores para conservarlas al recargar. Si se adopta, documentar cómo restablecer los datos. No es requisito académico persistir entre recargas.
- Mostrar un aviso breve: «API de demostración: los cambios se simulan y se mantienen en esta sesión» (adaptar si se usa localStorage).
- No presentar éxito cuando una petición requerida falla; conservar los datos previos y permitir reintentar.

## 6. Vistas y rutas

| Ruta | Componente | Propósito |
|---|---|---|
| / | Home | Bienvenida y acceso a las dos secciones |
| /users | Users | Directorio de usuarios |
| /posts | Posts | Administración de publicaciones |
| /users/:userId | UserDetail | Datos y publicaciones de un usuario |
| * | NotFound | Ruta inexistente y regreso al inicio (mejora) |

### Inicio

Mostrar marca PostHub, título de bienvenida, descripción del objetivo, tarjetas o enlaces a Usuarios y Publicaciones y breve descripción de la API. Si se muestran cantidades, obtenerlas de datos reales o del estado compartido, no fijar 10/100 como valores permanentes. No es necesario mostrar estadísticas para cumplir la actividad.

### Usuarios

Consumir GET /users con hooks. Mostrar nombre, correo y empresa de cada usuario. Cada tarjeta debe tener un enlace «Ver publicaciones» que navegue al detalle del usuario correcto. Mostrar carga, error con reintento y estado vacío. Búsqueda por nombre/correo/empresa opcional, con mensaje cuando no haya coincidencias.

### Publicaciones

Consumir GET /posts y mostrar título, contenido y autor (resolver nombre mediante usuarios si están disponibles). Mostrar acciones Crear publicación, Editar y Eliminar. Utilizar un formulario reutilizable para creación y edición, con selector de usuario, título y contenido. Permitir cancelar edición sin modificar datos. Confirmar eliminación antes de ejecutar. Mostrar estados de carga, error, éxito y ausencia de publicaciones. Búsqueda, filtro por usuario y paginación son mejoras opcionales, no deben interferir con el CRUD.

### Detalle por usuario

Leer el parámetro `userId` con useParams, validarlo como entero positivo. Consumir GET /users/:id y GET /posts?userId=:id. Mostrar nombre, correo, empresa y exclusivamente las publicaciones asociadas al usuario. Reconciliar cambios locales compartidos. Incluir enlace de regreso a Usuarios. Distinguir usuario inexistente, error de red y usuario válido sin publicaciones. Evitar mostrar información del usuario anterior durante un cambio de ruta. No es obligatorio incluir CRUD aquí; reutilizar PostCard en modo lectura.

### Navegación

Navbar global con marca e Inicio, Usuarios y Publicaciones, enlaces internos mediante Link/NavLink, indicación de sección activa, diseño adaptable y footer. No recargar la página para navegar internamente. La página 404 debe permitir regresar al inicio.

## 7. Formularios y mensajes

- Formularios controlados con useState, etiquetas asociadas a inputs y textarea.
- Campos obligatorios: autor válido, título y contenido. Aplicar trim a título y contenido para rechazar cadenas de solo espacios; no confiar únicamente en required del navegador.
- Convertir el selector a número y comprobar que el autor exista en la lista disponible.
- Mostrar errores específicos junto al campo y evitar toda petición si la validación falla.
- No imponer límites arbitrarios de longitud salvo que se documenten como decisión de UX.
- Deshabilitar envío mientras exista una operación pendiente para evitar duplicados; evitar acciones simultáneas conflictivas sobre una misma publicación.
- En edición precargar los valores y actualizar el formulario al cambiar la publicación seleccionada. Tras éxito, limpiar o cerrar el formulario. Si falla, preservar los datos introducidos.
- Mensajes propuestos: «Publicación creada correctamente», «Publicación actualizada correctamente», «Publicación eliminada correctamente», «No hay publicaciones disponibles», «Este usuario aún no tiene publicaciones», «No se pudieron cargar los datos. Intenta nuevamente».
- Usar role=status / aria-live para éxitos y role=alert para errores, según corresponda. No depender exclusivamente del color para comunicar estados.

## 8. Diseño visual propuesto

Estética profesional, ligera, estilo panel de contenido. Fondo gris claro (#F1F5F9), navegación azul oscuro (#14243A), acento azul (#2563EB), superficies blancas, texto oscuro, verde para éxito y rojo para errores. Usar variables CSS, contraste suficiente, espaciado consistente, bordes suaves, tipografía de sistema y jerarquía visual clara.

- Escritorio: contenedor centrado, tarjetas en cuadrícula flexible, acciones alineadas.
- Móvil: una columna cuando sea necesario, navegación que no desborde, botones cómodos, formularios de ancho disponible.
- Usar HTML semántico, focus-visible, etiquetas de formulario, textos accesibles y botones con type correcto. Evitar enlaces falsos y controles decorativos que aparenten funcionar.
- No se requieren imágenes externas ni una librería de iconos. Evitar elementos pesados y animaciones excesivas.

## 9. Estructura de archivos sugerida

```text
posthub/
├── public/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── UserCard.jsx
│   │   ├── PostCard.jsx
│   │   ├── PostForm.jsx
│   │   ├── Loading.jsx
│   │   ├── Alert.jsx
│   │   └── EmptyState.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Users.jsx
│   │   ├── Posts.jsx
│   │   ├── UserDetail.jsx
│   │   └── NotFound.jsx
│   ├── context/
│   │   ├── PostsContext.js
│   │   └── PostsProvider.jsx
│   ├── hooks/
│   │   └── usePosts.js
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   └── global.css
│   ├── App.jsx
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── eslint.config.js
├── vite.config.js
├── vercel.json
└── README.md
```

Se permite ajustar la estructura si hay una razón clara. No crear archivos vacíos ni abstracciones sin uso. `api.js` centraliza URL, manejo HTTP y funciones como getUsers, getUser, getPosts, getPostsByUser, createPost, updatePost y deletePost. El provider administra estado de publicaciones y reconciliación; usePosts expone su interfaz; las páginas coordinan UI y datos; los componentes reciben props y callbacks. Evitar duplicar estado global en páginas, mutar arrays directamente, utilizar índices como keys o insertar HTML sin sanitizar. Usar useEffect para cargas, dependencias correctas y AbortController o estrategia equivalente para prevenir respuestas obsoletas. Considerar StrictMode de React en desarrollo.

## 10. Implementación y ejecución

Comandos propuestos desde una carpeta adecuada:

```bash
npm create vite@latest posthub -- --template react
cd posthub
npm install
npm install react-router-dom
npm run dev
```

Adaptar a la versión de Node disponible y al workspace. Eliminar componentes y recursos de demostración de Vite que no se utilicen. Incluir scripts dev, build, preview y lint (configurar ESLint). No instalar dependencias sin propósito. Para una copia ya generada con lockfile, utilizar `npm ci`.

## 11. Pruebas y criterios de aceptación

Claude debe ejecutar las comprobaciones posibles y diferenciar pruebas ejecutadas de pendientes. Si hay navegador disponible, comprobar la interfaz, consola y pestaña Network. No declarar verificado aquello que no se ha probado.

| ID | Prueba | Resultado esperado |
|---|---|---|
| T01 | Abrir Inicio y navegar por menú | Todas las vistas accesibles sin recarga |
| T02 | Abrir Usuarios | GET /users exitoso; nombre, correo, empresa visibles |
| T03 | Ver publicaciones de un usuario | GET filtrado; ningún post de otro usuario |
| T04 | Abrir Publicaciones | GET /posts y listado correcto |
| T05 | Crear con datos válidos | POST real exitoso, nueva tarjeta y mensaje |
| T06 | Crear dos publicaciones | Identificadores locales únicos y ambas visibles |
| T07 | Enviar campos vacíos o espacios | Error visible, sin petición de escritura |
| T08 | Editar publicación original | PUT/PATCH real exitoso y cambio visible |
| T09 | Eliminar publicación original | Confirmación, DELETE real y desaparición |
| T10 | Editar/eliminar publicación nueva | Cambio local correcto, sin petición inválida a ID simulado |
| T11 | Cancelar edición o eliminación | Datos intactos |
| T12 | Navegar al detalle tras CRUD | Cambios coherentes en ambas vistas |
| T13 | Cambiar autor de publicación | Desaparece del usuario anterior y aparece en el nuevo |
| T14 | Simular ausencia de publicaciones | Mensaje amigable, no error de render |
| T15 | Simular error de red/HTTP | Mensaje de error, reintento y sin falso éxito |
| T16 | Usuario o ruta inexistente | Estado adecuado y navegación de regreso |
| T17 | Doble clic en guardar | No duplica operaciones |
| T18 | Revisar móvil y escritorio | Sin desbordamiento ni controles inaccesibles |
| T19 | npm run lint y npm run build | Finalización exitosa |
| T20 | npm run preview y consola | Aplicación funcional, sin errores observados |
| T21 | Abrir URL desplegada y recargar /users/1 y /posts | Sin 404 de hosting |
| T22 | Recargar después de CRUD | Comportamiento coincide con política documentada de sesión o localStorage |

Las pruebas automatizadas son opcionales; si se agregan, usar herramientas compatibles y documentar cómo ejecutarlas. La matriz manual es suficiente como guía, pero no sustituye la ejecución real.

## 12. Publicación en GitHub y Vercel

### GitHub

Crear un repositorio público `posthub`, sin secretos ni node_modules ni dist. Incluir fuentes, lockfile, configuración y README. Si el repositorio todavía no existe, usar los siguientes comandos adaptando la URL real y revisando git status antes de operar:

```bash
git init
git add .
git commit -m "Build PostHub React application"
git branch -M main
git remote add origin <URL_REAL_DEL_REPOSITORIO>
git push -u origin main
```

No repetir git init o remote add si ya están configurados. No ejecutar push forzado. No inventar URL ni credenciales. La creación del repositorio y autorización de publicación corresponden al estudiante si no hay acceso autorizado.

### Vercel

Importar el repositorio desde Vercel, seleccionar Vite, comando de compilación `npm run build` y directorio de salida `dist`. No se necesitan variables secretas para JSONPlaceholder. Incluir en la raíz una configuración SPA como:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Verificar configuración con el hosting real y revisar logs del despliegue. Comprobar URL pública desde una sesión sin autenticación, navegación y acceso directo a rutas. Publicar el código no equivale a desplegar la aplicación. Si Claude no tiene acceso a GitHub/Vercel, entregar instrucciones y marcar la publicación como pendiente.

## 13. README requerido

Incluir descripción, objetivo académico, tecnologías y versiones, requisitos de Node/npm, instalación y ejecución, comandos lint/build/preview, estructura, rutas, endpoints, manejo de CRUD simulado, decisiones de persistencia, pruebas realizadas, instrucciones de despliegue y enlaces reales si están disponibles. No incluir datos personales inventados ni credenciales. Explicar cómo restablecer datos si existe persistencia local.

## 14. Entrega esperada de Claude

1. Proyecto completo listo para instalar y ejecutar, con todos los archivos necesarios.
2. Resumen de arquitectura y decisiones adoptadas, especialmente reconciliación de estado y CRUD simulado.
3. Resultado real de lint/build/pruebas, con comandos y errores si los hubo.
4. Matriz de requisitos: cumplido, pendiente o no verificado, con referencias a archivos.
5. README y pasos de publicación. Enlaces reales únicamente si existen.
6. Lista de limitaciones y decisiones que se aparten de esta especificación.

Priorizar los requisitos obligatorios y el flujo completo antes de implementar mejoras opcionales. No limitarse a generar una maqueta visual o datos hardcodeados.

## 15. Handoff para revisión con Codex

Una vez generado el proyecto, abrir su carpeta en Codex y proporcionar este documento junto al código fuente. Solicitud sugerida:

> Audita este proyecto React contra PROJECT_SPEC.md y la rúbrica académica. Inspecciona el código real y la configuración antes de proponer cambios. Verifica arquitectura, rutas, consumo HTTP, hooks, validaciones, manejo de errores, CRUD simulado, coherencia entre vistas, accesibilidad, responsive y preparación para Vercel. Ejecuta npm ci (si procede), lint, build y las pruebas disponibles; revisa la aplicación y la consola si cuentas con navegador. Identifica hallazgos por severidad, archivo y línea, explica cómo reproducirlos y estima la cobertura de cada criterio sin garantizar una nota. Distingue hechos comprobados de supuestos y pruebas pendientes. Primero entrega el informe; no modifiques archivos ni publiques cambios hasta que te autorice.

Prestar especial atención a falsos éxitos, IDs duplicados, actualizaciones perdidas al navegar, efectos con dependencias incorrectas, filtrado por usuario, errores HTTP ignorados, rutas profundas con 404 y documentación que afirme pruebas o despliegues inexistentes.

## 16. Checklist final del estudiante

- [ ] Comprendo la estructura y puedo explicar hooks, rutas y operaciones API.
- [ ] Las cuatro vistas obligatorias funcionan.
- [ ] CRUD y validaciones funcionan; comprendo la limitación de JSONPlaceholder.
- [ ] Revisé estados vacíos, errores y mensajes de éxito.
- [ ] Lint, build y pruebas de navegador revisados.
- [ ] Revisión con Codex completada y hallazgos críticos corregidos.
- [ ] Repositorio GitHub público con fuentes completos.
- [ ] Aplicación desplegada y accesible públicamente, incluidas rutas directas.
- [ ] Ambos enlaces verificados y pegados en Moodle.
- [ ] Guardé cambios y envié la tarea; comprobé el estado de entrega.

---
Documento de especificación y revisión, no evidencia de implementación. Las decisiones sobre nombre, estilo, arquitectura, rutas exactas, manejo de estado local y hosting son propuestas técnicas para satisfacer la actividad, no requisitos textuales adicionales del docente. No se ha generado ni probado código de la aplicación en esta etapa.
