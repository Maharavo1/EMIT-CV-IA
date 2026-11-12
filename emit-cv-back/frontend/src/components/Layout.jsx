import { useEffect, useRef, useState, useCallback } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { Chargement, formatDate } from './ui'

const LIENS = {
  etudiant: [
    ['/app', 'Tableau de bord', true], ['/app/cv', 'Mes CV'], ['/app/offres', 'Opportunités'],
    ['/app/recommandations', 'Recommandations'], ['/app/candidatures', 'Candidatures'], ['/app/profil', 'Profil'],
  ],
  admin: [['/admin', 'Tableau de bord', true], ['/admin/offres', 'Offres'], ['/admin/profils', 'Profils étudiants'], ['/admin/autorises', 'Étudiants autorisés'], ['/admin/taches', 'Traitements']],
}

/** Protège un groupe de routes : redirige si non connecté ou si le rôle ne correspond pas. */
export function Protege({ role }) {
  const { user, chargement } = useAuth()
  if (chargement) return <Chargement />
  if (!user) return <Navigate to="/connexion" replace />
  if (user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/app'} replace />
  return <Layout />
}

function Layout() {
  const { user, deconnexion } = useAuth()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const liens = LIENS[user.role]
  const sortir = async () => { await deconnexion(); navigate('/') }
  return (
    <div className="min-h-screen">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">Aller au contenu</a>
      <header className="border-b border-encre-700 bg-encre text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <Link to={user.role === 'admin' ? '/admin' : '/app'} className="font-titre text-xl font-bold">EMIT <span className="text-citron">CV</span></Link>
          <nav className="hidden flex-1 gap-1 lg:flex" aria-label="Navigation principale">
            {liens.map(([to, label, end]) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `rounded-md px-3 py-1.5 text-sm ${isActive ? 'bg-white/15 font-medium' : 'text-white/75 hover:bg-white/10'}`}>{label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <Cloche role={user.role} />
            <span className="hidden text-sm text-white/80 sm:block">{user.nom}</span>
            <button onClick={sortir} className="rounded-md border border-white/30 px-3 py-1.5 text-sm hover:bg-white/10">Se déconnecter</button>
            <button className="rounded-md border border-white/30 px-2.5 py-1.5 lg:hidden" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Menu">☰</button>
          </div>
        </div>
        {menu && (
          <nav className="border-t border-white/10 px-4 pb-3 lg:hidden" aria-label="Navigation mobile">
            {liens.map(([to, label, end]) => (
              <NavLink key={to} to={to} end={end} onClick={() => setMenu(false)} className={({ isActive }) => `block rounded-md px-3 py-2 text-sm ${isActive ? 'bg-white/15' : 'text-white/80'}`}>{label}</NavLink>
            ))}
          </nav>
        )}
      </header>
      <main id="contenu" className="mx-auto max-w-6xl px-4 py-8"><Outlet /></main>
    </div>
  )
}

function Cloche({ role }) {
  const [data, setData] = useState({ non_lues: 0, items: [] })
  const [ouvert, setOuvert] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const charger = useCallback(() => api.notifications().then(setData).catch(() => {}), [])
  useEffect(() => { charger(); const t = setInterval(charger, 45000); return () => clearInterval(t) }, [charger])
  useEffect(() => {
    const fermer = (e) => ref.current && !ref.current.contains(e.target) && setOuvert(false)
    document.addEventListener('mousedown', fermer)
    return () => document.removeEventListener('mousedown', fermer)
  }, [])
  const aller = async (n) => {
    if (!n.lu) { await api.lireNotif(n.id).catch(() => {}); charger() }
    setOuvert(false)
    // les notifications n'embarquent pas de lien : on oriente vers l'écran le plus pertinent
    navigate(role === 'admin' ? '/admin/offres' : n.message.startsWith('Nouvelle offre') ? '/app/recommandations' : '/app/candidatures')
  }
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => { setOuvert(!ouvert); if (!ouvert) charger() }} className="relative rounded-md border border-white/30 px-2.5 py-1.5 hover:bg-white/10" aria-label={`Notifications (${data.non_lues} non lues)`} aria-expanded={ouvert}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
        {data.non_lues > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-citron px-1 text-xs font-bold text-encre">{data.non_lues}</span>}
      </button>
      {ouvert && (
        <div className="absolute right-0 z-40 mt-2 w-80 max-w-[85vw] rounded-lg border border-trait bg-white text-encre shadow-xl">
          <div className="flex items-center justify-between border-b border-trait px-4 py-2.5">
            <b className="text-sm">Notifications</b>
            {data.non_lues > 0 && <button className="text-xs text-lagon-700 underline" onClick={async () => { await api.toutLire(); charger() }}>Tout marquer comme lu</button>}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {data.items.length === 0 && <li className="px-4 py-6 text-center text-sm text-encre-500">Rien de nouveau pour l'instant.</li>}
            {data.items.map((n) => (
              <li key={n.id}>
                <button onClick={() => aller(n)} className={`block w-full border-b border-trait/60 px-4 py-3 text-left text-sm hover:bg-brume ${n.lu ? 'text-encre-500' : 'font-medium'}`}>
                  {n.message}<span className="mt-0.5 block text-xs font-normal text-encre-500">{formatDate(n.date)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
