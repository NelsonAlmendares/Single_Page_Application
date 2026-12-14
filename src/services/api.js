/**
 * Capa de acceso a la API JSONPlaceholder.
 * Centraliza la URL base, el manejo de respuestas HTTP y los errores,
 * para que los componentes no tengan que repetir esta lógica.
 */
export const BASE_URL = 'https://jsonplaceholder.typicode.com'

/** Error con un mensaje legible para la interfaz y el código HTTP (0 = sin conexión). */
export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** Indica si un error proviene de cancelar la petición con AbortController. */
export function isAbortError(error) {
  return error?.name === 'AbortError'
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const options = { method, signal }

  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json; charset=UTF-8' }
    options.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, options)
  } catch (error) {
    // Una cancelación no es un fallo: se propaga tal cual para poder ignorarla.
    if (isAbortError(error)) throw error
    throw new ApiError('No se pudo conectar con el servidor. Revisa tu conexión a internet.', 0)
  }

  if (!response.ok) {
    throw new ApiError(`El servidor respondió con un error (HTTP ${response.status}).`, response.status)
  }

  // Algunas respuestas (por ejemplo DELETE) pueden venir sin cuerpo.
  const text = await response.text()
  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    throw new ApiError('La respuesta del servidor no tiene un formato válido.', response.status)
  }
}

// ---------- Usuarios ----------
export function getUsers(signal) {
  return request('/users', { signal })
}

export function getUser(userId, signal) {
  return request(`/users/${userId}`, { signal })
}

// ---------- Publicaciones ----------
export function getPosts(signal) {
  return request('/posts', { signal })
}

export function getPostsByUser(userId, signal) {
  return request(`/posts?userId=${encodeURIComponent(userId)}`, { signal })
}

/** POST /posts: crea una publicación. `post` = { userId, title, body }. */
export function createPost(post) {
  return request('/posts', { method: 'POST', body: post })
}

/** PUT /posts/:id: reemplaza la publicación completa { id, userId, title, body }. */
export function updatePost(post) {
  return request(`/posts/${post.id}`, { method: 'PUT', body: post })
}

/** DELETE /posts/:id: elimina una publicación. No se depende del cuerpo de la respuesta. */
export async function deletePost(postId) {
  await request(`/posts/${postId}`, { method: 'DELETE' })
}
