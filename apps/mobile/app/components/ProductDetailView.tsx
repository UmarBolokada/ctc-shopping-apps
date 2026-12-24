import React, { useState } from "react";
// @ts-ignore React Native's generated declarations aren't resolved by the current moduleResolution.
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { Feather } from "@expo/vector-icons";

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
  scale = 1,
}: {
  bottleColor: string;
  capColor: string;
  label?: string;
  scale?: number;
}) {
  return (
    <View style={{ alignItems: "center", transform: [{ scale }] }}>
      <View
        style={{
          width: 24,
          height: 18,
          borderTopLeftRadius: 5,
          borderTopRightRadius: 5,
          backgroundColor: capColor,
        }}
      />
      <View style={{ width: 14, height: 6, backgroundColor: "#D4AF37" }} />
      <View
        style={{
          width: 62,
          height: 82,
          borderRadius: 14,
          backgroundColor: bottleColor,
          borderWidth: 2,
          borderColor: "rgba(255,255,255,0.65)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            backgroundColor: "#FFFDFB",
            paddingHorizontal: 8,
            paddingVertical: 6,
            borderRadius: 4,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: 7,
              fontWeight: "900",
              letterSpacing: 1.4,
              color: "#1F1917",
            }}
          >
            CTC
          </Text>
          {label ? (
            <Text
              numberOfLines={1}
              style={{
                fontSize: 5,
                fontWeight: "700",
                color: "#7D726D",
                marginTop: 1,
                maxWidth: 40,
              }}
            >
              {label.toUpperCase()}
            </Text>
          ) : null}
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

  const sizeObj =
    BOTTLE_SIZES.find((sz) => sz.label === selectedSize) || BOTTLE_SIZES[1];
  const activePrice = product.price * sizeObj.multiplier;
  const activeOldPrice = product.oldPrice
    ? product.oldPrice * sizeObj.multiplier
    : undefined;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.header, { paddingHorizontal: horizontalPad }]}>
        <Pressable style={styles.circleBtn} onPress={onClose}>
          <Feather name="chevron-left" size={22} color="#28211E" />
        </Pressable>
        <Text style={styles.headerTitle}>Product Details</Text>
        <Pressable style={styles.circleBtn} onPress={onOpenCart}>
          <Feather name="shopping-bag" size={20} color="#28211E" />
          {cartCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{cartCount}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          { paddingBottom: 40 },
          contentMaxWidth
            ? { maxWidth: contentMaxWidth, alignSelf: "center", width: "100%" }
            : null,
        ]}
      >
        <View
          style={[
            styles.showcase,
            {
              backgroundColor: product.accentBg,
              marginHorizontal: horizontalPad,
            },
          ]}
        >
          <Pressable style={styles.heartBtn} onPress={onToggleWishlist}>
            <Feather
              name="heart"
              size={18}
              color={isWishlisted ? "#C95A48" : "#7D726D"}
            />
          </Pressable>
          <BottleGraphic
            bottleColor={product.bottleColor}
            capColor={product.capColor}
            label={product.name}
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
            {activeOldPrice ? (
              <Text style={styles.oldPrice}>{money(activeOldPrice)}</Text>
            ) : null}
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
                <Pressable
                  key={sz.label}
                  style={[styles.pill, active && styles.pillActive]}
                  onPress={() => setSelectedSize(sz.label)}
                >
                  <Text
                    style={[styles.pillText, active && styles.pillTextActive]}
                  >
                    {sz.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Quantity</Text>
          <View style={styles.qtyRow}>
            <Pressable
              onPress={() => setQty((q) => Math.max(1, q - 1))}
              style={styles.qtyBtn}
            >
              <Feather name="minus" size={14} color="#28211E" />
            </Pressable>
            <Text style={styles.qtyVal}>{qty}</Text>
            <Pressable
              onPress={() => setQty((q) => q + 1)}
              style={styles.qtyBtn}
            >
              <Feather name="plus" size={14} color="#28211E" />
            </Pressable>
          </View>

          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>

          <Pressable
            style={styles.addBtn}
            onPress={() => {
              onAddToCart(qty);
              onClose();
            }}
          >
            <Feather name="shopping-bag" size={17} color="#FFF" />
            <Text style={styles.addBtnText}>
              Add to Cart • {money(activePrice * qty)}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFDFC" },
  header: {
    height: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#28211E" },
  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F5EEE8",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    right: 2,
    top: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#B55C3C",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  badgeText: { color: "#FFF", fontSize: 9, fontWeight: "800" },
  showcase: {
    height: 240,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  heartBtn: {
    position: "absolute",
    right: 12,
    top: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  eyebrow: {
    fontSize: 9,
    letterSpacing: 1.4,
    color: "#A48673",
    fontWeight: "800",
  },
  title: { fontSize: 22, fontWeight: "800", color: "#28211E", marginTop: 4 },
  subtitle: { fontSize: 13, color: "#766A63", marginTop: 3 },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
  },
  ratingText: { fontSize: 13, color: "#5E554F", fontWeight: "700" },
  reviewText: { fontSize: 12, color: "#A79D96" },
  priceRow: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  price: { fontSize: 22, fontWeight: "900", color: "#B55C3C" },
  oldPrice: {
    fontSize: 14,
    color: "#AAA098",
    textDecorationLine: "line-through",
    marginLeft: 8,
  },
  discountPill: {
    backgroundColor: "#C95A48",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: 8,
  },
  discountText: { color: "#FFF", fontSize: 10, fontWeight: "900" },
  notesCard: {
    backgroundColor: "#F5EEE8",
    borderRadius: 12,
    padding: 12,
    marginTop: 14,
  },
  notesHeading: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
    color: "#887B74",
  },
  notesBody: {
    fontSize: 13,
    fontWeight: "700",
    color: "#28211E",
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: "#28211E",
    marginTop: 16,
    marginBottom: 8,
  },
  sizeRow: { flexDirection: "row", gap: 8 },
  pill: {
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#DED4CD",
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF",
  },
  pillActive: { backgroundColor: "#28211E", borderColor: "#28211E" },
  pillText: { fontSize: 12, color: "#766A63", fontWeight: "700" },
  pillTextActive: { color: "#FFF" },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F5EEE8",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyVal: { fontSize: 14, fontWeight: "800", color: "#28211E" },
  description: { fontSize: 13, lineHeight: 20, color: "#5E554F" },
  addBtn: {
    marginTop: 22,
    backgroundColor: "#28211E",
    borderRadius: 14,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addBtnText: { color: "#FFF", fontSize: 14, fontWeight: "800" },
});
