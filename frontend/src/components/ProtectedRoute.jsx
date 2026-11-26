import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Bloque l'accès si l'utilisateur n'est pas connecté (ou pas admin si adminOnly)
export default function ProtectedRoute({ adminOnly = false }) {
  const { user, chargement } = useAuth()

  if (chargement) return <p className="chargement">Chargement...</p>
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />

  return <Outlet />
}