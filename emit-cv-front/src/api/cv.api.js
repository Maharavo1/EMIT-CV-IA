import api from "./axiosInstance";

const emptyProfile = {
  nom: "",
  poste: "",
  email: "",
  telephone: "",
  adresse: "",
  resume: "",
  disponibilite: "",
};

const emptyCv = {
  id: null,
  titre: "",
  statut: "brouillon",
  source: "cree",
  modele: "moderne",
  model_cv_id: null,
  profil: emptyProfile,
  competences: [],
  formations: [],
  experiences: [],
  projets: [],
};

const modelToId = { classique: 1, moderne: 2, minimal: 3 };
const idToModel = { 1: "classique", 2: "moderne", 3: "minimal" };

export const fromBackendCv = (data, profile = {}) => ({
  ...emptyCv,
  ...data,
  modele: idToModel[data?.model_cv_id] || profile.modele || "moderne",
  profil: {
    ...emptyProfile,
    nom: profile.nom || "",
    email: profile.email || "",
    telephone: profile.telephone || "",
    adresse: profile.adresse || "",
    disponibilite: profile.disponible ? "immediate" : "notAvailable",
    resume: data?.resume || "",
  },
  competences: (data?.competences || []).map((item) => ({
    id: item.id,
    nom: item.nom || "",
    niveau: item.niveau_maitrise || "intermediaire",
  })),
  formations: (data?.formations || []).map((item) => ({
    id: item.id,
    diplome: item.diplome || "",
    etablissement: item.etablissement || "",
    annee: item.annee ?? "",
  })),
  experiences: (data?.experiences || []).map((item) => ({
    id: item.id,
    poste: item.poste || "",
    entreprise: item.entreprise || "",
    dateDebut: item.date_debut ? String(item.date_debut).slice(0, 7) : "",
    dateFin: item.date_fin ? String(item.date_fin).slice(0, 7) : "",
    description: item.description || "",
  })),
  projets: (data?.projets || []).map((item) => ({ ...item })),
});

export const toBackendCv = (cv) => ({
  titre: (cv.titre || "CV").trim(),
  resume: cv.profil?.resume || "",
  model_cv_id: cv.model_cv_id || modelToId[cv.modele] || null,
  competences: (cv.competences || [])
    .filter((item) => item.nom?.trim())
    .map((item) => ({ nom: item.nom.trim(), niveau_maitrise: item.niveau || "intermediaire" })),
  formations: (cv.formations || [])
    .filter((item) => item.diplome?.trim() || item.etablissement?.trim())
    .map((item) => ({
      diplome: item.diplome?.trim() || "Formation",
      etablissement: item.etablissement?.trim() || "",
      annee: item.annee === "" ? null : Number(item.annee) || null,
    })),
  experiences: (cv.experiences || [])
    .filter((item) => item.poste?.trim() || item.entreprise?.trim())
    .map((item) => ({
      poste: item.poste?.trim() || "Expérience",
      entreprise: item.entreprise?.trim() || "",
      date_debut: item.dateDebut ? `${item.dateDebut}-01` : null,
      date_fin: item.dateFin ? `${item.dateFin}-01` : null,
      description: item.description || "",
    })),
  projets: (cv.projets || []).map((item) => ({
    titre: item.titre,
    description: item.description || "",
    type: item.type || "academique",
    annee: item.annee === "" ? null : Number(item.annee) || null,
  })),
});

export const listCvs = async () => {
  const { data } = await api.get("/cvs");
  return data;
};

export const getCv = async (id) => {
  const { data } = await api.get(`/cvs/${id}`);
  return data;
};

export const createCv = async (cv) => {
  const { data } = await api.post("/cvs", toBackendCv(cv));
  return data;
};

export const updateCv = async (cv) => {
  const { data } = await api.put(`/cvs/${cv.id}`, toBackendCv(cv));
  return data;
};

export const importCv = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post("/cvs/import", formData);
  return data;
};

export const publishCv = async (id) => {
  const { data } = await api.post(`/cvs/${id}/publier`);
  return data;
};

export const unpublishCv = async (id) => {
  const { data } = await api.post(`/cvs/${id}/depublier`);
  return data;
};

export const deleteCv = async (id) => {
  await api.delete(`/cvs/${id}`);
};

export { emptyCv };
