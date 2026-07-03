import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LuxuryBackground from "@/components/LuxuryBackground";
import { useApp } from "@/context/AppContext";

const { height } = Dimensions.get("window");
const BG      = "#080810";
const GOLD    = "#F0C040";
const EMERALD = "#00C896";
const VIOLET  = "#A78BFA";

export default function OnboardingScreen() {
  const { setupProfile } = useApp();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [focused, setFocused] = useState(false);
  const [step, setStep] = useState<"reveal" | "name">("reveal");

  const masterOpacity  = useRef(new Animated.Value(0)).current;
  const logoScale      = useRef(new Animated.Value(0.9)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineY       = useRef(new Animated.Value(20)).current;
  const subtitleOp     = useRef(new Animated.Value(0)).current;
  const ctaOpacity     = useRef(new Animated.Value(0)).current;
  const ctaY           = useRef(new Animated.Value(24)).current;
  const nameOpacity    = useRef(new Animated.Value(0)).current;
  const nameY          = useRef(new Animated.Value(32)).current;
  const glowAnim       = useRef(new Animated.Value(0)).current;
  const pulseAnim      = useRef(new Animated.Value(1)).current;
  const ringRotate     = useRef(new Animated.Value(0)).current;
  const ring2Rotate    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(glowAnim,   { toValue: 1, duration: 2800, useNativeDriver: true }),
      Animated.timing(glowAnim,   { toValue: 0, duration: 2800, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim,  { toValue: 1.08, duration: 2000, useNativeDriver: true }),
      Animated.timing(pulseAnim,  { toValue: 1,    duration: 2000, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.timing(ringRotate,  { toValue: 1, duration: 14000, useNativeDriver: true })).start();
    Animated.loop(Animated.timing(ring2Rotate, { toValue: 1, duration: 22000, useNativeDriver: true })).start();

    Animated.sequence([
      Animated.delay(300),
      Animated.timing(masterOpacity, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(logoScale,      { toValue: 1,   duration: 800, useNativeDriver: true }),
        Animated.timing(taglineOpacity, { toValue: 1,   duration: 700, useNativeDriver: true }),
        Animated.timing(taglineY,       { toValue: 0,   duration: 700, useNativeDriver: true }),
      ]),
      Animated.delay(200),
      Animated.timing(subtitleOp, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.delay(300),
      Animated.parallel([
        Animated.timing(ctaOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(ctaY,       { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const glowOp  = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.24] });
  const glow2Op = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.04, 0.14] });
  const spin1   = ringRotate.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  const spin2   = ring2Rotate.interpolate({ inputRange: [0, 1], outputRange: ["360deg", "0deg"] });

  function onBegin() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStep("name");
    Animated.parallel([
      Animated.timing(nameOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(nameY,       { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }

  function onLaunch() {
    if (!name.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setupProfile(name.trim());
    router.replace("/(tabs)");
  }

  const topPad    = Platform.OS === "web" ? 60 : insets.top;
  const bottomPad = Platform.OS === "web" ? 40 : insets.bottom + 24;

  return (
    <View style={[styles.root, { backgroundColor: "#0A0908" }]}>
      <LuxuryBackground />
      {/* Scanlines */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {Array.from({ length: 30 }, (_, i) => (
          <View key={i} style={[styles.scanLine, { top: i * 30 }]} />
        ))}
      </View>

      {/* Ambient glow layers */}
      <Animated.View style={[styles.glow1, { opacity: glowOp }]} />
      <Animated.View style={[styles.glow2, { opacity: glow2Op }]} />
      <Animated.View style={[styles.glow3, { opacity: glow2Op }]} />

      {/* Rotating ring decorations */}
      <Animated.View style={[styles.ring1, { transform: [{ rotate: spin1 }] }]} pointerEvents="none" />
      <Animated.View style={[styles.ring2, { transform: [{ rotate: spin2 }] }]} pointerEvents="none" />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <Animated.View style={[styles.content, { paddingTop: topPad + 20, paddingBottom: bottomPad, opacity: masterOpacity }]}>

          {/* LOGO */}
          <Animated.View style={[styles.logoSection, { transform: [{ scale: logoScale }] }]}>
            {/* Emblem */}
            <Animated.View style={{ transform: [{ scale: pulseAnim }], alignItems: "center" }}>
              <Animated.View style={[styles.emblemGlow, { opacity: glowOp }]} />
              <View style={styles.emblemOuter}>
                <View style={styles.emblemMid}>
                  <LinearGradient colors={["#1C1800", "#0C0C18"]} style={styles.emblemInner}>
                    <LinearGradient colors={[GOLD, "#9A7828"]} style={styles.emblemIcon}>
                      <Feather name="target" size={28} color={BG} />
                    </LinearGradient>
                  </LinearGradient>
                </View>
              </View>
            </Animated.View>

            {/* Title */}
            <Animated.View style={[styles.titleBlock, { opacity: taglineOpacity, transform: [{ translateY: taglineY }] }]}>
              <Text style={styles.lockText}>LOCK IN</Text>
              <View style={styles.dividerRow}>
                <LinearGradient colors={[BG, GOLD + "70"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.divLine} />
                <Text style={styles.daysText}>180 DAYS</Text>
                <LinearGradient colors={[GOLD + "70", BG]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.divLine} />
              </View>
              <View style={styles.tagsRow}>
                {["DISCIPLINE", "·", "MASTERY", "·", "LEGACY"].map((w, i) => (
                  <Text key={i} style={[styles.tagWord, { color: i % 2 === 1 ? GOLD + "60" : "#484868" }]}>{w}</Text>
                ))}
              </View>
            </Animated.View>

            <Animated.Text style={[styles.subtitle, { opacity: subtitleOp }]}>
              Your personal mission control system.{"\n"}180 days to build the version of yourself{"\n"}you were always meant to become.
            </Animated.Text>
          </Animated.View>

          {/* STEP 1 — BEGIN */}
          {step === "reveal" && (
            <Animated.View style={[styles.ctaSection, { opacity: ctaOpacity, transform: [{ translateY: ctaY }] }]}>
              <View style={styles.previewRow}>
                {[{ val: "180", lbl: "DAYS" }, { val: "24/7", lbl: "TRACKING" }, { val: "10", lbl: "MISSIONS" }].map((s) => (
                  <View key={s.lbl} style={[styles.previewChip, { borderColor: GOLD + "25" }]}>
                    <LinearGradient colors={["#141008", BG]} style={StyleSheet.absoluteFill} />
                    <Text style={[styles.previewVal, { color: GOLD }]}>{s.val}</Text>
                    <Text style={[styles.previewLbl, { color: "#5A5A78" }]}>{s.lbl}</Text>
                  </View>
                ))}
              </View>

              <Pressable onPress={onBegin} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
                <LinearGradient colors={["#F5D060", GOLD, "#9A7828"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.ctaBtn}>
                  <Feather name="zap" size={18} color={BG} />
                  <Text style={styles.ctaBtnText}>BEGIN YOUR MISSION</Text>
                  <Feather name="arrow-right" size={16} color={BG} />
                </LinearGradient>
              </Pressable>

              <Text style={styles.ctaHint}>180 days to transform everything.</Text>
            </Animated.View>
          )}

          {/* STEP 2 — NAME */}
          {step === "name" && (
            <Animated.View style={[styles.nameSection, { opacity: nameOpacity, transform: [{ translateY: nameY }] }]}>
              <Text style={[styles.nameLabel, { color: GOLD }]}>WHAT IS YOUR NAME, WARRIOR?</Text>
              <Text style={styles.nameHint}>This mission is personal. Let's make it yours.</Text>

              <View style={[styles.inputWrap, { borderColor: focused ? GOLD + "80" : "#1E1E35" }]}>
                <LinearGradient colors={focused ? ["#1C1800", "#0C0C18"] : ["#0C0C18", "#0C0C18"]} style={styles.inputRow}>
                  <Feather name="user" size={17} color={focused ? GOLD : "#3A3A55"} style={{ marginRight: 12 }} />
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Enter your name..."
                    placeholderTextColor="#3A3A55"
                    style={styles.input}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    autoFocus
                    autoCapitalize="words"
                    returnKeyType="done"
                    onSubmitEditing={onLaunch}
                  />
                  {name.length > 0 && <Feather name="check" size={16} color={EMERALD} />}
                </LinearGradient>
              </View>

              <Pressable onPress={onLaunch} disabled={!name.trim()} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
                <LinearGradient
                  colors={name.trim() ? ["#F5D060", GOLD, "#9A7828"] : ["#141420", "#141420"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.launchBtn}
                >
                  <Feather name="zap" size={19} color={name.trim() ? BG : "#3A3A55"} />
                  <Text style={[styles.launchBtnText, { color: name.trim() ? BG : "#3A3A55" }]}>LOCK IN</Text>
                </LinearGradient>
              </Pressable>

              <View style={styles.secureRow}>
                <Feather name="lock" size={10} color="#3A3A55" />
                <Text style={styles.secureNote}>Stored only on your device · Private · Offline</Text>
              </View>
            </Animated.View>
          )}
        </Animated.View>
      </KeyboardAvoidingView>

      <LinearGradient colors={[BG + "00", BG + "CC"]} style={styles.bottomFade} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  root:     { flex: 1 },
  scanLine: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: "#A78BFA", opacity: 0.018 },
  glow1: {
    position: "absolute", alignSelf: "center",
    top: height * 0.05, width: 500, height: 500, borderRadius: 250,
    backgroundColor: "#F0C040",
  },
  glow2: {
    position: "absolute", alignSelf: "center",
    top: height * 0.12, width: 280, height: 280, borderRadius: 140,
    backgroundColor: "#00C896",
  },
  glow3: {
    position: "absolute", alignSelf: "center",
    top: height * 0.2, width: 200, height: 200, borderRadius: 100,
    backgroundColor: "#A78BFA",
  },
  ring1: {
    position: "absolute", alignSelf: "center",
    top: height * 0.04, width: 340, height: 340, borderRadius: 170,
    borderWidth: 1, borderColor: "#F0C04020",
    borderStyle: "dashed",
  },
  ring2: {
    position: "absolute", alignSelf: "center",
    top: height * 0.09, width: 260, height: 260, borderRadius: 130,
    borderWidth: 0.5, borderColor: "#00C89618",
  },
  content:     { flex: 1, paddingHorizontal: 28, justifyContent: "space-between" },
  logoSection: { alignItems: "center", flex: 1, justifyContent: "center" },
  emblemGlow: {
    position: "absolute", width: 160, height: 160, borderRadius: 80,
    backgroundColor: "#F0C040",
  },
  emblemOuter: {
    width: 120, height: 120, borderRadius: 60,
    borderWidth: 1.5, borderColor: "#F0C04030",
    alignItems: "center", justifyContent: "center",
  },
  emblemMid: {
    width: 100, height: 100, borderRadius: 50,
    borderWidth: 1, borderColor: "#F0C04020",
    alignItems: "center", justifyContent: "center",
  },
  emblemInner: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: "center", justifyContent: "center",
  },
  emblemIcon: {
    width: 58, height: 58, borderRadius: 29,
    alignItems: "center", justifyContent: "center",
  },
  titleBlock: { alignItems: "center", marginTop: 28 },
  lockText: {
    fontSize: 50, fontFamily: "Inter_700Bold", color: "#F0C040",
    letterSpacing: 16, marginBottom: 2,
  },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  divLine:    { width: 48, height: 1 },
  daysText: {
    fontSize: 11, fontFamily: "Inter_700Bold", color: "#00C896", letterSpacing: 5,
  },
  tagsRow:  { flexDirection: "row", gap: 5, flexWrap: "wrap", justifyContent: "center" },
  tagWord:  { fontSize: 8.5, fontFamily: "Inter_600SemiBold", letterSpacing: 2 },
  subtitle: {
    fontSize: 13, fontFamily: "Inter_400Regular", color: "#454560",
    textAlign: "center", lineHeight: 22, marginTop: 20, letterSpacing: 0.2,
  },
  ctaSection: { gap: 14, paddingBottom: 4 },
  previewRow: { flexDirection: "row", gap: 8 },
  previewChip: {
    flex: 1, borderRadius: 12, borderWidth: 1,
    paddingVertical: 12, alignItems: "center", overflow: "hidden",
  },
  previewVal: { fontSize: 17, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  previewLbl: { fontSize: 7, fontFamily: "Inter_700Bold", letterSpacing: 1.5, marginTop: 3 },
  ctaBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, paddingVertical: 19, borderRadius: 16,
  },
  ctaBtnText: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#080810", letterSpacing: 2, flex: 1, textAlign: "center" },
  ctaHint: { textAlign: "center", fontSize: 12, fontFamily: "Inter_400Regular", color: "#3A3A55", letterSpacing: 0.3 },
  nameSection: { gap: 0, paddingBottom: 4 },
  nameLabel: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 2.5, textAlign: "center", marginBottom: 8 },
  nameHint: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#454560", textAlign: "center", marginBottom: 22, lineHeight: 19 },
  inputWrap: { borderRadius: 14, borderWidth: 1, marginBottom: 14, overflow: "hidden" },
  inputRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 17 },
  input: { flex: 1, fontSize: 18, fontFamily: "Inter_600SemiBold", color: "#F0EBE3", padding: 0 },
  launchBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 12, paddingVertical: 19, borderRadius: 16, marginBottom: 14,
  },
  launchBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", letterSpacing: 4 },
  secureRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  secureNote: { fontSize: 10, fontFamily: "Inter_400Regular", color: "#3A3A55", letterSpacing: 0.3 },
  bottomFade: { position: "absolute", bottom: 0, left: 0, right: 0, height: 100 },
});
