// Petits composants d'interface réutilisables (Tailwind).
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react'

export function Button({ variant = 'primary', size = 'md', className = '', loading, children, ...p }) {
  const v = {
    primary: 'bg-lagon text-white hover:bg-lagon-700',
    dark: 'bg-encre text-white hover:bg-encre-700',
    ghost: 'bg-white text-encre border border-trait hover:bg-brume',
    danger: 'bg-white text-piment border border-piment/40 hover:bg-piment-100',
    soft: 'bg-lagon-50 text-lagon-700 hover:bg-lagon-100',
  }[variant]
  const s = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2.5 text-sm', lg: 'px-5 py-3 text-base' }[size]
  return (
    <button {...p} disabled={p.disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${v} ${s} ${className}`}>
      {loading && <Spinner small />}{children}
    </button>
  )
}

export function Spinner({ small }) {
  return <span role="status" aria-label="Chargement" className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${small ? 'h-4 w-4' : 'h-8 w-8 text-lagon'}`} />
}
export const Chargement = () => <div className="flex justify-center py-16"><Spinner /></div>

export function Field({ label, hint, error, children, className = '' }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-encre">{label}</label>
      {children(id)}
      {hint && !error && <p className="mt-1 text-xs text-encre-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-piment">{error}</p>}
    </div>
  )
}
const champ = 'w-full rounded-md border border-trait bg-white px-3 py-2 text-sm text-encre placeholder:text-encre-500/60 focus:border-lagon'
export const Input = ({ className = '', ...p }) => <input {...p} className={`${champ} ${className}`} />
export const Textarea = ({ className = '', ...p }) => <textarea {...p} className={`${champ} ${className}`} />
export const Select = ({ className = '', children, ...p }) => <select {...p} className={`${champ} ${className}`}>{children}</select>

export const Card = ({ className = '', children, ...p }) => <section {...p} className={`rounded-lg border border-trait bg-white p-5 ${className}`}>{children}</section>

export function Badge({ tone = 'neutre', children }) {
  const t = {
    neutre: 'bg-brume text-encre-700', ok: 'bg-lagon-100 text-lagon-700', attention: 'bg-citron-100 text-encre',
    danger: 'bg-piment-100 text-piment', info: 'bg-encre text-white',
  }[tone]
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${t}`}>{children}</span>
}

export function Alert({ tone = 'erreur', children }) {
  if (!children) return null
  const t = { erreur: 'border-piment/40 bg-piment-100 text-piment', info: 'border-lagon/30 bg-lagon-50 text-lagon-700', attention: 'border-citron bg-citron-100 text-encre' }[tone]
  return <div role={tone === 'erreur' ? 'alert' : 'status'} className={`rounded-md border px-4 py-3 text-sm ${t}`}>{children}</div>
}

export function Vide({ titre, texte, action }) {
  return (
    <div className="rounded-lg border border-dashed border-trait bg-white px-6 py-12 text-center">
      <h3 className="text-lg font-bold">{titre}</h3>
      {texte && <p className="mx-auto mt-1 max-w-md text-sm text-encre-500">{texte}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Modal({ titre, onClose, children, large }) {
  const ref = useRef(null)
  useEffect(() => {
    const prev = document.activeElement
    ref.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.() }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-encre/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={titre}
        className={`my-8 w-full rounded-lg bg-white shadow-xl ${large ? 'max-w-3xl' : 'max-w-lg'}`}>
        <div className="flex items-center justify-between border-b border-trait px-5 py-3">
          <h2 className="text-lg font-bold">{titre}</h2>
          <button onClick={onClose} aria-label="Fermer" className="rounded p-1 text-2xl leading-none text-encre-500 hover:bg-brume">×</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export function Pagination({ page, taille, total, onChange }) {
  const pages = Math.max(1, Math.ceil(total / taille))
  if (pages <= 1) return null
  return (
    <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pagination">
      <span className="text-encre-500">{total} résultat{total > 1 ? 's' : ''}</span>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Précédent</Button>
        <span>Page {page} sur {pages}</span>
        <Button variant="ghost" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Suivant</Button>
      </div>
    </nav>
  )
}

export function BarreProgression({ valeur, label }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-encre-500"><span>{label}</span><span>{valeur} %</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-brume" role="progressbar" aria-valuenow={valeur} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-lagon transition-all" style={{ width: `${valeur}%` }} />
      </div>
    </div>
  )
}

// --- Notifications éphémères (toasts) ---------------------------------------------------------------
const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const push = useCallback((message, tone = 'ok') => {
    const id = Math.random().toString(36).slice(2)
    setItems((l) => [...l, { id, message, tone }])
    setTimeout(() => setItems((l) => l.filter((x) => x.id !== id)), 4500)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`rounded-md px-4 py-3 text-sm shadow-lg ${t.tone === 'ok' ? 'bg-encre text-white' : 'bg-piment text-white'}`}>{t.message}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
export const MAITRISE = { debutant: 'Débutant', intermediaire: 'Intermédiaire', avance: 'Avancé', expert: 'Expert' }
export const TYPES_OFFRE = { stage: 'Stage', emploi: 'Emploi', projet: 'Projet' }
