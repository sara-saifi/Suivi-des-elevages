import { BriefcaseMedical } from 'lucide-react'
import { IconeLogo } from './Logo'
import ferme from '../assets/ferme-jour.png'

/* =========================================================
   Fond commun aux pages Connexion et Inscription :
   photo + vague verte + logo + 4 tuiles
   ========================================================= */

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
  { cle: 'animaux', icone: <IconeVache />, texte: <>Suivi des<br />animaux</> },
  { cle: 'sante', icone: <BriefcaseMedical strokeWidth={2.3} aria-hidden="true" />, texte: <>Santé &amp;<br />Traitements</> },
  { cle: 'alimentation', icone: <IconeFeuille />, texte: 'Alimentation' },
  { cle: 'production', icone: <IconeBarres />, texte: 'Production' },
]

export default function FondAuth() {
  return (
    <>
      {/* Photo */}
      <img src={ferme} alt="" className="login-photo" aria-hidden="true" />

      {/* Vague verte */}
      <svg className="login-vague" viewBox="0 0 620 1000" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="vague-verte" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#6CC24A" />
            <stop offset="0.45" stopColor="#2E9E3A" />
            <stop offset="1" stopColor="#0B5226" />
          </linearGradient>
        </defs>
        <path
          d="M260 0H620V1000H0C60 900 120 760 130 620C140 480 130 400 160 320C190 230 230 120 260 0Z"
          fill="url(#vague-verte)"
        />
        <path
          d="M400 0H620V1000H170C230 880 260 760 270 620C280 470 300 380 330 280C360 180 390 80 400 0Z"
          fill="#ffffff"
          opacity="0.07"
        />
        <path
          d="M260 0C230 120 190 230 160 320C130 400 140 480 130 620C120 760 60 900 0 1000"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.55"
          strokeWidth="5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Partie gauche : logo + tuiles */}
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
    </>
  )
}