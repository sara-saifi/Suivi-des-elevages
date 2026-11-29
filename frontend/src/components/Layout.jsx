import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Home, Warehouse, BriefcaseMedical, Leaf, BarChart3, Baby,
  ShieldCheck, LogOut, Menu, X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { IconeLogo } from './Logo'
import './Layout.css'

// Icône vache (contour) pour le menu
function IconeVacheMenu() {
  return (
    <svg width="22" height="22" viewBox="0 0 32 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M3 8.2C3 7 4 6 5.2 6h1.3l1-1.8L8.6 6h13.6c2.6 0 4.7 1.6 5.5 3.9l1.6.3c.8.2 1.3.9 1.3 1.7v1c0 .6-.5 1.1-1.1 1.1h-1.1V21h-2.4v-4.6h-1.6V21h-2.4v-5.3H12V21H9.6v-4.6H8V21H5.6v-7.8C4 12.6 3 11 3 9.4z" />
    </svg>
  )
}

const LIENS = [
  { vers: '/', texte: 'Tableau de bord', icone: <Home size={21} />, fin: true },
  { vers: '/elevages', texte: 'Élevages', icone: <Warehouse size={21} /> },
  { vers: '/animaux', texte: 'Animaux', icone: <IconeVacheMenu /> },
  { vers: '/traitements', texte: 'Santé & Traitements', icone: <BriefcaseMedical size={21} /> },
  { vers: '/alimentations', texte: 'Alimentation', icone: <Leaf size={21} /> },
  { vers: '/reproductions', texte: 'Reproduction', icone: <Baby size={21} /> },
  { vers: '/productions', texte: 'Production', icone: <BarChart3 size={21} /> },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOuvert, setMenuOuvert] = useState(false)

  const seDeconnecter = async () => {
    try {
      await logout()
    } finally {
      navigate('/login')
    }
  }

  const initiale = (user?.name || '?').charAt(0).toUpperCase()

  return (
    <div className={`app ${menuOuvert ? 'menu-ouvert' : ''}`}>
      {/* ===== Menu latéral ===== */}
      <aside className="sidebar">
        <div className="sidebar-haut">
          <NavLink to="/" className="sidebar-logo" onClick={() => setMenuOuvert(false)}>
            <span className="sidebar-logo-icone"><IconeLogo taille={32} /></span>
            AgriTrack
          </NavLink>
          <button className="sidebar-fermer" onClick={() => setMenuOuvert(false)} aria-label="Fermer le menu">
            <X size={22} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {LIENS.map((l) => (
            <NavLink
              key={l.vers}
              to={l.vers}
              end={l.fin}
              className={({ isActive }) => `sidebar-lien ${isActive ? 'actif' : ''}`}
              onClick={() => setMenuOuvert(false)}
            >
              {l.icone}
              <span>{l.texte}</span>
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `sidebar-lien ${isActive ? 'actif' : ''}`}
              onClick={() => setMenuOuvert(false)}
            >
              <ShieldCheck size={21} />
              <span>Administration</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-bas">
          <div className="sidebar-user">
            <span className="sidebar-avatar">{initiale}</span>
            <div>
              <strong>{user?.name}</strong>
              <small>{user?.role === 'admin' ? 'Administrateur' : 'Éleveur'}</small>
            </div>
          </div>
          <button className="sidebar-lien sidebar-deconnexion" onClick={seDeconnecter}>
            <LogOut size={21} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Fond sombre derrière le menu (téléphone) */}
      <div className="sidebar-voile" onClick={() => setMenuOuvert(false)} />

      {/* ===== Contenu de la page ===== */}
      <main className="contenu">
        <button className="burger" onClick={() => setMenuOuvert(true)} aria-label="Ouvrir le menu">
          <Menu size={22} />
        </button>
        <Outlet />
      </main>
    </div>
  )
}