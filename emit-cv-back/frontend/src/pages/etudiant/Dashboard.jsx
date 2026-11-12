import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { Alert, Badge, BarreProgression, Card, Chargement, Vide } from '../../components/ui'
import { ScoreBadge } from '../../components/Score'
import { useAuth } from '../../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [d, setD] = useState(null)
  useEffect(() => {
    Promise.all([api.mesCvs(), api.recommandations(), api.candidatures(), api.moi()]).then(([cvs, recos, cands, moi]) => setD({ cvs, recos, cands, moi }))
  }, [])
  if (!d) return <Chargement />
  const publie = d.cvs.find((c) => c.statut === 'publie')
  const principal = publie || d.cvs[0]
  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold">Bonjour {user.nom.split(' ')[0]}</h1><p className="text-encre-500">Voici où en est votre dossier.</p></div>
      {!publie && <Alert tone="attention">Aucun CV publié : l'EMIT ne peut pas encore vous recommander pour des offres. <Link className="font-medium underline" to={principal ? `/app/cv/${principal.id}` : '/app/cv/nouveau'}>{principal ? 'Terminer et publier mon CV' : 'Créer mon CV'}</Link></Alert>}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="mb-3 font-bold">Mon CV</h2>
          {principal ? <><p className="mb-2 text-sm">{principal.titre} <Badge tone={publie ? 'ok' : 'attention'}>{publie ? 'Publié' : 'Brouillon'}</Badge></p><BarreProgression valeur={principal.completude} label="Complétude" /><Link to={`/app/cv/${principal.id}`} className="mt-3 inline-block text-sm font-medium text-lagon-700 underline">Modifier</Link></>
            : <p className="text-sm text-encre-500">Vous n'avez pas encore de CV.</p>}
        </Card>
        <Card>
          <h2 className="mb-3 font-bold">Disponibilité</h2>
          <p className="text-sm">{d.moi.disponible ? <Badge tone="ok">Disponible</Badge> : <Badge tone="danger">Non disponible</Badge>}</p>
          <Link to="/app/profil" className="mt-3 inline-block text-sm font-medium text-lagon-700 underline">Mettre à jour</Link>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold">Candidatures</h2>
          <p className="font-titre text-4xl font-bold">{d.cands.length}</p>
          <Link to="/app/candidatures" className="mt-1 inline-block text-sm font-medium text-lagon-700 underline">Suivre mes candidatures</Link>
        </Card>
      </div>
      <section>
        <div className="mb-3 flex items-end justify-between"><h2 className="text-xl font-bold">Offres faites pour vous</h2><Link to="/app/recommandations" className="text-sm font-medium text-lagon-700 underline">Tout voir</Link></div>
        {d.recos.length === 0 ? <Vide titre="Pas encore de recommandation" texte="Publiez un CV complet : vos meilleures offres apparaîtront ici dès qu'elles seront publiées." /> : (
          <ul className="grid gap-3 md:grid-cols-2">
            {d.recos.slice(0, 4).map((o) => (
              <li key={o.id}><Link to={`/app/offres/${o.id}`} className="flex items-center gap-3 rounded-lg border border-trait bg-white p-4 hover:border-lagon">
                <ScoreBadge score={o.score} /><div className="min-w-0"><p className="truncate font-medium">{o.titre}</p><p className="text-sm text-encre-500">Vous êtes n°{o.rang} sur cette offre</p></div></Link></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
