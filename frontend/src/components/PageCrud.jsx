import { useEffect, useMemo, useState } from 'react'
import {
  Plus, Search, Pencil, Trash2, X, ChevronLeft, ChevronRight,
  CheckCircle2, AlertTriangle, Inbox,
} from 'lucide-react'
import api from '../api/axios'
import ferme from '../assets/ferme-jour.png'
import './PageCrud.css'

/* =========================================================
   Outils partagés par toutes les pages
   ========================================================= */

// Lit une liste de l'API (réponse paginée { data: [...] } ou tableau simple)
export async function lister(url) {
  const r = await api.get(url, { params: { per_page: 100 } })
  const d = r.data
  return Array.isArray(d) ? d : (d?.data ?? [])
}

// "2026-11-28" -> Date locale
export const versDate = (s) => {
  if (!s) return null
  const [a, m, j] = String(s).slice(0, 10).split('-').map(Number)
  return new Date(a, m - 1, j)
}

// "2026-11-28" -> "28/11/2026"
export const formatDate = (s) => {
  if (!s) return '—'
  const [a, m, j] = String(s).slice(0, 10).split('-')
  return `${j}/${m}/${a}`
}

// Date du jour au format "AAAA-MM-JJ"
export const aujourdhui = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Nombre de jours entre aujourd'hui et la date (négatif = passé)
export const joursAvant = (s) => {
  const d = versDate(s)
  if (!d) return null
  const t = new Date()
  const auj = new Date(t.getFullYear(), t.getMonth(), t.getDate())
  return Math.round((d - auj) / 86400000)
}

// La date est-elle dans les n derniers jours ?
export const dansLesDerniersJours = (s, n = 30) => {
  const j = joursAvant(s)
  return j !== null && j <= 0 && j > -n
}

// 1234.5 -> "1 234,5"
export const nombre = (n) =>
  n === null || n === undefined || n === ''
    ? '—'
    : Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 2 })

// Nom d'un élément dans une liste à partir de son id
export const nomPar = (liste, id) => {
  const x = (liste || []).find((e) => String(e.id) === String(id))
  return x ? x.nom || x.numero_identification : '—'
}

// "MA-BOV-001 – Hanna"
export const libelleAnimal = (a) =>
  a ? `${a.numero_identification}${a.nom ? ` – ${a.nom}` : ''}` : '—'

export const animalPar = (liste, id) =>
  libelleAnimal((liste || []).find((a) => String(a.id) === String(id)))

// Petite étiquette colorée
export function Badge({ couleur = 'gris', children }) {
  return <span className={`badge badge-${couleur}`}>{children}</span>
}

// Barre de remplissage (ex : occupation d'un élevage)
export function Jauge({ valeur = 0, max }) {
  if (!max) return <span>{valeur} animaux</span>
  const pct = Math.min(100, Math.round((valeur / max) * 100))
  return (
    <div className={`jauge ${pct >= 90 ? 'pleine' : ''}`}>
      <div className="jauge-barre"><span style={{ width: `${pct}%` }} /></div>
      <small>{valeur} / {max}</small>
    </div>
  )
}

const PAR_PAGE = 10

/* =========================================================
   Page de gestion générique (liste + ajout + modification + suppression)
   ========================================================= */
