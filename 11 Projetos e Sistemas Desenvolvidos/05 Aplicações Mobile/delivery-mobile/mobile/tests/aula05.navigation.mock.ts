import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

// Mock React Navigation
export const createMockNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  reset: jest.fn(),
  getParent: jest.fn(() => ({
    reset: jest.fn(),
  })),
  setOptions: jest.fn(),
  push: jest.fn(),
  pop: jest.fn(),
  popToTop: jest.fn(),
});

// Mock React Navigation Route
export const createMockRoute = (params: any = {}) => ({
  key: "test-key",
  name: "TestScreen",
  params,
});

// Mock useNavigation hook
export const mockUseNavigation = () => createMockNavigation();

// Mock useRoute hook
export const mockUseRoute = (params: any = {}) => createMockRoute(params);

// Mock react-navigation hooks
export const navigationMocks = {
  useNavigation: jest.fn(() => createMockNavigation()),
  useRoute: jest.fn(() => createMockRoute()),
  useIsFocused: jest.fn(() => true),
};

// Toast mock
export const mockToast = {
  show: jest.fn(),
  close: jest.fn(),
  closeAll: jest.fn(),
};

export const mockUseToast = () => mockToast;
