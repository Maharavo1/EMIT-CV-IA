import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api, messageErreur } from '../../api/client'
import { Alert, Button, Field, Input, Select } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'

export default function Inscription() {
  const { inscription, user } = useAuth()
  const [mentions, setMentions] = useState([])
  const [f, setF] = useState({ nom: '', prenom: '', email: '', matricule: '', mot_de_passe: '', confirmation: '', mention_id: '', niveau_id: '' })
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => { api.mentions().then(setMentions).catch(() => {}) }, [])
  if (user) return <Navigate to="/app" replace />

  const maj = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value, ...(k === 'mention_id' ? { niveau_id: '' } : {}) }))
  const niveaux = mentions.find((m) => String(m.id) === String(f.mention_id))?.niveaux ?? []
  const mdpOk = f.mot_de_passe.length >= 8 && /[A-Za-z]/.test(f.mot_de_passe) && /\d/.test(f.mot_de_passe)

  const soumettre = async (e) => {
    e.preventDefault()
    setErreur('')
    if (!f.mention_id) return setErreur('Choisissez votre mention.')
    if (!mdpOk) return setErreur('Le mot de passe doit contenir au moins 8 caractères, dont une lettre et un chiffre.')
    if (f.mot_de_passe !== f.confirmation) return setErreur('Les deux mots de passe ne sont pas identiques.')
    setEnvoi(true)
    try {
      const r = await inscription({ nom: f.nom, prenom: f.prenom, email: f.email.trim(), matricule: f.matricule.trim(), mot_de_passe: f.mot_de_passe,
        mention_id: Number(f.mention_id), niveau_id: f.niveau_id ? Number(f.niveau_id) : null })
      setMessage(r.message)
    } catch (err) { setErreur(messageErreur(err)) } finally { setEnvoi(false) }
  }

  if (message) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brume px-4">
        <div className="w-full max-w-md space-y-3 rounded-lg border border-trait bg-white p-6 text-center">
          <h1 className="text-xl font-bold">Vérifiez votre boîte e-mail</h1>
          <p className="text-sm">{message}</p>
          <p className="text-xs text-encre-500">Le lien est valable 1 heure. Vous devrez y saisir le mot de passe choisi ici. Pensez à regarder dans les courriers indésirables.</p>
          <Link to="/connexion" className="inline-block text-sm font-medium text-lagon-700 underline">Retour à la connexion</Link>
        </div>
      </div>
    )
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-brume px-4 py-10">
      <div className="w-full max-w-lg">
        <Link to="/" className="mb-6 block text-center font-titre text-2xl font-bold">EMIT <span className="text-lagon">CV</span></Link>
        <form onSubmit={soumettre} className="space-y-4 rounded-lg border border-trait bg-white p-6" noValidate>
          <h1 className="text-xl font-bold">Créer mon compte étudiant</h1>
          <p className="text-sm text-encre-500">L'inscription est réservée aux étudiants de l'EMIT figurant sur la liste officielle : saisissez vos informations exactement comme elles figurent à la scolarité.</p>
          <Alert>{erreur}</Alert>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nom">{(id) => <Input id={id} required autoComplete="family-name" value={f.nom} onChange={maj('nom')} />}</Field>
            <Field label="Prénom">{(id) => <Input id={id} required autoComplete="given-name" value={f.prenom} onChange={maj('prenom')} />}</Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Matricule">{(id) => <Input id={id} required value={f.matricule} onChange={maj('matricule')} />}</Field>
            <Field label="Adresse e-mail">{(id) => <Input id={id} type="email" required autoComplete="email" value={f.email} onChange={maj('email')} />}</Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Mention">{(id) => <Select id={id} value={f.mention_id} onChange={maj('mention_id')}><option value="">Choisir…</option>{mentions.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}</Select>}</Field>
            <Field label="Niveau d'études">{(id) => <Select id={id} value={f.niveau_id} onChange={maj('niveau_id')} disabled={!niveaux.length}><option value="">Choisir…</option>{niveaux.map((n) => <option key={n.id} value={n.id}>{n.nom}</option>)}</Select>}</Field>
          </div>
          <Field label="Mot de passe" hint="8 caractères minimum, avec au moins une lettre et un chiffre.">{(id) => <Input id={id} type="password" autoComplete="new-password" required value={f.mot_de_passe} onChange={maj('mot_de_passe')} />}</Field>
          <Field label="Confirmer le mot de passe">{(id) => <Input id={id} type="password" autoComplete="new-password" required value={f.confirmation} onChange={maj('confirmation')} />}</Field>
          <Button type="submit" loading={envoi} className="w-full">Recevoir le lien de confirmation</Button>
          <p className="text-center text-sm text-encre-500">Déjà inscrit ? <Link to="/connexion" className="font-medium text-lagon-700 underline">Se connecter</Link></p>
        </form>
      </div>
    </div>
  )
}
