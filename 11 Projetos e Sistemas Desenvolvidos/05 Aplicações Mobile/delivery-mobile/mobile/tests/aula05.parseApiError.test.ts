/**
 * AULA 05 - Testes para parseApiError Hook
 * 
 * Validação de:
 * - Erro Axios
 * - Erro genérico
 * - Mensagem padrão
 */

import axios from "axios";
import { parseApiError } from "../src/hooks/parseApiError";
import { 
  createMockAxiosError,
  TEST_MESSAGES 
} from "./aula05.test-utils";

// Mock axios
jest.mock("axios");
const mockIsAxiosError = axios.isAxiosError as unknown as jest.Mock;

describe("parseApiError Hook", () => {
  /**
   * TESTE 01 - ERRO AXIOS ✅
   * 
   * Valida se extrai mensagem corretamente de erro Axios
   */
  it("should parse Axios error message correctly", () => {
    // Arrange
    const axiosError = createMockAxiosError(
      TEST_MESSAGES.INVALID_CREDENTIALS,
      401
    );

    // Mock isAxiosError
    mockIsAxiosError.mockReturnValue(true);

    // Act
    const result = parseApiError(axiosError);

    // Assert
    expect(result).toBe(TEST_MESSAGES.INVALID_CREDENTIALS);
  });

  /**
   * TESTE 02 - ERRO SEM MENSAGEM ⚠️
   * 
   * Valida mensagem padrão quando Axios error não tem mensagem
   */
  it("should return default message when Axios error has no message", () => {
    // Arrange
    const axiosError = {
      response: {
        status: 500,
        data: {}, // Sem mensagem
      },
    };

    mockIsAxiosError.mockReturnValue(true);

    // Act
    const result = parseApiError(axiosError);

    // Assert
    expect(result).toBe("Erro de conexão com o servidor.");
  });

  /**
   * TESTE 03 - ERRO GENÉRICO ❌
   * 
   * Valida se extrai mensagem de erro genérico Error
   */
  it("should parse generic Error instance", () => {
    // Arrange
    const error = new Error("Network timeout");

    mockIsAxiosError.mockReturnValue(false);

    // Act
    const result = parseApiError(error);

    // Assert
    expect(result).toBe("Network timeout");
  });

  /**
   * TESTE 04 - ERRO DESCONHECIDO
   * 
   * Valida se retorna mensagem padrão para erro desconhecido
   */
  it("should return default message for unknown error", () => {
    // Arrange
    const unknownError = "some random string";

    mockIsAxiosError.mockReturnValue(false);

    // Act
    const result = parseApiError(unknownError);

    // Assert
    expect(result).toBe("Ocorreu um erro inesperado.");
  });

  /**
   * TESTE 05 - ERRO NULL
   * 
   * Valida se trata erro null
   */
  it("should handle null error", () => {
    // Arrange
    const nullError = null;

    mockIsAxiosError.mockReturnValue(false);

    // Act
    const result = parseApiError(nullError);

    // Assert
    expect(result).toBe("Ocorreu um erro inesperado.");
  });

  /**
   * TESTE 06 - ERRO COM DETALHES
   * 
   * Valida se extrai mensagem de erro com detalhes
   */
  it("should parse error with validation details", () => {
    // Arrange
    const detailedError = createMockAxiosError(
      "Validation error",
      422,
      {
        details: {
          email: ["Email is invalid"],
          password: ["Password is too short"],
        },
      }
    );

    mockIsAxiosError.mockReturnValue(true);

    // Act
    const result = parseApiError(detailedError);

    // Assert
    expect(result).toBe("Validation error");
  });
});
