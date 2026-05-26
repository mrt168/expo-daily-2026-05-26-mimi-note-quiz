import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';
import { useApp } from '../context/AppContext';
import { Category, CATEGORY_LABEL, CATEGORY_COLOR, Memo } from '../types';

const CATEGORIES: Category[] = ['language', 'work', 'life', 'cert', 'trivia', 'note', 'other'];

function generateQuiz(text: string, category: Category) {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      question: 'メモを入力してください',
      type: 'binary' as const,
      choices: ['はい', 'いいえ'] as [string, string],
      answer: 'はい',
    };
  }
  if (category === 'language') {
    return {
      question: `「${trimmed.slice(0, 24)}…」 これに対する正解の説明か？`,
      type: 'binary' as const,
      choices: ['正解', '不正解'] as [string, string],
      answer: '正解',
    };
  }
  if (category === 'work') {
    return {
      question: `「${trimmed.slice(0, 30)}」 今日のタスクとして正しい？`,
      type: 'binary' as const,
      choices: ['正しい', '違う'] as [string, string],
      answer: '正しい',
    };
  }
  return {
    question: `「${trimmed.slice(0, 30)}」 これを覚えておきたい？`,
    type: 'binary' as const,
    choices: ['はい', 'いいえ'] as [string, string],
    answer: 'はい',
  };
}

export default function RecordScreen() {
  const router = useRouter();
  const { addMemo } = useApp();
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [recorded, setRecorded] = useState(false);
  const [text, setText] = useState('');
  const [category, setCategory] = useState<Category>('note');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = () => {
    setRecording(true);
    setSeconds(0);
    setRecorded(false);
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s >= 10) {
          stopRecording();
          return 10;
        }
        return s + 1;
      });
    }, 1000);
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRecording(false);
    setRecorded(true);
  };

  const save = async () => {
    if (!text.trim()) {
      Alert.alert('メモが空です', '文字起こし内容を入力してください（録音した内容のテキスト化）');
      return;
    }
    const memo: Memo = {
      id: `memo-${Date.now()}`,
      text: text.trim(),
      category,
      createdAt: Date.now(),
      quiz: generateQuiz(text, category),
    };
    await addMemo(memo);
    Alert.alert('保存しました', '明日の朝、最初のクイズとして出題されます', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>10秒で音声メモを残そう</Text>
      <Text style={styles.sub}>覚えたい・気づいたことを、自分の声で。</Text>

      <View style={styles.recArea}>
        <Pressable
          testID="rec-toggle"
          onPress={recording ? stopRecording : startRecording}
          style={({ pressed }) => [styles.recButton, recording && styles.recButtonActive, pressed && { opacity: 0.85 }]}
        >
          <Ionicons name={recording ? 'stop' : 'mic'} size={56} color={Colors.card} />
        </Pressable>
        <Text style={styles.timer}>{recording ? `録音中… ${seconds}秒 / 10秒` : recorded ? `録音完了 (${seconds}秒)` : '🎤 タップで録音開始'}</Text>
      </View>

      <Text style={styles.label}>文字起こし（このアプリ内では手入力）</Text>
      <TextInput
        testID="transcript-input"
        value={text}
        onChangeText={setText}
        placeholder="例: meticulousは『細部に細心の注意を払う』"
        placeholderTextColor={Colors.subText}
        multiline
        style={styles.input}
      />

      <Text style={styles.label}>カテゴリ</Text>
      <View style={styles.catRow}>
        {CATEGORIES.map((c) => {
          const active = category === c;
          return (
            <Pressable
              key={c}
              testID={`cat-${c}`}
              onPress={() => setCategory(c)}
              style={[
                styles.catChip,
                {
                  backgroundColor: active ? CATEGORY_COLOR[c] : CATEGORY_COLOR[c] + '22',
                  borderColor: CATEGORY_COLOR[c],
                },
              ]}
            >
              <Text style={[styles.catText, { color: active ? Colors.card : CATEGORY_COLOR[c] }]}>
                {CATEGORY_LABEL[c]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        testID="save-memo"
        onPress={save}
        style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.85 }]}
      >
        <Ionicons name="checkmark" size={20} color={Colors.card} />
        <Text style={styles.saveText}>保存する</Text>
      </Pressable>

      <Text style={styles.note}>
        💡 録音した内容は自動でクイズ化されます。{'\n'}
        明日からの朝・昼・夜の3回、忘却曲線に沿って出題されます。
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 22, fontWeight: '800', color: Colors.text },
  sub: { color: Colors.subText, marginTop: 6, marginBottom: 18 },
  recArea: { alignItems: 'center', marginVertical: 16 },
  recButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 6,
  },
  recButtonActive: { backgroundColor: Colors.incorrect },
  timer: { marginTop: 14, fontSize: 15, color: Colors.text, fontWeight: '600' },
  label: { marginTop: 16, marginBottom: 8, color: Colors.subText, fontSize: 13, fontWeight: '600' },
  input: {
    minHeight: 80,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 12,
    color: Colors.text,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  catText: { fontSize: 13, fontWeight: '700' },
  saveBtn: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.correct,
    paddingVertical: 14,
    borderRadius: 12,
  },
  saveText: { color: Colors.card, fontSize: 16, fontWeight: '700' },
  note: { color: Colors.subText, fontSize: 12, marginTop: 18, lineHeight: 18 },
});
