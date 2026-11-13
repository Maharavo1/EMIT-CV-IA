import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createCv,
  deleteCv,
  emptyCv,
  fromBackendCv,
  getCv,
  listCvs,
  publishCv,
  toBackendCv,
  unpublishCv,
  updateCv,
} from "@/api/cv.api";
import { getProfil, updateDisponibilite, updateProfil } from "@/api/profil.api";

const uid = () => `local-${Math.random().toString(36).slice(2, 9)}`;

const newItem = {
  competences: () => ({ id: uid(), nom: "", niveau: "intermediaire" }),
  formations: () => ({ id: uid(), diplome: "", etablissement: "", annee: "" }),
  experiences: () => ({ id: uid(), poste: "", entreprise: "", dateDebut: "", dateFin: "", description: "" }),
};

const normalizeLocal = (data) => ({
  ...emptyCv,
  ...data,
  profil: { ...emptyCv.profil, ...data?.profil },
  competences: data?.competences || [],
  formations: data?.formations || [],
  experiences: data?.experiences || [],
  projets: data?.projets || [],
});

export const calculerCompletude = (cv) => {
  const p = cv.profil || emptyCv.profil;
  const checks = [
    p.nom?.trim(),
    p.email?.trim(),
    p.telephone?.trim(),
    p.resume?.trim(),
    p.disponibilite,
    cv.formations?.some((f) => f.diplome?.trim()),
    cv.competences?.filter((c) => c.nom?.trim()).length >= 3,
    cv.experiences?.some((e) => e.poste?.trim()),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
};

const availabilityPayload = (value) => {
  if (value === "notAvailable") return { disponible: false, dispo_type: "tous" };
  if (value === "oneMonth") return { disponible: true, dispo_type: "tous" };
  if (value === "threeMonths") return { disponible: true, dispo_type: "tous" };
  return { disponible: true, dispo_type: "tous" };
};

export function useCv() {
  const [cv, setCv] = useState(emptyCv);
  const [ready, setReady] = useState(false);
  const profileRef = useRef(null);
  const lastSavedCvRef = useRef("");
  const lastSavedProfileRef = useRef("");
  const lastSavedAvailabilityRef = useRef("");
  const saveSequenceRef = useRef(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const profile = await getProfil();
        if (!active) return;
        profileRef.current = profile;
        const resumes = await listCvs();
        if (!active) return;
        if (resumes.length) {
          const detail = await getCv(resumes[0].id);
          if (active) setCv(fromBackendCv(detail, profile));
        } else {
          setCv(normalizeLocal({ profil: {
            ...emptyCv.profil,
            nom: profile.nom || "",
            email: profile.email || "",
            telephone: profile.telephone || "",
            adresse: profile.adresse || "",
            disponibilite: profile.disponible ? "immediate" : "notAvailable",
          } }));
        }
      } catch {
        // L’erreur sera visible lorsque l’utilisateur tentera une sauvegarde.
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => { active = false; };
  }, []);

  const persist = useCallback(async (current) => {
    if (!current.titre?.trim() || current.titre.trim().length < 2) return;
    const payloadKey = JSON.stringify(toBackendCv(current));
    if (payloadKey === lastSavedCvRef.current) return;
    const sequence = ++saveSequenceRef.current;
    const saved = current.id ? await updateCv(current) : await createCv(current);
    if (sequence !== saveSequenceRef.current) return;
    lastSavedCvRef.current = JSON.stringify(toBackendCv(current));
    setCv((previous) => ({
      ...fromBackendCv(saved, profileRef.current || {}),
      profil: { ...previous.profil, resume: saved.resume || previous.profil.resume },
    }));

    const profile = profileRef.current;
    if (!profile) return;
    const profileData = {
      nom: current.profil.nom.trim(),
      matricule: profile.matricule,
      mention_id: profile.mention_id,
      niveau_id: profile.niveau_id,
      telephone: current.profil.telephone.trim() || null,
      adresse: current.profil.adresse.trim() || null,
    };
    const profileKey = JSON.stringify(profileData);
    if (profileKey !== lastSavedProfileRef.current && profileData.nom && profileData.mention_id) {
      const updatedProfile = await updateProfil({ data: profileData });
      profileRef.current = updatedProfile;
      lastSavedProfileRef.current = profileKey;
    }
    const availability = availabilityPayload(current.profil.disponibilite);
    const availabilityKey = JSON.stringify(availability);
    if (availabilityKey !== lastSavedAvailabilityRef.current) {
      const updatedProfile = await updateDisponibilite(availability);
      profileRef.current = updatedProfile;
      lastSavedAvailabilityRef.current = availabilityKey;
    }
  }, []);

  useEffect(() => {
    if (!ready || !cv.titre?.trim()) return undefined;
    const timer = window.setTimeout(() => {
      persist(cv).catch(() => undefined);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [cv, persist, ready]);

  const completude = useMemo(() => calculerCompletude(cv), [cv]);

  const setField = useCallback((key, value) => setCv((current) => ({ ...current, [key]: value })), []);
  const setProfil = useCallback((field, value) => setCv((current) => ({
    ...current,
    profil: { ...current.profil, [field]: value },
  })), []);
  const addItem = useCallback((section) => setCv((current) => ({
    ...current,
    [section]: [...current[section], newItem[section]()],
  })), []);
  const updateItem = useCallback((section, id, field, value) => setCv((current) => ({
    ...current,
    [section]: current[section].map((item) => (item.id === id ? { ...item, [field]: value } : item)),
  })), []);
  const removeItem = useCallback((section, id) => setCv((current) => ({
    ...current,
    [section]: current[section].filter((item) => item.id !== id),
  })), []);

  const replace = useCallback((data) => {
    const next = data?.id ? fromBackendCv(data, profileRef.current || {}) : normalizeLocal(data);
    setCv((current) => ({ ...next, modele: current.modele, statut: data?.statut || "brouillon" }));
    lastSavedCvRef.current = data?.id ? JSON.stringify(toBackendCv(next)) : "";
  }, []);

  const publish = useCallback(async () => {
    const current = cv;
    const created = current.id ? current : await createCv(current);
    const saved = await publishCv(created.id);
    const next = fromBackendCv(saved, profileRef.current || {});
    setCv((previous) => ({ ...next, profil: { ...previous.profil, resume: next.profil.resume } }));
    lastSavedCvRef.current = JSON.stringify(toBackendCv(next));
  }, [cv]);

  const unpublish = useCallback(async () => {
    if (!cv.id) return;
    const saved = await unpublishCv(cv.id);
    const next = fromBackendCv(saved, profileRef.current || {});
    setCv((previous) => ({ ...next, profil: { ...previous.profil, resume: next.profil.resume } }));
  }, [cv.id]);

  const reset = useCallback(async () => {
    if (cv.id) await deleteCv(cv.id);
    setCv(normalizeLocal({ profil: cv.profil }));
    lastSavedCvRef.current = "";
  }, [cv.id, cv.profil]);

  return {
    cv,
    completude,
    ready,
    setField,
    setProfil,
    addItem,
    updateItem,
    removeItem,
    replace,
    publish,
    unpublish,
    reset,
  };
}
