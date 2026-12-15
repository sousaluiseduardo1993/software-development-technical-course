import { Box, Image } from "native-base";
import type { IBoxProps, IImageProps } from "native-base";
import type { ImageSourcePropType } from "react-native";

type CardImageBaseProps = {
  source: ImageSourcePropType;
  alt: string;
  radius?: IBoxProps["borderRadius"];
  containerProps?: Omit<IBoxProps, "children">;
  imageProps?: Omit<IImageProps, "source" | "alt" | "w" | "h" | "resizeMode">;
};

type CardImageWithAspectRatio = {
  aspectRatio: number;
  height?: IBoxProps["h"];
};

type CardImageWithHeight = {
  height: IBoxProps["h"];
  aspectRatio?: number;
};

type CardImageProps = CardImageBaseProps & (CardImageWithAspectRatio | CardImageWithHeight);

export function CardImage({
  source,
  alt,
  radius = "lg",
  aspectRatio,
  height,
  containerProps,
  imageProps,
}: CardImageProps) {
  const { style: containerStyle, ...restContainerProps } = containerProps ?? {};

  return (
    <Box
      w="100%"
      maxW="100%"
      h={height}
      overflow="hidden"
      borderRadius={radius}
      bg="background.default"
      style={[aspectRatio !== undefined ? { aspectRatio } : undefined, containerStyle]}
      {...restContainerProps}
    >
      <Image source={source} alt={alt} w="100%" h="100%" resizeMode="contain" {...imageProps} />
    </Box>
  );
}
