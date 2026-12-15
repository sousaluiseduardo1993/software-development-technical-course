module.exports = {
  preset: "jest-expo",
  testEnvironment: "jsdom",
  roots: ["<rootDir>/tests"],
  testMatch: [
    "<rootDir>/tests/**/*.test.(ts|tsx|js)",
  ],
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  setupFilesAfterEnv: [
    "@testing-library/jest-native/extend-expect",
    "<rootDir>/jest.setup.tsx",
  ],
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/**/*.d.ts",
    "!src/**/index.ts",
    "!src/**/*.mock.ts",
  ],
  testPathIgnorePatterns: ["/node_modules/", "/.expo/", "/dist/"],
  coveragePathIgnorePatterns: ["/node_modules/"],
  clearMocks: true,
  restoreMocks: true,
};
