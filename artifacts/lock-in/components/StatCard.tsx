import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon?: React.ComponentProps<typeof Feather>["name"];
  accent?: string;
  small?: boolean;
}

export default function StatCard({
  label,
  value,
  sub,
  icon,
  accent,
  small,
}: StatCardProps) {
  const colors = useColors();
  const accentColor = accent ?? colors.primary;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: accentColor + "2A",
          shadowColor: accentColor,
        },
        small && styles.cardSmall,
      ]}
    >
      {icon && (
        <View style={[styles.iconWrap, { backgroundColor: accentColor + "22" }]}>
          <Feather name={icon} size={small ? 12 : 14} color={accentColor} />
        </View>
      )}
      <Text
        style={[
          styles.value,
          { color: accentColor },
          small && styles.valueSmall,
        ]}
      >
        {value}
      </Text>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      {sub && (
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {sub}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    flex: 1,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  cardSmall: {
    padding: 10,
    borderRadius: 10,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  value: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  valueSmall: {
    fontSize: 16,
  },
  label: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginTop: 2,
    textAlign: "center",
  },
  sub: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
    textAlign: "center",
  },
});
