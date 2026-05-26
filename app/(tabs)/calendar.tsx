import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Colors } from '../../constants/Colors';
import { useApp } from '../../context/AppContext';

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function startWeekdayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export default function CalendarScreen() {
  const { dailyResults, todayStreak, masteredCount } = useApp();
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const days = getDaysInMonth(year, month);
  const startDay = startWeekdayOfMonth(year, month);

  const monthResults = new Map<string, number>();
  let monthCorrect = 0;
  for (const d of dailyResults) {
    if (d.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`)) {
      monthResults.set(d.date, d.correctCount);
      monthCorrect += d.correctCount;
    }
  }

  const cells: Array<{ key: string; day: number | null; value: number }> = [];
  for (let i = 0; i < startDay; i++) cells.push({ key: `empty-${i}`, day: null, value: 0 });
  for (let d = 1; d <= days; d++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ key, day: d, value: monthResults.get(key) ?? 0 });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>定着カレンダー</Text>
      <Text style={styles.subtitle}>{year}年 {month + 1}月</Text>

      <View style={styles.weekdayRow}>
        {['日', '月', '火', '水', '木', '金', '土'].map((w) => (
          <Text key={w} style={styles.weekday}>{w}</Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((c) => {
          let bg = Colors.background;
          if (c.day) {
            if (c.value === 0) bg = '#ECEFF4';
            else if (c.value === 1) bg = '#FDE9A9';
            else if (c.value === 2) bg = '#F7C948';
            else bg = '#1F3A5F';
          }
          const color = c.value >= 3 ? Colors.card : Colors.text;
          return (
            <View key={c.key} style={[styles.cell, { backgroundColor: c.day ? bg : 'transparent' }]}>
              {c.day && <Text style={[styles.cellText, { color }]}>{c.day}</Text>}
            </View>
          );
        })}
      </View>

      <View style={styles.statsBox}>
        <Text style={styles.statsLine}>今月の正解数: <Text style={styles.statsBold}>{monthCorrect}</Text></Text>
        <Text style={styles.statsLine}>連続日数: <Text style={styles.statsBold}>{todayStreak}日</Text></Text>
        <Text style={styles.statsLine}>定着済み: <Text style={styles.statsBold}>{masteredCount}問</Text></Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', color: Colors.text },
  subtitle: { color: Colors.subText, marginTop: 4, marginBottom: 16 },
  weekdayRow: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', color: Colors.subText, fontSize: 12, marginBottom: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: '14.2857%',
    aspectRatio: 1,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  cellText: { fontSize: 11, fontWeight: '600' },
  statsBox: { marginTop: 24, padding: 16, backgroundColor: Colors.card, borderRadius: 12, borderWidth: 1, borderColor: Colors.border },
  statsLine: { color: Colors.text, fontSize: 14, marginBottom: 6 },
  statsBold: { color: Colors.primary, fontWeight: '800' },
});
