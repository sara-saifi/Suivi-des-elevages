import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Elevages from './pages/Elevages'
import Animaux from './pages/Animaux'
import Traitements from './pages/Traitements'
import Alimentations from './pages/Alimentations'
import Reproductions from './pages/Reproductions'
import Productions from './pages/Productions'
import Admin from './pages/Admin'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <Routes>
      {/* Pages publiques */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Pages protégées */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="elevages" element={<Elevages />} />
        <Route path="animaux" element={<Animaux />} />
        <Route path="traitements" element={<Traitements />} />
        <Route path="alimentations" element={<Alimentations />} />
        <Route path="reproductions" element={<Reproductions />} />
        <Route path="productions" element={<Productions />} />
        <Route
          path="admin"
          element={
            <ProtectedRoute adminOnly>
              <Admin />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
