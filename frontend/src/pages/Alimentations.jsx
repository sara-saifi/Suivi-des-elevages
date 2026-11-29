import { Leaf } from 'lucide-react'
import PageCrud, {
  nomPar, animalPar, libelleAnimal, formatDate, nombre, aujourdhui, dansLesDerniersJours,
} from '../components/PageCrud'

const ALIMENTS = ['Foin', 'Paille', 'Orge', 'Maïs', 'Luzerne', 'Son de blé', 'Ensilage', 'Concentré', 'Pierre à lécher']
const UNITES = ['kg', 't', 'botte', 'sac', 'L']

// Quantité convertie en kg (pour les totaux)
const enKg = (a) => Number(a.quantite || 0) * (a.unite === 't' ? 1000 : 1)

export default function Alimentations() {
  return (
    <PageCrud
      titre="Alimentation"
      sousTitre="Rations et consommation d'aliments"
      icone={<Leaf size={26} />}
      url="/alimentations"
      nomElement="alimentation"
      sources={{ elevages: '/elevages', animaux: '/animals' }}
      nouveau={() => ({ unite: 'kg', date_alimentation: aujourdhui() })}
      recherche={(a, listes) => `${a.aliment} ${nomPar(listes.elevages, a.elevage_id)}`}
      filtres={[
        {
          cle: 'elevage_id',
          label: 'Tous les élevages',
          options: (listes) => (listes.elevages || []).map((e) => ({ v: e.id, l: e.nom })),
        },
        {
          cle: 'aliment',
          label: 'Tous les aliments',
          options: (listes, lignes) =>
            [...new Set(lignes.map((l) => l.aliment).filter(Boolean))].map((x) => ({ v: x, l: x })),
        },
      ]}
      resume={(lignes) => {
        const recents = lignes.filter((a) => dansLesDerniersJours(a.date_alimentation, 30))
        const kg = recents.reduce((s, a) => s + enKg(a), 0)
        return [
          { label: 'Consommé (30 j)', valeur: kg >= 1000 ? `${nombre(kg / 1000)} t` : `${nombre(kg)} kg` },
          { label: 'Coût (30 j)', valeur: `${nombre(recents.reduce((s, a) => s + Number(a.cout || 0), 0))} DH`, couleur: 'orange' },
          { label: 'Distributions', valeur: lignes.length, couleur: 'bleu' },
        ]
      }}
      colonnes={[
        { titre: 'Date', rendu: (a) => formatDate(a.date_alimentation) },
        { titre: 'Élevage', rendu: (a, listes) => nomPar(listes.elevages, a.elevage_id) },
        { titre: 'Animal', rendu: (a, listes) => (a.animal_id ? animalPar(listes.animaux, a.animal_id) : <em>Tout l'élevage</em>) },
        { titre: 'Aliment', rendu: (a) => <strong>{a.aliment}</strong> },
        { titre: 'Quantité', rendu: (a) => `${nombre(a.quantite)} ${a.unite || 'kg'}` },
        { titre: 'Coût', rendu: (a) => (a.cout ? `${nombre(a.cout)} DH` : '—') },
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
        { nom: 'aliment', label: 'Aliment', requis: true, suggestions: ALIMENTS, placeholder: 'Foin, orge…' },
        { nom: 'date_alimentation', label: 'Date', type: 'date', requis: true },
        { nom: 'quantite', label: 'Quantité', type: 'number', step: '0.01', min: 0, requis: true },
        { nom: 'unite', label: 'Unité', type: 'select', requis: true, options: UNITES.map((u) => ({ v: u, l: u })) },
        { nom: 'cout', label: 'Coût (DH)', type: 'number', step: '0.01', min: 0 },
      ]}
    />
  )
}