import { useEffect, useState } from 'react'
import { api, messageErreur } from '../../api/client'
import { Alert, Badge, Button, Card, Chargement, Input, Modal, Pagination, Select, Vide } from '../../components/ui'
import { Avatar } from '../../components/AuthImage'
import { CVPreview } from '../../components/CVPreview'
import { Puces } from '../../components/Score'

const TAILLE = 12

export default function Profils() {
  const [mentions, setMentions] = useState([])
  const [f, setF] = useState({ q: '', competence: '', mention_id: '', niveau_id: '', disponible: '' })
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [cvModal, setCvModal] = useState(null)
  const [erreur, setErreur] = useState('')
  useEffect(() => { api.mentions().then(setMentions) }, [])
  useEffect(() => {
    const t = setTimeout(() => api.profils({ page, taille: TAILLE, q: f.q || undefined, competence: f.competence ? f.competence.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
      mention_id: f.mention_id || undefined, niveau_id: f.niveau_id || undefined, disponible: f.disponible === '' ? undefined : f.disponible === 'oui' }).then(setData).catch((e) => setErreur(messageErreur(e))), 250)
    return () => clearTimeout(t)
  }, [f, page])
  const maj = (k) => (e) => { setPage(1); setF((s) => ({ ...s, [k]: e.target.value, ...(k === 'mention_id' ? { niveau_id: '' } : {}) })) }
  const niveaux = mentions.find((m) => String(m.id) === String(f.mention_id))?.niveaux ?? []
  const voir = async (e) => { try { setCvModal({ e, cv: await api.cv(e.cv_id) }) } catch (x) { setErreur(messageErreur(x)) } }
  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold">Profils étudiants</h1><p className="text-encre-500">Recherchez parmi les CV publiés, indépendamment d'une offre.</p></div>
      <Card className="grid gap-3 md:grid-cols-5">
        <Input aria-label="Nom, matricule, titre ou compétence" placeholder="Nom, matricule, mot-clé…" value={f.q} onChange={maj('q')} className="md:col-span-2" />
        <Input aria-label="Compétences exigées" placeholder="Compétences : React, Git" value={f.competence} onChange={maj('competence')} className="md:col-span-2" />
        <Select aria-label="Disponibilité" value={f.disponible} onChange={maj('disponible')}><option value="">Tous</option><option value="oui">Disponibles</option><option value="non">Non disponibles</option></Select>
        <Select aria-label="Mention" value={f.mention_id} onChange={maj('mention_id')} className="md:col-span-2"><option value="">Toutes les mentions</option>{mentions.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}</Select>
        <Select aria-label="Niveau" value={f.niveau_id} onChange={maj('niveau_id')} disabled={!niveaux.length}><option value="">Tous niveaux</option>{niveaux.map((n) => <option key={n.id} value={n.id}>{n.nom}</option>)}</Select>
      </Card>
      <Alert>{erreur}</Alert>
      {!data ? <Chargement /> : data.items.length === 0 ? <Vide titre="Aucun profil trouvé" texte="Modifiez vos filtres. Seuls les CV publiés par les étudiants sont consultables." /> : (
        <>
          <ul className="grid gap-4 md:grid-cols-2">{data.items.map((e) => (
            <li key={e.id}><Card className="flex gap-4">
              <Avatar etudiantId={e.id} a_photo={e.a_photo} nom={e.nom} taille="h-12 w-12" />
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{e.nom}</h2>{e.disponible ? <Badge tone="ok">Disponible</Badge> : <Badge tone="danger">Non disponible</Badge>}</div>
                <p className="text-sm text-encre-500">{e.matricule} · {e.mention_nom ?? '—'} {e.niveau_nom} · {e.cv_titre}</p>
                <div className="mt-2"><Puces liste={e.competences} /></div>
                <Button className="mt-3" size="sm" variant="ghost" onClick={() => voir(e)}>Voir le CV</Button></div>
            </Card></li>))}</ul>
          <Pagination page={page} taille={TAILLE} total={data.total} onChange={setPage} />
        </>
      )}
      {cvModal && <Modal large titre={`CV de ${cvModal.e.nom}`} onClose={() => setCvModal(null)}><CVPreview cv={cvModal.cv} identite={cvModal.e.nom} /></Modal>}
    </div>
  )
}
