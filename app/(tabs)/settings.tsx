import { View, Text, StyleSheet, ScrollView, Pressable, Alert, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { useApp } from '../../context/AppContext';
import { CATEGORY_LABEL, Category } from '../../types';

const CATEGORY_ORDER: Category[] = ['language', 'work', 'life', 'cert', 'trivia', 'note', 'other'];

const TIME_PRESETS = {
  morning: ['06:30', '07:00', '07:30', '08:00', '08:30'],
  noon: ['12:00', '12:30', '13:00', '13:30'],
  night: ['20:00', '20:30', '21:00', '21:30', '22:00'],
};

export default function SettingsScreen() {
  const { settings, updateSettings, resetAll } = useApp();

  const handleReset = () => {
    Alert.alert('データをリセット', '全てのメモ・履歴を削除しますか？（取り消し不可）', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: 'リセット',
        style: 'destructive',
        onPress: async () => {
          await resetAll();
          Alert.alert('完了', 'データをリセットしました');
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>設定</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>通知時刻</Text>
        {(['morning', 'noon', 'night'] as const).map((slot) => (
          <View key={slot} style={styles.timeRow}>
            <Text style={styles.timeLabel}>
              {slot === 'morning' ? '朝' : slot === 'noon' ? '昼' : '夜'}
            </Text>
            <View style={styles.timeOptions}>
              {TIME_PRESETS[slot].map((t) => {
                const active = settings.notificationTimes[slot] === t;
                return (
                  <Pressable
                    key={t}
                    testID={`time-${slot}-${t}`}
                    onPress={() => updateSettings({ notificationTimes: { ...settings.notificationTimes, [slot]: t } })}
                    style={[styles.timeChip, active && styles.timeChipActive]}
                  >
                    <Text style={[styles.timeChipText, active && styles.timeChipTextActive]}>{t}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
        <View style={styles.switchRow}>
          <Text style={styles.timeLabel}>通知を有効化</Text>
          <Switch
            testID="switch-notifications"
            value={settings.notificationsEnabled}
            onValueChange={(v) => updateSettings({ notificationsEnabled: v })}
            trackColor={{ false: '#D1D5DB', true: Colors.primary }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>声の選択</Text>
        {(['self', 'ai'] as const).map((opt) => {
          const active = settings.voicePreference === opt;
          return (
            <Pressable
              key={opt}
              testID={`voice-${opt}`}
              onPress={() => updateSettings({ voicePreference: opt })}
              style={styles.radioRow}
            >
              <Ionicons
                name={active ? 'radio-button-on' : 'radio-button-off'}
                size={22}
                color={active ? Colors.primary : Colors.subText}
              />
              <Text style={styles.radioLabel}>
                {opt === 'self' ? '自分の声（録音した音声）' : 'AI読み上げ（標準）'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>カテゴリ一覧</Text>
        {CATEGORY_ORDER.map((c) => (
          <View key={c} style={styles.categoryRow}>
            <Text style={styles.categoryLabel}>{CATEGORY_LABEL[c]}</Text>
            <Ionicons name="reorder-three" size={20} color={Colors.subText} />
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>データ管理</Text>
        <Pressable
          testID="reset-button"
          onPress={handleReset}
          style={({ pressed }) => [styles.resetButton, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="trash-outline" size={18} color={Colors.card} />
          <Text style={styles.resetText}>データをリセット</Text>
        </Pressable>
      </View>

      <Text style={styles.version}>耳ノートクイズ v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', color: Colors.text, marginBottom: 16 },
  section: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: Colors.text, marginBottom: 10 },
  timeRow: { marginBottom: 10 },
  timeLabel: { color: Colors.subText, fontSize: 13, marginBottom: 6 },
  timeOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  timeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  timeChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  timeChipText: { color: Colors.text, fontSize: 12, fontWeight: '600' },
  timeChipTextActive: { color: Colors.card },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  radioLabel: { color: Colors.text, fontSize: 14 },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  categoryLabel: { color: Colors.text, fontSize: 14 },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.incorrect,
    paddingVertical: 12,
    borderRadius: 10,
  },
  resetText: { color: Colors.card, fontWeight: '700', fontSize: 14 },
  version: { color: Colors.subText, textAlign: 'center', fontSize: 12, marginTop: 8 },
});
