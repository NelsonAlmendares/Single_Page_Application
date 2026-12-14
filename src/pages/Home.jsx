import { Link } from 'react-router-dom'
import { usePosts } from '../hooks/usePosts'

/** Página de inicio: bienvenida y acceso a las secciones principales. */
export default function Home() {
  const { posts, status } = usePosts()

  return (
    <div className="home">
      <section className="hero">
        <p className="hero__eyebrow">PostHub</p>
        <h1>Bienvenido a PostHub</h1>
        <p className="hero__lead">
          Una aplicación hecha con React para explorar usuarios y administrar publicaciones
          consumiendo la API pública JSONPlaceholder. Practica rutas, formularios, hooks y
          operaciones CRUD desde una interfaz clara.
        </p>
      </section>

      <section className="home__sections" aria-label="Secciones">
        <Link to="/users" className="card section-card">
          <h2 className="card__title">Usuarios</h2>
          <p>Consulta el directorio de usuarios con su correo y empresa, y revisa sus publicaciones.</p>
          <span className="section-card__cta" aria-hidden="true">
            Ir a Usuarios →
          </span>
        </Link>
        <Link to="/posts" className="card section-card">
          <h2 className="card__title">Publicaciones</h2>
          <p>Crea, edita y elimina publicaciones con validación y mensajes de confirmación.</p>
          <p className="section-card__stat">
            {status === 'success'
              ? `${posts.length} publicaciones disponibles en esta sesión`
              : status === 'loading'
                ? 'Cargando publicaciones…'
                : 'No se pudieron cargar las publicaciones'}
          </p>
          <span className="section-card__cta" aria-hidden="true">
            Ir a Publicaciones →
          </span>
        </Link>
      </section>

      <section className="card api-info">
        <h2 className="card__title">Sobre la API</h2>
        <p>
          <a href="https://jsonplaceholder.typicode.com" target="_blank" rel="noreferrer">
            JSONPlaceholder
          </a>{' '}
          es una API REST gratuita para pruebas. Esta aplicación usa sus recursos{' '}
          <code>/users</code> y <code>/posts</code> con los métodos GET, POST, PUT y DELETE.
        </p>
        <p className="muted">
          Importante: la API es simulada y no guarda realmente los cambios. PostHub los conserva
          en memoria mientras navegas; al recargar la página se vuelve a los datos originales.
        </p>
      </section>
    </div>
  )
}
