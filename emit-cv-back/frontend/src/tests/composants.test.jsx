import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MiniBreakdown, ORDRE, ScoreBadge, ScoreDetail, notesDe } from '../components/Score'
import { messageErreur } from '../api/client'

const bloc = (cle, note, statut = 'confirme', poids = 10) => ({ cle, libelle: cle, poids, note, points: (poids * note) / 100, statut, resume: `résumé ${cle}` })
const detail = (extra = {}) => ({
  version_algorithme: '2.0.0', score: 61.5, fiabilite: 95, moteur_ia: 'tfidf', eligibilite: 'conforme', exigences_non_respectees: [],
  criteres: { competences: bloc('competences', 80, 'partiel', 40), missions: bloc('missions', 60, 'confirme', 25), experience_projets: bloc('experience_projets', 20), specialite: bloc('specialite', 100, 'non_demande'),
    niveau_etudes: bloc('niveau_etudes', 50, 'inconnu'), disponibilite: bloc('disponibilite', 50, 'inconnu', 5) },
  points_forts: ['Compétence confirmée : Python'], points_a_verifier: ['Dates à vérifier'], informations_manquantes: ["Niveau d'études non renseigné."], ...extra,
})

describe('ScoreBadge', () => {
  it('affiche le score arrondi avec un libellé accessible', () => {
    render(<ScoreBadge score={87.4} />)
    expect(screen.getByLabelText('Score 87 sur 100')).toHaveTextContent('87')
  })
})

describe('MiniBreakdown', () => {
  it('décrit les six critères pour les lecteurs d\'écran', () => {
    render(<MiniBreakdown notes={notesDe(detail())} />)
    const label = screen.getByRole('img').getAttribute('aria-label')
    expect(ORDRE).toHaveLength(6)
    expect(label).toContain('Compétences 80 sur 100')
    expect(label).toContain("Niveau d'études 50 sur 100")
  })
})

describe('ScoreDetail', () => {
  it('montre les six critères, la formule, les points forts, à vérifier et manquants', () => {
    render(<ScoreDetail detail={detail()} />)
    expect(screen.getByText(/Score = Σ/)).toHaveTextContent('61.5')
    expect(screen.getByText('Points forts')).toBeInTheDocument()
    expect(screen.getByText('Points à vérifier')).toBeInTheDocument()
    expect(screen.getByText('Informations manquantes')).toBeInTheDocument()
    expect(screen.getAllByText('Inconnu')).toHaveLength(2) // l'information absente est signalée « inconnue », pas un échec
    expect(screen.getByText('Non demandé')).toBeInTheDocument()
  })
  it('distingue une exigence obligatoire non respectée d\'une préférence', () => {
    const { rerender } = render(<ScoreDetail detail={detail({ eligibilite: 'elimine', exigences_non_respectees: ['Niveau M2 obligatoire'] })} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Exigence obligatoire non respectée')
    expect(screen.getByRole('alert')).toHaveTextContent('la décision vous appartient')
    rerender(<ScoreDetail detail={detail()} />)
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('messageErreur', () => {
  it('formate les erreurs de validation du serveur', () => {
    const e = { response: { data: { detail: 'Données invalides.', erreurs: [{ champ: 'titre', message: 'trop court' }] } } }
    expect(messageErreur(e)).toBe('titre : trop court')
  })
  it('affiche le détail serveur ou un message réseau', () => {
    expect(messageErreur({ response: { data: { detail: 'E-mail ou mot de passe incorrect.' } } })).toBe('E-mail ou mot de passe incorrect.')
    expect(messageErreur({})).toMatch(/joindre le serveur/)
  })
})
