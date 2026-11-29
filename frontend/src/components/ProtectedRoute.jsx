import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, chargement } = useAuth()

  // On attend la réponse de /me
  if (chargement) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#0e4f2a' }}>
        Chargement…
      </div>
    )
  }

  // Pas connecté -> page de connexion
  if (!user) return <Navigate to="/login" replace />

  // Page réservée à l'admin
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />

  return children
}