import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiBaseUrl =
    env.VITE_API_BASE_URL ||
    env.API_BASE_URL ||
    env.REACT_APP_API_BASE_URL ||
    "http://127.0.0.1:8000";

  return {
    plugins: [react()],
    define: {
      "import.meta.env.VITE_API_BASE_URL": JSON.stringify(apiBaseUrl),
    },
    server: {
      port: Number(process.env.PORT) || 5173,
      host: process.env.HOST || "127.0.0.1",
    },
  };
});