import React, { useEffect, useMemo, useRef, useState } from "react";
// @ts-ignore React Native's generated declarations aren't resolved by the current moduleResolution.
import { View, Text, ScrollView, Pressable, StyleSheet, Image } from "react-native";

export type MarketingFlyer = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  targetCategory: string;
  bgColor: string;
  accentColor: string;
  bottleColor: string;
  imageUrl?: string;
  isActive: boolean;
  startsAt?: string;
  expiresAt?: string;
};

const API_BASE = "http://localhost:4000";
const API_FLYERS_URL = `${API_BASE}/api/promotional-slides`;

const PALETTES = [
  { bgColor: "#F6DFD2", accentColor: "#D95B26", bottleColor: "#D89A5B" },
  { bgColor: "#EFE3EC", accentColor: "#9B4D78", bottleColor: "#E2A6B8" },
  { bgColor: "#EAE4DF", accentColor: "#6B4A3E", bottleColor: "#6B4A3E" },
  { bgColor: "#E3EFE9", accentColor: "#3D7A62", bottleColor: "#9AC2B0" },
];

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
    bottleColor: "#D89A5B",
    isActive: true,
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
    bottleColor: "#E2A6B8",
    isActive: true,
    expiresAt: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "flyer-3",
    eyebrow: "ARABIAN OUD COLLECTION",
    title: "Midnight Oud Reserve",
    subtitle: "Rich long-lasting extrait de parfum",
    ctaText: "Explore Oud →",
    targetCategory: "Oud & Woody",
    bgColor: "#EAE4DF",
    accentColor: "#6B4A3E",
    bottleColor: "#6B4A3E",
    isActive: true,
    expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "flyer-4",
    eyebrow: "FRESH & FLORAL",
    title: "Daily Glow Mists",
    subtitle: "Light refreshing scents for sunny days",
    ctaText: "Shop Fresh →",
    targetCategory: "Fresh",
    bgColor: "#E3EFE9",
    accentColor: "#3D7A62",
    bottleColor: "#9AC2B0",
    isActive: true,
    expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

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

function resolveSlideImage(url?: string): string | undefined {
  if (!url) return undefined;
  return /^(https:|http:|blob:|data:)/i.test(url) ? url : `${API_BASE}${url}`;
}

function MiniBottle({ color, compact }: { color: string; compact: boolean }) {
  return (
    <View style={{ alignItems: "center", width: compact ? 54 : 68, transform: [{ scale: compact ? 0.68 : 0.82 }] }}>
      <View style={{ width: 24, height: 18, borderTopLeftRadius: 5, borderTopRightRadius: 5, backgroundColor: "#2C221E" }} />
      <View style={{ width: 14, height: 6, backgroundColor: "#D4AF37" }} />
      <View style={{ width: 62, height: 82, borderRadius: 14, backgroundColor: color, borderWidth: 2, borderColor: "rgba(255,255,255,0.65)", alignItems: "center", justifyContent: "center" }}>
        <View style={{ backgroundColor: "#FFFDFB", paddingHorizontal: 8, paddingVertical: 6, borderRadius: 4 }}>
          <Text style={{ fontSize: 7, fontWeight: "900", letterSpacing: 1.4, color: "#1F1917" }}>CTC</Text>
        </View>
      </View>
    </View>
  );
}

