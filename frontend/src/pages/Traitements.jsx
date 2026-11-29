import { BriefcaseMedical } from 'lucide-react'
import PageCrud, {
  Badge, animalPar, libelleAnimal, formatDate, joursAvant, nombre, aujourdhui,
} from '../components/PageCrud'

export const TYPES_TRAITEMENT = {
  vaccination: ['Vaccination', 'bleu'],
  soin: ['Soin', 'vert'],
  vermifuge: ['Vermifuge', 'violet'],
  autre: ['Autre', 'gris'],
}

// Affiche la prochaine date avec une couleur selon l'urgence
function Prochaine({ date }) {
  if (!date) return '—'
  const j = joursAvant(date)
  if (j < 0) return <Badge couleur="rouge">{formatDate(date)} · en retard</Badge>
  if (j <= 7) return <Badge couleur="orange">{formatDate(date)} · {j === 0 ? 'aujourd\'hui' : `dans ${j} j`}</Badge>
  return <span>{formatDate(date)}</span>
}

export default function Traitements() {
  return (
    <PageCrud
      titre="Santé & Traitements"
      sousTitre="Vaccinations, soins et suivi vétérinaire"
      icone={<BriefcaseMedical size={26} />}
      url="/traitements"
      nomElement="traitement"
      sources={{ animaux: '/animals' }}
      nouveau={() => ({ type: 'vaccination', date_traitement: aujourdhui() })}
      recherche={(t, listes) =>
        `${t.produit} ${t.veterinaire || ''} ${t.observations || ''} ${animalPar(listes.animaux, t.animal_id)}`}
      filtres={[
        { cle: 'type', label: 'Tous les types', options: Object.entries(TYPES_TRAITEMENT).map(([v, [l]]) => ({ v, l })) },
        {
          cle: 'animal_id',
          label: 'Tous les animaux',
          options: (listes) => (listes.animaux || []).map((a) => ({ v: a.id, l: libelleAnimal(a) })),
        },
      ]}
      resume={(lignes) => [
        { label: 'Traitements', valeur: lignes.length },
        { label: 'Rappels à venir', valeur: lignes.filter((t) => t.prochaine_date && joursAvant(t.prochaine_date) >= 0).length, couleur: 'orange' },
        { label: 'Rappels en retard', valeur: lignes.filter((t) => t.prochaine_date && joursAvant(t.prochaine_date) < 0).length, couleur: 'rouge' },
        { label: 'Coût total', valeur: `${nombre(lignes.reduce((s, t) => s + Number(t.cout || 0), 0))} DH`, couleur: 'bleu' },
      ]}
      colonnes={[
        { titre: 'Date', rendu: (t) => formatDate(t.date_traitement) },
        { titre: 'Animal', rendu: (t, listes) => <strong>{animalPar(listes.animaux, t.animal_id)}</strong> },
        {
          titre: 'Type',
          rendu: (t) => {
            const [l, c] = TYPES_TRAITEMENT[t.type] || ['—', 'gris']
            return <Badge couleur={c}>{l}</Badge>
          },
        },
        {
          titre: 'Produit',
          rendu: (t) => (
            <>
              {t.produit}
              {t.dose && <small className="crud-sous">Dose : {t.dose}</small>}
            </>
          ),
        },
        { titre: 'Vétérinaire', rendu: (t) => t.veterinaire || '—' },
        { titre: 'Prochaine date', rendu: (t) => <Prochaine date={t.prochaine_date} /> },
        { titre: 'Coût', rendu: (t) => (t.cout ? `${nombre(t.cout)} DH` : '—') },
      ]}
      champs={[
        {
          nom: 'animal_id', label: 'Animal', type: 'select', requis: true,
          options: (listes) => (listes.animaux || []).map((a) => ({ v: a.id, l: libelleAnimal(a) })),
        },
        {
          nom: 'type', label: 'Type', type: 'select', requis: true,
          options: Object.entries(TYPES_TRAITEMENT).map(([v, [l]]) => ({ v, l })),
        },
        { nom: 'produit', label: 'Produit', requis: true, placeholder: 'Ex : Vaccin fièvre aphteuse' },
        { nom: 'dose', label: 'Dose', placeholder: 'Ex : 5 ml' },
        { nom: 'date_traitement', label: 'Date du traitement', type: 'date', requis: true },
        { nom: 'prochaine_date', label: 'Prochaine date (rappel)', type: 'date' },
        { nom: 'veterinaire', label: 'Vétérinaire', placeholder: 'Ex : Dr Amrani' },
        { nom: 'cout', label: 'Coût (DH)', type: 'number', step: '0.01', min: 0 },
        { nom: 'observations', label: 'Observations', type: 'textarea', pleine: true },
      ]}
    />
  )
}