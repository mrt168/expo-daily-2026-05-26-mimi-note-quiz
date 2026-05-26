import { useMemo } from 'react';
import { Memo, ReviewItem, Slot } from '../types';

export interface SlotQuestion {
  slot: Slot;
  memo: Memo | null;
}

export function useDailyQuestions(memos: Memo[], reviews: ReviewItem[]): SlotQuestion[] {
  return useMemo(() => {
    if (memos.length === 0) return ['morning', 'noon', 'night'].map((s) => ({ slot: s as Slot, memo: null }));

    const due = [...reviews]
      .filter((r) => !r.mastered)
      .sort((a, b) => a.scheduledAt - b.scheduledAt);
    const fallback = memos;
    const picks: Memo[] = [];
    const used = new Set<string>();
    for (const r of due) {
      const m = memos.find((mm) => mm.id === r.memoId);
      if (m && !used.has(m.id)) {
        picks.push(m);
        used.add(m.id);
        if (picks.length === 3) break;
      }
    }
    let i = 0;
    while (picks.length < 3 && i < fallback.length) {
      const m = fallback[i];
      if (!used.has(m.id)) {
        picks.push(m);
        used.add(m.id);
      }
      i += 1;
    }
    const slots: Slot[] = ['morning', 'noon', 'night'];
    return slots.map((s, idx) => ({ slot: s, memo: picks[idx] ?? null }));
  }, [memos, reviews]);
}
