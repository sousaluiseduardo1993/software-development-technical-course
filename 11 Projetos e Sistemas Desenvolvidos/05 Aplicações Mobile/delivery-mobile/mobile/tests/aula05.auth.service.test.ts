/**
 * AULA 05 - Testes para Auth Service
 * 
 * Cenários:
 * 1. ✅ Login bem-sucedido (credenciais válidas)
 * 2. ❌ Falha de login (credenciais inválidas)
 * 3. ⚠️ Erro de validação (email inválido)
 * 
 * AAA Pattern aplicado em todos os testes
 */

import { authService } from "../src/services/auth.service";
import { api } from "../src/services/api";
import { mockAuthSuccess } from "./aula05.api.mock";
import { 
  createMockFormData, 
  createMockAxiosError,
  TEST_DATA,
  TEST_MESSAGES 
} from "./aula05.test-utils";

const mockApi = api as jest.Mocked<typeof api>;

jest.mock("axios");

describe("AuthService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("login()", () => {
    /**
     * TESTE 01 - SUCESSO ✅
     * 
     * Cenário: Usuário faz login com credenciais válidas
     * 
     * AAA:
     * - Arrange: Mock da API retornando sucesso
     * - Act: Chamar authService.login() com dados válidos
     * - Assert: Verificar se retorna token e user
     */
    it("should successfully login with valid credentials", async () => {
      // Arrange
      const loginData = createMockFormData({
        email: TEST_DATA.VALID_EMAIL,
        password: TEST_DATA.VALID_PASSWORD,
      });

      mockApi.post.mockResolvedValueOnce({
        data: mockAuthSuccess,
      });

      // Act
      const result = await authService.login(loginData);

      // Assert
      expect(mockApi.post).toHaveBeenCalledWith("/auth/login", loginData);
      expect(result).toEqual(mockAuthSuccess);
      expect(result.token).toBe("test-jwt-token-12345");
      expect(result.user.email).toBe(TEST_DATA.VALID_EMAIL);
    });

    /**
     * TESTE 02 - ERRO ❌
     * 
     * Cenário: API retorna erro 401 (credenciais inválidas)
     * 
     * AAA:
     * - Arrange: Mock da API retornando erro 401
     * - Act: Chamar authService.login() com credenciais inválidas
     * - Assert: Verificar se erro foi lançado corretamente
     */
    it("should throw error when credentials are invalid", async () => {
      // Arrange
      const loginData = createMockFormData({
        password: "Demo!Local0006.X",
      });

      const error = createMockAxiosError(
        TEST_MESSAGES.INVALID_CREDENTIALS,
        401
      );

      mockApi.post.mockRejectedValueOnce(error);

      // Act & Assert
      await expect(authService.login(loginData)).rejects.toBeDefined();
      expect(mockApi.post).toHaveBeenCalledWith("/auth/login", loginData);
    });

    /**
     * TESTE 03 - VALIDAÇÃO ⚠️
     * 
     * Cenário: Tentativa com email vazio
     * 
     * AAA:
     * - Arrange: Mock dados com email inválido
     * - Act: Chamar authService.login()
     * - Assert: Verificar se erro foi lançado
     */
    it("should handle network errors gracefully", async () => {
      // Arrange
      const loginData = createMockFormData();
      const networkError = createMockAxiosError(
        "Network Error",
        0
      );

      mockApi.post.mockRejectedValueOnce(networkError);

      // Act & Assert
      await expect(authService.login(loginData)).rejects.toBeDefined();
    });
  });

  describe("register()", () => {
    it("should successfully register a new user", async () => {
      // Arrange
      const registerData = {
        name: TEST_DATA.VALID_NAME,
        email: TEST_DATA.VALID_EMAIL,
        password: TEST_DATA.VALID_PASSWORD,
      };

      mockApi.post.mockResolvedValueOnce({
        data: mockAuthSuccess,
      });

      // Act
      const result = await authService.register(registerData);

      // Assert
      expect(mockApi.post).toHaveBeenCalledWith("/auth/register", registerData);
      expect(result.token).toBeDefined();
      expect(result.user).toBeDefined();
    });

    it("should handle registration errors", async () => {
      // Arrange
      const registerData = {
        name: TEST_DATA.VALID_NAME,
        email: TEST_DATA.VALID_EMAIL,
        password: TEST_DATA.VALID_PASSWORD,
      };

      const error = createMockAxiosError("Email already registered", 409);
      mockApi.post.mockRejectedValueOnce(error);

      // Act & Assert
      await expect(authService.register(registerData)).rejects.toBeDefined();
    });
  });

  describe("me()", () => {
    it("should fetch current user data", async () => {
      // Arrange
      const userData = { user: createMockFormData() };
      mockApi.get.mockResolvedValueOnce({
        data: userData,
      });

      // Act
      const result = await authService.me();

      // Assert
      expect(mockApi.get).toHaveBeenCalledWith("/auth/me");
      expect(result).toBeDefined();
    });

    it("should handle me() errors", async () => {
      // Arrange
      const error = createMockAxiosError("Unauthorized", 401);
      mockApi.get.mockRejectedValueOnce(error);

      // Act & Assert
      await expect(authService.me()).rejects.toBeDefined();
    });
  });
});
