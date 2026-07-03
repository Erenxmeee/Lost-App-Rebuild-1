import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import LuxuryBackground from "@/components/LuxuryBackground";
import { useApp } from "@/context/AppContext";
import type { PrayerToday } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const GOLD   = "#F0C040";
const EMERALD= "#00C896";
const VIOLET = "#A78BFA";

const PRAYERS: {
  key: keyof Omit<PrayerToday, "quranPages">;
  label: string;
  arabic: string;
  time: string;
  icon: string;
}[] = [
  { key: "tahajjud", label: "Tahajjud", arabic: "تهجد", time: "03:30", icon: "moon" },
  { key: "fajr",     label: "Fajr",     arabic: "فجر",  time: "04:52", icon: "sunrise" },
  { key: "dhuhr",    label: "Dhuhr",    arabic: "ظهر",  time: "12:15", icon: "sun" },
  { key: "asr",      label: "Asr",      arabic: "عصر",  time: "15:45", icon: "sunset" },
  { key: "maghrib",  label: "Maghrib",  arabic: "مغرب", time: "19:10", icon: "cloud" },
  { key: "isha",     label: "Isha",     arabic: "عشاء", time: "20:35", icon: "star" },
];

function PrayerArc({ completed, total }: { completed: number; total: number }) {
  const pct          = total > 0 ? completed / total : 0;
  const size         = 110;
  const r            = 44;
  const circumference= 2 * Math.PI * r;
  const dash         = pct * circumference;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="#1A1A2E" strokeWidth={8} fill="none" />
        <Circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={GOLD} strokeWidth={8} fill="none"
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeDashoffset={circumference * 0.25}
          strokeLinecap="round"
        />
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 26, fontFamily: "Inter_700Bold", color: GOLD, letterSpacing: -1 }}>{completed}</Text>
          <Text style={{ fontSize: 9, fontFamily: "Inter_600SemiBold", color: "#3A3A55", letterSpacing: 1.5 }}>/{total}</Text>
        </View>
      </View>
    </View>
  );
}

