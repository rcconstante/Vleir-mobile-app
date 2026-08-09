import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  FloatingTabBar,
  type MainTab,
} from './src/components/navigation/floating-tab-bar';
import { HomeScreen } from './src/features/home/home-screen';
import { OnboardingScreen } from './src/features/onboarding/onboarding-screen';
import { RecentsScreen } from './src/features/recents/recents-screen';
import { SettingsScreen } from './src/features/settings/settings-screen';
import type { PrivacyToolId } from './src/features/tools/privacy-tools';
import { ToolsScreen } from './src/features/tools/tools-screen';

export default function App() {
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [selectedToolId, setSelectedToolId] = useState<PrivacyToolId>();

  const openTool = (toolId: PrivacyToolId) => {
    setSelectedToolId(toolId);
    setActiveTab('tools');
  };

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'recents':
        return <RecentsScreen />;
      case 'tools':
        return <ToolsScreen selectedToolId={selectedToolId} />;
      case 'settings':
        return <SettingsScreen />;
      case 'home':
      default:
        return (
          <HomeScreen
            onLearnMorePrivacy={() => setActiveTab('settings')}
            onOpenTool={openTool}
            onViewRecents={() => setActiveTab('recents')}
          />
        );
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {onboardingComplete ? (
        <View style={styles.app}>
          {renderActiveScreen()}
          <FloatingTabBar activeTab={activeTab} onTabPress={setActiveTab} />
        </View>
      ) : (
        <OnboardingScreen onGetStarted={() => setOnboardingComplete(true)} />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1 },
});
