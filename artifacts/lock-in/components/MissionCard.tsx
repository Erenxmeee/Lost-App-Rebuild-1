import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Reanimated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useApp } from "@/context/AppContext";
import type { Goal } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_COLORS: Record<string, string> = {
  trading:    "#00C896",   // emerald
  body:       "#A78BFA",   // lavender
  spirit:     "#F0C040",   // champagne gold
  discipline: "#F472B6",   // blush rose
};

interface GoalConfig {
  parse: (current: string) => number;
  format: (val: number) => string;
  step: number;
  min: number;
  max: number;
  computeProgress: (val: number) => number;
  unit: string;
  inverted?: boolean;
}

const GOAL_CONFIGS: Record<string, GoalConfig> = {
  "1": { parse: (c) => parseInt(c) || 0, format: (v) => String(v), step: 1, min: 0, max: 15, computeProgress: (v) => Math.round((v / 15) * 100), unit: "accounts" },
  "2": { parse: (c) => parseFloat(c) || 0, format: (v) => `${v.toFixed(1)}h`, step: 0.5, min: 0, max: 360, computeProgress: (v) => Math.round((v / 360) * 100), unit: "hours" },
  "3": { parse: (c) => parseFloat(c) || 0, format: (v) => `${v.toFixed(1)} kg`, step: 0.5, min: 40, max: 150, computeProgress: (v) => { const s = 75, t = 60; return Math.min(100, Math.max(0, Math.round(((s - v) / (s - t)) * 100))); }, unit: "kg", inverted: true },
  "4": { parse: (c) => parseInt(c) || 0, format: (v) => `${v}%`, step: 5, min: 0, max: 100, computeProgress: (v) => v, unit: "%" },
  "5": { parse: (c) => parseInt(c) || 0, format: (v) => String(v), step: 1, min: 0, max: 180, computeProgress: (v) => Math.round((v / 180) * 100), unit: "days" },
  "6": { parse: (c) => parseInt(c) || 0, format: (v) => String(v), step: 1, min: 0, max: 180, computeProgress: (v) => Math.round((v / 180) * 100), unit: "days" },
  "7": { parse: (c) => parseInt(c) || 0, format: (v) => String(v), step: 1, min: 0, max: 180, computeProgress: (v) => Math.round((v / 180) * 100), unit: "days" },
  "8": { parse: (c) => parseInt(c) || 0, format: (v) => String(v), step: 1, min: 0, max: 360, computeProgress: (v) => Math.round((v / 360) * 100), unit: "nights" },
  "9": { parse: (c) => { const m = c.match(/^(\d+)/); return m ? parseInt(m[1]!) : 0; }, format: (v) => `${Math.min(v, 5)}/5`, step: 1, min: 0, max: 5, computeProgress: (v) => Math.round((Math.min(v, 5) / 5) * 100), unit: "prayers" },
  "10": { parse: (c) => parseInt(c) || 0, format: (v) => String(v), step: 1, min: 0, max: 180, computeProgress: (v) => Math.round((v / 180) * 100), unit: "days" },
};

function fallbackConfig(goal: Goal): GoalConfig {
  const maxNum = parseFloat(goal.target.replace(/[^0-9.]/g, "")) || 100;
  return {
    parse: (c) => parseFloat(c.replace(/[^0-9.]/g, "")) || 0,
    format: (v) => String(Math.round(v)),
    step: 1, min: 0, max: maxNum,
    computeProgress: (v) => Math.min(100, Math.round((v / maxNum) * 100)),
    unit: "",
  };
}

function ProgressBar({ progress, color }: { progress: number; color: string }) {
  const width = useSharedValue(0);
  useEffect(() => {
    width.value = withTiming(progress, { duration: 1200, easing: Easing.out(Easing.cubic) });
  }, [progress]);
  const animStyle = useAnimatedStyle(() => ({ width: `${width.value}%` }));
  return (
    <View style={styles.trackOuter}>
      <Reanimated.View style={[styles.trackInner, animStyle, { backgroundColor: color }]} />
    </View>
  );
}

