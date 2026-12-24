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
} from "react-native";
import { Feather } from "@expo/vector-icons";

type Product = {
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

const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Golden Hour Elixir",
    subtitle: "Eau de Parfum • Warm Amber & Vanilla",
    category: "Oud & Woody",
    price: 280,
    oldPrice: 340,
    discount: "-18%",
    rating: "4.9",
    reviews: "1.4k",
    notes: "Amber • Madagascar Vanilla • Sandalwood",
    accentBg: "#F7EAE1",
    bottleColor: "#D89A5B",
    capColor: "#2C221E",
    description:
      "A radiant, long-lasting golden amber fragrance crafted for warm evenings and unforgettable entrances.",
  },
  {
    id: "p2",
    name: "Velvet Bloom",
    subtitle: "Eau de Parfum • Damask Rose & Peony",
    category: "Floral",
    price: 240,
    oldPrice: 295,
    discount: "-19%",
    rating: "4.8",
    reviews: "980",
    notes: "Damask Rose • Pink Peony • White Musk",
    accentBg: "#F5E6EB",
    bottleColor: "#E2A6B8",
    capColor: "#C59B5F",
    description:
      "Soft, romantic floral petals layered over clean white musk for effortless daytime elegance.",
  },
  {
    id: "p3",
    name: "Midnight Oud Reserve",
    subtitle: "Extrait de Parfum • Smoky Oud & Saffron",
    category: "Oud & Woody",
    price: 350,
    oldPrice: 430,
    discount: "-19%",
    rating: "4.9",
    reviews: "2.1k",
    notes: "Aged Oud • Saffron • Roasted Tonka",
    accentBg: "#EDE7E3",
    bottleColor: "#6B4A3E",
    capColor: "#D4AF37",
    description:
      "Deep, intoxicating Arabian oud balanced with spiced saffron and velvety tonka bean.",
  },
  {
    id: "p4",
    name: "Citrus Breeze Mist",
    subtitle: "Eau Fraîche • Bergamot & Neroli",
    category: "Fresh",
    price: 195,
    oldPrice: 240,
    discount: "-19%",
    rating: "4.7",
    reviews: "640",
    notes: "Calabrian Bergamot • Neroli • Sea Salt",
    accentBg: "#E6EFEA",
    bottleColor: "#9AC2B0",
    capColor: "#3A312D",
    description:
      "Crisp Mediterranean citrus and coastal breeze notes designed for Freetown sunshine.",
  },
  {
    id: "p5",
    name: "Signature Discovery Box",
    subtitle: "Luxury Gift Set • 4 x 15ml Miniatures",
    category: "Gift Sets",
    price: 420,
    oldPrice: 520,
    discount: "-19%",
    rating: "5.0",
    reviews: "830",
    notes: "4 Bestselling Scents • Keepsake Box",
    accentBg: "#F4E9DF",
    bottleColor: "#C98A63",
    capColor: "#1F1917",
    description:
      "Four signature Cute Things perfumes presented in an embossed ribbon gift box.",
  },
  {
    id: "p6",
    name: "Silk Body & Hair Oil",
    subtitle: "Shimmering Dry Oil • Jasmine & Honey",
    category: "Body Mist",
    price: 160,
    oldPrice: 200,
    discount: "-20%",
    rating: "4.8",
    reviews: "510",
    notes: "Night Jasmine • Wild Honey • Sweet Almond",
    accentBg: "#F7ECE4",
    bottleColor: "#E5B887",
    capColor: "#8C5A3C",
    description:
      "Lightweight nourishing dry oil that leaves skin luminous with a delicate jasmine trail.",
  },
];

const QUICK_ACTIONS = [
  {
    id: "flash",
    label: "Flash\nDeals",
    icon: "zap" as const,
    targetCat: "All",
  },
  {
    id: "samples",
    label: "Free\nSamples",
    icon: "gift" as const,
    targetCat: "Gift Sets",
  },
  {
    id: "coupons",
    label: "Bundle\nOffers",
    icon: "tag" as const,
    targetCat: "Gift Sets",
  },
  {
    id: "top",
    label: "Top\nScents",
    icon: "award" as const,
    targetCat: "Oud & Woody",
  },
  {
    id: "cats",
    label: "All\nNotes",
    icon: "grid" as const,
    targetCat: "OPEN_CATEGORIES",
  },
];

