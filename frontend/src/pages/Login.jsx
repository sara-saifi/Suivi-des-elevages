import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowRight, BriefcaseMedical, Leaf, BarChart3 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { IconeLogo } from '../components/Logo'
import ferme from '../assets/ferme-jour.png'
import './Login.css'

// Petite icône de vache pleine (pour la tuile « Suivi des animaux »)
function IconeVachePleine({ taille = 30 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M2.5 9.2c0-1.8 1.4-3.2 3.2-3.2h.8L7.6 4l1 2h6.6c2.4 0 4.3 1.9 4.3 4.3v.9l2 1-2 1v3.3H18V20h-2v-3.5H9.5V20h-2v-3.5H6.2v-3.6C4 12.6 2.5 11 2.5 9.2z" />
    </svg>
  )
}

// Les 4 tuiles en bas de la photo
const TUILES = [
  { icone: <IconeVachePleine />, texte: 'Suivi des animaux' },
  { icone: <BriefcaseMedical size={30} aria-hidden="true" />, texte: 'Santé & Traitements' },
  { icone: <Leaf size={30} aria-hidden="true" />, texte: 'Alimentation' },
  { icone: <BarChart3 size={30} aria-hidden="true" />, texte: 'Production' },
]

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [voirMdp, setVoirMdp] = useState(false)
  const [seSouvenir, setSeSouvenir] = useState(true)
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
      await login(form.email, form.password, seSouvenir)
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
      {/* ===== Fond : photo + vague verte ===== */}
      <img src={ferme} alt="" className="login-photo" aria-hidden="true" />
      <svg className="login-vague" viewBox="0 0 600 1000" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="vague-verte" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5DBB3F" />
            <stop offset="0.5" stopColor="#2E9E3A" />
            <stop offset="1" stopColor="#0E5A2A" />
          </linearGradient>
        </defs>
        <path d="M150 0H600V1000H0C70 900 30 760 80 640C130 520 40 400 90 260C120 170 130 70 150 0Z" fill="url(#vague-verte)" />
        <path d="M330 0H600V1000H220C290 880 250 740 300 610C350 480 270 360 320 220C340 140 330 60 330 0Z" fill="#ffffff" opacity="0.08" />
      </svg>

      {/* ===== Partie gauche : logo + tuiles ===== */}
      <section className="login-gauche">
        <div className="login-marque">
          <IconeLogo taille={110} />
          <h1 className="login-nom">
            <span className="vert">Agri</span><span className="fonce">Track</span>
          </h1>
          <p className="login-slogan">La gestion intelligente<br />de votre élevage</p>
          <svg className="login-trait" viewBox="0 0 240 16" aria-hidden="true">
            <path d="M4 12C70 0 170 0 236 12" fill="none" stroke="#2E9E3A" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>

        <ul className="login-tuiles">
          {TUILES.map((t) => (
            <li key={t.texte} className="login-tuile">
              <span className="login-tuile-icone">{t.icone}</span>
              <span>{t.texte}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ===== Partie droite : carte de connexion ===== */}
      <section className="login-droite">
        <form className="login-carte" onSubmit={handleSubmit}>
          {/* Feuilles décoratives */}
          <svg className="login-feuilles" viewBox="0 0 120 100" aria-hidden="true">
            <path d="M60 90C62 50 85 18 118 6 116 46 94 78 60 90Z" fill="#4CAF3A" />
            <path d="M66 84C80 60 96 36 114 12" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.7" />
            <path d="M58 62C42 36 18 26 2 30 12 52 34 64 58 62Z" fill="#7BC94A" />
          </svg>

          <h2>Connexion</h2>
          <p className="login-sous-titre">Accédez à votre espace AgriTrack</p>

          {erreur && <div className="login-erreur" role="alert">{erreur}</div>}

          <label className="champ">
            <span className="sr-only">Email</span>
            <Mail size={22} aria-hidden="true" />
            <input type="email" name="email" placeholder="Email"
              value={form.email} onChange={changer} required autoFocus />
          </label>

          <label className="champ">
            <span className="sr-only">Mot de passe</span>
            <Lock size={22} aria-hidden="true" />
            <input type={voirMdp ? 'text' : 'password'} name="password" placeholder="Mot de passe"
              value={form.password} onChange={changer} required />
            <button type="button" className="champ-oeil" onClick={() => setVoirMdp(!voirMdp)}
              aria-label={voirMdp ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
              {voirMdp ? <EyeOff size={22} /> : <Eye size={22} />}
            </button>
          </label>

          <div className="login-options">
            <label className="case">
              <input type="checkbox" checked={seSouvenir} onChange={(e) => setSeSouvenir(e.target.checked)} />
              Se souvenir de moi
            </label>
            <a href="#">Mot de passe oublié ?</a>
          </div>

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