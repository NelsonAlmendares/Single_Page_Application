const TITLES = {
  success: 'Éxito',
  error: 'Error',
  info: 'Aviso',
}

/**
 * Mensaje de estado. Los errores usan role="alert" (se anuncian de inmediato);
 * los éxitos y avisos usan role="status". El texto del título evita depender solo del color.
 */
export default function Alert({ type = 'info', children, onRetry, onClose }) {
  const role = type === 'error' ? 'alert' : 'status'

  return (
    <div className={`alert alert--${type}`} role={role}>
      <div className="alert__content">
        <strong className="alert__title">{TITLES[type]}:</strong> {children}
      </div>
      {(onRetry || onClose) && (
        <div className="alert__actions">
          {onRetry && (
            <button type="button" className="btn btn--small btn--secondary" onClick={onRetry}>
              Reintentar
            </button>
          )}
          {onClose && (
            <button
              type="button"
              className="btn btn--small btn--ghost"
              onClick={onClose}
              aria-label="Cerrar mensaje"
            >
              ✕
            </button>
          )}
        </div>
      )}
    </div>
  )
}
