import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import JournalModal from "@/components/JournalModal";
import LuxuryBackground from "@/components/LuxuryBackground";
import ProgressRing from "@/components/ProgressRing";
import TradingCalendar from "@/components/TradingCalendar";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const GOLD   = "#F0C040";
const EMERALD= "#00C896";
const RED    = "#EF4444";
const GREEN  = "#34D399";

function pad(n: number) { return String(n).padStart(2, "0"); }
function formatElapsed(ms: number) {
  const total = Math.floor(ms / 1000);
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

export default function TradingScreen() {
  const { data, addTrade, removeTrade, addFundedAccount, removeFundedAccount,
    addBacktestHours, startBacktestTimer, stopBacktestTimer } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const ts = data.tradeStats;
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [rrInput, setRrInput] = useState("2.0");
  const [addHoursInput, setAddHoursInput] = useState("0.5");
  const [elapsed, setElapsed] = useState(0);
  const [journalDate, setJournalDate] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (ts.backtestRunning && ts.backtestSessionStart) {
      timerRef.current = setInterval(() => {
        setElapsed(Date.now() - (ts.backtestSessionStart ?? Date.now()));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setElapsed(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [ts.backtestRunning, ts.backtestSessionStart]);

  const backtestPct = ts.backtestTarget > 0 ? Math.min(100, Math.round((ts.backtestHours / ts.backtestTarget) * 100)) : 0;
  const fundedPct   = ts.targetFundedAccounts > 0 ? Math.round((ts.fundedAccounts / ts.targetFundedAccounts) * 100) : 0;
  const tradeColor  = ts.todayTrades >= ts.maxDailyTrades ? RED : EMERALD;
  const rr          = parseFloat(rrInput) || 1.0;
  const recentLog   = [...(ts.tradeLog ?? [])].reverse().slice(0, 20);
  const liveHours   = ts.backtestRunning ? parseFloat((ts.backtestHours + elapsed / 3_600_000).toFixed(2)) : ts.backtestHours;

  function onWin()  { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); addTrade(true, rr); }
  function onLoss() { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);   addTrade(false, rr); }
  function onToggleTimer() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (ts.backtestRunning) { stopBacktestTimer(); } else { startBacktestTimer(); }
  }
  function onAddHours() {
    const h = parseFloat(addHoursInput);
    if (isNaN(h) || h <= 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addBacktestHours(h);
    setAddHoursInput("0.5");
  }

  return (
    <View style={[styles.root, { backgroundColor: "#0A0908" }]}>
      <LuxuryBackground />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.screenLabel, { color: colors.mutedForeground }]}>TRADING</Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>Command Center</Text>
          </View>
          <View style={[styles.liveBadge, { borderColor: EMERALD + "40", backgroundColor: "#001E16" }]}>
            <View style={[styles.liveDot, { backgroundColor: EMERALD }]} />
            <Text style={[styles.liveText, { color: EMERALD }]}>LIVE</Text>
          </View>
        </View>

        {/* RINGS ROW */}
        <View style={styles.ringsRow}>
          <View style={[styles.ringCard, { backgroundColor: "#0C0C18", borderColor: EMERALD + "30" }]}>
            <ProgressRing progress={ts.winRate} size={118} strokeWidth={7} color={EMERALD} bgColor="#0C1814" glowOpacity={0.18} accentColor={GOLD} />
            <View style={styles.ringCenter}>
              <Text style={[styles.ringVal, { color: EMERALD }]}>{ts.winRate}%</Text>
              <Text style={[styles.ringLbl, { color: colors.mutedForeground }]}>WIN RATE</Text>
            </View>
          </View>
          <View style={[styles.ringCard, { backgroundColor: "#0C0C18", borderColor: GOLD + "30" }]}>
            <ProgressRing progress={backtestPct} size={118} strokeWidth={7} color={GOLD} bgColor="#14120A" glowOpacity={0.18} accentColor={EMERALD} />
            <View style={styles.ringCenter}>
              <Text style={[styles.ringVal, { color: GOLD }]}>{liveHours.toFixed(1)}h</Text>
              <Text style={[styles.ringLbl, { color: colors.mutedForeground }]}>BACKTEST</Text>
            </View>
          </View>
        </View>

        {/* QUICK STATS ROW */}
        <View style={styles.quickStats}>
          {[
            { lbl: "TOTAL TRADES", val: String(ts.totalTrades), color: EMERALD, bg: ["#001E16", "#080810"] as [string,string] },
            { lbl: "PROFIT FACTOR", val: ts.profitFactor > 0 ? `${ts.profitFactor}x` : "—", color: GOLD, bg: ["#1C1400", "#080810"] as [string,string] },
            { lbl: "FUNDED", val: `${ts.fundedAccounts}/${ts.targetFundedAccounts}`, color: GREEN, bg: ["#001A10", "#080810"] as [string,string] },
          ].map((s) => (
            <View key={s.lbl} style={[styles.quickStat, { borderColor: s.color + "25" }]}>
              <LinearGradient colors={s.bg} style={StyleSheet.absoluteFill} />
              <Text style={[styles.quickVal, { color: s.color }]}>{s.val}</Text>
              <Text style={[styles.quickLbl, { color: colors.mutedForeground }]}>{s.lbl}</Text>
            </View>
          ))}
        </View>

        {/* ── TRADE LOGGER ── */}
        <View style={[styles.section, { borderColor: EMERALD + "30" }]}>
          <LinearGradient colors={["#001E16", "#080810"]} style={StyleSheet.absoluteFill} />
          <View style={styles.sectionHeader}>
            <Feather name="edit-3" size={14} color={EMERALD} />
            <Text style={[styles.sectionTitle, { color: EMERALD }]}>TRADE LOGGER</Text>
          </View>

          {/* RR Input */}
          <View style={styles.rrRow}>
            <Text style={[styles.rrLabel, { color: colors.mutedForeground }]}>Risk : Reward (R)</Text>
            <View style={[styles.rrInputWrap, { borderColor: EMERALD + "50", backgroundColor: "#0C1814" }]}>
              <Pressable onPress={() => setRrInput(v => String(Math.max(0.5, parseFloat(v) - 0.5)))} style={styles.rrBtn}>
                <Feather name="minus" size={14} color={EMERALD} />
              </Pressable>
              <TextInput
                value={rrInput}
                onChangeText={setRrInput}
                keyboardType="decimal-pad"
                style={[styles.rrInput, { color: GOLD }]}
                selectTextOnFocus
              />
              <Text style={[styles.rrR, { color: colors.mutedForeground }]}>R</Text>
              <Pressable onPress={() => setRrInput(v => String(parseFloat((parseFloat(v) + 0.5).toFixed(1))))} style={styles.rrBtn}>
                <Feather name="plus" size={14} color={EMERALD} />
              </Pressable>
            </View>
          </View>

          {/* WIN / LOSS Buttons */}
          <View style={styles.wlRow}>
            <Pressable onPress={onWin} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.82 : 1 })}>
              <LinearGradient colors={["#003D26", GREEN, "#003D26"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.winBtn}>
                <Feather name="trending-up" size={20} color="#080810" />
                <Text style={styles.wlBtnText}>WIN</Text>
                <Text style={styles.wlBtnSub}>+{rr.toFixed(1)}R</Text>
              </LinearGradient>
            </Pressable>
            <Pressable onPress={onLoss} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.82 : 1 })}>
              <LinearGradient colors={["#3D1414", RED, "#3D1414"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.lossBtn}>
                <Feather name="trending-down" size={20} color="#080810" />
                <Text style={styles.wlBtnText}>LOSS</Text>
                <Text style={styles.wlBtnSub}>-1R</Text>
              </LinearGradient>
            </Pressable>
          </View>

          {/* DAILY LIMIT */}
          <View style={[styles.dailyRow, { borderColor: tradeColor + "30", backgroundColor: "#0C0C18" }]}>
            <View>
              <Text style={[styles.dailyLabel, { color: colors.mutedForeground }]}>DAILY TRADE LIMIT</Text>
              <Text style={[styles.dailyVal, { color: tradeColor }]}>{ts.todayTrades} / {ts.maxDailyTrades}</Text>
            </View>
            <View style={styles.dailyDots}>
              {Array.from({ length: ts.maxDailyTrades }, (_, i) => (
                <View key={i} style={[styles.dailyDot, { backgroundColor: i < ts.todayTrades ? tradeColor : "#1E1E35" }]} />
              ))}
            </View>
            {ts.todayTrades >= ts.maxDailyTrades && (
              <Text style={[styles.limitMsg, { color: RED }]}>LIMIT REACHED — Step away</Text>
            )}
          </View>

          {/* RECENT TRADES */}
          {recentLog.length > 0 && (
            <View>
              <Text style={[styles.recentTitle, { color: colors.mutedForeground }]}>RECENT TRADES</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                <View style={styles.tradeRow}>
                  {recentLog.map((t) => (
                    <Pressable
                      key={t.id}
                      onLongPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                        Alert.alert("Remove Trade", `Remove this ${t.isWin ? "WIN" : "LOSS"} (${t.rr}R)?`, [
                          { text: "Cancel", style: "cancel" },
                          { text: "Remove", style: "destructive", onPress: () => removeTrade(t.id) },
                        ]);
                      }}
                      style={[styles.tradePill, { backgroundColor: t.isWin ? GREEN + "20" : RED + "20", borderColor: t.isWin ? GREEN + "60" : RED + "60" }]}
                    >
                      <Text style={[styles.tradePillText, { color: t.isWin ? GREEN : RED }]}>
                        {t.isWin ? "W" : "L"} {t.rr}R
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
              <Text style={[styles.longPressHint, { color: "#3A3A55" }]}>Long-press a trade to remove it</Text>
            </View>
          )}
        </View>

        {/* ── BACKTEST TIMER ── */}
        <View style={[styles.section, { borderColor: GOLD + "30" }]}>
          <LinearGradient colors={["#1C1400", "#080810"]} style={StyleSheet.absoluteFill} />
          <View style={styles.sectionHeader}>
            <Feather name="clock" size={14} color={GOLD} />
            <Text style={[styles.sectionTitle, { color: GOLD }]}>BACKTEST SESSION</Text>
          </View>

          <View style={styles.btProgressRow}>
            <View style={[styles.btTrack, { backgroundColor: "#1A1A2C" }]}>
              <LinearGradient
                colors={["#9A7828", GOLD, "#F5D060", GOLD, "#9A7828"]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={[styles.btFill, { width: `${backtestPct}%` }]}
              />
            </View>
            <Text style={[styles.btPct, { color: GOLD }]}>{backtestPct}%</Text>
          </View>
          <Text style={[styles.btHoursLabel, { color: colors.mutedForeground }]}>
            {liveHours.toFixed(2)}h / {ts.backtestTarget}h completed
          </Text>

          {ts.backtestRunning && (
            <View style={[styles.timerBox, { borderColor: GOLD + "40", backgroundColor: "#14120A" }]}>
              <Feather name="clock" size={14} color={GOLD} />
              <Text style={[styles.timerText, { color: GOLD }]}>{formatElapsed(elapsed)}</Text>
              <Text style={[styles.timerSub, { color: colors.mutedForeground }]}>SESSION ACTIVE</Text>
            </View>
          )}

          <Pressable onPress={onToggleTimer} style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}>
            <LinearGradient
              colors={ts.backtestRunning ? [RED + "CC", "#5A1414"] : ["#F5D060", GOLD, "#9A7828"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.timerBtn}
            >
              <Feather name={ts.backtestRunning ? "square" : "play"} size={16} color="#080810" />
              <Text style={styles.timerBtnText}>{ts.backtestRunning ? "STOP SESSION" : "START SESSION"}</Text>
            </LinearGradient>
          </Pressable>

          <View style={styles.addHoursRow}>
            <Text style={[styles.addHoursLabel, { color: colors.mutedForeground }]}>Add hours manually</Text>
            <View style={styles.addHoursRight}>
              <View style={[styles.addHoursInput, { borderColor: "#1E1E35", backgroundColor: "#0C0C18" }]}>
                <TextInput
                  value={addHoursInput}
                  onChangeText={setAddHoursInput}
                  keyboardType="decimal-pad"
                  style={[styles.addHoursText, { color: colors.foreground }]}
                  selectTextOnFocus
                />
                <Text style={[styles.addHoursUnit, { color: colors.mutedForeground }]}>h</Text>
              </View>
              <Pressable onPress={onAddHours} style={({ pressed }) => [styles.addHoursBtn, { backgroundColor: GOLD, opacity: pressed ? 0.8 : 1 }]}>
                <Feather name="plus" size={16} color="#080810" />
              </Pressable>
            </View>
          </View>
        </View>

        {/* ── FUNDED ACCOUNTS ── */}
        <View style={[styles.section, { borderColor: GREEN + "30" }]}>
          <LinearGradient colors={["#001A10", "#080810"]} style={StyleSheet.absoluteFill} />
          <View style={styles.sectionHeader}>
            <Feather name="briefcase" size={14} color={GREEN} />
            <Text style={[styles.sectionTitle, { color: GREEN }]}>FUNDED ACCOUNTS</Text>
          </View>

          <View style={styles.fundedMain}>
            <View>
              <Text style={[styles.fundedBig, { color: GREEN }]}>{ts.fundedAccounts}</Text>
              <Text style={[styles.fundedSub, { color: colors.mutedForeground }]}>of {ts.targetFundedAccounts} target</Text>
            </View>
            <View style={styles.fundedBtns}>
              <TouchableOpacity onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); removeFundedAccount(); }}
                style={[styles.fundedBtn, { borderColor: RED + "50", backgroundColor: "#0C0C18" }]}>
                <Feather name="minus" size={18} color={RED} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); addFundedAccount(); }}
                style={[styles.fundedBtn, { borderColor: GREEN + "50", backgroundColor: "#0C0C18" }]}>
                <Feather name="plus" size={18} color={GREEN} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.fundedTrack, { backgroundColor: "#1A1A2C" }]}>
            <LinearGradient
              colors={[GREEN, "#A7F3D0", GREEN]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={[styles.fundedFill, { width: `${fundedPct}%` }]}
            />
          </View>

          <View style={styles.fundedGrid}>
            {Array.from({ length: ts.targetFundedAccounts }, (_, i) => (
              <Pressable
                key={i}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  if (i < ts.fundedAccounts) { removeFundedAccount(); } else { addFundedAccount(); }
                }}
                style={[
                  styles.fundedDot,
                  { backgroundColor: i < ts.fundedAccounts ? GREEN + "30" : "#13131F",
                    borderColor: i < ts.fundedAccounts ? GREEN + "80" : "#1E1E35" },
                ]}
              >
                {i < ts.fundedAccounts && <Feather name="check" size={8} color={GREEN} />}
              </Pressable>
            ))}
          </View>
          <Text style={[styles.fundedPct, { color: GREEN }]}>{fundedPct}% of goal achieved</Text>
        </View>

        {/* ── TRADING CALENDAR / JOURNAL ── */}
        <TradingCalendar
          entries={data.journalEntries}
          onSelectDate={(date) => setJournalDate(date)}
        />
      </ScrollView>

      <JournalModal
        visible={journalDate !== null}
        date={journalDate}
        onClose={() => setJournalDate(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 },
  screenLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 3 },
  screenTitle: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -1, marginTop: 2 },
  liveBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1, gap: 5 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 2 },
  ringsRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  ringCard: { flex: 1, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center", paddingVertical: 18, position: "relative" },
  ringCenter: { position: "absolute", alignItems: "center" },
  ringVal: { fontSize: 20, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  ringLbl: { fontSize: 7, fontFamily: "Inter_700Bold", letterSpacing: 1.5, marginTop: 2 },
  quickStats: { flexDirection: "row", gap: 8, marginBottom: 16 },
  quickStat: { flex: 1, borderRadius: 12, borderWidth: 1, alignItems: "center", padding: 12, overflow: "hidden" },
  quickVal: { fontSize: 16, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  quickLbl: { fontSize: 7, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginTop: 3 },
  section: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14, overflow: "hidden" },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  sectionTitle: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 2.5 },
  rrRow: { marginBottom: 12 },
  rrLabel: { fontSize: 10, fontFamily: "Inter_500Medium", letterSpacing: 1, marginBottom: 8 },
  rrInputWrap: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, overflow: "hidden" },
  rrBtn: { paddingHorizontal: 14, paddingVertical: 10 },
  rrInput: { flex: 1, textAlign: "center", fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  rrR: { fontSize: 14, fontFamily: "Inter_500Medium", paddingRight: 4 },
  wlRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  winBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 18, borderRadius: 14 },
  lossBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 18, borderRadius: 14 },
  wlBtnText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#080810", letterSpacing: 1 },
  wlBtnSub: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#08081090" },
  dailyRow: { borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 12 },
  dailyLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 2, marginBottom: 4 },
  dailyVal: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -1, marginBottom: 10 },
  dailyDots: { flexDirection: "row", gap: 8 },
  dailyDot: { flex: 1, height: 5, borderRadius: 3 },
  limitMsg: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.5, marginTop: 8 },
  recentTitle: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 2, marginTop: 4 },
  tradeRow: { flexDirection: "row", gap: 6, paddingBottom: 4 },
  tradePill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  tradePillText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  longPressHint: { fontSize: 9, fontFamily: "Inter_400Regular", marginTop: 6 },
  btProgressRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6 },
  btTrack: { flex: 1, height: 4, borderRadius: 2, overflow: "hidden" },
  btFill: { height: "100%", borderRadius: 2 },
  btPct: { fontSize: 12, fontFamily: "Inter_700Bold" },
  btHoursLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 14 },
  timerBox: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 12, alignItems: "center", gap: 4 },
  timerText: { fontSize: 36, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  timerSub: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 2 },
  timerBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 15, borderRadius: 14, marginBottom: 12 },
  timerBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#080810", letterSpacing: 1 },
  addHoursRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  addHoursLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  addHoursRight: { flexDirection: "row", gap: 8, alignItems: "center" },
  addHoursInput: { flexDirection: "row", alignItems: "center", borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, gap: 4 },
  addHoursText: { fontSize: 16, fontFamily: "Inter_600SemiBold", minWidth: 40, textAlign: "center" },
  addHoursUnit: { fontSize: 13, fontFamily: "Inter_500Medium" },
  addHoursBtn: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  fundedMain: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  fundedBig: { fontSize: 52, fontFamily: "Inter_700Bold", letterSpacing: -3 },
  fundedSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: -6 },
  fundedBtns: { flexDirection: "row", gap: 10 },
  fundedBtn: { width: 46, height: 46, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  fundedTrack: { height: 5, borderRadius: 3, overflow: "hidden", marginBottom: 14 },
  fundedFill: { height: "100%", borderRadius: 3 },
  fundedGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  fundedDot: { width: 34, height: 34, borderRadius: 8, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  fundedPct: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
});
