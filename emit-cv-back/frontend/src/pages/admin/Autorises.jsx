import { useEffect, useRef, useState } from 'react'
import { api, messageErreur } from '../../api/client'
import { Alert, Badge, Button, Card, Chargement, Input, Pagination, Select, Vide, formatDate, useToast } from '../../components/ui'

const TAILLE = 25
const ACTION = { nouveau: ['Nouveau', 'ok'], maj: ['Mise à jour', 'attention'], inchange: ['Inchangé', 'neutre'], erreur: ['Erreur', 'danger'] }

export default function Autorises() {
  const toast = useToast()
  const input = useRef(null)
  const [apercu, setApercu] = useState(null)
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState(false)
  const [q, setQ] = useState('')
  const [inscrit, setInscrit] = useState('')
  const [page, setPage] = useState(1)
  const [liste, setListe] = useState(null)
  const [imports, setImports] = useState([])

  const charger = () => {
    api.autorises({ q: q || undefined, inscrit: inscrit === '' ? undefined : inscrit === 'oui', page, taille: TAILLE }).then(setListe).catch((e) => setErreur(messageErreur(e)))
    api.imports().then(setImports)
  }
  useEffect(() => { const t = setTimeout(charger, 250); return () => clearTimeout(t) }, [q, inscrit, page])

  const choisir = async (e) => {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    setErreur(''); setOccupe(true)
    try { setApercu(await api.apercuImport(file)) } catch (x) { setErreur(messageErreur(x)) } finally { setOccupe(false) }
  }
  const confirmer = async () => {
    setErreur(''); setOccupe(true)
    try {
      const r = await api.confirmerImport(apercu.id, apercu.nb_erreurs > 0)
      toast(`Import appliqué : ${r.nb_nouveaux} ajouté(s), ${r.nb_maj} mis à jour.`); setApercu(null); charger()
    } catch (x) { setErreur(messageErreur(x)) } finally { setOccupe(false) }
  }
  const annuler = async () => { await api.annulerImport(apercu.id).catch(() => {}); setApercu(null) }

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold">Étudiants autorisés</h1>
        <p className="text-encre-500">Seuls les étudiants de cette liste peuvent créer un compte. Importez la liste officielle fournie par l'EMIT : vous verrez d'abord un aperçu, rien n'est appliqué avant votre confirmation.</p></div>
      <Alert>{erreur}</Alert>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <input ref={input} type="file" accept=".xlsx" className="hidden" onChange={choisir} aria-label="Fichier Excel" />
          <Button loading={occupe && !apercu} onClick={() => input.current.click()}>Importer un fichier Excel (.xlsx)</Button>
          <span className="text-sm text-encre-500">Colonnes attendues : Nom, Prénom, Email, Matricule (première feuille, en-têtes sur la première ligne).</span>
        </div>
        {apercu && (
          <div className="space-y-3 rounded-md border border-lagon/40 bg-lagon-50 p-4">
            <h2 className="font-bold">Aperçu de « {apercu.nom_fichier} » — rien n'est encore appliqué</h2>
            <p className="text-sm">{apercu.nb_lignes} ligne(s) : <b>{apercu.nb_nouveaux}</b> nouvelle(s), <b>{apercu.nb_maj}</b> mise(s) à jour, <b>{apercu.nb_inchanges}</b> inchangée(s), <b className={apercu.nb_erreurs ? 'text-piment' : ''}>{apercu.nb_erreurs}</b> erreur(s).</p>
            {apercu.lignes.length > 0 && (
              <div className="max-h-56 overflow-auto rounded border border-trait bg-white">
                <table className="w-full text-left text-sm"><thead className="bg-brume text-xs"><tr><th className="p-2">Ligne</th><th className="p-2">Matricule</th><th className="p-2">E-mail</th><th className="p-2">Problème</th></tr></thead>
                  <tbody>{apercu.lignes.map((l) => <tr key={l.numero} className="border-t border-trait"><td className="p-2">{l.numero}</td><td className="p-2">{l.matricule}</td><td className="p-2">{l.email}</td><td className="p-2 text-piment">{l.message}</td></tr>)}</tbody></table>
              </div>)}
            <div className="flex flex-wrap gap-2">
              <Button loading={occupe} onClick={confirmer} disabled={apercu.nb_nouveaux + apercu.nb_maj === 0}>{apercu.nb_erreurs ? `Confirmer en ignorant les ${apercu.nb_erreurs} ligne(s) en erreur` : 'Confirmer l\'import'}</Button>
              <Button variant="ghost" onClick={annuler}>Annuler</Button>
            </div>
          </div>)}
      </Card>

      <div className="flex flex-wrap gap-3">
        <Input aria-label="Rechercher" placeholder="Nom, e-mail, matricule…" className="max-w-xs" value={q} onChange={(e) => { setPage(1); setQ(e.target.value) }} />
        <Select aria-label="Inscription" className="w-48" value={inscrit} onChange={(e) => { setPage(1); setInscrit(e.target.value) }}><option value="">Tous</option><option value="oui">Compte créé</option><option value="non">Pas encore inscrits</option></Select>
      </div>
      {!liste ? <Chargement /> : liste.items.length === 0 ? <Vide titre="Aucun étudiant autorisé" texte="Importez la liste officielle pour permettre aux étudiants de s'inscrire." /> : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm"><thead className="bg-brume text-xs"><tr><th className="p-3">Matricule</th><th className="p-3">Nom</th><th className="p-3">Prénom</th><th className="p-3">E-mail</th><th className="p-3">Compte</th></tr></thead>
            <tbody>{liste.items.map((a) => <tr key={a.id} className="border-t border-trait"><td className="p-3 font-medium">{a.matricule}</td><td className="p-3">{a.nom}</td><td className="p-3">{a.prenom}</td><td className="p-3">{a.email}</td><td className="p-3">{a.inscrit ? <Badge tone="ok">Créé</Badge> : <Badge>En attente</Badge>}</td></tr>)}</tbody></table>
        </Card>)}
      {liste && <Pagination page={page} taille={TAILLE} total={liste.total} onChange={setPage} />}
      {imports.length > 0 && (
        <details className="text-sm"><summary className="cursor-pointer font-medium">Historique des imports</summary>
          <ul className="mt-2 space-y-1">{imports.map((i) => <li key={i.id} className="text-encre-500">{formatDate(i.cree_le)} · {i.nom_fichier} · {i.statut} · {i.nb_nouveaux} nouveaux, {i.nb_maj} maj, {i.nb_erreurs} erreurs</li>)}</ul></details>)}
    </div>
  )
}
