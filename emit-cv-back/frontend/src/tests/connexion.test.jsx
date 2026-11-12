import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

const connexion = vi.fn()
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: null, connexion }) }))
import Connexion from '../pages/public/Connexion'
import { Protege } from '../components/Layout'

describe('Page de connexion', () => {
  it('envoie les identifiants et affiche l\'erreur du serveur', async () => {
    connexion.mockRejectedValueOnce({ response: { data: { detail: 'E-mail ou mot de passe incorrect.' } } })
    render(<MemoryRouter><Connexion /></MemoryRouter>)
    await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'a@emit.mg')
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'secret')
    await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }))
    expect(connexion).toHaveBeenCalledWith('a@emit.mg', 'secret')
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('E-mail ou mot de passe incorrect.'))
  })
})

describe('Routes protégées', () => {
  it('redirige un visiteur non connecté vers la connexion', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes><Route path="/admin" element={<Protege role="admin" />} /><Route path="/connexion" element={<p>Page de connexion</p>} /></Routes>
      </MemoryRouter>)
    expect(screen.getByText('Page de connexion')).toBeInTheDocument()
  })
})

describe('Inscription réservée aux étudiants autorisés', () => {
  it('demande nom, prénom, matricule et e-mail, et annonce l\'e-mail de confirmation', async () => {
    const inscription = vi.fn().mockResolvedValue({ message: 'Un e-mail de confirmation vient de vous être envoyé.' })
    vi.doMock('../context/AuthContext', () => ({ useAuth: () => ({ user: null, inscription }) }))
    vi.doMock('../api/client', () => ({ api: { mentions: () => Promise.resolve([{ id: 1, nom: 'Informatique', niveaux: [{ id: 4, nom: 'M1' }] }]) }, messageErreur: (e) => e.message }))
    vi.resetModules()
    const { default: Inscription } = await import('../pages/public/Inscription')
    render(<MemoryRouter><Inscription /></MemoryRouter>)
    for (const l of ['Nom', 'Prénom', 'Matricule', 'Adresse e-mail']) expect(screen.getByLabelText(l)).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Nom'), 'RAKOTO')
    await userEvent.type(screen.getByLabelText('Prénom'), 'Hery')
    await userEvent.type(screen.getByLabelText('Matricule'), 'EMIT-001')
    await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'hery@emit.mg')
    await userEvent.selectOptions(screen.getByLabelText('Mention'), '1')
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'Motdepasse1')
    await userEvent.type(screen.getByLabelText('Confirmer le mot de passe'), 'Motdepasse1')
    await userEvent.click(screen.getByRole('button', { name: /lien de confirmation/ }))
    expect(inscription).toHaveBeenCalledWith(expect.objectContaining({ nom: 'RAKOTO', prenom: 'Hery', matricule: 'EMIT-001', email: 'hery@emit.mg', mention_id: 1 }))
    await waitFor(() => expect(screen.getByText('Vérifiez votre boîte e-mail')).toBeInTheDocument())
  })
})
