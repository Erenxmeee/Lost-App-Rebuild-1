import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LuxuryBackground from "@/components/LuxuryBackground";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const GOLD    = "#D4AF37";
const WHITE_GOLD = "#F4E4B0";
const EMERALD = "#0E4D3C";
const EMERALD_BRIGHT = "#2FBE93";
const PLATINUM = "#C9CCCE";
const VIOLET  = "#A78BFA";

const QUOTES = [
  "Every day you don't quit, you become more dangerous.",
  "The man you're becoming doesn't recognise who you used to be.",
  "Discipline is the bridge between goals and accomplishment.",
  "You are in a war. Win every single day.",
  "The Final Charge...",
];

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "STILL AWAKE";
  if (h < 12) return "GOOD MORNING";
  if (h < 17) return "GOOD AFTERNOON";
  if (h < 21) return "GOOD EVENING";
  return "GOOD NIGHT";
}

function useSlideIn(delay: number, distance = 22) {
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(distance)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity,    { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, tension: 40, friction: 9, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);
  return { opacity, transform: [{ translateY }] };
}

/** A floating, edge-lit glass panel — the app's core "widget" primitive. Never a boxed grid cell. */
function FloatingPanel({
  children,
  style,
  edgeColor = GOLD,
  intensity = 28,
}: {
  children: React.ReactNode;
  style?: any;
  edgeColor?: string;
  intensity?: number;
}) {
  return (
    <View style={[styles.panelShadow, { shadowColor: edgeColor }, style]}>
      <View style={[styles.panelClip, { borderColor: edgeColor + "33" }]}>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={[edgeColor + "14", "transparent"]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.panelEdge, { backgroundColor: edgeColor + "AA" }]} />
        {children}
      </View>
    </View>
  );
}

