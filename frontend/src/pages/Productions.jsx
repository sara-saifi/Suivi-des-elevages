import { BarChart3 } from 'lucide-react'
import PageCrud, {
  Badge, nomPar, animalPar, libelleAnimal, formatDate, nombre, aujourdhui, dansLesDerniersJours,
} from '../components/PageCrud'

// Tous les produits : nom affiché, couleur, unité
export const PRODUITS = {
  lait:          { label: 'Lait',                   couleur: 'bleu',   unite: 'L' },
  lait_fermente: { label: 'Lait fermenté (Lben)',   couleur: 'bleu',   unite: 'L' },
  beurre:        { label: 'Beurre',                 couleur: 'orange', unite: 'kg' },
  fromage:       { label: 'Fromage',                couleur: 'orange', unite: 'kg' },
  viande:        { label: 'Viande',                 couleur: 'rouge',  unite: 'kg' },
  laine:         { label: 'Laine',                  couleur: 'gris',   unite: 'kg' },
  oeufs:         { label: 'Œufs',                   couleur: 'violet', unite: 'pièces' },
}

// Produits possibles selon le type d'élevage (comme dans le backend)
const PRODUITS_PAR_ELEVAGE = {
  bovin:   ['lait', 'lait_fermente', 'beurre', 'fromage', 'viande'],
  ovin:    ['viande', 'laine', 'lait'],
  caprin:  ['lait', 'fromage', 'viande'],
  avicole: ['oeufs', 'viande'],
}

const TYPES_ELEVAGE = { bovin: 'Bovin', ovin: 'Ovin', caprin: 'Caprin', avicole: 'Avicole' }

// Total d'un produit sur les 30 derniers jours
const total30 = (lignes, type) =>
  lignes
    .filter((p) => p.type === type && dansLesDerniersJours(p.date_production, 30))
    .reduce((s, p) => s + Number(p.quantite || 0), 0)

// Options du champ "Type" selon l'élevage choisi
const optionsProduits = (listes, form) => {
  const elevage = (listes.elevages || []).find((e) => String(e.id) === String(form.elevage_id))
  if (!elevage) return []
  return (PRODUITS_PAR_ELEVAGE[elevage.type] || []).map((cle) => ({
    v: cle,
    l: `${PRODUITS[cle].label} (${PRODUITS[cle].unite})`,
  }))
}

export default function Productions() {
  return (
    <PageCrud
      titre="Production"
      sousTitre="Les produits dépendent du type de l'élevage"
      icone={<BarChart3 size={26} />}
      url="/productions"
      nomElement="production"
      sources={{ elevages: '/elevages', animaux: '/animals' }}
      nouveau={() => ({ date_production: aujourdhui() })}
      aide="Choisissez d'abord l'élevage : la liste « Produit » propose seulement ses produits. L'unité (L, kg, pièces) est ajoutée automatiquement."
      recherche={(p, listes) =>
        `${PRODUITS[p.type]?.label || p.type} ${nomPar(listes.elevages, p.elevage_id)} ${animalPar(listes.animaux, p.animal_id)}`}
      filtres={[
        {
          cle: 'type',
          label: 'Tous les produits',
          options: Object.entries(PRODUITS).map(([v, p]) => ({ v, l: p.label })),
        },
        {
          cle: 'elevage_id',
          label: 'Tous les élevages',
          options: (listes) => (listes.elevages || []).map((e) => ({ v: e.id, l: e.nom })),
        },
      ]}
      resume={(lignes) => [
        { label: 'Lait (30 j)', valeur: `${nombre(total30(lignes, 'lait'))} L`, couleur: 'bleu' },
        { label: 'Œufs (30 j)', valeur: nombre(total30(lignes, 'oeufs')), couleur: 'violet' },
        { label: 'Viande (30 j)', valeur: `${nombre(total30(lignes, 'viande'))} kg`, couleur: 'rouge' },
        { label: 'Enregistrements', valeur: lignes.length },
      ]}
      colonnes={[
        { titre: 'Date', rendu: (p) => formatDate(p.date_production) },
        { titre: 'Élevage', rendu: (p, listes) => nomPar(listes.elevages, p.elevage_id) },
        { titre: 'Animal', rendu: (p, listes) => (p.animal_id ? animalPar(listes.animaux, p.animal_id) : <em>Tout l'élevage</em>) },
        {
          titre: 'Produit',
          rendu: (p) => {
            const produit = PRODUITS[p.type]
            return produit ? <Badge couleur={produit.couleur}>{produit.label}</Badge> : p.type
          },
        },
        { titre: 'Quantité', rendu: (p) => <strong>{nombre(p.quantite)} {p.unite}</strong> },
      ]}
      champs={[
        {
          nom: 'elevage_id', label: 'Élevage', type: 'select', requis: true,
          reinitialise: ['animal_id', 'type'], // on change d'élevage -> on rechoisit
          options: (listes) =>
            (listes.elevages || []).map((e) => ({ v: e.id, l: `${e.nom} (${TYPES_ELEVAGE[e.type] || e.type})` })),
        },
        {
          nom: 'animal_id', label: 'Animal (facultatif)', type: 'select', vide: '— Tout l\'élevage —',
          options: (listes, form) =>
            (listes.animaux || [])
              .filter((a) => String(a.elevage_id) === String(form.elevage_id))
              .map((a) => ({ v: a.id, l: libelleAnimal(a) })),
        },
        {
          nom: 'type', label: 'Produit', type: 'select', requis: true,
          vide: '— Choisir (après l\'élevage) —',
          options: optionsProduits,
        },
        { nom: 'date_production', label: 'Date', type: 'date', requis: true },
        { nom: 'quantite', label: 'Quantité', type: 'number', step: '0.01', min: 0, requis: true },
      ]}
    />
  )
}