import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../context/AppContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#F8F9FB' },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="record"
            options={{ presentation: 'modal', headerShown: true, title: '音声メモを録音' }}
          />
          <Stack.Screen
            name="quiz"
            options={{ presentation: 'modal', headerShown: true, title: 'クイズ' }}
          />
        </Stack>
      </AppProvider>
    </SafeAreaProvider>
  );
}
