import "@testing-library/jest-native/extend-expect";

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockParentReset = jest.fn();
const mockSetOptions = jest.fn();
const mockToastShow = jest.fn();
const mockToastClose = jest.fn();
const mockToastCloseAll = jest.fn();

jest.mock("@react-navigation/native", () => ({
  useNavigation: jest.fn(() => ({
    navigate: mockNavigate,
    goBack: mockGoBack,
    canGoBack: jest.fn(() => false),
    getParent: jest.fn(() => ({
      reset: mockParentReset,
    })),
    setOptions: mockSetOptions,
  })),
  useRoute: jest.fn(() => ({
    params: {},
  })),
  useIsFocused: jest.fn(() => true),
  CommonActions: {
    reset: jest.fn(),
  },
  __mocked: {
    navigate: mockNavigate,
    goBack: mockGoBack,
    parentReset: mockParentReset,
    setOptions: mockSetOptions,
  },
}));

jest.mock("@react-native-async-storage/async-storage", () => ({
  setItem: jest.fn(async () => null),
  getItem: jest.fn(async () => null),
  removeItem: jest.fn(async () => null),
  multiSet: jest.fn(async () => null),
  multiGet: jest.fn(async () => []),
  getAllKeys: jest.fn(async () => []),
  clear: jest.fn(async () => null),
}));

jest.mock("expo-secure-store", () => ({
  setItemAsync: jest.fn(async () => null),
  getItemAsync: jest.fn(async () => null),
  deleteItemAsync: jest.fn(async () => null),
}));

jest.mock("native-base", () => {
  const React = require("react");
  const {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
  } = require("react-native");

  const Box = ({ children, ...props }: any) => <View {...props}>{children}</View>;
  const VStack = ({ children, ...props }: any) => <View {...props}>{children}</View>;
  const HStack = ({ children, ...props }: any) => <View {...props}>{children}</View>;

  const FormControl = ({ children, ...props }: any) => <View {...props}>{children}</View>;
  FormControl.Label = ({ children, ...props }: any) => <Text {...props}>{children}</Text>;
  FormControl.ErrorMessage = ({ children, ...props }: any) => (
    <Text {...props}>{children}</Text>
  );

  const Input = ({
    value,
    onChangeText,
    placeholder,
    secureTextEntry,
    autoCapitalize,
    keyboardType,
    testID,
  }: any) => (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      secureTextEntry={secureTextEntry}
      autoCapitalize={autoCapitalize}
      keyboardType={keyboardType}
      testID={testID}
    />
  );

  const Button = ({ children, onPress, isDisabled, ...props }: any) => {
    const textChild =
      typeof children === "string" || typeof children === "number" ? String(children) : null;

    return (
      <TouchableOpacity
        onPress={isDisabled ? undefined : onPress}
        disabled={Boolean(isDisabled)}
        accessibilityRole="button"
        accessibilityState={{ disabled: Boolean(isDisabled) }}
        {...props}
      >
        {textChild ? <Text onPress={isDisabled ? undefined : onPress}>{textChild}</Text> : children}
      </TouchableOpacity>
    );
  };

  const useToken = (_scale: string, keys: string[]) =>
    keys.map((key) => {
      if (key === "xs") return 4;
      if (key === "sm") return 8;
      if (key === "md") return 16;
      if (key === "lg") return 24;
      if (key === "xl") return 32;

      const parsed = Number(key);
      return Number.isNaN(parsed) ? 16 : parsed;
    });

  return {
    Box,
    VStack,
    HStack,
    View,
    Text,
    Button,
    Input,
    FormControl,
    Spinner: ({ testID = "spinner" }: any) => <ActivityIndicator testID={testID} />,
    Icon: ({ children }: any) => children ?? null,
    IconButton: ({ children, onPress, isDisabled, ...props }: any) => (
      <TouchableOpacity
        onPress={isDisabled ? undefined : onPress}
        disabled={Boolean(isDisabled)}
        accessibilityRole="button"
        {...props}
      >
        {children}
      </TouchableOpacity>
    ),
    NativeBaseProvider: ({ children }: any) => children,
    useToast: () => ({
      show: mockToastShow,
      close: mockToastClose,
      closeAll: mockToastCloseAll,
    }),
    useToken,
    __mocked: {
      toastShow: mockToastShow,
      toastClose: mockToastClose,
      toastCloseAll: mockToastCloseAll,
    },
  };
});

jest.mock("expo-status-bar", () => ({
  StatusBar: () => null,
}));

jest.mock("react-native-gesture-handler", () => ({
  GestureHandlerRootView: ({ children }: any) => children,
  gestureHandlerRootHOC: (component: any) => component,
}));

jest.mock("react-native-reanimated", () => ({
  __esModule: true,
  default: {
    addWhitelistedNativeProps: jest.fn(),
  },
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaProvider: ({ children }: any) => children,
  SafeAreaView: ({ children }: any) => children,
  useSafeAreaInsets: () => ({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  }),
}));

jest.mock("axios", () => ({
  create: jest.fn(() => ({
    get: jest.fn(),
    post: jest.fn(),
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
  })),
  isAxiosError: jest.fn((error: any) => error && error.response !== undefined),
}));

jest.setTimeout(10000);
