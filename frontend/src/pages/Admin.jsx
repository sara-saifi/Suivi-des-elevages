import { useEffect, useState } from 'react'
import { ShieldCheck, Trash2, AlertTriangle, CheckCircle2, Search } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { Badge, lister } from '../components/PageCrud'
import ferme from '../assets/ferme-jour.png'
import '../components/PageCrud.css'

// Noms lisibles pour les statistiques
const NOMS = {
  users: 'Utilisateurs', utilisateurs: 'Utilisateurs', eleveurs: 'Éleveurs', admins: 'Administrateurs',
  elevages: 'Élevages', animals: 'Animaux', animaux: 'Animaux', traitements: 'Traitements',
  productions: 'Productions', alimentations: 'Alimentations', reproductions: 'Reproductions',
}
const joli = (cle) => NOMS[cle] || cle.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())
const COULEURS = ['vert', 'bleu', 'orange', 'violet', 'rouge']

// Transforme la réponse /admin/stats en liste de { label, valeur }
function aplatir(obj, prefixe = '') {
  return Object.entries(obj || {}).flatMap(([k, v]) => {
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) return aplatir(v, `${prefixe}${k}_`)
    if (typeof v === 'number' || (typeof v === 'string' && v !== '' && !isNaN(v))) {
      return [{ label: joli(`${prefixe}${k}`), valeur: Number(v).toLocaleString('fr-FR') }]
    }
    return []
  })
}

export default function Admin() {
  const { user } = useAuth()
  const [stats, setStats] = useState([])
  const [users, setUsers] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [q, setQ] = useState('')
  const [aSupprimer, setASupprimer] = useState(null)
  const [notif, setNotif] = useState('')

  const charger = async () => {
    setChargement(true)
    setErreur('')
    const [s, u] = await Promise.allSettled([api.get('/admin/stats'), lister('/admin/users')])
    if (s.status === 'fulfilled') setStats(aplatir(s.value.data?.data ?? s.value.data))
    if (u.status === 'fulfilled') setUsers(u.value)
    if (s.status === 'rejected' && u.status === 'rejected') setErreur('Impossible de charger les données d\'administration.')
    setChargement(false)
  }

  useEffect(() => { charger() }, [])

  useEffect(() => {
    if (!notif) return
    const t = setTimeout(() => setNotif(''), 3000)
    return () => clearTimeout(t)
  }, [notif])

  const changerRole = async (u, role) => {
    try {
      await api.put(`/admin/users/${u.id}`, { role })
      setUsers((liste) => liste.map((x) => (x.id === u.id ? { ...x, role } : x)))
      setNotif('Rôle modifié')
    } catch (err) {
      setErreur(err.response?.data?.message || 'Modification impossible.')
    }
  }

  const supprimer = async () => {
    try {
      await api.delete(`/admin/users/${aSupprimer.id}`)
      setUsers((liste) => liste.filter((x) => x.id !== aSupprimer.id))
      setNotif('Utilisateur supprimé')
    } catch (err) {
      setErreur(err.response?.data?.message || 'Suppression impossible.')
    } finally {
      setASupprimer(null)
    }
  }

  const visibles = users.filter((u) =>
    `${u.name} ${u.email} ${u.telephone || ''}`.toLowerCase().includes(q.trim().toLowerCase()))

  return (
    <div className="crud">
      <header className="crud-entete">
        <img src={ferme} alt="" className="crud-entete-photo" aria-hidden="true" />
        <div className="crud-titre">
          <span className="crud-titre-icone"><ShieldCheck size={26} /></span>
          <div>
            <h1>Administration</h1>
            <p>Statistiques globales et gestion des comptes</p>
          </div>
        </div>
      </header>

      {stats.length > 0 && (
        <section className="crud-resume">
          {stats.map((s, i) => (
            <div key={s.label} className={`crud-resume-carte ${COULEURS[i % COULEURS.length]}`}>
              <span>{s.label}</span>
              <strong>{s.valeur}</strong>
            </div>
          ))}
        </section>
      )}

      <section className="crud-bloc">
        <div className="crud-outils">
          <label className="crud-recherche">
            <Search size={18} aria-hidden="true" />
            <input type="search" placeholder="Rechercher un utilisateur…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        </div>

        {erreur && <div className="crud-erreur">{erreur}</div>}

        {chargement ? (
          <div className="crud-vide">Chargement…</div>
        ) : (
          <div className="crud-table-zone">
            <table className="crud-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                  <th>Élevages</th>
                  <th>Rôle</th>
                  <th className="crud-actions-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((u) => {
                  const moi = u.id === user?.id
                  return (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.name}</strong>
                        {moi && <> <Badge couleur="vert">Vous</Badge></>}
                      </td>
                      <td>{u.email}</td>
                      <td>{u.telephone || '—'}</td>
                      <td>{u.elevages_count ?? '—'}</td>
                      <td>
                        {moi ? (
                          <Badge couleur="violet">Administrateur</Badge>
                        ) : (
                          <select className="crud-select" value={u.role} onChange={(e) => changerRole(u, e.target.value)}>
                            <option value="eleveur">Éleveur</option>
                            <option value="admin">Administrateur</option>
                          </select>
                        )}
                      </td>
                      <td className="crud-actions">
                        <button className="crud-icone danger" disabled={moi} onClick={() => setASupprimer(u)}
                          title="Supprimer" aria-label="Supprimer">
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {aSupprimer && (
        <div className="crud-voile" onMouseDown={() => setASupprimer(null)}>
          <div className="crud-modal petit" onMouseDown={(e) => e.stopPropagation()}>
            <div className="crud-confirmer">
              <span className="crud-confirmer-icone"><AlertTriangle size={28} /></span>
              <h2>Supprimer {aSupprimer.name} ?</h2>
              <p>Ses élevages, animaux et données seront aussi supprimés.</p>
            </div>
            <div className="crud-modal-pied centre">
              <button className="crud-btn secondaire" onClick={() => setASupprimer(null)}>Annuler</button>
              <button className="crud-btn danger" onClick={supprimer}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {notif && <div className="crud-notif" role="status"><CheckCircle2 size={20} /> {notif}</div>}
    </div>
  )
}