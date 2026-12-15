import { Box } from "native-base";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  keyboardAvoiding?: boolean;
  px?: number;
  py?: number;
  bg?: string;
  safeTop?: boolean;
  safeBottom?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  scroll = true,
  keyboardAvoiding = false,
  px = 4,
  py = 4,
  bg = "slate.50",
  safeTop = true,
  safeBottom = true,
  contentContainerStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const horizontalPadding = px * 4;
  const verticalPadding = py * 4;
  const topPadding = verticalPadding + (safeTop ? insets.top : 0);
  const bottomPadding = verticalPadding + (safeBottom ? insets.bottom : 0);

  const scrollContent = (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        {
          flexGrow: 1,
          width: "100%",
          maxWidth: "100%",
          paddingHorizontal: horizontalPadding,
          paddingTop: topPadding,
          paddingBottom: bottomPadding,
        },
        contentContainerStyle,
      ]}
    >
      {children}
    </ScrollView>
  );

  const staticContent = (
    <Box
      flex={1}
      w="100%"
      maxW="100%"
      style={{
        paddingHorizontal: horizontalPadding,
        paddingTop: topPadding,
        paddingBottom: bottomPadding,
      }}
    >
      {children}
    </Box>
  );

  const body = scroll ? scrollContent : staticContent;

  if (!keyboardAvoiding) {
    return (
      <Box flex={1} bg={bg} w="100%" maxW="100%">
        {body}
      </Box>
    );
  }

  return (
    <Box flex={1} bg={bg} w="100%" maxW="100%">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {body}
      </KeyboardAvoidingView>
    </Box>
  );
}
