import { useEffect, useState } from 'react'
import { api, messageErreur } from '../../api/client'
import { Alert, Badge, Button, Card, Chargement, Select, formatDate, useToast } from '../../components/ui'

const TON = { en_attente: 'attention', en_cours: 'info', termine: 'ok', echoue: 'danger' }
const LIB = { en_attente: 'En attente', en_cours: 'En cours', termine: 'Terminé', echoue: 'Échoué' }
const TYPE = { analyse_cv: 'Analyse de CV', calcul_offre: "Calcul du classement d'une offre" }

export default function Taches() {
  const toast = useToast()
  const [d, setD] = useState(null)
  const [statut, setStatut] = useState('')
  const [erreur, setErreur] = useState('')
  const charger = () => api.taches({ statut: statut || undefined, limite: 50 }).then(setD).catch((e) => setErreur(messageErreur(e)))
  useEffect(() => { charger(); const t = setInterval(charger, 5000); return () => clearInterval(t) }, [statut])
  if (!d) return <Chargement />
  const agir = async (fn, msg) => { try { await fn(); toast(msg); charger() } catch (e) { setErreur(messageErreur(e)) } }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-bold">Suivi des traitements</h1><p className="text-encre-500">Analyses de CV et calculs de classement exécutés en arrière-plan. Actualisation automatique.</p></div>
        <Button variant="ghost" onClick={() => agir(api.relancerEchouees, 'Tâches échouées remises en file.')}>Relancer toutes les tâches échouées</Button>
      </div>
      <Alert>{erreur}</Alert>
      <div className="grid gap-4 md:grid-cols-2">
        {Object.keys(TYPE).map((t) => (
          <Card key={t}><h2 className="mb-2 font-bold">{TYPE[t]}</h2>
            <div className="flex flex-wrap gap-2">{Object.keys(LIB).map((s) => <span key={s} className="rounded-md bg-brume px-3 py-1.5 text-sm">{LIB[s]} : <b>{d.resume[t]?.[s] ?? 0}</b></span>)}</div></Card>))}
      </div>
      <div className="flex items-center gap-3"><Select aria-label="Filtrer" className="w-48" value={statut} onChange={(e) => setStatut(e.target.value)}><option value="">Toutes</option>{Object.entries(LIB).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></div>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm"><thead className="bg-brume text-xs"><tr><th className="p-3">#</th><th className="p-3">Type</th><th className="p-3">Cible</th><th className="p-3">État</th><th className="p-3">Essais</th><th className="p-3">Date</th><th className="p-3">Erreur</th><th className="p-3" /></tr></thead>
          <tbody>{d.recentes.map((t) => (
            <tr key={t.id} className="border-t border-trait align-top"><td className="p-3">{t.id}</td><td className="p-3">{TYPE[t.type] || t.type}</td><td className="p-3">#{t.cible_id}</td>
              <td className="p-3"><Badge tone={TON[t.statut]}>{LIB[t.statut]}</Badge></td><td className="p-3">{t.tentatives}</td><td className="p-3">{formatDate(t.cree_le)}</td>
              <td className="max-w-xs p-3 text-xs text-piment">{t.erreur}</td>
              <td className="p-3">{t.statut === 'echoue' && <Button size="sm" variant="ghost" onClick={() => agir(() => api.relancerTache(t.id), 'Tâche relancée.')}>Relancer</Button>}</td></tr>))}</tbody></table>
      </Card>
    </div>
  )
}
