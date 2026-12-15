import { Box, useToken } from "native-base";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { StyleSheet } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type SpacingValue = number | "xs" | "sm" | "md" | "lg" | "xl";

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  keyboardAvoiding?: boolean;
  px?: SpacingValue;
  py?: SpacingValue;
  bg?: string;
  safeTop?: boolean;
  safeBottom?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

function toNumberSpace(value: number | string | undefined, fallback: number) {
  if (typeof value === "number" && !Number.isNaN(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  return fallback;
}

export function Screen({
  children,
  scroll = true,
  keyboardAvoiding = false,
  px = "md",
  py = "md",
  bg = "background.default",
  safeTop = true,
  safeBottom = true,
  contentContainerStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const [horizontalSpace = 16, verticalSpace = 16] = useToken("space", [
    String(px),
    String(py),
  ]);
  const horizontalPadding = toNumberSpace(horizontalSpace, 16);
  const verticalPadding = toNumberSpace(verticalSpace, 16);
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
        style={styles.keyboardAvoiding}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {body}
      </KeyboardAvoidingView>
    </Box>
  );
}

const styles = StyleSheet.create({
  keyboardAvoiding: {
    flex: 1,
  },
});
