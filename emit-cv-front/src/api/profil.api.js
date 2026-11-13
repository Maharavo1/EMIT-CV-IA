import api from "./axiosInstance";

export const getProfil = async () => {
  const { data } = await api.get("/etudiants/moi");
  return data;
};

const resolveAcademicIds = async (data) => {
  if (data.mention_id && data.niveau_id !== undefined) return data;
  const { data: mentions } = await api.get("/referentiels/mentions");
  const mention = mentions.find((item) => item.nom === data.mention || item.id === data.mention_id);
  const niveau = mention?.niveaux?.find((item) => item.nom === data.niveau || item.id === data.niveau_id);
  return {
    ...data,
    mention_id: data.mention_id || mention?.id,
    niveau_id: data.niveau_id ?? niveau?.id ?? null,
  };
};

export const updateProfil = async ({ data, photo }) => {
  const resolved = await resolveAcademicIds(data);
  const { data: updated } = await api.put("/etudiants/moi", {
    nom: resolved.nom,
    matricule: resolved.matricule,
    mention_id: resolved.mention_id,
    niveau_id: resolved.niveau_id ?? null,
    telephone: resolved.telephone || null,
    adresse: resolved.adresse || null,
  });

  if (photo) {
    const formData = new FormData();
    formData.append("file", photo.blob, "photo.jpg");
    await api.post("/etudiants/moi/photo", formData);
  }
  return updated;
};

export const updateDisponibilite = async ({ disponible, dispo_debut, dispo_fin, dispo_type }) => {
  const { data } = await api.put("/etudiants/moi/disponibilite", {
    disponible,
    dispo_debut: dispo_debut || null,
    dispo_fin: dispo_fin || null,
    dispo_type: dispo_type || "tous",
  });
  return data;
};

export const changePassword = async () => {
  throw new Error("La modification du mot de passe n'est pas exposée par l'API actuelle.");
};
