import React, { useEffect, useRef } from "react";
// @ts-ignore React Native's generated declarations aren't resolved by the current moduleResolution.
import { Animated, Pressable, View, StyleSheet, StyleProp, ViewStyle } from "react-native";

export type FlyingToken = {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  bottleColor: string;
};

// Tactile spring press animation + 300ms anti-double-tap guard
export function PressScaleButton({
  children,
  onPress,
  style,
  containerStyle,
  disabled = false,
  debounceMs = 300,
}: {
  children: React.ReactNode;
  onPress?: (event?: any) => void;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  debounceMs?: number;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const lastTapRef = useRef(0);

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.92,
      useNativeDriver: true,
      speed: 28,
      bounciness: 6,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 22,
      bounciness: 8,
    }).start();
  };

  const handlePress = (event: any) => {
    const now = Date.now();
    if (now - lastTapRef.current < debounceMs) return;
    lastTapRef.current = now;
    onPress?.(event);
  };

  return (
    <Pressable
      disabled={disabled}
      style={containerStyle}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

// Single flying bottle token arcing from the "+" button down into the Cart badge
function FlyingBottleItem({
  token,
  onDone,
}: {
  token: FlyingToken;
  onDone: (id: number) => void;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 620,
      useNativeDriver: true,
    }).start(() => onDone(token.id));
  }, [progress, token.id, onDone]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [token.startX - 18, token.endX - 18],
  });

  const translateY = progress.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [token.startY - 22, Math.min(token.startY, token.endY) - 48, token.endY - 22],
  });

  const scale = progress.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [1.05, 0.9, 0.32],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.85, 1],
    outputRange: [1, 0.95, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.flyingBottleWrap,
        {
          opacity,
          transform: [{ translateX }, { translateY }, { scale }],
        },
      ]}
    >
      <View style={styles.miniCap} />
      <View style={[styles.miniBody, { backgroundColor: token.bottleColor }]} />
    </Animated.View>
  );
}

export function FlyToCartLayer({
  tokens,
  onComplete,
}: {
  tokens: FlyingToken[];
  onComplete: (id: number) => void;
}) {
  if (tokens.length === 0) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {tokens.map((t) => (
        <FlyingBottleItem key={t.id} token={t} onDone={onComplete} />
      ))}
    </View>
  );
}

// Lightweight pulsing skeleton cards while loading on bad/slow connections
export function ProductSkeletonGrid({
  cardWidthPercent,
  count = 4,
}: {
  cardWidthPercent: string;
  count?: number;
}) {
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.95, duration: 750, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.45, duration: 750, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View style={styles.skeletonGrid}>
      {Array.from({ length: count }).map((_, idx) => (
        <Animated.View
          key={idx}
          style={[styles.skeletonCard, { width: cardWidthPercent as any, opacity: pulse }]}
        >
          <View style={styles.skeletonImage} />
          <View style={styles.skeletonInfo}>
            <View style={styles.skeletonLineWide} />
            <View style={styles.skeletonLineMid} />
            <View style={styles.skeletonLineShort} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flyingBottleWrap: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 36,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  miniCap: {
    width: 12,
    height: 8,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: "#2C221E",
  },
  miniBody: {
    width: 28,
    height: 34,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: "#FFF",
  },
  skeletonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  skeletonCard: {
    borderRadius: 14,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#EFE7E2",
    overflow: "hidden",
  },
  skeletonImage: {
    height: 150,
    backgroundColor: "#F3ECE7",
  },
  skeletonInfo: {
    padding: 10,
    gap: 7,
  },
  skeletonLineWide: {
    height: 12,
    width: "78%",
    borderRadius: 6,
    backgroundColor: "#EFE7E2",
  },
  skeletonLineMid: {
    height: 9,
    width: "55%",
    borderRadius: 5,
    backgroundColor: "#F5EFEA",
  },
  skeletonLineShort: {
    height: 11,
    width: "38%",
    borderRadius: 5,
    backgroundColor: "#EADFD8",
    marginTop: 2,
  },
});
