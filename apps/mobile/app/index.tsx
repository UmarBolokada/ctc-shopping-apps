import React, { useMemo, useState } from "react";
// @ts-ignore React Native's generated declarations aren't resolved by the current moduleResolution.
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  SafeAreaView,
  Alert,
  useWindowDimensions,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import MarketingBanner from "./components/MarketingBanner";
import ProductDetailView, {
  BottleGraphic,
  ProductItem,
} from "./components/ProductDetailView";
import {
  PRODUCTS,
  QUICK_ACTIONS,
  CATEGORY_TILES,
  FILTER_PILLS,
  money,
} from "./components/catalog";

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isWatch = width < 300;
  const isTablet = width >= 600 && width < 1024;
  const isDesktop = width >= 1024;

  const numProductCols = isWatch ? 1 : isDesktop ? 4 : isTablet ? 3 : 2;
  const numCatCols = isWatch ? 2 : isTablet || isDesktop ? 4 : 3;
  const contentMaxWidth = isDesktop ? 1120 : isTablet ? 860 : undefined;
  const horizontalPad = isWatch ? 10 : isTablet || isDesktop ? 24 : 18;
  const cardWidthPercent =
    numProductCols === 1
      ? "100%"
      : numProductCols === 2
        ? "48%"
        : numProductCols === 3
          ? "31.8%"
          : "23.5%";

  const effectiveWidth = contentMaxWidth
    ? Math.min(width, contentMaxWidth)
    : width;
  const slideWidth = Math.max(220, effectiveWidth - horizontalPad * 2);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<Record<string, number>>({ p1: 1 });
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({
    p2: true,
  });
  const [tab, setTab] = useState<
    "Home" | "Categories" | "Cart" | "Wishlist" | "Account"
  >("Home");
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(
    null,
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const matchesTab = tab !== "Wishlist" || !!wishlist[p.id];
      const matchesCat = category === "All" || p.category === category;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.notes.toLowerCase().includes(q);
      return matchesTab && matchesCat && matchesQuery;
    });
  }, [category, query, tab, wishlist]);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartSubtotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = PRODUCTS.find((p) => p.id === id);
    return sum + (item ? item.price * qty : 0);
  }, 0);

  const toggleWishlist = (id: string) =>
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  const addToCart = (id: string, qty = 1) =>
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + qty }));

  const openCategory = (target: string) => {
    if (target === "OPEN_CATEGORIES") {
      setTab("Categories");
      return;
    }
    setCategory(target);
    setTab("Home");
  };

  if (selectedProduct) {
    return (
      <ProductDetailView
        product={selectedProduct}
        isWishlisted={!!wishlist[selectedProduct.id]}
        cartCount={cartCount}
        horizontalPad={horizontalPad}
        isWatch={isWatch}
        contentMaxWidth={contentMaxWidth}
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={() => toggleWishlist(selectedProduct.id)}
        onOpenCart={() => {
          setSelectedProduct(null);
          setTab("Cart");
        }}
        onAddToCart={(qty) => addToCart(selectedProduct.id, qty)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          contentMaxWidth
            ? { maxWidth: contentMaxWidth, alignSelf: "center", width: "100%" }
            : null,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.header, { paddingHorizontal: horizontalPad }]}>
          <View>
            <Text style={styles.brandEyebrow}>CUTE THINGS COLLECTION</Text>
            <Text style={styles.brandTitle}>CTC Beauty</Text>
          </View>
          <Pressable style={styles.headerCart} onPress={() => setTab("Cart")}>
            <Feather name="shopping-bag" size={20} color="#28211E" />
            {cartCount > 0 ? (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        {tab === "Home" || tab === "Wishlist" ? (
          <>
            {tab === "Home" ? (
              <>
                <View
                  style={[
                    styles.searchWrap,
                    { marginHorizontal: horizontalPad },
                  ]}
                >
                  <Feather name="search" size={17} color="#887B74" />
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search perfumes, notes or collections"
                    placeholderTextColor="#A69A94"
                    style={styles.searchInput}
                  />
                  {query ? (
                    <Pressable onPress={() => setQuery("")}>
                      <Feather name="x" size={16} color="#887B74" />
                    </Pressable>
                  ) : null}
                </View>

                <MarketingBanner
                  slideWidth={slideWidth}
                  horizontalPad={horizontalPad}
                  isWatch={isWatch}
                  paused={tab !== "Home" || !!selectedProduct}
                  onSelectCategory={openCategory}
                />

                <View
                  style={[
                    styles.quickActions,
                    { marginHorizontal: horizontalPad },
                  ]}
                >
                  {QUICK_ACTIONS.map((action) => (
                    <Pressable
                      key={action.id}
                      style={styles.quickAction}
                      onPress={() => openCategory(action.targetCat)}
                    >
                      <View style={styles.quickIcon}>
                        <Feather name={action.icon} size={18} color="#654B3C" />
                      </View>
                      <Text style={styles.quickLabel}>{action.label}</Text>
                    </Pressable>
                  ))}
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={[
                    styles.pills,
                    { paddingHorizontal: horizontalPad },
                  ]}
                >
                  {FILTER_PILLS.map((pill) => (
                    <Pressable
                      key={pill}
                      style={[
                        styles.pill,
                        category === pill && styles.pillActive,
                      ]}
                      onPress={() => setCategory(pill)}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          category === pill && styles.pillTextActive,
                        ]}
                      >
                        {pill}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </>
            ) : null}

            <View
              style={[
                styles.sectionHeader,
                { marginHorizontal: horizontalPad },
              ]}
            >
              <Text style={styles.sectionTitle}>
                {tab === "Wishlist"
                  ? "Wishlist"
                  : category === "All"
                    ? "Featured Scents"
                    : category}
              </Text>
              <Text style={styles.sectionCount}>
                {filteredProducts.length} items
              </Text>
            </View>

            <View
              style={[styles.productGrid, { paddingHorizontal: horizontalPad }]}
            >
              {filteredProducts.map((product) => (
                <View
                  key={product.id}
                  style={[
                    styles.productCard,
                    { width: cardWidthPercent as any },
                  ]}
                >
                  <Pressable
                    style={[
                      styles.productImage,
                      { backgroundColor: product.accentBg },
                    ]}
                    onPress={() => setSelectedProduct(product)}
                  >
                    {product.discount ? (
                      <View style={styles.discountBadge}>
                        <Text style={styles.discountText}>
                          {product.discount}
                        </Text>
                      </View>
                    ) : null}
                    <Pressable
                      style={styles.wishlistButton}
                      onPress={() => toggleWishlist(product.id)}
                    >
                      <Feather
                        name="heart"
                        size={16}
                        color={wishlist[product.id] ? "#C95A48" : "#7D726D"}
                      />
                    </Pressable>
                    <BottleGraphic
                      bottleColor={product.bottleColor}
                      capColor={product.capColor}
                      label={product.name}
                      scale={isWatch ? 0.72 : 0.85}
                    />
                  </Pressable>
                  <View style={styles.productInfo}>
                    <Pressable onPress={() => setSelectedProduct(product)}>
                      <Text numberOfLines={1} style={styles.productName}>
                        {product.name}
                      </Text>
                      <Text numberOfLines={1} style={styles.productSubtitle}>
                        {product.subtitle}
                      </Text>
                    </Pressable>
                    <View style={styles.ratingRow}>
                      <Feather name="star" size={12} color="#C79A38" />
                      <Text style={styles.ratingText}>{product.rating}</Text>
                      <Text style={styles.reviewText}>({product.reviews})</Text>
                    </View>
                    <View style={styles.priceRow}>
                      <Text style={styles.price}>{money(product.price)}</Text>
                      {product.oldPrice ? (
                        <Text style={styles.oldPrice}>
                          {money(product.oldPrice)}
                        </Text>
                      ) : null}
                      <Pressable
                        style={styles.addButton}
                        onPress={() => addToCart(product.id)}
                      >
                        <Feather name="plus" size={16} color="#FFF" />
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
              {filteredProducts.length === 0 ? (
                <View style={styles.emptyState}>
                  <Feather name="search" size={28} color="#A99B94" />
                  <Text style={styles.emptyText}>
                    {tab === "Wishlist"
                      ? "Your wishlist is empty"
                      : "No scents found"}
                  </Text>
                </View>
              ) : null}
            </View>
          </>
        ) : tab === "Categories" ? (
          <View style={{ paddingHorizontal: horizontalPad }}>
            <Text style={styles.screenTitle}>Shop by category</Text>
            <View style={styles.categoryGrid}>
              {CATEGORY_TILES.map((tile) => (
                <Pressable
                  key={tile.name}
                  style={[
                    styles.categoryTile,
                    {
                      backgroundColor: tile.bg,
                      width: `${100 / numCatCols - 2}%`,
                    },
                  ]}
                  onPress={() => openCategory(tile.name)}
                >
                  <BottleGraphic
                    bottleColor={tile.bottle}
                    capColor={tile.cap}
                    scale={0.55}
                  />
                  <Text numberOfLines={1} style={styles.categoryName}>
                    {tile.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : tab === "Cart" ? (
          <View style={{ paddingHorizontal: horizontalPad }}>
            <Text style={styles.screenTitle}>Your bag</Text>
            {Object.entries(cart)
              .filter(([, quantity]) => quantity > 0)
              .map(([productId, quantity]) => {
                const product = PRODUCTS.find((item) => item.id === productId);
                if (!product) return null;
                return (
                  <View key={productId} style={styles.cartRow}>
                    <View
                      style={[
                        styles.cartThumb,
                        { backgroundColor: product.accentBg },
                      ]}
                    >
                      <BottleGraphic
                        bottleColor={product.bottleColor}
                        capColor={product.capColor}
                        scale={0.42}
                      />
                    </View>
                    <View style={styles.cartDetails}>
                      <Text style={styles.productName}>{product.name}</Text>
                      <Text style={styles.price}>
                        {money(product.price * quantity)}
                      </Text>
                    </View>
                    <View style={styles.quantityControls}>
                      <Pressable
                        onPress={() =>
                          setCart((c) => ({
                            ...c,
                            [productId]: Math.max(0, (c[productId] ?? 0) - 1),
                          }))
                        }
                        style={styles.quantityButton}
                      >
                        <Feather name="minus" size={14} color="#28211E" />
                      </Pressable>
                      <Text style={styles.quantityText}>{quantity}</Text>
                      <Pressable
                        onPress={() => addToCart(productId)}
                        style={styles.quantityButton}
                      >
                        <Feather name="plus" size={14} color="#28211E" />
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            {cartCount === 0 ? (
              <Text style={styles.emptyText}>Your bag is empty</Text>
            ) : (
              <View style={styles.cartSummaryBox}>
                <View style={styles.cartSummaryRow}>
                  <Text style={styles.cartSummaryLabel}>Subtotal</Text>
                  <Text style={styles.cartSummaryTotal}>
                    {money(cartSubtotal)}
                  </Text>
                </View>
                <Pressable
                  style={styles.checkoutBtn}
                  onPress={() =>
                    Alert.alert(
                      "Order Ready",
                      `Total: ${money(cartSubtotal)}. Ready to connect checkout next!`,
                    )
                  }
                >
                  <Text style={styles.accountButtonText}>
                    Checkout ({money(cartSubtotal)})
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        ) : (
          <View
            style={[styles.accountCard, { marginHorizontal: horizontalPad }]}
          >
            <View style={styles.accountAvatar}>
              <Feather name="user" size={28} color="#6D5547" />
            </View>
            <Text style={styles.accountName}>Welcome to CTC</Text>
            <Text style={styles.accountHint}>
              Sign in to save your favourites and track orders.
            </Text>
            <Pressable
              style={styles.accountButton}
              onPress={() =>
                Alert.alert("CTC Beauty", "Account sign-in is coming soon.")
              }
            >
              <Text style={styles.accountButtonText}>Sign in</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <View style={[styles.bottomNav, { paddingHorizontal: isWatch ? 4 : 12 }]}>
        {(["Home", "Categories", "Cart", "Wishlist", "Account"] as const).map(
          (item) => {
            const icons = {
              Home: "home",
              Categories: "grid",
              Cart: "shopping-bag",
              Wishlist: "heart",
              Account: "user",
            } as const;
            const isActive = tab === item;
            return (
              <Pressable
                key={item}
                style={styles.navItem}
                onPress={() => setTab(item)}
              >
                <Feather
                  name={icons[item]}
                  size={isWatch ? 17 : 20}
                  color={isActive ? "#B55C3C" : "#887D76"}
                />
                {!isWatch ? (
                  <Text
                    style={[styles.navLabel, isActive && styles.navLabelActive]}
                  >
                    {item}
                  </Text>
                ) : null}
                {item === "Cart" && cartCount > 0 ? (
                  <View style={styles.navBadge}>
                    <Text style={styles.navBadgeText}>{cartCount}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          },
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFDFC" },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 94 },
  header: {
    height: 70,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandEyebrow: {
    fontSize: 8,
    letterSpacing: 1.5,
    color: "#A48673",
    fontWeight: "700",
  },
  brandTitle: {
    fontSize: 22,
    color: "#28211E",
    fontWeight: "800",
    marginTop: 2,
  },
  headerCart: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F5EEE8",
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadge: {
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
  cartBadgeText: { color: "#FFF", fontSize: 9, fontWeight: "800" },
  searchWrap: {
    height: 44,
    borderRadius: 12,
    backgroundColor: "#F5F1EE",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: "#28211E" },
  quickActions: {
    height: 94,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  quickAction: { width: 58, alignItems: "center" },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F3ECE7",
    alignItems: "center",
    justifyContent: "center",
  },
  quickLabel: {
    marginTop: 5,
    fontSize: 9,
    lineHeight: 11,
    textAlign: "center",
    color: "#514740",
    fontWeight: "700",
  },
  pills: { paddingVertical: 6, gap: 8 },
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
  sectionHeader: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: { fontSize: 18, color: "#28211E", fontWeight: "800" },
  sectionCount: { fontSize: 11, color: "#958980" },
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  productCard: {
    borderRadius: 14,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#EFE7E2",
    overflow: "hidden",
  },
  productImage: {
    height: 150,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  discountBadge: {
    position: "absolute",
    left: 8,
    top: 8,
    zIndex: 2,
    backgroundColor: "#C95A48",
    borderRadius: 10,
    paddingHorizontal: 7,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  discountText: { color: "#FFF", fontSize: 9, fontWeight: "900" },
  wishlistButton: {
    position: "absolute",
    right: 8,
    top: 8,
    zIndex: 3,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  productInfo: { padding: 10 },
  productName: { fontSize: 13, color: "#302821", fontWeight: "800" },
  productSubtitle: { fontSize: 9, color: "#91857E", marginTop: 3 },
  ratingRow: { height: 24, flexDirection: "row", alignItems: "center", gap: 3 },
  ratingText: { fontSize: 10, color: "#5E554F", fontWeight: "700" },
  reviewText: { fontSize: 9, color: "#A79D96" },
  priceRow: { flexDirection: "row", alignItems: "center" },
  price: { fontSize: 12, color: "#2C2420", fontWeight: "900" },
  oldPrice: {
    fontSize: 9,
    color: "#AAA098",
    textDecorationLine: "line-through",
    marginLeft: 5,
  },
  addButton: {
    marginLeft: "auto",
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#28211E",
    alignItems: "center",
    justifyContent: "center",
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#28211E",
    marginBottom: 14,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  categoryTile: {
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
    height: 124,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: "800",
    color: "#28211E",
    marginTop: 8,
  },
  cartRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#EFE7E2",
    borderRadius: 14,
    padding: 10,
    marginBottom: 10,
    gap: 10,
  },
  cartThumb: {
    width: 56,
    height: 64,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cartDetails: { flex: 1 },
  quantityControls: { flexDirection: "row", alignItems: "center", gap: 10 },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#F5EEE8",
    alignItems: "center",
    justifyContent: "center",
  },
  quantityText: { fontSize: 13, fontWeight: "800", color: "#28211E" },
  cartSummaryBox: {
    backgroundColor: "#F5EEE8",
    borderRadius: 14,
    padding: 14,
    marginTop: 6,
  },
  cartSummaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cartSummaryLabel: { fontSize: 14, fontWeight: "700", color: "#514740" },
  cartSummaryTotal: { fontSize: 18, fontWeight: "900", color: "#28211E" },
  checkoutBtn: {
    backgroundColor: "#28211E",
    borderRadius: 12,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 40,
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    color: "#887B74",
    fontWeight: "600",
    textAlign: "center",
    marginTop: 12,
  },
  accountCard: {
    backgroundColor: "#F5EEE8",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    marginTop: 10,
  },
  accountAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
  },
  accountName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#28211E",
    marginTop: 12,
  },
  accountHint: {
    fontSize: 12,
    color: "#766A63",
    textAlign: "center",
    marginTop: 6,
  },
  accountButton: {
    marginTop: 16,
    backgroundColor: "#28211E",
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 11,
  },
  accountButtonText: { color: "#FFF", fontSize: 13, fontWeight: "800" },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 68,
    backgroundColor: "#FFFDFC",
    borderTopWidth: 1,
    borderTopColor: "#EFE7E2",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  navItem: { alignItems: "center", justifyContent: "center", flex: 1 },
  navLabel: { fontSize: 10, color: "#887D76", fontWeight: "700", marginTop: 3 },
  navLabelActive: { color: "#B55C3C" },
  navBadge: {
    position: "absolute",
    top: -4,
    right: 16,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: "#B55C3C",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  navBadgeText: { color: "#FFF", fontSize: 9, fontWeight: "800" },
});
