import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { Badge, Card, Chargement, Vide, formatDate } from '../../components/ui'

const TON = { postule: 'attention', valide: 'ok', selectionne: 'ok', refuse: 'danger' }
const LIB = { postule: 'En attente', valide: 'Validée', selectionne: 'Sélectionné(e)', refuse: 'Refusée' }

export default function Candidatures() {
  const [l, setL] = useState(null)
  useEffect(() => { api.candidatures().then(setL) }, [])
  if (!l) return <Chargement />
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Mes candidatures</h1>
      {l.length === 0 ? <Vide titre="Vous n'avez pas encore postulé" texte="Consultez les opportunités et postulez avec votre CV publié." action={<Link to="/app/offres" className="rounded-md bg-lagon px-4 py-2.5 text-sm font-medium text-white">Voir les opportunités</Link>} /> : (
        <ul className="space-y-3">{l.map((c) => (
          <li key={c.id}><Card className="flex flex-wrap items-center justify-between gap-3">
            <div><Link to={`/app/offres/${c.offre_id}`} className="font-bold hover:underline">{c.offre_titre}</Link><p className="text-xs text-encre-500">Envoyée le {formatDate(c.date)}{c.offre_statut === 'cloturee' && ' · offre clôturée'}</p></div>
            <Badge tone={TON[c.statut]}>{LIB[c.statut]}</Badge></Card></li>))}</ul>)}
    </div>
  )
}
