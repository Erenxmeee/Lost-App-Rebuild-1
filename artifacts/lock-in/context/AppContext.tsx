import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";

export interface Goal {
  id: string;
  title: string;
  icon: string;
  category: "trading" | "body" | "spirit" | "discipline";
  progress: number;
  streak: number;
  target: string;
  current: string;
}

export interface DailyCheckIn {
  date: string;
  prayers: boolean;
  backtest: boolean;
  exercise: boolean;
  twoTradeRule: boolean;
  noWaste: boolean;
  movedToGoals: boolean;
  score: number;
}

export interface TradeEntry {
  id: string;
  isWin: boolean;
  rr: number;
  timestamp: number;
}

export type JournalResult = "win" | "loss" | "be";
export type JournalDirection = "buy" | "sell";

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  pair: string;
  direction: JournalDirection;
  entryPrice: string;
  stopLoss: string;
  takeProfit: string;
  result: JournalResult;
  pnl: number;
  riskPercent: string;
  executionRating: number; // 1-5
  psychologyRating: number; // 1-5
  setupRating: number; // 1-5
  lessonsLearned: string;
  tags: string[];
  mood: string; // emoji
  notes: string;
  screenshots: string[]; // local URIs
  createdAt: number;
  updatedAt: number;
}

export interface TradeStats {
  winRate: number;
  totalTrades: number;
  backtestHours: number;
  backtestTarget: number;
  todayTrades: number;
  maxDailyTrades: number;
  fundedAccounts: number;
  targetFundedAccounts: number;
  profitFactor: number;
  tradeLog: TradeEntry[];
  backtestRunning: boolean;
  backtestSessionStart: number | null;
}

export interface PrayerToday {
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  tahajjud: boolean;
  quranPages: number;
}

export interface BodyStats {
  currentWeight: number;
  targetWeight: number;
  startWeight: number;
  exerciseStreak: number;
  weeklyWorkouts: boolean[];
  weightHistory: { date: string; weight: number }[];
}

export interface AppData {
  userId: string;
  userName: string;
  hasOnboarded: boolean;
  startDate: string; // YYYY-MM-DD, set once at onboarding, never reset
  currentDay: number;
  totalDays: number;
  streak: number;
  consistencyScore: number;
  goals: Goal[];
  tradeStats: TradeStats;
  prayerToday: PrayerToday;
  tahajjudStreak: number;
  bodyStats: BodyStats;
  checkIns: DailyCheckIn[];
  journalEntries: JournalEntry[];
}

interface AppContextType {
  data: AppData;
  isLoading: boolean;
  setupProfile: (name: string) => void;
  updatePrayer: (
    prayer: keyof Omit<PrayerToday, "quranPages">,
    value: boolean,
  ) => void;
  updateQuranPages: (pages: number) => void;
  toggleExercise: (dayIndex: number) => void;
  updateTrade: (todayTrades: number) => void;
  addTrade: (isWin: boolean, rr: number) => void;
  removeTrade: (id: string) => void;
  addFundedAccount: () => void;
  removeFundedAccount: () => void;
  addBacktestHours: (h: number) => void;
  startBacktestTimer: () => void;
  stopBacktestTimer: () => void;
  updateBacktest: (hours: number) => void;
  submitCheckIn: (answers: Omit<DailyCheckIn, "date" | "score">) => void;
  updateGoalProgress: (id: string, progress: number) => void;
  updateGoalCurrent: (id: string, current: string, progress: number) => void;
  updateWeight: (weight: number) => void;
  addJournalEntry: (
    entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">,
  ) => void;
  updateJournalEntry: (
    id: string,
    updates: Partial<Omit<JournalEntry, "id" | "createdAt">>,
  ) => void;
  deleteJournalEntry: (id: string) => void;
  entriesForDate: (date: string) => JournalEntry[];
}

function computeStats(log: TradeEntry[]) {
  const wins = log.filter((t) => t.isWin);
  const losses = log.filter((t) => !t.isWin);
  const total = log.length;
  const winRate = total > 0 ? Math.round((wins.length / total) * 100) : 0;
  const totalWinRR = wins.reduce((s, t) => s + t.rr, 0);
  const totalLossRR = losses.length;
  const profitFactor =
    totalLossRR > 0
      ? parseFloat((totalWinRR / totalLossRR).toFixed(2))
      : totalWinRR > 0
        ? 99.0
        : 0;
  return { winRate, totalTrades: total, profitFactor };
}

