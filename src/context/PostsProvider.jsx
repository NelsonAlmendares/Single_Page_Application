import { useCallback, useEffect, useMemo, useState } from 'react'
import { PostsContext } from './PostsContext'
import * as api from '../services/api'
import { EMPTY_CHANGES, reconcilePosts } from '../utils/posts'

/**
 * Fuente única de verdad para las publicaciones.
 *
 * - `remotePosts`: lo que devolvió GET /posts (nunca se modifica localmente).
 * - `changes`: registro de altas, ediciones y eliminaciones de esta sesión.
 *
 * La lista visible se calcula combinando ambas cosas, así un nuevo GET
 * (reintento o detalle de usuario) nunca sobrescribe los cambios del usuario.
 * Los datos viven en memoria: al recargar la página se vuelve a los datos de la API.
 */
export default function PostsProvider({ children }) {
  const [remotePosts, setRemotePosts] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'success' | 'error'
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [changes, setChanges] = useState(EMPTY_CHANGES)

  // Carga inicial de GET /posts (y cada reintento).
  useEffect(() => {
    const controller = new AbortController()

    api
      .getPosts(controller.signal)
      .then((data) => {
        setRemotePosts(Array.isArray(data) ? data : [])
        setStatus('success')
      })
      .catch((err) => {
        if (api.isAbortError(err)) return
        setError(err)
        setStatus('error')
      })

    // Cancela la petición si el componente se desmonta (o en el doble montaje de StrictMode).
    return () => controller.abort()
  }, [attempt])

  const reloadPosts = useCallback(() => {
    setStatus('loading')
    setError(null)
    setAttempt((value) => value + 1)
  }, [])

  /** Crea una publicación: primero POST real; solo si responde bien se añade al estado. */
  const createPost = useCallback(async ({ userId, title, body }) => {
    const response = await api.createPost({ userId, title, body })
    const newPost = {
      // JSONPlaceholder devuelve casi siempre id 101, por eso usamos un id local único.
      id: `local-${crypto.randomUUID()}`,
      apiId: response?.id ?? null,
      userId,
      title,
      body,
      isLocal: true,
    }
    setChanges((prev) => ({ ...prev, created: [newPost, ...prev.created] }))
    return newPost
  }, [])

  /**
   * Edita una publicación.
   * - Original: PUT real y, si responde bien, se registra la edición.
   * - Local: no existe en el servidor simulado (un PUT a /posts/101 fallaría),
   *   así que se edita solo en el estado de la sesión.
   */
  const updatePost = useCallback(async (post, { userId, title, body }) => {
    const updated = { ...post, userId, title, body }

    if (post.isLocal) {
      setChanges((prev) => ({
        ...prev,
        created: prev.created.map((item) => (item.id === post.id ? updated : item)),
      }))
      return updated
    }

    await api.updatePost({ id: post.id, userId, title, body })
    const edited = { ...updated, isEdited: true }
    setChanges((prev) => ({ ...prev, updated: { ...prev.updated, [post.id]: edited } }))
    return edited
  }, [])

  /**
   * Elimina una publicación.
   * - Original: DELETE real y, si responde bien, se registra la eliminación.
   * - Local: se elimina solo del estado de la sesión (no existe en el servidor).
   */
  const deletePost = useCallback(async (post) => {
    if (post.isLocal) {
      setChanges((prev) => ({
        ...prev,
        created: prev.created.filter((item) => item.id !== post.id),
      }))
      return
    }

    await api.deletePost(post.id)
    setChanges((prev) => {
      const { [post.id]: _removed, ...restUpdated } = prev.updated
      return { ...prev, updated: restUpdated, deleted: [...prev.deleted, post.id] }
    })
  }, [])

  /** Aplica los cambios de la sesión a una lista remota (p. ej. GET /posts?userId=:id). */
  const reconcile = useCallback(
    (remoteList, userId) => reconcilePosts(remoteList, changes, userId),
    [changes],
  )

  const posts = useMemo(() => reconcilePosts(remotePosts, changes), [remotePosts, changes])

  const value = useMemo(
    () => ({ posts, status, error, reloadPosts, createPost, updatePost, deletePost, reconcile }),
    [posts, status, error, reloadPosts, createPost, updatePost, deletePost, reconcile],
  )

  return <PostsContext.Provider value={value}>{children}</PostsContext.Provider>
}
