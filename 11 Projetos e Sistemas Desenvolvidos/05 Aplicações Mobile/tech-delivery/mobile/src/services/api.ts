import axios from "axios";
import { env } from "../config/env";
import { storageService } from "./storage.service";

export const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  try {
    const token = await storageService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Continue without auth header when token storage is unavailable.
  }
  return config;
});
