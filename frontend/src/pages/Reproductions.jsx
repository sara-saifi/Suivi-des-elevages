import { Baby } from 'lucide-react'
import PageCrud, { Badge, nomPar, nombre, formatDate, aujourdhui, dansLesDerniersJours } from '../components/PageCrud'

// Type du nouveau-né = type de l'élevage
const TYPES = {
  bovin:   { animal: 'Vache',    elevage: 'Bovin',   couleur: 'vert' },
  ovin:    { animal: 'Mouton',   elevage: 'Ovin',    couleur: 'bleu' },
  caprin:  { animal: 'Chèvre',   elevage: 'Caprin',  couleur: 'orange' },
  avicole: { animal: 'Volaille', elevage: 'Avicole', couleur: 'violet' },
}

const sexeTexte = (s) => (s === 'femelle' ? 'Femelle' : 'Mâle')

export default function Reproductions() {
  return (
    <PageCrud
      titre="Reproduction"
      sousTitre="Les naissances : chaque nouveau-né devient un animal de l'élevage"
      icone={<Baby size={26} />}
      url="/reproductions"
      nomElement="naissance"
      sources={{ elevages: '/elevages' }}
      nouveau={() => ({ sexe: 'femelle', date_naissance: aujourdhui() })}
      aide="Le nouveau-né est ajouté automatiquement dans la page Animaux. Son type (vache, mouton…) est celui de l'élevage."
      recherche={(r, listes) => `${r.numero_identification || ''} ${nomPar(listes.elevages, r.elevage_id)}`}
      filtres={[
        {
          cle: 'elevage_id',
          label: 'Tous les élevages',
          options: (listes) => (listes.elevages || []).map((e) => ({ v: e.id, l: e.nom })),
        },
        {
          cle: 'sexe',
          label: 'Tous les sexes',
          options: [{ v: 'femelle', l: 'Femelles' }, { v: 'male', l: 'Mâles' }],
        },
      ]}
      resume={(lignes) => [
        { label: 'Naissances (30 j)', valeur: lignes.filter((r) => dansLesDerniersJours(r.date_naissance, 30)).length },
        { label: 'Total des naissances', valeur: lignes.length, couleur: 'bleu' },
        { label: 'Femelles', valeur: lignes.filter((r) => r.sexe === 'femelle').length, couleur: 'violet' },
        { label: 'Mâles', valeur: lignes.filter((r) => r.sexe === 'male').length, couleur: 'orange' },
      ]}
      colonnes={[
        { titre: 'Date de naissance', rendu: (r) => formatDate(r.date_naissance) },
        { titre: 'Code', rendu: (r) => <strong>{r.numero_identification}</strong> },
        {
          titre: 'Type',
          rendu: (r) => {
            const t = TYPES[r.espece]
            return t ? <Badge couleur={t.couleur}>{t.animal}</Badge> : '—'
          },
        },
        { titre: 'Sexe', rendu: (r) => sexeTexte(r.sexe) },
        { titre: 'Poids', rendu: (r) => (r.poids ? `${nombre(r.poids)} kg` : '—') },
        { titre: 'Élevage', rendu: (r, listes) => nomPar(listes.elevages, r.elevage_id) },
      ]}
      champs={[
        {
          nom: 'elevage_id', label: 'Élevage où il est né', type: 'select', requis: true,
          options: (listes) =>
            (listes.elevages || []).map((e) => ({ v: e.id, l: `${e.nom} (${TYPES[e.type]?.elevage || e.type})` })),
        },
        { nom: 'numero_identification', label: 'Code du nouveau-né', requis: true, placeholder: 'Ex : MA-BOV-020' },
        {
          nom: 'sexe', label: 'Sexe', type: 'select', requis: true,
          options: [{ v: 'femelle', l: 'Femelle' }, { v: 'male', l: 'Mâle' }],
        },
        { nom: 'date_naissance', label: 'Date de naissance', type: 'date', requis: true },
        { nom: 'poids', label: 'Poids à la naissance (kg)', type: 'number', step: '0.1', min: 0 },
      ]}
    />
  )
}