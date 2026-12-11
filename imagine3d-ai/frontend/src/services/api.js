import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  withCredentials: true,
});

export const generateModel = async (file, onUploadProgress) => {
  const form = new FormData();
  form.append("image", file);
  const { data } = await api.post("/api/generate", form, {
    timeout: 660_000,
    onUploadProgress,
  });
  return data; // { success, job_id, glb_url }
};

export const registerAccount = async (name, email, password) => {
  const { data } = await api.post("/api/auth/register", { name, email, password });
  return data;
};

export const loginWithPassword = async (email, password) => {
  const { data } = await api.post("/api/auth/login", { email, password });
  return data; // { success, user }
};

export const logoutSession = async () => {
  const { data } = await api.post("/api/auth/logout");
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await api.get("/api/auth/me");
  return data.user;
};

export const fetchHistory = async (page = 1, limit = 12) => {
  const { data } = await api.get(`/api/history?page=${page}&limit=${limit}`);
  return data; // { success, data, total, page, pages }
};

export const fetchGeneration = async (id) => {
  const { data } = await api.get(`/api/history/${id}`);
  return data; // { success, data }
};

export const fetchHistoricalModel = async (id) => {
  const { data } = await api.get(`/api/history/${id}/model`, { responseType: "blob" });
  return data;
};

export const downloadHistoricalModel = async (id) => {
  const { data } = await api.get(`/api/history/${id}/download`, { responseType: "blob" });
  return data;
};

export const deleteGeneration = async (id) => {
  const { data } = await api.delete(`/api/history/${id}`);
  return data;
};

export default api;
