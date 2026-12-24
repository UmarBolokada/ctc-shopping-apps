import React, { useEffect, useMemo, useState } from "react";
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
  Image,
  useWindowDimensions,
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

export type MarketingFlyer = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  targetCategory: string;
  bgColor: string;
  accentColor: string;
  imageUrl?: string;
  isActive: boolean;
  startsAt?: string;
  expiresAt?: string; // ISO timestamp: flyer auto-disappears after this date/time
};

// Optional: Point to your services/api URL (e.g., "http://192.168.1")
const API_FLYERS_URL = "http://localhost:4000/api/promotional-slides";

// Default flyers (used when offline or before admin adds custom flyers)
const DEFAULT_FLYERS: MarketingFlyer[] = [
  {
    id: "flyer-1",
    eyebrow: "LIMITED FLASH OFFER",
    title: "New Season Scents",
    subtitle: "Luxury Eau de Parfum from Le 160",
    ctaText: "Shop Now →",
    targetCategory: "All",
    bgColor: "#F6DFD2",
    accentColor: "#D95B26",
    isActive: true,
    // Expires 3 days from app load as a live demo
    expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 5 * 3600 * 1000).toISOString(),
  },
  {
    id: "flyer-2",
    eyebrow: "FREETOWN GIFT WEEK",
    title: "20% Off Discovery Sets",
    subtitle: "Free gift wrapping & same-day delivery",
    ctaText: "Claim Offer →",
    targetCategory: "Gift Sets",
    bgColor: "#EFE3EC",
    accentColor: "#9B4D78",
    isActive: true,
    expiresAt: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString(),
  },
];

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
  { id: "flash", label: "Flash\nDeals", icon: "zap" as const, targetCat: "All" },
  { id: "samples", label: "Free\nSamples", icon: "gift" as const, targetCat: "Gift Sets" },
  { id: "coupons", label: "Bundle\nOffers", icon: "tag" as const, targetCat: "Gift Sets" },
  { id: "top", label: "Top\nScents", icon: "award" as const, targetCat: "Oud & Woody" },
  { id: "cats", label: "All\nNotes", icon: "grid" as const, targetCat: "OPEN_CATEGORIES" },
];

const CATEGORY_TILES = [
  { name: "Oud & Woody", bg: "#F3E5DC", bottle: "#7A5244", cap: "#D4AF37" },
  { name: "Floral", bg: "#F6E4EA", bottle: "#E2A6B8", cap: "#C59B5F" },
  { name: "Fresh", bg: "#E3EFE9", bottle: "#9AC2B0", cap: "#2C221E" },
  { name: "Gift Sets", bg: "#F5E8DC", bottle: "#D89A5B", cap: "#1F1917" },
  { name: "Body Mist", bg: "#F7ECE4", bottle: "#E5B887", cap: "#8C5A3C" },
  { name: "All", bg: "#EFE8E4", bottle: "#D95B26", cap: "#1F1917" },
];

const FILTER_PILLS = ["All", "Oud & Woody", "Floral", "Fresh", "Gift Sets", "Body Mist"];
const BOTTLE_SIZES = [
  { label: "30ml", multiplier: 0.7 },
  { label: "50ml", multiplier: 1 },
  { label: "100ml", multiplier: 1.45 },
];

const money = (n: number) => `Le ${Math.round(n).toLocaleString("en-US")}`;

