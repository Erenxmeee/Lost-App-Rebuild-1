import React, { useEffect } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import ParticleField from "@/components/ParticleField";

const { width: W, height: H } = Dimensions.get("window");

/**
 * LUXURY BACKGROUND — "Obsidian Marble" environment
 *
 * Layers (back → front):
 *  1. Obsidian / gunmetal base gradient
 *  2. Dark marble with faint champagne-gold veins (SVG)
 *  3. Slow-moving volumetric light sweep
 *  4. Radial vignette (depth)
 *  5. Floating gold dust particles
 *
 * Not a flat black screen — a living, breathing luxury interior.
 */
export default function LuxuryBackground() {
  const sweep = useSharedValue(-0.4);
  const veinPulse = useSharedValue(0.5);

  useEffect(() => {
    sweep.value = withRepeat(
      withSequence(
        withTiming(1.3, { duration: 9000, easing: Easing.inOut(Easing.sin) }),
        withTiming(-0.4, { duration: 0 }),
      ),
      -1,
      false,
    );
    veinPulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 5200, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.4, { duration: 5200, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      true,
    );
  }, []);

  const sweepStyle = useAnimatedStyle(() => {
    const t = sweep.value;
    return {
      transform: [
        { translateX: t * W * 0.9 - W * 0.25 },
        { translateY: t * H * 0.55 - H * 0.1 },
        { rotate: "24deg" },
      ],
    };
  });

  const veinStyle = useAnimatedStyle(() => ({ opacity: veinPulse.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* 1. Base obsidian → gunmetal → charcoal stone gradient */}
      <LinearGradient
        colors={["#0A0908", "#131110", "#1B1917", "#100F0D"]}
        locations={[0, 0.38, 0.68, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* 2. Marble veins + vignette (SVG) */}
      <Animated.View style={[StyleSheet.absoluteFill, veinStyle]}>
        <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <Defs>
            <SvgLinearGradient id="vein1" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#D4AF37" stopOpacity={0} />
              <Stop offset="45%" stopColor="#D4AF37" stopOpacity={0.22} />
              <Stop offset="55%" stopColor="#F4E4B0" stopOpacity={0.28} />
              <Stop offset="100%" stopColor="#D4AF37" stopOpacity={0} />
            </SvgLinearGradient>
            <SvgLinearGradient id="vein2" x1="100%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#8C7226" stopOpacity={0} />
              <Stop offset="50%" stopColor="#B99A3F" stopOpacity={0.14} />
              <Stop offset="100%" stopColor="#8C7226" stopOpacity={0} />
            </SvgLinearGradient>
            <RadialGradient id="vignette" cx="50%" cy="40%" r="75%">
              <Stop offset="0%" stopColor="#000000" stopOpacity={0} />
              <Stop offset="70%" stopColor="#000000" stopOpacity={0.1} />
              <Stop offset="100%" stopColor="#000000" stopOpacity={0.55} />
            </RadialGradient>
          </Defs>

          <Path
            d={`M ${-40} ${H * 0.12} C ${W * 0.25} ${H * 0.02}, ${W * 0.35} ${H * 0.28}, ${W * 0.62} ${H * 0.2} S ${W * 0.95} ${H * 0.05}, ${W + 40} ${H * 0.15}`}
            stroke="url(#vein1)"
            strokeWidth={1.4}
            fill="none"
          />
          <Path
            d={`M ${-40} ${H * 0.52} C ${W * 0.2} ${H * 0.62}, ${W * 0.4} ${H * 0.4}, ${W * 0.58} ${H * 0.5} S ${W * 0.85} ${H * 0.68}, ${W + 40} ${H * 0.58}`}
            stroke="url(#vein1)"
            strokeWidth={0.9}
            fill="none"
          />
          <Path
            d={`M ${-40} ${H * 0.85} C ${W * 0.3} ${H * 0.95}, ${W * 0.45} ${H * 0.72}, ${W * 0.7} ${H * 0.82} S ${W * 0.9} ${H * 0.98}, ${W + 40} ${H * 0.88}`}
            stroke="url(#vein2)"
            strokeWidth={1.1}
            fill="none"
          />

          <Rect x={0} y={0} width={W} height={H} fill="url(#vignette)" />
        </Svg>
      </Animated.View>

      {/* 3. Slow volumetric light sweep */}
      <Animated.View style={[styles.sweepWrap, sweepStyle]}>
        <LinearGradient
          colors={["transparent", "#F0E0A030", "#F0E0A012", "transparent"]}
          locations={[0, 0.45, 0.6, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.3 }}
          style={styles.sweepBeam}
        />
      </Animated.View>

      {/* 4. Floating gold dust */}
      <ParticleField count={10} color="#D4AF37" particleSize={1.6} accentColor="#EDE3C8" accentCount={4} />
    </View>
  );
}

const styles = StyleSheet.create({
  sweepWrap: {
    position: "absolute",
    width: W * 1.8,
    height: H * 0.9,
    top: -H * 0.2,
    left: -W * 0.4,
  },
  sweepBeam: {
    flex: 1,
  },
});
