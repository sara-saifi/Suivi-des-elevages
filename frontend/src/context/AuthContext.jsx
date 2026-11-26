import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [chargement, setChargement] = useState(true)

  // Au démarrage : si un token existe, on récupère l'utilisateur
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setChargement(false)
      return
    }
    api.get('/me')
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setChargement(false))
  }, [])

  const login = async (email, password) => {
    const { data } = await api.post('/login', { email, password })
    localStorage.setItem('token', data.token)
    setUser(data.user)
    return data.user
  }

  const register = async (formulaire) => {
    const { data } = await api.post('/register', formulaire)
    localStorage.setItem('token', data.token)
    setUser(data.user)
    return data.user
  }

  const logout = async () => {
    try {
      await api.post('/logout')
    } catch {
      // même si le serveur ne répond pas, on déconnecte côté front
    }
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, chargement, login, register, logout, estAdmin: user?.role === 'admin' }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Hook pratique : const { user, login } = useAuth()
export function useAuth() {
  return useContext(AuthContext)
}