export default function MissionCard({ goal }: { goal: Goal }) {
  const { updateGoalCurrent } = useApp();
  const colors   = useColors();
  const catColor = CATEGORY_COLORS[goal.category] ?? "#F0C040";
  const config   = GOAL_CONFIGS[goal.id] ?? fallbackConfig(goal);
  const [expanded, setExpanded] = useState(false);
  const [inputVal, setInputVal] = useState(() => config.parse(goal.current));
  const expandAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => { setInputVal(config.parse(goal.current)); }, [goal.current]);
  useEffect(() => {
    Animated.timing(expandAnim, { toValue: expanded ? 1 : 0, duration: 280, useNativeDriver: false }).start();
  }, [expanded]);

  const expandHeight = expandAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 140] });

  const iconMap: Record<string, string> = {
    briefcase: "briefcase", clock: "clock", activity: "activity", sun: "sun",
    droplet: "droplet", zap: "zap", shield: "shield", moon: "moon", star: "star", sunset: "sunset",
  };
  const iconName = (iconMap[goal.icon] ?? "circle") as React.ComponentProps<typeof Feather>["name"];

  function adjust(delta: number) {
    const next = Math.min(config.max, Math.max(config.min, parseFloat((inputVal + delta * config.step).toFixed(2))));
    setInputVal(next);
  }
  function onSave() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateGoalCurrent(goal.id, config.format(inputVal), config.computeProgress(inputVal));
    setExpanded(false);
  }

  const displayProgress = config.computeProgress(inputVal);

  return (
    <View style={[styles.card, { backgroundColor: "#0F0F1C", borderColor: catColor + "30", borderLeftColor: catColor, shadowColor: catColor }]}>
      <Pressable
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setExpanded((e) => !e); }}
        style={styles.header}
      >
        <View style={[styles.iconWrap, { backgroundColor: catColor + "20" }]}>
          <Feather name={iconName} size={15} color={catColor} />
        </View>
        <View style={styles.titleWrap}>
          <Text style={[styles.title, { color: colors.foreground }]}>{goal.title}</Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>{goal.current} / {goal.target}</Text>
        </View>
        <View style={styles.rightWrap}>
          <Text style={[styles.pct, { color: catColor }]}>{goal.progress}%</Text>
          {goal.streak > 0 && (
            <View style={styles.streakRow}>
              <Feather name="zap" size={9} color="#F0C040" />
              <Text style={[styles.streak, { color: "#F0C040" }]}>{goal.streak}d</Text>
            </View>
          )}
          <View style={[styles.logBadge, { borderColor: catColor + "50", backgroundColor: "#13131F" }]}>
            <Feather name={expanded ? "chevron-up" : "edit-2"} size={11} color={catColor} />
            <Text style={[styles.logBadgeText, { color: catColor }]}>{expanded ? "CLOSE" : "LOG"}</Text>
          </View>
        </View>
      </Pressable>

      <ProgressBar progress={goal.progress} color={catColor} />

      <Animated.View style={[styles.expandWrap, { height: expandHeight, overflow: "hidden" }]}>
        <View style={[styles.expandInner, { borderColor: catColor + "25" }]}>
          <LinearGradient colors={[catColor + "12", "#080810"]} style={StyleSheet.absoluteFill} />
          <Text style={[styles.expandLabel, { color: catColor }]}>LOG PROGRESS</Text>
          <View style={styles.stepperRow}>
            <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); adjust(-1); }}
              style={[styles.stepBtn, { borderColor: catColor + "50", backgroundColor: "#0F0F1C" }]}>
              <Feather name="minus" size={16} color={catColor} />
            </Pressable>
            <View style={styles.stepCenter}>
              <TextInput
                value={String(inputVal)}
                onChangeText={(t) => { const n = parseFloat(t); if (!isNaN(n)) setInputVal(n); }}
                keyboardType="decimal-pad"
                style={[styles.stepInput, { color: catColor }]}
                selectTextOnFocus
              />
              <Text style={[styles.stepUnit, { color: colors.mutedForeground }]}>{config.unit}</Text>
            </View>
            <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); adjust(1); }}
              style={[styles.stepBtn, { borderColor: catColor + "50", backgroundColor: "#0F0F1C" }]}>
              <Feather name="plus" size={16} color={catColor} />
            </Pressable>
          </View>
          <View style={styles.previewRow}>
            <Text style={[styles.previewLabel, { color: colors.mutedForeground }]}>New progress:</Text>
            <Text style={[styles.previewVal, { color: catColor }]}>{displayProgress}%</Text>
            <Pressable onPress={onSave} style={[styles.saveBtn, { backgroundColor: catColor }]}>
              <Feather name="check" size={13} color="#080810" />
              <Text style={styles.saveBtnText}>SAVE</Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, borderLeftWidth: 3, padding: 14, marginBottom: 10, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  iconWrap: { width: 34, height: 34, borderRadius: 8, alignItems: "center", justifyContent: "center", marginRight: 10 },
  titleWrap: { flex: 1 },
  title:     { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  sub:       { fontSize: 11, fontFamily: "Inter_400Regular" },
  rightWrap: { alignItems: "flex-end", gap: 4 },
  pct:       { fontSize: 15, fontFamily: "Inter_700Bold" },
  streakRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  streak:    { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  logBadge:  { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, borderWidth: 1 },
  logBadgeText: { fontSize: 8, fontFamily: "Inter_700Bold", letterSpacing: 0.8 },
  trackOuter: { height: 3, borderRadius: 2, backgroundColor: "#1E1E35", overflow: "hidden" },
  trackInner: { height: 3, borderRadius: 2 },
  expandWrap:  {},
  expandInner: { marginTop: 12, borderRadius: 12, borderWidth: 1, padding: 14, overflow: "hidden" },
  expandLabel: { fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 2.5, marginBottom: 12 },
  stepperRow:  { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  stepBtn:     { width: 44, height: 44, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  stepCenter:  { flex: 1, alignItems: "center" },
  stepInput:   { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -1, textAlign: "center" },
  stepUnit:    { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: -4 },
  previewRow:  { flexDirection: "row", alignItems: "center", gap: 8 },
  previewLabel:{ fontSize: 11, fontFamily: "Inter_400Regular", flex: 1 },
  previewVal:  { fontSize: 15, fontFamily: "Inter_700Bold" },
  saveBtn:     { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  saveBtnText: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#080810", letterSpacing: 1 },
});
