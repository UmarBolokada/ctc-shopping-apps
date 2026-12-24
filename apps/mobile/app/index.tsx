import React, { useMemo, useState } from "react";
// @ts-ignore React Native's generated declarations aren't resolved by the current moduleResolution.
import { View, Text, ScrollView, TextInput, Pressable, StyleSheet, SafeAreaView } from "react-native";
import { Feather } from "@expo/vector-icons";
import PromoCarousel from "./components/PromoCarousel";
type IconName =
  | "sun"
  | "feather"
  | "gift"
  | "moon"
  | "heart"
  | "package"
  | "shopping-bag"
  | "minus"
  | "plus"
  | "user"
  | "arrow-up-right"
  | "wind"
  | "droplet"
  | "search"
  | "home"
  | "grid";
const ICON_GLYPHS: Record<IconName, string> = {
  sun: "☼",
  feather: "❧",
  gift: "♧",
  moon: "☾",
  heart: "♡",
  package: "▣",
  "shopping-bag": "♧",
  minus: "−",
  plus: "+",
  user: "♙",
  "arrow-up-right": "↗",
  wind: "≋",
  droplet: "♦",
  search: "⌕",
  home: "⌂",
  grid: "▦",
};
function Icon({
  name,
  size,
  color,
}: {
  name: IconName;
  size: number;
  color: string;
}) {
  return (
    <Text style={{ fontSize: size, lineHeight: size + 4, color }}>
      {ICON_GLYPHS[name]}
    </Text>
  );
}
type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  tag?: string;
  color: string;
  icon: IconName;
  description: string;
};
const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Golden Hour",
    category: "Fragrance",
    price: 280,
    oldPrice: 320,
    tag: "BESTSELLER",
    color: "#F1D9C7",
    icon: "sun",
    description: "Warm, elegant notes for every day.",
  },
  {
    id: "p2",
    name: "Velvet Bloom",
    category: "Fragrance",
    price: 240,
    tag: "NEW",
    color: "#E8DCE9",
    icon: "feather",
    description: "A soft floral fragrance for special moments.",
  },
  {
    id: "p3",
    name: "Everyday Glow Set",
    category: "Gift Sets",
    price: 190,
    color: "#DCE5D7",
    icon: "gift",
    description: "A thoughtful gift for someone special.",
  },
  {
    id: "p4",
    name: "Midnight Luxe",
    category: "Fragrance",
    price: 350,
    oldPrice: 390,
    color: "#D9D6E7",
    icon: "moon",
    description: "A bold scent with a refined finish.",
  },
  {
    id: "p5",
    name: "Soft Touch",
    category: "Beauty",
    price: 150,
    color: "#F0D6D7",
    icon: "heart",
    description: "Your everyday self-care essential.",
  },
  {
    id: "p6",
    name: "The Signature Set",
    category: "Gift Sets",
    price: 420,
    tag: "GIFT PICK",
    color: "#E8DCCB",
    icon: "package",
    description: "A premium gift set made to impress.",
  },
];
const CATEGORIES = ["All", "Fragrance", "Beauty", "Gift Sets"];
const money = (n: number) => `Le ${n.toLocaleString("en-US")}`;
export default function HomeScreen() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [tab, setTab] = useState("Home");
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartItems = PRODUCTS.filter((product) => (cart[product.id] || 0) > 0);
  const subtotal = cartItems.reduce(
    (sum, product) => sum + product.price * cart[product.id],
    0,
  );
  const visible = useMemo(
    () =>
      PRODUCTS.filter(
        (p) =>
          (category === "All" || p.category === category) &&
          (tab !== "Wishlist" || wishlist[p.id]) &&
          `${p.name} ${p.category} ${p.description}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [category, query, tab, wishlist],
  );
  const add = (id: string) =>
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  const changeQuantity = (id: string, amount: number) =>
    setCart((prev) => {
      const quantity = (prev[id] || 0) + amount;
      if (quantity <= 0) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: quantity };
    });
  const toggleWishlist = (id: string) =>
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <View style={s.brandRow}>
          <View style={s.brandMark}>
            <Text style={s.brandMarkText}>ctc</Text>
          </View>
          <View>
            <Text style={s.brand}>Cute Things</Text>
            <Text style={s.brandSub}>C O L L E C T I O N</Text>
          </View>
          <View style={{ flex: 1 }} />
          <Pressable style={s.iconBtn} onPress={() => setTab("Wishlist")}>
            <Feather name="heart" size={20} color="#34262A" />
          </Pressable>
          <Pressable style={s.iconBtn} onPress={() => setTab("Cart")}>
            <Feather name="shopping-bag" size={20} color="#34262A" />
            <View style={s.badge}>
              <Text style={s.badgeText}>{count}</Text>
            </View>
          </Pressable>
        </View>
        <View style={s.search}>
          <Feather name="search" size={17} color="#8A7776" />
          <TextInput
            placeholder="Search your next favourite..."
            placeholderTextColor="#A89996"
            value={query}
            onChangeText={setQuery}
            style={s.searchInput}
          />
        </View>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 105 }}
      >
        {tab === "Cart" ? (
          <View style={s.screen}>
            <View style={s.sectionHead}>
              <View>
                <Text style={s.kicker}>YOUR BAG</Text>
                <Text style={s.sectionTitle}>Shopping cart</Text>
              </View>
            </View>
            {cartItems.length === 0 ? (
              <View style={s.emptyState}>
                <Feather name="shopping-bag" size={28} color="#A17D72" />
                <Text style={s.emptyTitle}>Your cart is waiting.</Text>
                <Text style={s.emptyText}>
                  Find something lovely in the collection and add it here.
                </Text>
                <Pressable style={s.emptyButton} onPress={() => setTab("Shop")}>
                  <Text style={s.emptyButtonText}>Browse the collection</Text>
                </Pressable>
              </View>
            ) : (
              <>
                {cartItems.map((product) => (
                  <View key={product.id} style={s.cartItem}>
                    <View
                      style={[s.cartImage, { backgroundColor: product.color }]}
                    >
                      <Feather name={product.icon} size={25} color="#8C6256" />
                    </View>
                    <View style={s.cartDetails}>
                      <Text style={s.productCategory}>
                        {product.category.toUpperCase()}
                      </Text>
                      <Text style={s.productName}>{product.name}</Text>
                      <Text style={s.price}>{money(product.price)}</Text>
                      <View style={s.quantityControl}>
                        <Pressable
                          style={s.quantityButton}
                          onPress={() => changeQuantity(product.id, -1)}
                          accessibilityRole="button"
                          accessibilityLabel={`Remove one ${product.name}`}
                        >
                          <Feather name="minus" size={14} color="#654642" />
                        </Pressable>
                        <Text style={s.quantity}>{cart[product.id]}</Text>
                        <Pressable
                          style={s.quantityButton}
                          onPress={() => changeQuantity(product.id, 1)}
                          accessibilityRole="button"
                          accessibilityLabel={`Add one ${product.name}`}
                        >
                          <Feather name="plus" size={14} color="#654642" />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                ))}
                <View style={s.cartSummary}>
                  <View style={s.totalRow}>
                    <Text style={s.totalLabel}>Subtotal</Text>
                    <Text style={s.totalValue}>{money(subtotal)}</Text>
                  </View>
                  <Text style={s.checkoutNote}>
                    Checkout is not connected yet. Please contact the store to
                    place your order.
                  </Text>
                </View>
              </>
            )}
          </View>
        ) : tab === "Account" ? (
          <View style={s.screen}>
            <View style={s.sectionHead}>
              <View>
                <Text style={s.kicker}>YOUR CTC</Text>
                <Text style={s.sectionTitle}>Account</Text>
              </View>
            </View>
            <View style={s.emptyState}>
              <Feather name="user" size={28} color="#A17D72" />
              <Text style={s.emptyTitle}>Your account, your way.</Text>
              <Text style={s.emptyText}>
                Account sign-in and order history are not available yet. You can
                still explore the collection and manage your cart.
              </Text>
              <Pressable style={s.emptyButton} onPress={() => setTab("Shop")}>
                <Text style={s.emptyButtonText}>Browse the collection</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View>
            {tab === "Home" && (
              <>
                <PromoCarousel
                  onBrowse={(categoryName) => {
                    setCategory(categoryName || "All");
                    setTab("Shop");
                  }}
                />
                <View style={s.sectionHead}>
                  <View>
                    <Text style={s.kicker}>CURATED FOR YOU</Text>
                    <Text style={s.sectionTitle}>Shop by category</Text>
                  </View>
                  <Feather name="arrow-up-right" size={22} color="#6B4B48" />
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 10, paddingHorizontal: 20 }}
                >
                  {[
                    { name: "Fragrance", icon: "wind" as const },
                    { name: "Beauty", icon: "droplet" as const },
                    { name: "Gift Sets", icon: "gift" as const },
                  ].map((c) => (
                    <Pressable
                      key={c.name}
                      style={s.categoryCard}
                      onPress={() => {
                        setCategory(c.name);
                        setTab("Shop");
                      }}
                    >
                      <View style={s.categoryIcon}>
                        <Feather name={c.icon} size={20} color="#7C514C" />
                      </View>
                      <Text style={s.categoryName}>{c.name}</Text>
                      <Feather
                        name="arrow-up-right"
                        size={13}
                        color="#A58B85"
                      />
                    </Pressable>
                  ))}
                </ScrollView>
              </>
            )}
            <View style={s.sectionHead}>
              <View>
                <Text style={s.kicker}>
                  {tab === "Wishlist" ? "SAVED FOR LATER" : "THE GOOD STUFF"}
                </Text>
                <Text style={s.sectionTitle}>
                  {tab === "Wishlist"
                    ? "Your wishlist"
                    : tab === "Shop"
                      ? "Shop the collection"
                      : "Customer favourites"}
                </Text>
              </View>
              {tab === "Home" && (
                <Pressable
                  onPress={() => {
                    setCategory("All");
                    setTab("Shop");
                  }}
                >
                  <Text style={s.viewAll}>View all </Text>
                </Pressable>
              )}
            </View>
            {(tab === "Home" || tab === "Shop" || tab === "Wishlist") && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  gap: 8,
                  paddingHorizontal: 20,
                  marginBottom: 14,
                }}
              >
                {CATEGORIES.map((c) => (
                  <Pressable
                    key={c}
                    style={[s.pill, category === c && s.pillActive]}
                    onPress={() => setCategory(c)}
                  >
                    <Text
                      style={[s.pillText, category === c && s.pillTextActive]}
                    >
                      {c}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            {visible.length > 0 ? (
              <View style={s.grid}>
                {visible.map((p) => (
                  <View key={p.id} style={s.product}>
                    <View
                      style={[s.productImage, { backgroundColor: p.color }]}
                    >
                      {p.tag && (
                        <View style={s.tag}>
                          <Text style={s.tagText}>{p.tag}</Text>
                        </View>
                      )}
                      <View style={s.productHalo} />
                      <View style={s.productBottle}>
                        <Feather name={p.icon} size={29} color="#8C6256" />
                        <Text style={s.productCtc}>CTC</Text>
                      </View>
                      <Pressable
                        style={s.heart}
                        onPress={() => toggleWishlist(p.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`${wishlist[p.id] ? "Remove from" : "Add to"} wishlist: ${p.name}`}
                      >
                        <Feather
                          name="heart"
                          size={16}
                          color={wishlist[p.id] ? "#A34E56" : "#6F4A48"}
                        />
                      </Pressable>
                    </View>
                    <Text style={s.productCategory}>
                      {p.category.toUpperCase()}
                    </Text>
                    <Text style={s.productName}>{p.name}</Text>
                    <Text style={s.productDesc} numberOfLines={1}>
                      {p.description}
                    </Text>
                    <View style={s.priceRow}>
                      <View>
                        <Text style={s.price}>{money(p.price)}</Text>
                        {p.oldPrice && (
                          <Text style={s.oldPrice}>{money(p.oldPrice)}</Text>
                        )}
                      </View>
                      <Pressable
                        style={s.add}
                        onPress={() => add(p.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`Add ${p.name} to cart`}
                      >
                        <Feather name="plus" size={19} color="#FFF" />
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={s.emptyProducts}>
                <Text style={s.emptyTitle}>
                  {tab === "Wishlist"
                    ? "Your wishlist is empty."
                    : "No products found."}
                </Text>
                <Text style={s.emptyText}>
                  {tab === "Wishlist"
                    ? "Tap the heart on a product to save it here."
                    : "Try another search or choose a different category."}
                </Text>
              </View>
            )}
            {tab === "Home" && (
              <>
                <View style={s.promise}>
                  <Feather name="heart" size={22} color="#9A675E" />
                  <View style={{ flex: 1 }}>
                    <Text style={s.promiseTitle}>
                      A lovely experience, every time.
                    </Text>
                    <Text style={s.promiseText}>
                      Personal picks, easy ordering, and friendly local service
                      in Freetown.
                    </Text>
                  </View>
                </View>
              </>
            )}
            <Text style={s.footer}>
              CUTE THINGS COLLECTION · MADE WITH CARE
            </Text>
          </View>
        )}
      </ScrollView>
      <View style={s.nav}>
        {[
          { name: "Home", icon: "home" as const },
          { name: "Shop", icon: "grid" as const },
          { name: "Wishlist", icon: "heart" as const },
          { name: "Cart", icon: "shopping-bag" as const },
          { name: "Account", icon: "user" as const },
        ].map((i) => (
          <Pressable
            key={i.name}
            style={s.navItem}
            onPress={() => setTab(i.name)}
          >
            <Feather
              name={i.icon}
              size={19}
              color={tab === i.name ? "#8B514B" : "#A99B98"}
            />
            <Text style={[s.navLabel, tab === i.name && s.navActive]}>
              {i.name}
              {i.name === "Cart" && count ? ` (${count})` : ""}
            </Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF8F4" },
  screen: { flex: 1, paddingHorizontal: 20, paddingTop: 8 },
  header: { paddingHorizontal: 20, paddingTop: 7, paddingBottom: 13 },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 15,
  },
  brandMark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#9A665C",
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-5deg" }],
  },
  brandMarkText: {
    fontSize: 19,
    fontWeight: "800",
    color: "#FFF",
    fontStyle: "italic",
  },
  brand: {
    fontSize: 19,
    fontWeight: "700",
    letterSpacing: -0.7,
    color: "#392A2B",
  },
  brandSub: { fontSize: 8, color: "#9C7D77", marginTop: 3 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: "#F6EAE4",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    right: -2,
    top: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#392A2B",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: "#FFF", fontSize: 9, fontWeight: "700" },
  search: {
    height: 44,
    borderRadius: 14,
    backgroundColor: "#F6ECE7",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    gap: 9,
  },
  searchInput: { flex: 1, color: "#392A2B", fontSize: 12 },
  hero: {
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 26,
    minHeight: 265,
    borderRadius: 23,
    backgroundColor: "#EAD8CC",
    overflow: "hidden",
    padding: 18,
    justifyContent: "center",
  },
  heroCopy: { zIndex: 2, width: "69%" },
  eyebrow: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.3,
    color: "#8B5B50",
    marginBottom: 10,
  },
  heroTitle: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "600",
    letterSpacing: -1,
    color: "#3D2B2A",
  },
  heroDesc: {
    fontSize: 10,
    lineHeight: 16,
    color: "#765B54",
    marginTop: 9,
    maxWidth: 175,
  },
  heroButton: {
    marginTop: 15,
    backgroundColor: "#593D3A",
    borderRadius: 9,
    paddingVertical: 11,
    paddingHorizontal: 10,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  heroButtonText: {
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.5,
    color: "#FFF",
  },
  heroArt: {
    position: "absolute",
    right: -4,
    top: 12,
    width: 140,
    height: 210,
    alignItems: "center",
    justifyContent: "center",
  },
  halo: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 70,
    backgroundColor: "#F3E7DE",
    top: 30,
  },
  cap: {
    width: 28,
    height: 17,
    backgroundColor: "#A77E64",
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    marginBottom: -1,
    zIndex: 2,
  },
  bottle: {
    width: 66,
    height: 110,
    backgroundColor: "#C9A58D",
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#E4C9B5",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#68463C",
    shadowOpacity: 0.18,
    shadowRadius: 9,
    shadowOffset: { width: 4, height: 7 },
  },
  bottleCtc: {
    backgroundColor: "#F7E9D8",
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 10,
    letterSpacing: 2,
    color: "#755248",
    fontWeight: "700",
  },
  bottleNo: { fontSize: 7, letterSpacing: 1, color: "#755248", marginTop: 5 },
  sparkle: { position: "absolute", right: 8, top: 15 },
  heroFoot: {
    position: "absolute",
    bottom: 12,
    left: 18,
    right: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  heroFootText: {
    fontSize: 7,
    letterSpacing: 0.8,
    color: "#9A766A",
    fontWeight: "700",
  },
  line: { height: 1, flex: 1, backgroundColor: "#D0B4A4" },
  sectionHead: {
    marginHorizontal: 20,
    marginBottom: 13,
    marginTop: 2,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  kicker: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#A17D72",
    marginBottom: 5,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "600",
    letterSpacing: -0.6,
    color: "#3B2A2A",
  },
  categoryCard: {
    width: 133,
    height: 73,
    borderRadius: 15,
    backgroundColor: "#F7ECE6",
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  categoryIcon: {
    width: 33,
    height: 33,
    borderRadius: 11,
    backgroundColor: "#EBD8CE",
    alignItems: "center",
    justifyContent: "center",
  },
  categoryName: { fontSize: 10, fontWeight: "600", color: "#513A37", flex: 1 },
  viewAll: {
    fontSize: 11,
    color: "#8D5E56",
    fontWeight: "600",
    paddingBottom: 4,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F4E8E2",
  },
  pillActive: { backgroundColor: "#644642" },
  pillText: { fontSize: 10, color: "#8C716B", fontWeight: "600" },
  pillTextActive: { color: "#FFF" },
  grid: {
    paddingHorizontal: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 17,
  },
  product: { width: "48.2%" },
  productImage: {
    height: 170,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  tag: {
    position: "absolute",
    top: 9,
    left: 9,
    zIndex: 3,
    backgroundColor: "#FFF9F5",
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 5,
  },
  tagText: {
    fontSize: 7,
    fontWeight: "800",
    letterSpacing: 0.5,
    color: "#81584D",
  },
  productHalo: {
    position: "absolute",
    width: 112,
    height: 112,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,.3)",
  },
  productBottle: {
    width: 65,
    height: 88,
    borderRadius: 13,
    backgroundColor: "rgba(255,248,240,.72)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,.8)",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  productCtc: {
    fontSize: 8,
    letterSpacing: 2,
    fontWeight: "800",
    color: "#80594E",
  },
  heart: {
    position: "absolute",
    right: 8,
    top: 8,
    width: 30,
    height: 30,
    borderRadius: 16,
    backgroundColor: "rgba(255,249,245,.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  productCategory: {
    fontSize: 8,
    letterSpacing: 1,
    color: "#A3847B",
    fontWeight: "700",
    marginTop: 9,
  },
  productName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#3D2C2B",
    marginTop: 4,
  },
  productDesc: { fontSize: 9, color: "#A08A84", marginTop: 4 },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 9,
  },
  price: { fontSize: 11, fontWeight: "700", color: "#553C38" },
  oldPrice: {
    fontSize: 9,
    color: "#AD9993",
    textDecorationLine: "line-through",
    marginTop: 2,
  },
  add: {
    width: 33,
    height: 33,
    borderRadius: 12,
    backgroundColor: "#654642",
    alignItems: "center",
    justifyContent: "center",
  },
  promise: {
    marginHorizontal: 20,
    marginTop: 27,
    marginBottom: 22,
    backgroundColor: "#F4E7E0",
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  promiseTitle: { fontSize: 12, fontWeight: "700", color: "#503633" },
  promiseText: { fontSize: 10, lineHeight: 15, color: "#947870", marginTop: 5 },
  footer: {
    textAlign: "center",
    fontSize: 8,
    letterSpacing: 1,
    color: "#B49B92",
    marginBottom: 10,
  },
  emptyState: {
    alignItems: "center",
    backgroundColor: "#F7ECE6",
    borderRadius: 16,
    padding: 24,
    marginTop: 8,
  },
  emptyProducts: {
    alignItems: "center",
    paddingHorizontal: 28,
    paddingVertical: 36,
  },
  emptyTitle: {
    color: "#503633",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 12,
    textAlign: "center",
  },
  emptyText: {
    color: "#947870",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
    textAlign: "center",
  },
  emptyButton: {
    backgroundColor: "#654642",
    borderRadius: 9,
    marginTop: 16,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  emptyButtonText: { color: "#FFF", fontSize: 11, fontWeight: "700" },
  cartItem: {
    backgroundColor: "#FFFCFA",
    borderRadius: 14,
    flexDirection: "row",
    gap: 13,
    marginBottom: 12,
    padding: 12,
  },
  cartImage: {
    width: 82,
    height: 92,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  cartDetails: { flex: 1, justifyContent: "center" },
  quantityControl: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginTop: 9,
  },
  quantityButton: {
    alignItems: "center",
    backgroundColor: "#F4E8E2",
    borderRadius: 8,
    height: 28,
    justifyContent: "center",
    width: 28,
  },
  quantity: { color: "#503633", fontSize: 12, fontWeight: "700" },
  cartSummary: {
    backgroundColor: "#F7ECE6",
    borderRadius: 14,
    marginTop: 8,
    padding: 16,
  },
  totalRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalLabel: { color: "#503633", fontSize: 13, fontWeight: "600" },
  totalValue: { color: "#503633", fontSize: 15, fontWeight: "700" },
  checkoutNote: {
    color: "#947870",
    fontSize: 10,
    lineHeight: 15,
    marginTop: 12,
  },
  nav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 73,
    backgroundColor: "#FFFCFA",
    borderTopWidth: 1,
    borderTopColor: "#F0E3DD",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingBottom: 5,
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minWidth: 48,
  },
  navLabel: { fontSize: 9, color: "#A99B98" },
  navActive: { color: "#8B514B", fontWeight: "700" },
});
