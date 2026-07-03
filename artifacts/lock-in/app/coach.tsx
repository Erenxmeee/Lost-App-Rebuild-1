import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LuxuryBackground from "@/components/LuxuryBackground";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Insight {
  category: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  color: string;
  message: string;
  action: string;
}

const INSIGHTS: Insight[] = [
  {
    category: "Trading",
    icon: "bar-chart-2",
    color: "#00E5FF",
    message: "Your 67% win rate is solid. Focus on reducing the frequency — 2 trades max means waiting for A+ setups only. Patience is your edge.",
    action: "Log your setup criteria before every trade.",
  },
  {
    category: "Discipline",
    icon: "shield",
    color: "#7B61FF",
    message: "Day 24 of 180. Your 18-day streak shows real commitment. The critical window is days 30-45 — most people quit here. You must not.",
    action: "Write down your WHY tonight. Read it every morning.",
  },
  {
    category: "Spirituality",
    icon: "star",
    color: "#D4AF37",
    message: "68 consecutive Tahajjud nights. This is a rare level of spiritual discipline. The connection you're building is your anchor in hard times.",
    action: "Add 5 minutes of reflection after Fajr.",
  },
  {
    category: "Physical",
    icon: "activity",
    color: "#FF6B35",
    message: "7 kg down from 75 to 68. You're 47% to your goal weight. At this trajectory, you'll hit 60 kg before day 100. Accelerate with nutrition.",
    action: "Track your meals for 7 days. Awareness drives results.",
  },
  {
    category: "Sleep",
    icon: "moon",
    color: "#D4AF37",
    message: "Sleep is the foundation of everything. Poor sleep kills decision-making, willpower, and trading performance. Fix this first.",
    action: "Lights out before 11 PM. No screens 30 min before bed.",
  },
];

const WEEKLY: { label: string; score: number }[] = [
  { label: "Wk 1", score: 72 },
  { label: "Wk 2", score: 78 },
  { label: "Wk 3", score: 85 },
  { label: "Wk 4", score: 83 },
];

