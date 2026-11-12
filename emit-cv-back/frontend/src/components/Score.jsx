// Éléments visuels du score IA v2 : pastille, mini-histogramme des six critères, détail explicable et traçable.
export const LIBELLES = {
  competences: 'Compétences', missions: 'Adéquation aux missions', experience_projets: 'Expérience et projets',
  specialite: 'Spécialité', niveau_etudes: "Niveau d'études", disponibilite: 'Disponibilité',
}
export const ORDRE = Object.keys(LIBELLES)
const STATUTS = { confirme: ['Confirmé', 'bg-lagon-100 text-lagon-700'], partiel: ['Partiel', 'bg-citron-100 text-encre'], inconnu: ['Inconnu', 'bg-brume text-encre-700'],
  absent: ['Absent du CV', 'bg-piment-100 text-piment'], non_demande: ["Non demandé", 'bg-brume text-encre-700'] }

export function ScoreBadge({ score, grand }) {
  const s = Math.round(score ?? 0)
  const ton = s >= 75 ? 'bg-lagon text-white' : s >= 50 ? 'bg-citron text-encre' : 'bg-brume text-encre-700'
  return (
    <div className={`flex flex-col items-center justify-center rounded-lg font-titre font-bold ${ton} ${grand ? 'h-20 w-20 text-3xl' : 'h-12 w-12 text-lg'}`}
      aria-label={`Score ${s} sur 100`} title={`Score ${s}/100`}>{s}</div>
  )
}

/** Six barres (une par critère). `notes` = { cle: note 0-100 }. */
export function MiniBreakdown({ notes }) {
  if (!notes) return null
  return (
    <div className="flex h-10 items-end gap-1" role="img" aria-label={ORDRE.map((k) => `${LIBELLES[k]} ${Math.round(notes[k] ?? 0)} sur 100`).join(', ')}>
      {ORDRE.map((k) => (
        <div key={k} title={`${LIBELLES[k]} : ${Math.round(notes[k] ?? 0)}/100`} className="flex h-full w-2.5 items-end rounded-sm bg-brume">
          <div className="w-full rounded-sm bg-lagon" style={{ height: `${Math.max(6, notes[k] ?? 0)}%` }} />
        </div>
      ))}
    </div>
  )
}
export const notesDe = (detail) => (detail?.criteres ? Object.fromEntries(Object.entries(detail.criteres).map(([k, b]) => [k, b.note])) : null)

export function Puces({ liste = [], ton = 'bg-brume text-encre-700', vide }) {
  if (!liste.length) return vide ? <span className="text-xs text-encre-500">{vide}</span> : null
  return <div className="flex flex-wrap gap-1.5">{liste.map((x) => <span key={x} className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ton}`}>{x}</span>)}</div>
}

const Liste = ({ titre, items, ton }) => (items?.length ? (
  <div><p className={`mb-1 text-sm font-bold ${ton}`}>{titre}</p><ul className="list-disc space-y-0.5 pl-5 text-sm">{items.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
) : null)

/** Détail complet : formule, six critères (note, poids, points, statut, justification), points forts / à vérifier / informations manquantes. */
export function ScoreDetail({ detail }) {
  if (!detail?.criteres) return null
  const e = detail.eligibilite
  return (
    <div className="space-y-4">
      {e === 'elimine' && <p role="alert" className="rounded-md bg-piment-100 px-3 py-2 text-sm text-piment"><b>Exigence obligatoire non respectée</b> — {detail.exigences_non_respectees.join(' ; ')}. Le score reste affiché : la décision vous appartient.</p>}
      {e === 'a_verifier' && <p className="rounded-md bg-citron-100 px-3 py-2 text-sm">Une exigence obligatoire ne peut pas être vérifiée (information absente du profil) : à contrôler.</p>}
      {detail.non_disponible && <p className="rounded-md bg-citron-100 px-3 py-2 text-sm">Cet étudiant s'est déclaré non disponible.</p>}
      <ul className="space-y-3">
        {ORDRE.map((k) => {
          const b = detail.criteres[k]
          const [lib, cls] = STATUTS[b.statut] || STATUTS.inconnu
          return (
            <li key={k}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium">{b.libelle} <span className="font-normal text-encre-500">(poids {b.poids} %)</span> <span className={`ml-1 rounded-full px-2 py-0.5 text-xs ${cls}`}>{lib}</span></span>
                <span><b>{Math.round(b.note)}</b>/100 → <b>{b.points.toFixed(1)}</b> pt</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-brume"><div className="h-full bg-lagon" style={{ width: `${b.note}%` }} /></div>
              <p className="mt-0.5 text-xs text-encre-500">{b.resume}</p>
            </li>
          )
        })}
      </ul>
      <p className="text-xs text-encre-500">Score = Σ (poids × note ÷ 100) = <b>{detail.score}</b>/100. Fiabilité : {detail.fiabilite} % du score repose sur des informations connues.
        Algorithme v{detail.version_algorithme}{detail.moteur_ia ? ` · moteur ${detail.moteur_ia}` : ''}.</p>
      <div className="grid gap-4 md:grid-cols-3">
        <Liste titre="Points forts" items={detail.points_forts} ton="text-lagon-700" />
        <Liste titre="Points à vérifier" items={detail.points_a_verifier} ton="text-encre" />
        <Liste titre="Informations manquantes" items={detail.informations_manquantes} ton="text-piment" />
      </div>
      {detail.criteres_deduits && <p className="text-xs text-encre-500">Aucun critère saisi : les compétences ont été déduites de la description de l'offre.</p>}
    </div>
  )
}
