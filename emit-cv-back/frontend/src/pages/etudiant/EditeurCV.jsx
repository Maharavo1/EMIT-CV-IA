import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { api, messageErreur } from '../../api/client'
import { Alert, Badge, BarreProgression, Button, Card, Chargement, Field, Input, MAITRISE, Select, Textarea, useToast } from '../../components/ui'
import { CVPreview } from '../../components/CVPreview'
import { useAuth } from '../../context/AuthContext'

const VIDE = { titre: '', resume: '', model_cv_id: null, competences: [], formations: [], experiences: [], projets: [] }
const nettoyer = (cv) => ({
  titre: cv.titre, resume: cv.resume || '', model_cv_id: cv.model_cv_id,
  competences: cv.competences.map(({ nom, niveau_maitrise }) => ({ nom, niveau_maitrise })),
  formations: cv.formations.map(({ diplome, etablissement, annee }) => ({ diplome, etablissement, annee: annee || null })),
  experiences: cv.experiences.map(({ poste, entreprise, date_debut, date_fin, description }) => ({ poste, entreprise, date_debut: date_debut || null, date_fin: date_fin || null, description: description || '' })),
  projets: (cv.projets || []).map(({ titre, description, type, annee }) => ({ titre, description: description || '', type, annee: annee || null })),
})