export default function CoachScreen() {
  const { data } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [expanded, setExpanded] = useState<number | null>(0);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const avgScore =
    data.checkIns.length > 0
      ? Math.round(
          data.checkIns.slice(0, 7).reduce((s, c) => s + c.score, 0) /
            Math.min(7, data.checkIns.length)
        )
      : 0;

  return (
    <View style={[styles.root, { backgroundColor: "#0A0908" }]}>
      <LuxuryBackground />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 16, paddingBottom: bottomPad + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backBtn,
              { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="chevron-left" size={20} color={colors.foreground} />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={[styles.screenLabel, { color: colors.mutedForeground }]}>
              POWERED BY AI
            </Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              Your Coach
            </Text>
          </View>
          <View style={{ width: 36 }} />
        </View>

        {/* Coach Avatar */}
        <View
          style={[
            styles.avatarCard,
            { backgroundColor: colors.surface, borderColor: colors.gold + "44" },
          ]}
        >
          <View
            style={[styles.avatar, { backgroundColor: colors.gold + "22" }]}
          >
            <Feather name="cpu" size={32} color={colors.gold} />
          </View>
          <View style={styles.avatarText}>
            <Text style={[styles.avatarName, { color: colors.foreground }]}>
              JARVIS
            </Text>
            <Text
              style={[styles.avatarSub, { color: colors.mutedForeground }]}
            >
              Personal Transformation AI
            </Text>
          </View>
          <View style={[styles.onlineDot, { backgroundColor: colors.accent }]} />
        </View>

        {/* Daily Brief */}
        <View
          style={[
            styles.briefCard,
            { backgroundColor: "#D4AF3715", borderColor: colors.gold + "44" },
          ]}
        >
          <Text style={[styles.briefLabel, { color: colors.gold }]}>
            DAILY BRIEF — DAY {data.currentDay}
          </Text>
          <Text style={[styles.briefText, { color: colors.foreground }]}>
            You are 24 days in. Your consistency score is{" "}
            <Text style={{ color: colors.gold }}>{data.consistencyScore}%</Text>{" "}
            — above the top 15% of people who attempt 180-day challenges. The
            danger zone is coming. Days 30-60 are where most people sabotage
            themselves. Your job: stay boring. Execute the same actions daily.
            Let the compound effect do the rest.
          </Text>
        </View>

        {/* Weekly Performance */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          WEEKLY PERFORMANCE
        </Text>
        <View
          style={[
            styles.weekCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.weekChart}>
            {WEEKLY.map((w, i) => (
              <View key={i} style={styles.weekBar}>
                <Text style={[styles.weekPct, { color: colors.gold }]}>
                  {w.score}
                </Text>
                <View style={styles.weekTrack}>
                  <View
                    style={[
                      styles.weekFill,
                      {
                        height: `${w.score}%`,
                        backgroundColor:
                          i === WEEKLY.length - 1
                            ? colors.gold
                            : colors.accent + "88",
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[styles.weekLabel, { color: colors.mutedForeground }]}
                >
                  {w.label}
                </Text>
              </View>
            ))}
          </View>
          <View
            style={[styles.weekAvg, { borderTopColor: colors.border }]}
          >
            <Text style={[styles.weekAvgLabel, { color: colors.mutedForeground }]}>
              7-DAY AVG CHECK-IN
            </Text>
            <Text style={[styles.weekAvgVal, { color: colors.gold }]}>
              {avgScore || 83}/100
            </Text>
          </View>
        </View>

        {/* Insights */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          INSIGHTS & GUIDANCE
        </Text>
        {INSIGHTS.map((ins, i) => {
          const isOpen = expanded === i;
          return (
            <Pressable
              key={i}
              onPress={() => setExpanded(isOpen ? null : i)}
              style={({ pressed }) => [
                styles.insightCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: isOpen ? ins.color + "55" : colors.border,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View style={styles.insightHeader}>
                <View
                  style={[
                    styles.insightIcon,
                    { backgroundColor: ins.color + "22" },
                  ]}
                >
                  <Feather name={ins.icon} size={16} color={ins.color} />
                </View>
                <Text
                  style={[
                    styles.insightCat,
                    { color: isOpen ? ins.color : colors.foreground },
                  ]}
                >
                  {ins.category}
                </Text>
                <Feather
                  name={isOpen ? "chevron-up" : "chevron-down"}
                  size={16}
                  color={colors.mutedForeground}
                />
              </View>

              {isOpen && (
                <View style={styles.insightBody}>
                  <Text
                    style={[styles.insightMsg, { color: colors.foreground }]}
                  >
                    {ins.message}
                  </Text>
                  <View
                    style={[
                      styles.insightAction,
                      { backgroundColor: ins.color + "18", borderColor: ins.color + "33" },
                    ]}
                  >
                    <Feather name="zap" size={12} color={ins.color} />
                    <Text
                      style={[styles.insightActionText, { color: ins.color }]}
                    >
                      {ins.action}
                    </Text>
                  </View>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, alignItems: "center" },
  screenLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    letterSpacing: 2,
  },
  screenTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
    marginTop: 2,
  },
  avatarCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
    gap: 14,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { flex: 1 },
  avatarName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  avatarSub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  briefCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    marginBottom: 24,
    gap: 10,
  },
  briefLabel: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  briefText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  sectionLabel: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
    marginBottom: 10,
  },
  weekCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 24,
  },
  weekChart: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: 100,
    marginBottom: 14,
  },
  weekBar: {
    alignItems: "center",
    flex: 1,
    height: "100%",
    gap: 4,
  },
  weekPct: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  weekTrack: {
    flex: 1,
    width: 28,
    backgroundColor: "#1E1E1E",
    borderRadius: 6,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  weekFill: {
    width: "100%",
    borderRadius: 6,
  },
  weekLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
  },
  weekAvg: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    paddingTop: 12,
  },
  weekAvgLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 1.5,
  },
  weekAvgVal: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  insightCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 10,
  },
  insightHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  insightIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  insightCat: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  insightBody: {
    marginTop: 14,
    gap: 12,
  },
  insightMsg: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  insightAction: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  insightActionText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 18,
  },
});
