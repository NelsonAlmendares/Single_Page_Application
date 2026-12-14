/** Pie de página global. */
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>PostHub · Proyecto académico con React y React Router</p>
        <p>
          Datos de{' '}
          <a href="https://jsonplaceholder.typicode.com" target="_blank" rel="noreferrer">
            JSONPlaceholder
          </a>{' '}
          (API de demostración)
        </p>
      </div>
    </footer>
  )
}
