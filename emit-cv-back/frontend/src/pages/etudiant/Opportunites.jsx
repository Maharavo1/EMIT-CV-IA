import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { Badge, Card, Chargement, Input, Select, TYPES_OFFRE, Vide, formatDate } from '../../components/ui'
import { ScoreBadge } from '../../components/Score'

export function CarteOffre({ o }) {
  return (
    <Link to={`/app/offres/${o.id}`} className="block"><Card className="flex h-full items-start gap-4 hover:border-lagon">
      {o.score != null && <ScoreBadge score={o.score} />}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{o.titre}</h2><Badge tone="info">{TYPES_OFFRE[o.type]}</Badge>{o.a_postule && <Badge tone="ok">Candidature envoyée</Badge>}</div>
        <p className="mt-1 line-clamp-2 text-sm text-encre-500">{o.description || o.criteres.map((c) => c.competence).join(', ')}</p>
        <p className="mt-2 text-xs text-encre-500">{o.date_limite ? `Jusqu'au ${formatDate(o.date_limite)}` : 'Sans date limite'}{o.mentions_noms.length > 0 && ` · ${o.mentions_noms.join(', ')}`}</p>
      </div>
    </Card></Link>
  )
}

export default function Opportunites() {
  const [offres, setOffres] = useState(null)
  const [q, setQ] = useState('')
  const [type, setType] = useState('')
  useEffect(() => {
    const t = setTimeout(() => api.offres({ q: q || undefined, type: type || undefined }).then(setOffres), 250)
    return () => clearTimeout(t)
  }, [q, type])
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Opportunités</h1>
      <div className="flex flex-wrap gap-3">
        <Input aria-label="Rechercher une offre" placeholder="Rechercher (titre, description)…" className="max-w-xs" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select aria-label="Type d'offre" className="w-44" value={type} onChange={(e) => setType(e.target.value)}><option value="">Tous les types</option>{Object.entries(TYPES_OFFRE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
      </div>
      {!offres ? <Chargement /> : offres.length === 0 ? <Vide titre="Aucune offre ouverte" texte="Revenez bientôt : vous serez notifié dès qu'une offre correspond à votre profil." /> :
        <div className="grid gap-4 md:grid-cols-2">{offres.map((o) => <CarteOffre key={o.id} o={o} />)}</div>}
    </div>
  )
}
