import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell,
} from 'recharts'
import {
  Syringe, Package, Milk, Activity, LayoutGrid, Clock, CalendarDays,
  ArrowRight, PlusCircle, TrendingUp, TrendingDown, Baby, Leaf,
} from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import ferme from '../assets/ferme-jour.png'
import './Dashboard.css'

/* ================= Petits outils pour les dates ================= */
const debutJour = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const ajouterJours = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
// "2026-11-28" -> Date (sans décalage d'heure)
const versDate = (s) => {
  if (!s) return null
  const [a, m, j] = String(s).slice(0, 10).split('-').map(Number)
  return new Date(a, m - 1, j)
}
const cleJour = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const heure = (d) => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

// Pour les activités : "Aujourd'hui, 10:24" / "Hier, 16:40" / "12 nov., 09:15"
function quandPasse(iso) {
  const d = new Date(iso)
  const ecart = Math.round((debutJour(new Date()) - debutJour(d)) / 86400000)
  if (ecart === 0) return `Aujourd'hui, ${heure(d)}`
  if (ecart === 1) return `Hier, ${heure(d)}`
  return `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}, ${heure(d)}`
}

// Pour les rappels : "Aujourd'hui" / "Demain" / "Dans 3 jours" / "Le 5 déc."
function quandFutur(d) {
  const ecart = Math.round((d - debutJour(new Date())) / 86400000)
  if (ecart === 0) return "Aujourd'hui"
  if (ecart === 1) return 'Demain'
  if (ecart <= 7) return `Dans ${ecart} jours`
  return `Le ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`
}

const nomAnimal = (a) => a?.nom || a?.numero_identification || 'animal'
const premiereMaj = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Autre')

const TYPES_TRAITEMENT = {
  vaccination: 'Vaccination',
  soin: 'Soin',
  vermifuge: 'Vermifuge',
  autre: 'Traitement',
}

const COULEURS = ['#2e9e3a', '#f5c02c', '#4d9df0', '#8e5bd6', '#f07a4d', '#3cc4b4']

/* ================= Icône vache pleine ================= */
function IconeVache({ taille = 30 }) {
  return (
    <svg width={taille} height={taille * 0.75} viewBox="0 0 32 24" fill="currentColor" aria-hidden="true">
      <path d="M3 8.2C3 7 4 6 5.2 6h1.3l1-1.8L8.6 6h13.6c2.6 0 4.7 1.6 5.5 3.9l1.6.3c.8.2 1.3.9 1.3 1.7v1c0 .6-.5 1.1-1.1 1.1h-1.1V21h-2.4v-4.6h-1.6V21h-2.4v-5.3H12V21H9.6v-4.6H8V21H5.6v-7.8C4 12.6 3 11 3 9.4z" />
    </svg>
  )
}

/* ================= Lecture d'une liste API ================= */
// Marche avec une réponse paginée ({ data: [...] }) ou un tableau simple
async function lister(url) {
  const r = await api.get(url, { params: { per_page: 100 } })
  const d = r.data
  return Array.isArray(d) ? d : (d?.data ?? [])
}

