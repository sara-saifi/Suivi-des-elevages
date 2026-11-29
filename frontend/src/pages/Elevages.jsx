import { Warehouse } from 'lucide-react'
import PageCrud, { Badge, Jauge, nombre } from '../components/PageCrud'

const TYPES = ['Bovin', 'Ovin', 'Caprin', 'Avicole', 'Mixte']

// Nombre d'animaux actifs dans un élevage
const animauxDe = (listes, id) =>
  (listes.animaux || []).filter((a) => String(a.elevage_id) === String(id) && a.statut === 'actif').length

export default function Elevages() {
  return (
    <PageCrud
      titre="Élevages"
      sousTitre="Vos fermes et bâtiments d'élevage"
      icone={<Warehouse size={26} />}
      url="/elevages"
      nomElement="élevage"
      sources={{ animaux: '/animals' }}
      recherche={(e) => `${e.nom} ${e.type || ''} ${e.localisation || ''}`}
      filtres={[
        {
          cle: 'type',
          label: 'Tous les types',
          options: (listes, lignes) =>
            [...new Set(lignes.map((l) => l.type).filter(Boolean))].map((t) => ({ v: t, l: t })),
        },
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
        { titre: 'Type', rendu: (e) => (e.type ? <Badge couleur="vert">{e.type}</Badge> : '—') },
        { titre: 'Localisation', rendu: (e) => e.localisation || '—' },
        { titre: 'Occupation', rendu: (e, listes) => <Jauge valeur={animauxDe(listes, e.id)} max={Number(e.capacite) || 0} /> },
      ]}
      champs={[
        { nom: 'nom', label: 'Nom de l\'élevage', requis: true, placeholder: 'Ex : Ferme laitière Souss' },
        { nom: 'type', label: 'Type', suggestions: TYPES, placeholder: 'Bovin, Ovin…' },
        { nom: 'localisation', label: 'Localisation', placeholder: 'Ex : Agadir' },
        { nom: 'capacite', label: 'Capacité (animaux)', type: 'number', min: 0 },
        { nom: 'description', label: 'Description', type: 'textarea', pleine: true },
      ]}
    />
  )
}