function todayISO(): string {
  return new Date().toISOString().split("T")[0] ?? "2026-01-01";
}

/** Computes the current day of the 180-day journey from a fixed start date. Never resets on refresh/logout — always derived from real calendar dates. */
function computeCurrentDay(startDate: string): number {
  const start = new Date(`${startDate}T00:00:00`);
  const now = new Date();
  const startUTC = Date.UTC(
    start.getFullYear(),
    start.getMonth(),
    start.getDate(),
  );
  const nowUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((nowUTC - startUTC) / 86_400_000);
  return Math.max(1, diffDays + 1);
}

function makeId(): string {
  try {
    return Crypto.randomUUID();
  } catch {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}

const defaultData: AppData = {
  userId: "",
  userName: "",
  hasOnboarded: false,
  startDate: todayISO(),
  currentDay: 1,
  totalDays: 180,
  streak: 0,
  consistencyScore: 0,
  goals: [
    {
      id: "1",
      title: "15 Funded Accounts",
      icon: "briefcase",
      category: "trading",
      progress: 0,
      streak: 0,
      target: "15",
      current: "0",
    },
    {
      id: "2",
      title: "360h Backtesting",
      icon: "clock",
      category: "trading",
      progress: 0,
      streak: 0,
      target: "360h",
      current: "0h",
    },
    {
      id: "3",
      title: "Reach 60 KG",
      icon: "activity",
      category: "body",
      progress: 0,
      streak: 0,
      target: "60 kg",
      current: "0 kg",
    },
    {
      id: "4",
      title: "Hair Regrowth",
      icon: "sun",
      category: "body",
      progress: 0,
      streak: 0,
      target: "100%",
      current: "0%",
    },
    {
      id: "5",
      title: "Face Care",
      icon: "droplet",
      category: "body",
      progress: 0,
      streak: 0,
      target: "180 days",
      current: "0",
    },
    {
      id: "6",
      title: "Daily Exercise",
      icon: "zap",
      category: "body",
      progress: 0,
      streak: 0,
      target: "180 days",
      current: "0",
    },
    {
      id: "7",
      title: "Max 2 Trades / Day",
      icon: "shield",
      category: "trading",
      progress: 0,
      streak: 0,
      target: "180 days",
      current: "0",
    },
    {
      id: "8",
      title: "360 Day Tahajjud",
      icon: "moon",
      category: "spirit",
      progress: 0,
      streak: 0,
      target: "360 nights",
      current: "0",
    },
    {
      id: "9",
      title: "Daily 5 Prayers",
      icon: "star",
      category: "spirit",
      progress: 0,
      streak: 0,
      target: "5/day",
      current: "0/5",
    },
    {
      id: "10",
      title: "Fix Sleep Schedule",
      icon: "sunset",
      category: "discipline",
      progress: 0,
      streak: 0,
      target: "180 days",
      current: "0",
    },
  ],
  tradeStats: {
    winRate: 0,
    totalTrades: 0,
    backtestHours: 0,
    backtestTarget: 360,
    todayTrades: 0,
    maxDailyTrades: 2,
    fundedAccounts: 0,
    targetFundedAccounts: 15,
    profitFactor: 0,
    tradeLog: [],
    backtestRunning: false,
    backtestSessionStart: null,
  },
  prayerToday: {
    fajr: false,
    dhuhr: false,
    asr: false,
    maghrib: false,
    isha: false,
    tahajjud: false,
    quranPages: 0,
  },
  tahajjudStreak: 0,
  bodyStats: {
    currentWeight: 0,
    targetWeight: 60,
    startWeight: 75,
    exerciseStreak: 0,
    weeklyWorkouts: [false, false, false, false, false, false, false],
    weightHistory: [],
  },
  checkIns: [],
  journalEntries: [],
};

const STORAGE_PREFIX = "@lockin_data_v4";
const LEGACY_KEYS = ["@lockin_data_v3", "@lockin_data_v2", "@lockin_data"];
const USER_ID_KEY = "@lockin_user_id";

// Web: direct localStorage access (synchronous — most reliable on browsers)
function webRead(key: string): string | null {
  if (
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    window.localStorage
  ) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  return null;
}
function webWrite(key: string, value: string) {
  if (
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    window.localStorage
  ) {
    try {
      window.localStorage.setItem(key, value);
    } catch {}
  }
}

function mergeWithDefaults(parsed: Partial<AppData>): AppData {
  const startDate = parsed.startDate ?? todayISO();
  return {
    ...defaultData,
    ...parsed,
    startDate,
    // currentDay is ALWAYS recomputed from startDate — never trust a stored static value.
    currentDay: computeCurrentDay(startDate),
    tradeStats: {
      ...defaultData.tradeStats,
      ...(parsed.tradeStats ?? {}),
      tradeLog: parsed.tradeStats?.tradeLog ?? [],
      backtestRunning: parsed.tradeStats?.backtestRunning ?? false,
      backtestSessionStart: parsed.tradeStats?.backtestSessionStart ?? null,
    },
    goals:
      parsed.goals && parsed.goals.length > 0
        ? parsed.goals
        : defaultData.goals,
    bodyStats: { ...defaultData.bodyStats, ...(parsed.bodyStats ?? {}) },
    prayerToday: { ...defaultData.prayerToday, ...(parsed.prayerToday ?? {}) },
    journalEntries: (parsed.journalEntries ?? []).map((e) => ({
      ...e,
      riskPercent: e.riskPercent ?? "",
      executionRating: e.executionRating ?? 0,
      psychologyRating: e.psychologyRating ?? 0,
      setupRating: e.setupRating ?? 0,
      lessonsLearned: e.lessonsLearned ?? "",
      tags: e.tags ?? [],
      mood: e.mood ?? "",
    })),
  };
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(defaultData);
  const [isLoading, setIsLoading] = useState(true);
  // Prevent double-load
  const loaded = useRef(false);
  const userIdRef = useRef<string>("");

  // Keeps currentDay ticking forward across midnight while the app stays open.
  useEffect(() => {
    if (isLoading || !data.startDate) return;
    const interval = setInterval(() => {
      setData((prev) => {
        const recomputed = computeCurrentDay(prev.startDate);
        if (recomputed === prev.currentDay) return prev;
        return { ...prev, currentDay: recomputed };
      });
    }, 60_000);
    return () => clearInterval(interval);
  }, [isLoading, data.startDate]);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;

    async function resolveUserId(): Promise<string> {
      const webId = webRead(USER_ID_KEY);
      if (webId) return webId;
      const stored = await AsyncStorage.getItem(USER_ID_KEY).catch(
        () => null,
      );
      if (stored) {
        webWrite(USER_ID_KEY, stored);
        return stored;
      }
      const id = makeId();
      webWrite(USER_ID_KEY, id);
      await AsyncStorage.setItem(USER_ID_KEY, id).catch(() => {});
      return id;
    }

    async function load() {
      const userId = await resolveUserId();
      userIdRef.current = userId;
      const storageKey = `${STORAGE_PREFIX}_${userId}`;

      // 1. Web synchronous read (most reliable — no async gaps)
      const webStored = webRead(storageKey);
      if (webStored) {
        try {
          const parsed = JSON.parse(webStored) as Partial<AppData>;
          setData(mergeWithDefaults({ ...parsed, userId }));
          setIsLoading(false);
          return;
        } catch {}
      }

      // 2. AsyncStorage (native + web fallback)
      try {
        const stored = await AsyncStorage.getItem(storageKey);
        if (stored) {
          const parsed = JSON.parse(stored) as Partial<AppData>;
          const merged = mergeWithDefaults({ ...parsed, userId });
          webWrite(storageKey, JSON.stringify(merged)); // sync to web too
          setData(merged);
          setIsLoading(false);
          return;
        }
      } catch {}

      // 3. Migrate from legacy (pre-user-scoped) keys — one-time upgrade path.
      for (const legacyKey of LEGACY_KEYS) {
        const webLegacy = webRead(legacyKey);
        const legacyStored =
          webLegacy ??
          (await AsyncStorage.getItem(legacyKey).catch(() => null));
        if (legacyStored) {
          try {
            const parsed = JSON.parse(legacyStored) as Partial<AppData>;
            const merged = mergeWithDefaults({ ...parsed, userId });
            webWrite(storageKey, JSON.stringify(merged));
            await AsyncStorage.setItem(
              storageKey,
              JSON.stringify(merged),
            ).catch(() => {});
            setData(merged);
            setIsLoading(false);
            return;
          } catch {}
        }
      }

      setData((prev) => ({ ...prev, userId }));
      setIsLoading(false);
    }

    load();
  }, []);

  const save = useCallback((updated: AppData) => {
    const withRecomputedDay: AppData = {
      ...updated,
      currentDay: computeCurrentDay(updated.startDate),
    };
    setData(withRecomputedDay);
    const str = JSON.stringify(withRecomputedDay);
    const storageKey = `${STORAGE_PREFIX}_${withRecomputedDay.userId || userIdRef.current}`;
    // Write synchronously to web localStorage first (no async gap)
    webWrite(storageKey, str);
    // Also write to AsyncStorage (works on native)
    AsyncStorage.setItem(storageKey, str).catch(() => {});
  }, []);

  const setupProfile = useCallback(
    (name: string) => {
      if (data.hasOnboarded) {
        save({ ...data, userName: name.trim() });
      } else {
        save({
          ...defaultData,
          userId: data.userId || userIdRef.current,
          userName: name.trim(),
          hasOnboarded: true,
          startDate: todayISO(),
        });
      }
    },
    [data, save],
  );

  const updatePrayer = useCallback(
    (prayer: keyof Omit<PrayerToday, "quranPages">, value: boolean) => {
      save({ ...data, prayerToday: { ...data.prayerToday, [prayer]: value } });
    },
    [data, save],
  );

  const updateQuranPages = useCallback(
    (pages: number) => {
      save({ ...data, prayerToday: { ...data.prayerToday, quranPages: pages } });
    },
    [data, save],
  );

  const toggleExercise = useCallback(
    (dayIndex: number) => {
      const updated = [...data.bodyStats.weeklyWorkouts];
      updated[dayIndex] = !updated[dayIndex];
      save({ ...data, bodyStats: { ...data.bodyStats, weeklyWorkouts: updated } });
    },
    [data, save],
  );

  const updateTrade = useCallback(
    (todayTrades: number) => {
      save({ ...data, tradeStats: { ...data.tradeStats, todayTrades } });
    },
    [data, save],
  );

  const addTrade = useCallback(
    (isWin: boolean, rr: number) => {
      const entry: TradeEntry = {
        id: makeId(),
        isWin,
        rr,
        timestamp: Date.now(),
      };
      const newLog = [...(data.tradeStats.tradeLog ?? []), entry];
      const computed = computeStats(newLog);
      save({
        ...data,
        tradeStats: {
          ...data.tradeStats,
          tradeLog: newLog,
          todayTrades: data.tradeStats.todayTrades + 1,
          ...computed,
        },
      });
    },
    [data, save],
  );

  const removeTrade = useCallback(
    (id: string) => {
      const newLog = (data.tradeStats.tradeLog ?? []).filter(
        (t) => t.id !== id,
      );
      const computed = computeStats(newLog);
      save({
        ...data,
        tradeStats: {
          ...data.tradeStats,
          tradeLog: newLog,
          todayTrades: Math.max(0, data.tradeStats.todayTrades - 1),
          ...computed,
        },
      });
    },
    [data, save],
  );

  const addFundedAccount = useCallback(() => {
    const next = Math.min(
      data.tradeStats.fundedAccounts + 1,
      data.tradeStats.targetFundedAccounts,
    );
    save({ ...data, tradeStats: { ...data.tradeStats, fundedAccounts: next } });
  }, [data, save]);

  const removeFundedAccount = useCallback(() => {
    save({
      ...data,
      tradeStats: {
        ...data.tradeStats,
        fundedAccounts: Math.max(0, data.tradeStats.fundedAccounts - 1),
      },
    });
  }, [data, save]);

  const addBacktestHours = useCallback(
    (h: number) => {
      const newHours = parseFloat((data.tradeStats.backtestHours + h).toFixed(3));
      save({
        ...data,
        tradeStats: {
          ...data.tradeStats,
          backtestHours: Math.min(newHours, data.tradeStats.backtestTarget),
        },
      });
    },
    [data, save],
  );

  const startBacktestTimer = useCallback(() => {
    save({
      ...data,
      tradeStats: { ...data.tradeStats, backtestRunning: true, backtestSessionStart: Date.now() },
    });
  }, [data, save]);

  const stopBacktestTimer = useCallback(() => {
    const start = data.tradeStats.backtestSessionStart;
    if (!start) return;
    const elapsedHours = (Date.now() - start) / 3_600_000;
    const newHours = parseFloat((data.tradeStats.backtestHours + elapsedHours).toFixed(3));
    save({
      ...data,
      tradeStats: {
        ...data.tradeStats,
        backtestHours: Math.min(newHours, data.tradeStats.backtestTarget),
        backtestRunning: false,
        backtestSessionStart: null,
      },
    });
  }, [data, save]);

  const updateBacktest = useCallback(
    (hours: number) => {
      save({ ...data, tradeStats: { ...data.tradeStats, backtestHours: hours } });
    },
    [data, save],
  );

  const submitCheckIn = useCallback(
    (answers: Omit<DailyCheckIn, "date" | "score">) => {
      const trueCount = Object.values(answers).filter(Boolean).length;
      const score = Math.round((trueCount / 6) * 100);
      const today = todayISO();
      const newCheckIn: DailyCheckIn = { ...answers, date: today, score };
      const existing = data.checkIns.filter((c) => c.date !== today);
      save({ ...data, checkIns: [newCheckIn, ...existing] });
    },
    [data, save],
  );

  const updateGoalProgress = useCallback(
    (id: string, progress: number) => {
      const goals = data.goals.map((g) => (g.id === id ? { ...g, progress } : g));
      save({ ...data, goals });
    },
    [data, save],
  );

  const updateGoalCurrent = useCallback(
    (id: string, current: string, progress: number) => {
      const goals = data.goals.map((g) =>
        g.id === id ? { ...g, current, progress } : g,
      );
      save({ ...data, goals });
    },
    [data, save],
  );

  const updateWeight = useCallback(
    (weight: number) => {
      const label = `D${data.currentDay}`;
      const history = [
        ...data.bodyStats.weightHistory.filter((w) => w.date !== label),
        { date: label, weight },
      ];
      save({ ...data, bodyStats: { ...data.bodyStats, currentWeight: weight, weightHistory: history } });
    },
    [data, save],
  );

  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">) => {
      const now = Date.now();
      const newEntry: JournalEntry = {
        ...entry,
        id: makeId(),
        createdAt: now,
        updatedAt: now,
      };
      save({ ...data, journalEntries: [newEntry, ...data.journalEntries] });
    },
    [data, save],
  );

  const updateJournalEntry = useCallback(
    (id: string, updates: Partial<Omit<JournalEntry, "id" | "createdAt">>) => {
      const journalEntries = data.journalEntries.map((e) =>
        e.id === id ? { ...e, ...updates, updatedAt: Date.now() } : e,
      );
      save({ ...data, journalEntries });
    },
    [data, save],
  );

  const deleteJournalEntry = useCallback(
    (id: string) => {
      save({
        ...data,
        journalEntries: data.journalEntries.filter((e) => e.id !== id),
      });
    },
    [data, save],
  );

  const entriesForDate = useCallback(
    (date: string) => data.journalEntries.filter((e) => e.date === date),
    [data.journalEntries],
  );

  return (
    <AppContext.Provider
      value={{
        data,
        isLoading,
        setupProfile,
        updatePrayer,
        updateQuranPages,
        toggleExercise,
        updateTrade,
        addTrade,
        removeTrade,
        addFundedAccount,
        removeFundedAccount,
        addBacktestHours,
        startBacktestTimer,
        stopBacktestTimer,
        updateBacktest,
        submitCheckIn,
        updateGoalProgress,
        updateGoalCurrent,
        updateWeight,
        addJournalEntry,
        updateJournalEntry,
        deleteJournalEntry,
        entriesForDate,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
