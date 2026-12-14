/** Mensaje amigable cuando no hay datos que mostrar. `children` permite añadir una acción. */
export default function EmptyState({ title, message, children }) {
  return (
    <div className="empty-state">
      <p className="empty-state__title">{title}</p>
      {message && <p className="empty-state__message">{message}</p>}
      {children}
    </div>
  )
}
