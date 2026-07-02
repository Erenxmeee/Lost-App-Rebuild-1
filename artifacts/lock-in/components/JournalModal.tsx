import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import * as FileSystem from "expo-file-system/legacy";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useApp } from "@/context/AppContext";
import type { JournalDirection, JournalEntry, JournalResult } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const GOLD = "#F0C040";
const EMERALD = "#00C896";
const GREEN = "#34D399";
const RED = "#EF4444";

const SCREENSHOTS_DIR = `${FileSystem.documentDirectory ?? ""}trade-screenshots/`;

async function ensureDir() {
  if (Platform.OS === "web") return;
  const info = await FileSystem.getInfoAsync(SCREENSHOTS_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(SCREENSHOTS_DIR, { intermediates: true });
  }
}

async function persistImage(tempUri: string): Promise<string> {
  if (Platform.OS === "web") return tempUri;
  await ensureDir();
  const ext = tempUri.split(".").pop()?.split("?")[0] || "jpg";
  const filename = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}.${ext}`;
  const dest = `${SCREENSHOTS_DIR}${filename}`;
  await FileSystem.copyAsync({ from: tempUri, to: dest });
  return dest;
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

interface FormState {
  pair: string;
  direction: JournalDirection;
  entryPrice: string;
  stopLoss: string;
  takeProfit: string;
  result: JournalResult;
  pnl: string;
  riskPercent: string;
  executionRating: number;
  psychologyRating: number;
  setupRating: number;
  lessonsLearned: string;
  tags: string[];
  mood: string;
  notes: string;
  screenshots: string[];
}

const EMPTY_FORM: FormState = {
  pair: "",
  direction: "buy",
  entryPrice: "",
  stopLoss: "",
  takeProfit: "",
  result: "win",
  pnl: "",
  riskPercent: "",
  executionRating: 0,
  psychologyRating: 0,
  setupRating: 0,
  lessonsLearned: "",
  tags: [],
  mood: "",
  notes: "",
  screenshots: [],
};

const MOOD_OPTIONS = ["🔥", "😌", "😐", "😤", "😰", "🤯"];
const TAG_OPTIONS = ["Revenge Trade", "FOMO", "Overleveraged", "Patient", "Disciplined", "Chased Entry", "Perfect Setup", "News Impact"];

interface JournalModalProps {
  visible: boolean;
  date: string | null;
  onClose: () => void;
}

export default function JournalModal({ visible, date, onClose }: JournalModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { entriesForDate, addJournalEntry, updateJournalEntry, deleteJournalEntry } = useApp();

  const [mode, setMode] = useState<"list" | "form">("list");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const entries: JournalEntry[] = date ? entriesForDate(date) : [];
  const dayPnl = entries.reduce((s, e) => s + e.pnl, 0);

  useEffect(() => {
    if (visible) {
      setMode("list");
      setEditingId(null);
      setForm(EMPTY_FORM);
    }
  }, [visible, date]);

  function openNewForm() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setForm(EMPTY_FORM);
    setEditingId(null);
    setMode("form");
  }

  function openEditForm(entry: JournalEntry) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setForm({
      pair: entry.pair,
      direction: entry.direction,
      entryPrice: entry.entryPrice,
      stopLoss: entry.stopLoss,
      takeProfit: entry.takeProfit,
      result: entry.result,
      pnl: String(entry.pnl),
      riskPercent: entry.riskPercent ?? "",
      executionRating: entry.executionRating ?? 0,
      psychologyRating: entry.psychologyRating ?? 0,
      setupRating: entry.setupRating ?? 0,
      lessonsLearned: entry.lessonsLearned ?? "",
      tags: entry.tags ?? [],
      mood: entry.mood ?? "",
      notes: entry.notes,
      screenshots: entry.screenshots,
    });
    setEditingId(entry.id);
    setMode("form");
  }

  function confirmDelete(entry: JournalEntry) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    Alert.alert(
      "Delete Trade",
      `Delete this ${entry.pair || "trade"} entry? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteJournalEntry(entry.id) },
      ],
    );
  }

  async function pickImage(source: "camera" | "library") {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    let result: ImagePicker.ImagePickerResult;
    if (source === "camera") {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Camera Access Needed", "Enable camera access in settings to capture trade screenshots.");
        return;
      }
      result = await ImagePicker.launchCameraAsync({ quality: 0.7, allowsEditing: false });
    } else {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Photo Access Needed", "Enable photo library access in settings to attach trade screenshots.");
        return;
      }
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.7,
        allowsMultipleSelection: true,
      });
    }
    if (result.canceled || !result.assets?.length) return;
    const persisted = await Promise.all(result.assets.map((a) => persistImage(a.uri)));
    setForm((f) => ({ ...f, screenshots: [...f.screenshots, ...persisted] }));
  }

  function removeScreenshot(uri: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setForm((f) => ({ ...f, screenshots: f.screenshots.filter((s) => s !== uri) }));
  }

  function onSave() {
    if (!date) return;
    if (!form.pair.trim()) {
      Alert.alert("Missing Pair", "Enter the instrument or pair you traded.");
      return;
    }
    const pnlNum = parseFloat(form.pnl);
    setSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const payload = {
      date,
      pair: form.pair.trim().toUpperCase(),
      direction: form.direction,
      entryPrice: form.entryPrice.trim(),
      stopLoss: form.stopLoss.trim(),
      takeProfit: form.takeProfit.trim(),
      result: form.result,
      pnl: isNaN(pnlNum) ? 0 : pnlNum,
      riskPercent: form.riskPercent.trim(),
      executionRating: form.executionRating,
      psychologyRating: form.psychologyRating,
      setupRating: form.setupRating,
      lessonsLearned: form.lessonsLearned.trim(),
      tags: form.tags,
      mood: form.mood,
      notes: form.notes.trim(),
      screenshots: form.screenshots,
    };
    if (editingId) {
      updateJournalEntry(editingId, payload);
    } else {
      addJournalEntry(payload);
    }
    setSaving(false);
    setMode("list");
  }

  const resultColor = (r: JournalResult) => (r === "win" ? GREEN : r === "loss" ? RED : colors.mutedForeground);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <LinearGradient colors={["#0F0F1C", colors.background]} style={StyleSheet.absoluteFill} />

        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <View>
            <Text style={[styles.headerLabel, { color: colors.mutedForeground }]}>
              {mode === "form" ? (editingId ? "EDIT TRADE" : "NEW TRADE") : "TRADE JOURNAL"}
            </Text>
            <Text style={[styles.headerDate, { color: colors.foreground }]}>{date ? formatDate(date) : ""}</Text>
          </View>
          <Pressable
            onPress={mode === "form" ? () => setMode("list") : onClose}
            style={[styles.closeBtn, { borderColor: "#1E1E35" }]}
            testID="journal-modal-close"
          >
            <Feather name={mode === "form" ? "arrow-left" : "x"} size={18} color={colors.foreground} />
          </Pressable>
        </View>

        {mode === "list" ? (
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {entries.length > 0 && (
              <View style={[styles.daySummary, { borderColor: dayPnl >= 0 ? GREEN + "40" : RED + "40" }]}>
                <Text style={[styles.daySummaryLabel, { color: colors.mutedForeground }]}>DAY PnL</Text>
                <Text style={[styles.daySummaryVal, { color: dayPnl >= 0 ? GREEN : RED }]}>
                  {dayPnl > 0 ? "+" : ""}{dayPnl.toFixed(2)}
                </Text>
                <Text style={[styles.daySummarySub, { color: colors.mutedForeground }]}>
                  {entries.length} trade{entries.length === 1 ? "" : "s"}
                </Text>
              </View>
            )}

            {entries.length === 0 ? (
              <View style={styles.emptyState}>
                <Feather name="book-open" size={32} color="#3A3A55" />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No trades logged for this day yet.
                </Text>
              </View>
            ) : (
              entries.map((entry) => (
                <Pressable
                  key={entry.id}
                  onPress={() => openEditForm(entry)}
                  onLongPress={() => confirmDelete(entry)}
                  style={[styles.entryCard, { borderColor: resultColor(entry.result) + "40" }]}
                  testID={`journal-entry-${entry.id}`}
                >
                  <View style={styles.entryTopRow}>
                    <View style={styles.entryPairRow}>
                      <Feather
                        name={entry.direction === "buy" ? "trending-up" : "trending-down"}
                        size={14}
                        color={resultColor(entry.result)}
                      />
                      <Text style={[styles.entryPair, { color: colors.foreground }]}>{entry.pair}</Text>
                      <View style={[styles.resultBadge, { backgroundColor: resultColor(entry.result) + "20" }]}>
                        <Text style={[styles.resultBadgeText, { color: resultColor(entry.result) }]}>
                          {entry.result.toUpperCase()}
                        </Text>
                      </View>
                      {entry.mood ? <Text style={styles.moodEmoji}>{entry.mood}</Text> : null}
                    </View>
                    <Text style={[styles.entryPnl, { color: entry.pnl >= 0 ? GREEN : RED }]}>
                      {entry.pnl > 0 ? "+" : ""}{entry.pnl.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.entryDetailsRow}>
                    <Text style={[styles.entryDetail, { color: colors.mutedForeground }]}>
                      Entry {entry.entryPrice || "—"}
                    </Text>
                    <Text style={[styles.entryDetail, { color: colors.mutedForeground }]}>
                      SL {entry.stopLoss || "—"}
                    </Text>
                    <Text style={[styles.entryDetail, { color: colors.mutedForeground }]}>
                      TP {entry.takeProfit || "—"}
                    </Text>
                  </View>
                  {entry.notes ? (
                    <Text style={[styles.entryNotes, { color: colors.mutedForeground }]} numberOfLines={2}>
                      {entry.notes}
                    </Text>
                  ) : null}
                  {entry.screenshots.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                      <View style={{ flexDirection: "row", gap: 6 }}>
                        {entry.screenshots.map((uri) => (
                          <Image key={uri} source={{ uri }} style={styles.thumb} contentFit="cover" />
                        ))}
                      </View>
                    </ScrollView>
                  )}
                  <Text style={[styles.longPressHint, { color: "#3A3A55" }]}>Tap to edit · Long-press to delete</Text>
                </Pressable>
              ))
            )}
          </ScrollView>
        ) : (
          <KeyboardAwareScrollViewCompat
            contentContainerStyle={styles.scroll}
            bottomOffset={40}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>PAIR / INSTRUMENT</Text>
              <TextInput
                value={form.pair}
                onChangeText={(v) => setForm((f) => ({ ...f, pair: v }))}
                placeholder="e.g. EURUSD, XAUUSD, BTCUSD"
                placeholderTextColor="#3A3A55"
                autoCapitalize="characters"
                style={[styles.input, { color: colors.foreground, borderColor: "#1E1E35", backgroundColor: "#0C0C18" }]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>DIRECTION</Text>
              <View style={styles.segmentRow}>
                {(["buy", "sell"] as JournalDirection[]).map((d) => (
                  <Pressable
                    key={d}
                    onPress={() => setForm((f) => ({ ...f, direction: d }))}
                    style={[
                      styles.segmentBtn,
                      {
                        backgroundColor: form.direction === d ? (d === "buy" ? GREEN + "25" : RED + "25") : "#0C0C18",
                        borderColor: form.direction === d ? (d === "buy" ? GREEN : RED) : "#1E1E35",
                      },
                    ]}
                  >
                    <Feather name={d === "buy" ? "trending-up" : "trending-down"} size={14} color={form.direction === d ? (d === "buy" ? GREEN : RED) : colors.mutedForeground} />
                    <Text style={[styles.segmentText, { color: form.direction === d ? (d === "buy" ? GREEN : RED) : colors.mutedForeground }]}>
                      {d.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.rowGroup}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>ENTRY PRICE</Text>
                <TextInput
                  value={form.entryPrice}
                  onChangeText={(v) => setForm((f) => ({ ...f, entryPrice: v }))}
                  placeholder="0.00"
                  placeholderTextColor="#3A3A55"
                  keyboardType="decimal-pad"
                  style={[styles.input, { color: colors.foreground, borderColor: "#1E1E35", backgroundColor: "#0C0C18" }]}
                />
              </View>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>PnL</Text>
                <TextInput
                  value={form.pnl}
                  onChangeText={(v) => setForm((f) => ({ ...f, pnl: v }))}
                  placeholder="0.00"
                  placeholderTextColor="#3A3A55"
                  keyboardType="numbers-and-punctuation"
                  style={[styles.input, { color: GOLD, borderColor: GOLD + "40", backgroundColor: "#14120A" }]}
                />
              </View>
            </View>

            <View style={styles.rowGroup}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>STOP LOSS</Text>
                <TextInput
                  value={form.stopLoss}
                  onChangeText={(v) => setForm((f) => ({ ...f, stopLoss: v }))}
                  placeholder="0.00"
                  placeholderTextColor="#3A3A55"
                  keyboardType="decimal-pad"
                  style={[styles.input, { color: colors.foreground, borderColor: "#1E1E35", backgroundColor: "#0C0C18" }]}
                />
              </View>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>TAKE PROFIT</Text>
                <TextInput
                  value={form.takeProfit}
                  onChangeText={(v) => setForm((f) => ({ ...f, takeProfit: v }))}
                  placeholder="0.00"
                  placeholderTextColor="#3A3A55"
                  keyboardType="decimal-pad"
                  style={[styles.input, { color: colors.foreground, borderColor: "#1E1E35", backgroundColor: "#0C0C18" }]}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>RESULT</Text>
              <View style={styles.segmentRow}>
                {(["win", "loss", "be"] as JournalResult[]).map((r) => (
                  <Pressable
                    key={r}
                    onPress={() => setForm((f) => ({ ...f, result: r }))}
                    style={[
                      styles.segmentBtn,
                      {
                        backgroundColor: form.result === r ? resultColor(r) + "25" : "#0C0C18",
                        borderColor: form.result === r ? resultColor(r) : "#1E1E35",
                      },
                    ]}
                  >
                    <Text style={[styles.segmentText, { color: form.result === r ? resultColor(r) : colors.mutedForeground }]}>
                      {r === "be" ? "BREAK EVEN" : r.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.rowGroup}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>RISK %</Text>
                <TextInput
                  value={form.riskPercent}
                  onChangeText={(v) => setForm((f) => ({ ...f, riskPercent: v }))}
                  placeholder="1.0"
                  placeholderTextColor="#3A3A55"
                  keyboardType="decimal-pad"
                  style={[styles.input, { color: colors.foreground, borderColor: "#1E1E35", backgroundColor: "#0C0C18" }]}
                />
              </View>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>MOOD</Text>
                <View style={styles.moodRow}>
                  {MOOD_OPTIONS.map((m) => (
                    <Pressable
                      key={m}
                      onPress={() => setForm((f) => ({ ...f, mood: f.mood === m ? "" : m }))}
                      style={[
                        styles.moodBtn,
                        { borderColor: form.mood === m ? GOLD : "#1E1E35", backgroundColor: form.mood === m ? GOLD + "20" : "#0C0C18" },
                      ]}
                    >
                      <Text style={styles.moodEmoji}>{m}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            {(
              [
                { key: "executionRating", label: "EXECUTION RATING" },
                { key: "psychologyRating", label: "PSYCHOLOGY RATING" },
                { key: "setupRating", label: "SETUP QUALITY RATING" },
              ] as const
            ).map(({ key, label }) => (
              <View key={key} style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
                <View style={styles.starRow}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Pressable
                      key={n}
                      onPress={() =>
                        setForm((f) => ({ ...f, [key]: f[key] === n ? 0 : n }))
                      }
                      hitSlop={6}
                    >
                      <Feather
                        name="star"
                        size={22}
                        color={n <= form[key] ? GOLD : "#2A2A40"}
                        style={n <= form[key] ? styles.starFilled : undefined}
                      />
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>TAGS</Text>
              <View style={styles.tagWrap}>
                {TAG_OPTIONS.map((tag) => {
                  const active = form.tags.includes(tag);
                  return (
                    <Pressable
                      key={tag}
                      onPress={() =>
                        setForm((f) => ({
                          ...f,
                          tags: active ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
                        }))
                      }
                      style={[
                        styles.tagChip,
                        { borderColor: active ? GOLD : "#1E1E35", backgroundColor: active ? GOLD + "1F" : "#0C0C18" },
                      ]}
                    >
                      <Text style={[styles.tagChipText, { color: active ? GOLD : colors.mutedForeground }]}>{tag}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>LESSONS LEARNED</Text>
              <TextInput
                value={form.lessonsLearned}
                onChangeText={(v) => setForm((f) => ({ ...f, lessonsLearned: v }))}
                placeholder="What will you do differently next time?"
                placeholderTextColor="#3A3A55"
                multiline
                numberOfLines={3}
                style={[styles.textArea, { color: colors.foreground, borderColor: "#1E1E35", backgroundColor: "#0C0C18" }]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>NOTES / EMOTIONS / MISTAKES</Text>
              <TextInput
                value={form.notes}
                onChangeText={(v) => setForm((f) => ({ ...f, notes: v }))}
                placeholder="What did you feel? What went right or wrong?"
                placeholderTextColor="#3A3A55"
                multiline
                numberOfLines={4}
                style={[styles.textArea, { color: colors.foreground, borderColor: "#1E1E35", backgroundColor: "#0C0C18" }]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>SCREENSHOTS</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  {form.screenshots.map((uri) => (
                    <View key={uri} style={styles.thumbWrap}>
                      <Image source={{ uri }} style={styles.thumbLarge} contentFit="cover" />
                      <Pressable onPress={() => removeScreenshot(uri)} style={styles.thumbRemove}>
                        <Feather name="x" size={12} color="#fff" />
                      </Pressable>
                    </View>
                  ))}
                  <Pressable
                    onPress={() => pickImage("library")}
                    style={[styles.addThumbBtn, { borderColor: "#1E1E35", backgroundColor: "#0C0C18" }]}
                    testID="journal-add-screenshot"
                  >
                    <Feather name="image" size={18} color={colors.mutedForeground} />
                  </Pressable>
                  {Platform.OS !== "web" && (
                    <Pressable
                      onPress={() => pickImage("camera")}
                      style={[styles.addThumbBtn, { borderColor: "#1E1E35", backgroundColor: "#0C0C18" }]}
                      testID="journal-take-screenshot"
                    >
                      <Feather name="camera" size={18} color={colors.mutedForeground} />
                    </Pressable>
                  )}
                </View>
              </ScrollView>
            </View>

            <Pressable onPress={onSave} disabled={saving} style={({ pressed }) => ({ opacity: pressed || saving ? 0.8 : 1 })}>
              <LinearGradient colors={["#F5D060", GOLD, "#9A7828"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.saveBtn}>
                <Feather name="check" size={18} color="#080810" />
                <Text style={styles.saveBtnText}>{editingId ? "UPDATE TRADE" : "SAVE TRADE"}</Text>
              </LinearGradient>
            </Pressable>

            {editingId && (
              <Pressable
                onPress={() => {
                  const entry = entries.find((e) => e.id === editingId);
                  if (entry) confirmDelete(entry);
                  setMode("list");
                }}
                style={[styles.deleteBtn, { borderColor: RED + "40" }]}
              >
                <Feather name="trash-2" size={14} color={RED} />
                <Text style={[styles.deleteBtnText, { color: RED }]}>DELETE TRADE</Text>
              </Pressable>
            )}
          </KeyboardAwareScrollViewCompat>
        )}

        {mode === "list" && (
          <View style={[styles.footer, { paddingBottom: insets.bottom + 16, borderColor: "#1E1E35" }]}>
            <Pressable onPress={openNewForm} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })} testID="journal-add-trade">
              <LinearGradient colors={[EMERALD, "#00806A"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.addBtn}>
                <Feather name="plus" size={18} color="#080810" />
                <Text style={styles.addBtnText}>LOG NEW TRADE</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start",
    paddingHorizontal: 20, paddingBottom: 16,
  },
  headerLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 2.5, marginBottom: 4 },
  headerDate: { fontSize: 18, fontFamily: "Inter_700Bold" },
  closeBtn: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  daySummary: { borderRadius: 14, borderWidth: 1, padding: 16, alignItems: "center", marginBottom: 16 },
  daySummaryLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 2 },
  daySummaryVal: { fontSize: 28, fontFamily: "Inter_700Bold", marginTop: 4 },
  daySummarySub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  emptyState: { alignItems: "center", justifyContent: "center", paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  entryCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 12, backgroundColor: "#0C0C18" },
  entryTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  entryPairRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  entryPair: { fontSize: 14, fontFamily: "Inter_700Bold" },
  resultBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  resultBadgeText: { fontSize: 8, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  entryPnl: { fontSize: 15, fontFamily: "Inter_700Bold" },
  entryDetailsRow: { flexDirection: "row", gap: 12, marginBottom: 6 },
  entryDetail: { fontSize: 11, fontFamily: "Inter_400Regular" },
  entryNotes: { fontSize: 11, fontFamily: "Inter_400Regular", fontStyle: "italic" },
  thumb: { width: 56, height: 56, borderRadius: 8 },
  longPressHint: { fontSize: 9, fontFamily: "Inter_400Regular", marginTop: 8 },
  fieldGroup: { marginBottom: 16 },
  fieldLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 1.5, marginBottom: 8 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: "Inter_600SemiBold" },
  textArea: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 13, fontFamily: "Inter_400Regular", minHeight: 90, textAlignVertical: "top" },
  rowGroup: { flexDirection: "row", gap: 10 },
  segmentRow: { flexDirection: "row", gap: 8 },
  segmentBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, borderRadius: 10, borderWidth: 1 },
  moodRow: { flexDirection: "row", gap: 6 },
  moodBtn: { width: 36, height: 44, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  moodEmoji: { fontSize: 16 },
  starRow: { flexDirection: "row", gap: 8 },
  starFilled: { shadowColor: "#F0C040", shadowOpacity: 0.8, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } },
  tagWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tagChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  tagChipText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  segmentText: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  thumbWrap: { position: "relative" },
  thumbLarge: { width: 72, height: 72, borderRadius: 10 },
  thumbRemove: { position: "absolute", top: -6, right: -6, width: 20, height: 20, borderRadius: 10, backgroundColor: "#EF4444", alignItems: "center", justifyContent: "center" },
  addThumbBtn: { width: 72, height: 72, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16, borderRadius: 14, marginTop: 4 },
  saveBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#080810", letterSpacing: 1 },
  deleteBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1, marginTop: 12 },
  deleteBtnText: { fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  addBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16, borderRadius: 14 },
  addBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#080810", letterSpacing: 1 },
});
