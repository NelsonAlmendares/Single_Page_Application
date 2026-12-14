/**
 * Funciones puras para reconciliar las publicaciones remotas con los
 * cambios simulados de la sesión (altas, modificaciones y eliminaciones).
 */

/** Registro vacío de cambios locales. */
export const EMPTY_CHANGES = Object.freeze({
  created: [], // publicaciones nuevas (id local `local-...`), las más recientes primero
  updated: {}, // { [idOriginal]: publicaciónEditada }
  deleted: [], // ids originales eliminados
})

/**
 * Aplica el registro de cambios a una lista obtenida de la API.
 * Sirve tanto para GET /posts como para GET /posts?userId=:id.
 *
 * @param {Array} remotePosts publicaciones devueltas por la API
 * @param {object} changes registro de cambios de la sesión
 * @param {number} [userId] si se indica, solo se devuelven las publicaciones de ese autor
 */
export function reconcilePosts(remotePosts, changes, userId) {
  const deleted = new Set(changes.deleted)
  const remoteIds = new Set(remotePosts.map((post) => post.id))

  const remaining = remotePosts
    .filter((post) => !deleted.has(post.id))
    .map((post) => changes.updated[post.id] ?? post)

  // Publicaciones editadas que no venían en la respuesta: ocurre en el detalle
  // de un usuario cuando una publicación de otro autor se reasignó a él.
  const movedIn = Object.values(changes.updated).filter(
    (post) => !remoteIds.has(post.id) && !deleted.has(post.id),
  )

  const all = [...changes.created, ...remaining, ...movedIn]
  return userId === undefined ? all : all.filter((post) => post.userId === userId)
}

/**
 * Valida los datos del formulario de publicación.
 * Devuelve un objeto con los errores por campo (vacío si todo es válido).
 */
export function validatePost(values, users) {
  const errors = {}
  const userId = Number(values.userId)

  if (values.userId === '' || !Number.isInteger(userId) || !users.some((user) => user.id === userId)) {
    errors.userId = 'Selecciona un autor válido.'
  }
  if (values.title.trim() === '') {
    errors.title = 'El título es obligatorio y no puede contener solo espacios.'
  }
  if (values.body.trim() === '') {
    errors.body = 'El contenido es obligatorio y no puede contener solo espacios.'
  }

  return errors
}

/** Convierte el parámetro de ruta en un entero positivo, o null si no es válido. */
export function parsePositiveInt(value) {
  return /^[1-9]\d*$/.test(value ?? '') ? Number(value) : null
}
