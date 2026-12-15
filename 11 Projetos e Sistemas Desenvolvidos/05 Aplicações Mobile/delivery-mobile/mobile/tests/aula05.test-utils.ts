import React from "react";
import { render } from "@testing-library/react-native";
import type { ReactElement } from "react";

/**
 * Custom render function that wraps components with necessary providers
 * for testing in the Aula 05 context
 */
export function renderWithProviders(
  ui: ReactElement,
  options = {}
) {
  // Return render with default options
  // In a real app, you'd wrap with providers like ThemeProvider, NavigationContainer, etc.
  return render(ui, { ...options });
}

/**
 * Helper to create mock form data for testing
 */
export function createMockFormData(overrides = {}) {
  return {
    email: "test@example.com",
    password: "Demo!Local0007.X",
    ...overrides,
  };
}

/**
 * Helper to create mock user data
 */
export function createMockUser(overrides = {}) {
  return {
    id: 1,
    name: "Test User",
    email: "test@example.com",
    ...overrides,
  };
}

/**
 * Helper to create mock auth response
 */
export function createMockAuthResponse(overrides = {}) {
  return {
    token: "test-jwt-token-12345",
    user: createMockUser(overrides),
  };
}

/**
 * Helper to wait for async operations
 */
export async function waitForAsync() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Helper to create mock Axios error
 */
export function createMockAxiosError(
  message = "Error",
  status = 400,
  overrides = {}
) {
  return {
    response: {
      status,
      data: {
        message,
        ...overrides,
      },
    },
  };
}

/**
 * Test data constants
 */
export const TEST_DATA = {
  VALID_EMAIL: "test@example.com",
  INVALID_EMAIL: "invalid-email",
  EMPTY_EMAIL: "",
  VALID_PASSWORD: "Demo!Local0007.X",
  SHORT_PASSWORD: "123",
  EMPTY_PASSWORD: "",
  VALID_NAME: "Test User",
  EMPTY_NAME: "",
};

export const TEST_MESSAGES = {
  INVALID_EMAIL: "E-mail invalido.",
  SHORT_PASSWORD: "Senha deve ter no minimo 6 caracteres.",
  LOGIN_FAILED: "Falha no login",
  INVALID_CREDENTIALS: "Invalid credentials",
};
