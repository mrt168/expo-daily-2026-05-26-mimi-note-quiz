import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { Memo, ReviewItem, DailyResult, AppSettings, Slot } from '../types';
import { storage } from '../data/storage';
import { SEED_MEMOS } from '../constants/seedData';

interface AppContextValue {
  memos: Memo[];
  reviews: ReviewItem[];
  dailyResults: DailyResult[];
  settings: AppSettings;
  loaded: boolean;
  addMemo: (m: Memo) => Promise<void>;
  recordAnswer: (memoId: string, correct: boolean, slot: Slot) => Promise<void>;
  updateSettings: (s: Partial<AppSettings>) => Promise<void>;
  resetAll: () => Promise<void>;
  todayStreak: number;
  masteredCount: number;
}

const AppContext = createContext<AppContextValue | null>(null);

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function reviewForMemo(memoId: string, existing: ReviewItem[]): ReviewItem {
  return (
    existing.find((r) => r.memoId === memoId) || {
      memoId,
      scheduledAt: Date.now(),
      streak: 0,
      totalAttempts: 0,
      totalCorrect: 0,
      mastered: false,
    }
  );
}

const INTERVAL_MS: Record<number, number> = {
  0: 1 * 24 * 60 * 60 * 1000,
  1: 3 * 24 * 60 * 60 * 1000,
  2: 7 * 24 * 60 * 60 * 1000,
  3: 21 * 24 * 60 * 60 * 1000,
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [dailyResults, setDailyResults] = useState<DailyResult[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    voicePreference: 'ai',
    notificationTimes: { morning: '07:30', noon: '12:30', night: '21:00' },
    notificationsEnabled: false,
  });
  const [loaded, setLoaded] = useState(false);

  const seed = useCallback(async () => {
    const seeded = await storage.isSeeded();
    if (!seeded) {
      await storage.setMemos(SEED_MEMOS);
      const initialReviews: ReviewItem[] = SEED_MEMOS.map((m) => ({
        memoId: m.id,
        scheduledAt: Date.now(),
        streak: 0,
        totalAttempts: 0,
        totalCorrect: 0,
        mastered: false,
      }));
      await storage.setReviews(initialReviews);
      await storage.markSeeded();
      return { memos: SEED_MEMOS, reviews: initialReviews };
    }
    const m = await storage.getMemos();
    const r = await storage.getReviews();
    return { memos: m.length ? m : SEED_MEMOS, reviews: r };
  }, []);

  useEffect(() => {
    (async () => {
      const { memos: m, reviews: r } = await seed();
      setMemos(m);
      setReviews(r);
      setDailyResults(await storage.getDailyResults());
      setSettings(await storage.getSettings());
      setLoaded(true);
    })();
  }, [seed]);

  const addMemo = useCallback(async (memo: Memo) => {
    const newMemos = [memo, ...memos];
    setMemos(newMemos);
    await storage.setMemos(newMemos);
    const newReview: ReviewItem = {
      memoId: memo.id,
      scheduledAt: Date.now() + INTERVAL_MS[0],
      streak: 0,
      totalAttempts: 0,
      totalCorrect: 0,
      mastered: false,
    };
    const newReviews = [newReview, ...reviews];
    setReviews(newReviews);
    await storage.setReviews(newReviews);
  }, [memos, reviews]);

  const recordAnswer = useCallback(async (memoId: string, correct: boolean, slot: Slot) => {
    const updatedReviews = reviews.map((r) => {
      if (r.memoId !== memoId) return r;
      const newStreak = correct ? r.streak + 1 : 0;
      const stepIdx = Math.min(newStreak, 3);
      const nextScheduled = Date.now() + (correct ? INTERVAL_MS[stepIdx] : 24 * 60 * 60 * 1000);
      return {
        ...r,
        streak: newStreak,
        totalAttempts: r.totalAttempts + 1,
        totalCorrect: r.totalCorrect + (correct ? 1 : 0),
        scheduledAt: nextScheduled,
        mastered: newStreak >= 3,
        lastAnsweredAt: Date.now(),
      };
    });
    setReviews(updatedReviews);
    await storage.setReviews(updatedReviews);

    const dk = todayKey();
    const existingIdx = dailyResults.findIndex((d) => d.date === dk);
    let newDaily: DailyResult[];
    if (existingIdx >= 0) {
      const cur = dailyResults[existingIdx];
      newDaily = [...dailyResults];
      newDaily[existingIdx] = {
        ...cur,
        slots: cur.slots.includes(slot) ? cur.slots : [...cur.slots, slot],
        correctCount: cur.correctCount + (correct ? 1 : 0),
        totalCount: cur.totalCount + 1,
      };
    } else {
      newDaily = [
        ...dailyResults,
        { date: dk, slots: [slot], correctCount: correct ? 1 : 0, totalCount: 1 },
      ];
    }
    setDailyResults(newDaily);
    await storage.setDailyResults(newDaily);
  }, [reviews, dailyResults]);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    const merged: AppSettings = { ...settings, ...patch };
    setSettings(merged);
    await storage.setSettings(merged);
  }, [settings]);

  const resetAll = useCallback(async () => {
    await storage.clearAll();
    const { memos: m, reviews: r } = await seed();
    setMemos(m);
    setReviews(r);
    setDailyResults([]);
    setSettings({
      voicePreference: 'ai',
      notificationTimes: { morning: '07:30', noon: '12:30', night: '21:00' },
      notificationsEnabled: false,
    });
  }, [seed]);

  const todayStreak = useMemo(() => {
    const sorted = [...dailyResults].sort((a, b) => (a.date < b.date ? 1 : -1));
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < sorted.length; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (sorted[i].date === key && sorted[i].totalCount > 0) streak += 1;
      else break;
    }
    return streak;
  }, [dailyResults]);

  const masteredCount = useMemo(() => reviews.filter((r) => r.mastered).length, [reviews]);

  const value: AppContextValue = {
    memos,
    reviews,
    dailyResults,
    settings,
    loaded,
    addMemo,
    recordAnswer,
    updateSettings,
    resetAll,
    todayStreak,
    masteredCount,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function reviewForMemoId(memoId: string, reviews: ReviewItem[]): ReviewItem {
  return reviewForMemo(memoId, reviews);
}
