import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { User, Phone, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import FondAuth from '../components/FondAuth'
import './Login.css'
import './Register.css'

export default function Register() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    telephone: '',
    email: '',
    password: '',
    password_confirmation: '',
  })
  const [voirMdp, setVoirMdp] = useState(false)
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  // Déjà connecté ? -> tableau de bord
  if (user) return <Navigate to="/" replace />

  const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErreur('')

    // Vérifications rapides avant d'appeler l'API
    if (form.password.length < 8) {
      setErreur('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (form.password !== form.password_confirmation) {
      setErreur('Les deux mots de passe ne sont pas identiques.')
      return
    }

    setEnvoi(true)
    try {
      // 1) Création du compte
      await api.post('/register', form)
      // 2) Connexion automatique avec le même email / mot de passe
      await login(form.email, form.password, true)
      navigate('/')
    } catch (err) {
      const erreurs = err.response?.data?.errors
      setErreur(
        (erreurs && Object.values(erreurs)[0]?.[0]) ||
        err.response?.data?.message ||
        'Impossible de contacter le serveur. Vérifiez que "php artisan serve" est lancé.'
      )
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="login inscription">
      <FondAuth />

      {/* ===== Partie droite : carte d'inscription ===== */}
      <section className="login-droite">
        <form className="login-carte" onSubmit={handleSubmit}>
          <svg className="login-feuilles" viewBox="0 0 120 100" aria-hidden="true">
            <path d="M62 92C62 50 86 16 118 4 118 46 96 80 62 92Z" fill="#4CAF3A" />
            <path d="M68 86C82 60 98 34 115 10" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.7" />
            <path d="M56 60C40 34 16 24 0 28 10 50 32 62 56 60Z" fill="#7BC94A" />
          </svg>

          <h2>Inscription</h2>
          <p className="login-sous-titre">Créez votre espace AgriTrack</p>

          {erreur && <div className="login-erreur" role="alert">{erreur}</div>}

          {/* Ligne 1 : nom + téléphone */}
          <div className="ligne">
            <label className="champ">
              <span className="sr-only">Nom complet</span>
              <User size={20} aria-hidden="true" />
              <input type="text" name="name" placeholder="Nom complet"
                value={form.name} onChange={changer} required autoFocus />
            </label>

            <label className="champ">
              <span className="sr-only">Téléphone</span>
              <Phone size={20} aria-hidden="true" />
              <input type="tel" name="telephone" placeholder="Téléphone"
                value={form.telephone} onChange={changer} />
            </label>
          </div>

          {/* Ligne 2 : email */}
          <label className="champ">
            <span className="sr-only">Email</span>
            <Mail size={20} aria-hidden="true" />
            <input type="email" name="email" placeholder="Email"
              value={form.email} onChange={changer} required />
          </label>

          {/* Ligne 3 : mot de passe + confirmation */}
          <div className="ligne">
            <label className="champ">
              <span className="sr-only">Mot de passe</span>
              <Lock size={20} aria-hidden="true" />
              <input type={voirMdp ? 'text' : 'password'} name="password" placeholder="Mot de passe"
                value={form.password} onChange={changer} required />
            </label>

            <label className="champ">
              <span className="sr-only">Confirmation</span>
              <Lock size={20} aria-hidden="true" />
              <input type={voirMdp ? 'text' : 'password'} name="password_confirmation" placeholder="Confirmation"
                value={form.password_confirmation} onChange={changer} required />
              <button type="button" className="champ-oeil" onClick={() => setVoirMdp(!voirMdp)}
                aria-label={voirMdp ? 'Masquer les mots de passe' : 'Afficher les mots de passe'}>
                {voirMdp ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </label>
          </div>

          <p className="inscription-aide">8 caractères minimum.</p>

          <button className="btn-connexion" disabled={envoi}>
            {envoi ? 'Création du compte…' : <>Créer mon compte <ArrowRight size={22} aria-hidden="true" /></>}
          </button>

          <hr className="login-separateur" />

          <p className="login-bas">
            Vous avez déjà un compte ? <Link to="/login">Se connecter</Link>
          </p>
        </form>
      </section>
    </div>
  )
}