export default function PageCrud({
  titre,            // "Animaux"
  sousTitre,        // phrase sous le titre
  icone,            // icône du titre
  url,              // "/animals"
  nomElement,       // "animal" (pour les messages)
  colonnes,         // [{ titre, cle } ou { titre, rendu: (ligne, listes) => ... }]
  champs,           // champs du formulaire
  sources = {},     // autres listes à charger : { elevages: '/elevages' }
  filtres = [],     // menus de filtre au-dessus du tableau
  recherche,        // (ligne, listes) => texte dans lequel on cherche
  nouveau = {},     // valeurs par défaut pour un ajout
  resume,           // (lignes, listes) => [{ label, valeur, couleur }]
  aide,             // petite phrase d'aide dans le formulaire
}) {
  const [lignes, setLignes] = useState([])
  const [listes, setListes] = useState({})
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [q, setQ] = useState('')
  const [valFiltres, setValFiltres] = useState({})
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null)          // formulaire ouvert
  const [aSupprimer, setASupprimer] = useState(null) // ligne à supprimer
  const [suppression, setSuppression] = useState(false)
  const [notif, setNotif] = useState('')

  /* ---------- Chargement ---------- */
  const charger = async () => {
    setChargement(true)
    setErreur('')
    try {
      const cles = Object.keys(sources)
      const [principal, ...autres] = await Promise.all([
        lister(url),
        ...cles.map((c) => lister(sources[c])),
      ])
      setLignes(principal)
      setListes(Object.fromEntries(cles.map((c, i) => [c, autres[i]])))
    } catch (e) {
      setErreur(e.response?.data?.message || 'Impossible de charger les données. Vérifiez que "php artisan serve" est lancé.')
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    charger()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url])

  // Le message "Enregistré" disparaît après 3 secondes
  useEffect(() => {
    if (!notif) return
    const t = setTimeout(() => setNotif(''), 3000)
    return () => clearTimeout(t)
  }, [notif])

  /* ---------- Recherche + filtres ---------- */
  const visibles = useMemo(() => {
    const texte = q.trim().toLowerCase()
    return lignes
      .filter((l) => {
        if (texte && recherche && !recherche(l, listes).toLowerCase().includes(texte)) return false
        return filtres.every((f) => {
          const v = valFiltres[f.cle]
          if (!v) return true
          return f.test ? f.test(l, v) : String(l[f.cle]) === String(v)
        })
      })
      .sort((a, b) => b.id - a.id)
  }, [lignes, listes, q, valFiltres, filtres, recherche])

  const nbPages = Math.max(1, Math.ceil(visibles.length / PAR_PAGE))
  const pageCourante = Math.min(page, nbPages)
  const pageLignes = visibles.slice((pageCourante - 1) * PAR_PAGE, pageCourante * PAR_PAGE)

  /* ---------- Formulaire ---------- */
  const ouvrirAjout = () => {
    const vide = Object.fromEntries(champs.map((c) => [c.nom, '']))
    const defauts = typeof nouveau === 'function' ? nouveau() : nouveau
    setModal({ id: null, form: { ...vide, ...defauts }, erreurs: {}, envoi: false, message: '' })
  }

  const ouvrirModif = (ligne) => {
    const form = Object.fromEntries(
      champs.map((c) => {
        const v = ligne[c.nom]
        if (v === null || v === undefined) return [c.nom, '']
        return [c.nom, c.type === 'date' ? String(v).slice(0, 10) : String(v)]
      })
    )
    setModal({ id: ligne.id, form, erreurs: {}, envoi: false, message: '' })
  }

  const fermer = () => setModal(null)

  const changerChamp = (champ, valeur) => {
    setModal((m) => {
      const form = { ...m.form, [champ.nom]: valeur }
      // ex : si on change d'élevage, on vide l'animal choisi
      ;(champ.reinitialise || []).forEach((n) => { form[n] = '' })
      return { ...m, form, erreurs: { ...m.erreurs, [champ.nom]: undefined } }
    })
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    setModal((m) => ({ ...m, envoi: true, message: '' }))
    // Les champs vides sont envoyés à null
    const donnees = Object.fromEntries(
      Object.entries(modal.form).map(([k, v]) => [k, v === '' ? null : v])
    )
    try {
      if (modal.id) await api.put(`${url}/${modal.id}`, donnees)
      else await api.post(url, donnees)
      setModal(null)
      setNotif(modal.id ? 'Modification enregistrée' : `${nomElement.charAt(0).toUpperCase() + nomElement.slice(1)} ajouté(e)`)
      charger()
    } catch (err) {
      setModal((m) => ({
        ...m,
        envoi: false,
        erreurs: err.response?.data?.errors || {},
                message: err.response?.status === 422
          ? `Certains champs sont incorrects : ${Object.values(err.response?.data?.errors || {}).flat().join(' ')}`
          : err.response?.data?.message || 'Erreur lors de l\'enregistrement.',
      }))
    }
  }

  /* ---------- Suppression ---------- */
  const supprimer = async () => {
    setSuppression(true)
    try {
      await api.delete(`${url}/${aSupprimer.id}`)
      setASupprimer(null)
      setNotif('Suppression effectuée')
      charger()
    } catch (err) {
      setErreur(err.response?.data?.message || 'Suppression impossible.')
      setASupprimer(null)
    } finally {
      setSuppression(false)
    }
  }

  /* ---------- Affichage ---------- */
  return (
    <div className="crud">
      {/* En-tête */}
      <header className="crud-entete">
        <img src={ferme} alt="" className="crud-entete-photo" aria-hidden="true" />
        <div className="crud-titre">
          <span className="crud-titre-icone">{icone}</span>
          <div>
            <h1>{titre}</h1>
            <p>{sousTitre}</p>
          </div>
        </div>
        <button className="crud-btn" onClick={ouvrirAjout}>
          <Plus size={19} /> Ajouter
        </button>
      </header>

      {/* Mini-cartes de résumé */}
      {resume && !chargement && (
        <section className="crud-resume">
          {resume(lignes, listes).map((r) => (
            <div key={r.label} className={`crud-resume-carte ${r.couleur || 'vert'}`}>
              <span>{r.label}</span>
              <strong>{r.valeur}</strong>
            </div>
          ))}
        </section>
      )}

      {/* Tableau */}
      <section className="crud-bloc">
        <div className="crud-outils">
          <label className="crud-recherche">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              placeholder="Rechercher…"
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1) }}
            />
          </label>

          {filtres.map((f) => {
            const options = typeof f.options === 'function' ? f.options(listes, lignes) : f.options
            return (
              <select
                key={f.cle}
                className="crud-select"
                value={valFiltres[f.cle] || ''}
                onChange={(e) => { setValFiltres({ ...valFiltres, [f.cle]: e.target.value }); setPage(1) }}
              >
                <option value="">{f.label}</option>
                {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
              </select>
            )
          })}
        </div>

        {erreur && <div className="crud-erreur">{erreur}</div>}

        {chargement ? (
          <div className="crud-vide">Chargement…</div>
        ) : visibles.length === 0 ? (
          <div className="crud-vide">
            <Inbox size={36} />
            Aucun(e) {nomElement} trouvé(e).
          </div>
        ) : (
          <div className="crud-table-zone">
            <table className="crud-table">
              <thead>
                <tr>
                  {colonnes.map((c) => <th key={c.titre}>{c.titre}</th>)}
                  <th className="crud-actions-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageLignes.map((l) => (
                  <tr key={l.id}>
                    {colonnes.map((c) => (
                      <td key={c.titre}>
                        {c.rendu ? c.rendu(l, listes) : (l[c.cle] ?? '—')}
                      </td>
                    ))}
                    <td className="crud-actions">
                      <button className="crud-icone" onClick={() => ouvrirModif(l)} title="Modifier" aria-label="Modifier">
                        <Pencil size={17} />
                      </button>
                      <button className="crud-icone danger" onClick={() => setASupprimer(l)} title="Supprimer" aria-label="Supprimer">
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!chargement && visibles.length > 0 && (
          <div className="crud-pied">
            <span>{visibles.length} résultat(s)</span>
            <div className="crud-pagination">
              <button className="crud-icone" disabled={pageCourante === 1}
                onClick={() => setPage(pageCourante - 1)} aria-label="Page précédente">
                <ChevronLeft size={18} />
              </button>
              <span>Page {pageCourante} / {nbPages}</span>
              <button className="crud-icone" disabled={pageCourante === nbPages}
                onClick={() => setPage(pageCourante + 1)} aria-label="Page suivante">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ===== Fenêtre Ajouter / Modifier ===== */}
      {modal && (
        <div className="crud-voile" onMouseDown={fermer}>
          <form className="crud-modal" onMouseDown={(e) => e.stopPropagation()} onSubmit={enregistrer}>
            <div className="crud-modal-tete">
              <h2>{modal.id ? 'Modifier' : 'Ajouter'} : {nomElement}</h2>
              <button type="button" className="crud-icone" onClick={fermer} aria-label="Fermer">
                <X size={18} />
              </button>
            </div>

            {aide && <p className="crud-aide">{aide}</p>}
            {modal.message && <div className="crud-erreur">{modal.message}</div>}

            <div className="crud-form">
              {champs.map((c) => {
                const options = typeof c.options === 'function' ? c.options(listes, modal.form) : c.options
                const valeur = modal.form[c.nom] ?? ''
                const err = modal.erreurs[c.nom]
                return (
                  <label key={c.nom} className={`crud-champ ${c.pleine ? 'pleine' : ''} ${err ? 'invalide' : ''}`}>
                    <span>{c.label}{c.requis && <em>*</em>}</span>

                    {c.type === 'select' ? (
                      <select value={valeur} required={c.requis} onChange={(e) => changerChamp(c, e.target.value)}>
                        <option value="">{c.vide || '— Choisir —'}</option>
                        {(options || []).map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
                      </select>
                    ) : c.type === 'textarea' ? (
                      <textarea rows={3} value={valeur} placeholder={c.placeholder}
                        onChange={(e) => changerChamp(c, e.target.value)} />
                    ) : (
                      <input
                        type={c.type || 'text'}
                        value={valeur}
                        required={c.requis}
                        step={c.step}
                        min={c.min}
                        placeholder={c.placeholder}
                        list={c.suggestions ? `liste-${c.nom}` : undefined}
                        onChange={(e) => changerChamp(c, e.target.value)}
                      />
                    )}

                    {c.suggestions && (
                      <datalist id={`liste-${c.nom}`}>
                        {c.suggestions.map((s) => <option key={s} value={s} />)}
                      </datalist>
                    )}

                    {err && <small className="crud-erreur-champ">{err[0]}</small>}
                  </label>
                )
              })}
            </div>

            <div className="crud-modal-pied">
              <button type="button" className="crud-btn secondaire" onClick={fermer}>Annuler</button>
              <button className="crud-btn" disabled={modal.envoi}>
                {modal.envoi ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===== Confirmation de suppression ===== */}
      {aSupprimer && (
        <div className="crud-voile" onMouseDown={() => setASupprimer(null)}>
          <div className="crud-modal petit" onMouseDown={(e) => e.stopPropagation()}>
            <div className="crud-confirmer">
              <span className="crud-confirmer-icone"><AlertTriangle size={28} /></span>
              <h2>Supprimer ?</h2>
              <p>Cette action est définitive. Voulez-vous vraiment supprimer cet(te) {nomElement} ?</p>
            </div>
            <div className="crud-modal-pied centre">
              <button className="crud-btn secondaire" onClick={() => setASupprimer(null)}>Annuler</button>
              <button className="crud-btn danger" onClick={supprimer} disabled={suppression}>
                {suppression ? 'Suppression…' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== Message de succès ===== */}
      {notif && (
        <div className="crud-notif" role="status">
          <CheckCircle2 size={20} /> {notif}
        </div>
      )}
    </div>
  )
}