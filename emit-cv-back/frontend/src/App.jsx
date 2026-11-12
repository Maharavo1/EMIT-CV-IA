import { Navigate, Route, Routes } from 'react-router-dom'
import { Protege } from './components/Layout'
import { useAuth } from './context/AuthContext'
import Accueil from './pages/public/Accueil'
import Connexion from './pages/public/Connexion'
import Inscription from './pages/public/Inscription'
import Verification from './pages/public/Verification'
import DashboardEtudiant from './pages/etudiant/Dashboard'
import MesCV from './pages/etudiant/MesCV'
import EditeurCV from './pages/etudiant/EditeurCV'
import Profil from './pages/etudiant/Profil'
import Opportunites from './pages/etudiant/Opportunites'
import OffreDetail from './pages/etudiant/OffreDetail'
import Recommandations from './pages/etudiant/Recommandations'
import Candidatures from './pages/etudiant/Candidatures'
import DashboardAdmin from './pages/admin/Dashboard'
import OffresAdmin from './pages/admin/Offres'
import FormOffre from './pages/admin/FormOffre'
import Classement from './pages/admin/Classement'
import Profils from './pages/admin/Profils'
import Autorises from './pages/admin/Autorises'
import Taches from './pages/admin/Taches'

function Racine() {
  const { user, chargement } = useAuth()
  if (!chargement && user) return <Navigate to={user.role === 'admin' ? '/admin' : '/app'} replace />
  return <Accueil />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Racine />} />
      <Route path="/connexion" element={<Connexion />} />
      <Route path="/inscription" element={<Inscription />} />
      <Route path="/verification" element={<Verification />} />

      <Route path="/app" element={<Protege role="etudiant" />}>
        <Route index element={<DashboardEtudiant />} />
        <Route path="cv" element={<MesCV />} />
        <Route path="cv/nouveau" element={<EditeurCV />} />
        <Route path="cv/:id" element={<EditeurCV />} />
        <Route path="profil" element={<Profil />} />
        <Route path="offres" element={<Opportunites />} />
        <Route path="offres/:id" element={<OffreDetail />} />
        <Route path="recommandations" element={<Recommandations />} />
        <Route path="candidatures" element={<Candidatures />} />
      </Route>

      <Route path="/admin" element={<Protege role="admin" />}>
        <Route index element={<DashboardAdmin />} />
        <Route path="offres" element={<OffresAdmin />} />
        <Route path="offres/nouvelle" element={<FormOffre />} />
        <Route path="offres/:id/modifier" element={<FormOffre />} />
        <Route path="offres/:id/candidats" element={<Classement />} />
        <Route path="profils" element={<Profils />} />
        <Route path="autorises" element={<Autorises />} />
        <Route path="taches" element={<Taches />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
