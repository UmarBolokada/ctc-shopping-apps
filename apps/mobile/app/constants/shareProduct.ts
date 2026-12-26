import { Alert, Platform, Share } from "react-native";

export type ShareableProduct = {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  notes: string;
  imageUrl?: string;
};

const STORE_WEB_URL = "https://cutethings.sl";
const APP_SCHEME = "ctcmobile://product";

export function buildDeviceAwareProductLink(productId: string): string {
  const encodedId = encodeURIComponent(productId);
  if (Platform.OS === "web" && typeof window !== "undefined") {
    return `${window.location.origin}/?product=${encodedId}`;
  }
  return `${STORE_WEB_URL}/?product=${encodedId}&source=${Platform.OS}&app=${encodeURIComponent(`${APP_SCHEME}/${encodedId}`)}`;
}

export async function shareProductItem(product: ShareableProduct): Promise<void> {
  const link = buildDeviceAwareProductLink(product.id);
  const formattedPrice = `Le ${Math.round(product.price).toLocaleString("en-US")}`;
  const message = `${product.name} — ${formattedPrice}\n${product.subtitle}\nNotes: ${product.notes}\n\nShop on CTC Beauty: ${link}`;

  if (Platform.OS === "web" && typeof navigator !== "undefined") {
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({
          title: `${product.name} • CTC Beauty`,
          text: `${product.name} (${formattedPrice}) — ${product.subtitle}`,
          url: link,
        });
        return;
      }
    } catch {
      // Fall through to clipboard fallback when inside an embedded preview iframe
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
        Alert.alert("Product Link Copied", `Ready to paste & share on WhatsApp, Instagram, or SMS:\n\n${link}`);
        return;
      }
    } catch {
      // Fall through to prompt/alert fallback
    }

    if (typeof window !== "undefined") {
      window.prompt("Copy this product link to share:", message);
    }
    return;
  }

  try {
    await Share.share(
      {
        title: `${product.name} • CTC Beauty`,
        message,
        url: product.imageUrl || link,
      },
      { dialogTitle: `Share ${product.name}` },
    );
  } catch {
    Alert.alert("Share Link", message);
  }
}
