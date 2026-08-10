import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider, useApp } from '@/context/app-provider';
import { PrivacyGuard } from '@/features/security/privacy-guard';
import { colors } from '@/theme/colors';

function RootNavigator() {
  const { ready } = useApp();
  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  return (
    <PrivacyGuard>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerShadowVisible: false,
          headerTintColor: colors.primaryDark,
          headerTitleStyle: { color: colors.label, fontSize: 17, fontWeight: '800' },
          contentStyle: { backgroundColor: '#FCFBFF' },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="clean/[tool]" options={{ title: 'Choose a File' }} />
        <Stack.Screen name="analyzing" options={{ title: 'Privacy Scan', gestureEnabled: false }} />
        <Stack.Screen name="privacy-check" options={{ title: 'Privacy Check' }} />
        <Stack.Screen name="manual-edit" options={{ title: 'Manual Edit' }} />
        <Stack.Screen name="ready-to-share" options={{ title: 'Ready to Share', gestureEnabled: false }} />
        <Stack.Screen name="settings/[section]" options={{ title: 'Settings' }} />
      </Stack>
    </PrivacyGuard>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FCFBFF' },
});
