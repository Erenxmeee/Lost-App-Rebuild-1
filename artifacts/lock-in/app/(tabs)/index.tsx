import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LuxuryBackground from "@/components/LuxuryBackground";
import ProgressRing from "@/components/ProgressRing";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const GOLD    = "#D4AF37";
const WHITE_GOLD = "#F4E4B0";
const EMERALD = "#0E4D3C";
const EMERALD_BRIGHT = "#2FBE93";
const PLATINUM = "#C9CCCE";
const VIOLET  = "#A78BFA";
const RED     = "#E5675A";

const QUOTES = [
  "Every day you don't quit, you become more dangerous.",
  "The man you're becoming doesn't recognise who you used to be.",
  "Discipline is the bridge between goals and accomplishment.",
  "You are in a war. Win every single day.",
  "Success is built daily, not in a day.",
];

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "STILL AWAKE";
  if (h < 12) return "GOOD MORNING";
  if (h < 17) return "GOOD AFTERNOON";
  if (h < 21) return "GOOD EVENING";
  return "GOOD NIGHT";
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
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

/** Premium glass card — blurred, edge-lit border, used for every dashboard block. */
function GlassCard({
  children,
  style,
  edgeColor = GOLD,
  intensity = 30,
}: {
  children: React.ReactNode;
  style?: any;
  edgeColor?: string;
  intensity?: number;
}) {
  return (
    <View style={[styles.cardShadow, { shadowColor: edgeColor }, style]}>
      <View style={[styles.cardClip, { borderColor: edgeColor + "3A" }]}>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={[edgeColor + "16", "transparent"]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.cardEdge, { backgroundColor: edgeColor + "AA" }]} />
        {children}
      </View>
    </View>
  );
}

function StatChip({ icon, value, label, color }: { icon: React.ComponentProps<typeof Feather>["name"]; value: string; label: string; color: string }) {
  return (
    <GlassCard edgeColor={color} intensity={24} style={styles.statChip}>
      <View style={styles.statChipBody}>
        <Feather name={icon} size={13} color={color} />
        <Text style={[styles.statVal, { color: "#F5F1E8" }]} numberOfLines={1}>{value}</Text>
        <Text style={[styles.statLbl, { color: PLATINUM }]} numberOfLines={1}>{label}</Text>
      </View>
    </GlassCard>
  );
}

