import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ParticleField from "@/components/ParticleField";
import ProgressRing from "@/components/ProgressRing";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const GOLD   = "#F0C040";
const EMERALD= "#00C896";
const VIOLET = "#A78BFA";

const QUOTES = [
  "Every day you don't quit, you become more dangerous.",
  "The man you're becoming doesn't recognise who you used to be.",
  "Discipline is the bridge between goals and accomplishment.",
  "You are in a war. Win every single day.",
  "The Final Charge...",
];

function useSlideIn(delay: number) {
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity,    { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);
  return { opacity, transform: [{ translateY }] };
}

export default function MissionControl() {
  const { data } = useApp();
  const colors    = useColors();
  const insets    = useSafeAreaInsets();
  const topPad    = Platform.OS === "web" ? 67 : insets.top;

  const progress   = (data.currentDay / data.totalDays) * 100;
  const daysLeft   = data.totalDays - data.currentDay;
  const quote      = QUOTES[data.currentDay % QUOTES.length] ?? QUOTES[0]!;
  const displayName= (data.userName || "WARRIOR").toUpperCase();

  // Derived live from journal entries — updates instantly on any trade/journal/PnL change.
  const journalPnl   = data.journalEntries.reduce((s, e) => s + e.pnl, 0);
  const journalWins   = data.journalEntries.filter((e) => e.result === "win").length;
  const journalTotal  = data.journalEntries.length;
  const journalWinRate= journalTotal > 0 ? Math.round((journalWins / journalTotal) * 100) : 0;

  const glowAnim   = useRef(new Animated.Value(0)).current;
  const dotPulse   = useRef(new Animated.Value(1)).current;
  const ringScale  = useRef(new Animated.Value(0.88)).current;

  const headerAnim  = useSlideIn(80);
  const ringAnim    = useSlideIn(160);
  const countAnim   = useSlideIn(260);
  const statsAnim   = useSlideIn(340);
  const quoteAnim   = useSlideIn(420);
  const actionsAnim = useSlideIn(500);

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(glowAnim, { toValue: 1, duration: 2800, useNativeDriver: true }),
      Animated.timing(glowAnim, { toValue: 0, duration: 2800, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(dotPulse, { toValue: 1.7, duration: 700, useNativeDriver: true }),
      Animated.timing(dotPulse, { toValue: 1,   duration: 700, useNativeDriver: true }),
    ])).start();
    Animated.spring(ringScale, { toValue: 1, delay: 180, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, []);

  const glowOp  = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.28] });
  const glow2Op = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.18] });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ParticleField count={16} color={GOLD} particleSize={1.8} accentColor={EMERALD} accentCount={7} />

      {/* Scanlines */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {Array.from({ length: 26 }, (_, i) => (
          <View key={i} style={[styles.scanLine, { top: i * 36 }]} />
        ))}
      </View>

      {/* Ambient glows */}
      <Animated.View style={[styles.bgGlow1, { opacity: glowOp }]} />
      <Animated.View style={[styles.bgGlow2, { opacity: glow2Op }]} />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <Animated.View style={[styles.headerRow, headerAnim]}>
          <View>
            <Text style={[styles.greetLabel, { color: colors.mutedForeground }]}>MISSION CONTROL</Text>
            <Text style={[styles.nameLabel, { color: colors.foreground }]}>{displayName}</Text>
          </View>
          <Pressable style={[styles.statusBadge, { backgroundColor: "#0F0F1C", borderColor: EMERALD + "35" }]}>
            <Animated.View style={[styles.statusDot, { backgroundColor: EMERALD, transform: [{ scale: dotPulse }] }]} />
            <Text style={[styles.statusText, { color: EMERALD }]}>ACTIVE</Text>
          </Pressable>
        </Animated.View>

        {/* RING */}
        <Animated.View style={[styles.ringSection, ringAnim]}>
          <Animated.View style={[styles.ringGlow, { opacity: glowOp }]} />
          <Animated.View style={[styles.ringGlow2, { opacity: glow2Op }]} />
          <Animated.View style={{ transform: [{ scale: ringScale }] }}>
            <ProgressRing progress={progress} size={252} strokeWidth={10} color={GOLD} bgColor="#14142A" glowOpacity={0.22} accentColor={EMERALD} />
          </Animated.View>
          <View style={styles.ringInner}>
            <Text style={[styles.dayNum, { color: GOLD }]}>{data.currentDay}</Text>
            <Text style={[styles.dayOf, { color: colors.mutedForeground }]}>/ {data.totalDays}</Text>
            <Text style={[styles.dayLabel, { color: "#3A3A55" }]}>DAYS</Text>
          </View>
        </Animated.View>

        {/* COUNTDOWN */}
        <Animated.View style={[styles.countdownWrap, countAnim]}>
          <Text style={[styles.countdownNum, { color: EMERALD }]}>{daysLeft}</Text>
          <Text style={[styles.countdownLabel, { color: colors.mutedForeground }]}>DAYS REMAINING</Text>
          <View style={styles.progressRow}>
            <View style={[styles.progressTrack, { backgroundColor: "#1A1A2C" }]}>
              <LinearGradient
                colors={["#9A7828", GOLD, "#F5D060", GOLD, "#9A7828"]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${Math.max(progress, 1)}%` }]}
              />
            </View>
            <Text style={[styles.progressPct, { color: GOLD }]}>{Math.round(progress)}%</Text>
          </View>
        </Animated.View>

        {/* STATS CARDS */}
        <Animated.View style={[styles.statsRow, statsAnim]}>
          {[
            { icon: "zap",          color: GOLD,    grads: ["#1C1600", "#0C0C14"] as [string,string], val: String(data.streak),              lbl: "STREAK" },
            { icon: "bar-chart-2",  color: EMERALD,  grads: ["#001A12", "#0C0C14"] as [string,string], val: `${data.consistencyScore}%`,       lbl: "CONSISTENCY" },
            { icon: "trending-up",  color: VIOLET,  grads: ["#130A24", "#0C0C14"] as [string,string], val: `${Math.round(progress)}%`,        lbl: "COMPLETE" },
          ].map((s) => (
            <View key={s.lbl} style={[styles.statCard, { borderColor: s.color + "28" }]}>
              <LinearGradient colors={s.grads} style={styles.statGrad}>
                <Feather name={s.icon as any} size={13} color={s.color} />
                <Text style={[styles.statVal, { color: colors.foreground }]}>{s.val}</Text>
                <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>{s.lbl}</Text>
              </LinearGradient>
            </View>
          ))}
        </Animated.View>

        {/* LIVE DATA STRIP */}
        <Animated.View style={[styles.liveStrip, statsAnim, { borderColor: "#1E1E35" }]}>
          <LinearGradient colors={["#0F0F1C", "#080810"]} style={StyleSheet.absoluteFill} />
          <View style={styles.liveItem}>
            <Text style={[styles.liveVal, { color: GOLD }]}>{data.tradeStats.winRate}%</Text>
            <Text style={[styles.liveLbl, { color: colors.mutedForeground }]}>WIN RATE</Text>
          </View>
          <View style={[styles.liveDivider, { backgroundColor: "#1E1E35" }]} />
          <View style={styles.liveItem}>
            <Text style={[styles.liveVal, { color: EMERALD }]}>{data.tradeStats.totalTrades}</Text>
            <Text style={[styles.liveLbl, { color: colors.mutedForeground }]}>TRADES</Text>
          </View>
          <View style={[styles.liveDivider, { backgroundColor: "#1E1E35" }]} />
          <View style={styles.liveItem}>
            <Text style={[styles.liveVal, { color: VIOLET }]}>{data.tradeStats.profitFactor > 0 ? `${data.tradeStats.profitFactor}x` : "—"}</Text>
            <Text style={[styles.liveLbl, { color: colors.mutedForeground }]}>PROFIT FACTOR</Text>
          </View>
          <View style={[styles.liveDivider, { backgroundColor: "#1E1E35" }]} />
          <View style={styles.liveItem}>
            <Text style={[styles.liveVal, { color: GOLD }]}>{data.tradeStats.fundedAccounts}</Text>
            <Text style={[styles.liveLbl, { color: colors.mutedForeground }]}>FUNDED</Text>
          </View>
        </Animated.View>

        {/* JOURNAL PnL STRIP — reflects trade journal instantly */}
        {journalTotal > 0 && (
          <Animated.View style={[styles.liveStrip, statsAnim, { borderColor: journalPnl >= 0 ? EMERALD + "35" : "#EF444435" }]}>
            <LinearGradient colors={journalPnl >= 0 ? ["#001E16", "#080810"] : ["#2C0E0E", "#080810"]} style={StyleSheet.absoluteFill} />
            <View style={styles.liveItem}>
              <Text style={[styles.liveVal, { color: journalPnl >= 0 ? EMERALD : "#EF4444" }]}>
                {journalPnl > 0 ? "+" : ""}{journalPnl.toFixed(2)}
              </Text>
              <Text style={[styles.liveLbl, { color: colors.mutedForeground }]}>JOURNAL PnL</Text>
            </View>
            <View style={[styles.liveDivider, { backgroundColor: "#1E1E35" }]} />
            <View style={styles.liveItem}>
              <Text style={[styles.liveVal, { color: colors.foreground }]}>{journalTotal}</Text>
              <Text style={[styles.liveLbl, { color: colors.mutedForeground }]}>LOGGED TRADES</Text>
            </View>
            <View style={[styles.liveDivider, { backgroundColor: "#1E1E35" }]} />
            <View style={styles.liveItem}>
              <Text style={[styles.liveVal, { color: GOLD }]}>{journalWinRate}%</Text>
              <Text style={[styles.liveLbl, { color: colors.mutedForeground }]}>JOURNAL WIN RATE</Text>
            </View>
          </Animated.View>
        )}

        {/* QUOTE */}
        <Animated.View style={[styles.quoteCard, quoteAnim, { borderColor: GOLD + "20" }]}>
          <LinearGradient colors={["#141008", "#0C0C18", "#081014"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={[GOLD, "#9A7828"]} style={styles.quoteBar} />
          <View style={styles.quoteBody}>
            <Feather name="zap" size={11} color={GOLD} style={{ marginBottom: 8 }} />
            <Text style={[styles.quoteText, { color: colors.foreground }]}>{quote}</Text>
          </View>
        </Animated.View>

        {/* SYSTEM STATUS */}
        <Animated.View style={[styles.systemRow, statsAnim]}>
          {[
            { label: "TRADING", color: GOLD,    active: data.tradeStats.todayTrades > 0 },
            { label: "SPIRIT",  color: EMERALD, active: data.prayerToday.fajr },
            { label: "BODY",    color: VIOLET,  active: (data.bodyStats.weeklyWorkouts ?? [])[new Date().getDay()] ?? false },
          ].map((s) => (
            <LinearGradient
              key={s.label}
              colors={s.active ? [s.color + "18", colors.background] : [colors.surface, colors.background]}
              style={[styles.sysChip, { borderColor: s.active ? s.color + "55" : "#1E1E35" }]}
            >
              <View style={[styles.sysDot, { backgroundColor: s.active ? s.color : "#2A2A40" }]} />
              <Text style={[styles.sysLabel, { color: s.active ? s.color : "#3A3A55" }]}>{s.label}</Text>
            </LinearGradient>
          ))}
        </Animated.View>

        {/* ACTIONS */}
        <Animated.View style={[styles.actions, actionsAnim]}>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push("/checkin"); }}
            style={({ pressed }) => ({ opacity: pressed ? 0.86 : 1 })}>
            <LinearGradient colors={["#F5D060", GOLD, "#9A7828"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
              <Feather name="check-square" size={18} color="#080810" />
              <Text style={styles.primaryBtnText}>Daily Check-In</Text>
            </LinearGradient>
          </Pressable>
          <View style={styles.actionRow}>
            <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/coach"); }}
              style={({ pressed }) => [styles.secBtn, { borderColor: EMERALD + "45", opacity: pressed ? 0.72 : 1 }]}>
              <LinearGradient colors={["#001A12", "#080810"]} style={StyleSheet.absoluteFill} />
              <Feather name="cpu" size={16} color={EMERALD} />
              <Text style={[styles.secBtnText, { color: colors.foreground }]}>AI Coach</Text>
            </Pressable>
            <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/achievements"); }}
              style={({ pressed }) => [styles.secBtn, { borderColor: GOLD + "45", opacity: pressed ? 0.72 : 1 }]}>
              <LinearGradient colors={["#141008", "#080810"]} style={StyleSheet.absoluteFill} />
              <Feather name="award" size={16} color={GOLD} />
              <Text style={[styles.secBtnText, { color: colors.foreground }]}>Ranks</Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scanLine: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: "#A78BFA", opacity: 0.014 },
  bgGlow1: { position: "absolute", width: 420, height: 420, borderRadius: 210, backgroundColor: "#F0C040", top: 40, alignSelf: "center" },
  bgGlow2: { position: "absolute", width: 220, height: 220, borderRadius: 110, backgroundColor: "#00C896", top: 130, alignSelf: "center" },
  scroll: { paddingHorizontal: 20 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 26 },
  greetLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 3, marginBottom: 4 },
  nameLabel:  { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: 0.3 },
  statusBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20, borderWidth: 1, gap: 6 },
  statusDot:  { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 2 },
  ringSection: { alignItems: "center", justifyContent: "center", marginBottom: 4, position: "relative" },
  ringGlow: { position: "absolute", width: 350, height: 350, borderRadius: 175, backgroundColor: "#F0C04015" },
  ringGlow2: { position: "absolute", width: 260, height: 260, borderRadius: 130, backgroundColor: "#00C89610" },
  ringInner: { position: "absolute", alignItems: "center" },
  dayNum: { fontSize: 64, fontFamily: "Inter_700Bold", letterSpacing: -3, lineHeight: 68 },
  dayOf:  { fontSize: 15, fontFamily: "Inter_400Regular", letterSpacing: 1 },
  dayLabel: { fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 4, marginTop: 2 },
  countdownWrap: { alignItems: "center", marginBottom: 22, marginTop: 4 },
  countdownNum:   { fontSize: 42, fontFamily: "Inter_700Bold", letterSpacing: -2 },
  countdownLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 3, marginTop: 2, marginBottom: 12 },
  progressRow:   { width: "100%", flexDirection: "row", alignItems: "center", gap: 10 },
  progressTrack: { flex: 1, height: 4, borderRadius: 2, overflow: "hidden" },
  progressFill:  { height: "100%", borderRadius: 2 },
  progressPct:   { fontSize: 10, fontFamily: "Inter_700Bold" },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  statCard: { flex: 1, borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  statGrad: { alignItems: "center", padding: 14, gap: 5 },
  statVal:  { fontSize: 20, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  statLbl:  { fontSize: 7, fontFamily: "Inter_700Bold", letterSpacing: 1.5 },
  liveStrip: {
    flexDirection: "row", borderRadius: 14, borderWidth: 1,
    overflow: "hidden", marginBottom: 12, paddingVertical: 14,
  },
  liveItem:    { flex: 1, alignItems: "center" },
  liveVal:     { fontSize: 16, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  liveLbl:     { fontSize: 7, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginTop: 3 },
  liveDivider: { width: 1, marginVertical: 4 },
  quoteCard:   { marginBottom: 12, borderRadius: 16, borderWidth: 1, overflow: "hidden", flexDirection: "row" },
  quoteBar:    { width: 3 },
  quoteBody:   { flex: 1, padding: 16, alignItems: "center" },
  quoteText:   { fontSize: 13, fontFamily: "Inter_500Medium", textAlign: "center", lineHeight: 21, fontStyle: "italic" },
  systemRow: { flexDirection: "row", gap: 8, marginBottom: 18 },
  sysChip: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, paddingVertical: 9, borderRadius: 10, borderWidth: 1, overflow: "hidden",
  },
  sysDot:   { width: 5, height: 5, borderRadius: 2.5 },
  sysLabel: { fontSize: 8, fontFamily: "Inter_700Bold", letterSpacing: 1.5 },
  actions:    { gap: 10 },
  primaryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18, borderRadius: 16 },
  primaryBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#080810", letterSpacing: 0.5 },
  actionRow: { flexDirection: "row", gap: 10 },
  secBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 15, borderRadius: 14, borderWidth: 1, overflow: "hidden",
  },
  secBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
