import { useEffect, useState } from 'react'
import api from '../api/axios'

const LIBELLES_PRODUCTION = { lait: 'Lait', oeufs: 'Œufs', laine: 'Laine', viande: 'Viande', autre: 'Autre' }

const formatDate = (d) => new Date(d).toLocaleDateString('fr-FR')
const nomAnimal = (a) => (a?.nom ? `${a.nom} (${a.numero_identification})` : a?.numero_identification)

function Carte({ titre, valeur, alerte = false }) {
  return (
    <div className={`carte ${alerte ? 'carte-alerte' : ''}`}>
      <span className="carte-titre">{titre}</span>
      <span className="carte-valeur">{valeur}</span>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    api.get('/dashboard')
      .then((res) => setStats(res.data))
      .catch(() => setErreur('Impossible de charger le tableau de bord.'))
  }, [])

  if (erreur) return <div className="alerte alerte-erreur">{erreur}</div>
  if (!stats) return <p className="chargement">Chargement...</p>

  const nbMalades = stats.animaux_malades.length

  return (
    <>
      <h1>Tableau de bord</h1>

      <div className="cartes">
        <Carte titre="Élevages" valeur={stats.nb_elevages} />
        <Carte titre="Animaux actifs" valeur={stats.nb_animaux_actifs} />
        <Carte titre="Animaux à surveiller" valeur={nbMalades} alerte={nbMalades > 0} />
        <Carte titre="Coût alimentation (mois)" valeur={`${Number(stats.cout_alimentation_mois).toFixed(2)} DH`} />
        <Carte titre="Coût santé (mois)" valeur={`${Number(stats.cout_sante_mois).toFixed(2)} DH`} />
      </div>

      <div className="grille-2">
        <section className="panneau">
          <h2>🥛 Production du mois</h2>
          {stats.production_du_mois.length === 0 ? (
            <p className="vide">Aucune production ce mois-ci.</p>
          ) : (
            <ul className="liste">
              {stats.production_du_mois.map((p) => (
                <li key={p.type + p.unite}>
                  <span>{LIBELLES_PRODUCTION[p.type] || p.type}</span>
                  <strong>{Number(p.total).toFixed(1)} {p.unite}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panneau">
          <h2>⏰ Rappels de traitement (7 jours)</h2>
          {stats.rappels_traitements_7_jours.length === 0 ? (
            <p className="vide">Aucun rappel prévu.</p>
          ) : (
            <ul className="liste">
              {stats.rappels_traitements_7_jours.map((t) => (
                <li key={t.id}>
                  <span>{t.produit} — {nomAnimal(t.animal)}</span>
                  <strong>{formatDate(t.prochaine_date)}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panneau">
          <h2>🍼 Mises bas prévues (30 jours)</h2>
          {stats.mises_bas_30_jours.length === 0 ? (
            <p className="vide">Aucune mise bas prévue.</p>
          ) : (
            <ul className="liste">
              {stats.mises_bas_30_jours.map((r) => (
                <li key={r.id}>
                  <span>{nomAnimal(r.animal)}</span>
                  <strong>{formatDate(r.date_mise_bas_prevue)}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panneau">
          <h2>🤒 Animaux à surveiller</h2>
          {nbMalades === 0 ? (
            <p className="vide">Tous les animaux sont en bonne santé.</p>
          ) : (
            <ul className="liste">
              {stats.animaux_malades.map((a) => (
                <li key={a.id}>
                  <span>{nomAnimal(a)} — {a.elevage?.nom}</span>
                  <span className={`badge badge-${a.etat_sante}`}>
                    {a.etat_sante === 'malade' ? 'Malade' : 'En traitement'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}