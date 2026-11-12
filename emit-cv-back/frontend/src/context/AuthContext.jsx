import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, setSessionExpiredHandler, setToken } from '../api/client'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [chargement, setChargement] = useState(true)

  const ouvrir = useCallback((data) => { setToken(data.access_token); setUser(data.utilisateur); return data.utilisateur }, [])
  const fermer = useCallback(() => { setToken(null); setUser(null) }, [])

  // Au chargement : on tente de restaurer la session grâce au cookie de rafraîchissement
  useEffect(() => {
    setSessionExpiredHandler(fermer)
    api.refresh().then(ouvrir).catch(() => {}).finally(() => setChargement(false))
  }, [ouvrir, fermer])

  const value = useMemo(() => ({
    user, chargement,
    connexion: async (email, mot_de_passe) => ouvrir(await api.connexion({ email, mot_de_passe })),
    inscription: (body) => api.inscription(body),  // renvoie un message : le compte n'existe qu'après vérification de l'e-mail
    verification: async (token, mot_de_passe) => ouvrir(await api.verification({ token, mot_de_passe })),
    deconnexion: async () => { try { await api.deconnexion() } finally { fermer() } },
  }), [user, chargement, ouvrir, fermer])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
