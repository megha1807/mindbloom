import axios from "axios";

const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

// Track slow requests (e.g., Render free-tier cold start) so the UI can show a notice
let pendingRequests = 0;
let slowTimer = null;
const SLOW_REQUEST_MS = 2500;

const emitStatus = (wakingUp) => {
  window.dispatchEvent(
    new CustomEvent("mindbloom:server-status", { detail: { wakingUp } })
  );
};

const markRequestDone = () => {
  pendingRequests = Math.max(0, pendingRequests - 1);
  if (pendingRequests === 0) {
    if (slowTimer) {
      clearTimeout(slowTimer);
      slowTimer = null;
    }
    emitStatus(false);
  }
};

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  pendingRequests += 1;
  if (!slowTimer) {
    slowTimer = setTimeout(() => {
      if (pendingRequests > 0) emitStatus(true);
    }, SLOW_REQUEST_MS);
  }

  return config;
});

axiosClient.interceptors.response.use(
  (response) => {
    markRequestDone();
    return response;
  },
  (error) => {
    markRequestDone();
    return Promise.reject(error);
  }
);

export { API_BASE_URL };
export default axiosClient;
