import api from "./axiosInstance";
import { fromBackendOffre } from "./offres.api";

export const getRecommandations = async () => {
  const { data } = await api.get("/recommandations/moi");
  return data.map((offre) => fromBackendOffre(offre));
};
