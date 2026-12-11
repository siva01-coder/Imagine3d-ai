import axios from "axios";

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
if (!import.meta.env.PROD && !configuredBaseUrl) {
  throw new Error("VITE_API_BASE_URL must be configured for local development.");
}

const apiBaseUrl = import.meta.env.PROD ? window.location.origin : configuredBaseUrl;
const parsedBaseUrl = new URL(apiBaseUrl);
if (
  !["http:", "https:"].includes(parsedBaseUrl.protocol) ||
  parsedBaseUrl.pathname !== "/" ||
  parsedBaseUrl.search ||
  parsedBaseUrl.hash
) {
  throw new Error("The API base URL must be an origin without a path.");
}

const api = axios.create({
  baseURL: parsedBaseUrl.origin,
  withCredentials: true,
});

const apiStatusMessages = {
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to perform this action.",
  404: "The requested API endpoint or resource was not found.",
  500: "The server encountered an error. Please try again later.",
};

api.interceptors.response.use(undefined, (error) => {
  if (!error.response) {
    error.userMessage = "Unable to reach the configured service. Check its URL, network, and CORS configuration.";
  } else {
    error.userMessage = apiStatusMessages[error.response.status] ||
      `The request failed with status ${error.response.status}.`;
  }
  return Promise.reject(error);
});

export const getApiErrorMessage = (error, fallback = "The request failed. Please try again.") =>
  error.response?.data?.message ||
  error.response?.data?.detail ||
  error.userMessage ||
  fallback;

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

export const fetchModelFile = async (url) => {
  const { data } = await api.get(url, { responseType: "blob", withCredentials: false });
  return data;
};

export const deleteGeneration = async (id) => {
  const { data } = await api.delete(`/api/history/${id}`);
  return data;
};

export default api;
