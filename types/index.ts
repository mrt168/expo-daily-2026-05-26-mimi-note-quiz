export type Category = 'language' | 'work' | 'life' | 'cert' | 'trivia' | 'note' | 'other';

export const CATEGORY_LABEL: Record<Category, string> = {
  language: '語学',
  work: '仕事',
  life: '生活',
  cert: '資格',
  trivia: '雑学',
  note: '気づき',
  other: 'その他',
};

export const CATEGORY_COLOR: Record<Category, string> = {
  language: '#1F3A5F',
  work: '#33C16B',
  life: '#F7C948',
  cert: '#7A5BFF',
  trivia: '#E55353',
  note: '#3FB8AF',
  other: '#7A7A7A',
};

export interface Quiz {
  question: string;
  type: 'binary' | 'cloze';
  choices?: [string, string];
  answer: string;
  explanation?: string;
}

export interface Memo {
  id: string;
  text: string;
  category: Category;
  audioUri?: string;
  createdAt: number;
  quiz: Quiz;
}

export interface ReviewItem {
  memoId: string;
  scheduledAt: number;
  streak: number;
  totalAttempts: number;
  totalCorrect: number;
  mastered: boolean;
  lastAnsweredAt?: number;
}

export interface DailyResult {
  date: string;
  slots: Array<'morning' | 'noon' | 'night'>;
  correctCount: number;
  totalCount: number;
}

export interface AppSettings {
  voicePreference: 'self' | 'ai';
  notificationTimes: { morning: string; noon: string; night: string };
  notificationsEnabled: boolean;
}

export type Slot = 'morning' | 'noon' | 'night';

export const SLOT_LABEL: Record<Slot, string> = {
  morning: '朝',
  noon: '昼',
  night: '夜',
};

export const SLOT_EMOJI: Record<Slot, string> = {
  morning: '☀️',
  noon: '🌤️',
  night: '🌙',
};
