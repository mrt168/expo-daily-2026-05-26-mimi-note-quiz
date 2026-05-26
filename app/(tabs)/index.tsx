import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { useApp } from '../../context/AppContext';
import { useDailyQuestions } from '../../hooks/useDailyQuestions';
import { SLOT_EMOJI, SLOT_LABEL, CATEGORY_LABEL, CATEGORY_COLOR } from '../../types';

export default function HomeScreen() {
  const router = useRouter();
  const { memos, reviews, todayStreak, masteredCount, dailyResults } = useApp();
  const questions = useDailyQuestions(memos, reviews);
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const todayDone = new Set(dailyResults.find((d) => d.date === todayKey)?.slots ?? []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>今日の3問</Text>
        <View style={styles.streakBadge}>
          <Text style={styles.streakText}>{todayStreak}日連続🔥</Text>
        </View>
      </View>

      <Text style={styles.tagline}>自分の声が、明日のクイズになる</Text>

      <Pressable
        accessibilityRole="button"
        testID="record-button"
        style={({ pressed }) => [styles.recordButton, pressed && styles.recordPressed]}
        onPress={() => router.push('/record')}
      >
        <Ionicons name="mic" size={48} color={Colors.card} />
        <Text style={styles.recordLabel}>10秒メモを録る</Text>
      </Pressable>

      {questions.map((q) => {
        const done = todayDone.has(q.slot);
        const memo = q.memo;
        const catColor = memo ? CATEGORY_COLOR[memo.category] : Colors.subText;
        return (
          <Pressable
            key={q.slot}
            testID={`slot-${q.slot}`}
            disabled={!memo}
            onPress={() => memo && router.push({ pathname: '/quiz', params: { slot: q.slot, memoId: memo.id } })}
            style={({ pressed }) => [styles.slotCard, pressed && styles.slotPressed, done && styles.slotDone]}
          >
            <View style={styles.slotLeft}>
              <Text style={styles.slotEmoji}>{SLOT_EMOJI[q.slot]}</Text>
              <View>
                <Text style={styles.slotName}>{SLOT_LABEL[q.slot]}の1問</Text>
                {memo ? (
                  <View style={styles.slotMetaRow}>
                    <View style={[styles.catChip, { backgroundColor: catColor + '22' }]}>
                      <Text style={[styles.catChipText, { color: catColor }]}>{CATEGORY_LABEL[memo.category]}</Text>
                    </View>
                    <Text style={styles.slotQuestion} numberOfLines={1}>{memo.quiz.question}</Text>
                  </View>
                ) : (
                  <Text style={styles.slotEmpty}>未定着メモがありません</Text>
                )}
              </View>
            </View>
            <Ionicons
              name={done ? 'checkmark-circle' : 'chevron-forward'}
              size={28}
              color={done ? Colors.correct : Colors.subText}
            />
          </Pressable>
        );
      })}

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{memos.length}</Text>
          <Text style={styles.statLabel}>登録メモ</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{masteredCount}</Text>
          <Text style={styles.statLabel}>定着済み</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{todayDone.size}/3</Text>
          <Text style={styles.statLabel}>本日完了</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  streakBadge: { backgroundColor: Colors.accent, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  streakText: { color: Colors.text, fontWeight: '700' },
  tagline: { color: Colors.subText, marginTop: 6, marginBottom: 18, fontSize: 14 },
  recordButton: {
    backgroundColor: Colors.primary,
    borderRadius: 24,
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: Colors.primary,
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 4,
  },
  recordPressed: { opacity: 0.85 },
  recordLabel: { color: Colors.card, fontSize: 18, fontWeight: '700', marginTop: 8 },
  slotCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  slotPressed: { opacity: 0.75 },
  slotDone: { backgroundColor: '#EFFBF3', borderColor: Colors.correct },
  slotLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, paddingRight: 8 },
  slotEmoji: { fontSize: 28 },
  slotName: { fontSize: 16, fontWeight: '700', color: Colors.text },
  slotMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, maxWidth: 220 },
  catChip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  catChipText: { fontSize: 11, fontWeight: '700' },
  slotQuestion: { color: Colors.subText, fontSize: 12, flex: 1 },
  slotEmpty: { color: Colors.subText, marginTop: 4, fontSize: 12 },
  statsRow: { flexDirection: 'row', marginTop: 20, gap: 10 },
  statCard: { flex: 1, backgroundColor: Colors.card, borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  statValue: { fontSize: 20, fontWeight: '800', color: Colors.primary },
  statLabel: { fontSize: 12, color: Colors.subText, marginTop: 4 },
});
