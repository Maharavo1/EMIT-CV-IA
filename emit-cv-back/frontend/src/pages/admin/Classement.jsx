import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, messageErreur } from '../../api/client'
import { Alert, Badge, Button, Card, Chargement, Input, Modal, Pagination, Select, Vide, formatDate, useToast } from '../../components/ui'
import { Avatar } from '../../components/AuthImage'
import { CVPreview } from '../../components/CVPreview'
import { LIBELLES, MiniBreakdown, Puces, ScoreBadge, ScoreDetail, notesDe } from '../../components/Score'

const TAILLE = 15
const STATUT = { postule: ['Postulé', 'attention'], valide: ['Validé', 'ok'], selectionne: ['Sélectionné', 'ok'], refuse: ['Refusé', 'danger'] }

export default function Classement() {
  const { id } = useParams()
  const toast = useToast()
  const [offre, setOffre] = useState(null)
  const [mentions, setMentions] = useState([])
  const [filtres, setFiltres] = useState({ q: '', competence: '', mention_id: '', disponible: '', min_score: 0, seulement_candidats: false, masquer_elimines: false })
  const [runs, setRuns] = useState(null)
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [ouvert, setOuvert] = useState(null)   // étudiant dont on déplie le détail
  const [cvModal, setCvModal] = useState(null)
  const [erreur, setErreur] = useState('')
  const [calcul, setCalcul] = useState(false)

  const charger = useCallback(() => {
    const p = { page, taille: TAILLE, min_score: filtres.min_score || undefined, q: filtres.q || undefined,
      competence: filtres.competence ? filtres.competence.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
      mention_id: filtres.mention_id || undefined, disponible: filtres.disponible === '' ? undefined : filtres.disponible === 'oui', seulement_candidats: filtres.seulement_candidats || undefined, masquer_elimines: filtres.masquer_elimines || undefined }
    return api.classement(id, p).then(setData).catch((e) => setErreur(messageErreur(e)))
  }, [id, page, filtres])

  useEffect(() => { api.offre(id).then(setOffre).catch(() => setErreur('Offre introuvable.')); api.mentions().then(setMentions) }, [id])
  useEffect(() => { const t = setTimeout(charger, 250); return () => clearTimeout(t) }, [charger])
  const f = (k) => (e) => { setPage(1); setFiltres((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })) }

  const recalculer = async () => { setCalcul(true); try { await api.recalculer(id); toast('Recalcul demandé. Le classement sera actualisé dès la fin du traitement.'); setTimeout(charger, 2500) } catch (e) { setErreur(messageErreur(e)) } finally { setCalcul(false) } }
  const decider = async (etu, statut) => { setErreur(''); try { await api.statutCandidat(id, etu.id, statut); toast(`${etu.nom} : ${STATUT[statut === 'valide' ? 'valide' : statut][0].toLowerCase()}.`); charger() } catch (e) { setErreur(messageErreur(e)) } }
  const voirCv = async (etu) => { try { setCvModal({ etu, cv: await api.cv(etu.cv_id) }) } catch (e) { setErreur(messageErreur(e)) } }

  if (!offre) return erreur ? <Alert>{erreur}</Alert> : <Chargement />
  return (
    <div className="space-y-6">
      <Link to="/admin/offres" className="text-sm text-lagon-700 underline">← Offres</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="text-3xl font-bold">{offre.titre}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2"><Puces liste={offre.criteres.map((c) => `${c.competence}${c.obligatoire ? ' *' : ''}`)} />{offre.criteres.some((c) => c.obligatoire) && <span className="text-xs text-encre-500">* obligatoire</span>}</div></div>
        <div className="flex gap-2"><Button variant="ghost" onClick={async () => setRuns(await api.runs(id))}>Traçabilité</Button>
          <Button variant="ghost" loading={calcul} onClick={recalculer}>Recalculer le classement</Button>
          {offre.statut !== 'cloturee' && <Link to={`/admin/offres/${id}/modifier`} className="inline-flex items-center rounded-md border border-trait bg-white px-4 py-2.5 text-sm font-medium hover:bg-brume">Modifier l'offre</Link>}</div>
      </div>
      {offre.statut === 'brouillon' && <Alert tone="attention">Cette offre est un brouillon : le classement n'est calculé qu'après publication (ou via « Recalculer »).</Alert>}
      <Alert>{erreur}</Alert>

      <Card className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Input aria-label="Rechercher un nom ou un matricule" placeholder="Nom ou matricule" value={filtres.q} onChange={f('q')} className="lg:col-span-2" />
        <Input aria-label="Compétences (séparées par des virgules)" placeholder="Compétences : Python, Docker" value={filtres.competence} onChange={f('competence')} className="lg:col-span-2" />
        <Select aria-label="Mention" value={filtres.mention_id} onChange={f('mention_id')}><option value="">Toutes mentions</option>{mentions.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}</Select>
        <Select aria-label="Disponibilité" value={filtres.disponible} onChange={f('disponible')}><option value="">Disponibilité : tous</option><option value="oui">Disponibles</option><option value="non">Non disponibles</option></Select>
        <label className="flex items-center gap-3 text-sm md:col-span-2">Score minimum : <b className="w-8">{filtres.min_score}</b><input type="range" min="0" max="100" step="5" value={filtres.min_score} onChange={f('min_score')} className="flex-1 accent-lagon" aria-label="Score minimum" /></label>
        <label className="flex items-center gap-2 text-sm md:col-span-1"><input type="checkbox" checked={filtres.seulement_candidats} onChange={f('seulement_candidats')} /> Candidats uniquement</label>
        <label className="flex items-center gap-2 text-sm md:col-span-1"><input type="checkbox" checked={filtres.masquer_elimines} onChange={f('masquer_elimines')} /> Masquer les éliminés</label>
      </Card>

      {!data ? <Chargement /> : data.items.length === 0 ? <Vide titre="Aucun candidat à afficher" texte="Aucun CV publié ne correspond à ces filtres, ou le classement n'a pas encore été calculé." /> : (
        <>
          <p className="text-sm text-encre-500">{data.total} candidat(s) classé(s) par l'IA · algorithme v{data.version_algorithme}{data.moteur_ia && ` · moteur ${data.moteur_ia === 'tfidf' ? 'TF-IDF' : 'transformers'}`}{data.calcule_le && ` · calculé le ${formatDate(data.calcule_le)}`}. La recommandation éclaire votre décision, elle ne la remplace pas.</p>
          <ol className="space-y-3">
            {data.items.map((r) => {
              const e = r.etudiant, st = r.statut_candidature, deplie = ouvert === e.id
              return (
                <li key={e.id} className="rounded-lg border border-trait bg-white">
                  <div className="flex flex-wrap items-center gap-4 p-4">
                    <span className="w-8 text-center font-titre text-2xl font-bold text-encre-500" aria-label={`Rang ${r.rang}`}>{r.rang}</span>
                    <Avatar etudiantId={e.id} a_photo={e.a_photo} nom={e.nom} taille="h-11 w-11" />
                    <div className="min-w-0 flex-1 basis-48">
                      <p className="truncate font-bold">{e.nom} <span className="font-normal text-encre-500">· {e.matricule}</span></p>
                      <p className="truncate text-sm text-encre-500">{e.cv_titre} · {e.mention_nom ?? '—'} {e.niveau_nom}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">{r.elimine && <Badge tone="danger">Exigence obligatoire non respectée</Badge>}{r.detail.eligibilite === 'a_verifier' && <Badge tone="attention">À vérifier</Badge>}{!e.disponible && <Badge tone="danger">Non disponible</Badge>}{st && <Badge tone={STATUT[st][1]}>{STATUT[st][0]}</Badge>}</div>
                    </div>
                    <MiniBreakdown notes={notesDe(r.detail)} />
                    <ScoreBadge score={r.score} />
                    <div className="flex flex-wrap gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => setOuvert(deplie ? null : e.id)} aria-expanded={deplie}>{deplie ? 'Masquer' : 'Pourquoi ?'}</Button>
                      <Button size="sm" variant="ghost" onClick={() => voirCv(e)}>CV</Button>
                      {st !== 'valide' && st !== 'selectionne' && <Button size="sm" variant="soft" onClick={() => decider(e, 'valide')}>Valider</Button>}
                      {st !== 'selectionne' && <Button size="sm" onClick={() => decider(e, 'selectionne')}>Sélectionner</Button>}
                      {st !== 'refuse' && <Button size="sm" variant="danger" onClick={() => decider(e, 'refuse')}>Refuser</Button>}
                    </div>
                  </div>
                  {deplie && <div className="border-t border-trait bg-brume/50 p-4"><ScoreDetail detail={r.detail} /></div>}
                </li>
              )
            })}
          </ol>
          <Pagination page={page} taille={TAILLE} total={data.total} onChange={setPage} />
        </>
      )}
      {runs && (
        <Modal large titre="Traçabilité des classements" onClose={() => setRuns(null)}>
          <p className="mb-3 text-sm text-encre-500">Chaque classement conserve la version de l'algorithme, les pondérations et les critères de l'offre utilisés.</p>
          <ul className="space-y-3 text-sm">{runs.map((r) => (
            <li key={r.id} className="rounded-md border border-trait p-3"><b>Calcul n°{r.id}</b> · {formatDate(r.cree_le)} · algorithme v{r.version_algorithme} · {r.moteur_ia} · {r.statut} · {r.nb_candidats} candidats · {r.duree_ms} ms · déclenché par « {r.declencheur} »
              <div className="mt-1 text-xs text-encre-500">Pondérations : {Object.entries(r.poids).map(([k, v]) => `${LIBELLES[k]} ${v} %`).join(' · ')}</div>
              <div className="text-xs text-encre-500">Critères de l'offre : {r.criteres_offre.criteres.map((c) => `${c.competence}${c.obligatoire ? ' (obligatoire)' : ''}`).join(', ') || 'déduits de la description'}{r.criteres_offre.niveau_min ? ` · niveau ${r.criteres_offre.niveau_min}${r.criteres_offre.niveau_obligatoire ? ' obligatoire' : ' souhaité'}` : ''}</div>
              {r.erreur && <div className="text-xs text-piment">{r.erreur}</div>}</li>))}</ul>
        </Modal>)}
      {cvModal && <Modal large titre={`CV de ${cvModal.etu.nom}`} onClose={() => setCvModal(null)}><CVPreview cv={cvModal.cv} identite={cvModal.etu.nom} /></Modal>}
    </div>
  )
}
