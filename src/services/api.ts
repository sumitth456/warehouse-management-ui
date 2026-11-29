import axios from "axios";
import { getCookie } from "../utils/cookies";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

let csrfToken: string | null = null;

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

function resolveCsrfToken(): string | null {
  return csrfToken || getCookie("csrftoken") || null;
}

api.interceptors.request.use((config) => {
  const csrf = resolveCsrfToken();
  if (csrf && config.method && config.method !== "get" && config.method !== "head") {
    config.headers["X-CSRFToken"] = csrf;
  }
  return config;
});

export async function ensureCsrf(): Promise<void> {
  const { data } = await api.get<{ csrfToken?: string }>("/api/auth/csrf/");
  if (data?.csrfToken) {
    csrfToken = data.csrfToken;
  } else {
    const fromCookie = getCookie("csrftoken");
    if (fromCookie) {
      csrfToken = fromCookie;
    }
  }
}
