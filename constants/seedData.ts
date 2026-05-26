import { Memo } from '../types';

const ONE_DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

export const SEED_MEMOS: Memo[] = [
  {
    id: 'seed-1',
    text: 'meticulous は「几帳面な」「細部にまでこだわる」という意味の形容詞。発音は メティキュラス。',
    category: 'language',
    createdAt: now - ONE_DAY * 2,
    quiz: {
      question: '英単語 meticulous の意味は？',
      type: 'binary',
      choices: ['几帳面な、細部までこだわる', 'ぼんやりした、不注意な'],
      answer: '几帳面な、細部までこだわる',
      explanation: '形容詞で「細部にまで注意を払う」というポジティブな意味。',
    },
  },
  {
    id: 'seed-2',
    text: '社内の議事録テンプレートは「決定事項」「ToDo（担当者・期限）」「次回議題」の3セクションで統一する。',
    category: 'work',
    createdAt: now - ONE_DAY,
    quiz: {
      question: '議事録テンプレートの3セクションのうち、「ToDo」に必ず含めるべき2つの情報は何？',
      type: 'binary',
      choices: ['担当者と期限', '日付と場所'],
      answer: '担当者と期限',
      explanation: '誰がいつまでにやるかが決まらないToDoは行動につながらない。',
    },
  },
  {
    id: 'seed-3',
    text: '冷蔵庫の野菜室で里芋を保存するときは、土付きのまま新聞紙に包んで冷暗所に置くと長持ちする。',
    category: 'life',
    createdAt: now - ONE_DAY / 2,
    quiz: {
      question: '里芋を長持ちさせる保存方法として正しいのは？',
      type: 'binary',
      choices: ['土付きのまま新聞紙に包んで冷暗所', '洗ってから冷凍庫で凍らせる'],
      answer: '土付きのまま新聞紙に包んで冷暗所',
      explanation: '土が湿度を保ち、新聞紙が結露を防いでくれる。',
    },
  },
];
