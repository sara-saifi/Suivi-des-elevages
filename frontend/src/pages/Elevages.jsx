import { Warehouse } from 'lucide-react'
import PageCrud, { Badge, Jauge, nombre } from '../components/PageCrud'

// Les 4 types d'élevage (la valeur envoyée au backend est en minuscules)
export const TYPES_ELEVAGE = {
  bovin:   { label: 'Bovin',   animaux: 'vaches',    couleur: 'vert' },
  ovin:    { label: 'Ovin',    animaux: 'moutons',   couleur: 'bleu' },
  caprin:  { label: 'Caprin',  animaux: 'chèvres',   couleur: 'orange' },
  avicole: { label: 'Avicole', animaux: 'volailles', couleur: 'violet' },
}

// Options de la liste : "Bovin (vaches)"…
const OPTIONS_TYPES = Object.entries(TYPES_ELEVAGE).map(([v, t]) => ({
  v,
  l: `${t.label} (${t.animaux})`,
}))

// Nombre d'animaux actifs dans un élevage
const animauxDe = (listes, id) =>
  (listes.animaux || []).filter((a) => String(a.elevage_id) === String(id) && a.statut === 'actif').length

export default function Elevages() {
  return (
    <PageCrud
      titre="Élevages"
      sousTitre="Chaque élevage est spécialisé dans un type d'animal"
      icone={<Warehouse size={26} />}
      url="/elevages"
      nomElement="élevage"
      sources={{ animaux: '/animals' }}
      nouveau={{ type: 'bovin' }}
      aide="Le type de l'élevage définit le type de tous ses animaux (ex : élevage Bovin = vaches)."
      recherche={(e) => `${e.nom} ${TYPES_ELEVAGE[e.type]?.label || ''} ${e.localisation || ''}`}
      filtres={[
        { cle: 'type', label: 'Tous les types', options: OPTIONS_TYPES },
      ]}
      resume={(lignes, listes) => [
        { label: 'Élevages', valeur: lignes.length },
        { label: 'Capacité totale', valeur: nombre(lignes.reduce((s, e) => s + Number(e.capacite || 0), 0)), couleur: 'bleu' },
        { label: 'Animaux actifs', valeur: (listes.animaux || []).filter((a) => a.statut === 'actif').length, couleur: 'orange' },
      ]}
      colonnes={[
        {
          titre: 'Nom',
          rendu: (e) => (
            <>
              <strong>{e.nom}</strong>
              {e.description && <small className="crud-sous">{e.description}</small>}
            </>
          ),
        },
        {
          titre: 'Type',
          rendu: (e) => {
            const t = TYPES_ELEVAGE[e.type]
            return t ? <Badge couleur={t.couleur}>{t.label} · {t.animaux}</Badge> : '—'
          },
        },
        { titre: 'Localisation', rendu: (e) => e.localisation || '—' },
        {
          titre: 'Occupation',
          rendu: (e, listes) => <Jauge valeur={animauxDe(listes, e.id)} max={Number(e.capacite) || 0} />,
        },
      ]}
      champs={[
        { nom: 'nom', label: 'Nom de l\'élevage', requis: true, placeholder: 'Ex : Ferme laitière Souss' },
        { nom: 'type', label: 'Type d\'élevage', type: 'select', requis: true, options: OPTIONS_TYPES },
        { nom: 'localisation', label: 'Localisation', placeholder: 'Ex : Agadir' },
        { nom: 'capacite', label: 'Capacité (animaux)', type: 'number', min: 0 },
        { nom: 'description', label: 'Description', type: 'textarea', pleine: true },
      ]}
    />
  )
}