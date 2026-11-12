import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, messageErreur } from '../../api/client'
import { Alert, Badge, Button, Card, Chargement, MAITRISE, TYPES_OFFRE, formatDate, useToast } from '../../components/ui'
import { ScoreBadge, ScoreDetail } from '../../components/Score'

const STATUTS = { postule: 'En attente', valide: 'Validée', selectionne: 'Sélectionné(e)', refuse: 'Refusée' }

export default function OffreDetail() {
  const { id } = useParams()
  const toast = useToast()
  const [o, setO] = useState(null)
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState(false)
  const charger = () => api.offre(id).then(setO).catch(() => setErreur('Offre introuvable ou plus disponible.'))
  useEffect(() => { charger() }, [id])
  if (erreur && !o) return <Alert>{erreur}</Alert>
  if (!o) return <Chargement />
  const agir = async (fn, msg) => { setErreur(''); setOccupe(true); try { await fn(); toast(msg); await charger() } catch (e) { setErreur(messageErreur(e)) } finally { setOccupe(false) } }
  return (
    <div className="space-y-6">
      <Link to="/app/offres" className="text-sm text-lagon-700 underline">← Toutes les opportunités</Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><div className="flex flex-wrap items-center gap-2"><h1 className="text-3xl font-bold">{o.titre}</h1><Badge tone="info">{TYPES_OFFRE[o.type]}</Badge></div>
          <p className="mt-1 text-sm text-encre-500">{o.date_limite ? `Candidatures jusqu'au ${formatDate(o.date_limite)}` : 'Sans date limite'}{o.periode_debut && ` · Période : ${formatDate(o.periode_debut)} – ${formatDate(o.periode_fin)}`}</p></div>
        <div className="flex items-center gap-3">
          {o.a_postule ? <><Badge tone={o.statut_candidature === 'refuse' ? 'danger' : 'ok'}>{STATUTS[o.statut_candidature]}</Badge>
            {o.statut_candidature === 'postule' && <Button variant="ghost" loading={occupe} onClick={() => agir(() => api.retirer(o.id), 'Candidature retirée.')}>Retirer</Button>}</>
            : <Button loading={occupe} disabled={!o.est_ouverte} onClick={() => agir(() => api.postuler(o.id), 'Candidature envoyée.')}>Postuler avec mon CV publié</Button>}
        </div>
      </div>
      <Alert>{erreur}</Alert>
      {!o.est_ouverte && <Alert tone="attention">Cette offre n'accepte plus de candidatures.</Alert>}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {o.description && <Card><h2 className="mb-2 text-lg font-bold">Description</h2><p className="whitespace-pre-line text-sm">{o.description}</p></Card>}
          <Card><h2 className="mb-3 text-lg font-bold">Compétences recherchées</h2>
            {o.criteres.length === 0 ? <p className="text-sm text-encre-500">Non précisées.</p> : (
              <ul className="space-y-2">{o.criteres.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span className="font-medium">{c.competence}</span>
                  <span className="flex items-center gap-2 text-encre-500">{MAITRISE[c.niveau_requis]} minimum{c.obligatoire && <Badge tone="danger">Obligatoire</Badge>}</span></li>))}</ul>)}
            {o.niveau_min_nom && <p className="mt-3 text-sm text-encre-500">Niveau d'études minimum : {o.niveau_min_nom}</p>}
            {o.mentions_noms.length > 0 && <p className="text-sm text-encre-500">Mentions visées : {o.mentions_noms.join(', ')}</p>}
          </Card>
        </div>
        <Card>
          <h2 className="mb-3 text-lg font-bold">Votre adéquation</h2>
          {o.score == null ? <p className="text-sm text-encre-500">Publiez un CV complet pour obtenir votre score pour cette offre.</p> : (
            <div className="space-y-4"><div className="flex items-center gap-4"><ScoreBadge score={o.score} grand /><p className="text-sm">Vous êtes n°{o.rang} parmi les profils analysés. Les compétences manquantes ci-dessous sont celles à ajouter ou à développer.</p></div><ScoreDetail detail={o.detail} /></div>)}
        </Card>
      </div>
    </div>
  )
}
