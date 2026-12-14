/** Indicador de carga accesible. */
export default function Loading({ message = 'Cargando…' }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="loading__spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}
