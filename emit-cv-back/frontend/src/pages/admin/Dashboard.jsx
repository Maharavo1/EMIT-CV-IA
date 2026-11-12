import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { Card, Chargement, formatDate } from '../../components/ui'

const CHIFFRES = [
  ['etudiants_autorises', 'Étudiants autorisés'], ['etudiants', 'Comptes créés'], ['cv_publies', 'CV publiés'], ['etudiants_disponibles', 'Étudiants disponibles'],
  ['offres_publiees', 'Offres ouvertes'], ['candidatures', 'Candidatures reçues'], ['selectionnes', 'Candidats sélectionnés'], ['analyses_en_echec', 'CV à vérifier (scanné / échec)'], ['taches_echouees', 'Traitements échoués'],
]

export default function Dashboard() {
  const [s, setS] = useState(null)
  const [h, setH] = useState([])
  useEffect(() => { api.stats().then(setS); api.historique().then((x) => setH(x.slice(0, 10))) }, [])
  if (!s) return <Chargement />
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-bold">Tableau de bord EMIT</h1><p className="text-encre-500">Publiez une offre : l'IA classe aussitôt les CV publiés.</p></div>
        <Link to="/admin/offres/nouvelle" className="rounded-md bg-lagon px-4 py-2.5 text-sm font-medium text-white hover:bg-lagon-700">Publier une offre</Link>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CHIFFRES.map(([k, l]) => <Card key={k}><dt className="text-sm text-encre-500">{l}</dt><dd className="font-titre text-4xl font-bold">{s[k]}</dd></Card>)}
      </dl>
      <Card>
        <h2 className="mb-3 text-lg font-bold">Activité récente</h2>
        {h.length === 0 ? <p className="text-sm text-encre-500">Aucune activité.</p> : (
          <ul className="divide-y divide-trait text-sm">{h.map((x) => <li key={x.id} className="flex justify-between gap-4 py-2"><span><b>{x.utilisateur || 'Système'}</b> · {x.action}</span><span className="shrink-0 text-encre-500">{formatDate(x.date)}</span></li>)}</ul>)}
      </Card>
    </div>
  )
}
