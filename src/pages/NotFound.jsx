import { Link } from 'react-router-dom'

/** Página para rutas inexistentes. */
export default function NotFound() {
  return (
    <section className="not-found">
      <p className="not-found__code" aria-hidden="true">404</p>
      <h1>Página no encontrada</h1>
      <p className="muted">La dirección que buscas no existe o fue movida.</p>
      <Link to="/" className="btn btn--primary">
        Volver al inicio
      </Link>
    </section>
  )
}
