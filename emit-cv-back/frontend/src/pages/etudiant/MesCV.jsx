import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, messageErreur } from '../../api/client'
import { Alert, Badge, BarreProgression, Button, Card, Chargement, Vide, formatDate, useToast } from '../../components/ui'

export default function MesCV() {
  const [cvs, setCvs] = useState(null)
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const input = useRef(null)
  const navigate = useNavigate()
  const toast = useToast()
  useEffect(() => { api.mesCvs().then(setCvs) }, [])

  const importer = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setErreur(''); setEnvoi(true)
    try {
      const cv = await api.importerCv(file)
      toast('CV importé. Vérifiez les informations pré-remplies.')
      navigate(`/app/cv/${cv.id}`, { state: { importe: true } })
    } catch (err) { setErreur(messageErreur(err)) } finally { setEnvoi(false) }
  }
  if (!cvs) return <Chargement />
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Mes CV</h1>
        <div className="flex gap-2">
          <input ref={input} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" onChange={importer} aria-label="Importer un CV" />
          <Button variant="ghost" loading={envoi} onClick={() => input.current.click()}>Importer un PDF ou DOCX</Button>
          <Link to="/app/cv/nouveau" className="inline-flex items-center rounded-md bg-lagon px-4 py-2.5 text-sm font-medium text-white hover:bg-lagon-700">Créer un CV</Link>
        </div>
      </div>
      <Alert>{erreur}</Alert>
      <p className="text-sm text-encre-500">Importez votre CV existant (PDF ou DOCX, 5 Mo maximum) : l'IA en extrait vos compétences, formations et expériences, que vous pouvez ensuite corriger.</p>
      {cvs.length === 0 ? <Vide titre="Aucun CV pour l'instant" texte="Créez votre CV en ligne ou importez un fichier existant." /> : (
        <ul className="grid gap-4 md:grid-cols-2">
          {cvs.map((c) => (
            <li key={c.id}><Card>
              <div className="flex items-start justify-between gap-2">
                <div><h2 className="font-bold">{c.titre}</h2><p className="text-xs text-encre-500">Modifié le {formatDate(c.date_maj)} · {c.nb_competences} compétence(s){c.source === 'importe' && ' · importé'}</p></div>
                <Badge tone={c.statut === 'publie' ? 'ok' : 'attention'}>{c.statut === 'publie' ? 'Publié' : 'Brouillon'}</Badge>
              </div>
              <div className="mt-3"><BarreProgression valeur={c.completude} label="Complétude" /></div>
              <Link to={`/app/cv/${c.id}`} className="mt-3 inline-block text-sm font-medium text-lagon-700 underline">Ouvrir et modifier</Link>
            </Card></li>
          ))}
        </ul>
      )}
    </div>
  )
}
