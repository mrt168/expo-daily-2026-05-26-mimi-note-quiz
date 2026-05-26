import AsyncStorage from '@react-native-async-storage/async-storage';
import { Memo, ReviewItem, DailyResult, AppSettings } from '../types';

const KEYS = {
  MEMOS: '@mimi/memos',
  REVIEWS: '@mimi/reviews',
  DAILY: '@mimi/daily',
  SETTINGS: '@mimi/settings',
  SEEDED: '@mimi/seeded_v1',
};

async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const v = await AsyncStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function saveJSON<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export const storage = {
  async getMemos(): Promise<Memo[]> {
    return loadJSON<Memo[]>(KEYS.MEMOS, []);
  },
  async setMemos(memos: Memo[]): Promise<void> {
    return saveJSON(KEYS.MEMOS, memos);
  },
  async getReviews(): Promise<ReviewItem[]> {
    return loadJSON<ReviewItem[]>(KEYS.REVIEWS, []);
  },
  async setReviews(reviews: ReviewItem[]): Promise<void> {
    return saveJSON(KEYS.REVIEWS, reviews);
  },
  async getDailyResults(): Promise<DailyResult[]> {
    return loadJSON<DailyResult[]>(KEYS.DAILY, []);
  },
  async setDailyResults(d: DailyResult[]): Promise<void> {
    return saveJSON(KEYS.DAILY, d);
  },
  async getSettings(): Promise<AppSettings> {
    return loadJSON<AppSettings>(KEYS.SETTINGS, {
      voicePreference: 'ai',
      notificationTimes: { morning: '07:30', noon: '12:30', night: '21:00' },
      notificationsEnabled: false,
    });
  },
  async setSettings(s: AppSettings): Promise<void> {
    return saveJSON(KEYS.SETTINGS, s);
  },
  async isSeeded(): Promise<boolean> {
    return (await AsyncStorage.getItem(KEYS.SEEDED)) === '1';
  },
  async markSeeded(): Promise<void> {
    await AsyncStorage.setItem(KEYS.SEEDED, '1');
  },
  async clearAll(): Promise<void> {
    await Promise.all(Object.values(KEYS).map((k) => AsyncStorage.removeItem(k)));
  },
};
