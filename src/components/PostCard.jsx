import { Link } from 'react-router-dom'

/**
 * Tarjeta de publicación reutilizable.
 * Si no recibe onEdit/onDelete se muestra en modo solo lectura (detalle de usuario).
 */
export default function PostCard({ post, authorName, onEdit, onDelete, disabled = false }) {
  const hasActions = Boolean(onEdit || onDelete)

  return (
    <article className="card post-card">
      <div className="post-card__meta">
        {authorName ? (
          <Link to={`/users/${post.userId}`} className="post-card__author">
            {authorName}
          </Link>
        ) : (
          <span className="post-card__author">Autor #{post.userId}</span>
        )}
        {post.isLocal && (
          <span className="badge badge--new" title="Creada en esta sesión (simulada)">
            Nueva · local
          </span>
        )}
        {post.isEdited && (
          <span className="badge badge--edited" title="Editada en esta sesión (simulada)">
            Editada
          </span>
        )}
      </div>
      <h3 className="card__title post-card__title">{post.title}</h3>
      <p className="post-card__body">{post.body}</p>

      {hasActions && (
        <div className="post-card__actions">
          {onEdit && (
            <button
              type="button"
              className="btn btn--small btn--secondary"
              onClick={() => onEdit(post)}
              disabled={disabled}
            >
              Editar
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="btn btn--small btn--danger"
              onClick={() => onDelete(post)}
              disabled={disabled}
            >
              Eliminar
            </button>
          )}
        </div>
      )}
    </article>
  )
}
