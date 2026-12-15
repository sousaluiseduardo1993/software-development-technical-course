// Mock AsyncStorage
export const mockAsyncStorage = {
  setItem: jest.fn(async (key: string, value: string) => null),
  getItem: jest.fn(async (key: string) => null),
  removeItem: jest.fn(async (key: string) => null),
  clear: jest.fn(async () => null),
};

// Mock SecureStore
export const mockSecureStore = {
  setItemAsync: jest.fn(async (key: string, value: string) => null),
  getItemAsync: jest.fn(async (key: string) => null),
  deleteItemAsync: jest.fn(async (key: string) => null),
};

// Mock storage service
export const createMockStorageService = () => ({
  saveToken: jest.fn(async (token: string) => null),
  getToken: jest.fn(async () => "test-token"),
  removeToken: jest.fn(async () => null),
  saveCart: jest.fn(async (items: any) => null),
  getCart: jest.fn(async () => []),
  clearCart: jest.fn(async () => null),
  saveGuestOrder: jest.fn(async (order: any) => null),
  getGuestOrders: jest.fn(async () => []),
  clearGuestOrders: jest.fn(async () => null),
});

// Mock token storage scenarios
export const TOKEN_STORAGE_SCENARIOS = {
  withToken: async () => "test-jwt-token-12345",
  withoutToken: async () => null,
  withInvalidToken: async () => "invalid-token",
};
