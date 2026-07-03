import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient as SvgGrad, Polyline, Stop, Circle } from "react-native-svg";
import LuxuryBackground from "@/components/LuxuryBackground";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const GOLD   = "#F0C040";
const EMERALD= "#00C896";
const VIOLET = "#A78BFA";
const GREEN  = "#34D399";

const DAYS_FULL  = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const DAYS_SHORT = ["M",   "T",   "W",   "T",   "F",   "S",   "S"];

function WeightChart({ history }: { history: { date: string; weight: number }[] }) {
  if (history.length < 2) {
    return (
      <View style={styles.chartEmpty}>
        <Feather name="trending-down" size={24} color="#1E1E35" />
        <Text style={styles.chartEmptyText}>Log weight to see your journey</Text>
      </View>
    );
  }
  const W   = 280;
  const H   = 80;
  const pad = 10;
  const weights = history.map((h) => h.weight);
  const minW    = Math.min(...weights) - 1;
  const maxW    = Math.max(...weights) + 1;
  const range   = maxW - minW;
  const points  = history.map((h, i) => {
    const x = pad + (i / (history.length - 1)) * (W - pad * 2);
    const y = H - pad - ((h.weight - minW) / range) * (H - pad * 2);
    return `${x},${y}`;
  });
  return (
    <View style={{ height: H + 20, marginHorizontal: -4 }}>
      <Svg width="100%" height={H + 20} viewBox={`0 0 ${W} ${H + 20}`}>
        <Defs>
          <SvgGrad id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={VIOLET} />
            <Stop offset="1" stopColor={GOLD} />
          </SvgGrad>
        </Defs>
        <Polyline
          points={points.join(" ")}
          stroke="url(#lineGrad)"
          strokeWidth={2.5} fill="none"
          strokeLinecap="round" strokeLinejoin="round"
        />
        {history.map((h, i) => {
          const x = pad + (i / (history.length - 1)) * (W - pad * 2);
          const y = H - pad - ((h.weight - minW) / range) * (H - pad * 2);
          const isLast = i === history.length - 1;
          return (
            <Circle key={i} cx={x} cy={y} r={isLast ? 5 : 3}
              fill={isLast ? GOLD : VIOLET}
              stroke={isLast ? "#080810" : "none"} strokeWidth={2}
            />
          );
        })}
      </Svg>
      <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: pad, marginTop: -8 }}>
        {history.slice(-5).map((h, i) => (
          <Text key={i} style={{ fontSize: 8, fontFamily: "Inter_400Regular", color: "#3A3A55" }}>{h.date}</Text>
        ))}
      </View>
    </View>
  );
}

function StreakFire({ streak }: { streak: number }) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(scale, { toValue: 1.12, duration: 900, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1,    duration: 900, useNativeDriver: true }),
    ])).start();
  }, []);
  return (
    <Animated.View style={[styles.streakFire, { transform: [{ scale }] }]}>
      <LinearGradient colors={["#FF6B35", GOLD]} style={styles.streakFireGrad}>
        <Feather name="zap" size={18} color="#080810" />
      </LinearGradient>
      <Text style={[styles.streakNum, { color: GOLD }]}>{streak}</Text>
    </Animated.View>
  );
}

