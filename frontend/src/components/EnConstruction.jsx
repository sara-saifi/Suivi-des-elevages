import { Hammer } from 'lucide-react'

// Page provisoire pour les sections pas encore faites
export default function EnConstruction({ titre = 'Page' }) {
  return (
    <div style={{
      background: '#ffffff', borderRadius: 20, padding: 40, textAlign: 'center',
      boxShadow: '0 6px 20px rgba(14,79,42,.08)', color: '#12261a',
    }}>
      <Hammer size={42} color="#2e9e3a" />
      <h1 style={{ margin: '12px 0 6px', fontSize: 28 }}>{titre}</h1>
      <p style={{ margin: 0, color: '#5b6b61' }}>Cette page arrive bientôt.</p>
    </div>
  )
}