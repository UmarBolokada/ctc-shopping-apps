import React, { useState } from "react";
// @ts-ignore React Native's generated declarations aren't resolved by the current moduleResolution.
import { View, Text, ScrollView, StyleSheet, SafeAreaView, Image, Modal, Pressable, Linking } from "react-native";
import { Feather } from "@expo/vector-icons";
import { PressScaleButton } from "../constants/MotionWidgets";
import { buildDeviceAwareProductLink, shareProductItem } from "../constants/shareProduct";

export type ProductItem = {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  price: number;
  oldPrice?: number;
  discount?: string;
  rating: string;
  reviews: string;
  notes: string;
  accentBg: string;
  bottleColor: string;
  capColor: string;
  imageUrl?: string;
  description: string;
};

const BOTTLE_SIZES = [
  { label: "30ml", multiplier: 0.7 },
  { label: "50ml", multiplier: 1 },
  { label: "100ml", multiplier: 1.45 },
];

const money = (n: number) => `Le ${Math.round(n).toLocaleString("en-US")}`;

export function BottleGraphic({
  bottleColor,
  capColor,
  label,
  imageUrl,
  scale = 1,
}: {
  bottleColor: string;
  capColor: string;
  label?: string;
  imageUrl?: string;
  scale?: number;
}) {
  if (imageUrl) {
    return (
      <Image
        source={{ uri: imageUrl }}
        style={{ width: 96 * scale, height: 112 * scale, borderRadius: 12, resizeMode: "cover" }}
      />
    );
  }
  return (
    <View style={{ alignItems: "center", transform: [{ scale }] }}>
      <View style={{ width: 24, height: 18, borderTopLeftRadius: 5, borderTopRightRadius: 5, backgroundColor: capColor }} />
      <View style={{ width: 14, height: 6, backgroundColor: "#D4AF37" }} />
      <View style={[styles.bottleBody, { backgroundColor: bottleColor }]}>
        <View style={styles.bottleLabel}>
          <Text style={styles.bottleBrand}>CTC</Text>
          {label ? <Text numberOfLines={1} style={styles.bottleSub}>{label.toUpperCase()}</Text> : null}
        </View>
      </View>
    </View>
  );
}

