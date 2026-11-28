import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowRight, BriefcaseMedical } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { IconeLogo } from '../components/Logo'
import ferme from '../assets/ferme-jour.png'
import './Login.css'

/* ===== Icônes pleines des tuiles ===== */
function IconeVache() {
  return (
    <svg viewBox="0 0 32 24" fill="currentColor" aria-hidden="true">
      <path d="M3 8.2C3 7 4 6 5.2 6h1.3l1-1.8L8.6 6h13.6c2.6 0 4.7 1.6 5.5 3.9l1.6.3c.8.2 1.3.9 1.3 1.7v1c0 .6-.5 1.1-1.1 1.1h-1.1V21h-2.4v-4.6h-1.6V21h-2.4v-5.3H12V21H9.6v-4.6H8V21H5.6v-7.8C4 12.6 3 11 3 9.4z" />
      <circle cx="6.4" cy="9" r="0.9" fill="#ffffff" />
    </svg>
  )
}

function IconeFeuille() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.6 3.2C11 3.2 4.4 8.4 4.4 15.6c0 1.6.4 3 1 4.2C7 14 11.2 10 16.2 7.9c-4.3 2.7-7.5 6.5-8.9 12.2 1.2.5 2.4.7 3.6.7 6.7 0 10.3-6.5 9.7-17.6z" />
    </svg>
  )
}

function IconeBarres() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="3" y="13" width="4.2" height="8" rx="1" />
      <rect x="9.9" y="8" width="4.2" height="13" rx="1" />
      <rect x="16.8" y="3" width="4.2" height="18" rx="1" />
    </svg>
  )
}

const TUILES = [
  { icone: <IconeVache />, texte: <>Suivi des<br />animaux</> , cle: 'animaux' },
  { icone: <BriefcaseMedical strokeWidth={2.3} aria-hidden="true" />, texte: <>Santé &amp;<br />Traitements</>, cle: 'sante' },
  { icone: <IconeFeuille />, texte: 'Alimentation', cle: 'alimentation' },
  { icone: <IconeBarres />, texte: 'Production', cle: 'production' },
]

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [voirMdp, setVoirMdp] = useState(false)
  const [seSouvenir, setSeSouvenir] = useState(false)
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

      <svg className="login-vague" viewBox="0 0 620 1000" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="vague-verte" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#6CC24A" />
            <stop offset="0.45" stopColor="#2E9E3A" />
            <stop offset="1" stopColor="#0B5226" />
          </linearGradient>
        </defs>
        {/* Grande vague */}
        <path
          d="M260 0H620V1000H0C60 900 120 760 130 620C140 480 130 400 160 320C190 230 230 120 260 0Z"
          fill="url(#vague-verte)"
        />
        {/* Reflet clair à l'intérieur */}
        <path
          d="M400 0H620V1000H170C230 880 260 760 270 620C280 470 300 380 330 280C360 180 390 80 400 0Z"
          fill="#ffffff"
          opacity="0.07"
        />
        {/* Liseré lumineux sur le bord */}
        <path
          d="M260 0C230 120 190 230 160 320C130 400 140 480 130 620C120 760 60 900 0 1000"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.55"
          strokeWidth="5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* ===== Partie gauche : logo + tuiles ===== */}
      <section className="login-gauche">
        <div className="login-marque">
          <IconeLogo taille={96} />
          <h1 className="login-nom">
            <span className="vert">Agri</span><span className="fonce">Track</span>
          </h1>
          <p className="login-slogan">La gestion intelligente<br />de votre élevage</p>
          <svg className="login-trait" viewBox="0 0 240 16" aria-hidden="true">
            <path d="M4 13C70 1 170 1 236 13" fill="none" stroke="#2E9E3A" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        </div>

        <ul className="login-tuiles">
          {TUILES.map((t) => (
            <li key={t.cle} className="login-tuile">
              <span className="login-tuile-icone">{t.icone}</span>
              <span className="login-tuile-texte">{t.texte}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ===== Partie droite : carte de connexion ===== */}
      <section className="login-droite">
        <form className="login-carte" onSubmit={handleSubmit}>
          {/* Feuilles décoratives */}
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