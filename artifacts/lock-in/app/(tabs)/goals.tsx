import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LuxuryBackground from "@/components/LuxuryBackground";
import MissionCard from "@/components/MissionCard";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORIES = ["All", "Trading", "Body", "Spirit", "Discipline"] as const;
type Category = (typeof CATEGORIES)[number];

export default function GoalsScreen() {
  const { data } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<Category>("All");

  const filtered =
    selected === "All"
      ? data.goals
      : data.goals.filter(
          (g) => g.category === selected.toLowerCase()
        );

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const avgProgress =
    data.goals.reduce((sum, g) => sum + g.progress, 0) / data.goals.length;

  return (
    <View style={[styles.root, { backgroundColor: "#0A0908" }]}>
      <LuxuryBackground />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 16, paddingBottom: 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.screenLabel, { color: colors.mutedForeground }]}>
              180 DAYS
            </Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              Missions
            </Text>
          </View>
          <View style={styles.overallWrap}>
            <Text style={[styles.overallPct, { color: colors.gold }]}>
              {Math.round(avgProgress)}%
            </Text>
            <Text style={[styles.overallLabel, { color: colors.mutedForeground }]}>
              overall
            </Text>
          </View>
        </View>

        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {CATEGORIES.map((cat) => {
            const isActive = cat === selected;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelected(cat)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isActive
                      ? colors.gold
                      : colors.surface,
                    borderColor: isActive ? colors.gold : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: isActive ? "#050505" : colors.mutedForeground },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Mission Cards */}
        <View>
          {filtered.map((goal) => (
            <MissionCard key={goal.id} goal={goal} />
          ))}
        </View>

        {/* Summary */}
        <View
          style={[
            styles.summaryCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Feather name="target" size={14} color={colors.gold} />
          <Text style={[styles.summaryText, { color: colors.mutedForeground }]}>
            {data.goals.filter((g) => g.progress === 100).length} missions
            complete ·{" "}
            {data.goals.filter((g) => g.progress < 100).length} in progress
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 20,
  },
  screenLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 3,
  },
  screenTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
    marginTop: 2,
  },
  overallWrap: { alignItems: "flex-end" },
  overallPct: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
  },
  overallLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    letterSpacing: 1,
  },
  filterRow: {
    paddingBottom: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 4,
  },
  summaryText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
});
