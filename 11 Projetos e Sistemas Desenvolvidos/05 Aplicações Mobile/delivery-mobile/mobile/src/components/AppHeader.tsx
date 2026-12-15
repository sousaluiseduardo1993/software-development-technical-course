import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Box, HStack, Icon, IconButton, Text, VStack } from "native-base";
import type { ReactNode } from "react";

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightContent?: ReactNode;
};

export function AppHeader({
  title,
  subtitle,
  showBackButton,
  onBackPress,
  rightContent,
}: AppHeaderProps) {
  const navigation = useNavigation();
  const canGoBack = navigation.canGoBack();
  const shouldShowBackButton = showBackButton ?? canGoBack;

  function handleBack() {
    if (onBackPress) {
      onBackPress();
      return;
    }

    if (canGoBack) {
      navigation.goBack();
    }
  }

  return (
    <Box
      borderBottomWidth={1}
      borderColor="border.default"
      pb={3}
      mb={6}
      w="100%"
      maxW="100%"
    >
      <HStack alignItems="center" justifyContent="space-between" minH={12} space={3}>
        {shouldShowBackButton ? (
          <IconButton
            onPress={handleBack}
            variant="ghost"
            icon={<Icon as={Ionicons} name="arrow-back" size="md" color="text.primary" />}
            _pressed={{ bg: "primary.50" }}
            borderRadius="xl"
            accessibilityLabel="Voltar"
          />
        ) : null}

        <VStack flex={1}>
          <Text color="text.primary" fontSize="xl" fontWeight="bold" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text color="text.secondary" fontSize="sm" numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </VStack>

        {rightContent ? <Box maxW="45%">{rightContent}</Box> : null}
      </HStack>
    </Box>
  );
}
