import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  // Déjà connecté ? -> tableau de bord
  if (user) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErreur('')
    setEnvoi(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setErreur(
        err.response?.data?.errors?.email?.[0] ||
        err.response?.data?.message ||
        'Impossible de contacter le serveur. Vérifiez que "php artisan serve" est lancé.'
      )
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>🐄 Suivi des élevages</h1>
        <p className="sous-titre">Connectez-vous à votre espace</p>

        {erreur && <div className="alerte alerte-erreur">{erreur}</div>}

        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>

        <label>
          Mot de passe
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>

        <button className="btn btn-primaire" disabled={envoi}>
          {envoi ? 'Connexion...' : 'Se connecter'}
        </button>

        <p className="lien-bas">
          Pas encore de compte ? <Link to="/register">Créer un compte</Link>
        </p>
      </form>
    </div>
  )
}