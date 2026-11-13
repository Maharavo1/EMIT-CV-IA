import api from "./axiosInstance";

/**
 * GET /api/v1/notifications
 * Réponse backend : { non_lues: number, items: [{ id, message, date, lu }] }.
 * Le composant reçoit uniquement la liste pour conserver son interface actuelle.
 */
export const getNotifications = async () => {
  const { data } = await api.get("/notifications");
  return Array.isArray(data) ? data : data.items || [];
};

/** PATCH /api/v1/notifications/{id}/lu */
export const markNotificationRead = async (_role, id) => {
  await api.patch(`/notifications/${id}/lu`);
};

/** POST /api/v1/notifications/tout-lire */
export const markAllNotificationsRead = async () => {
  await api.post("/notifications/tout-lire");
};