function formatRemainingTime(expiresAt?: string, nowMs = Date.now()): string | null {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt).getTime() - nowMs;
  if (diff <= 0) return null;
  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) return `Ends in ${days}d ${hours}h`;
  if (hours > 0) return `Ends in ${hours}h ${mins}m`;
  return `Ends in ${Math.max(1, mins)}m`;
}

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
          <Text style={{ fontSize: 7, fontWeight: "900", letterSpacing: 1.4, color: "#1F1917" }}>
            CTC
          </Text>
          {label ? (
            <Text
              numberOfLines={1}
              style={{ fontSize: 5, fontWeight: "700", color: "#7D726D", marginTop: 1, maxWidth: 40 }}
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
  // Responsive screen breakpoints: Watch (<300), Phone (300-599), Tablet/iPad (600-1023), Desktop (1024+)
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

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<Record<string, number>>({ p1: 1 });
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({ p2: true });
  const [tab, setTab] = useState<"Home" | "Categories" | "Cart" | "Wishlist" | "Account">("Home");

  // Scheduled Marketing Flyers state + live countdown clock
  const [flyers, setFlyers] = useState<MarketingFlyer[]>(DEFAULT_FLYERS);
  const [activeFlyerIndex, setActiveFlyerIndex] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadFlyers = async () => {
      try {
        const response = await fetch(API_FLYERS_URL);
        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setFlyers(data);
          setActiveFlyerIndex(0);
        }
      } catch {
        // Keep the built-in flyers when the API is unavailable.
      }
    };

    loadFlyers();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeFlyers = useMemo(() => {
    return flyers.filter((flyer) => {
      if (!flyer.isActive) return false;
      if (flyer.startsAt && new Date(flyer.startsAt).getTime() > now) return false;
      if (flyer.expiresAt && new Date(flyer.expiresAt).getTime() <= now) return false;
      return true;
    });
  }, [flyers, now]);

  useEffect(() => {
    if (activeFlyers.length === 0) {
      setActiveFlyerIndex(0);
    } else if (activeFlyerIndex >= activeFlyers.length) {
      setActiveFlyerIndex(0);
    }
  }, [activeFlyers.length, activeFlyerIndex]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory = category === "All" || product.category === category;
      const matchesQuery =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.subtitle.toLowerCase().includes(normalizedQuery) ||
        product.notes.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  const cartCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  const activeFlyer = activeFlyers[activeFlyerIndex];

  const toggleWishlist = (productId: string) => {
    setWishlist((current) => ({ ...current, [productId]: !current[productId] }));
  };

  const addToCart = (productId: string) => {
    setCart((current) => ({ ...current, [productId]: (current[productId] ?? 0) + 1 }));
  };

  const openCategory = (targetCategory: string) => {
    if (targetCategory === "OPEN_CATEGORIES") {
      setTab("Categories");
      return;
    }
    setCategory(targetCategory);
    setTab("Home");
  };

  const showProductList = () => (
    <View style={styles.productGrid}>
      {filteredProducts.map((product) => (
        <View key={product.id} style={[styles.productCard, { width: cardWidthPercent as any }]}>
          <Pressable
            style={[styles.productImage, { backgroundColor: product.accentBg }]}
            onPress={() => setCategory(product.category)}
          >
            {product.discount ? <View style={styles.discountBadge}><Text style={styles.discountText}>{product.discount}</Text></View> : null}
            <Pressable style={styles.wishlistButton} onPress={() => toggleWishlist(product.id)}>
              <Feather
                name={wishlist[product.id] ? "heart" : "heart"}
                size={16}
                color={wishlist[product.id] ? "#C95A48" : "#7D726D"}
              />
            </Pressable>
            <PerfumeBottleArt
              bottleColor={product.bottleColor}
              capColor={product.capColor}
              label={product.name}
              scale={isWatch ? 0.72 : 0.85}
            />
          </Pressable>
          <View style={styles.productInfo}>
            <Text numberOfLines={1} style={styles.productName}>{product.name}</Text>
            <Text numberOfLines={1} style={styles.productSubtitle}>{product.subtitle}</Text>
            <View style={styles.ratingRow}>
              <Feather name="star" size={12} color="#C79A38" />
              <Text style={styles.ratingText}>{product.rating}</Text>
              <Text style={styles.reviewText}>({product.reviews})</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.price}>{money(product.price)}</Text>
              {product.oldPrice ? <Text style={styles.oldPrice}>{money(product.oldPrice)}</Text> : null}
              <Pressable style={styles.addButton} onPress={() => addToCart(product.id)}>
                <Feather name="plus" size={16} color="#FFF" />
              </Pressable>
            </View>
          </View>
        </View>
      ))}
      {filteredProducts.length === 0 ? (
        <View style={styles.emptyState}>
          <Feather name="search" size={28} color="#A99B94" />
          <Text style={styles.emptyText}>No scents found</Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, contentMaxWidth ? { maxWidth: contentMaxWidth, alignSelf: "center", width: "100%" } : null]}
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
              <View style={styles.cartBadge}><Text style={styles.cartBadgeText}>{cartCount}</Text></View>
            ) : null}
          </Pressable>
        </View>

        {tab === "Home" ? (
          <>
            <View style={[styles.searchWrap, { marginHorizontal: horizontalPad }]}>
              <Feather name="search" size={17} color="#887B74" />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search perfumes, notes or collections"
                placeholderTextColor="#A69A94"
                style={styles.searchInput}
              />
              {query ? (
                <Pressable onPress={() => setQuery("")}><Feather name="x" size={16} color="#887B74" /></Pressable>
              ) : null}
            </View>

            {activeFlyer ? (
              <Pressable
                style={[styles.flyer, { backgroundColor: activeFlyer.bgColor, marginHorizontal: horizontalPad }]}
                onPress={() => openCategory(activeFlyer.targetCategory)}
              >
                <View style={styles.flyerCopy}>
                  <Text style={[styles.flyerEyebrow, { color: activeFlyer.accentColor }]}>{activeFlyer.eyebrow}</Text>
                  <Text style={styles.flyerTitle}>{activeFlyer.title}</Text>
                  <Text style={styles.flyerSubtitle}>{activeFlyer.subtitle}</Text>
                  <View style={styles.flyerCta}>
                    <Text style={[styles.flyerCtaText, { color: activeFlyer.accentColor }]}>{activeFlyer.ctaText}</Text>
                  </View>
                  {activeFlyer.expiresAt ? (
                    <Text style={styles.flyerCountdown}>{formatRemainingTime(activeFlyer.expiresAt, now)}</Text>
                  ) : null}
                </View>
                <PerfumeBottleArt
                  bottleColor={activeFlyer.accentColor}
                  capColor="#2C221E"
                  label="Le 160"
                  scale={0.75}
                />
                {activeFlyers.length > 1 ? (
                  <View style={styles.flyerDots}>
                    {activeFlyers.map((flyer, index) => (
                      <View key={flyer.id} style={[styles.flyerDot, index === activeFlyerIndex && styles.flyerDotActive]} />
                    ))}
                  </View>
                ) : null}
              </Pressable>
            ) : null}

            <View style={[styles.quickActions, { marginHorizontal: horizontalPad }]}>
              {QUICK_ACTIONS.map((action) => (
                <Pressable key={action.id} style={styles.quickAction} onPress={() => openCategory(action.targetCat)}>
                  <View style={styles.quickIcon}><Feather name={action.icon} size={18} color="#654B3C" /></View>
                  <Text style={styles.quickLabel}>{action.label}</Text>
                </Pressable>
              ))}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.pills, { paddingHorizontal: horizontalPad }]}
            >
              {FILTER_PILLS.map((pill) => (
                <Pressable
                  key={pill}
                  style={[styles.pill, category === pill && styles.pillActive]}
                  onPress={() => setCategory(pill)}
                >
                  <Text style={[styles.pillText, category === pill && styles.pillTextActive]}>{pill}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={[styles.sectionHeader, { marginHorizontal: horizontalPad }]}>
              <Text style={styles.sectionTitle}>{category === "All" ? "Featured Scents" : category}</Text>
              <Text style={styles.sectionCount}>{filteredProducts.length} items</Text>
            </View>
            <View style={{ paddingHorizontal: horizontalPad }}>{showProductList()}</View>
          </>
        ) : tab === "Categories" ? (
          <View style={{ paddingHorizontal: horizontalPad }}>
            <Text style={styles.screenTitle}>Shop by category</Text>
            <View style={styles.categoryGrid}>
              {CATEGORY_TILES.map((tile) => (
                <Pressable
                  key={tile.name}
                  style={[styles.categoryTile, { backgroundColor: tile.bg, width: `${100 / numCatCols - 2}%` }]}
                  onPress={() => openCategory(tile.name)}
                >
                  <PerfumeBottleArt bottleColor={tile.bottle} capColor={tile.cap} scale={0.55} />
                  <Text numberOfLines={1} style={styles.categoryName}>{tile.name}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : tab === "Cart" ? (
          <View style={{ paddingHorizontal: horizontalPad }}>
            <Text style={styles.screenTitle}>Your bag</Text>
            {Object.entries(cart).filter(([, quantity]) => quantity > 0).map(([productId, quantity]) => {
              const product = PRODUCTS.find((item) => item.id === productId);
              if (!product) return null;
              return (
                <View key={productId} style={styles.cartRow}>
                  <View style={[styles.cartThumb, { backgroundColor: product.accentBg }]}> 
                    <PerfumeBottleArt bottleColor={product.bottleColor} capColor={product.capColor} scale={0.42} />
                  </View>
                  <View style={styles.cartDetails}>
                    <Text style={styles.productName}>{product.name}</Text>
                    <Text style={styles.price}>{money(product.price * quantity)}</Text>
                  </View>
                  <View style={styles.quantityControls}>
                    <Pressable onPress={() => setCart((current) => ({ ...current, [productId]: Math.max(0, (current[productId] ?? 0) - 1) }))} style={styles.quantityButton}><Feather name="minus" size={14} color="#28211E" /></Pressable>
                    <Text style={styles.quantityText}>{quantity}</Text>
                    <Pressable onPress={() => addToCart(productId)} style={styles.quantityButton}><Feather name="plus" size={14} color="#28211E" /></Pressable>
                  </View>
                </View>
              );
            })}
            {cartCount === 0 ? <Text style={styles.emptyText}>Your bag is empty</Text> : null}
          </View>
        ) : tab === "Wishlist" ? (
          <View style={{ paddingHorizontal: horizontalPad }}>
            <Text style={styles.screenTitle}>Wishlist</Text>
            {showProductList()}
          </View>
        ) : (
          <View style={[styles.accountCard, { marginHorizontal: horizontalPad }]}>
            <View style={styles.accountAvatar}><Feather name="user" size={28} color="#6D5547" /></View>
            <Text style={styles.accountName}>Welcome to CTC</Text>
            <Text style={styles.accountHint}>Sign in to save your favourites and track orders.</Text>
            <Pressable style={styles.accountButton} onPress={() => Alert.alert("CTC Beauty", "Account sign-in is coming soon.")}>
              <Text style={styles.accountButtonText}>Sign in</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <View style={[styles.bottomNav, { paddingHorizontal: isWatch ? 4 : 12 }]}>
        {(["Home", "Categories", "Cart", "Wishlist", "Account"] as const).map((item) => {
          const icons = { Home: "home", Categories: "grid", Cart: "shopping-bag", Wishlist: "heart", Account: "user" } as const;
          const isActive = tab === item;
          return (
            <Pressable key={item} style={styles.navItem} onPress={() => setTab(item)}>
              <Feather name={icons[item]} size={isWatch ? 17 : 20} color={isActive ? "#B55C3C" : "#887D76"} />
              {!isWatch ? <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>{item}</Text> : null}
              {item === "Cart" && cartCount > 0 ? <View style={styles.navBadge}><Text style={styles.navBadgeText}>{cartCount}</Text></View> : null}
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFDFC" },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 94 },
  header: { height: 70, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brandEyebrow: { fontSize: 8, letterSpacing: 1.5, color: "#A48673", fontWeight: "700" },
  brandTitle: { fontSize: 22, color: "#28211E", fontWeight: "800", marginTop: 2 },
  headerCart: { width: 42, height: 42, borderRadius: 21, backgroundColor: "#F5EEE8", alignItems: "center", justifyContent: "center" },
  cartBadge: { position: "absolute", right: 2, top: 2, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: "#B55C3C", alignItems: "center", justifyContent: "center", paddingHorizontal: 3 },
  cartBadgeText: { color: "#FFF", fontSize: 9, fontWeight: "800" },
  searchWrap: { height: 44, borderRadius: 12, backgroundColor: "#F5F1EE", flexDirection: "row", alignItems: "center", paddingHorizontal: 14, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, color: "#28211E" },
  flyer: { height: 178, borderRadius: 16, marginTop: 14, padding: 18, flexDirection: "row", alignItems: "center", overflow: "hidden" },
  flyerCopy: { flex: 1, paddingRight: 8 },
  flyerEyebrow: { fontSize: 8, fontWeight: "900", letterSpacing: 1.3 },
  flyerTitle: { fontSize: 21, lineHeight: 25, fontWeight: "900", color: "#30231C", marginTop: 5, maxWidth: 220 },
  flyerSubtitle: { fontSize: 11, color: "#71665F", marginTop: 5, maxWidth: 210 },
  flyerCta: { marginTop: 10 },
  flyerCtaText: { fontSize: 12, fontWeight: "900" },
  flyerCountdown: { fontSize: 9, color: "#75665E", marginTop: 5 },
  flyerDots: { position: "absolute", left: 18, bottom: 8, flexDirection: "row", gap: 4 },
  flyerDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "rgba(69,51,43,0.25)" },
  flyerDotActive: { width: 12, backgroundColor: "#B55C3C" },
  quickActions: { height: 94, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  quickAction: { width: 58, alignItems: "center" },
  quickIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: "#F3ECE7", alignItems: "center", justifyContent: "center" },
  quickLabel: { marginTop: 5, fontSize: 9, lineHeight: 11, textAlign: "center", color: "#514740", fontWeight: "700" },
  pills: { paddingVertical: 6, gap: 8 },
  pill: { height: 34, borderRadius: 17, borderWidth: 1, borderColor: "#DED4CD", paddingHorizontal: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#FFF" },
  pillActive: { backgroundColor: "#28211E", borderColor: "#28211E" },
  pillText: { fontSize: 12, color: "#766A63", fontWeight: "700" },
  pillTextActive: { color: "#FFF" },
  sectionHeader: { height: 52, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontSize: 18, color: "#28211E", fontWeight: "800" },
  sectionCount: { fontSize: 11, color: "#958980" },
  productGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  productCard: { borderRadius: 14, backgroundColor: "#FFF", borderWidth: 1, borderColor: "#EFE7E2", overflow: "hidden" },
  productImage: { height: 150, alignItems: "center", justifyContent: "center", position: "relative" },
  discountBadge: { position: "absolute", left: 8, top: 8, zIndex: 2, backgroundColor: "#C95A48", borderRadius: 10, paddingHorizontal: 7, height: 20, alignItems: "center", justifyContent: "center" },
  discountText: { color: "#FFF", fontSize: 9, fontWeight: "900" },
  wishlistButton: { position: "absolute", right: 8, top: 8, zIndex: 3, width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.92)", alignItems: "center", justifyContent: "center" },
  productInfo: { padding: 10 },
  productName: { fontSize: 13, color: "#302821", fontWeight: "800" },
  productSubtitle: { fontSize: 9, color: "#91857E", marginTop: 3 },
  ratingRow: { height: 24, flexDirection: "row", alignItems: "center", gap: 3 },
  ratingText: { fontSize: 10, color: "#5E554F", fontWeight: "700" },
  reviewText: { fontSize: 9, color: "#A79D96" },
  priceRow: { flexDirection: "row", alignItems: "center" },
  price: { fontSize: 12, color: "#2C2420", fontWeight: "900" },
  oldPrice: { fontSize: 9, color: "#AAA098", textDecorationLine: "line-through", marginLeft: 5 },
  addButton: { marginLeft: "auto", width: 30, height: 30, borderRadius: 15, backgroundColor: "#28211E", alignItems: "center", justifyContent: "center" },
  emptyState: { width: "100%", height: 120, alignItems: "center", justifyContent: "center" },
  emptyText: { color: "#94887F", textAlign: "center", marginTop: 8 },
  screenTitle: { fontSize: 21, color: "#28211E", fontWeight: "900", marginVertical: 16 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  categoryTile: { height: 132, borderRadius: 14, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  categoryName: { marginTop: 6, fontSize: 11, color: "#51443D", fontWeight: "800" },
  cartRow: { minHeight: 100, borderRadius: 14, backgroundColor: "#FFF", borderWidth: 1, borderColor: "#EFE7E2", flexDirection: "row", alignItems: "center", padding: 8, marginBottom: 10 },
  cartThumb: { width: 82, height: 82, borderRadius: 10, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  cartDetails: { flex: 1, marginLeft: 12 },
  quantityControls: { flexDirection: "row", alignItems: "center", gap: 8 },
  quantityButton: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#F2ECE7", alignItems: "center", justifyContent: "center" },
  quantityText: { width: 18, textAlign: "center", fontWeight: "800", color: "#302821" },
  accountCard: { marginTop: 24, borderRadius: 18, backgroundColor: "#F7F1EC", padding: 28, alignItems: "center" },
  accountAvatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#E6D8CE", alignItems: "center", justifyContent: "center" },
  accountName: { marginTop: 12, fontSize: 18, fontWeight: "900", color: "#302821" },
  accountHint: { marginTop: 6, textAlign: "center", color: "#81756E", fontSize: 12 },
  accountButton: { marginTop: 18, height: 42, borderRadius: 21, backgroundColor: "#28211E", alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  accountButtonText: { color: "#FFF", fontWeight: "800" },
  bottomNav: { position: "absolute", left: 0, right: 0, bottom: 0, height: 70, borderTopWidth: 1, borderTopColor: "#EEE5DF", backgroundColor: "rgba(255,253,251,0.98)", flexDirection: "row", alignItems: "center", justifyContent: "space-around" },
  navItem: { height: 58, minWidth: 54, alignItems: "center", justifyContent: "center", position: "relative" },
  navLabel: { marginTop: 3, fontSize: 9, color: "#887D76", fontWeight: "700" },
  navLabelActive: { color: "#B55C3C" },
  navBadge: { position: "absolute", right: 4, top: 4, minWidth: 15, height: 15, borderRadius: 8, backgroundColor: "#B55C3C", alignItems: "center", justifyContent: "center" },
  navBadgeText: { color: "#FFF", fontSize: 8, fontWeight: "900" },
});