const CATEGORY_TILES = [
  { name: "Oud & Woody", bg: "#F3E5DC", bottle: "#7A5244", cap: "#D4AF37" },
  { name: "Floral", bg: "#F6E4EA", bottle: "#E2A6B8", cap: "#C59B5F" },
  { name: "Fresh", bg: "#E3EFE9", bottle: "#9AC2B0", cap: "#2C221E" },
  { name: "Gift Sets", bg: "#F5E8DC", bottle: "#D89A5B", cap: "#1F1917" },
  { name: "Body Mist", bg: "#F7ECE4", bottle: "#E5B887", cap: "#8C5A3C" },
  { name: "All", bg: "#EFE8E4", bottle: "#D95B26", cap: "#1F1917" },
];

const FILTER_PILLS = [
  "All",
  "Oud & Woody",
  "Floral",
  "Fresh",
  "Gift Sets",
  "Body Mist",
];
const BOTTLE_SIZES = [
  { label: "30ml", multiplier: 0.7 },
  { label: "50ml", multiplier: 1 },
  { label: "100ml", multiplier: 1.45 },
];

const money = (n: number) => `Le ${Math.round(n).toLocaleString("en-US")}`;

function PerfumeBottleArt({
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
      <View
        style={{
          width: 14,
          height: 6,
          backgroundColor: "#D4AF37",
        }}
      />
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
          shadowColor: "#1F1917",
          shadowOpacity: 0.16,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 5 },
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 6,
            top: 8,
            bottom: 8,
            width: 5,
            borderRadius: 3,
            backgroundColor: "rgba(255,255,255,0.38)",
          }}
        />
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

