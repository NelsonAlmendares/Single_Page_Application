import { useMemo, useRef, useState } from 'react'
import PostCard from '../components/PostCard'
import PostForm from '../components/PostForm'
import ConfirmDialog from '../components/ConfirmDialog'
import Loading from '../components/Loading'
import Alert from '../components/Alert'
import EmptyState from '../components/EmptyState'
import { useFetch } from '../hooks/useFetch'
import { usePosts } from '../hooks/usePosts'
import { getUsers } from '../services/api'

const PAGE_SIZE = 12

/** Administración de publicaciones: listado, búsqueda, filtro y CRUD. */
export default function Posts() {
  const { posts, status, reloadPosts, createPost, updatePost, deletePost } = usePosts()
  const { data: users, status: usersStatus, retry: retryUsers } = useFetch(getUsers)

  // null | { type: 'create' } | { type: 'edit', post }
  const [formMode, setFormMode] = useState(null)
  const [postToDelete, setPostToDelete] = useState(null)
  const [isPending, setIsPending] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [deleteError, setDeleteError] = useState(null)
  const [feedback, setFeedback] = useState(null) // { type, message }
  const [query, setQuery] = useState('')
  const [authorFilter, setAuthorFilter] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  // Bloqueo inmediato contra dobles clics (el estado se actualiza en el siguiente render).
  const pendingRef = useRef(false)

  const authorNames = useMemo(
    () => new Map((users ?? []).map((user) => [user.id, user.name])),
    [users],
  )

  const normalizedQuery = query.trim().toLowerCase()
  const filteredPosts = posts.filter((post) => {
    const matchesAuthor = authorFilter === '' || post.userId === Number(authorFilter)
    const matchesQuery =
      normalizedQuery === '' ||
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.body.toLowerCase().includes(normalizedQuery)
    return matchesAuthor && matchesQuery
  })
  const visiblePosts = filteredPosts.slice(0, visibleCount)
  const usersReady = usersStatus === 'success'

  async function runExclusive(action) {
    if (pendingRef.current) return
    pendingRef.current = true
    setIsPending(true)
    try {
      await action()
    } finally {
      pendingRef.current = false
      setIsPending(false)
    }
  }

  function openCreate() {
    setFeedback(null)
    setSubmitError(null)
    setFormMode({ type: 'create' })
  }

  function openEdit(post) {
    setFeedback(null)
    setSubmitError(null)
    setFormMode({ type: 'edit', post })
  }

  function closeForm() {
    setSubmitError(null)
    setFormMode(null)
  }

  function handleSubmit(values) {
    runExclusive(async () => {
      setSubmitError(null)
      try {
        if (formMode.type === 'create') {
          await createPost(values)
          // La nueva publicación aparece primero: se limpian filtros que podrían ocultarla.
          setQuery('')
          setAuthorFilter('')
          setFeedback({ type: 'success', message: 'Publicación creada correctamente.' })
        } else {
          await updatePost(formMode.post, values)
          setFeedback({ type: 'success', message: 'Publicación actualizada correctamente.' })
        }
        setFormMode(null)
      } catch (error) {
        // Sin falso éxito: el formulario sigue abierto con los datos introducidos.
        setSubmitError(`${error.message} No se guardaron los cambios; intenta nuevamente.`)
      }
    })
  }

  function requestDelete(post) {
    setFeedback(null)
    setDeleteError(null)
    setPostToDelete(post)
  }

  function cancelDelete() {
    setDeleteError(null)
    setPostToDelete(null)
  }

  function confirmDelete() {
    runExclusive(async () => {
      try {
        await deletePost(postToDelete)
        if (formMode?.type === 'edit' && formMode.post.id === postToDelete.id) {
          setFormMode(null)
        }
        setPostToDelete(null)
        setFeedback({ type: 'success', message: 'Publicación eliminada correctamente.' })
      } catch (error) {
        setDeleteError(error.message)
      }
    })
  }

  return (
    <div>
      <header className="page-header">
        <div>
          <h1>Publicaciones</h1>
          <p className="muted">Crea, edita y elimina publicaciones de JSONPlaceholder.</p>
        </div>
        {status === 'success' && !formMode && (
          <button
            type="button"
            className="btn btn--primary"
            onClick={openCreate}
            disabled={!usersReady || isPending}
          >
            + Crear publicación
          </button>
        )}
      </header>

      <Alert type="info">
        API de demostración: los cambios se simulan y se mantienen en esta sesión. Las publicaciones
        nuevas solo existen localmente, por eso al editarlas o eliminarlas no se envía una petición
        al servidor (el ID no existe en JSONPlaceholder).
      </Alert>

      {feedback && (
        <Alert type={feedback.type} onClose={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      {usersStatus === 'error' && (
        <Alert type="error" onRetry={retryUsers}>
          No se pudieron cargar los autores. Sin ellos no es posible crear ni editar publicaciones.
        </Alert>
      )}

      {formMode && usersReady && (
        <PostForm
          key={formMode.type === 'edit' ? formMode.post.id : 'create'}
          users={users}
          initialPost={formMode.type === 'edit' ? formMode.post : null}
          onSubmit={handleSubmit}
          onCancel={closeForm}
          isSubmitting={isPending}
          submitError={submitError}
        />
      )}

      {status === 'loading' && <Loading message="Cargando publicaciones…" />}

      {status === 'error' && (
        <Alert type="error" onRetry={reloadPosts}>
          No se pudieron cargar los datos. Intenta nuevamente.
        </Alert>
      )}

      {status === 'success' && posts.length === 0 && (
        <EmptyState title="No hay publicaciones disponibles" message="Crea la primera publicación." />
      )}

      {status === 'success' && posts.length > 0 && (
        <>
          <div className="toolbar">
            <div className="form-field toolbar__search">
              <label htmlFor="post-search">Buscar</label>
              <input
                id="post-search"
                type="search"
                placeholder="Título o contenido"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setVisibleCount(PAGE_SIZE)
                }}
              />
            </div>
            <div className="form-field">
              <label htmlFor="author-filter">Autor</label>
              <select
                id="author-filter"
                value={authorFilter}
                onChange={(event) => {
                  setAuthorFilter(event.target.value)
                  setVisibleCount(PAGE_SIZE)
                }}
                disabled={!usersReady}
              >
                <option value="">Todos los autores</option>
                {(users ?? []).map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="muted toolbar__count" aria-live="polite">
              Mostrando {visiblePosts.length} de {filteredPosts.length} publicaciones
            </p>
          </div>

          {filteredPosts.length === 0 ? (
            <EmptyState
              title="Sin coincidencias"
              message="No hay publicaciones que coincidan con la búsqueda o el filtro."
            >
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => {
                  setQuery('')
                  setAuthorFilter('')
                }}
              >
                Limpiar filtros
              </button>
            </EmptyState>
          ) : (
            <div className="post-list">
              {visiblePosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  authorName={authorNames.get(post.userId)}
                  onEdit={openEdit}
                  onDelete={requestDelete}
                  disabled={isPending || !usersReady}
                />
              ))}
            </div>
          )}

          {visibleCount < filteredPosts.length && (
            <div className="load-more">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              >
                Mostrar más publicaciones
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={postToDelete !== null}
        title="¿Eliminar publicación?"
        message={postToDelete ? `Se eliminará «${postToDelete.title}».` : ''}
        error={deleteError ? `${deleteError} La publicación no se eliminó.` : null}
        confirmLabel="Sí, eliminar"
        busyLabel="Eliminando…"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        busy={isPending}
      />
    </div>
  )
}
