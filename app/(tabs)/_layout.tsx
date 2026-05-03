import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { useColorScheme } from 'nativewind';

const icons = {
  dashboard: 'grid-outline',
  expense: 'wallet-outline',
  masters: 'options-outline',
  account: 'person-circle-outline',
} as const;

export default function TabsLayout() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: isDark ? '#F9FAFB' : '#111827',
        tabBarInactiveTintColor: isDark ? '#52525B' : '#9CA3AF',
        tabBarIcon: ({ color, size, focused }) => (
          <View style={{ alignItems: 'center', width: size + 8 }}>
            <Ionicons
              name={icons[route.name as keyof typeof icons] ?? 'ellipse-outline'}
              size={focused ? size + 1 : size}
              color={color}
            />
            {focused && (
              <View
                style={{
                  position: 'absolute',
                  bottom: -5,
                  width: 4,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: color,
                }}
              />
            )}
          </View>
        ),
        tabBarStyle: {
          height: 70,
          paddingTop: 8,
          paddingBottom: 12,
          borderTopWidth: 0,
          backgroundColor: isDark ? '#18181B' : '#FFFFFF',
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: isDark ? 0.25 : 0.06,
          shadowRadius: 8,
          elevation: 10,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: -2 },
      })}
    >
      <Tabs.Screen name="dashboard" options={{ title: 'Dashboard' }} />
      <Tabs.Screen name="expense" options={{ title: 'Expense' }} />
      <Tabs.Screen name="masters" options={{ title: 'Masters' }} />
      <Tabs.Screen name="account" options={{ title: 'Account' }} />
    </Tabs>
  );
}
