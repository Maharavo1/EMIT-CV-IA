import { Link } from 'react-router-dom'
import { MiniBreakdown, ScoreBadge } from '../../components/Score'

// Exemple statique : montre à quoi ressemble un classement expliqué.
const EXEMPLE = [
  { nom: 'Hery R.', titre: 'Développeur backend Python', score: 93, c: { competences: 100, missions: 83, experience_projets: 60, specialite: 100, niveau_etudes: 100, disponibilite: 100 } },
  { nom: 'Lalaina R.', titre: 'Full-stack JavaScript', score: 68, c: { competences: 55, missions: 60, experience_projets: 25, specialite: 100, niveau_etudes: 60, disponibilite: 50 } },
  { nom: 'Voahangy R.', titre: 'Assistante comptable', score: 24, c: { competences: 0, missions: 12, experience_projets: 40, specialite: 0, niveau_etudes: 100, disponibilite: 50 } },
]

export default function Accueil() {
  return (
    <div className="min-h-screen bg-brume">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <span className="font-titre text-xl font-bold">EMIT <span className="text-lagon">CV</span></span>
        <nav className="flex items-center gap-2 text-sm">
          <Link to="/connexion" className="rounded-md px-4 py-2 font-medium hover:bg-white">Se connecter</Link>
          <Link to="/inscription" className="rounded-md bg-encre px-4 py-2 font-medium text-white hover:bg-encre-700">Créer mon compte</Link>
        </nav>
      </header>
      <main className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="font-titre text-4xl font-bold leading-tight sm:text-5xl">Le bon étudiant pour la bonne opportunité, en quelques secondes.</h1>
          <p className="mt-5 max-w-xl text-lg text-encre-500">Les étudiants de l'EMIT déposent leur CV une seule fois. Quand une offre de stage, d'emploi ou de projet arrive, l'IA classe les profils et explique chaque score.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/inscription" className="rounded-md bg-lagon px-5 py-3 font-medium text-white hover:bg-lagon-700">Je suis étudiant</Link>
            <Link to="/connexion" className="rounded-md border border-encre/30 bg-white px-5 py-3 font-medium hover:bg-brume">Espace administrateur EMIT</Link>
          </div>
        </div>
        <section aria-label="Exemple de classement" className="rounded-lg border border-trait bg-white p-4 shadow-sm">
          <p className="mb-3 text-sm font-medium text-encre-500">Offre : Stage Développeur Backend IA</p>
          <ol className="space-y-3">
            {EXEMPLE.map((e, i) => (
              <li key={e.nom} className="flex items-center gap-3 rounded-md border border-trait p-3">
                <span className="w-5 text-center font-titre text-lg font-bold text-encre-500">{i + 1}</span>
                <div className="min-w-0 flex-1"><p className="truncate font-medium">{e.nom}</p><p className="truncate text-sm text-encre-500">{e.titre}</p></div>
                <MiniBreakdown notes={e.c} />
                <ScoreBadge score={e.score} />
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-encre-500">Les six barres : compétences, missions, expérience et projets, spécialité, niveau d'études, disponibilité.</p>
        </section>
      </main>
    </div>
  )
}
