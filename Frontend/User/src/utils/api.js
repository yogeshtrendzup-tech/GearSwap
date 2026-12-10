import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:8000/api");

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export default api;
