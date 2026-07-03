import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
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
import LuxuryBackground from "@/components/LuxuryBackground";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import type { DailyCheckIn } from "@/context/AppContext";

interface Question {
  key: keyof Omit<DailyCheckIn, "date" | "score">;
  text: string;
  sub: string;
  icon: React.ComponentProps<typeof Feather>["name"];
}

const QUESTIONS: Question[] = [
  {
    key: "prayers",
    text: "Did you pray 5 times today?",
    sub: "Fajr · Dhuhr · Asr · Maghrib · Isha",
    icon: "star",
  },
  {
    key: "backtest",
    text: "Did you backtest today?",
    sub: "Minimum 1 hour of screen time",
    icon: "bar-chart-2",
  },
  {
    key: "exercise",
    text: "Did you exercise today?",
    sub: "Any form of movement counts",
    icon: "activity",
  },
  {
    key: "twoTradeRule",
    text: "Did you respect the 2-trade rule?",
    sub: "Maximum 2 live trades",
    icon: "shield",
  },
  {
    key: "noWaste",
    text: "Did you avoid wasting time?",
    sub: "No mindless scrolling or Netflix",
    icon: "clock",
  },
  {
    key: "movedToGoals",
    text: "Did you move closer to your goals?",
    sub: "Any tangible progress today?",
    icon: "trending-up",
  },
];

