import { Baby } from 'lucide-react'
import PageCrud, {
  Badge, animalPar, libelleAnimal, formatDate, joursAvant, nombre,
} from '../components/PageCrud'

export const STATUTS_REPRO = {
  en_attente: ['En attente', 'gris'],
  gestante: ['Gestante', 'violet'],
  mise_bas: ['Mise bas', 'vert'],
  echec: ['Échec', 'rouge'],
}
const TYPES = { naturelle: 'Naturelle', insemination: 'Insémination' }

const estFemelle = (a) => String(a.sexe || '').toLowerCase().startsWith('f')

// Date prévue + compte à rebours
function Prevue({ r }) {
  if (!r.date_mise_bas_prevue) return '—'
  const j = joursAvant(r.date_mise_bas_prevue)
  const attente = ['en_attente', 'gestante'].includes(r.statut)
  if (attente && j >= 0 && j <= 30) {
    return <Badge couleur="orange">{formatDate(r.date_mise_bas_prevue)} · dans {j} j</Badge>
  }
  return formatDate(r.date_mise_bas_prevue)
}

export default function Reproductions() {
  return (
    <PageCrud
      titre="Reproduction"
      sousTitre="Saillies, gestations et mises bas"
      icone={<Baby size={26} />}
      url="/reproductions"
      nomElement="reproduction"
      sources={{ animaux: '/animals' }}
      nouveau={{ type: 'naturelle', statut: 'en_attente' }}
      aide="La date de mise bas prévue est calculée automatiquement selon l'espèce."
      recherche={(r, listes) =>
        `${animalPar(listes.animaux, r.animal_id)} ${animalPar(listes.animaux, r.male_id)}`}
      filtres={[
        { cle: 'statut', label: 'Tous les statuts', options: Object.entries(STATUTS_REPRO).map(([v, [l]]) => ({ v, l })) },
        { cle: 'type', label: 'Tous les types', options: Object.entries(TYPES).map(([v, l]) => ({ v, l })) },
      ]}
      resume={(lignes) => [
        { label: 'Gestantes', valeur: lignes.filter((r) => r.statut === 'gestante').length, couleur: 'violet' },
        {
          label: 'Mises bas (30 j à venir)',
          valeur: lignes.filter((r) => {
            const j = joursAvant(r.date_mise_bas_prevue)
            return ['en_attente', 'gestante'].includes(r.statut) && j !== null && j >= 0 && j <= 30
          }).length,
          couleur: 'orange',
        },
        { label: 'Petits nés', valeur: nombre(lignes.reduce((s, r) => s + Number(r.nombre_petits || 0), 0)) },
        { label: 'Échecs', valeur: lignes.filter((r) => r.statut === 'echec').length, couleur: 'rouge' },
      ]}
      colonnes={[
        { titre: 'Femelle', rendu: (r, listes) => <strong>{animalPar(listes.animaux, r.animal_id)}</strong> },
        { titre: 'Mâle', rendu: (r, listes) => (r.male_id ? animalPar(listes.animaux, r.male_id) : '—') },
        { titre: 'Type', rendu: (r) => TYPES[r.type] || '—' },
        { titre: 'Saillie', rendu: (r) => formatDate(r.date_saillie) },
        { titre: 'Mise bas prévue', rendu: (r) => <Prevue r={r} /> },
        { titre: 'Mise bas réelle', rendu: (r) => formatDate(r.date_mise_bas) },
        { titre: 'Petits', rendu: (r) => r.nombre_petits ?? '—' },
        {
          titre: 'Statut',
          rendu: (r) => {
            const [l, c] = STATUTS_REPRO[r.statut] || ['—', 'gris']
            return <Badge couleur={c}>{l}</Badge>
          },
        },
      ]}
      champs={[
        {
          nom: 'animal_id', label: 'Femelle', type: 'select', requis: true,
          options: (listes) => (listes.animaux || []).filter(estFemelle).map((a) => ({ v: a.id, l: libelleAnimal(a) })),
        },
        {
          nom: 'male_id', label: 'Mâle (facultatif)', type: 'select', vide: '— Inconnu / insémination —',
          options: (listes) =>
            (listes.animaux || []).filter((a) => !estFemelle(a)).map((a) => ({ v: a.id, l: libelleAnimal(a) })),
        },
        {
          nom: 'type', label: 'Type', type: 'select', requis: true,
          options: Object.entries(TYPES).map(([v, l]) => ({ v, l })),
        },
        { nom: 'date_saillie', label: 'Date de saillie', type: 'date', requis: true },
        {
          nom: 'statut', label: 'Statut', type: 'select', requis: true,
          options: Object.entries(STATUTS_REPRO).map(([v, [l]]) => ({ v, l })),
        },
        { nom: 'date_mise_bas', label: 'Date de mise bas réelle', type: 'date' },
        { nom: 'nombre_petits', label: 'Nombre de petits', type: 'number', min: 0 },
      ]}
    />
  )
}