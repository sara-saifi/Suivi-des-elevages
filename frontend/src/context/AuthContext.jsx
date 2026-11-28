import { createContext, useContext, useEffect, useState } from 'react'
import api, { effacerToken, lireToken } from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [chargement, setChargement] = useState(true)

  // Au démarrage : si un token existe, on récupère l'utilisateur connecté
  useEffect(() => {
    const token = lireToken()
    if (!token) {
      setChargement(false)
      return
    }
    api.get('/me')
      .then((res) => setUser(res.data))
      .catch(() => effacerToken())
      .finally(() => setChargement(false))
  }, [])

  // Connexion
  // seSouvenir = true  -> localStorage   (reste connecté après fermeture du navigateur)
  // seSouvenir = false -> sessionStorage (déconnecté à la fermeture de l'onglet)
  const login = async (email, password, seSouvenir = true) => {
    const { data } = await api.post('/login', { email, password })
    effacerToken()
    const stockage = seSouvenir ? localStorage : sessionStorage
    stockage.setItem('token', data.token)
    setUser(data.user)
    return data.user
  }

  // Inscription (toujours mémorisée)
  const register = async (formulaire) => {
    const { data } = await api.post('/register', formulaire)
    effacerToken()
    localStorage.setItem('token', data.token)
    setUser(data.user)
    return data.user
  }

  // Déconnexion
  const logout = async () => {
    try {
      await api.post('/logout')
    } catch {
      // même si le serveur ne répond pas, on déconnecte côté front
    }
    effacerToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        chargement,
        login,
        register,
        logout,
        estAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Hook pratique : const { user, login, logout } = useAuth()
export function useAuth() {
  return useContext(AuthContext)
}