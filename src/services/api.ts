import axios from "axios";
import { getCookie } from "../utils/cookies";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const csrf = getCookie("csrftoken");
  if (csrf && config.method && config.method !== "get") {
    config.headers["X-CSRFToken"] = csrf;
  }
  return config;
});

export async function ensureCsrf(): Promise<void> {
  await api.get("/api/auth/csrf/");
}