export default function Dashboard() {
  const { user } = useAuth()
  const [donnees, setDonnees] = useState(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    const charger = async () => {
      const urls = ['/animals', '/traitements', '/alimentations', '/productions', '/reproductions']
      const res = await Promise.allSettled(urls.map(lister))
      if (res.every((r) => r.status === 'rejected')) {
        setErreur('Impossible de charger les données. Vérifiez que "php artisan serve" est lancé.')
      }
      const val = (i) => (res[i].status === 'fulfilled' ? res[i].value : [])
      setDonnees({
        animaux: val(0),
        traitements: val(1),
        alimentations: val(2),
        productions: val(3),
        reproductions: val(4),
      })
    }
    charger()
  }, [])

  /* ---------- Tous les calculs ---------- */
  const stats = useMemo(() => {
    if (!donnees) return null
    const { animaux, traitements, alimentations, productions, reproductions } = donnees

    const auj = debutJour(new Date())
    const debut30 = ajouterJours(auj, -29)
    const debut60 = ajouterJours(auj, -59)
    const debutMois = new Date(auj.getFullYear(), auj.getMonth(), 1)

    // Animaux
    const actifs = animaux.filter((a) => (a.statut ?? 'actif') === 'actif')
    const nouveauxMois = animaux.filter((a) => a.created_at && new Date(a.created_at) >= debutMois).length

    // Traitements à venir
    const traitAVenir = traitements.filter((t) => {
      const d = versDate(t.prochaine_date)
      return d && d >= auj
    })

    // Alimentation (30 derniers jours), en kg
    const kgAliment = alimentations
      .filter((a) => {
        const d = versDate(a.date_alimentation)
        return d && d >= debut30 && d <= auj
      })
      .reduce((s, a) => s + Number(a.quantite || 0) * (a.unite === 't' ? 1000 : 1), 0)
    const alimentTexte = kgAliment >= 1000
      ? `${(kgAliment / 1000).toFixed(1).replace('.', ',')} t`
      : `${Math.round(kgAliment)} kg`

    // Lait : 30 derniers jours + comparaison avec les 30 jours d'avant
    const lait = productions.filter((p) => p.type === 'lait')
    let litres30 = 0
    let litresAvant = 0
    const serie = Array.from({ length: 30 }, (_, i) => {
      const d = ajouterJours(debut30, i)
      return {
        cle: cleJour(d),
        jour: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
        litres: 0,
      }
    })
    const parJour = Object.fromEntries(serie.map((s) => [s.cle, s]))
    lait.forEach((p) => {
      const d = versDate(p.date_production)
      if (!d) return
      const q = Number(p.quantite || 0)
      if (d >= debut30 && d <= auj) {
        litres30 += q
        if (parJour[cleJour(d)]) parJour[cleJour(d)].litres += q
      } else if (d >= debut60 && d < debut30) {
        litresAvant += q
      }
    })
    const evolution = litresAvant > 0 ? Math.round(((litres30 - litresAvant) / litresAvant) * 100) : null

    // Répartition par espèce
    const groupes = {}
    actifs.forEach((a) => {
      const e = premiereMaj(a.espece)
      groupes[e] = (groupes[e] || 0) + 1
    })
    const repartition = Object.entries(groupes)
      .map(([nom, valeur]) => ({ nom, valeur }))
      .sort((a, b) => b.valeur - a.valeur)

    // Activités récentes
    const activites = [
      ...animaux.map((a) => ({
        cle: `a${a.id}`, type: 'animal', date: a.created_at,
        texte: `Ajout d'un nouvel animal (${nomAnimal(a)})`,
      })),
      ...traitements.map((t) => ({
        cle: `t${t.id}`, type: 'traitement', date: t.created_at,
        texte: `${TYPES_TRAITEMENT[t.type] || 'Traitement'} : ${t.produit} (${nomAnimal(t.animal)})`,
      })),
      ...alimentations.map((a) => ({
        cle: `al${a.id}`, type: 'aliment', date: a.created_at,
        texte: `Alimentation : ${a.aliment} (${Number(a.quantite)} ${a.unite || 'kg'})`,
      })),
      ...productions.map((p) => ({
        cle: `p${p.id}`, type: 'production', date: p.created_at,
        texte: `Production de ${p.type} : ${Number(p.quantite)} ${p.unite || ''}`,
      })),
    ]
      .filter((x) => x.date)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 4)

    // Rappels : prochains traitements + mises bas prévues
    const rappels = [
      ...traitAVenir.map((t) => ({
        cle: `rt${t.id}`, type: 'traitement', date: versDate(t.prochaine_date),
        texte: `${TYPES_TRAITEMENT[t.type] || 'Traitement'} – ${nomAnimal(t.animal)}`,
      })),
      ...reproductions
        .filter((r) => ['en_attente', 'gestante'].includes(r.statut))
        .map((r) => ({
          cle: `rr${r.id}`, type: 'mise_bas', date: versDate(r.date_mise_bas_prevue),
          texte: `Mise bas prévue – ${nomAnimal(r.animal)}`,
        }))
        .filter((r) => r.date && r.date >= auj),
    ]
      .sort((a, b) => a.date - b.date)
      .slice(0, 3)

    return {
      totalAnimaux: actifs.length,
      nouveauxMois,
      traitAVenir: traitAVenir.length,
      alimentTexte,
      litres30: Math.round(litres30),
      evolution,
      serie,
      repartition,
      activites,
      rappels,
    }
  }, [donnees])

  const prenom = (user?.name || '').split(' ')[0]

  return (
    <div className="tdb">
      {/* ===== Bannière ===== */}
      <header className="tdb-entete">
        <img src={ferme} alt="" className="tdb-entete-photo" aria-hidden="true" />
        <div className="tdb-entete-texte">
          <h1>Tableau de bord</h1>
          <p>Bienvenue, {prenom} ! 👋</p>
        </div>
      </header>

      {erreur && <div className="tdb-erreur">{erreur}</div>}

      {!stats ? (
        <div className="tdb-chargement">Chargement des données…</div>
      ) : (
        <>
          {/* ===== 4 cartes ===== */}
          <section className="tdb-cartes">
            <article className="tdb-carte vert">
              <span className="tdb-carte-icone"><IconeVache taille={34} /></span>
              <div>
                <h3>Animaux</h3>
                <strong>{stats.totalAnimaux}</strong>
                <small className="positif">
                  <PlusCircle size={15} /> +{stats.nouveauxMois} ce mois
                </small>
              </div>
            </article>

            <article className="tdb-carte bleu">
              <span className="tdb-carte-icone"><Syringe size={30} /></span>
              <div>
                <h3>Traitements</h3>
                <strong>{stats.traitAVenir}</strong>
                <small>À venir</small>
              </div>
            </article>

            <article className="tdb-carte orange">
              <span className="tdb-carte-icone"><Package size={30} /></span>
              <div>
                <h3>Alimentation</h3>
                <strong>{stats.alimentTexte}</strong>
                <small>Consommée (30 j)</small>
              </div>
            </article>

            <article className="tdb-carte violet">
              <span className="tdb-carte-icone"><Milk size={30} /></span>
              <div>
                <h3>Production (L)</h3>
                <strong>{stats.litres30}</strong>
                {stats.evolution === null ? (
                  <small>Lait (30 j)</small>
                ) : (
                  <small className={stats.evolution >= 0 ? 'positif' : 'negatif'}>
                    {stats.evolution >= 0 ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
                    {stats.evolution >= 0 ? '+' : ''}{stats.evolution}%
                  </small>
                )}
              </div>
            </article>
          </section>

          {/* ===== Graphiques ===== */}
          <section className="tdb-grille">
            <article className="tdb-bloc">
              <h2><Activity size={20} /> Production de lait (30 derniers jours)</h2>
              <div className="tdb-graphe">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.serie} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
                    <defs>
                      <linearGradient id="degrade-lait" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2e9e3a" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#2e9e3a" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#edf1ed" vertical={false} />
                    <XAxis dataKey="jour" interval={4} tick={{ fontSize: 12, fill: '#5b6b61' }}
                      tickLine={false} axisLine={{ stroke: '#dfe5df' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#5b6b61' }} tickLine={false} axisLine={false} />
                    <Tooltip formatter={(v) => [`${v} L`, 'Lait']}
                      contentStyle={{ borderRadius: 12, border: '1px solid #dfe5df' }} />
                    <Area type="monotone" dataKey="litres" stroke="#2e9e3a" strokeWidth={2.5}
                      fill="url(#degrade-lait)"
                      dot={{ r: 3, fill: '#fff', stroke: '#2e9e3a', strokeWidth: 2 }}
                      activeDot={{ r: 5 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="tdb-bloc">
              <h2><LayoutGrid size={20} /> Répartition des animaux</h2>
              {stats.repartition.length === 0 ? (
                <p className="tdb-vide">Aucun animal pour le moment.</p>
              ) : (
                <div className="tdb-anneau">
                  <div className="tdb-anneau-graphe">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={stats.repartition} dataKey="valeur" nameKey="nom"
                          innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="none">
                          {stats.repartition.map((r, i) => (
                            <Cell key={r.nom} fill={COULEURS[i % COULEURS.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="tdb-anneau-centre">
                      <strong>{stats.totalAnimaux}</strong>
                      <span>Animaux</span>
                    </div>
                  </div>
                  <ul className="tdb-legende">
                    {stats.repartition.map((r, i) => (
                      <li key={r.nom}>
                        <span className="pastille" style={{ background: COULEURS[i % COULEURS.length] }} />
                        {r.nom} : <b>{r.valeur}</b>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          </section>

          {/* ===== Activités + rappels ===== */}
          <section className="tdb-grille">
            <article className="tdb-bloc">
              <h2><Clock size={20} /> Activités récentes</h2>
              {stats.activites.length === 0 ? (
                <p className="tdb-vide">Aucune activité.</p>
              ) : (
                <ul className="tdb-liste">
                  {stats.activites.map((a) => (
                    <li key={a.cle}>
                      <span className={`tdb-puce ${a.type}`}>
                        {a.type === 'animal' && <IconeVache taille={20} />}
                        {a.type === 'traitement' && <Syringe size={18} />}
                        {a.type === 'aliment' && <Package size={18} />}
                        {a.type === 'production' && <Milk size={18} />}
                      </span>
                      <span className="tdb-liste-texte">{a.texte}</span>
                      <time>{quandPasse(a.date)}</time>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="tdb-bloc">
              <h2>
                <CalendarDays size={20} /> Rappels
                <Link to="/traitements" className="tdb-voir">Voir tout <ArrowRight size={16} /></Link>
              </h2>
              {stats.rappels.length === 0 ? (
                <p className="tdb-vide">Aucun rappel à venir. <Leaf size={14} /></p>
              ) : (
                <ul className="tdb-liste">
                  {stats.rappels.map((r) => (
                    <li key={r.cle}>
                      <span className={`tdb-puce ${r.type}`}>
                        {r.type === 'traitement' ? <Syringe size={18} /> : <Baby size={18} />}
                      </span>
                      <span className="tdb-liste-texte">{r.texte}</span>
                      <time>{quandFutur(r.date)}</time>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </section>
        </>
      )}
    </div>
  )
}