function QuickAction({ icon, label, onPress, color }: { icon: React.ComponentProps<typeof Feather>["name"]; label: string; onPress: () => void; color: string }) {
  return (
    <Pressable
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
      style={({ pressed }) => [styles.qaItem, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={[styles.qaIconWrap, { borderColor: color + "44" }]}>
        <LinearGradient colors={[color + "22", "transparent"]} style={StyleSheet.absoluteFill} />
        <Feather name={icon} size={17} color={color} />
      </View>
      <Text style={[styles.qaLabel, { color: PLATINUM }]}>{label}</Text>
    </Pressable>
  );
}

export default function MissionControl() {
  const { data } = useApp();
  const colors    = useColors();
  const insets    = useSafeAreaInsets();
  const topPad    = Platform.OS === "web" ? 60 : insets.top;

  const progress    = (data.currentDay / data.totalDays) * 100;
  const daysLeft    = Math.max(data.totalDays - data.currentDay, 0);
  const quote       = QUOTES[data.currentDay % QUOTES.length] ?? QUOTES[0]!;
  const displayName = (data.userName || "WARRIOR").toUpperCase();

  const journalPnl    = data.journalEntries.reduce((s, e) => s + e.pnl, 0);
  const journalWins    = data.journalEntries.filter((e) => e.result === "win").length;
  const journalTotal   = data.journalEntries.length;
  const journalWinRate = journalTotal > 0 ? Math.round((journalWins / journalTotal) * 100) : 0;

  const today          = todayISO();
  const todayEntries   = data.journalEntries.filter((e) => e.date === today);
  const todayPnl       = todayEntries.reduce((s, e) => s + e.pnl, 0);
  const todayWins      = todayEntries.filter((e) => e.result === "win").length;
  const todayLosses    = todayEntries.filter((e) => e.result === "loss").length;
  const todayBE        = todayEntries.filter((e) => e.result === "be").length;
  const todayWinRate   = todayEntries.length > 0 ? Math.round((todayWins / todayEntries.length) * 100) : 0;

  const heroAnim    = useSlideIn(80, 14);
  const missionAnim = useSlideIn(180, 20);
  const statsAnim   = useSlideIn(300);
  const perfAnim    = useSlideIn(400);
  const qaAnim      = useSlideIn(500);
  const splitAnim   = useSlideIn(600);
  const quoteAnim   = useSlideIn(700);
  const actionsAnim = useSlideIn(800);

  return (
    <View style={[styles.root, { backgroundColor: "#0A0908" }]}>
      <LuxuryBackground />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: 130 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <Animated.View style={[heroAnim, styles.headerRow]}>
          <View style={styles.avatarWrap}>
            <LinearGradient colors={[GOLD, "#8C7226"]} style={StyleSheet.absoluteFill} />
            <Feather name="user" size={22} color="#0A0908" />
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>{greeting()}</Text>
            <Text style={[styles.name, { color: colors.foreground }]}>{displayName}</Text>
          </View>
          <Pressable style={styles.bellBtn}>
            <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
            <Feather name="bell" size={16} color={PLATINUM} />
          </Pressable>
        </Animated.View>
        <Animated.Text style={[heroAnim, styles.tagline, { color: GOLD }]}>"{quote}"</Animated.Text>

        {/* MISSION MODE BADGE ROW */}
        <Animated.View style={[missionAnim, styles.modeRow]}>
          <GlassCard edgeColor={GOLD} intensity={22} style={{ flex: 1.3 }}>
            <View style={styles.modeBody}>
              <Feather name="shield" size={13} color={GOLD} />
              <View style={{ marginLeft: 8 }}>
                <Text style={[styles.modeTitle, { color: GOLD }]}>MISSION MODE</Text>
                <Text style={[styles.modeSub, { color: PLATINUM }]} numberOfLines={1}>Stay locked in. The final charge.</Text>
              </View>
            </View>
          </GlassCard>
          <GlassCard edgeColor={EMERALD_BRIGHT} intensity={22} style={{ flex: 1, marginLeft: 10 }}>
            <View style={styles.dayPillBody}>
              <Text style={[styles.dayPillVal, { color: colors.foreground }]}>Day {data.currentDay}<Text style={{ color: PLATINUM, fontSize: 12 }}>/{data.totalDays}</Text></Text>
              <Text style={[styles.dayPillLbl, { color: EMERALD_BRIGHT }]}>JOURNEY PROGRESS</Text>
            </View>
          </GlassCard>
        </Animated.View>

        {/* MISSION PROGRESS CARD */}
        <Animated.View style={missionAnim}>
          <GlassCard edgeColor={GOLD} intensity={26} style={{ marginTop: 12 }}>
            <View style={styles.missionBody}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionLabel, { color: PLATINUM }]}>MISSION PROGRESS</Text>
                <View style={styles.missionDayRow}>
                  <Text style={[styles.missionDayNum, { color: colors.foreground }]}>{data.currentDay}</Text>
                  <Text style={[styles.missionDayLbl, { color: PLATINUM }]}>Day</Text>
                </View>
                <View style={styles.lightBarTrack}>
                  <LinearGradient
                    colors={["#8C7226", GOLD, WHITE_GOLD, GOLD, "#8C7226"]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={[styles.lightBarFill, { width: `${Math.max(progress, 2)}%` }]}
                  />
                </View>
                <View style={styles.missionMetaRow}>
                  <Text style={[styles.missionMeta, { color: PLATINUM }]}>Started {formatDate(data.startDate)}</Text>
                  <Text style={[styles.missionMeta, { color: EMERALD_BRIGHT }]}>{daysLeft} Days Remaining</Text>
                </View>
                <Text style={[styles.missionMeta, { color: GOLD, marginTop: 2 }]}>Target: Day {data.totalDays}</Text>
              </View>
              <View style={styles.hourglassWrap}>
                <LinearGradient colors={[WHITE_GOLD, GOLD, "#8C7226"]} style={styles.hourglassGlow} />
                <Feather name="clock" size={30} color="#0A0908" />
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* STAT CHIPS */}
        <Animated.View style={statsAnim}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14 }} contentContainerStyle={{ gap: 10, paddingRight: 4 }}>
            <StatChip icon="trending-up" value={`${data.tradeStats.winRate}%`} label="WIN RATE" color={VIOLET} />
            <StatChip icon="activity" value={`${data.consistencyScore}%`} label="CONSISTENCY" color={EMERALD_BRIGHT} />
            <StatChip icon="dollar-sign" value={`${journalPnl >= 0 ? "" : "-"}$${Math.abs(journalPnl).toFixed(2)}`} label="TOTAL PnL" color={GOLD} />
            <StatChip icon="zap" value={`${data.streak}`} label="STREAK" color="#FF6B35" />
            <StatChip icon="bar-chart-2" value={data.tradeStats.profitFactor > 0 ? `${data.tradeStats.profitFactor}x` : "0.00"} label="PROFIT FACTOR" color="#4FA8FF" />
          </ScrollView>
        </Animated.View>

        {/* TODAY'S PERFORMANCE */}
        <Animated.View style={perfAnim}>
          <GlassCard edgeColor={todayPnl >= 0 ? EMERALD_BRIGHT : RED} intensity={26} style={{ marginTop: 16 }}>
            <View style={styles.perfBody}>
              <View style={styles.perfHeaderRow}>
                <Text style={[styles.sectionLabel, { color: PLATINUM }]}>TODAY'S PERFORMANCE</Text>
                <Text style={[styles.perfBadge, { color: GOLD }]}>{today}</Text>
              </View>
              <View style={styles.perfPnlRow}>
                <Text style={[styles.perfPnl, { color: todayPnl >= 0 ? EMERALD_BRIGHT : RED }]}>
                  {todayPnl >= 0 ? "+" : "-"}${Math.abs(todayPnl).toFixed(2)}
                </Text>
                <Text style={[styles.perfWinRate, { color: PLATINUM }]}>{todayWinRate}% win rate</Text>
              </View>
              <View style={styles.perfStatsRow}>
                <View style={styles.perfStatItem}>
                  <Text style={[styles.perfStatVal, { color: colors.foreground }]}>{todayEntries.length}</Text>
                  <Text style={[styles.perfStatLbl, { color: PLATINUM }]}>Trades</Text>
                </View>
                <View style={styles.perfStatItem}>
                  <Text style={[styles.perfStatVal, { color: EMERALD_BRIGHT }]}>{todayWins}</Text>
                  <Text style={[styles.perfStatLbl, { color: PLATINUM }]}>Wins</Text>
                </View>
                <View style={styles.perfStatItem}>
                  <Text style={[styles.perfStatVal, { color: RED }]}>{todayLosses}</Text>
                  <Text style={[styles.perfStatLbl, { color: PLATINUM }]}>Losses</Text>
                </View>
                <View style={styles.perfStatItem}>
                  <Text style={[styles.perfStatVal, { color: VIOLET }]}>{todayBE}</Text>
                  <Text style={[styles.perfStatLbl, { color: PLATINUM }]}>Breakeven</Text>
                </View>
                <View style={styles.perfStatItem}>
                  <Text style={[styles.perfStatVal, { color: GOLD }]}>{todayWinRate}%</Text>
                  <Text style={[styles.perfStatLbl, { color: PLATINUM }]}>Win Rate</Text>
                </View>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* QUICK ACTIONS */}
        <Animated.View style={[qaAnim, { marginTop: 20 }]}>
          <Text style={[styles.sectionLabel, { color: PLATINUM, marginBottom: 10 }]}>QUICK ACTIONS</Text>
          <View style={styles.qaRow}>
            <QuickAction icon="plus-circle" label="New Trade" color={GOLD} onPress={() => router.push("/(tabs)/trading")} />
            <QuickAction icon="book-open" label="Journal" color={EMERALD_BRIGHT} onPress={() => router.push("/(tabs)/trading")} />
            <QuickAction icon="calendar" label="Calendar" color={VIOLET} onPress={() => router.push("/(tabs)/trading")} />
            <QuickAction icon="pie-chart" label="Analytics" color="#4FA8FF" onPress={() => router.push("/coach")} />
            <QuickAction icon="flag" label="Goals" color="#FF6B35" onPress={() => router.push("/(tabs)/goals")} />
          </View>
        </Animated.View>

        {/* SYSTEMS + FOCUS METER */}
        <Animated.View style={[splitAnim, styles.splitRow]}>
          <GlassCard edgeColor={PLATINUM} intensity={24} style={{ flex: 1.15 }}>
            <View style={styles.systemsBody}>
              <Text style={[styles.sectionLabel, { color: PLATINUM }]}>TODAY'S SYSTEMS</Text>
              {[
                { label: "Trading", color: GOLD, active: data.tradeStats.todayTrades > 0 },
                { label: "Spirit",  color: EMERALD_BRIGHT, active: data.prayerToday.fajr },
                { label: "Body",    color: VIOLET, active: (data.bodyStats.weeklyWorkouts ?? [])[new Date().getDay()] ?? false },
              ].map((s) => (
                <View key={s.label} style={styles.sysRow}>
                  <View style={[styles.sysDot, { backgroundColor: s.active ? s.color : "#3A3733" }]} />
                  <Text style={[styles.sysLabel, { color: s.active ? colors.foreground : "#5A564F" }]}>{s.label}</Text>
                  <Text style={[styles.sysStatus, { color: s.active ? s.color : "#4A463F" }]}>{s.active ? "DONE" : "PENDING"}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
          <GlassCard edgeColor={GOLD} intensity={24} style={{ flex: 0.85, marginLeft: 10 }}>
            <View style={styles.focusBody}>
              <Text style={[styles.sectionLabel, { color: PLATINUM }]}>FOCUS METER</Text>
              <View style={styles.focusRingWrap}>
                <ProgressRing progress={data.consistencyScore} size={92} strokeWidth={7} color={GOLD} bgColor="#2A2825" accentColor={EMERALD_BRIGHT} glowOpacity={0.22} />
                <View style={styles.focusRingCenter}>
                  <Text style={[styles.focusPct, { color: colors.foreground }]}>{data.consistencyScore}%</Text>
                  <Text style={[styles.focusLbl, { color: GOLD }]}>FOCUS</Text>
                </View>
              </View>
              <Text style={[styles.focusCaption, { color: PLATINUM }]}>Keep Going</Text>
            </View>
          </GlassCard>
        </Animated.View>

        {/* QUOTE BANNER */}
        <Animated.View style={quoteAnim}>
          <GlassCard edgeColor={GOLD} intensity={22} style={{ marginTop: 16 }}>
            <View style={styles.quoteBody}>
              <View style={styles.quoteRule} />
              <Text style={[styles.quoteText, { color: colors.foreground }]}>{quote}</Text>
            </View>
          </GlassCard>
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
  scroll: { paddingHorizontal: 18 },

  headerRow: { flexDirection: "row", alignItems: "center" },
  avatarWrap: {
    width: 50, height: 50, borderRadius: 25, overflow: "hidden",
    alignItems: "center", justifyContent: "center",
  },
  greeting: { fontSize: 11, fontFamily: "Inter_500Medium", letterSpacing: 2, marginBottom: 3 },
  name: { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: -0.3 },
  bellBtn: {
    width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: "#D4AF3730", overflow: "hidden",
  },
  tagline: { fontSize: 13, fontFamily: "Inter_400Regular", fontStyle: "italic", marginTop: 12, marginBottom: 16, opacity: 0.9 },

  modeRow: { flexDirection: "row" },
  modeBody: { flexDirection: "row", alignItems: "center", paddingVertical: 14, paddingHorizontal: 14 },
  modeTitle: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 2, marginBottom: 3 },
  modeSub: { fontSize: 10.5, fontFamily: "Inter_400Regular" },
  dayPillBody: { paddingVertical: 14, paddingHorizontal: 12, alignItems: "flex-end" },
  dayPillVal: { fontSize: 16, fontFamily: "Inter_700Bold" },
  dayPillLbl: { fontSize: 7.5, fontFamily: "Inter_700Bold", letterSpacing: 1, marginTop: 3 },

  sectionLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 3, opacity: 0.85 },
  missionBody: { flexDirection: "row", alignItems: "center", padding: 18 },
  missionDayRow: { flexDirection: "row", alignItems: "flex-end", gap: 6, marginTop: 8, marginBottom: 12 },
  missionDayNum: { fontSize: 44, fontFamily: "Inter_700Bold", letterSpacing: -1.5, lineHeight: 44 },
  missionDayLbl: { fontSize: 13, fontFamily: "Inter_400Regular", paddingBottom: 6 },
  lightBarTrack: { width: "100%", height: 4, borderRadius: 2, backgroundColor: "#2A2825", overflow: "hidden" },
  lightBarFill: { height: "100%", borderRadius: 2 },
  missionMetaRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  missionMeta: { fontSize: 10.5, fontFamily: "Inter_500Medium" },
  hourglassWrap: {
    width: 58, height: 58, borderRadius: 16, marginLeft: 14,
    alignItems: "center", justifyContent: "center", overflow: "hidden",
  },
  hourglassGlow: { ...StyleSheet.absoluteFillObject },

  statChip: { width: 118 },
  statChipBody: { alignItems: "center", paddingVertical: 16, paddingHorizontal: 10, gap: 5 },
  statVal: { fontSize: 17, fontFamily: "Inter_700Bold", letterSpacing: -0.4 },
  statLbl: { fontSize: 8, fontFamily: "Inter_600SemiBold", letterSpacing: 1 },

  perfBody: { padding: 18 },
  perfHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  perfBadge: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5, opacity: 0.7 },
  perfPnlRow: { flexDirection: "row", alignItems: "baseline", gap: 10, marginTop: 10, marginBottom: 16 },
  perfPnl: { fontSize: 32, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  perfWinRate: { fontSize: 11, fontFamily: "Inter_500Medium" },
  perfStatsRow: { flexDirection: "row", justifyContent: "space-between" },
  perfStatItem: { alignItems: "center", flex: 1 },
  perfStatVal: { fontSize: 15, fontFamily: "Inter_700Bold" },
  perfStatLbl: { fontSize: 8.5, fontFamily: "Inter_500Medium", marginTop: 3 },

  qaRow: { flexDirection: "row", justifyContent: "space-between" },
  qaItem: { alignItems: "center", gap: 7, flex: 1 },
  qaIconWrap: {
    width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center",
    borderWidth: 1, overflow: "hidden",
  },
  qaLabel: { fontSize: 8.5, fontFamily: "Inter_500Medium", textAlign: "center" },

  splitRow: { flexDirection: "row", marginTop: 18 },
  systemsBody: { padding: 16, gap: 14, height: "100%" },
  sysRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  sysDot: { width: 6, height: 6, borderRadius: 3, marginRight: 8 },
  sysLabel: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
  sysStatus: { fontSize: 8, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  focusBody: { padding: 16, alignItems: "center" },
  focusRingWrap: { marginTop: 10, alignItems: "center", justifyContent: "center" },
  focusRingCenter: { position: "absolute", alignItems: "center" },
  focusPct: { fontSize: 20, fontFamily: "Inter_700Bold" },
  focusLbl: { fontSize: 8, fontFamily: "Inter_700Bold", letterSpacing: 2, marginTop: 1 },
  focusCaption: { fontSize: 10, fontFamily: "Inter_500Medium", marginTop: 10 },

  quoteBody: { padding: 18 },
  quoteRule: { width: 32, height: 1.5, backgroundColor: GOLD, marginBottom: 12 },
  quoteText: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 23, fontStyle: "italic" },

  cardShadow: { shadowOpacity: 0.32, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 5 },
  cardClip: { borderRadius: 18, borderWidth: 1, overflow: "hidden" },
  cardEdge: { position: "absolute", top: 0, left: 0, right: 0, height: 1 },

  actions: { gap: 10, marginTop: 22 },
  primaryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18, borderRadius: 16 },
  primaryBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#0A0908", letterSpacing: 0.5 },
  actionRow: { flexDirection: "row", gap: 10 },
  secBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 15, borderRadius: 14, borderWidth: 1, overflow: "hidden",
  },
  secBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
