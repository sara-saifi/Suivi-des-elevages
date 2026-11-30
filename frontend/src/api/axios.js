import axios from 'axios'

// Client Axios unique pour toute l'application.
// "/api" passe par le proxy de Vite (voir vite.config.js) :
// le navigateur croit parler au même site, donc plus de vérification CORS.
const api = axios.create({
  baseURL: '/api',
  headers: { Accept: 'application/json' },
})

// Récupère le token, qu'il soit "mémorisé" (localStorage) ou "session" (sessionStorage)
export function lireToken() {
  return localStorage.getItem('token') || sessionStorage.getItem('token')
}

// Supprime le token des deux emplacements
export function effacerToken() {
  localStorage.removeItem('token')
  sessionStorage.removeItem('token')
}

// Avant chaque requête : ajoute automatiquement le token
api.interceptors.request.use((config) => {
  const token = lireToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Après chaque réponse : si le token n'est plus valide (401), retour à la connexion
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      effacerToken()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api