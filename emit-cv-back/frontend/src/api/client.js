// Client HTTP : le jeton d'accès (15 min) reste EN MÉMOIRE ; le refresh token est un cookie httpOnly.
import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || '/api/v1'
export const http = axios.create({ baseURL: BASE, withCredentials: true })

let accessToken = null
let onSessionExpired = () => {}
export const setToken = (t) => { accessToken = t }
export const setSessionExpiredHandler = (fn) => { onSessionExpired = fn }

http.interceptors.request.use((cfg) => {
  if (accessToken) cfg.headers.Authorization = `Bearer ${accessToken}`
  return cfg
})

// Sur 401 : on tente UN rafraîchissement silencieux puis on rejoue la requête.
let refreshing = null
http.interceptors.response.use(
  (r) => r,
  async (error) => {
    const { config, response } = error
    const estAuth = config?.url?.includes('/auth/')
    if (response?.status === 401 && config && !config._retry && !estAuth) {
      config._retry = true
      try {
        refreshing = refreshing || http.post('/auth/refresh').finally(() => { refreshing = null })
        const { data } = await refreshing
        setToken(data.access_token)
        config.headers.Authorization = `Bearer ${data.access_token}`
        return http(config)
      } catch {
        setToken(null)
        onSessionExpired()
      }
    }
    return Promise.reject(error)
  },
)

/** Message lisible (français) à partir d'une erreur Axios : détail serveur ou liste d'erreurs de validation. */
export function messageErreur(e) {
  const d = e?.response?.data
  if (!e?.response) return 'Impossible de joindre le serveur. Vérifiez votre connexion.'
  if (d?.erreurs?.length) return d.erreurs.map((x) => (x.champ ? `${x.champ} : ${x.message}` : x.message)).join(' · ')
  if (typeof d?.detail === 'string') return d.detail
  return 'Une erreur est survenue. Réessayez.'
}

export const api = {
  // auth
  connexion: (b) => http.post('/auth/connexion', b).then((r) => r.data),
  inscription: (b) => http.post('/auth/inscription', b).then((r) => r.data),
  verification: (b) => http.post('/auth/verification', b).then((r) => r.data),
  refresh: () => http.post('/auth/refresh').then((r) => r.data),
  deconnexion: () => http.post('/auth/deconnexion'),
  // référentiels
  mentions: () => http.get('/referentiels/mentions').then((r) => r.data),
  modeles: () => http.get('/referentiels/modeles-cv').then((r) => r.data),
  competences: () => http.get('/referentiels/competences').then((r) => r.data),
  // étudiant
  moi: () => http.get('/etudiants/moi').then((r) => r.data),
  majProfil: (b) => http.put('/etudiants/moi', b).then((r) => r.data),
  majDispo: (b) => http.put('/etudiants/moi/disponibilite', b).then((r) => r.data),
  envoyerPhoto: (file) => { const f = new FormData(); f.append('file', file); return http.post('/etudiants/moi/photo', f) },
  blob: (url) => http.get(url, { responseType: 'blob' }).then((r) => r.data),
  // cv
  mesCvs: () => http.get('/cvs').then((r) => r.data),
  cv: (id) => http.get(`/cvs/${id}`).then((r) => r.data),
  creerCv: (b) => http.post('/cvs', b).then((r) => r.data),
  majCv: (id, b) => http.put(`/cvs/${id}`, b).then((r) => r.data),
  supprimerCv: (id) => http.delete(`/cvs/${id}`),
  publierCv: (id) => http.post(`/cvs/${id}/publier`).then((r) => r.data),
  depublierCv: (id) => http.post(`/cvs/${id}/depublier`).then((r) => r.data),
  importerCv: (file) => { const f = new FormData(); f.append('file', file); return http.post('/cvs/import', f).then((r) => r.data) },
  // offres
  offres: (params) => http.get('/offres', { params }).then((r) => r.data),
  offre: (id) => http.get(`/offres/${id}`).then((r) => r.data),
  creerOffre: (b) => http.post('/offres', b).then((r) => r.data),
  majOffre: (id, b) => http.put(`/offres/${id}`, b).then((r) => r.data),
  publierOffre: (id) => http.post(`/offres/${id}/publier`).then((r) => r.data),
  cloturerOffre: (id) => http.post(`/offres/${id}/cloturer`).then((r) => r.data),
  supprimerOffre: (id) => http.delete(`/offres/${id}`),
  recalculer: (id) => http.post(`/offres/${id}/recalculer`).then((r) => r.data),
  runs: (id) => http.get(`/offres/${id}/runs`).then((r) => r.data),
  classement: (id, params) => http.get(`/offres/${id}/recommandations`, { params, paramsSerializer: { indexes: null } }).then((r) => r.data),
  statutCandidat: (offreId, etuId, statut) => http.put(`/offres/${offreId}/candidats/${etuId}/statut`, { statut }).then((r) => r.data),
  postuler: (id) => http.post(`/offres/${id}/postuler`).then((r) => r.data),
  retirer: (id) => http.delete(`/offres/${id}/postuler`),
  // suivi
  recommandations: () => http.get('/recommandations/moi').then((r) => r.data),
  candidatures: () => http.get('/candidatures/moi').then((r) => r.data),
  profils: (params) => http.get('/etudiants', { params, paramsSerializer: { indexes: null } }).then((r) => r.data),
  stats: () => http.get('/admin/stats').then((r) => r.data),
  historique: () => http.get('/admin/historique').then((r) => r.data),
  // étudiants autorisés (admin)
  autorises: (params) => http.get('/admin/etudiants-autorises', { params }).then((r) => r.data),
  apercuImport: (file) => { const f = new FormData(); f.append('file', file); return http.post('/admin/etudiants-autorises/import', f).then((r) => r.data) },
  confirmerImport: (id, ignorer_erreurs) => http.post(`/admin/etudiants-autorises/import/${id}/confirmer`, { ignorer_erreurs }).then((r) => r.data),
  annulerImport: (id) => http.post(`/admin/etudiants-autorises/import/${id}/annuler`),
  imports: () => http.get('/admin/etudiants-autorises/imports').then((r) => r.data),
  // suivi des traitements (admin)
  taches: (params) => http.get('/admin/taches', { params }).then((r) => r.data),
  relancerTache: (id) => http.post(`/admin/taches/${id}/relancer`),
  relancerEchouees: () => http.post('/admin/taches/relancer-echouees').then((r) => r.data),
  notifications: () => http.get('/notifications').then((r) => r.data),
  lireNotif: (id) => http.patch(`/notifications/${id}/lu`),
  toutLire: () => http.post('/notifications/tout-lire'),
}
