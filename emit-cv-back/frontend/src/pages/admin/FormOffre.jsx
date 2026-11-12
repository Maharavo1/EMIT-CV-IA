import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, messageErreur } from '../../api/client'
import { Alert, Button, Card, Chargement, Field, Input, MAITRISE, Select, TYPES_OFFRE, Textarea, useToast } from '../../components/ui'

const VIDE = { titre: '', description: '', type: 'stage', date_limite: '', periode_debut: '', periode_fin: '', niveau_min_id: '', niveau_obligatoire: false, mention_ids: [], criteres: [] }

export default function FormOffre() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [f, setF] = useState(VIDE)
  const [mentions, setMentions] = useState([])
  const [connues, setConnues] = useState([])
  const [pret, setPret] = useState(!id)
  const [statut, setStatut] = useState('brouillon')
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState('')

  useEffect(() => {
    api.mentions().then(setMentions); api.competences().then(setConnues)
    if (id) api.offre(id).then((o) => {
      setStatut(o.statut)
      setF({ titre: o.titre, description: o.description, type: o.type, date_limite: o.date_limite ?? '', periode_debut: o.periode_debut ?? '', periode_fin: o.periode_fin ?? '',
        niveau_min_id: o.niveau_min_id ?? '', niveau_obligatoire: o.niveau_obligatoire, mention_ids: o.mention_ids, criteres: o.criteres.map(({ competence, poids, niveau_requis, obligatoire }) => ({ competence, poids, niveau_requis, obligatoire })) })
      setPret(true)
    }).catch(() => navigate('/admin/offres'))
  }, [id, navigate])
  if (!pret) return <Chargement />

  const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
  const crit = (i, patch) => set('criteres', f.criteres.map((c, j) => (j === i ? { ...c, ...patch } : c)))
  const toutNiveaux = [...new Map(mentions.flatMap((m) => m.niveaux).map((n) => [n.nom, n])).values()].sort((a, b) => a.rang - b.rang)
  // Les niveaux sont définis par mention : pour l'offre, on retient le niveau portant ce nom dans la première mention (le rang est identique).
  const niveauParNom = (nom) => mentions[0]?.niveaux.find((n) => n.nom === nom)?.id ?? null
  const niveauNomCourant = mentions.flatMap((m) => m.niveaux).find((n) => n.id === f.niveau_min_id)?.nom ?? ''

  const envoyer = async (publier) => {
    setErreur(''); setOccupe(publier ? 'pub' : 'save')
    const body = { ...f, publier, niveau_min_id: f.niveau_min_id || null, date_limite: f.date_limite || null, periode_debut: f.periode_debut || null, periode_fin: f.periode_fin || null,
      criteres: f.criteres.filter((c) => c.competence.trim()) }
    try {
      const o = id ? await api.majOffre(id, body) : await api.creerOffre(body)
      toast(o.statut === 'publiee' ? 'Offre publiée : le classement des candidats est en cours de calcul.' : 'Brouillon enregistré.')
      navigate(o.statut === 'publiee' ? `/admin/offres/${o.id}/candidats` : '/admin/offres')
    } catch (e) { setErreur(messageErreur(e)) } finally { setOccupe('') }
  }
  const toggleMention = (mid) => set('mention_ids', f.mention_ids.includes(mid) ? f.mention_ids.filter((x) => x !== mid) : [...f.mention_ids, mid])

  return (
    <div className="space-y-6">
      <Link to="/admin/offres" className="text-sm text-lagon-700 underline">← Offres</Link>
      <h1 className="text-3xl font-bold">{id ? "Modifier l'offre" : 'Publier une offre'}</h1>
      <Alert>{erreur}</Alert>
      <Card className="space-y-4">
        <h2 className="text-lg font-bold">Informations</h2>
        <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
          <Field label="Titre de l'offre">{(i) => <Input id={i} value={f.titre} maxLength={200} onChange={(e) => set('titre', e.target.value)} />}</Field>
          <Field label="Type">{(i) => <Select id={i} value={f.type} onChange={(e) => set('type', e.target.value)}>{Object.entries(TYPES_OFFRE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>}</Field>
        </div>
        <Field label="Description" hint="Sert aussi à l'analyse sémantique de l'IA : détaillez les missions et le contexte.">{(i) => <Textarea id={i} rows={5} value={f.description} onChange={(e) => set('description', e.target.value)} />}</Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Date limite de candidature">{(i) => <Input id={i} type="date" value={f.date_limite} onChange={(e) => set('date_limite', e.target.value)} />}</Field>
          <Field label="Début de la période">{(i) => <Input id={i} type="date" value={f.periode_debut} onChange={(e) => set('periode_debut', e.target.value)} />}</Field>
          <Field label="Fin de la période">{(i) => <Input id={i} type="date" value={f.periode_fin} onChange={(e) => set('periode_fin', e.target.value)} />}</Field>
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-bold">Critères de sélection</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Niveau d'études minimum">{(i) => <Select id={i} value={niveauNomCourant} onChange={(e) => set('niveau_min_id', e.target.value ? niveauParNom(e.target.value) : '')}><option value="">Aucun</option>{toutNiveaux.map((n) => <option key={n.nom} value={n.nom}>{n.nom}</option>)}</Select>}</Field>
          {f.niveau_min_id && <label className="flex items-start gap-2 text-sm sm:col-span-2"><input type="checkbox" className="mt-1" checked={f.niveau_obligatoire} onChange={(e) => set('niveau_obligatoire', e.target.checked)} /><span><b>Niveau obligatoire (éliminatoire)</b> — sinon c'est une simple préférence : un candidat d'un niveau inférieur garde sa chance, avec une note réduite. Les candidats éliminés restent visibles pour votre décision.</span></label>}
          <fieldset><legend className="mb-1 text-sm font-medium">Spécialités (mentions) visées</legend>
            <div className="flex flex-wrap gap-2">{mentions.map((m) => (
              <label key={m.id} className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${f.mention_ids.includes(m.id) ? 'border-lagon bg-lagon-50 text-lagon-700' : 'border-trait'}`}>
                <input type="checkbox" className="sr-only" checked={f.mention_ids.includes(m.id)} onChange={() => toggleMention(m.id)} />{m.nom}</label>))}</div>
            <p className="mt-1 text-xs text-encre-500">Aucune sélection = toutes les mentions.</p></fieldset>
        </div>
        <div>
          <h3 className="mb-2 font-medium">Compétences recherchées</h3>
          <datalist id="comp-connues">{connues.map((c) => <option key={c} value={c} />)}</datalist>
          {f.criteres.length === 0 && <p className="mb-2 text-sm text-encre-500">Sans critère, l'IA déduira les compétences de la description.</p>}
          <div className="space-y-2">{f.criteres.map((c, i) => (
            <div key={i} className="grid gap-2 rounded-md border border-trait p-3 sm:grid-cols-[1fr_10rem_7rem_auto_auto] sm:items-center">
              <Input aria-label="Compétence" list="comp-connues" placeholder="Compétence" value={c.competence} onChange={(e) => crit(i, { competence: e.target.value })} />
              <Select aria-label="Niveau requis" value={c.niveau_requis} onChange={(e) => crit(i, { niveau_requis: e.target.value })}>{Object.entries(MAITRISE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
              <Select aria-label="Importance" value={c.poids} onChange={(e) => crit(i, { poids: Number(e.target.value) })}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>Poids {n}</option>)}</Select>
              <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={c.obligatoire} onChange={(e) => crit(i, { obligatoire: e.target.checked })} /> Obligatoire</label>
              <Button variant="danger" size="sm" onClick={() => set('criteres', f.criteres.filter((_, j) => j !== i))}>Retirer</Button>
            </div>))}</div>
          <Button className="mt-3" variant="soft" size="sm" onClick={() => set('criteres', [...f.criteres, { competence: '', poids: 3, niveau_requis: 'intermediaire', obligatoire: false }])}>Ajouter un critère</Button>
        </div>
      </Card>
      <div className="flex flex-wrap gap-3">
        {statut === 'brouillon' && <Button variant="ghost" loading={occupe === 'save'} onClick={() => envoyer(false)} disabled={f.titre.trim().length < 3}>Enregistrer en brouillon</Button>}
        <Button loading={occupe === 'pub'} onClick={() => envoyer(true)} disabled={f.titre.trim().length < 3}>{statut === 'publiee' ? 'Enregistrer les modifications' : 'Publier et classer les candidats'}</Button>
      </div>
    </div>
  )
}
