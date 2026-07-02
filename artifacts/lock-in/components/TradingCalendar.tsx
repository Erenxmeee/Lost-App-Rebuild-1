import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { JournalEntry } from "@/context/AppContext";

const GOLD = "#F0C040";
const GREEN = "#34D399";
const RED = "#EF4444";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

function toISO(y: number, m: number, d: number): string {
  const mm = String(m + 1).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

interface DayAgg {
  trades: number;
  wins: number;
  losses: number;
  bes: number;
  pnl: number;
}

function aggregateByDate(entries: JournalEntry[]): Record<string, DayAgg> {
  const map: Record<string, DayAgg> = {};
  for (const e of entries) {
    const agg = map[e.date] ?? { trades: 0, wins: 0, losses: 0, bes: 0, pnl: 0 };
    agg.trades += 1;
    if (e.result === "win") agg.wins += 1;
    else if (e.result === "loss") agg.losses += 1;
    else agg.bes += 1;
    agg.pnl += e.pnl;
    map[e.date] = agg;
  }
  return map;
}

interface TradingCalendarProps {
  entries: JournalEntry[];
  onSelectDate: (date: string) => void;
}

export default function TradingCalendar({ entries, onSelectDate }: TradingCalendarProps) {
  const colors = useColors();
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const aggByDate = useMemo(() => aggregateByDate(entries), [entries]);
  const todayISO = toISO(today.getFullYear(), today.getMonth(), today.getDate());

  const { cells, monthPnl, monthTrades } = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list: { day: number | null; iso: string | null }[] = [];
    for (let i = 0; i < firstDay; i++) list.push({ day: null, iso: null });
    let pnlSum = 0;
    let tradeSum = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toISO(viewYear, viewMonth, d);
      const agg = aggByDate[iso];
      if (agg) {
        pnlSum += agg.pnl;
        tradeSum += agg.trades;
      }
      list.push({ day: d, iso });
    }
    return { cells: list, monthPnl: pnlSum, monthTrades: tradeSum };
  }, [viewYear, viewMonth, aggByDate]);

  function goPrevMonth() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); } else { setViewMonth((m) => m - 1); }
  }
  function goNextMonth() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); } else { setViewMonth((m) => m + 1); }
  }

  return (
    <View style={[styles.wrap, { borderColor: GOLD + "30" }]}>
      <LinearGradient colors={["#1C1400", "#080810"]} style={StyleSheet.absoluteFill} />

      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Feather name="calendar" size={14} color={GOLD} />
          <Text style={[styles.headerTitle, { color: GOLD }]}>TRADING CALENDAR</Text>
        </View>
        <View style={styles.navRow}>
          <Pressable onPress={goPrevMonth} style={[styles.navBtn, { borderColor: "#1E1E35" }]} testID="calendar-prev-month">
            <Feather name="chevron-left" size={16} color={colors.mutedForeground} />
          </Pressable>
          <Text style={[styles.monthLabel, { color: colors.foreground }]}>
            {MONTH_NAMES[viewMonth]} {viewYear}
          </Text>
          <Pressable onPress={goNextMonth} style={[styles.navBtn, { borderColor: "#1E1E35" }]} testID="calendar-next-month">
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </Pressable>
        </View>
      </View>

      <View style={styles.summaryRow}>
        <Text style={[styles.summaryText, { color: colors.mutedForeground }]}>
          {monthTrades} trade{monthTrades === 1 ? "" : "s"} this month
        </Text>
        <Text style={[styles.summaryPnl, { color: monthPnl > 0 ? GREEN : monthPnl < 0 ? RED : colors.mutedForeground }]}>
          {monthPnl > 0 ? "+" : ""}{monthPnl.toFixed(2)}
        </Text>
      </View>

      <View style={styles.weekdayRow}>
        {WEEKDAY_LABELS.map((w, i) => (
          <Text key={`${w}-${i}`} style={[styles.weekdayLabel, { color: "#3A3A55" }]}>{w}</Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((cell, idx) => {
          if (cell.day === null || cell.iso === null) {
            return <View key={`empty-${idx}`} style={styles.cell} />;
          }
          const agg = aggByDate[cell.iso];
          const isToday = cell.iso === todayISO;
          let bg = "#13131F";
          let border = "#1E1E35";
          let textColor = colors.foreground;
          if (agg && agg.trades > 0) {
            if (agg.pnl > 0) { bg = "#00281C"; border = GREEN + "70"; textColor = GREEN; }
            else if (agg.pnl < 0) { bg = "#2C0E0E"; border = RED + "70"; textColor = RED; }
            else { bg = "#1A1A2C"; border = "#3A3A55"; textColor = colors.foreground; }
          }
          return (
            <Pressable
              key={cell.iso}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onSelectDate(cell.iso!); }}
              style={[
                styles.cell,
                styles.dayCell,
                { backgroundColor: bg, borderColor: isToday ? GOLD : border },
              ]}
              testID={`calendar-day-${cell.iso}`}
            >
              <Text style={[styles.dayNum, { color: isToday ? GOLD : textColor }]}>{cell.day}</Text>
              {agg && agg.trades > 0 ? (
                <>
                  <Text style={[styles.dayPnl, { color: textColor }]} numberOfLines={1}>
                    {agg.pnl > 0 ? "+" : ""}{agg.pnl.toFixed(0)}
                  </Text>
                  <View style={styles.dayDotsRow}>
                    {agg.wins > 0 && <View style={[styles.miniDot, { backgroundColor: GREEN }]} />}
                    {agg.losses > 0 && <View style={[styles.miniDot, { backgroundColor: RED }]} />}
                    {agg.bes > 0 && <View style={[styles.miniDot, { backgroundColor: colors.mutedForeground }]} />}
                  </View>
                </>
              ) : (
                <View style={styles.dayEmptyDot} />
              )}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: GREEN }]} />
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Profit</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: RED }]} />
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Loss</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: "#3A3A55" }]} />
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>No trades</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14, overflow: "hidden" },
  header: { marginBottom: 10 },
  headerTitleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  headerTitle: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 2.5 },
  navRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  navBtn: { width: 30, height: 30, borderRadius: 8, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  monthLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  summaryText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  summaryPnl: { fontSize: 13, fontFamily: "Inter_700Bold" },
  weekdayRow: { flexDirection: "row", marginBottom: 4 },
  weekdayLabel: { flex: 1, textAlign: "center", fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 1 },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: `${100 / 7}%`, aspectRatio: 0.85, padding: 2 },
  dayCell: {
    flex: 1, borderRadius: 8, borderWidth: 1, alignItems: "center", justifyContent: "center", paddingVertical: 4, gap: 2,
  },
  dayNum: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  dayPnl: { fontSize: 8, fontFamily: "Inter_700Bold" },
  dayDotsRow: { flexDirection: "row", gap: 2, marginTop: 1 },
  miniDot: { width: 3, height: 3, borderRadius: 1.5 },
  dayEmptyDot: { width: 3, height: 3, borderRadius: 1.5, marginTop: 3 },
  legendRow: { flexDirection: "row", gap: 14, marginTop: 10, justifyContent: "center" },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendSwatch: { width: 7, height: 7, borderRadius: 3.5 },
  legendText: { fontSize: 9, fontFamily: "Inter_400Regular" },
});
