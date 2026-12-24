import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const normalizedBaseUrl = rawBaseUrl.replace(/\/+$/, "");

export function getStoredToken() {
  try {
    return localStorage.getItem("token");
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

/**
 * Extracts a clean, user-friendly error message from Spring Boot / Axios error responses.
 */
export function extractApiError(err, fallback = "An unexpected error occurred.") {
  const data = err?.response?.data;
  if (data) {
    if (typeof data.message === "string" && data.message.trim()) {
      return data.message;
    }
    if (data.errors && typeof data.errors === "object") {
      const firstErr = Object.values(data.errors).find((v) => typeof v === "string" && v.trim());
      if (firstErr) return firstErr;
    }
    if (typeof data.detail === "string" && data.detail.trim()) {
      return data.detail;
    }
    if (typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
  }
  if (err?.code === "ECONNABORTED") {
    return "Request timed out. Please try again.";
  }
  if (typeof err?.message === "string" && err.message.trim() && !err.message.startsWith("Request failed with status code")) {
    return err.message;
  }
  return fallback;
}

const api = axios.create({
  baseURL: normalizedBaseUrl,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired/revoked sessions globally without disrupting login/auth form submissions
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || "";
    const isAuthAttempt =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/demo-login") ||
      requestUrl.includes("/auth/register") ||
      requestUrl.includes("/auth/verify-email") ||
      requestUrl.includes("/auth/resend-verification") ||
      requestUrl.includes("/auth/reset-password");

    if (status === 401 && !isAuthAttempt && getStoredToken()) {
      setStoredToken(null);
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export default api;