export default function ProductDetailView({
  product,
  isWishlisted,
  cartCount,
  horizontalPad,
  isWatch,
  contentMaxWidth,
  onClose,
  onToggleWishlist,
  onOpenCart,
  onAddToCart,
}: {
  product: ProductItem;
  isWishlisted: boolean;
  cartCount: number;
  horizontalPad: number;
  isWatch: boolean;
  contentMaxWidth?: number;
  onClose: () => void;
  onToggleWishlist: () => void;
  onOpenCart: () => void;
  onAddToCart: (qty: number) => void;
}) {
  const [selectedSize, setSelectedSize] = useState("50ml");
  const [qty, setQty] = useState(1);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const sizeObj = BOTTLE_SIZES.find((sz) => sz.label === selectedSize) || BOTTLE_SIZES[1];
  const activePrice = product.price * sizeObj.multiplier;
  const activeOldPrice = product.oldPrice ? product.oldPrice * sizeObj.multiplier : undefined;
  const shareLink = buildDeviceAwareProductLink(product.id);
  const shareMessage = `${product.name} — ${money(activePrice)}\n${product.subtitle}\nNotes: ${product.notes}\n\nShop on CTC Beauty: ${shareLink}`;

  const handleCopyLink = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareMessage);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleWhatsAppShare = () => {
    const waUrl = `https://wa.me{encodeURIComponent(shareMessage)}`;
    void Linking.openURL(waUrl);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.header, { paddingHorizontal: horizontalPad }]}>
        <PressScaleButton style={styles.circleBtn} onPress={onClose}>
          <Feather name="chevron-left" size={22} color="#28211E" />
        </PressScaleButton>
        <Text style={styles.headerTitle}>Product Details</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <PressScaleButton
            style={styles.circleBtn}
            onPress={() => {
              setCopied(false);
              setShareOpen(true);
            }}
          >
            <Feather name="share-2" size={18} color="#28211E" />
          </PressScaleButton>
          <PressScaleButton style={styles.circleBtn} onPress={onOpenCart}>
            <Feather name="shopping-bag" size={20} color="#28211E" />
            {cartCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            ) : null}
          </PressScaleButton>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          { paddingBottom: 40 },
          contentMaxWidth ? { maxWidth: contentMaxWidth, alignSelf: "center", width: "100%" } : null,
        ]}
      >
        <View style={[styles.showcase, { backgroundColor: product.accentBg, marginHorizontal: horizontalPad }]}>
          <PressScaleButton containerStyle={styles.heartBtnPos} style={styles.heartBtn} onPress={onToggleWishlist}>
            <Feather name="heart" size={18} color={isWishlisted ? "#C95A48" : "#7D726D"} />
          </PressScaleButton>
          <BottleGraphic
            bottleColor={product.bottleColor}
            capColor={product.capColor}
            label={product.name}
            imageUrl={product.imageUrl}
            scale={isWatch ? 1.1 : 1.65}
          />
        </View>

        <View style={{ paddingHorizontal: horizontalPad, marginTop: 16 }}>
          <Text style={styles.eyebrow}>{product.category.toUpperCase()}</Text>
          <Text style={styles.title}>{product.name}</Text>
          <Text style={styles.subtitle}>{product.subtitle}</Text>

          <View style={styles.ratingRow}>
            <Feather name="star" size={14} color="#C79A38" />
            <Text style={styles.ratingText}>{product.rating}</Text>
            <Text style={styles.reviewText}>({product.reviews} reviews)</Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{money(activePrice)}</Text>
            {activeOldPrice ? <Text style={styles.oldPrice}>{money(activeOldPrice)}</Text> : null}
            {product.discount ? (
              <View style={styles.discountPill}>
                <Text style={styles.discountText}>{product.discount}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.notesCard}>
            <Text style={styles.notesHeading}>KEY SCENT NOTES</Text>
            <Text style={styles.notesBody}>{product.notes}</Text>
          </View>

          <Text style={styles.sectionLabel}>Select Bottle Size</Text>
          <View style={styles.sizeRow}>
            {BOTTLE_SIZES.map((sz) => {
              const active = selectedSize === sz.label;
              return (
                <PressScaleButton
                  key={sz.label}
                  style={[styles.pill, active && styles.pillActive]}
                  onPress={() => setSelectedSize(sz.label)}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>{sz.label}</Text>
                </PressScaleButton>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Quantity</Text>
          <View style={styles.qtyRow}>
            <PressScaleButton onPress={() => setQty((q) => Math.max(1, q - 1))} style={styles.qtyBtn}>
              <Feather name="minus" size={14} color="#28211E" />
            </PressScaleButton>
            <Text style={styles.qtyVal}>{qty}</Text>
            <PressScaleButton onPress={() => setQty((q) => q + 1)} style={styles.qtyBtn}>
              <Feather name="plus" size={14} color="#28211E" />
            </PressScaleButton>
          </View>

          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>

          <PressScaleButton
            style={styles.addBtn}
            onPress={() => {
              onAddToCart(qty);
              onClose();
            }}
          >
            <Feather name="shopping-bag" size={17} color="#FFF" />
            <Text style={styles.addBtnText}>Add to Cart • {money(activePrice * qty)}</Text>
          </PressScaleButton>
        </View>
      </ScrollView>

      <Modal visible={shareOpen} transparent animationType="fade" onRequestClose={() => setShareOpen(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShareOpen(false)}>
          <Pressable style={styles.shareSheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.shareTop}>
              <Text style={styles.shareHeading}>Share Fragrance</Text>
              <PressScaleButton onPress={() => setShareOpen(false)}>
                <Feather name="x" size={20} color="#514740" />
              </PressScaleButton>
            </View>

            <View style={styles.sharePreviewCard}>
              <View style={[styles.shareThumb, { backgroundColor: product.accentBg }]}>
                <BottleGraphic bottleColor={product.bottleColor} capColor={product.capColor} imageUrl={product.imageUrl} scale={0.52} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.shareProdTitle}>{product.name}</Text>
                <Text style={styles.shareProdSub}>{product.subtitle}</Text>
                <Text style={styles.shareProdPrice}>{money(activePrice)}</Text>
              </View>
            </View>

            <View style={styles.shareActionsRow}>
              <PressScaleButton containerStyle={{ flex: 1 }} style={styles.waBtn} onPress={handleWhatsAppShare}>
                <Feather name="message-circle" size={16} color="#FFF" />
                <Text style={styles.shareBtnText}>WhatsApp</Text>
                              </PressScaleButton>

              <PressScaleButton containerStyle={{ flex: 1 }} style={styles.copyBtn} onPress={handleCopyLink}>
                <Feather name={copied ? "check" : "copy"} size={16} color="#28211E" />
                <Text style={[styles.shareBtnText, { color: "#28211E" }]}>{copied ? "Copied!" : "Copy Link"}</Text>
              </PressScaleButton>

              <PressScaleButton
                style={styles.moreShareBtn}
                onPress={() =>
                  void shareProductItem({
                    id: product.id,
                    name: product.name,
                    subtitle: product.subtitle,
                    price: activePrice,
                    notes: product.notes,
                    imageUrl: product.imageUrl,
                  })
                }
              >
                <Feather name="share" size={16} color="#28211E" />
              </PressScaleButton>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFDFC" },
  bottleBody: { width: 62, height: 82, borderRadius: 14, borderWidth: 2, borderColor: "rgba(255,255,255,0.65)", alignItems: "center", justifyContent: "center" },
  bottleLabel: { backgroundColor: "#FFFDFB", paddingHorizontal: 8, paddingVertical: 6, borderRadius: 4, alignItems: "center" },
  bottleBrand: { fontSize: 7, fontWeight: "900", letterSpacing: 1.4, color: "#1F1917" },
  bottleSub: { fontSize: 5, fontWeight: "700", color: "#7D726D", marginTop: 1, maxWidth: 40 },
  header: { height: 68, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#28211E" },
  circleBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: "#F5EEE8", alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", right: 2, top: 2, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: "#B55C3C", alignItems: "center", justifyContent: "center", paddingHorizontal: 3 },
  badgeText: { color: "#FFF", fontSize: 9, fontWeight: "800" },
  showcase: { height: 240, borderRadius: 18, alignItems: "center", justifyContent: "center", position: "relative" },
  heartBtnPos: { position: "absolute", right: 12, top: 12, zIndex: 10 },
  heartBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.95)", alignItems: "center", justifyContent: "center" },
  eyebrow: { fontSize: 9, letterSpacing: 1.4, color: "#A48673", fontWeight: "800" },
  title: { fontSize: 22, fontWeight: "800", color: "#28211E", marginTop: 4 },
  subtitle: { fontSize: 13, color: "#766A63", marginTop: 3 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8 },
  ratingText: { fontSize: 13, color: "#5E554F", fontWeight: "700" },
  reviewText: { fontSize: 12, color: "#A79D96" },
  priceRow: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  price: { fontSize: 22, fontWeight: "900", color: "#B55C3C" },
  oldPrice: { fontSize: 14, color: "#AAA098", textDecorationLine: "line-through", marginLeft: 8 },
  discountPill: { backgroundColor: "#C95A48", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 8 },
  discountText: { color: "#FFF", fontSize: 10, fontWeight: "900" },
  notesCard: { backgroundColor: "#F5EEE8", borderRadius: 12, padding: 12, marginTop: 14 },
  notesHeading: { fontSize: 9, fontWeight: "800", letterSpacing: 1.2, color: "#887B74" },
  notesBody: { fontSize: 13, fontWeight: "700", color: "#28211E", marginTop: 4 },
  sectionLabel: { fontSize: 13, fontWeight: "800", color: "#28211E", marginTop: 16, marginBottom: 8 },
  sizeRow: { flexDirection: "row", gap: 8 },
  pill: { height: 34, borderRadius: 17, borderWidth: 1, borderColor: "#DED4CD", paddingHorizontal: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#FFF" },
  pillActive: { backgroundColor: "#28211E", borderColor: "#28211E" },
  pillText: { fontSize: 12, color: "#766A63", fontWeight: "700" },
  pillTextActive: { color: "#FFF" },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  qtyBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: "#F5EEE8", alignItems: "center", justifyContent: "center" },
  qtyVal: { fontSize: 14, fontWeight: "800", color: "#28211E" },
  description: { fontSize: 13, lineHeight: 20, color: "#5E554F" },
  addBtn: { marginTop: 22, backgroundColor: "#28211E", borderRadius: 14, height: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  addBtnText: { color: "#FFF", fontSize: 14, fontWeight: "800" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(31,25,23,0.45)", justifyContent: "flex-end", padding: 14 },
  shareSheet: { backgroundColor: "#FFFDFC", borderRadius: 20, padding: 18, maxWidth: 460, width: "100%", alignSelf: "center" },
  shareTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  shareHeading: { fontSize: 17, fontWeight: "800", color: "#28211E" },
  sharePreviewCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#F5EEE8", borderRadius: 14, padding: 10, marginBottom: 14 },
  shareThumb: { width: 64, height: 74, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  shareProdTitle: { fontSize: 15, fontWeight: "800", color: "#28211E" },
  shareProdSub: { fontSize: 11, color: "#766A63", marginTop: 2 },
  shareProdPrice: { fontSize: 14, fontWeight: "900", color: "#B55C3C", marginTop: 4 },
  shareActionsRow: { flexDirection: "row", gap: 8 },
  waBtn: { height: 44, borderRadius: 12, backgroundColor: "#25D366", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  copyBtn: { height: 44, borderRadius: 12, backgroundColor: "#F5EEE8", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  moreShareBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: "#F5EEE8", alignItems: "center", justifyContent: "center" },
  shareBtnText: { color: "#FFF", fontSize: 13, fontWeight: "800" },
});
