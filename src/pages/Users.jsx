import { useState } from 'react'
import UserCard from '../components/UserCard'
import Loading from '../components/Loading'
import Alert from '../components/Alert'
import EmptyState from '../components/EmptyState'
import { useFetch } from '../hooks/useFetch'
import { getUsers } from '../services/api'

/** Directorio de usuarios (GET /users) con búsqueda local. */
export default function Users() {
  const { data: users, status, retry } = useFetch(getUsers)
  const [query, setQuery] = useState('')

  const normalizedQuery = query.trim().toLowerCase()
  const filteredUsers = (users ?? []).filter((user) =>
    [user.name, user.email, user.company?.name ?? '']
      .some((field) => field.toLowerCase().includes(normalizedQuery)),
  )

  return (
    <div>
      <header className="page-header">
        <div>
          <h1>Usuarios</h1>
          <p className="muted">Directorio de usuarios obtenido de JSONPlaceholder.</p>
        </div>
      </header>

      {status === 'loading' && <Loading message="Cargando usuarios…" />}

      {status === 'error' && (
        <Alert type="error" onRetry={retry}>
          No se pudieron cargar los datos. Intenta nuevamente.
        </Alert>
      )}

      {status === 'success' && users.length === 0 && (
        <EmptyState title="No hay usuarios disponibles" message="La API no devolvió usuarios." />
      )}

      {status === 'success' && users.length > 0 && (
        <>
          <div className="toolbar">
            <div className="form-field toolbar__search">
              <label htmlFor="user-search">Buscar usuario</label>
              <input
                id="user-search"
                type="search"
                placeholder="Nombre, correo o empresa"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <p className="muted toolbar__count" aria-live="polite">
              {filteredUsers.length} de {users.length} usuarios
            </p>
          </div>

          {filteredUsers.length === 0 ? (
            <EmptyState
              title="Sin coincidencias"
              message={`No hay usuarios que coincidan con «${query.trim()}».`}
            >
              <button type="button" className="btn btn--secondary" onClick={() => setQuery('')}>
                Limpiar búsqueda
              </button>
            </EmptyState>
          ) : (
            <div className="grid">
              {filteredUsers.map((user) => (
                <UserCard key={user.id} user={user} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
