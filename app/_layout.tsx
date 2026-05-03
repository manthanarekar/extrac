import '../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { Appearance } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppDataProvider } from '@/store/AppDataContext';

export default function RootLayout() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    setColorScheme(Appearance.getColorScheme() === 'dark' ? 'dark' : 'light');
    const sub = Appearance.addChangeListener(({ colorScheme: scheme }) => {
      setColorScheme(scheme === 'dark' ? 'dark' : 'light');
    });
    return () => sub.remove();
  }, [setColorScheme]);

  return (
    <SafeAreaProvider>
      <AppDataProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="setup" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </AppDataProvider>
    </SafeAreaProvider>
  );
}
