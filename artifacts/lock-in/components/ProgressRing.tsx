import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
} from "react-native-svg";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressRingProps {
  progress: number;
  size: number;
  strokeWidth: number;
  color: string;
  bgColor: string;
  glowOpacity?: number;
  accentColor?: string;
}

export default function ProgressRing({
  progress,
  size,
  strokeWidth,
  color,
  bgColor,
  glowOpacity = 0.3,
  accentColor = "#00E5FF",
}: ProgressRingProps) {
  const cx = size / 2;
  const cy = size / 2;

  // Outer gold ring
  const outerRadius = (size - strokeWidth * 2) / 2;
  const outerCircumference = 2 * Math.PI * outerRadius;

  // Inner blue accent ring
  const innerRadius = outerRadius - strokeWidth * 3.2;
  const innerCircumference = 2 * Math.PI * innerRadius;

  const strokeOffset = useSharedValue(outerCircumference);
  const innerOffset = useSharedValue(innerCircumference * 0.15);
  const glowOpacityVal = useSharedValue(glowOpacity);

  useEffect(() => {
    const target =
      outerCircumference *
      (1 - Math.max(0, Math.min(100, progress)) / 100);
    strokeOffset.value = withTiming(target, {
      duration: 1800,
      easing: Easing.out(Easing.cubic),
    });

    // Inner accent ring fills ~85% (inverse feel)
    const innerTarget = innerCircumference * (1 - (progress / 100) * 0.85);
    innerOffset.value = withDelay(
      200,
      withTiming(innerTarget, { duration: 1800, easing: Easing.out(Easing.cubic) })
    );

    // Pulse glow
    glowOpacityVal.value = withRepeat(
      withSequence(
        withTiming(glowOpacity * 2.2, { duration: 2200 }),
        withTiming(glowOpacity * 0.6, { duration: 2200 })
      ),
      -1,
      true
    );
  }, [progress, outerCircumference, innerCircumference]);

  const outerAnimatedProps = useAnimatedProps(() => ({
    strokeDashoffset: strokeOffset.value,
  }));

  const innerAnimatedProps = useAnimatedProps(() => ({
    strokeDashoffset: innerOffset.value,
  }));

  const glowAnimatedProps = useAnimatedProps(() => ({
    fillOpacity: glowOpacityVal.value,
  }));

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={color} stopOpacity={glowOpacity * 1.5} />
            <Stop offset="60%" stopColor={color} stopOpacity={glowOpacity * 0.4} />
            <Stop offset="100%" stopColor={color} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="blueGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={accentColor} stopOpacity={0.05} />
            <Stop offset="100%" stopColor={accentColor} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFF8C0" stopOpacity={1} />
            <Stop offset="50%" stopColor={color} stopOpacity={1} />
            <Stop offset="100%" stopColor="#9A7B0A" stopOpacity={1} />
          </LinearGradient>
        </Defs>

        {/* Outer ambient glow disk */}
        <AnimatedCircle
          cx={cx}
          cy={cy}
          r={outerRadius + strokeWidth * 1.2}
          fill="url(#goldGlow)"
          animatedProps={glowAnimatedProps}
        />

        {/* Blue center glow */}
        <Circle
          cx={cx}
          cy={cy}
          r={innerRadius - strokeWidth}
          fill="url(#blueGlow)"
        />

        {/* Outer track */}
        <Circle
          cx={cx}
          cy={cy}
          r={outerRadius}
          stroke={bgColor}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Inner track */}
        <Circle
          cx={cx}
          cy={cy}
          r={innerRadius}
          stroke="#0E1A1A"
          strokeWidth={strokeWidth * 0.55}
          fill="none"
        />

        {/* Inner accent arc (blue) */}
        <AnimatedCircle
          cx={cx}
          cy={cy}
          r={innerRadius}
          stroke={accentColor}
          strokeWidth={strokeWidth * 0.55}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={innerCircumference}
          animatedProps={innerAnimatedProps}
          transform={`rotate(-90, ${cx}, ${cy})`}
          strokeOpacity={0.7}
        />

        {/* Outer gold arc */}
        <AnimatedCircle
          cx={cx}
          cy={cy}
          r={outerRadius}
          stroke="url(#arcGrad)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={outerCircumference}
          animatedProps={outerAnimatedProps}
          transform={`rotate(-90, ${cx}, ${cy})`}
        />

        {/* Tick marks at 25% intervals */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
          const rad = (angle * Math.PI) / 180;
          const tickOuter = outerRadius + strokeWidth * 0.5;
          const tickInner = outerRadius - strokeWidth * 0.5;
          return (
            <Circle
              key={angle}
              cx={cx + tickOuter * Math.cos(rad)}
              cy={cy + tickOuter * Math.sin(rad)}
              r={1}
              fill="#D4AF3740"
            />
          );
        })}
      </Svg>
    </View>
  );
}
