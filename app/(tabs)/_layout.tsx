import { Tabs } from 'expo-router';

import { FloatingRouterTabBar } from '@/components/navigation/floating-router-tab-bar';

export default function TabLayout() {
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{ headerShown: false, lazy: false }}
      tabBar={(props) => <FloatingRouterTabBar {...props} />}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="recents" options={{ title: 'Recents' }} />
      <Tabs.Screen name="tools" options={{ title: 'Tools' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}

