import axios from "axios";

/**
 * Central API client.
 * In development, Vite proxies /api → http://localhost:5000
 * In production, requests go to the same origin (Express serves the React build).
 */
const client = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor — add auth headers here when you add user accounts
client.interceptors.request.use((config) => {
  // const token = localStorage.getItem("auth_token");
  // if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — normalize errors
client.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message = err.response?.data?.error || err.message || "Unknown error";
    console.error(`[API Error] ${err.config?.url}: ${message}`);
    return Promise.reject(err);
  }
);

const api = {
  get: (url, params) => client.get(url, { params }),
  post: (url, data) => client.post(url, data),
  put: (url, data) => client.put(url, data),
  delete: (url) => client.delete(url),
};

export default api;
