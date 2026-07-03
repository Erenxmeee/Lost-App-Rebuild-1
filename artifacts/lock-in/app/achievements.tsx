import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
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

interface Rank {
  name: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  dayThreshold: number;
  description: string;
  color: string;
}

const RANKS: Rank[] = [
  { name: "Broken", icon: "circle", dayThreshold: 0, description: "You are starting. The hardest step.", color: "#6B6B6B" },
  { name: "Awakening", icon: "sunrise", dayThreshold: 7, description: "You see the path. Walk it.", color: "#FF6B35" },
  { name: "Disciplined", icon: "shield", dayThreshold: 21, description: "Habits are forming. Keep pressure.", color: "#7B61FF" },
  { name: "Warrior", icon: "zap", dayThreshold: 45, description: "The weak version is dead.", color: "#00E5FF" },
  { name: "Elite", icon: "star", dayThreshold: 75, description: "You operate at a different level.", color: "#D4AF37" },
  { name: "Trader", icon: "bar-chart-2", dayThreshold: 100, description: "Capital follows discipline.", color: "#D4AF37" },
  { name: "Master", icon: "award", dayThreshold: 130, description: "Systems, not motivation.", color: "#D4AF37" },
  { name: "Legend", icon: "target", dayThreshold: 160, description: "The transformation is complete.", color: "#D4AF37" },
  { name: "Titan", icon: "cpu", dayThreshold: 180, description: "You built your empire in 180 days.", color: "#D4AF37" },
];

export default function AchievementsScreen() {
  const { data } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const currentRankIndex = RANKS.reduce((acc, rank, i) => {
    return data.currentDay >= rank.dayThreshold ? i : acc;
  }, 0);

  const currentRank = RANKS[currentRankIndex];
  const nextRank = RANKS[currentRankIndex + 1];

  const progressToNext = nextRank
    ? Math.min(
        100,
        Math.round(
          ((data.currentDay - (currentRank?.dayThreshold ?? 0)) /
            ((nextRank?.dayThreshold ?? 180) - (currentRank?.dayThreshold ?? 0))) *
            100
        )
      )
    : 100;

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
              180 DAYS
            </Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              Rank System
            </Text>
          </View>
          <View style={{ width: 36 }} />
        </View>

        {/* Current Rank Hero */}
        {currentRank && (
          <View
            style={[
              styles.currentCard,
              {
                backgroundColor: colors.surface,
                borderColor: currentRank.color + "55",
              },
            ]}
          >
            <View
              style={[
                styles.currentIcon,
                { backgroundColor: currentRank.color + "22" },
              ]}
            >
              <Feather
                name={currentRank.icon}
                size={32}
                color={currentRank.color}
              />
            </View>
            <Text style={[styles.currentLabel, { color: colors.mutedForeground }]}>
              CURRENT RANK
            </Text>
            <Text
              style={[styles.currentName, { color: currentRank.color }]}
            >
              {currentRank.name.toUpperCase()}
            </Text>
            <Text
              style={[styles.currentDesc, { color: colors.mutedForeground }]}
            >
              {currentRank.description}
            </Text>

            {nextRank && (
              <View style={styles.nextWrap}>
                <View style={styles.nextRow}>
                  <Text
                    style={[styles.nextLabel, { color: colors.mutedForeground }]}
                  >
                    Next: {nextRank.name} · Day {nextRank.dayThreshold}
                  </Text>
                  <Text style={[styles.nextPct, { color: currentRank.color }]}>
                    {progressToNext}%
                  </Text>
                </View>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${progressToNext}%`,
                        backgroundColor: currentRank.color,
                      },
                    ]}
                  />
                </View>
              </View>
            )}
          </View>
        )}

        {/* Rank Timeline */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          ASCENSION PATH
        </Text>
        {RANKS.map((rank, i) => {
          const unlocked = data.currentDay >= rank.dayThreshold;
          const isCurrent = i === currentRankIndex;

          return (
            <View key={rank.name} style={styles.rankRow}>
              {/* Line connector */}
              {i < RANKS.length - 1 && (
                <View
                  style={[
                    styles.connector,
                    { backgroundColor: unlocked ? rank.color : colors.border },
                  ]}
                />
              )}

              <View
                style={[
                  styles.rankIconWrap,
                  {
                    backgroundColor: unlocked
                      ? rank.color + "22"
                      : colors.surface,
                    borderColor: isCurrent
                      ? rank.color
                      : unlocked
                      ? rank.color + "55"
                      : colors.border,
                    borderWidth: isCurrent ? 2 : 1,
                  },
                ]}
              >
                <Feather
                  name={rank.icon}
                  size={18}
                  color={unlocked ? rank.color : colors.mutedForeground}
                />
              </View>

              <View style={styles.rankInfo}>
                <View style={styles.rankNameRow}>
                  <Text
                    style={[
                      styles.rankName,
                      {
                        color: unlocked
                          ? rank.color
                          : colors.mutedForeground,
                      },
                    ]}
                  >
                    {rank.name}
                  </Text>
                  {isCurrent && (
                    <View
                      style={[
                        styles.currentBadge,
                        { backgroundColor: rank.color + "33" },
                      ]}
                    >
                      <Text
                        style={[styles.currentBadgeText, { color: rank.color }]}
                      >
                        YOU
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  style={[
                    styles.rankDesc,
                    {
                      color: unlocked
                        ? colors.foreground
                        : colors.mutedForeground,
                    },
                  ]}
                >
                  {rank.description}
                </Text>
                <Text style={[styles.rankDay, { color: colors.mutedForeground }]}>
                  Day {rank.dayThreshold}
                </Text>
              </View>
            </View>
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
  currentCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    marginBottom: 28,
    gap: 8,
  },
  currentIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  currentLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 3,
  },
  currentName: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  currentDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
    fontStyle: "italic",
  },
  nextWrap: { width: "100%", marginTop: 8, gap: 6 },
  nextRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  nextLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  nextPct: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: "#1E1E1E",
    overflow: "hidden",
  },
  progressFill: {
    height: 3,
    borderRadius: 2,
  },
  sectionLabel: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
    marginBottom: 16,
  },
  rankRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
    gap: 14,
    position: "relative",
  },
  connector: {
    position: "absolute",
    left: 24,
    top: 50,
    width: 2,
    height: 24,
    borderRadius: 1,
  },
  rankIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  rankInfo: { flex: 1 },
  rankNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  rankName: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  currentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  currentBadgeText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.5,
  },
  rankDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  rankDay: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
    letterSpacing: 0.5,
  },
});