export default function MissionControl() {
  const { data } = useApp();
  const colors    = useColors();
  const insets    = useSafeAreaInsets();
  const topPad    = Platform.OS === "web" ? 67 : insets.top;

  const progress    = (data.currentDay / data.totalDays) * 100;
  const daysLeft    = data.totalDays - data.currentDay;
  const quote       = QUOTES[data.currentDay % QUOTES.length] ?? QUOTES[0]!;
  const displayName = (data.userName || "WARRIOR").toUpperCase();

  const journalPnl    = data.journalEntries.reduce((s, e) => s + e.pnl, 0);
  const journalWins   = data.journalEntries.filter((e) => e.result === "win").length;
  const journalTotal  = data.journalEntries.length;
  const journalWinRate = journalTotal > 0 ? Math.round((journalWins / journalTotal) * 100) : 0;

  const dotPulse = useRef(new Animated.Value(1)).current;
  const breathe  = useRef(new Animated.Value(0)).current;

  const heroAnim    = useSlideIn(100, 14);
  const dayAnim     = useSlideIn(220, 30);
  const p1Anim      = useSlideIn(360);
  const p2Anim      = useSlideIn(460);
  const p3Anim      = useSlideIn(560);
  const quoteAnim   = useSlideIn(660);
  const actionsAnim = useSlideIn(760);

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(dotPulse, { toValue: 1.7, duration: 700, useNativeDriver: true }),
      Animated.timing(dotPulse, { toValue: 1,   duration: 700, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: 3400, useNativeDriver: true }),
      Animated.timing(breathe, { toValue: 0, duration: 3400, useNativeDriver: true }),
    ])).start();
  }, []);

  const breatheScale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.015] });
  const breatheGlow  = breathe.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.34] });

  return (
    <View style={[styles.root, { backgroundColor: "#0A0908" }]}>
      <LuxuryBackground />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 20, paddingBottom: 130 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* CINEMATIC HERO — no dashboard header, an editorial greeting */}
        <Animated.View style={[heroAnim, { marginBottom: 6 }]}>
          <Text style={[styles.eyebrow, { color: GOLD }]}>THE FINAL CHARGE</Text>
          <View style={styles.heroRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.greeting, { color: colors.mutedForeground }]}>{greeting()}</Text>
              <Text style={[styles.name, { color: colors.foreground }]}>{displayName}</Text>
            </View>
            <Pressable style={styles.statusPill}>
              <Animated.View style={[styles.statusDot, { backgroundColor: EMERALD_BRIGHT, transform: [{ scale: dotPulse }] }]} />
              <Text style={[styles.statusText, { color: EMERALD_BRIGHT }]}>LIVE</Text>
            </Pressable>
          </View>
        </Animated.View>

        {/* FLOATING DAY NUMERAL — replaces the circular ring entirely with a monolithic, editorial numeral */}
        <Animated.View style={[dayAnim, styles.dayZone]}>
          <Animated.View style={[styles.dayGlow, { opacity: breatheGlow }]} />
          <Animated.View style={{ transform: [{ scale: breatheScale }], alignItems: "center" }}>
            <View style={styles.dayNumRow}>
              <Text style={[styles.dayNum, { color: colors.foreground }]}>{data.currentDay}</Text>
              <View style={styles.dayNumSub}>
                <Text style={[styles.dayOf, { color: colors.mutedForeground }]}>OF {data.totalDays}</Text>
                <Text style={[styles.dayLabel, { color: GOLD }]}>DAYS IN</Text>
              </View>
            </View>
            <LinearGradient
              colors={["transparent", GOLD, WHITE_GOLD, GOLD, "transparent"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.dayUnderline}
            />
          </Animated.View>

          {/* thin progress light-bar instead of a ring */}
          <View style={styles.lightBarTrack}>
            <LinearGradient
              colors={["#8C7226", GOLD, WHITE_GOLD, GOLD, "#8C7226"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={[styles.lightBarFill, { width: `${Math.max(progress, 2)}%` }]}
            />
          </View>
          <View style={styles.lightBarCaption}>
            <Text style={[styles.captionSm, { color: EMERALD_BRIGHT }]}>{daysLeft} REMAINING</Text>
            <Text style={[styles.captionSm, { color: GOLD }]}>{Math.round(progress)}%</Text>
          </View>
        </Animated.View>

        {/* FLOATING WIDGETS — overlapping, transparent, edge-lit. Not a grid. */}
        <View style={styles.floatZone}>
          <Animated.View style={[p1Anim, styles.floatBack]}>
            <FloatingPanel edgeColor={GOLD} style={{ width: "58%" }}>
              <View style={styles.panelBody}>
                <Feather name="zap" size={13} color={GOLD} />
                <Text style={[styles.floatVal, { color: colors.foreground }]}>{data.streak}</Text>
                <Text style={[styles.floatLbl, { color: colors.mutedForeground }]}>DAY STREAK</Text>
              </View>
            </FloatingPanel>
          </Animated.View>

          <Animated.View style={[p2Anim, styles.floatFront]}>
            <FloatingPanel edgeColor={EMERALD_BRIGHT} style={{ width: "62%" }}>
              <View style={styles.panelBody}>
                <Feather name="bar-chart-2" size={13} color={EMERALD_BRIGHT} />
                <Text style={[styles.floatVal, { color: colors.foreground }]}>{data.consistencyScore}%</Text>
                <Text style={[styles.floatLbl, { color: colors.mutedForeground }]}>CONSISTENCY</Text>
              </View>
            </FloatingPanel>
          </Animated.View>
        </View>

        {/* LIVE TRADING STATS — floating numerals blended into the surface, not boxed cells */}
        <Animated.View style={[p3Anim, { marginTop: 34 }]}>
          <Text style={[styles.sectionLabel, { color: PLATINUM }]}>THE DESK</Text>
          <FloatingPanel edgeColor={GOLD} intensity={24}>
            <View style={styles.deskRow}>
              <View style={styles.deskItem}>
                <Text style={[styles.deskVal, { color: GOLD }]}>{data.tradeStats.winRate}%</Text>
                <Text style={[styles.deskLbl, { color: colors.mutedForeground }]}>WIN RATE</Text>
              </View>
              <View style={styles.deskDivider} />
              <View style={styles.deskItem}>
                <Text style={[styles.deskVal, { color: colors.foreground }]}>{data.tradeStats.totalTrades}</Text>
                <Text style={[styles.deskLbl, { color: colors.mutedForeground }]}>TRADES</Text>
              </View>
              <View style={styles.deskDivider} />
              <View style={styles.deskItem}>
                <Text style={[styles.deskVal, { color: VIOLET }]}>{data.tradeStats.profitFactor > 0 ? `${data.tradeStats.profitFactor}x` : "—"}</Text>
                <Text style={[styles.deskLbl, { color: colors.mutedForeground }]}>PROFIT FACTOR</Text>
              </View>
              <View style={styles.deskDivider} />
              <View style={styles.deskItem}>
                <Text style={[styles.deskVal, { color: GOLD }]}>{data.tradeStats.fundedAccounts}</Text>
                <Text style={[styles.deskLbl, { color: colors.mutedForeground }]}>FUNDED</Text>
              </View>
            </View>
          </FloatingPanel>

          {journalTotal > 0 && (
            <FloatingPanel edgeColor={journalPnl >= 0 ? EMERALD_BRIGHT : "#C0392B"} intensity={24} style={{ marginTop: 12 }}>
              <View style={styles.deskRow}>
                <View style={styles.deskItem}>
                  <Text style={[styles.deskVal, { color: journalPnl >= 0 ? EMERALD_BRIGHT : "#E5675A" }]}>
                    {journalPnl > 0 ? "+" : ""}{journalPnl.toFixed(2)}
                  </Text>
                  <Text style={[styles.deskLbl, { color: colors.mutedForeground }]}>JOURNAL PnL</Text>
                </View>
                <View style={styles.deskDivider} />
                <View style={styles.deskItem}>
                  <Text style={[styles.deskVal, { color: colors.foreground }]}>{journalTotal}</Text>
                  <Text style={[styles.deskLbl, { color: colors.mutedForeground }]}>LOGGED</Text>
                </View>
                <View style={styles.deskDivider} />
                <View style={styles.deskItem}>
                  <Text style={[styles.deskVal, { color: GOLD }]}>{journalWinRate}%</Text>
                  <Text style={[styles.deskLbl, { color: colors.mutedForeground }]}>WIN RATE</Text>
                </View>
              </View>
            </FloatingPanel>
          )}
        </Animated.View>

        {/* QUOTE — editorial, minimal, floating */}
        <Animated.View style={[quoteAnim, { marginTop: 30 }]}>
          <View style={styles.quoteRule} />
          <Text style={[styles.quoteText, { color: colors.foreground }]}>{quote}</Text>
        </Animated.View>

        {/* SYSTEM STATUS — inline, no chip grid */}
        <Animated.View style={[p3Anim, styles.systemRow]}>
          {[
            { label: "TRADING", color: GOLD,          active: data.tradeStats.todayTrades > 0 },
            { label: "SPIRIT",  color: EMERALD_BRIGHT, active: data.prayerToday.fajr },
            { label: "BODY",    color: VIOLET,         active: (data.bodyStats.weeklyWorkouts ?? [])[new Date().getDay()] ?? false },
          ].map((s) => (
            <View key={s.label} style={styles.sysItem}>
              <View style={[styles.sysDot, { backgroundColor: s.active ? s.color : "#3A3733" }]} />
              <Text style={[styles.sysLabel, { color: s.active ? s.color : "#4A463F" }]}>{s.label}</Text>
            </View>
          ))}
        </Animated.View>

        {/* ACTIONS */}
        <Animated.View style={[actionsAnim, styles.actions]}>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push("/checkin"); }}
            style={({ pressed }) => ({ opacity: pressed ? 0.86 : 1 })}>
            <LinearGradient colors={["#F4E4B0", GOLD, "#8C7226"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
              <Feather name="check-square" size={18} color="#0A0908" />
              <Text style={styles.primaryBtnText}>Daily Check-In</Text>
            </LinearGradient>
          </Pressable>
          <View style={styles.actionRow}>
            <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/coach"); }}
              style={({ pressed }) => [styles.secBtn, { borderColor: EMERALD_BRIGHT + "45", opacity: pressed ? 0.72 : 1 }]}>
              <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
              <Feather name="cpu" size={16} color={EMERALD_BRIGHT} />
              <Text style={[styles.secBtnText, { color: colors.foreground }]}>AI Coach</Text>
            </Pressable>
            <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/achievements"); }}
              style={({ pressed }) => [styles.secBtn, { borderColor: GOLD + "45", opacity: pressed ? 0.72 : 1 }]}>
              <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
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
  scroll: { paddingHorizontal: 22 },

  eyebrow: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 5, marginBottom: 14 },
  heroRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  greeting: { fontSize: 11, fontFamily: "Inter_500Medium", letterSpacing: 3, marginBottom: 6 },
  name: { fontSize: 34, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  statusPill: { flexDirection: "row", alignItems: "center", gap: 6, paddingBottom: 8 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 2 },

  dayZone: { alignItems: "center", marginTop: 44, marginBottom: 40, position: "relative" },
  dayGlow: {
    position: "absolute", width: 320, height: 320, borderRadius: 160,
    backgroundColor: "#D4AF37", top: -60,
  },
  dayNumRow: { flexDirection: "row", alignItems: "flex-end", gap: 10 },
  dayNum: { fontSize: 96, fontFamily: "Inter_700Bold", letterSpacing: -5, lineHeight: 94 },
  dayNumSub: { paddingBottom: 14 },
  dayOf: { fontSize: 13, fontFamily: "Inter_400Regular", letterSpacing: 1.5 },
  dayLabel: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 3, marginTop: 2 },
  dayUnderline: { width: 140, height: 1.5, marginTop: 14 },
  lightBarTrack: { width: "100%", height: 2, borderRadius: 1, backgroundColor: "#2A2825", overflow: "hidden", marginTop: 28 },
  lightBarFill: { height: "100%", borderRadius: 1 },
  lightBarCaption: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginTop: 10 },
  captionSm: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 1.5 },

  floatZone: { minHeight: 150, position: "relative" },
  floatBack: { position: "absolute", left: 0, top: 0, zIndex: 1 },
  floatFront: { position: "absolute", right: 0, top: 62, zIndex: 2 },

  panelShadow: { shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 6 },
  panelClip: { borderRadius: 20, borderWidth: 1, overflow: "hidden" },
  panelEdge: { position: "absolute", top: 0, left: 0, right: 0, height: 1 },
  panelBody: { alignItems: "center", paddingVertical: 20, paddingHorizontal: 18, gap: 6 },
  floatVal: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  floatLbl: { fontSize: 8, fontFamily: "Inter_700Bold", letterSpacing: 2 },

  sectionLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 4, marginBottom: 12, opacity: 0.7 },
  deskRow: { flexDirection: "row", paddingVertical: 18, paddingHorizontal: 8 },
  deskItem: { flex: 1, alignItems: "center" },
  deskVal: { fontSize: 17, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  deskLbl: { fontSize: 7, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginTop: 4 },
  deskDivider: { width: 1, backgroundColor: "#2A2825", marginVertical: 2 },

  quoteRule: { width: 36, height: 1.5, backgroundColor: "#D4AF37", marginBottom: 16 },
  quoteText: { fontSize: 17, fontFamily: "Inter_400Regular", lineHeight: 27, letterSpacing: 0.2, fontStyle: "italic" },

  systemRow: { flexDirection: "row", gap: 22, marginTop: 34, marginBottom: 8 },
  sysItem: { flexDirection: "row", alignItems: "center", gap: 7 },
  sysDot: { width: 5, height: 5, borderRadius: 2.5 },
  sysLabel: { fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 2 },

  actions: { gap: 10, marginTop: 30 },
  primaryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18, borderRadius: 16 },
  primaryBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#0A0908", letterSpacing: 0.5 },
  actionRow: { flexDirection: "row", gap: 10 },
  secBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 15, borderRadius: 14, borderWidth: 1, overflow: "hidden",
  },
  secBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
