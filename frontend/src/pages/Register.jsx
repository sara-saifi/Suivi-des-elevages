import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { user, register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '', email: '', telephone: '', password: '', password_confirmation: '',
  })
  const [erreurs, setErreurs] = useState({})
  const [envoi, setEnvoi] = useState(false)

  if (user) return <Navigate to="/" replace />

  const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErreurs({})
    setEnvoi(true)
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      setErreurs(err.response?.data?.errors || { general: ['Erreur lors de l\'inscription.'] })
    } finally {
      setEnvoi(false)
    }
  }

  // Affiche le message d'erreur sous un champ
  const erreur = (champ) => erreurs[champ] && <small className="erreur-champ">{erreurs[champ][0]}</small>

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>🐄 Créer un compte</h1>
        <p className="sous-titre">Espace éleveur</p>

        {erreurs.general && <div className="alerte alerte-erreur">{erreurs.general[0]}</div>}

        <label>Nom complet
          <input name="name" value={form.name} onChange={changer} required />
          {erreur('name')}
        </label>

        <label>Email
          <input type="email" name="email" value={form.email} onChange={changer} required />
          {erreur('email')}
        </label>

        <label>Téléphone
          <input name="telephone" value={form.telephone} onChange={changer} />
          {erreur('telephone')}
        </label>

        <label>Mot de passe (8 caractères minimum)
          <input type="password" name="password" value={form.password} onChange={changer} required />
          {erreur('password')}
        </label>

        <label>Confirmer le mot de passe
          <input type="password" name="password_confirmation" value={form.password_confirmation} onChange={changer} required />
        </label>

        <button className="btn btn-primaire" disabled={envoi}>
          {envoi ? 'Création...' : 'Créer mon compte'}
        </button>

        <p className="lien-bas">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </form>
    </div>
  )
}