import { Link, NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/users', label: 'Usuarios' },
  { to: '/posts', label: 'Publicaciones' },
]

/** Barra de navegación global. NavLink marca la sección activa (clase y aria-current). */
export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">
          <span className="navbar__logo" aria-hidden="true">P</span>
          PostHub
        </Link>
        <nav aria-label="Navegación principal">
          <ul className="navbar__links">
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => `navbar__link${isActive ? ' is-active' : ''}`}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
