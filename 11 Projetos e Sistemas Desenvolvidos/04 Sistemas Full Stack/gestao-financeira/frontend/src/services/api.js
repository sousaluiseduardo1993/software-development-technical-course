import axios from "axios";
import { AUTH_TOKEN_KEY } from "../constants/storageKeys";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
  timeout: 10000
});

let unauthorizedHandler = null;

function shouldTriggerUnauthorized(error) {
  const status = error?.response?.status;
  if (status !== 401) {
    return false;
  }

  const requestUrl = String(error?.config?.url || "");
  if (requestUrl.startsWith("/auth/login") || requestUrl.startsWith("/auth/register")) {
    return false;
  }

  return true;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (shouldTriggerUnauthorized(error) && typeof unauthorizedHandler === "function") {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;

  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

export function getApiErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.message) {
    return error.message;
  }

  return "Erro inesperado. Tente novamente.";
}

export default api;
