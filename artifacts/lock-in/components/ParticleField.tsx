import React, { useEffect } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const { width, height } = Dimensions.get("window");

interface ParticleProps {
  index: number;
  color: string;
  size?: number;
  twinkle?: boolean;
}

function Particle({ index, color, size = 2, twinkle = false }: ParticleProps) {
  const x = useSharedValue(Math.random() * width);
  const y = useSharedValue(height + 20);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.5 + Math.random() * 0.8);

  useEffect(() => {
    const duration = 6000 + Math.random() * 7000;
    const delay = index * 300 + Math.random() * 2500;
    const targetX = Math.random() * width;

    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(twinkle ? 1 : 0.7, { duration: 600 }),
          withTiming(twinkle ? 0.2 : 0.3, { duration: duration - 1200 }),
          withTiming(0, { duration: 600 })
        ),
        -1,
        false
      )
    );

    y.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(height + 20, { duration: 0 }),
          withTiming(-30, { duration, easing: Easing.linear })
        ),
        -1,
        false
      )
    );

    x.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(targetX, { duration: 0 }),
          withTiming(targetX + (Math.random() - 0.5) * 80, {
            duration,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        false
      )
    );

    if (twinkle) {
      scale.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(1.8, { duration: 700, easing: Easing.inOut(Easing.quad) }),
            withTiming(0.6, { duration: 700, easing: Easing.inOut(Easing.quad) })
          ),
          -1,
          true
        )
      );
    }
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    position: "absolute" as const,
    left: x.value,
    top: y.value,
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: color,
    ...(twinkle
      ? {
          shadowColor: color,
          shadowOpacity: 0.9,
          shadowRadius: 4,
          shadowOffset: { width: 0, height: 0 },
        }
      : {}),
  }));

  return <Animated.View style={animStyle} />;
}

interface ParticleFieldProps {
  count?: number;
  color?: string;
  particleSize?: number;
  accentColor?: string;
  accentCount?: number;
}

export default function ParticleField({
  count = 18,
  color = "#D4AF37",
  particleSize = 2,
  accentColor = "#00E5FF",
  accentCount = 6,
}: ParticleFieldProps) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: count }, (_, i) => (
        <Particle
          key={`gold-${i}`}
          index={i}
          color={color}
          size={particleSize}
          twinkle={i % 5 === 0}
        />
      ))}
      {Array.from({ length: accentCount }, (_, i) => (
        <Particle
          key={`accent-${i}`}
          index={count + i}
          color={accentColor}
          size={particleSize * 0.7}
          twinkle={i % 2 === 0}
        />
      ))}
    </View>
  );
}
