// Logo AgriTrack : tête de vache + feuille verte

// L'icône seule (utilisée aussi dans le menu plus tard)
export function IconeLogo({ taille = 64 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="feuille-logo" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#2E9E3A" />
          <stop offset="1" stopColor="#7BC94A" />
        </linearGradient>
      </defs>
      {/* Tête de vache */}
      <g stroke="#0E4F2A" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 19c-6 0-10-3.5-10-8.5 6 0 10 3 12 6.5" />
        <path d="M46 19c6 0 10-3.5 10-8.5-6 0-10 3-12 6.5" />
        <path d="M23 13c-1.5-4 .5-7.5 4-9M41 13c1.5-4-.5-7.5-4-9" />
        <path d="M20 18c3.5-3 7.5-4 12-4s8.5 1 12 4v13c0 9-5.5 16-12 16s-12-7-12-16z" />
        <path d="M25.5 39c2 2 4.2 3 6.5 3s4.5-1 6.5-3" />
      </g>
      <circle cx="27" cy="27" r="2" fill="#0E4F2A" />
      <circle cx="37" cy="27" r="2" fill="#0E4F2A" />
      {/* Feuille */}
      <path d="M38 56c2.5-10 10.5-16 22-16-2.5 10-10.5 16-22 16z" fill="url(#feuille-logo)" />
      <path d="M41 53c5-4.5 10-8 16-10" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
    </svg>
  )
}

// Le logo complet : icône + nom "AgriTrack"
export default function Logo({ taille = 40, avecIcone = true }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      {avecIcone && <IconeLogo taille={taille * 1.3} />}
      <span style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: taille, letterSpacing: '-0.02em' }}>
        <span style={{ color: '#2E9E3A' }}>Agri</span>
        <span style={{ color: '#0E4F2A' }}>Track</span>
      </span>
    </span>
  )
}