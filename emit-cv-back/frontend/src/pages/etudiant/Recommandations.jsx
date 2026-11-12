import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { Chargement, Vide } from '../../components/ui'
import { CarteOffre } from './Opportunites'

export default function Recommandations() {
  const [recos, setRecos] = useState(null)
  useEffect(() => { api.recommandations().then(setRecos) }, [])
  if (!recos) return <Chargement />
  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold">Recommandations</h1><p className="text-encre-500">Les offres ouvertes qui correspondent le mieux à votre CV, classées par score.</p></div>
      {recos.length === 0 ? <Vide titre="Aucune recommandation pour l'instant" texte="Il faut un CV publié et au moins une offre ouverte. Complétez vos compétences pour améliorer vos scores." action={<Link to="/app/cv" className="rounded-md bg-lagon px-4 py-2.5 text-sm font-medium text-white">Gérer mes CV</Link>} />
        : <div className="grid gap-4 md:grid-cols-2">{recos.map((o) => <CarteOffre key={o.id} o={o} />)}</div>}
    </div>
  )
}
