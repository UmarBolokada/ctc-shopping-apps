import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Image,
  ImageBackground,
  Linking,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import {
  getNextSlideIndex,
  getSlideDurationSeconds,
  shouldAutoRotate,
} from "../../src/carousel-logic";

export type PromotionalSlide = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  buttonLabel: string | null;
  destinationUrl: string | null;
  durationSeconds: number;
};

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000/api";
const FALLBACK_DURATION_SECONDS = 30;

function apiOrigin() {
  return API_URL.replace(/\/api\/?$/, "");
}

function resolveImageUrl(imageUrl: string) {
  if (/^https:\/\//i.test(imageUrl)) return imageUrl;
  return `${apiOrigin()}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

function PromoArtwork({
  slide,
  width,
  height,
  onPress,
}: {
  slide: PromotionalSlide | null;
  width: number;
  height: number;
  onPress: (destinationUrl: string | null) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [slide?.imageUrl]);
  const imageUrl = slide?.imageUrl ? resolveImageUrl(slide.imageUrl) : "";

  const content = (
    <>
      {imageUrl && !imageFailed ? (
        <ImageBackground
          source={{ uri: imageUrl }}
          resizeMode="cover"
          style={StyleSheet.absoluteFill}
          imageStyle={styles.backgroundImage}
          onError={() => setImageFailed(true)}
        >
          <View style={styles.photoShade} />
        </ImageBackground>
      ) : (
        <View style={styles.artFallback}>
          <View style={styles.fallbackHalo} />
          <View style={styles.fallbackCap} />
          <View style={styles.fallbackBottle}>
            <Text style={styles.fallbackBottleText}>CTC</Text>
          </View>
          <Feather name="sun" size={23} color="#B9876E" style={styles.fallbackSparkle} />
        </View>
      )}
      <View style={[styles.copy, { width: Math.min(width * 0.68, 310) }]}>
        <Text style={styles.eyebrow}>CUTE THINGS COLLECTION</Text>
        <Text style={styles.title} numberOfLines={2}>
          {slide?.title || "Discover your signature scent"}
        </Text>
        <Text style={styles.description} numberOfLines={3}>
          {slide?.description ||
            "Thoughtful finds and beautiful scents, made for your moments."}
        </Text>
        {!!slide?.buttonLabel && !!slide.destinationUrl && (
          <Pressable
            style={styles.cta}
            accessibilityRole="button"
            accessibilityLabel={slide.buttonLabel}
            onPress={() => onPress(slide.destinationUrl)}
          >
            <Text style={styles.ctaText}>{slide.buttonLabel}</Text>
            <Feather name="arrow-up-right" size={15} color="#FFF" />
          </Pressable>
        )}
      </View>
    </>
  );

  return (
    <View style={[styles.slide, { width, height }]}>
      {content}
    </View>
  );
}

export default function PromoCarousel({
  onBrowse,
}: {
  onBrowse: (category?: string) => void;
}) {
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.max(280, windowWidth - 40);
  const height = Math.min(360, Math.max(255, width * 0.72));
  const [slides, setSlides] = useState<PromotionalSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [incomingIndex, setIncomingIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [interaction, setInteraction] = useState(0);
  const currentOffset = useRef(new Animated.Value(0)).current;
  const incomingOffset = useRef(new Animated.Value(0)).current;
  const isAnimating = useRef(false);
  const activeSlide = slides[activeIndex] ?? null;

  useEffect(() => {
    let mounted = true;
    fetch(`${API_URL.replace(/\/$/, "")}/promotional-slides`)
      .then((response) => {
        if (!response.ok) throw new Error(`Promotional slides returned ${response.status}`);
        return response.json() as Promise<PromotionalSlide[]>;
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Promotional slides response was invalid.");
        if (mounted) setSlides(data.filter((slide) => !!slide.id && !!slide.title));
      })
      .catch((error: unknown) => {
        console.warn("Could not load promotional slides:", error);
        if (mounted) setLoadError(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduceMotion(enabled);
      })
      .catch((error: unknown) => {
        console.warn("Could not read reduced-motion preference:", error);
      });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    const upcoming = slides[(activeIndex + 1) % slides.length];
    if (upcoming?.imageUrl) {
      void Image.prefetch(resolveImageUrl(upcoming.imageUrl)).catch(() => undefined);
    }
  }, [activeIndex, slides]);

  const beginTransition = useCallback(
    (targetIndex: number, transitionDirection: 1 | -1) => {
      if (isAnimating.current || targetIndex === activeIndex || !slides.length) return;
      setInteraction((value) => value + 1);
      if (reduceMotion) {
        setActiveIndex(targetIndex);
        return;
      }
      isAnimating.current = true;
      setDirection(transitionDirection);
      setIncomingIndex(targetIndex);
    },
    [activeIndex, reduceMotion, slides.length],
  );

  useEffect(() => {
    if (incomingIndex === null) return;
    currentOffset.setValue(0);
    incomingOffset.setValue(direction * -width);
    const animation = Animated.parallel([
      Animated.timing(currentOffset, {
        toValue: direction * width,
        duration: 460,
        useNativeDriver: true,
      }),
      Animated.timing(incomingOffset, {
        toValue: 0,
        duration: 460,
        useNativeDriver: true,
      }),
    ]);
    animation.start(({ finished }) => {
      if (!finished) return;
      currentOffset.setValue(0);
      incomingOffset.setValue(0);
      setActiveIndex(incomingIndex);
      setIncomingIndex(null);
      isAnimating.current = false;
    });
    return () => animation.stop();
  }, [currentOffset, direction, incomingIndex, incomingOffset, width]);

  useEffect(() => {
    if (!shouldAutoRotate(slides.length, reduceMotion) || incomingIndex !== null) return;
    const duration = getSlideDurationSeconds(
      activeSlide?.durationSeconds ?? FALLBACK_DURATION_SECONDS,
    );
    const timer = setTimeout(
      () => beginTransition(getNextSlideIndex(activeIndex, slides.length, 1), 1),
      duration * 1000,
    );
    return () => clearTimeout(timer);
  }, [
    activeIndex,
    activeSlide?.durationSeconds,
    beginTransition,
    incomingIndex,
    interaction,
    reduceMotion,
    slides.length,
  ]);

  const onSwipe = useCallback(
    (dx: number) => {
      if (slides.length < 2 || Math.abs(dx) < 45) return;
      const step = dx < 0 ? 1 : -1;
      beginTransition(getNextSlideIndex(activeIndex, slides.length, step), step);
    },
    [activeIndex, beginTransition, slides.length],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gesture) =>
          Math.abs(gesture.dx) > 12 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.25,
        onPanResponderRelease: (_event, gesture) => onSwipe(gesture.dx),
      }),
    [onSwipe],
  );

  const openDestination = useCallback(async (destination: string | null) => {
    if (!destination) return;
    if (destination.startsWith("/") && !destination.startsWith("//")) {
      const requestedCategory = new URLSearchParams(destination.split("?")[1] || "")
        .get("category");
      const category = {
        fragrance: "Fragrance",
        beauty: "Beauty",
        "gift-sets": "Gift Sets",
      }[requestedCategory || ""];
      onBrowse(category);
      return;
    }
    if (!/^https:\/\//i.test(destination)) return;
    try {
      await Linking.openURL(destination);
    } catch (error) {
      console.warn("Could not open promotional slide destination:", error);
    }
  }, [onBrowse]);
  const handleDestination = useCallback(
    (destination: string | null) => {
      setInteraction((value) => value + 1);
      void openDestination(destination);
    },
    [openDestination],
  );

  const visibleSlides = slides.length > 0;
  const current = visibleSlides ? activeSlide : null;
  return (
    <View
      style={[styles.container, { height }]}
      {...panResponder.panHandlers}
      accessibilityLabel="Promotional slides"
    >
      <Animated.View
        style={[
          styles.animatedSlide,
          { width, transform: [{ translateX: currentOffset }] },
        ]}
      >
        <PromoArtwork
          slide={current}
          width={width}
          height={height}
          onPress={handleDestination}
        />
      </Animated.View>
      {incomingIndex !== null && (
        <Animated.View
          style={[
            styles.animatedSlide,
            { width, transform: [{ translateX: incomingOffset }] },
          ]}
        >
          <PromoArtwork
            slide={slides[incomingIndex]}
            width={width}
            height={height}
            onPress={handleDestination}
          />
        </Animated.View>
      )}
      {!visibleSlides && (
        <Pressable
          style={styles.fallbackAction}
          onPress={() => {
            setInteraction((value) => value + 1);
            onBrowse();
          }}
          accessibilityRole="button"
          accessibilityLabel="Browse the collection"
        />
      )}
      {slides.length > 1 && (
        <>
          <Pressable
            style={[styles.arrow, styles.previous]}
            onPress={() =>
              beginTransition(getNextSlideIndex(activeIndex, slides.length, -1), -1)
            }
            accessibilityRole="button"
            accessibilityLabel="Previous promotional slide"
          >
            <Feather name="chevron-left" size={19} color="#FFF" />
          </Pressable>
          <Pressable
            style={[styles.arrow, styles.next]}
            onPress={() => beginTransition(getNextSlideIndex(activeIndex, slides.length, 1), 1)}
            accessibilityRole="button"
            accessibilityLabel="Next promotional slide"
          >
            <Feather name="chevron-right" size={19} color="#FFF" />
          </Pressable>
          <View style={styles.indicators}>
            {slides.map((slide, index) => (
              <Pressable
                key={slide.id}
                style={[styles.dot, index === activeIndex && styles.activeDot]}
                onPress={() => beginTransition(index, index > activeIndex ? 1 : -1)}
                accessibilityRole="button"
                accessibilityLabel={`Go to promotional slide ${index + 1}`}
                accessibilityState={{ selected: index === activeIndex }}
              />
            ))}
          </View>
        </>
      )}
      {(loading || loadError) && (
        <View style={styles.statusBadge} accessibilityLiveRegion="polite">
          <Text style={styles.statusText}>
            {loading ? "Loading promotions..." : "Showing CTC collection"}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "center",
    borderRadius: 23,
    marginBottom: 26,
    marginTop: 4,
    overflow: "hidden",
    position: "relative",
  },
  animatedSlide: {
    height: "100%",
    left: 0,
    position: "absolute",
    top: 0,
  },
  slide: {
    backgroundColor: "#EAD8CC",
    borderRadius: 23,
    justifyContent: "center",
    overflow: "hidden",
  },
  backgroundImage: { borderRadius: 23 },
  photoShade: {
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    backgroundColor: "rgba(42, 27, 26, 0.48)",
  },
  artFallback: {
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    alignItems: "flex-end",
    justifyContent: "center",
    paddingRight: 35,
  },
  fallbackHalo: {
    backgroundColor: "#F5E9E0",
    borderRadius: 100,
    height: 150,
    position: "absolute",
    right: 12,
    width: 150,
  },
  fallbackCap: {
    backgroundColor: "#A77E64",
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    height: 19,
    marginBottom: -1,
    width: 30,
    zIndex: 1,
  },
  fallbackBottle: {
    alignItems: "center",
    backgroundColor: "#C9A58D",
    borderColor: "#E4C9B5",
    borderRadius: 13,
    borderWidth: 2,
    height: 117,
    justifyContent: "center",
    width: 71,
  },
  fallbackBottleText: {
    backgroundColor: "#F7E9D8",
    color: "#755248",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  fallbackSparkle: { position: "absolute", right: 4, top: "27%" },
  copy: { marginLeft: 21, zIndex: 2 },
  eyebrow: {
    color: "#F2D4C1",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.6,
    marginBottom: 11,
  },
  title: {
    color: "#FFF9F5",
    fontFamily: "Georgia",
    fontSize: 29,
    fontWeight: "600",
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  description: {
    color: "#F4E7DF",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 9,
    maxWidth: 230,
  },
  cta: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#593D3A",
    borderRadius: 9,
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  ctaText: { color: "#FFF", fontSize: 10, fontWeight: "800" },
  arrow: {
    alignItems: "center",
    backgroundColor: "rgba(60, 39, 37, 0.54)",
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    position: "absolute",
    top: "46%",
    width: 36,
    zIndex: 3,
  },
  previous: { left: 9 },
  next: { right: 9 },
  indicators: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: "rgba(60, 39, 37, 0.43)",
    borderRadius: 12,
    bottom: 12,
    flexDirection: "row",
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    position: "absolute",
    zIndex: 3,
  },
  dot: {
    backgroundColor: "rgba(255, 249, 245, 0.62)",
    borderRadius: 4,
    height: 7,
    width: 7,
  },
  activeDot: { backgroundColor: "#FFF", width: 17 },
  statusBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(60, 39, 37, 0.5)",
    borderRadius: 7,
    bottom: 12,
    left: 13,
    paddingHorizontal: 8,
    paddingVertical: 5,
    position: "absolute",
  },
  statusText: { color: "#FFF", fontSize: 9 },
  fallbackAction: {
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 1,
  },
});
