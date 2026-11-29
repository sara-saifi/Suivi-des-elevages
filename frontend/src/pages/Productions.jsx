import { BarChart3 } from 'lucide-react'
import PageCrud, {
  Badge, nomPar, animalPar, libelleAnimal, formatDate, nombre, aujourdhui, dansLesDerniersJours,
} from '../components/PageCrud'

export const TYPES_PRODUCTION = {
  lait: ['Lait', 'bleu'],
  oeufs: ['Œufs', 'orange'],
  laine: ['Laine', 'gris'],
  viande: ['Viande', 'rouge'],
  autre: ['Autre', 'violet'],
}
const UNITES = ['L', 'kg', 'pièces', 'douzaines']

// Total d'un type sur les 30 derniers jours
const total30 = (lignes, type) =>
  lignes
    .filter((p) => p.type === type && dansLesDerniersJours(p.date_production, 30))
    .reduce((s, p) => s + Number(p.quantite || 0), 0)

export default function Productions() {
  return (
    <PageCrud
      titre="Production"
      sousTitre="Lait, œufs, laine et viande"
      icone={<BarChart3 size={26} />}
      url="/productions"
      nomElement="production"
      sources={{ elevages: '/elevages', animaux: '/animals' }}
      nouveau={() => ({ type: 'lait', unite: 'L', date_production: aujourdhui() })}
      recherche={(p, listes) =>
        `${TYPES_PRODUCTION[p.type]?.[0] || ''} ${nomPar(listes.elevages, p.elevage_id)} ${animalPar(listes.animaux, p.animal_id)}`}
      filtres={[
        { cle: 'type', label: 'Tous les types', options: Object.entries(TYPES_PRODUCTION).map(([v, [l]]) => ({ v, l })) },
        {
          cle: 'elevage_id',
          label: 'Tous les élevages',
          options: (listes) => (listes.elevages || []).map((e) => ({ v: e.id, l: e.nom })),
        },
      ]}
      resume={(lignes) => [
        { label: 'Lait (30 j)', valeur: `${nombre(total30(lignes, 'lait'))} L`, couleur: 'bleu' },
        { label: 'Œufs (30 j)', valeur: nombre(total30(lignes, 'oeufs')), couleur: 'orange' },
        { label: 'Laine (30 j)', valeur: `${nombre(total30(lignes, 'laine'))} kg`, couleur: 'violet' },
        { label: 'Enregistrements', valeur: lignes.length },
      ]}
      colonnes={[
        { titre: 'Date', rendu: (p) => formatDate(p.date_production) },
        { titre: 'Élevage', rendu: (p, listes) => nomPar(listes.elevages, p.elevage_id) },
        { titre: 'Animal', rendu: (p, listes) => (p.animal_id ? animalPar(listes.animaux, p.animal_id) : <em>Tout l'élevage</em>) },
        {
          titre: 'Type',
          rendu: (p) => {
            const [l, c] = TYPES_PRODUCTION[p.type] || ['—', 'gris']
            return <Badge couleur={c}>{l}</Badge>
          },
        },
        { titre: 'Quantité', rendu: (p) => <strong>{nombre(p.quantite)} {p.unite}</strong> },
      ]}
      champs={[
        {
          nom: 'elevage_id', label: 'Élevage', type: 'select', requis: true, reinitialise: ['animal_id'],
          options: (listes) => (listes.elevages || []).map((e) => ({ v: e.id, l: e.nom })),
        },
        {
          nom: 'animal_id', label: 'Animal (facultatif)', type: 'select', vide: '— Tout l\'élevage —',
          options: (listes, form) =>
            (listes.animaux || [])
              .filter((a) => !form.elevage_id || String(a.elevage_id) === String(form.elevage_id))
              .map((a) => ({ v: a.id, l: libelleAnimal(a) })),
        },
        {
          nom: 'type', label: 'Type', type: 'select', requis: true,
          options: Object.entries(TYPES_PRODUCTION).map(([v, [l]]) => ({ v, l })),
        },
        { nom: 'date_production', label: 'Date', type: 'date', requis: true },
        { nom: 'quantite', label: 'Quantité', type: 'number', step: '0.01', min: 0, requis: true },
        { nom: 'unite', label: 'Unité', type: 'select', requis: true, options: UNITES.map((u) => ({ v: u, l: u })) },
      ]}
    />
  )
}