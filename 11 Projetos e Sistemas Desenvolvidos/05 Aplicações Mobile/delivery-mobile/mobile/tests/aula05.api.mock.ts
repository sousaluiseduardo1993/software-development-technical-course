// Mock Axios API
export const mockApi = {
  post: jest.fn(),
  get: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
  interceptors: {
    request: {
      use: jest.fn(),
    },
    response: {
      use: jest.fn(),
    },
  },
};

export const createMockAxios = () => ({
  create: jest.fn(() => mockApi),
  isAxiosError: (error: any): error is any => {
    return error && error.response !== undefined;
  },
});

// Mock successful auth response
export const mockAuthSuccess = {
  token: "test-jwt-token-12345",
  user: {
    id: 1,
    name: "Test User",
    email: "test@example.com",
  },
};

// Mock auth error response
export const mockAuthError = {
  response: {
    status: 401,
    data: {
      message: "Invalid credentials",
    },
  },
};

// Mock for login with email validation error
export const mockValidationError = {
  response: {
    status: 422,
    data: {
      message: "Invalid email format",
    },
  },
};
