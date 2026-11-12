// Aperçu d'un CV selon le modèle choisi (classique | moderne | academique).
import { MAITRISE, formatDate } from './ui'

const NIV = { debutant: 1, intermediaire: 2, avance: 3, expert: 4 }

export function CVPreview({ cv, modele = 'classique', identite }) {
  const comp = (
    <ul className="space-y-1.5 text-sm">
      {cv.competences?.map((c) => (
        <li key={c.id ?? c.nom} className="flex items-center justify-between gap-2">
          <span>{c.nom}</span>
          <span className="flex gap-0.5" title={MAITRISE[c.niveau_maitrise]}>
            {[1, 2, 3, 4].map((i) => <i key={i} className={`h-1.5 w-3 rounded-sm ${i <= NIV[c.niveau_maitrise] ? 'bg-lagon' : 'bg-trait'}`} />)}
          </span>
        </li>
      ))}
    </ul>
  )
  const exp = cv.experiences?.map((e, i) => (
    <div key={e.id ?? i} className="mb-3 text-sm">
      <p className="font-semibold">{e.poste}{e.entreprise && <span className="font-normal"> · {e.entreprise}</span>}</p>
      <p className="text-xs text-encre-500">{formatDate(e.date_debut)} – {e.date_fin ? formatDate(e.date_fin) : 'en cours'}</p>
      {e.description && <p className="mt-0.5">{e.description}</p>}
    </div>
  ))
  const proj = cv.projets?.map((p, i) => (
    <div key={p.id ?? i} className="mb-3 text-sm">
      <p className="font-semibold">{p.titre} <span className="text-xs font-normal text-encre-500">({p.type === 'personnel' ? 'personnel' : 'académique'}{p.annee ? `, ${p.annee}` : ''})</span></p>
      {p.description && <p className="mt-0.5">{p.description}</p>}
    </div>
  ))
  const form = cv.formations?.map((f, i) => (
    <p key={f.id ?? i} className="mb-1.5 text-sm"><b>{f.diplome}</b>{f.etablissement && ` · ${f.etablissement}`}{f.annee && ` (${f.annee})`}</p>
  ))
  const T = (t) => <h4 className="mb-2 mt-4 border-b border-trait pb-1 text-sm font-bold text-lagon-700">{t}</h4>

  if (modele === 'moderne') {
    return (
      <article className="grid overflow-hidden rounded-lg border border-trait bg-white sm:grid-cols-[13rem_1fr]">
        <aside className="bg-encre p-5 text-white">
          <h3 className="text-xl font-bold leading-tight">{identite || cv.titre}</h3>
          <p className="mt-1 text-sm text-white/70">{cv.titre}</p>
          <h4 className="mb-2 mt-5 text-sm font-bold text-citron">Compétences</h4>
          <div className="[&_i.bg-trait]:bg-white/25 [&_i.bg-lagon]:bg-citron">{comp}</div>
        </aside>
        <div className="p-5">
          {cv.resume && <p className="text-sm">{cv.resume}</p>}
          {T('Expériences')}{exp}{cv.projets?.length > 0 && <>{T('Projets')}{proj}</>}{T('Formations')}{form}
        </div>
      </article>
    )
  }
  return (
    <article className={`rounded-lg border border-trait bg-white p-6 ${modele === 'academique' ? 'font-serif' : ''}`}>
      <h3 className="text-2xl font-bold">{identite || cv.titre}</h3>
      <p className="text-encre-500">{cv.titre}</p>
      {cv.resume && <p className="mt-3 text-sm">{cv.resume}</p>}
      {modele === 'academique' ? <>{T('Formations')}{form}{T('Expériences')}{exp}{cv.projets?.length > 0 && <>{T('Projets')}{proj}</>}{T('Compétences')}{comp}</>
        : <>{T('Compétences')}{comp}{T('Expériences')}{exp}{cv.projets?.length > 0 && <>{T('Projets')}{proj}</>}{T('Formations')}{form}</>}
    </article>
  )
}
