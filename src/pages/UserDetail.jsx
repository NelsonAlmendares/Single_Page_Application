import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import PostCard from '../components/PostCard'
import Loading from '../components/Loading'
import Alert from '../components/Alert'
import EmptyState from '../components/EmptyState'
import { useFetch } from '../hooks/useFetch'
import { usePosts } from '../hooks/usePosts'
import { getPostsByUser, getUser } from '../services/api'
import { parsePositiveInt } from '../utils/posts'

function BackLink() {
  return (
    <Link to="/users" className="back-link">
      ← Volver a Usuarios
    </Link>
  )
}

/**
 * Detalle de usuario. Valida el parámetro de la ruta y monta el contenido con
 * `key={userId}`: al cambiar de usuario el estado se reinicia por completo y
 * nunca se muestran datos del usuario anterior.
 */
export default function UserDetail() {
  const { userId } = useParams()
  const id = parsePositiveInt(userId)

  if (id === null) {
    return (
      <div>
        <BackLink />
        <EmptyState
          title="Identificador de usuario no válido"
          message={`«${userId}» no es un identificador válido. Debe ser un número entero positivo.`}
        />
      </div>
    )
  }

  return <UserDetailContent key={id} userId={id} />
}

function UserDetailContent({ userId }) {
  const { reconcile } = usePosts()

  // GET /users/:id y GET /posts?userId=:id en paralelo.
  const fetchUserData = useCallback(
    (signal) =>
      Promise.all([getUser(userId, signal), getPostsByUser(userId, signal)]).then(
        ([user, posts]) => ({ user, posts }),
      ),
    [userId],
  )
  const { data, status, error, retry } = useFetch(fetchUserData)

  if (status === 'loading') {
    return (
      <div>
        <BackLink />
        <Loading message="Cargando usuario…" />
      </div>
    )
  }

  if (status === 'error') {
    // JSONPlaceholder responde 404 cuando el usuario no existe.
    if (error?.status === 404) {
      return (
        <div>
          <BackLink />
          <EmptyState
            title="Usuario no encontrado"
            message={`No existe un usuario con el identificador ${userId}.`}
          >
            <Link to="/users" className="btn btn--primary">
              Ver todos los usuarios
            </Link>
          </EmptyState>
        </div>
      )
    }

    return (
      <div>
        <BackLink />
        <Alert type="error" onRetry={retry}>
          No se pudieron cargar los datos. Intenta nuevamente.
        </Alert>
      </div>
    )
  }

  const { user } = data
  // Se aplican los cambios de la sesión (altas, ediciones, eliminaciones y cambios de autor).
  const posts = reconcile(Array.isArray(data.posts) ? data.posts : [], userId)

  return (
    <div>
      <BackLink />

      <section className="card user-profile" aria-labelledby="user-name">
        <div className="user-card__avatar user-card__avatar--large" aria-hidden="true">
          {user.name.charAt(0)}
        </div>
        <div>
          <h1 id="user-name">{user.name}</h1>
          <p className="muted">
            <span className="label">Correo:</span> <a href={`mailto:${user.email}`}>{user.email}</a>
          </p>
          <p className="muted">
            <span className="label">Empresa:</span> {user.company?.name ?? 'Sin empresa'}
          </p>
        </div>
      </section>

      <Alert type="info">
        API de demostración: los cambios se simulan y se mantienen en esta sesión.
      </Alert>

      <h2 className="section-title">
        Publicaciones de {user.name} <span className="muted">({posts.length})</span>
      </h2>

      {posts.length === 0 ? (
        <EmptyState title="Este usuario aún no tiene publicaciones">
          <Link to="/posts" className="btn btn--secondary">
            Ir a Publicaciones
          </Link>
        </EmptyState>
      ) : (
        <div className="post-list">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} authorName={user.name} />
          ))}
        </div>
      )}
    </div>
  )
}
