import api from "./axiosInstance";

export const fromBackendOffre = (offre) => ({
  ...offre,
  statut: offre.statut === "publiee" ? "ouverte" : offre.statut === "cloturee" ? "fermee" : offre.statut,
  datecreation: offre.date_creation,
  entreprise: "EMIT",
  lieu: "Madagascar",
  mention: offre.mentions_noms?.join(", ") || "Toutes les mentions",
  niveau: offre.niveau_min_nom || "Tous niveaux",
  competences: (offre.criteres || []).map((critere) => ({
    nom: critere.competence,
    obligatoire: critere.obligatoire,
    niveau: critere.niveau_requis,
  })),
  communes: offre.detail?.communes || offre.detail?.competences?.elements?.trouvees || [],
  manquantes: offre.detail?.manquantes || offre.detail?.competences?.elements?.manquantes || [],
});

export const getOffres = async () => {
  const { data } = await api.get("/offres");
  return data.map(fromBackendOffre);
};

export const getOffre = async (id) => {
  const { data } = await api.get(`/offres/${id}`);
  return fromBackendOffre(data);
};

export const saveOffre = async (offre) => {
  const { data } = offre.id ? await api.put(`/offres/${offre.id}`, offre) : await api.post("/offres", offre);
  return fromBackendOffre(data);
};

export const changerStatutOffre = async (offre, statut) => {
  const endpoint = statut === "ouverte" ? "publier" : "cloturer";
  const { data } = await api.post(`/offres/${offre.id}/${endpoint}`);
  return fromBackendOffre(data);
};

export const supprimerOffre = async (id) => {
  await api.delete(`/offres/${id}`);
};

export const postulerOffre = async (offreId) => {
  const { data } = await api.post(`/offres/${offreId}/postuler`);
  return data;
};
