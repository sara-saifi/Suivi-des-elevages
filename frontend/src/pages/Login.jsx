import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import FondAuth from '../components/FondAuth'
import './Login.css'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [voirMdp, setVoirMdp] = useState(false)
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  // Déjà connecté ? -> tableau de bord
  if (user) return <Navigate to="/" replace />

  const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErreur('')
    setEnvoi(true)
    try {
      // true = la connexion reste mémorisée
      await login(form.email, form.password, true)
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
    <div className="login">
      {/* Photo, vague verte, logo et tuiles (commun avec l'inscription) */}
      <FondAuth />

      {/* ===== Carte de connexion ===== */}
      <section className="login-droite">
        <form className="login-carte" onSubmit={handleSubmit}>
          <svg className="login-feuilles" viewBox="0 0 120 100" aria-hidden="true">
            <path d="M62 92C62 50 86 16 118 4 118 46 96 80 62 92Z" fill="#4CAF3A" />
            <path d="M68 86C82 60 98 34 115 10" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.7" />
            <path d="M56 60C40 34 16 24 0 28 10 50 32 62 56 60Z" fill="#7BC94A" />
          </svg>

          <h2>Connexion</h2>
          <p className="login-sous-titre">Accédez à votre espace AgriTrack</p>

          {erreur && <div className="login-erreur" role="alert">{erreur}</div>}

          <label className="champ">
            <span className="sr-only">Email</span>
            <Mail size={21} aria-hidden="true" />
            <input type="email" name="email" placeholder="Email"
              value={form.email} onChange={changer} required autoFocus />
          </label>

          <label className="champ">
            <span className="sr-only">Mot de passe</span>
            <Lock size={21} aria-hidden="true" />
            <input type={voirMdp ? 'text' : 'password'} name="password" placeholder="Mot de passe"
              value={form.password} onChange={changer} required />
            <button type="button" className="champ-oeil" onClick={() => setVoirMdp(!voirMdp)}
              aria-label={voirMdp ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
              {voirMdp ? <EyeOff size={21} /> : <Eye size={21} />}
            </button>
          </label>

          <button className="btn-connexion" disabled={envoi}>
            {envoi ? 'Connexion…' : <>Se connecter <ArrowRight size={22} aria-hidden="true" /></>}
          </button>

          <hr className="login-separateur" />

          <p className="login-bas">
            Vous n'avez pas encore de compte ? <Link to="/register">Créer un compte</Link>
          </p>
        </form>
      </section>
    </div>
  )
}