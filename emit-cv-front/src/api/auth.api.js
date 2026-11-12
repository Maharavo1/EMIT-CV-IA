import api from "./axiosInstance";

/**
 * POST /api/v1/auth/connexion
 * Corps    : { email, mot_de_passe }
 * Réponse  : { access_token, token_type, utilisateur }
 */
export const loginRequest = async (email, password) => {
  const { data } = await api.post("/auth/connexion", {
    email,
    mot_de_passe: password,
  });
  return data;
};

/**
 * POST /api/v1/auth/inscription
 * Le backend vérifie côté serveur que (nom, prénom, e-mail, matricule)
 * correspondent à une entrée autorisée, puis crée immédiatement le compte.
 */
export const registerRequest = async ({ nom, prenom, email, matricule, password }) => {
  const { data } = await api.post("/auth/inscription", {
    nom,
    prenom,
    email,
    matricule,
    mot_de_passe: password,
  });
  return data;
};
