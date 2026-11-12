import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { messageErreur } from '../../api/client'
import { Alert, Button, Field, Input } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'

export default function Connexion() {
  const { connexion, user } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [mdp, setMdp] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/app'} replace />

  const soumettre = async (e) => {
    e.preventDefault()
    setErreur(''); setEnvoi(true)
    try {
      const u = await connexion(email.trim(), mdp)
      navigate(u.role === 'admin' ? '/admin' : '/app')
    } catch (err) { setErreur(messageErreur(err)) } finally { setEnvoi(false) }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-brume px-4">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-6 block text-center font-titre text-2xl font-bold">EMIT <span className="text-lagon">CV</span></Link>
        <form onSubmit={soumettre} className="space-y-4 rounded-lg border border-trait bg-white p-6" noValidate>
          <h1 className="text-xl font-bold">Se connecter</h1>
          <Alert>{erreur}</Alert>
          <Field label="Adresse e-mail">{(id) => <Input id={id} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>
          <Field label="Mot de passe">{(id) => <Input id={id} type="password" autoComplete="current-password" required value={mdp} onChange={(e) => setMdp(e.target.value)} />}</Field>
          <Button type="submit" loading={envoi} className="w-full">Se connecter</Button>
          <p className="text-center text-sm text-encre-500">Pas encore de compte ? <Link to="/inscription" className="font-medium text-lagon-700 underline">Créer un compte étudiant</Link></p>
        </form>
      </div>
    </div>
  )
}