export default function CheckInScreen() {
  const { data, submitCheckIn } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [scoreAnim] = useState(new Animated.Value(0));

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const trueCount = Object.values(answers).filter(Boolean).length;
  const score = Math.round((trueCount / QUESTIONS.length) * 100);

  const today = new Date().toISOString().split("T")[0] ?? "2026-06-24";
  const alreadySubmitted = data.checkIns.some((c) => c.date === today);

  function toggle(key: string) {
    Haptics.selectionAsync();
    setAnswers((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function onSubmit() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    submitCheckIn({
      prayers: !!answers["prayers"],
      backtest: !!answers["backtest"],
      exercise: !!answers["exercise"],
      twoTradeRule: !!answers["twoTradeRule"],
      noWaste: !!answers["noWaste"],
      movedToGoals: !!answers["movedToGoals"],
    });
    Animated.spring(scoreAnim, {
      toValue: 1,
      friction: 6,
      tension: 80,
      useNativeDriver: true,
    }).start();
    setSubmitted(true);
  }

  const scoreScale = scoreAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });

  const scoreColor =
    score >= 80 ? colors.gold : score >= 50 ? colors.accent : "#FF6B35";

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
              DAY {data.currentDay}
            </Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              No Zero Days
            </Text>
          </View>
          <View style={{ width: 36 }} />
        </View>

        {submitted ? (
          /* Score Display */
          <View style={styles.scoreWrap}>
            <Animated.View
              style={[
                styles.scoreCircle,
                {
                  borderColor: scoreColor,
                  transform: [{ scale: scoreScale }],
                },
              ]}
            >
              <Text style={[styles.scoreNum, { color: scoreColor }]}>
                {score}
              </Text>
              <Text style={[styles.scoreDenom, { color: colors.mutedForeground }]}>
                / 100
              </Text>
            </Animated.View>

            <Text style={[styles.scoreMsg, { color: colors.foreground }]}>
              {score === 100
                ? "PERFECT DAY. You are locked in."
                : score >= 80
                ? "Exceptional. Keep this frequency."
                : score >= 50
                ? "Good effort. Push for more tomorrow."
                : "A zero day. Tomorrow is a new battle."}
            </Text>

            {/* History */}
            <Text style={[styles.histLabel, { color: colors.mutedForeground }]}>
              RECENT SCORES
            </Text>
            {data.checkIns.slice(0, 5).map((c) => (
              <View
                key={c.date}
                style={[
                  styles.histRow,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.histDate, { color: colors.mutedForeground }]}>
                  {c.date}
                </Text>
                <View style={styles.histBarWrap}>
                  <View style={styles.histTrack}>
                    <View
                      style={[
                        styles.histFill,
                        {
                          width: `${c.score}%`,
                          backgroundColor:
                            c.score >= 80
                              ? colors.gold
                              : c.score >= 50
                              ? colors.accent
                              : "#FF6B35",
                        },
                      ]}
                    />
                  </View>
                </View>
                <Text style={[styles.histScore, { color: colors.foreground }]}>
                  {c.score}
                </Text>
              </View>
            ))}

            <Pressable
              onPress={() => router.back()}
              style={[styles.doneBtn, { backgroundColor: colors.gold }]}
            >
              <Text style={styles.doneBtnText}>Back to Mission Control</Text>
            </Pressable>
          </View>
        ) : (
          /* Questions */
          <View>
            <Text
              style={[styles.subText, { color: colors.mutedForeground }]}
            >
              Answer honestly. This is your record.
            </Text>

            <View style={styles.liveScore}>
              <Text
                style={[styles.liveScoreNum, { color: scoreColor }]}
              >
                {score}
              </Text>
              <Text
                style={[styles.liveScoreLbl, { color: colors.mutedForeground }]}
              >
                / 100
              </Text>
            </View>

            <View style={styles.questions}>
              {QUESTIONS.map((q) => {
                const yes = !!answers[q.key];
                return (
                  <Pressable
                    key={q.key}
                    onPress={() => toggle(q.key)}
                    style={({ pressed }) => [
                      styles.qCard,
                      {
                        backgroundColor: yes
                          ? colors.gold + "18"
                          : colors.surface,
                        borderColor: yes
                          ? colors.gold + "55"
                          : colors.border,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.qCheck,
                        {
                          backgroundColor: yes ? colors.gold : "transparent",
                          borderColor: yes ? colors.gold : colors.border,
                        },
                      ]}
                    >
                      {yes && (
                        <Feather name="check" size={14} color="#050505" />
                      )}
                    </View>
                    <View style={styles.qText}>
                      <Text
                        style={[
                          styles.qMain,
                          {
                            color: yes
                              ? colors.foreground
                              : colors.foreground,
                          },
                        ]}
                      >
                        {q.text}
                      </Text>
                      <Text
                        style={[styles.qSub, { color: colors.mutedForeground }]}
                      >
                        {q.sub}
                      </Text>
                    </View>
                    <Feather
                      name={q.icon}
                      size={16}
                      color={yes ? colors.gold : colors.mutedForeground}
                    />
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={onSubmit}
              style={({ pressed }) => [
                styles.submitBtn,
                {
                  backgroundColor: colors.gold,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Feather name="check-circle" size={18} color="#050505" />
              <Text style={styles.submitText}>Submit Today's Check-In</Text>
            </Pressable>
          </View>
        )}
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
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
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
  subText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginBottom: 20,
    fontStyle: "italic",
  },
  liveScore: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    marginBottom: 24,
    gap: 4,
  },
  liveScoreNum: {
    fontSize: 56,
    fontFamily: "Inter_700Bold",
    letterSpacing: -3,
  },
  liveScoreLbl: {
    fontSize: 18,
    fontFamily: "Inter_400Regular",
  },
  questions: {
    gap: 10,
    marginBottom: 24,
  },
  qCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 14,
  },
  qCheck: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  qText: { flex: 1 },
  qMain: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 20,
  },
  qSub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 3,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 16,
  },
  submitText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#050505",
    letterSpacing: 0.3,
  },
  scoreWrap: {
    alignItems: "center",
    gap: 20,
  },
  scoreCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 4,
  },
  scoreNum: {
    fontSize: 56,
    fontFamily: "Inter_700Bold",
    letterSpacing: -3,
  },
  scoreDenom: {
    fontSize: 18,
    fontFamily: "Inter_400Regular",
    alignSelf: "flex-end",
    marginBottom: 8,
  },
  scoreMsg: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    lineHeight: 24,
  },
  histLabel: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
    alignSelf: "flex-start",
    width: "100%",
    marginTop: 8,
  },
  histRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 10,
  },
  histDate: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    width: 80,
  },
  histBarWrap: { flex: 1 },
  histTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: "#1E1E1E",
    overflow: "hidden",
  },
  histFill: {
    height: 3,
    borderRadius: 2,
  },
  histScore: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    width: 30,
    textAlign: "right",
  },
  doneBtn: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 14,
    width: "100%",
    alignItems: "center",
  },
  doneBtnText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#050505",
  },
});
