import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { LoginScreen } from "../src/features/auth/screens/LoginScreen";
import { useAuthStore } from "../src/store/auth.store";
import { TEST_DATA } from "./aula05.test-utils";

jest.mock("../src/store/auth.store", () => ({
  useAuthStore: jest.fn(),
}));

const mockUseAuthStore = useAuthStore as unknown as jest.Mock;

describe("LoginScreen", () => {
  const mockSignIn = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseAuthStore.mockReturnValue({
      signIn: mockSignIn,
      isLoading: false,
      user: null,
      token: null,
      isHydrated: true,
      initialize: jest.fn(),
      register: jest.fn(),
      signOut: jest.fn(),
      fetchMe: jest.fn(),
    });
  });

  it("should successfully login with valid credentials", async () => {
    mockSignIn.mockResolvedValueOnce(undefined);

    const { getByPlaceholderText, getAllByText } = render(<LoginScreen />);

    fireEvent.changeText(getByPlaceholderText("usuario-05@example.com"), TEST_DATA.VALID_EMAIL);
    fireEvent.changeText(getByPlaceholderText("******"), TEST_DATA.VALID_PASSWORD);
    const submitButton = getAllByText("Entrar");
    fireEvent.press(submitButton[submitButton.length - 1]);

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith({
        email: TEST_DATA.VALID_EMAIL,
        password: TEST_DATA.VALID_PASSWORD,
      });
    });
  });

  it("should handle authentication failure gracefully", async () => {
    mockSignIn.mockRejectedValueOnce(new Error("Invalid credentials"));
    const nativeBaseMock = jest.requireMock("native-base").__mocked;

    const { getByPlaceholderText, getAllByText } = render(<LoginScreen />);

    fireEvent.changeText(getByPlaceholderText("usuario-05@example.com"), TEST_DATA.VALID_EMAIL);
    fireEvent.changeText(getByPlaceholderText("******"), TEST_DATA.VALID_PASSWORD);
    const submitButton = getAllByText("Entrar");
    fireEvent.press(submitButton[submitButton.length - 1]);

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalled();
      expect(nativeBaseMock.toastShow).toHaveBeenCalled();
    });
  });

  it("should display validation error for invalid email", async () => {
    const { getByPlaceholderText, getAllByText } = render(<LoginScreen />);

    fireEvent.changeText(getByPlaceholderText("usuario-05@example.com"), TEST_DATA.INVALID_EMAIL);
    fireEvent.changeText(getByPlaceholderText("******"), TEST_DATA.VALID_PASSWORD);
    const submitButton = getAllByText("Entrar");
    fireEvent.press(submitButton[submitButton.length - 1]);

    await waitFor(() => {
      expect(mockSignIn).not.toHaveBeenCalled();
    });
  });

  it("should not submit form with empty fields", async () => {
    const { getAllByText } = render(<LoginScreen />);

    const submitButton = getAllByText("Entrar");
    fireEvent.press(submitButton[submitButton.length - 1]);

    await waitFor(() => {
      expect(mockSignIn).not.toHaveBeenCalled();
    });
  });

  it("should block submit for short password", async () => {
    const { getByPlaceholderText, getAllByText } = render(<LoginScreen />);

    fireEvent.changeText(getByPlaceholderText("usuario-05@example.com"), TEST_DATA.VALID_EMAIL);
    fireEvent.changeText(getByPlaceholderText("******"), TEST_DATA.SHORT_PASSWORD);
    const submitButton = getAllByText("Entrar");
    fireEvent.press(submitButton[submitButton.length - 1]);

    await waitFor(() => {
      expect(mockSignIn).not.toHaveBeenCalled();
    });
  });

  it("should navigate to register screen when clicking register button", () => {
    const navigationMock = jest.requireMock("@react-navigation/native").__mocked;
    const { getByText } = render(<LoginScreen />);

    fireEvent.press(getByText("Criar nova conta"));

    expect(navigationMock.navigate).toHaveBeenCalledWith("Register", { redirectTo: undefined });
  });

  it("should display loading state while processing login", () => {
    mockUseAuthStore.mockReturnValue({
      signIn: mockSignIn,
      isLoading: true,
      user: null,
      token: null,
      isHydrated: true,
      initialize: jest.fn(),
      register: jest.fn(),
      signOut: jest.fn(),
      fetchMe: jest.fn(),
    });

    const { getByTestId, getAllByText } = render(<LoginScreen />);

    expect(getByTestId("spinner")).toBeTruthy();
    expect(getAllByText("Entrar")).toHaveLength(1);
  });
});
