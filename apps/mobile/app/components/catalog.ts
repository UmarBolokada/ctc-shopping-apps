import { ProductItem } from "./ProductDetailView";

export const PRODUCTS: ProductItem[] = [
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

export const QUICK_ACTIONS = [
  { id: "flash", label: "Flash\nDeals", icon: "zap" as const, targetCat: "All" },
  { id: "samples", label: "Free\nSamples", icon: "gift" as const, targetCat: "Gift Sets" },
  { id: "coupons", label: "Bundle\nOffers", icon: "tag" as const, targetCat: "Gift Sets" },
  { id: "top", label: "Top\nScents", icon: "award" as const, targetCat: "Oud & Woody" },
  { id: "cats", label: "All\nNotes", icon: "grid" as const, targetCat: "OPEN_CATEGORIES" },
];

export const CATEGORY_TILES = [
  { name: "Oud & Woody", bg: "#F3E5DC", bottle: "#7A5244", cap: "#D4AF37" },
  { name: "Floral", bg: "#F6E4EA", bottle: "#E2A6B8", cap: "#C59B5F" },
  { name: "Fresh", bg: "#E3EFE9", bottle: "#9AC2B0", cap: "#2C221E" },
  { name: "Gift Sets", bg: "#F5E8DC", bottle: "#D89A5B", cap: "#1F1917" },
  { name: "Body Mist", bg: "#F7ECE4", bottle: "#E5B887", cap: "#8C5A3C" },
  { name: "All", bg: "#EFE8E4", bottle: "#D95B26", cap: "#1F1917" },
];

export const FILTER_PILLS = ["All", "Oud & Woody", "Floral", "Fresh", "Gift Sets", "Body Mist"];
export const money = (n: number) => `Le ${Math.round(n).toLocaleString("en-US")}`;
