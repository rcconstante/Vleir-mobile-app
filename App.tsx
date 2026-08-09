import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { OnboardingScreen } from './src/features/onboarding/onboarding-screen';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <OnboardingScreen />
    </SafeAreaProvider>
  );
}