export default function BodyScreen() {
  const { data, toggleExercise, updateWeight } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bs     = data.bodyStats;
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const safeStart   = bs.startWeight   || 75;
  const safeCurrent = bs.currentWeight || safeStart;
  const safeTarget  = bs.targetWeight  || 60;
  const weightLost  = Math.max(0, safeStart - safeCurrent).toFixed(1);
  const weightLeft  = Math.max(0, safeCurrent - safeTarget).toFixed(1);
  const weightProgress = safeStart !== safeTarget
    ? Math.min(100, Math.max(0, Math.round(((safeStart - safeCurrent) / (safeStart - safeTarget)) * 100)))
    : 0;

  const workoutsThisWeek = (bs.weeklyWorkouts ?? []).filter(Boolean).length;
  const progressAnim     = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, { toValue: weightProgress, duration: 1400, useNativeDriver: false }).start();
  }, [weightProgress]);

  const progressWidth = progressAnim.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] });

  function onToggle(i: number) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleExercise(i);
  }
  function adjustWeight(delta: number) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateWeight(Math.round((safeCurrent + delta) * 10) / 10);
  }

  return (
    <View style={[styles.root, { backgroundColor: "#0A0908" }]}>
      <LuxuryBackground />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {Array.from({ length: 28 }, (_, i) => (
          <View key={i} style={[styles.scanLine, { top: i * 34 }]} />
        ))}
      </View>
      <View style={styles.bgGlow} pointerEvents="none" />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.screenLabel, { color: colors.mutedForeground }]}>PHYSICAL</Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>Body Transformation</Text>
          </View>
          <StreakFire streak={bs.exerciseStreak} />
        </View>

        {/* QUICK STATS */}
        <View style={styles.quickRow}>
          {[
            { icon: "trending-down", label: "KG LOST",  value: `-${weightLost}`, color: VIOLET,  grad: ["#160A2E", "#080810"] as [string,string] },
            { icon: "target",        label: "KG TO GO",  value: weightLeft,       color: EMERALD, grad: ["#001E16", "#080810"] as [string,string] },
            { icon: "activity",      label: "SESSIONS",  value: String(workoutsThisWeek), color: GREEN, grad: ["#001A10", "#080810"] as [string,string] },
          ].map((s) => (
            <View key={s.label} style={[styles.quickCard, { borderColor: s.color + "30" }]}>
              <LinearGradient colors={s.grad} style={StyleSheet.absoluteFill} />
              <Feather name={s.icon as any} size={13} color={s.color} />
              <Text style={[styles.quickVal, { color: s.color }]}>{s.value}</Text>
              <Text style={[styles.quickLbl, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* WEIGHT HERO */}
        <View style={[styles.heroCard, { borderColor: GOLD + "35" }]}>
          <LinearGradient colors={["#1C1400", "#0F0F1C", "#080810"]} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={[GOLD, "#9A7828"]} style={styles.heroAccent} />
          <View style={styles.heroBody}>
            <View>
              <Text style={[styles.heroLabel, { color: colors.mutedForeground }]}>CURRENT WEIGHT</Text>
              <View style={styles.heroValRow}>
                <Text style={[styles.heroVal, { color: colors.foreground }]}>{safeCurrent}</Text>
                <Text style={[styles.heroUnit, { color: GOLD }]}>kg</Text>
              </View>
              <Text style={[styles.heroTarget, { color: colors.mutedForeground }]}>Target: {safeTarget} kg</Text>
            </View>
            <View style={styles.weightControls}>
              <Pressable onPress={() => adjustWeight(-0.1)} style={[styles.wBtn, { borderColor: "#1E1E35", backgroundColor: "#0C0C18" }]}>
                <Feather name="minus" size={18} color={colors.foreground} />
              </Pressable>
              <View style={[styles.wPct, { borderColor: GOLD + "40", backgroundColor: "#0C0C18" }]}>
                <Text style={[styles.wPctVal, { color: GOLD }]}>{weightProgress}%</Text>
              </View>
              <Pressable onPress={() => adjustWeight(0.1)} style={[styles.wBtn, { borderColor: GOLD + "50", backgroundColor: "#141008" }]}>
                <Feather name="plus" size={18} color={GOLD} />
              </Pressable>
            </View>
          </View>
          <View style={styles.progressRow}>
            <Text style={[styles.progressStart, { color: colors.mutedForeground }]}>{safeStart}kg</Text>
            <View style={[styles.progressTrack, { backgroundColor: "#1A1A2C" }]}>
              <Animated.View style={{ width: progressWidth, height: "100%", borderRadius: 4, overflow: "hidden" }}>
                <LinearGradient colors={[VIOLET, EMERALD, GOLD]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
              </Animated.View>
              <View style={[styles.targetMarker, { right: 0 }]}>
                <View style={[styles.targetLine, { backgroundColor: GOLD + "60" }]} />
              </View>
            </View>
            <Text style={[styles.progressEnd, { color: GOLD }]}>{safeTarget}kg</Text>
          </View>
        </View>

        {/* WEIGHT CHART */}
        <View style={[styles.chartCard, { borderColor: VIOLET + "30" }]}>
          <LinearGradient colors={["#160A2E", "#080810"]} style={StyleSheet.absoluteFill} />
          <View style={styles.chartHeader}>
            <Feather name="trending-down" size={12} color={VIOLET} />
            <Text style={[styles.chartTitle, { color: VIOLET }]}>WEIGHT JOURNEY</Text>
          </View>
          <WeightChart history={bs.weightHistory ?? []} />
        </View>

        {/* TRAINING WEEK */}
        <View style={[styles.weekCard, { borderColor: GREEN + "30" }]}>
          <LinearGradient colors={["#001A10", "#080810"]} style={StyleSheet.absoluteFill} />
          <View style={styles.weekHeader}>
            <View>
              <Text style={[styles.weekLabel, { color: colors.mutedForeground }]}>THIS WEEK'S TRAINING</Text>
              <Text style={[styles.weekCount, { color: GREEN }]}>{workoutsThisWeek} / 7 sessions</Text>
            </View>
            <View style={[styles.weekBadge, { borderColor: GREEN + "40" }]}>
              <LinearGradient colors={["#001A10", "#080810"]} style={StyleSheet.absoluteFill} />
              <Text style={[styles.weekBadgePct, { color: GREEN }]}>{Math.round((workoutsThisWeek / 7) * 100)}%</Text>
            </View>
          </View>
          <View style={styles.weekRow}>
            {DAYS_FULL.map((day, i) => {
              const done = bs.weeklyWorkouts?.[i] ?? false;
              return (
                <Pressable key={i} onPress={() => onToggle(i)} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.8 : 1 })}>
                  <View style={[styles.dayBtn, { borderColor: done ? GREEN + "60" : "#1E1E35", backgroundColor: done ? "#001A10" : "#0F0F1C" }]}>
                    {done && <LinearGradient colors={[GREEN + "20", "#080810"]} style={StyleSheet.absoluteFill} />}
                    <View style={[styles.dayIcon, { backgroundColor: done ? GREEN : "#1A1A2E" }]}>
                      <Feather name={done ? "check" : "circle"} size={10} color={done ? "#080810" : "#3A3A55"} />
                    </View>
                    <Text style={[styles.dayBtnDay, { color: done ? GREEN : "#3A3A55" }]}>{DAYS_SHORT[i]}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* BODY VITALS */}
        <View style={styles.vitalsRow}>
          {[
            { icon: "zap",          label: "STREAK",   value: String(bs.exerciseStreak), sub: "days", color: GOLD },
            { icon: "target",       label: "TARGET",   value: String(safeTarget),        sub: "kg",   color: EMERALD },
            { icon: "trending-down",label: "LOST",     value: `-${weightLost}`,          sub: "kg",   color: VIOLET },
            { icon: "activity",     label: "PROGRESS", value: `${weightProgress}%`,       sub: "done", color: GREEN },
          ].map((v) => (
            <View key={v.label} style={[styles.vitalCard, { borderColor: v.color + "25" }]}>
              <LinearGradient colors={[v.color + "10", "#080810"]} style={StyleSheet.absoluteFill} />
              <Feather name={v.icon as any} size={12} color={v.color} />
              <Text style={[styles.vitalVal, { color: v.color }]}>{v.value}</Text>
              <Text style={[styles.vitalSub, { color: "#3A3A55" }]}>{v.sub}</Text>
              <Text style={[styles.vitalLabel, { color: colors.mutedForeground }]}>{v.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scanLine: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: "#A78BFA", opacity: 0.012 },
  bgGlow: { position: "absolute", top: 60, alignSelf: "center", width: 300, height: 300, borderRadius: 150, backgroundColor: "#A78BFA08" },
  scroll: { paddingHorizontal: 20 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  screenLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 3, marginBottom: 3 },
  screenTitle: { fontSize: 24, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  streakFire: { alignItems: "center", gap: 4 },
  streakFireGrad: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  streakNum: { fontSize: 15, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  quickRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  quickCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 12, alignItems: "center", gap: 5, overflow: "hidden" },
  quickVal: { fontSize: 19, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  quickLbl: { fontSize: 7, fontFamily: "Inter_700Bold", letterSpacing: 1.2, textAlign: "center" },
  heroCard: { borderRadius: 18, borderWidth: 1, overflow: "hidden", marginBottom: 14, flexDirection: "row" },
  heroAccent: { width: 4 },
  heroBody: { flex: 1, padding: 18, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heroLabel: { fontSize: 8.5, fontFamily: "Inter_500Medium", letterSpacing: 1.5, marginBottom: 4 },
  heroValRow: { flexDirection: "row", alignItems: "baseline", gap: 5 },
  heroVal: { fontSize: 52, fontFamily: "Inter_700Bold", letterSpacing: -3, lineHeight: 56 },
  heroUnit: { fontSize: 20, fontFamily: "Inter_700Bold" },
  heroTarget: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  weightControls: { alignItems: "center", gap: 8 },
  wBtn: { width: 44, height: 44, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  wPct: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6 },
  wPctVal: { fontSize: 14, fontFamily: "Inter_700Bold" },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 22, paddingBottom: 16 },
  progressStart: { fontSize: 9, fontFamily: "Inter_500Medium", minWidth: 30 },
  progressTrack: { flex: 1, height: 6, borderRadius: 4, overflow: "hidden", position: "relative" },
  targetMarker: { position: "absolute", top: 0, bottom: 0, width: 2, alignItems: "center" },
  targetLine: { flex: 1, width: 1 },
  progressEnd: { fontSize: 9, fontFamily: "Inter_700Bold", minWidth: 30, textAlign: "right" },
  chartCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14, overflow: "hidden" },
  chartHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  chartTitle: { fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 2.5 },
  chartEmpty: { alignItems: "center", paddingVertical: 24, gap: 8 },
  chartEmptyText: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#2A2A3A" },
  weekCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14, overflow: "hidden" },
  weekHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  weekLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 2, marginBottom: 3 },
  weekCount: { fontSize: 18, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  weekBadge: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, overflow: "hidden", alignItems: "center" },
  weekBadgePct: { fontSize: 18, fontFamily: "Inter_700Bold" },
  weekRow: { flexDirection: "row", gap: 5 },
  dayBtn: { borderRadius: 10, borderWidth: 1, paddingVertical: 12, alignItems: "center", gap: 5, overflow: "hidden" },
  dayIcon: { width: 22, height: 22, borderRadius: 6, alignItems: "center", justifyContent: "center" },
  dayBtnDay: { fontSize: 8, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  vitalsRow: { flexDirection: "row", gap: 8 },
  vitalCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 12, alignItems: "center", gap: 3, overflow: "hidden" },
  vitalVal: { fontSize: 16, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  vitalSub: { fontSize: 8, fontFamily: "Inter_400Regular" },
  vitalLabel: { fontSize: 7, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, textAlign: "center" },
});
