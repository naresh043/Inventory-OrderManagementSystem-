export const LOCAL_API_URL = "http://localhost:3000/api/v1";
export const CLOUD_API_URL = "https://role-bases-backend.onrender.com/api/v1";

/**
 * Automatically selects the local backend during `vite dev`
 * and the hosted cloud backend during `vite build` / production.
 * Set VITE_API_URL in .env or hosting settings to override.
 */
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? CLOUD_API_URL : LOCAL_API_URL)
).replace(/\/+$/, "");