export default function HomeScreen() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<Record<string, number>>({ p1: 1 });
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({
    p2: true,
  });
  const [tab, setTab] = useState<
    "Home" | "Categories" | "Cart" | "Wishlist" | "Account"
  >("Home");

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState("50ml");
  const [detailQty, setDetailQty] = useState(1);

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
          `${p.name} ${p.subtitle} ${p.category} ${p.notes}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [category, query, tab, wishlist],
  );

  const add = (id: string, qty = 1) =>
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + qty }));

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

  const openProduct = (product: Product) => {
    setSelectedProduct(product);
    setSelectedSize("50ml");
    setDetailQty(1);
  };

  if (selectedProduct) {
    const sizeObj =
      BOTTLE_SIZES.find((sz) => sz.label === selectedSize) || BOTTLE_SIZES[1];
    const activePrice = selectedProduct.price * sizeObj.multiplier;
    const activeOldPrice = selectedProduct.oldPrice
      ? selectedProduct.oldPrice * sizeObj.multiplier
      : undefined;

    return (
      <View style={s.safe}>
        <View
          style={[s.detailHero, { backgroundColor: selectedProduct.accentBg }]}
        >
          <View style={s.heroGlowCircle} />
          <PerfumeBottleArt
            bottleColor={selectedProduct.bottleColor}
            capColor={selectedProduct.capColor}
            label={selectedProduct.name}
            scale={1.85}
          />
          <View style={s.detailTopBar}>
            <Pressable
              style={s.roundGlassBtn}
              onPress={() => setSelectedProduct(null)}
            >
              <Feather name="chevron-left" size={22} color="#1F1917" />
            </Pressable>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                style={s.roundGlassBtn}
                onPress={() => toggleWishlist(selectedProduct.id)}
              >
                <Feather
                  name="heart"
                  size={19}
                  color={wishlist[selectedProduct.id] ? "#D95B26" : "#1F1917"}
                />
              </Pressable>
              <Pressable
                style={s.roundGlassBtn}
                onPress={() =>
                  Alert.alert(
                    "Shared",
                    `${selectedProduct.name} is ready to share.`,
                  )
                }
              >
                <Feather name="share-2" size={18} color="#1F1917" />
              </Pressable>
            </View>
          </View>
        </View>

        <ScrollView
          style={s.detailBody}
          contentContainerStyle={{ paddingBottom: 110 }}
        >
          <View style={s.detailHeadingRow}>
            <View style={{ flex: 1 }}>
              <Text style={s.detailCategory}>{selectedProduct.category}</Text>
              <Text style={s.detailName}>{selectedProduct.name}</Text>
              <Text style={s.detailSubtitle}>{selectedProduct.subtitle}</Text>
            </View>
            {selectedProduct.discount ? (
              <View style={s.detailDiscount}>
                <Text style={s.detailDiscountText}>
                  {selectedProduct.discount}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={s.ratingRow}>
            <Feather name="star" size={15} color="#D89A5B" />
            <Text style={s.ratingText}>{selectedProduct.rating}</Text>
            <Text style={s.reviewText}>
              ({selectedProduct.reviews} reviews)
            </Text>
          </View>

          <Text style={s.detailDescription}>{selectedProduct.description}</Text>
          <Text style={s.notesLabel}>Top notes</Text>
          <View style={s.notesPill}>
            <Text style={s.notesText}>{selectedProduct.notes}</Text>
          </View>

          <Text style={s.notesLabel}>Size</Text>
          <View style={s.sizeRow}>
            {BOTTLE_SIZES.map((size) => (
              <Pressable
                key={size.label}
                style={[
                  s.sizePill,
                  selectedSize === size.label && s.sizePillActive,
                ]}
                onPress={() => setSelectedSize(size.label)}
              >
                <Text
                  style={[
                    s.sizeText,
                    selectedSize === size.label && s.sizeTextActive,
                  ]}
                >
                  {size.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        <View style={s.detailFooter}>
          <View>
            <Text style={s.price}>{money(activePrice)}</Text>
            {activeOldPrice ? (
              <Text style={s.oldPrice}>{money(activeOldPrice)}</Text>
            ) : null}
          </View>
          <View style={s.qtyRow}>
            <Pressable
              style={s.qtyBtn}
              onPress={() => setDetailQty((q) => Math.max(1, q - 1))}
            >
              <Feather name="minus" size={16} color="#1F1917" />
            </Pressable>
            <Text style={s.qtyText}>{detailQty}</Text>
            <Pressable
              style={s.qtyBtn}
              onPress={() => setDetailQty((q) => q + 1)}
            >
              <Feather name="plus" size={16} color="#1F1917" />
            </Pressable>
          </View>
          <Pressable
            style={s.addButton}
            onPress={() => {
              add(selectedProduct.id, detailQty);
              setSelectedProduct(null);
            }}
          >
            <Text style={s.addButtonText}>Add to cart</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const setActiveCategory = (nextCategory: string) => {
    setCategory(nextCategory);
    setTab("Home");
  };

  return (
    <View style={s.safe}>
      <View style={s.header}>
        <View>
          <Text style={s.brandEyebrow}>Cute Things</Text>
          <Text style={s.headerTitle}>{tab === "Home" ? "Discover" : tab}</Text>
        </View>
        <Pressable style={s.cartHeaderBtn} onPress={() => setTab("Cart")}>
          <Feather name="shopping-bag" size={21} color="#1F1917" />
          {count > 0 ? (
            <View style={s.cartBadge}>
              <Text style={s.cartBadgeText}>{count}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <View style={s.searchRow}>
        <Feather name="search" size={18} color="#9A8F89" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search perfumes, notes, collections"
          placeholderTextColor="#A99F9A"
          style={s.searchInput}
        />
        {query.length > 0 ? (
          <Pressable onPress={() => setQuery("")}>
            <Feather name="x" size={17} color="#7D726D" />
          </Pressable>
        ) : null}
      </View>

      {tab === "Categories" ? (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 100 }}
        >
          <Text style={s.sectionTitle}>Shop by category</Text>
          <View style={s.categoryGrid}>
            {CATEGORY_TILES.map((tile) => (
              <Pressable
                key={tile.name}
                style={[s.categoryTile, { backgroundColor: tile.bg }]}
                onPress={() => setActiveCategory(tile.name)}
              >
                <PerfumeBottleArt
                  bottleColor={tile.bottle}
                  capColor={tile.cap}
                  scale={0.72}
                />
                <Text style={s.categoryTileText}>{tile.name}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      ) : tab === "Cart" ? (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 120 }}
        >
          <Text style={s.sectionTitle}>Your cart</Text>
          {cartItems.length === 0 ? (
            <View style={s.emptyState}>
              <Feather name="shopping-bag" size={34} color="#C6BBB5" />
              <Text style={s.emptyText}>Your cart is empty</Text>
            </View>
          ) : (
            cartItems.map((product) => (
              <View key={product.id} style={s.cartItem}>
                <View
                  style={[s.cartArt, { backgroundColor: product.accentBg }]}
                >
                  <PerfumeBottleArt
                    bottleColor={product.bottleColor}
                    capColor={product.capColor}
                    scale={0.55}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.cartName}>{product.name}</Text>
                  <Text style={s.cartPrice}>{money(product.price)}</Text>
                </View>
                <View style={s.qtyRow}>
                  <Pressable
                    style={s.qtyBtnSmall}
                    onPress={() => changeQuantity(product.id, -1)}
                  >
                    <Feather name="minus" size={14} color="#1F1917" />
                  </Pressable>
                  <Text style={s.qtyTextSmall}>{cart[product.id]}</Text>
                  <Pressable
                    style={s.qtyBtnSmall}
                    onPress={() => changeQuantity(product.id, 1)}
                  >
                    <Feather name="plus" size={14} color="#1F1917" />
                  </Pressable>
                </View>
              </View>
            ))
          )}
          {cartItems.length > 0 ? (
            <View style={s.cartSummary}>
              <Text style={s.summaryLabel}>Subtotal</Text>
              <Text style={s.summaryPrice}>{money(subtotal)}</Text>
            </View>
          ) : null}
        </ScrollView>
      ) : tab === "Account" ? (
        <View style={s.accountPage}>
          <View style={s.avatar}>
            <Feather name="user" size={34} color="#FFF" />
          </View>
          <Text style={s.accountName}>Welcome to Cute Things</Text>
          <Text style={s.accountText}>
            Sign in to save your wish list and track orders.
          </Text>
          <Pressable
            style={s.accountButton}
            onPress={() =>
              Alert.alert("Sign in", "Account sign-in is coming soon.")
            }
          >
            <Text style={s.accountButtonText}>Sign in</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
          {tab === "Home" ? (
            <View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.quickRow}
              >
                {QUICK_ACTIONS.map((action) => (
                  <Pressable
                    key={action.id}
                    style={s.quickAction}
                    onPress={() =>
                      action.targetCat === "OPEN_CATEGORIES"
                        ? setTab("Categories")
                        : setActiveCategory(action.targetCat)
                    }
                  >
                    <View style={s.quickIcon}>
                      <Feather name={action.icon} size={18} color="#D95B26" />
                    </View>
                    <Text style={s.quickLabel}>{action.label}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.pillsRow}
              >
                {FILTER_PILLS.map((pill) => (
                  <Pressable
                    key={pill}
                    style={[
                      s.filterPill,
                      category === pill && s.filterPillActive,
                    ]}
                    onPress={() => setCategory(pill)}
                  >
                    <Text
                      style={[
                        s.filterPillText,
                        category === pill && s.filterPillTextActive,
                      ]}
                    >
                      {pill}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          <View style={s.productGrid}>
            {visible.map((product) => (
              <Pressable
                key={product.id}
                style={s.productCard}
                onPress={() => openProduct(product)}
              >
                <View
                  style={[s.productArt, { backgroundColor: product.accentBg }]}
                >
                  {product.discount ? (
                    <View style={s.discountBadge}>
                      <Text style={s.discountText}>{product.discount}</Text>
                    </View>
                  ) : null}
                  <Pressable
                    style={s.wishlistBtn}
                    onPress={() => toggleWishlist(product.id)}
                  >
                    <Feather
                      name="heart"
                      size={16}
                      color={wishlist[product.id] ? "#D95B26" : "#1F1917"}
                    />
                  </Pressable>
                  <PerfumeBottleArt
                    bottleColor={product.bottleColor}
                    capColor={product.capColor}
                    scale={0.82}
                  />
                </View>
                <View style={s.productInfo}>
                  <Text numberOfLines={1} style={s.productName}>
                    {product.name}
                  </Text>
                  <Text numberOfLines={1} style={s.productSubtitle}>
                    {product.subtitle}
                  </Text>
                  <View style={s.productFooter}>
                    <View>
                      <Text style={s.productPrice}>{money(product.price)}</Text>
                      {product.oldPrice ? (
                        <Text style={s.productOldPrice}>
                          {money(product.oldPrice)}
                        </Text>
                      ) : null}
                    </View>
                    <Pressable
                      style={s.cardAdd}
                      onPress={() => add(product.id)}
                    >
                      <Feather name="plus" size={17} color="#FFF" />
                    </Pressable>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
          {visible.length === 0 ? (
            <View style={s.emptyState}>
              <Feather name="search" size={32} color="#C6BBB5" />
              <Text style={s.emptyText}>No fragrances found</Text>
            </View>
          ) : null}
        </ScrollView>
      )}

      <View style={s.bottomNav}>
        {(["Home", "Categories", "Cart", "Wishlist", "Account"] as const).map(
          (item) => {
            const icons = {
              Home: "home",
              Categories: "grid",
              Cart: "shopping-bag",
              Wishlist: "heart",
              Account: "user",
            } as const;
            const active = tab === item;
            return (
              <Pressable
                key={item}
                style={s.navItem}
                onPress={() => setTab(item)}
              >
                <Feather
                  name={icons[item]}
                  size={20}
                  color={active ? "#D95B26" : "#9A8F89"}
                />
                {item === "Cart" && count > 0 ? (
                  <View style={s.navBadge}>
                    <Text style={s.navBadgeText}>{count}</Text>
                  </View>
                ) : null}
                <Text style={[s.navText, active && s.navTextActive]}>
                  {item}
                </Text>
              </Pressable>
            );
          },
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFDFC", paddingTop: 38 },
  header: {
    height: 68,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandEyebrow: {
    color: "#D95B26",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  headerTitle: {
    color: "#1F1917",
    fontSize: 26,
    fontWeight: "900",
    marginTop: 2,
  },
  cartHeaderBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F6F0EC",
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadge: {
    position: "absolute",
    right: -3,
    top: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#D95B26",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  cartBadgeText: { color: "#FFF", fontSize: 10, fontWeight: "900" },
  searchRow: {
    height: 46,
    marginHorizontal: 18,
    marginBottom: 10,
    borderRadius: 14,
    backgroundColor: "#F5F1EE",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 8,
  },
  searchInput: { flex: 1, color: "#1F1917", fontSize: 14 },
  quickRow: { gap: 12, paddingHorizontal: 18, paddingVertical: 8 },
  quickAction: { width: 68, alignItems: "center" },
  quickIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FBF1EB",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  quickLabel: {
    color: "#584E49",
    fontSize: 11,
    lineHeight: 14,
    textAlign: "center",
    fontWeight: "700",
  },
  pillsRow: { gap: 8, paddingHorizontal: 18, paddingVertical: 10 },
  filterPill: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: "#F5F1EE",
    justifyContent: "center",
  },
  filterPillActive: { backgroundColor: "#1F1917" },
  filterPillText: { color: "#736965", fontSize: 12, fontWeight: "700" },
  filterPillTextActive: { color: "#FFF" },
  sectionTitle: {
    color: "#1F1917",
    fontSize: 20,
    fontWeight: "900",
    marginVertical: 12,
  },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  categoryTile: {
    width: "48%",
    height: 150,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryTileText: {
    color: "#3B3330",
    fontSize: 13,
    fontWeight: "800",
    marginTop: 6,
  },
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 12,
  },
  productCard: {
    width: "48%",
    borderRadius: 18,
    backgroundColor: "#FFF",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F0EBE8",
    marginBottom: 2,
  },
  productArt: { height: 176, alignItems: "center", justifyContent: "center" },
  discountBadge: {
    position: "absolute",
    left: 8,
    top: 8,
    backgroundColor: "#D95B26",
    borderRadius: 12,
    paddingHorizontal: 8,
    height: 24,
    justifyContent: "center",
  },
  discountText: { color: "#FFF", fontSize: 10, fontWeight: "900" },
  wishlistBtn: {
    position: "absolute",
    right: 8,
    top: 8,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,.9)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  productInfo: { padding: 11 },
  productName: { color: "#1F1917", fontSize: 13, fontWeight: "900" },
  productSubtitle: { color: "#9A8F89", fontSize: 9, marginTop: 3 },
  productFooter: {
    marginTop: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  productPrice: { color: "#1F1917", fontSize: 13, fontWeight: "900" },
  productOldPrice: {
    color: "#B2A8A3",
    fontSize: 9,
    textDecorationLine: "line-through",
    marginTop: 1,
  },
  cardAdd: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#1F1917",
    alignItems: "center",
    justifyContent: "center",
  },
  bottomNav: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 82,
    paddingBottom: 10,
    backgroundColor: "rgba(255,253,251,.98)",
    borderTopWidth: 1,
    borderTopColor: "#EEE7E3",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  navItem: { width: 64, alignItems: "center", gap: 3 },
  navText: { color: "#9A8F89", fontSize: 10, fontWeight: "700" },
  navTextActive: { color: "#D95B26" },
  navBadge: {
    position: "absolute",
    right: 10,
    top: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#D95B26",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  navBadgeText: { color: "#FFF", fontSize: 9, fontWeight: "900" },
  emptyState: {
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  emptyText: { color: "#9A8F89", fontSize: 14, fontWeight: "700" },
  cartItem: {
    height: 96,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#EEE7E3",
    borderRadius: 16,
    marginBottom: 10,
    padding: 8,
  },
  cartArt: {
    width: 76,
    height: 78,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  cartName: { color: "#1F1917", fontSize: 13, fontWeight: "900" },
  cartPrice: {
    color: "#D95B26",
    fontSize: 12,
    fontWeight: "800",
    marginTop: 5,
  },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  qtyBtnSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#F2ECE8",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyTextSmall: {
    width: 18,
    textAlign: "center",
    color: "#1F1917",
    fontSize: 12,
    fontWeight: "900",
  },
  cartSummary: {
    height: 58,
    marginTop: 8,
    borderRadius: 14,
    backgroundColor: "#1F1917",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryLabel: { color: "#FFF", fontSize: 13, fontWeight: "700" },
  summaryPrice: { color: "#FFF", fontSize: 18, fontWeight: "900" },
  accountPage: {
    flex: 1,
    alignItems: "center",
    paddingTop: 80,
    paddingHorizontal: 30,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "#D95B26",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  accountName: { color: "#1F1917", fontSize: 20, fontWeight: "900" },
  accountText: {
    color: "#9A8F89",
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 19,
  },
  accountButton: {
    marginTop: 20,
    height: 48,
    width: 180,
    borderRadius: 24,
    backgroundColor: "#1F1917",
    alignItems: "center",
    justifyContent: "center",
  },
  accountButtonText: { color: "#FFF", fontSize: 14, fontWeight: "900" },
  detailHero: { height: 280, alignItems: "center", justifyContent: "center" },
  heroGlowCircle: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "rgba(255,255,255,.55)",
  },
  detailTopBar: {
    position: "absolute",
    left: 16,
    right: 16,
    top: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  roundGlassBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,.88)",
    alignItems: "center",
    justifyContent: "center",
  },
  detailBody: { flex: 1, paddingHorizontal: 20 },
  detailHeadingRow: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  detailCategory: {
    color: "#D95B26",
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  detailName: {
    color: "#1F1917",
    fontSize: 24,
    fontWeight: "900",
    marginTop: 5,
  },
  detailSubtitle: { color: "#9A8F89", fontSize: 12, marginTop: 5 },
  detailDiscount: {
    backgroundColor: "#F7E8DF",
    borderRadius: 14,
    height: 28,
    paddingHorizontal: 9,
    justifyContent: "center",
  },
  detailDiscountText: { color: "#D95B26", fontSize: 11, fontWeight: "900" },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 14,
  },
  ratingText: { color: "#1F1917", fontSize: 12, fontWeight: "900" },
  reviewText: { color: "#9A8F89", fontSize: 12 },
  detailDescription: {
    color: "#6F6561",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 16,
  },
  notesLabel: {
    color: "#1F1917",
    fontSize: 14,
    fontWeight: "900",
    marginTop: 18,
    marginBottom: 8,
  },
  notesPill: {
    alignSelf: "flex-start",
    backgroundColor: "#F5F1EE",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  notesText: { color: "#756B67", fontSize: 11, fontWeight: "700" },
  sizeRow: { flexDirection: "row", gap: 8 },
  sizePill: {
    height: 38,
    minWidth: 70,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#DDD4D0",
    alignItems: "center",
    justifyContent: "center",
  },
  sizePillActive: { backgroundColor: "#1F1917", borderColor: "#1F1917" },
  sizeText: { color: "#716763", fontSize: 12, fontWeight: "800" },
  sizeTextActive: { color: "#FFF" },
  detailFooter: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 94,
    backgroundColor: "#FFFDFC",
    borderTopWidth: 1,
    borderTopColor: "#EEE7E3",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 10,
  },
  price: { color: "#1F1917", fontSize: 15, fontWeight: "900", minWidth: 78 },
  oldPrice: {
    color: "#B2A8A3",
    fontSize: 10,
    textDecorationLine: "line-through",
    marginTop: 2,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F2ECE8",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    width: 20,
    textAlign: "center",
    color: "#1F1917",
    fontSize: 13,
    fontWeight: "900",
  },
  addButton: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#1F1917",
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: { color: "#FFF", fontSize: 13, fontWeight: "900" },
});
