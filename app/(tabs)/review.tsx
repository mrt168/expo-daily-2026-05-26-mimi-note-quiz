import { View, Text, StyleSheet, FlatList, Pressable, Share, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { useApp } from '../../context/AppContext';
import { CATEGORY_LABEL, CATEGORY_COLOR, Memo } from '../../types';

export default function ReviewScreen() {
  const { memos, reviews } = useApp();
  const list = memos.map((m) => ({
    memo: m,
    review: reviews.find((r) => r.memoId === m.id),
  }));

  const shareMemo = async (m: Memo) => {
    const message = `📝 私の耳ノートクイズに挑戦！\n\nQ: ${m.quiz.question}\n\nヒント: ${m.text.slice(0, 60)}…\n\n#耳ノートクイズ\nアプリで解いてみてね 👂\nhttps://expo.dev/preview/update?slug=mimi-note-quiz`;
    try {
      await Share.share({ message });
    } catch {
      Alert.alert('シェアできませんでした', '後でもう一度お試しください');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>復習ボックス</Text>
      <Text style={styles.subtitle}>登録済みの音声メモから生成されたクイズ一覧</Text>
      <FlatList
        data={list}
        keyExtractor={(item) => item.memo.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.empty}>まだメモがありません。ホームから録音してみよう。</Text>}
        renderItem={({ item }) => {
          const { memo, review } = item;
          const catColor = CATEGORY_COLOR[memo.category];
          const masteredLabel = review?.mastered ? '✅ 定着済み' : `🔁 復習${review?.streak ?? 0}回連続`;
          return (
            <View style={styles.card} testID={`memo-${memo.id}`}>
              <View style={styles.cardHeader}>
                <View style={[styles.catChip, { backgroundColor: catColor + '22' }]}>
                  <Text style={[styles.catChipText, { color: catColor }]}>{CATEGORY_LABEL[memo.category]}</Text>
                </View>
                <Text style={styles.streakLabel}>{masteredLabel}</Text>
              </View>
              <Text style={styles.cardQ} numberOfLines={2}>{memo.quiz.question}</Text>
              <Text style={styles.cardText} numberOfLines={2}>{memo.text}</Text>
              <Pressable
                testID={`share-${memo.id}`}
                onPress={() => shareMemo(memo)}
                style={({ pressed }) => [styles.shareBtn, pressed && { opacity: 0.7 }]}
              >
                <Ionicons name="share-social-outline" size={18} color={Colors.primary} />
                <Text style={styles.shareText}>友達にクイズを送る</Text>
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: 16, paddingTop: 16 },
  title: { fontSize: 24, fontWeight: '800', color: Colors.text },
  subtitle: { color: Colors.subText, marginTop: 4, marginBottom: 12 },
  listContent: { paddingBottom: 40 },
  empty: { color: Colors.subText, marginTop: 32, textAlign: 'center' },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  catChipText: { fontSize: 12, fontWeight: '700' },
  streakLabel: { fontSize: 11, color: Colors.subText },
  cardQ: { fontSize: 15, fontWeight: '700', color: Colors.text, marginTop: 8 },
  cardText: { fontSize: 13, color: Colors.subText, marginTop: 4 },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    alignSelf: 'flex-start',
    backgroundColor: Colors.background,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  shareText: { color: Colors.primary, fontWeight: '600', fontSize: 13 },
});
