import PageCrud, { Badge, nomPar, nombre, versDate } from '../components/PageCrud'

export const ETATS = {
  sain: ['Sain', 'vert'],
  malade: ['Malade', 'rouge'],
  en_traitement: ['En traitement', 'orange'],
}
export const STATUTS = {
  actif: ['Actif', 'vert'],
  vendu: ['Vendu', 'bleu'],
  mort: ['Mort', 'gris'],
}
const ESPECES = ['Vache', 'Taureau', 'Veau', 'Mouton', 'Brebis', 'Agneau', 'Chèvre', 'Bouc', 'Poule']

// Âge à partir de la date de naissance
function age(s) {
  const n = versDate(s)
  if (!n) return '—'
  const d = new Date()
  let mois = (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth()
  if (d.getDate() < n.getDate()) mois--
  if (mois < 0) return '—'
  if (mois < 12) return `${mois} mois`
  const ans = Math.floor(mois / 12)
  return `${ans} an${ans > 1 ? 's' : ''}`
}

const sexeTexte = (s) => (String(s || '').toLowerCase().startsWith('f') ? 'Femelle' : 'Mâle')

// Petite icône vache (titre)
function IconeVache() {
  return (
    <svg width="30" height="23" viewBox="0 0 32 24" fill="currentColor" aria-hidden="true">
      <path d="M3 8.2C3 7 4 6 5.2 6h1.3l1-1.8L8.6 6h13.6c2.6 0 4.7 1.6 5.5 3.9l1.6.3c.8.2 1.3.9 1.3 1.7v1c0 .6-.5 1.1-1.1 1.1h-1.1V21h-2.4v-4.6h-1.6V21h-2.4v-5.3H12V21H9.6v-4.6H8V21H5.6v-7.8C4 12.6 3 11 3 9.4z" />
    </svg>
  )
}

export default function Animaux() {
  return (
    <PageCrud
      titre="Animaux"
      sousTitre="Le cheptel de vos élevages"
      icone={<IconeVache />}
      url="/animals"
      nomElement="animal"
      sources={{ elevages: '/elevages' }}
      nouveau={{ sexe: 'femelle', etat_sante: 'sain', statut: 'actif' }}
      recherche={(a, listes) =>
        `${a.numero_identification} ${a.nom || ''} ${a.espece || ''} ${a.race || ''} ${nomPar(listes.elevages, a.elevage_id)}`}
      filtres={[
        {
          cle: 'elevage_id',
          label: 'Tous les élevages',
          options: (listes) => (listes.elevages || []).map((e) => ({ v: e.id, l: e.nom })),
        },
        {
          cle: 'espece',
          label: 'Toutes les espèces',
          options: (listes, lignes) =>
            [...new Set(lignes.map((l) => l.espece).filter(Boolean))].map((e) => ({ v: e, l: e })),
        },
        { cle: 'etat_sante', label: 'Toute santé', options: Object.entries(ETATS).map(([v, [l]]) => ({ v, l })) },
        { cle: 'statut', label: 'Tous les statuts', options: Object.entries(STATUTS).map(([v, [l]]) => ({ v, l })) },
      ]}
      resume={(lignes) => [
        { label: 'Animaux actifs', valeur: lignes.filter((a) => a.statut === 'actif').length },
        { label: 'Malades', valeur: lignes.filter((a) => a.etat_sante === 'malade').length, couleur: 'rouge' },
        { label: 'En traitement', valeur: lignes.filter((a) => a.etat_sante === 'en_traitement').length, couleur: 'orange' },
        { label: 'Vendus', valeur: lignes.filter((a) => a.statut === 'vendu').length, couleur: 'bleu' },
      ]}
      colonnes={[
        { titre: 'N° identification', rendu: (a) => <strong>{a.numero_identification}</strong> },
        { titre: 'Nom', rendu: (a) => a.nom || '—' },
        {
          titre: 'Espèce / Race',
          rendu: (a) => (
            <>
              {a.espece || '—'}
              {a.race && <small className="crud-sous">{a.race}</small>}
            </>
          ),
        },
        { titre: 'Sexe', rendu: (a) => sexeTexte(a.sexe) },
        { titre: 'Âge', rendu: (a) => age(a.date_naissance) },
        { titre: 'Poids', rendu: (a) => (a.poids ? `${nombre(a.poids)} kg` : '—') },
        { titre: 'Élevage', rendu: (a, listes) => nomPar(listes.elevages, a.elevage_id) },
        {
          titre: 'Santé',
          rendu: (a) => {
            const [t, c] = ETATS[a.etat_sante] || ['—', 'gris']
            return <Badge couleur={c}>{t}</Badge>
          },
        },
        {
          titre: 'Statut',
          rendu: (a) => {
            const [t, c] = STATUTS[a.statut] || ['—', 'gris']
            return <Badge couleur={c}>{t}</Badge>
          },
        },
      ]}
      champs={[
        {
          nom: 'elevage_id', label: 'Élevage', type: 'select', requis: true,
          options: (listes) => (listes.elevages || []).map((e) => ({ v: e.id, l: e.nom })),
        },
        { nom: 'numero_identification', label: 'N° d\'identification', requis: true, placeholder: 'Ex : MA-BOV-010' },
        { nom: 'nom', label: 'Nom', placeholder: 'Ex : Hanna' },
        { nom: 'espece', label: 'Espèce', requis: true, suggestions: ESPECES, placeholder: 'Vache, Mouton…' },
        { nom: 'race', label: 'Race', placeholder: 'Ex : Holstein' },
        {
          nom: 'sexe', label: 'Sexe', type: 'select', requis: true,
          options: [{ v: 'femelle', l: 'Femelle' }, { v: 'male', l: 'Mâle' }],
        },
        { nom: 'date_naissance', label: 'Date de naissance', type: 'date' },
        { nom: 'poids', label: 'Poids (kg)', type: 'number', step: '0.1', min: 0 },
        {
          nom: 'etat_sante', label: 'État de santé', type: 'select', requis: true,
          options: Object.entries(ETATS).map(([v, [l]]) => ({ v, l })),
        },
        {
          nom: 'statut', label: 'Statut', type: 'select', requis: true,
          options: Object.entries(STATUTS).map(([v, [l]]) => ({ v, l })),
        },
      ]}
    />
  )
}