function PulsingDot({ active }: { active: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!active) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(scale, { toValue: 1.5, duration: 700, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1,   duration: 700, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [active]);
  return (
    <Animated.View style={{
      width: 10, height: 10, borderRadius: 5,
      backgroundColor: active ? GOLD : "#1E1E35",
      transform: [{ scale: active ? scale : 1 }],
      shadowColor: active ? GOLD : "transparent",
      shadowOpacity: 0.8, shadowRadius: 6,
    }} />
  );
}

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export default function SpiritScreen() {
  const { data, updatePrayer, updateQuranPages } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const completedPrayers = PRAYERS.filter((p) => data.prayerToday[p.key]).length;
  const prayerScore = Math.round((completedPrayers / PRAYERS.length) * 100);
  const weeklyData  = [true, true, false, true, true, true, false];

  function togglePrayer(key: keyof Omit<PrayerToday, "quranPages">) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updatePrayer(key, !data.prayerToday[key]);
  }

  return (
    <View style={[styles.root, { backgroundColor: "#0A0908" }]}>
      <LuxuryBackground />
      {/* Scanlines */}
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
            <Text style={[styles.screenLabel, { color: colors.mutedForeground }]}>SPIRITUALITY</Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>Sacred Practice</Text>
          </View>
          <PrayerArc completed={completedPrayers} total={PRAYERS.length} />
        </View>

        {/* HERO STATS ROW */}
        <View style={styles.heroRow}>
          {[
            { icon: "moon",      label: "TAHAJJUD STREAK", value: String(data.tahajjudStreak),        color: GOLD,    grad: ["#1C1400", "#080810"] as [string,string] },
            { icon: "percent",   label: "TODAY SCORE",     value: `${prayerScore}%`,                 color: EMERALD, grad: ["#001E16", "#080810"] as [string,string] },
            { icon: "book-open", label: "QURAN PAGES",     value: String(data.prayerToday.quranPages), color: VIOLET,  grad: ["#160A2E", "#080810"] as [string,string] },
          ].map((s) => (
            <View key={s.label} style={[styles.heroCard, { borderColor: s.color + "30" }]}>
              <LinearGradient colors={s.grad} style={StyleSheet.absoluteFill} />
              <Feather name={s.icon as any} size={14} color={s.color} />
              <Text style={[styles.heroVal, { color: s.color }]}>{s.value}</Text>
              <Text style={[styles.heroLbl, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* PRAYER TIMELINE */}
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionDot, { backgroundColor: GOLD }]} />
          <Text style={[styles.sectionLabel2, { color: colors.mutedForeground }]}>TODAY'S PRAYERS</Text>
          <View style={[styles.sectionLine, { backgroundColor: "#1E1E35" }]} />
        </View>

        <View style={styles.prayerTimeline}>
          {PRAYERS.map((p, idx) => {
            const done   = data.prayerToday[p.key];
            const isLast = idx === PRAYERS.length - 1;
            return (
              <View key={p.key} style={styles.timelineItem}>
                {!isLast && (
                  <View style={[styles.connector, { backgroundColor: done ? GOLD + "40" : "#1A1A2C" }]} />
                )}
                <Pressable
                  onPress={() => togglePrayer(p.key)}
                  style={({ pressed }) => [styles.prayerRow, { opacity: pressed ? 0.82 : 1 }]}
                >
                  <View style={styles.nodeSide}>
                    <PulsingDot active={done} />
                  </View>
                  <View style={[styles.prayerCard, {
                    backgroundColor: done ? "#141008" : "#0F0F1C",
                    borderColor:     done ? GOLD + "55" : "#1E1E35",
                  }]}>
                    {done && <LinearGradient colors={[GOLD + "10", "#080810"]} style={StyleSheet.absoluteFill} />}
                    <View style={[styles.prayerIconWrap, { backgroundColor: done ? GOLD + "20" : "#1A1A2E" }]}>
                      <Feather name={p.icon as any} size={14} color={done ? GOLD : "#3A3A55"} />
                    </View>
                    <View style={styles.prayerInfo}>
                      <Text style={[styles.prayerName, { color: done ? GOLD : colors.foreground }]}>{p.label}</Text>
                      <Text style={[styles.prayerTime, { color: colors.mutedForeground }]}>{p.time}</Text>
                    </View>
                    <Text style={[styles.prayerArabic, { color: done ? GOLD + "80" : "#2A2A3A" }]}>{p.arabic}</Text>
                    <View style={[styles.prayerCheck, {
                      backgroundColor: done ? GOLD : "transparent",
                      borderColor:     done ? GOLD : "#2A2A3A",
                    }]}>
                      {done && <Feather name="check" size={11} color="#080810" />}
                    </View>
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>

        {/* QURAN TRACKER */}
        <View style={[styles.quranCard, { borderColor: VIOLET + "35" }]}>
          <LinearGradient colors={["#160A2E", "#080810"]} style={StyleSheet.absoluteFill} />
          <View style={styles.quranLeft}>
            <View style={[styles.quranIconWrap, { backgroundColor: VIOLET + "20" }]}>
              <Feather name="book-open" size={18} color={VIOLET} />
            </View>
            <View>
              <Text style={[styles.quranLabel, { color: colors.mutedForeground }]}>QURAN TODAY</Text>
              <Text style={[styles.quranVal, { color: colors.foreground }]}>
                {data.prayerToday.quranPages}{" "}
                <Text style={[styles.quranUnit, { color: colors.mutedForeground }]}>pages</Text>
              </Text>
            </View>
          </View>
          <View style={styles.quranBtns}>
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); updateQuranPages(Math.max(0, data.prayerToday.quranPages - 1)); }}
              style={[styles.quranBtn, { borderColor: "#1E1E35", backgroundColor: "#0F0F1C" }]}
            >
              <Feather name="minus" size={16} color={colors.foreground} />
            </Pressable>
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); updateQuranPages(data.prayerToday.quranPages + 1); }}
              style={[styles.quranBtnActive, { backgroundColor: VIOLET }]}
            >
              <Feather name="plus" size={16} color="#FFF" />
            </Pressable>
          </View>
        </View>

        {/* WEEKLY CONSISTENCY */}
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionDot, { backgroundColor: EMERALD }]} />
          <Text style={[styles.sectionLabel2, { color: colors.mutedForeground }]}>WEEKLY CONSISTENCY</Text>
          <View style={[styles.sectionLine, { backgroundColor: "#1E1E35" }]} />
        </View>

        <View style={[styles.weekCard, { borderColor: EMERALD + "25" }]}>
          <LinearGradient colors={["#001E16", "#080810"]} style={StyleSheet.absoluteFill} />
          {DAYS.map((day, i) => {
            const active = weeklyData[i] ?? false;
            const h = active ? 52 : 16;
            return (
              <View key={i} style={styles.dayCol}>
                <View style={styles.barTrack}>
                  <LinearGradient
                    colors={active ? [GOLD, EMERALD] : ["#1A1A2C", "#141420"]}
                    style={[styles.barFill, { height: h }]}
                  />
                </View>
                <View style={[styles.dayDot, { backgroundColor: active ? GOLD : "#1E1E35" }]} />
                <Text style={[styles.dayLabel, { color: active ? GOLD : colors.mutedForeground }]}>{day}</Text>
              </View>
            );
          })}
        </View>

        {/* MOTIVATIONAL FOOTER */}
        <View style={[styles.footerCard, { borderColor: GOLD + "20" }]}>
          <LinearGradient colors={["#1C1400", "#080810", "#001410"]} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={[GOLD, "#9A7828"]} style={styles.footerAccent} />
          <View style={{ flex: 1, padding: 16, alignItems: "center" }}>
            <Feather name="moon" size={13} color={GOLD} style={{ marginBottom: 8 }} />
            <Text style={[styles.footerText, { color: colors.foreground }]}>
              "The night prayer is an honour for the believer."
            </Text>
            <Text style={[styles.footerSub, { color: colors.mutedForeground }]}>— Hadith</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root:    { flex: 1 },
  scanLine: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: "#A78BFA", opacity: 0.015 },
  bgGlow: {
    position: "absolute", top: 40, alignSelf: "center",
    width: 360, height: 360, borderRadius: 180,
    backgroundColor: "#F0C04008",
  },
  scroll: { paddingHorizontal: 20 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  screenLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 3, marginBottom: 3 },
  screenTitle: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  heroRow: { flexDirection: "row", gap: 8, marginBottom: 22 },
  heroCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 12, alignItems: "center", gap: 5, overflow: "hidden" },
  heroVal:  { fontSize: 20, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  heroLbl:  { fontSize: 6.5, fontFamily: "Inter_700Bold", letterSpacing: 1.2, textAlign: "center" },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  sectionDot:    { width: 5, height: 5, borderRadius: 2.5 },
  sectionLabel2: { fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 2.5 },
  sectionLine:   { flex: 1, height: 1 },
  prayerTimeline:{ marginBottom: 22 },
  timelineItem:  { flexDirection: "row", position: "relative" },
  connector: { position: "absolute", left: 5, top: 46, bottom: -10, width: 1, zIndex: 0 },
  nodeSide:  { width: 24, alignItems: "center", paddingTop: 18, zIndex: 1, marginRight: 12 },
  prayerRow: { flex: 1, marginBottom: 8 },
  prayerCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, padding: 14, gap: 12, overflow: "hidden" },
  prayerIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  prayerInfo:    { flex: 1 },
  prayerName:    { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  prayerTime:    { fontSize: 11, fontFamily: "Inter_400Regular" },
  prayerArabic:  { fontSize: 16, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  prayerCheck:   { width: 26, height: 26, borderRadius: 7, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  quranCard:     { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 22, overflow: "hidden" },
  quranLeft:     { flexDirection: "row", alignItems: "center", gap: 12 },
  quranIconWrap: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  quranLabel:    { fontSize: 8.5, fontFamily: "Inter_600SemiBold", letterSpacing: 1.5, marginBottom: 2 },
  quranVal:      { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  quranUnit:     { fontSize: 14, fontFamily: "Inter_400Regular" },
  quranBtns:     { flexDirection: "row", gap: 8 },
  quranBtn:      { width: 40, height: 40, borderRadius: 11, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  quranBtnActive:{ width: 40, height: 40, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  weekCard:      { flexDirection: "row", justifyContent: "space-around", alignItems: "flex-end", borderRadius: 16, borderWidth: 1, paddingVertical: 20, paddingHorizontal: 10, marginBottom: 16, overflow: "hidden" },
  dayCol:        { alignItems: "center", gap: 6 },
  barTrack:      { height: 52, justifyContent: "flex-end" },
  barFill:       { width: 24, borderRadius: 6, minHeight: 4 },
  dayDot:        { width: 6, height: 6, borderRadius: 3 },
  dayLabel:      { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  footerCard:    { borderRadius: 14, borderWidth: 1, overflow: "hidden", flexDirection: "row", marginBottom: 8 },
  footerAccent:  { width: 3 },
  footerText:    { fontSize: 13, fontFamily: "Inter_400Regular", fontStyle: "italic", textAlign: "center", lineHeight: 20 },
  footerSub:     { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 6 },
});
