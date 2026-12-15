import type { ImageSourcePropType } from "react-native";
import type { ProductImageKey } from "../types";

const productImages: Record<ProductImageKey, ImageSourcePropType> = {
  "iphone-14-pro": require("../assets/images/products/iphone-14-pro.jpg"),
  "macbook-pro-m2": require("../assets/images/products/macbook-pro-m2.jpg"),
  "monitor-lg-ultrawide": require("../assets/images/products/monitor-lg-ultrawide.jpg"),
  "sony-wh-1000xm5": require("../assets/images/products/sony-wh-1000xm5.jpg"),
};

export function resolveProductImage(imageKey: ProductImageKey): ImageSourcePropType {
  return productImages[imageKey];
}
