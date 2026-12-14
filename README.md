# PostHub

Aplicación web hecha con **React** que consume la API pública
[JSONPlaceholder](https://jsonplaceholder.typicode.com) para consultar usuarios y administrar
publicaciones (crear, editar y eliminar), con rutas, formularios validados y hooks.

> Proyecto académico individual: «API JSONPlaceholder con React».

## Enlaces de entrega

| Recurso | URL |
|---|---|
| Aplicación en producción (Vercel) | https://single-page-application-seven.vercel.app/ |
| Repositorio GitHub | https://github.com/NelsonAlmendares/Single_Page_Application |

## Objetivo académico

Desarrollar una aplicación con React.js que consuma una API REST aplicando: consumo HTTP (GET, POST,
PUT, DELETE), navegación con React Router, formularios controlados con validación, hooks
(`useState`, `useEffect`, `useContext`, hooks propios) y componentes reutilizables.

## Tecnologías y versiones instaladas

| Paquete | Versión | Uso |
|---|---|---|
| react / react-dom | 19.3.1 | Interfaz |
| react-router-dom | 7.18.7 | Rutas (`BrowserRouter`, `Routes`, `NavLink`, `useParams`) |
| vite | 8.4.2 | Servidor de desarrollo y compilación |
| @vitejs/plugin-react | 6.3.1 | Soporte de JSX / Fast Refresh |
| eslint + @eslint/js | 10.17.0 / 10.0.1 | Análisis estático |
| eslint-plugin-react-hooks | 7.1.1 | Reglas de hooks |
| eslint-plugin-react-refresh | 0.5.8 | Reglas de Fast Refresh |
| globals | 17.15.0 | Variables globales para ESLint |

Peticiones HTTP con **Fetch API** nativa (sin axios). Estilos con **CSS convencional** y variables CSS.
Sin librerías de UI ni de iconos.

## Requisitos

- **Node.js** `^20.19.0` o `>=22.12.0` (requisito de Vite 8). Probado con Node 22.15.0.
- **npm** 10 o superior. Probado con npm 10.9.2.

## Instalación y ejecución

```bash
npm ci          # instala exactamente lo del package-lock.json (o npm install)
npm run dev     # servidor de desarrollo en http://localhost:5173
```

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run lint` | Ejecuta ESLint sobre el proyecto |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve `dist/` localmente (http://localhost:4173) para probar la build |

## Estructura

```text
├── public/favicon.svg
├── src/
│   ├── components/      # Componentes reutilizables (reciben props y callbacks)
│   │   ├── Navbar.jsx        Navegación global con sección activa (NavLink)
│   │   ├── Footer.jsx        Pie de página
│   │   ├── UserCard.jsx      Tarjeta de usuario + enlace «Ver publicaciones»
│   │   ├── PostCard.jsx      Tarjeta de publicación (con acciones o solo lectura)
│   │   ├── PostForm.jsx      Formulario controlado para crear y editar
│   │   ├── ConfirmDialog.jsx Confirmación de eliminación (<dialog> nativo)
│   │   ├── Loading.jsx       Indicador de carga
│   │   ├── Alert.jsx         Mensajes de éxito / error / aviso
│   │   └── EmptyState.jsx    Mensaje cuando no hay datos
│   ├── pages/           # Vistas asociadas a rutas
│   │   ├── Home.jsx, Users.jsx, Posts.jsx, UserDetail.jsx, NotFound.jsx
│   ├── context/
│   │   ├── PostsContext.js   createContext
│   │   └── PostsProvider.jsx Estado compartido de publicaciones y CRUD
│   ├── hooks/
│   │   ├── usePosts.js       Acceso al contexto de publicaciones
│   │   └── useFetch.js       GET con estados loading/success/error, reintento y AbortController
│   ├── services/api.js  # URL base, manejo HTTP y funciones de la API
│   ├── utils/posts.js   # Reconciliación de cambios, validación, parseo de IDs
│   ├── styles/global.css
│   ├── App.jsx          # Layout y rutas
│   └── main.jsx         # Punto de entrada (StrictMode, BrowserRouter, PostsProvider)
├── index.html
├── eslint.config.js
├── vite.config.js
├── vercel.json          # Fallback SPA para rutas profundas
└── package.json / package-lock.json
```

## Rutas

| Ruta | Página | Contenido |
|---|---|---|
| `/` | Home | Bienvenida, accesos a Usuarios y Publicaciones, información de la API |
| `/users` | Users | Directorio (nombre, correo, empresa) con búsqueda |
| `/users/:userId` | UserDetail | Datos del usuario y solo sus publicaciones |
| `/posts` | Posts | Listado con búsqueda, filtro por autor, «Mostrar más» y CRUD |
| `*` | NotFound | 404 con enlace al inicio |

## Endpoints utilizados

Base: `https://jsonplaceholder.typicode.com` (definida en `src/services/api.js`).

| Método | Ruta | Dónde |
|---|---|---|
| GET | `/users` | Usuarios; autores en Publicaciones |
| GET | `/users/:id` | Detalle de usuario |
| GET | `/posts` | Carga inicial del estado compartido (`PostsProvider`) |
| GET | `/posts?userId=:id` | Detalle de usuario |
| POST | `/posts` | Crear publicación |
| PUT | `/posts/:id` | Editar publicación original (representación completa) |
| DELETE | `/posts/:id` | Eliminar publicación original |

Todas las peticiones verifican `response.ok`, distinguen errores de red y HTTP, y las lecturas se
cancelan con `AbortController` al desmontar el componente (evita respuestas obsoletas y el doble
montaje de `StrictMode`). El cuerpo de DELETE no se usa.

## CRUD simulado: cómo funciona y por qué

JSONPlaceholder **no guarda** realmente las escrituras: responde como si lo hiciera, pero un GET
posterior devuelve los datos originales, y POST devuelve casi siempre el id `101`. PostHub no oculta
esto (hay un aviso visible en Publicaciones y en el detalle) y lo resuelve así:

1. **Estado compartido** (`PostsProvider`): guarda por separado
   - `remotePosts`: la respuesta de `GET /posts`, sin modificar;
   - `changes`: un registro de la sesión con `created` (altas), `updated` (ediciones por id) y
     `deleted` (ids eliminados).
2. La lista visible se calcula con `reconcilePosts(remotePosts, changes)` (`src/utils/posts.js`).
   Como el registro está separado de los datos remotos, **un GET posterior nunca sobrescribe los
   cambios** del usuario.
3. **Detalle de usuario**: hace su propio `GET /posts?userId=:id` y aplica el mismo registro con
   `reconcile(lista, userId)`. Así, si se cambia el autor de una publicación, desaparece del usuario
   anterior y aparece en el nuevo.
4. **Crear**: se ejecuta el `POST` real; solo si responde bien se añade la publicación con un **id
   local único** `local-<crypto.randomUUID()>` (el id que devuelve la API se guarda aparte en
   `apiId`, pero no se usa como clave).
5. **Editar / eliminar una publicación original** (ids 1–100): se ejecuta el `PUT` / `DELETE` real
   y, solo si responde bien, se actualiza el registro.
6. **Editar / eliminar una publicación creada en la sesión**: se hace **solo en el estado local**,
   sin petición. Motivo: ese recurso no existe en el servidor simulado (al probarlo, un `PUT /posts/101`
   respondió con error HTTP 404), así que enviar la petición sería inválido. Las tarjetas de estas publicaciones
   muestran la etiqueta «Nueva · local»; las originales editadas, «Editada».
7. **Sin falsos éxitos**: si una petición falla, se muestra el error, se conservan los datos
   anteriores y el formulario mantiene lo escrito para reintentar.

### Persistencia

Los cambios se conservan **en memoria durante la sesión** (mientras navegas por la aplicación).
**Al recargar la página se vuelve a los datos originales de la API**; no se usa `localStorage`, por lo
que no hay nada que restablecer manualmente: recargar es el «reinicio».

## Formularios y validación

- Formulario controlado (`useState`) reutilizado para crear y editar, con `<label>` asociados.
- Autor obligatorio: el valor del selector se convierte a número y se comprueba que exista en la
  lista de usuarios.
- Título y contenido obligatorios, validados con `trim()` (se rechazan cadenas de solo espacios).
  No se depende del `required` del navegador (`noValidate`). Sin límites de longitud.
- Errores junto a cada campo (`aria-invalid`, `aria-describedby`) y foco en el primer campo inválido.
  Si la validación falla no se hace ninguna petición.
- Mientras hay una operación pendiente los botones se deshabilitan y un `useRef` bloquea dobles
  clics, evitando operaciones duplicadas o simultáneas.
- Eliminar requiere confirmación en un diálogo; cancelar no modifica nada.
- Mensajes: «Publicación creada/actualizada/eliminada correctamente», «No hay publicaciones
  disponibles», «Este usuario aún no tiene publicaciones», «No se pudieron cargar los datos.
  Intenta nuevamente». Éxitos con `role="status"`, errores con `role="alert"`.

## Pruebas realizadas

Ejecutadas localmente el 2026-12-13 (Node 22.15.0, Windows 11, Chrome) sobre `npm run preview`:

| ID | Prueba | Resultado |
|---|---|---|
| T01 | Navegación por menú sin recarga | ✅ Verificado (no hubo recarga completa) |
| T02 | Usuarios: GET /users, nombre/correo/empresa | ✅ 10 usuarios |
| T03 | Detalle de usuario solo con sus publicaciones | ✅ |
| T04 | Publicaciones: GET /posts | ✅ 100 publicaciones |
| T05 | Crear con datos válidos | ✅ POST 201, tarjeta y mensaje |
| T06 | Crear dos publicaciones | ✅ Ambas visibles, ids locales distintos |
| T07 | Campos vacíos / solo espacios | ✅ Errores visibles, ninguna petición |
| T08 | Editar publicación original | ✅ PUT /posts/1 → 200 |
| T09 | Eliminar publicación original | ✅ Confirmación + DELETE /posts/2 → 200 |
| T10 | Editar/eliminar publicación nueva | ✅ Cambio local, sin peticiones |
| T11 | Cancelar eliminación | ✅ Datos intactos |
| T12 | Detalle tras CRUD | ✅ Cambios coherentes |
| T13 | Cambiar autor | ✅ Post 1 pasó de usuario 1 a usuario 2 |
| T15 | Error de red / HTTP 500 simulado | ✅ Mensaje, reintento, sin falso éxito, datos conservados |
| T16 | `/users/999`, `/users/abc`, ruta inexistente | ✅ Estados distintos con regreso |
| T17 | Doble clic en «Crear» | ✅ Un solo POST |
| T18 | Móvil (360 px) | ✅ Sin desbordamiento horizontal |
| T19 | `npm run lint` y `npm run build` | ✅ Sin errores |
| T20 | `npm run preview` y consola | ✅ Sin errores de la aplicación en consola |
| T22 | Recargar tras CRUD | ✅ Vuelve a los datos originales (política documentada) |
| T14 | Sin publicaciones | ⚠️ Probado solo por código (todos los usuarios de la API tienen posts; puede reproducirse eliminando las 10 publicaciones de un usuario) |
| T21 | URL desplegada y recarga de rutas profundas | ✅ `/users/1`, `/posts` y rutas inexistentes responden 200 en Vercel; app funcional sin errores de consola |

Para simular errores: DevTools → Network → «Offline» (o bloquear `jsonplaceholder.typicode.com`) y
navegar a Usuarios o Publicaciones; luego quitar el bloqueo y pulsar «Reintentar».

Nota: al abrir `/users/999` el navegador registra en la consola la respuesta HTTP 404 de la red;
es el comportamiento esperado de la API, no un error de la aplicación.

## Despliegue

### GitHub

```bash
git init
git add .
git commit -m "Build PostHub React application"
git branch -M main
git remote add origin <URL_REAL_DEL_REPOSITORIO>
git push -u origin main
```

`.gitignore` ya excluye `node_modules` y `dist`. No hay secretos ni variables de entorno.

### Vercel

1. En Vercel: **Add New → Project → Import** el repositorio de GitHub.
2. Framework: **Vite**. Build command: `npm run build`. Output directory: `dist`.
3. No se necesitan variables de entorno.
4. `vercel.json` redirige todas las rutas a `index.html`, para que recargar `/users/1` o `/posts`
   no produzca un 404 del hosting.
5. Tras desplegar, abrir la URL en una ventana privada y recargar `/users/1` y `/posts`.

## Limitaciones

- Los cambios no persisten al recargar (limitación de la API; decisión de mantenerlo en memoria).
- Las publicaciones creadas no existen en el servidor, por eso se editan y eliminan solo localmente.
- La búsqueda y el filtro son locales sobre los datos ya cargados.
