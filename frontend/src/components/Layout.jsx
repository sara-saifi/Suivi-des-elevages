import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { user, logout, estAdmin } = useAuth()
  const navigate = useNavigate()

  const deconnexion = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">🐄 Suivi des élevages</div>

        <nav>
          <NavLink to="/" end>📊 Tableau de bord</NavLink>
          <NavLink to="/elevages">🏡 Élevages</NavLink>
          <NavLink to="/animaux">🐑 Animaux</NavLink>
          <NavLink to="/traitements">💉 Santé</NavLink>
          <NavLink to="/alimentations">🌾 Alimentation</NavLink>
          <NavLink to="/reproductions">🍼 Reproduction</NavLink>
          <NavLink to="/productions">🥛 Production</NavLink>
          {estAdmin && <NavLink to="/admin">⚙️ Administration</NavLink>}
        </nav>

        <div className="sidebar-bas">
          <div className="utilisateur">
            <strong>{user.name}</strong>
            <span>{estAdmin ? 'Administrateur' : 'Éleveur'}</span>
          </div>
          <button className="btn btn-secondaire" onClick={deconnexion}>
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="contenu">
        <Outlet />
      </main>
    </div>
  )
}