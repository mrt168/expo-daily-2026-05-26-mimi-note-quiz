import { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';
import { useApp } from '../context/AppContext';
import { Slot, SLOT_LABEL, SLOT_EMOJI, CATEGORY_LABEL, CATEGORY_COLOR } from '../types';

export default function QuizScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slot: Slot; memoId: string }>();
  const slot = (params.slot ?? 'morning') as Slot;
  const memoId = params.memoId ?? '';

  const { memos, recordAnswer } = useApp();
  const memo = useMemo(() => memos.find((m) => m.id === memoId), [memos, memoId]);
  const [phase, setPhase] = useState<'play' | 'answer' | 'result'>('play');
  const [answer, setAnswer] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const playVoice = () => {
    if (!memo) return;
    setSpeaking(true);
    Speech.speak(memo.quiz.question, {
      language: 'ja-JP',
      pitch: 1.0,
      rate: 1.0,
      onDone: () => {
        setSpeaking(false);
        setPhase('answer');
      },
      onError: () => {
        setSpeaking(false);
        setPhase('answer');
      },
      onStopped: () => {
        setSpeaking(false);
      },
    });
  };

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  const choose = async (choice: string) => {
    if (!memo) return;
    setAnswer(choice);
    const correct = choice === memo.quiz.answer;
    await recordAnswer(memo.id, correct, slot);
    setPhase('result');
  };

  if (!memo) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>メモが見つかりません</Text>
        <Pressable style={styles.smallBtn} onPress={() => router.back()}>
          <Text style={styles.smallBtnText}>戻る</Text>
        </Pressable>
      </View>
    );
  }

  const catColor = CATEGORY_COLOR[memo.category];
  const isCorrect = answer === memo.quiz.answer;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.slotLabel}>{SLOT_EMOJI[slot]} {SLOT_LABEL[slot]}の1問</Text>
        <View style={[styles.catChip, { backgroundColor: catColor + '22' }]}>
          <Text style={[styles.catChipText, { color: catColor }]}>{CATEGORY_LABEL[memo.category]}</Text>
        </View>
      </View>

      {phase === 'play' && (
        <View style={styles.centerArea}>
          <Pressable
            testID="play-voice"
            onPress={playVoice}
            disabled={speaking}
            style={({ pressed }) => [styles.playBtn, pressed && { opacity: 0.85 }]}
          >
            {speaking ? (
              <ActivityIndicator color={Colors.card} size="large" />
            ) : (
              <Ionicons name="volume-high" size={64} color={Colors.card} />
            )}
          </Pressable>
          <Text style={styles.hint}>{speaking ? '読み上げ中…' : 'タップして音声を聞く'}</Text>
        </View>
      )}

      {phase === 'answer' && (
        <View style={styles.answerArea}>
          <Text style={styles.questionLabel}>問題:</Text>
          <Text style={styles.questionText}>{memo.quiz.question}</Text>
          <View style={styles.choices}>
            {(memo.quiz.choices ?? ['はい', 'いいえ']).map((c) => (
              <Pressable
                key={c}
                testID={`choice-${c}`}
                onPress={() => choose(c)}
                style={({ pressed }) => [styles.choiceBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.choiceText}>{c}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable testID="replay" onPress={playVoice} style={styles.replayBtn}>
            <Ionicons name="play-back" size={16} color={Colors.primary} />
            <Text style={styles.replayText}>もう一度聞く</Text>
          </Pressable>
        </View>
      )}

      {phase === 'result' && (
        <View style={styles.centerArea}>
          <Text style={[styles.resultEmoji, { color: isCorrect ? Colors.correct : Colors.incorrect }]}>
            {isCorrect ? '⭕ 正解！' : '❌ ざんねん'}
          </Text>
          <Text style={styles.resultAnswer}>正解: {memo.quiz.answer}</Text>
          <Text style={styles.resultMemo} numberOfLines={3}>{memo.text}</Text>
          <Pressable
            testID="back-home"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.doneBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.doneText}>ホームに戻る</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  slotLabel: { fontSize: 16, fontWeight: '700', color: Colors.text },
  catChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  catChipText: { fontSize: 12, fontWeight: '700' },
  centerArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  playBtn: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 6,
  },
  hint: { marginTop: 18, fontSize: 14, color: Colors.subText },
  answerArea: { flex: 1, paddingTop: 12 },
  questionLabel: { color: Colors.subText, fontSize: 13, marginBottom: 6 },
  questionText: { color: Colors.text, fontSize: 18, fontWeight: '700', lineHeight: 26, marginBottom: 24 },
  choices: { gap: 12 },
  choiceBtn: {
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
  },
  choiceText: { color: Colors.primary, fontSize: 16, fontWeight: '700' },
  replayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
    marginTop: 18,
  },
  replayText: { color: Colors.primary, fontWeight: '600' },
  resultEmoji: { fontSize: 36, fontWeight: '800', marginBottom: 14 },
  resultAnswer: { fontSize: 16, color: Colors.text, fontWeight: '700', marginBottom: 12 },
  resultMemo: { fontSize: 14, color: Colors.subText, textAlign: 'center', marginBottom: 24, paddingHorizontal: 12 },
  doneBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  doneText: { color: Colors.card, fontWeight: '700', fontSize: 15 },
  errorText: { color: Colors.text, fontSize: 16, marginBottom: 14 },
  smallBtn: { backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  smallBtnText: { color: Colors.card, fontWeight: '700' },
});
