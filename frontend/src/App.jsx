import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import EnConstruction from './components/EnConstruction'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'

export default function App() {
  return (
    <Routes>
      {/* Pages publiques */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Pages réservées aux utilisateurs connectés */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="elevages" element={<EnConstruction titre="Élevages" />} />
          <Route path="animaux" element={<EnConstruction titre="Animaux" />} />
          <Route path="traitements" element={<EnConstruction titre="Santé animale" />} />
          <Route path="alimentations" element={<EnConstruction titre="Alimentation" />} />
          <Route path="reproductions" element={<EnConstruction titre="Reproduction" />} />
          <Route path="productions" element={<EnConstruction titre="Production" />} />

          {/* Pages réservées à l'admin */}
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="admin" element={<EnConstruction titre="Administration" />} />
          </Route>
        </Route>
      </Route>

      {/* Adresse inconnue -> accueil */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}