import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, messageErreur } from '../../api/client'
import { Alert, Badge, Button, Card, Chargement, Select, TYPES_OFFRE, Vide, formatDate, useToast } from '../../components/ui'

const TON = { brouillon: 'attention', publiee: 'ok', cloturee: 'neutre' }
const LIB = { brouillon: 'Brouillon', publiee: 'Publiée', cloturee: 'Clôturée' }

export default function OffresAdmin() {
  const toast = useToast()
  const [offres, setOffres] = useState(null)
  const [statut, setStatut] = useState('')
  const [erreur, setErreur] = useState('')
  const charger = () => api.offres({ statut: statut || undefined }).then(setOffres)
  useEffect(() => { charger() }, [statut])
  const agir = async (fn, msg) => { setErreur(''); try { await fn(); toast(msg); charger() } catch (e) { setErreur(messageErreur(e)) } }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Offres</h1>
        <div className="flex gap-2">
          <Select aria-label="Filtrer par statut" className="w-44" value={statut} onChange={(e) => setStatut(e.target.value)}><option value="">Tous les statuts</option>{Object.entries(LIB).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
          <Link to="/admin/offres/nouvelle" className="inline-flex items-center rounded-md bg-lagon px-4 py-2.5 text-sm font-medium text-white hover:bg-lagon-700">Publier une offre</Link>
        </div>
      </div>
      <Alert>{erreur}</Alert>
      {!offres ? <Chargement /> : offres.length === 0 ? <Vide titre="Aucune offre" texte="Publiez votre première offre pour obtenir un classement de candidats." /> : (
        <ul className="space-y-3">{offres.map((o) => (
          <li key={o.id}><Card className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{o.titre}</h2><Badge tone={TON[o.statut]}>{LIB[o.statut]}</Badge><Badge>{TYPES_OFFRE[o.type]}</Badge></div>
              <p className="mt-1 text-sm text-encre-500">{o.criteres.length} critère(s) · {o.nb_recommandes} candidat(s) classé(s) · {o.nb_candidatures} candidature(s){o.date_limite && ` · limite ${formatDate(o.date_limite)}`}</p></div>
            <div className="flex flex-wrap gap-2">
              <Link to={`/admin/offres/${o.id}/candidats`} className="rounded-md bg-encre px-3 py-1.5 text-sm font-medium text-white hover:bg-encre-700">Voir le classement</Link>
              {o.statut !== 'cloturee' && <Link to={`/admin/offres/${o.id}/modifier`} className="rounded-md border border-trait px-3 py-1.5 text-sm font-medium hover:bg-brume">Modifier</Link>}
              {o.statut === 'brouillon' && <><Button size="sm" variant="soft" onClick={() => agir(() => api.publierOffre(o.id), 'Offre publiée.')}>Publier</Button>
                <Button size="sm" variant="danger" onClick={() => window.confirm('Supprimer ce brouillon ?') && agir(() => api.supprimerOffre(o.id), 'Brouillon supprimé.')}>Supprimer</Button></>}
              {o.statut === 'publiee' && <Button size="sm" variant="danger" onClick={() => window.confirm('Clôturer cette offre ? Les candidats seront prévenus.') && agir(() => api.cloturerOffre(o.id), 'Offre clôturée.')}>Clôturer</Button>}
            </div></Card></li>))}</ul>)}
    </div>
  )
}