export default function EditeurCV() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [cv, setCv] = useState(null)          // CV renvoyé par le serveur (statut, complétude…)
  const [f, setF] = useState(VIDE)             // formulaire en cours d'édition
  const [modeles, setModeles] = useState([])
  const [connues, setConnues] = useState([])
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState('')
  const [apercu, setApercu] = useState(false)

  useEffect(() => {
    api.modeles().then((m) => { setModeles(m); if (!id) setF((s) => ({ ...s, model_cv_id: m[0]?.id ?? null })) })
    api.competences().then(setConnues)
    if (id) api.cv(id).then((c) => { setCv(c); setF(nettoyer(c)) }).catch(() => navigate('/app/cv'))
  }, [id, navigate])
  if (id && !cv) return <Chargement />

  const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
  const modifList = (k, i, patch) => set(k, f[k].map((x, j) => (j === i ? { ...x, ...patch } : x)))
  const retirer = (k, i) => set(k, f[k].filter((_, j) => j !== i))
  const publie = cv?.statut === 'publie'

  const action = async (nom, fn, msg) => {
    setErreur(''); setOccupe(nom)
    try { const r = await fn(); if (msg) toast(msg); return r } catch (e) { setErreur(messageErreur(e)) } finally { setOccupe('') }
  }
  const enregistrer = () => action('save', async () => {
    const data = { ...f, competences: f.competences.filter((c) => c.nom.trim()), formations: f.formations.filter((x) => x.diplome.trim()), experiences: f.experiences.filter((x) => x.poste.trim()), projets: f.projets.filter((x) => x.titre.trim()) }
    const r = cv ? await api.majCv(cv.id, data) : await api.creerCv(data)
    setCv(r); setF(nettoyer(r))
    if (!cv) navigate(`/app/cv/${r.id}`, { replace: true })
    return r
  }, 'CV enregistré.')
  const publier = async () => { const r = await enregistrer(); if (r) action('pub', async () => setCv(await api.publierCv(r.id)), 'CV publié : l\'EMIT peut désormais vous recommander.') }
  const depublier = () => action('pub', async () => setCv(await api.depublierCv(cv.id)), 'CV retiré de la publication.')
  const supprimer = () => window.confirm('Supprimer définitivement ce CV ?') && action('del', async () => { await api.supprimerCv(cv.id); navigate('/app/cv') }, 'CV supprimé.')
  const telecharger = () => action('dl', async () => {
    const b = await api.blob(`/cvs/${cv.id}/fichier`); const a = document.createElement('a')
    a.href = URL.createObjectURL(b); a.download = cv.fichier_nom_origine || 'cv'; a.click(); URL.revokeObjectURL(a.href)
  })

  const modele = modeles.find((m) => m.id === f.model_cv_id)?.apercu || 'classique'
  const aperçuCv = { ...f, competences: f.competences.filter((c) => c.nom.trim()) }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3"><h1 className="text-3xl font-bold">{cv ? 'Modifier mon CV' : 'Créer mon CV'}</h1>{cv && <Badge tone={publie ? 'ok' : 'attention'}>{publie ? 'Publié' : 'Brouillon'}</Badge>}</div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => setApercu(!apercu)}>{apercu ? 'Retour à l\'édition' : 'Aperçu'}</Button>
          {cv?.a_fichier && <Button variant="ghost" loading={occupe === 'dl'} onClick={telecharger}>Fichier d'origine</Button>}
          <Button variant="dark" loading={occupe === 'save'} onClick={enregistrer} disabled={f.titre.trim().length < 2}>Enregistrer</Button>
          {publie ? <Button variant="ghost" loading={occupe === 'pub'} onClick={depublier}>Dépublier</Button>
            : <Button loading={occupe === 'pub'} onClick={publier} disabled={f.titre.trim().length < 2}>Enregistrer et publier</Button>}
        </div>
      </div>
      {location.state?.importe && <Alert tone="info">Ce CV a été pré-rempli automatiquement depuis votre fichier. Relisez chaque section : l'extraction peut contenir des erreurs.</Alert>}
      <Alert>{erreur}</Alert>
      {cv?.analyse?.statut === 'ocr_requis' && <Alert tone="attention">{cv.analyse.message}</Alert>}
      {cv?.analyse?.statut === 'vide' && <Alert tone="attention">{cv.analyse.message}</Alert>}
      {cv?.analyse?.statut === 'echec' && <Alert>L'analyse de ce fichier a échoué : {cv.analyse.message}</Alert>}
      {cv?.analyse?.statut === 'en_attente' && cv.source === 'importe' && <Alert tone="info">Votre fichier est en cours d'analyse : actualisez la page dans quelques instants.</Alert>}
      {cv && <div className="max-w-sm"><BarreProgression valeur={cv.completude} label="Complétude du CV (50 % minimum pour publier)" /></div>}

      {apercu ? <CVPreview cv={aperçuCv} modele={modele} identite={user.nom} /> : (
        <div className="grid gap-6">
          <Card className="space-y-4">
            <h2 className="text-lg font-bold">Présentation</h2>
            <Field label="Titre du CV" hint="Ex. : Développeur web junior">{(i) => <Input id={i} value={f.titre} maxLength={160} onChange={(e) => set('titre', e.target.value)} />}</Field>
            <Field label="Résumé" hint="3 à 5 lignes sur votre profil et vos objectifs.">{(i) => <Textarea id={i} rows={4} value={f.resume} maxLength={3000} onChange={(e) => set('resume', e.target.value)} />}</Field>
            <fieldset><legend className="mb-1 text-sm font-medium">Modèle de CV</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {modeles.map((m) => (
                  <label key={m.id} className={`cursor-pointer rounded-md border p-3 text-sm ${f.model_cv_id === m.id ? 'border-lagon bg-lagon-50' : 'border-trait'}`}>
                    <input type="radio" name="modele" className="mr-2" checked={f.model_cv_id === m.id} onChange={() => set('model_cv_id', m.id)} /><b>{m.nom}</b><span className="mt-1 block text-xs text-encre-500">{m.description}</span>
                  </label>
                ))}
              </div></fieldset>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-lg font-bold">Compétences</h2>
            <datalist id="competences-connues">{connues.map((c) => <option key={c} value={c} />)}</datalist>
            {f.competences.length === 0 && <p className="text-sm text-encre-500">Ajoutez au moins 3 compétences : elles pèsent le plus dans le score.</p>}
            {f.competences.map((c, i) => (
              <div key={i} className="flex flex-wrap gap-2">
                <Input aria-label="Compétence" list="competences-connues" className="min-w-0 flex-1" value={c.nom} maxLength={80} onChange={(e) => modifList('competences', i, { nom: e.target.value })} placeholder="Ex. : Python" />
                <Select aria-label="Niveau de maîtrise" className="w-44" value={c.niveau_maitrise} onChange={(e) => modifList('competences', i, { niveau_maitrise: e.target.value })}>{Object.entries(MAITRISE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
                <Button variant="danger" size="sm" onClick={() => retirer('competences', i)} aria-label="Retirer la compétence">Retirer</Button>
              </div>
            ))}
            <Button variant="soft" size="sm" onClick={() => set('competences', [...f.competences, { nom: '', niveau_maitrise: 'intermediaire' }])}>Ajouter une compétence</Button>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-lg font-bold">Formations</h2>
            {f.formations.map((x, i) => (
              <div key={i} className="grid gap-2 rounded-md border border-trait p-3 sm:grid-cols-[1fr_1fr_6rem_auto]">
                <Input aria-label="Diplôme" placeholder="Diplôme" value={x.diplome} onChange={(e) => modifList('formations', i, { diplome: e.target.value })} />
                <Input aria-label="Établissement" placeholder="Établissement" value={x.etablissement} onChange={(e) => modifList('formations', i, { etablissement: e.target.value })} />
                <Input aria-label="Année" type="number" min="1950" max="2100" placeholder="Année" value={x.annee ?? ''} onChange={(e) => modifList('formations', i, { annee: e.target.value ? Number(e.target.value) : null })} />
                <Button variant="danger" size="sm" onClick={() => retirer('formations', i)}>Retirer</Button>
              </div>
            ))}
            <Button variant="soft" size="sm" onClick={() => set('formations', [...f.formations, { diplome: '', etablissement: 'EMIT', annee: null }])}>Ajouter une formation</Button>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-lg font-bold">Expériences</h2>
            {f.experiences.map((x, i) => (
              <div key={i} className="space-y-2 rounded-md border border-trait p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input aria-label="Poste" placeholder="Poste ou stage" value={x.poste} onChange={(e) => modifList('experiences', i, { poste: e.target.value })} />
                  <Input aria-label="Entreprise" placeholder="Entreprise" value={x.entreprise} onChange={(e) => modifList('experiences', i, { entreprise: e.target.value })} />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Field label="Début">{(id2) => <Input id={id2} type="date" value={x.date_debut || ''} onChange={(e) => modifList('experiences', i, { date_debut: e.target.value || null })} />}</Field>
                  <Field label="Fin" hint="Laisser vide si en cours">{(id2) => <Input id={id2} type="date" value={x.date_fin || ''} onChange={(e) => modifList('experiences', i, { date_fin: e.target.value || null })} />}</Field>
                </div>
                <Textarea aria-label="Description" rows={2} placeholder="Missions et réalisations" value={x.description} onChange={(e) => modifList('experiences', i, { description: e.target.value })} />
                <Button variant="danger" size="sm" onClick={() => retirer('experiences', i)}>Retirer cette expérience</Button>
              </div>
            ))}
            <Button variant="soft" size="sm" onClick={() => set('experiences', [...f.experiences, { poste: '', entreprise: '', date_debut: null, date_fin: null, description: '' }])}>Ajouter une expérience</Button>
          </Card>
          <Card className="space-y-3">
            <h2 className="text-lg font-bold">Projets</h2>
            <p className="text-sm text-encre-500">Projets académiques ou personnels : ils comptent surtout si vous débutez. Décrivez ce que vous avez réalisé.</p>
            {f.projets.map((x, i) => (
              <div key={i} className="space-y-2 rounded-md border border-trait p-3">
                <div className="grid gap-2 sm:grid-cols-[1fr_10rem_6rem]">
                  <Input aria-label="Titre du projet" placeholder="Titre du projet" value={x.titre} onChange={(e) => modifList('projets', i, { titre: e.target.value })} />
                  <Select aria-label="Type de projet" value={x.type} onChange={(e) => modifList('projets', i, { type: e.target.value })}><option value="academique">Académique</option><option value="personnel">Personnel</option></Select>
                  <Input aria-label="Année" type="number" min="1950" max="2100" placeholder="Année" value={x.annee ?? ''} onChange={(e) => modifList('projets', i, { annee: e.target.value ? Number(e.target.value) : null })} />
                </div>
                <Textarea aria-label="Description du projet" rows={2} placeholder="Objectif, votre rôle, résultats" value={x.description} onChange={(e) => modifList('projets', i, { description: e.target.value })} />
                <Button variant="danger" size="sm" onClick={() => retirer('projets', i)}>Retirer ce projet</Button>
              </div>))}
            <Button variant="soft" size="sm" onClick={() => set('projets', [...f.projets, { titre: '', description: '', type: 'academique', annee: null }])}>Ajouter un projet</Button>
          </Card>
          {cv && <div><Button variant="danger" loading={occupe === 'del'} onClick={supprimer}>Supprimer ce CV</Button></div>}
        </div>
      )}
    </div>
  )
}