export default function MarketingBanner({
  slideWidth,
  horizontalPad,
  isWatch,
  paused,
  onSelectCategory,
}: {
  slideWidth: number;
  horizontalPad: number;
  isWatch: boolean;
  paused: boolean;
  onSelectCategory: (category: string) => void;
}) {
  const [flyers, setFlyers] = useState<MarketingFlyer[]>(DEFAULT_FLYERS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [now, setNow] = useState(Date.now());
  const scrollRef = useRef<ScrollView | null>(null);
  const isCompactPhone = slideWidth < 380;

  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(clock);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const syncSlides = () => {
      fetch(API_FLYERS_URL)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (cancelled || !Array.isArray(data)) return;
          if (data.length === 0) {
            setFlyers([]);
            return;
          }
          const mapped: MarketingFlyer[] = data.slice(0, 4).map((item: any, idx: number) => {
            const palette = PALETTES[idx % PALETTES.length];
            return {
              id: String(item.id),
              eyebrow: item.category?.name ? item.category.name.toUpperCase() : "FEATURED PROMO",
              title: item.title || "Special Offer",
              subtitle: item.description || "Exclusive offer at Cute Things",
              ctaText: item.buttonLabel ? `${item.buttonLabel} →` : "Shop Now →",
              targetCategory: item.category?.name || "All",
              bgColor: palette.bgColor,
              accentColor: palette.accentColor,
              bottleColor: palette.bottleColor,
              imageUrl: resolveSlideImage(item.imageUrl),
              isActive: true,
              expiresAt: item.expiresAt || undefined,
            };
          });
          setFlyers(mapped);
          setActiveIndex((prev) => (prev >= mapped.length ? 0 : prev));
        })
        .catch(() => {});
    };

    syncSlides();
    const poll = setInterval(syncSlides, 30000);
    return () => {
      cancelled = true;
      clearInterval(poll);
    };
  }, []);

  const activeFlyers = useMemo(() => {
    return flyers
      .filter((f) => {
        if (!f.isActive) return false;
        if (f.startsAt && new Date(f.startsAt).getTime() > now) return false;
        if (f.expiresAt && new Date(f.expiresAt).getTime() <= now) return false;
        return true;
      })
      .slice(0, 4);
  }, [flyers, now]);

  useEffect(() => {
    if (paused || activeFlyers.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % activeFlyers.length;
        scrollRef.current?.scrollTo({ x: next * slideWidth, animated: true });
        return next;
      });
    }, 8000);
    return () => clearInterval(timer);
  }, [paused, activeFlyers.length, slideWidth]);

  if (activeFlyers.length === 0) return null;

  return (
    <View style={[styles.singleBoxFrame, { width: slideWidth, marginHorizontal: horizontalPad }]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / slideWidth);
          if (idx >= 0 && idx < activeFlyers.length) setActiveIndex(idx);
        }}
      >
        {activeFlyers.map((flyer) => (
          <Pressable
            key={flyer.id}
            style={[
              styles.slideContent,
              { backgroundColor: flyer.bgColor, width: slideWidth, paddingHorizontal: isCompactPhone ? 14 : 18 },
            ]}
            onPress={() => onSelectCategory(flyer.targetCategory)}
          >
            <View style={styles.flyerCopy}>
              <Text style={[styles.flyerEyebrow, { color: flyer.accentColor }]} numberOfLines={1}>
                {flyer.eyebrow}
              </Text>
              <Text style={[styles.flyerTitle, isCompactPhone && { fontSize: 18, lineHeight: 22 }]} numberOfLines={2}>
                {flyer.title}
              </Text>
              <Text style={styles.flyerSubtitle} numberOfLines={2}>
                {flyer.subtitle}
              </Text>
              <Text style={[styles.flyerCtaText, { color: flyer.accentColor }]}>{flyer.ctaText}</Text>
              {flyer.expiresAt ? (
                <Text style={styles.flyerCountdown}>{formatRemainingTime(flyer.expiresAt, now)}</Text>
              ) : null}
            </View>
            {slideWidth >= 210 ? (
              flyer.imageUrl ? (
                <Image source={{ uri: flyer.imageUrl }} style={[styles.flyerImg, isCompactPhone && { width: 74, height: 96 }]} />
              ) : (
                <MiniBottle color={flyer.bottleColor || flyer.accentColor} compact={isCompactPhone} />
              )
            ) : null}
          </Pressable>
        ))}
      </ScrollView>

      {activeFlyers.length > 1 ? (
        <View style={[styles.dotsInside, isCompactPhone && { left: 14 }]}>
          {activeFlyers.map((f, i) => (
            <Pressable
              key={f.id}
              onPress={() => {
                setActiveIndex(i);
                scrollRef.current?.scrollTo({ x: i * slideWidth, animated: true });
              }}
              style={[styles.dot, i === activeIndex && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  singleBoxFrame: { height: 182, borderRadius: 16, marginTop: 14, overflow: "hidden", position: "relative" },
  slideContent: { height: 182, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  flyerCopy: { flex: 1, flexShrink: 1 },
  flyerEyebrow: { fontSize: 8, fontWeight: "900", letterSpacing: 1.2 },
  flyerTitle: { fontSize: 20, lineHeight: 24, fontWeight: "900", color: "#30231C", marginTop: 4 },
  flyerSubtitle: { fontSize: 11, color: "#71665F", marginTop: 4 },
  flyerCtaText: { fontSize: 12, fontWeight: "900", marginTop: 8 },
  flyerCountdown: { fontSize: 9, color: "#75665E", marginTop: 4 },
  flyerImg: { width: 92, height: 114, borderRadius: 12, resizeMode: "cover" },
  dotsInside: { position: "absolute", left: 18, bottom: 9, flexDirection: "row", gap: 5, zIndex: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(69,51,43,0.28)" },
  dotActive: { width: 16, backgroundColor: "#B55C3C" },
});
