import { useEffect, useRef, useState } from 'react'
import { api, messageErreur } from '../../api/client'
import { Alert, Button, Card, Chargement, Field, Input, Select, useToast } from '../../components/ui'
import { Avatar } from '../../components/AuthImage'

export default function Profil() {
  const toast = useToast()
  const [moi, setMoi] = useState(null)
  const [mentions, setMentions] = useState([])
  const [p, setP] = useState(null)
  const [d, setD] = useState(null)
  const [err, setErr] = useState({ profil: '', dispo: '', photo: '' })
  const [vignette, setVignette] = useState(0)
  const input = useRef(null)

  const charger = (m) => {
    setMoi(m)
    setP({ nom: m.nom, matricule: m.matricule, mention_id: m.mention_id ?? '', niveau_id: m.niveau_id ?? '', telephone: m.telephone ?? '', adresse: m.adresse ?? '' })
    setD({ disponible: m.disponible, dispo_debut: m.dispo_debut ?? '', dispo_fin: m.dispo_fin ?? '', dispo_type: m.dispo_type })
  }
  useEffect(() => { api.moi().then(charger); api.mentions().then(setMentions) }, [])
  if (!moi || !p) return <Chargement />
  const niveaux = mentions.find((m) => String(m.id) === String(p.mention_id))?.niveaux ?? []

  const sauverProfil = async (e) => {
    e.preventDefault(); setErr((s) => ({ ...s, profil: '' }))
    try {
      charger(await api.majProfil({ ...p, mention_id: p.mention_id ? Number(p.mention_id) : null, niveau_id: p.niveau_id ? Number(p.niveau_id) : null, telephone: p.telephone || null, adresse: p.adresse || null }))
      toast('Profil mis à jour.')
    } catch (x) { setErr((s) => ({ ...s, profil: messageErreur(x) })) }
  }
  const sauverDispo = async (e) => {
    e.preventDefault(); setErr((s) => ({ ...s, dispo: '' }))
    try { charger(await api.majDispo({ ...d, dispo_debut: d.dispo_debut || null, dispo_fin: d.dispo_fin || null })); toast('Disponibilité enregistrée.') }
    catch (x) { setErr((s) => ({ ...s, dispo: messageErreur(x) })) }
  }
  const photo = async (e) => {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    try { await api.envoyerPhoto(file); setVignette((v) => v + 1); setMoi({ ...moi, a_photo: true }); toast('Photo mise à jour.') }
    catch (x) { setErr((s) => ({ ...s, photo: messageErreur(x) })) }
  }
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Mon profil</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <form onSubmit={sauverProfil} className="space-y-4">
            <h2 className="text-lg font-bold">Informations personnelles</h2>
            <div className="flex items-center gap-4">
              <Avatar key={vignette} etudiantId={moi.id} a_photo={moi.a_photo} nom={moi.nom} taille="h-16 w-16" />
              <div><input ref={input} type="file" accept="image/jpeg,image/png" className="hidden" onChange={photo} aria-label="Choisir une photo" />
                <Button type="button" variant="ghost" size="sm" onClick={() => input.current.click()}>Changer la photo</Button><p className="mt-1 text-xs text-encre-500">JPEG ou PNG, 2 Mo maximum.</p></div>
            </div>
            <Alert>{err.photo}</Alert><Alert>{err.profil}</Alert>
            <Field label="Nom complet">{(i) => <Input id={i} required value={p.nom} onChange={(e) => setP({ ...p, nom: e.target.value })} />}</Field>
            <Field label="Matricule">{(i) => <Input id={i} required value={p.matricule} onChange={(e) => setP({ ...p, matricule: e.target.value })} />}</Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Mention">{(i) => <Select id={i} value={p.mention_id} onChange={(e) => setP({ ...p, mention_id: e.target.value, niveau_id: '' })}><option value="">—</option>{mentions.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}</Select>}</Field>
              <Field label="Niveau">{(i) => <Select id={i} value={p.niveau_id} onChange={(e) => setP({ ...p, niveau_id: e.target.value })}><option value="">—</option>{niveaux.map((n) => <option key={n.id} value={n.id}>{n.nom}</option>)}</Select>}</Field>
            </div>
            <Field label="Téléphone">{(i) => <Input id={i} type="tel" value={p.telephone} onChange={(e) => setP({ ...p, telephone: e.target.value })} />}</Field>
            <Field label="Adresse">{(i) => <Input id={i} value={p.adresse} onChange={(e) => setP({ ...p, adresse: e.target.value })} />}</Field>
            <Button type="submit">Enregistrer le profil</Button>
          </form>
        </Card>
        <Card>
          <form onSubmit={sauverDispo} className="space-y-4">
            <h2 className="text-lg font-bold">Disponibilité</h2>
            <p className="text-sm text-encre-500">Elle compte dans le score : un étudiant non disponible obtient 0 sur ce critère.</p>
            <Alert>{err.dispo}</Alert>
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={d.disponible} onChange={(e) => setD({ ...d, disponible: e.target.checked })} /> Je suis disponible pour une opportunité</label>
            <Field label="Type recherché">{(i) => <Select id={i} value={d.dispo_type} onChange={(e) => setD({ ...d, dispo_type: e.target.value })}><option value="tous">Tous types</option><option value="stage">Stage</option><option value="emploi">Emploi</option><option value="projet">Projet</option></Select>}</Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Disponible à partir du">{(i) => <Input id={i} type="date" value={d.dispo_debut} onChange={(e) => setD({ ...d, dispo_debut: e.target.value })} />}</Field>
              <Field label="Jusqu'au">{(i) => <Input id={i} type="date" value={d.dispo_fin} onChange={(e) => setD({ ...d, dispo_fin: e.target.value })} />}</Field>
            </div>
            <Button type="submit">Enregistrer la disponibilité</Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
