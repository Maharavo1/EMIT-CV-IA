import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { messageErreur } from '../../api/client'
import { Alert, Button, Field, Input } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'

/** Page ouverte depuis le lien de l'e-mail : le compte n'est créé qu'ici, avec le jeton ET le mot de passe choisi à l'inscription. */
export default function Verification() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const { verification } = useAuth()
  const navigate = useNavigate()
  const [mdp, setMdp] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const soumettre = async (e) => {
    e.preventDefault()
    setErreur(''); setEnvoi(true)
    try { await verification(token, mdp); navigate('/app/cv/nouveau') } catch (err) { setErreur(messageErreur(err)) } finally { setEnvoi(false) }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-brume px-4">
      <form onSubmit={soumettre} className="w-full max-w-sm space-y-4 rounded-lg border border-trait bg-white p-6">
        <h1 className="text-xl font-bold">Confirmer mon inscription</h1>
        {!token ? <Alert>Lien incomplet : ouvrez le lien tel qu'il figure dans l'e-mail reçu.</Alert> : <p className="text-sm text-encre-500">Saisissez le mot de passe choisi lors de l'inscription pour activer votre compte.</p>}
        <Alert>{erreur}</Alert>
        <Field label="Mot de passe">{(id) => <Input id={id} type="password" autoComplete="current-password" required value={mdp} onChange={(e) => setMdp(e.target.value)} />}</Field>
        <Button type="submit" loading={envoi} disabled={!token} className="w-full">Activer mon compte</Button>
        <p className="text-center text-sm text-encre-500"><Link to="/inscription" className="underline">Refaire l'inscription</Link> si le lien a expiré.</p>
      </form>
    </div>
  )
}
