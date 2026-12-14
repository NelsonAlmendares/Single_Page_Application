import { Link } from 'react-router-dom'

/** Tarjeta con los datos básicos de un usuario y enlace a su detalle. */
export default function UserCard({ user }) {
  return (
    <article className="card user-card">
      <div className="user-card__avatar" aria-hidden="true">
        {user.name.charAt(0)}
      </div>
      <div className="user-card__info">
        <h2 className="card__title">{user.name}</h2>
        <p className="muted">
          <span className="label">Correo:</span> <a href={`mailto:${user.email}`}>{user.email}</a>
        </p>
        <p className="muted">
          <span className="label">Empresa:</span> {user.company?.name ?? 'Sin empresa'}
        </p>
      </div>
      <Link
        to={`/users/${user.id}`}
        className="btn btn--secondary user-card__link"
        aria-label={`Ver publicaciones de ${user.name}`}
      >
        Ver publicaciones
      </Link>
    </article>
  )
}
