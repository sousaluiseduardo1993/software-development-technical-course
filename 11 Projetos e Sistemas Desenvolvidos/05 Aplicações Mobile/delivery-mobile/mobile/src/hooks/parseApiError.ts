import axios from "axios";
import type { ApiError } from "../types";

export function parseApiError(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    return error.response?.data?.message ?? "Erro de conexão com o servidor.";
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Ocorreu um erro inesperado.";
}
