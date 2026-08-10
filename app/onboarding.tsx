import { router } from 'expo-router';

import { useApp } from '@/context/app-provider';
import { OnboardingScreen } from '@/features/onboarding/onboarding-screen';

export default function OnboardingRoute() {
  const { completeOnboarding } = useApp();
  return (
    <OnboardingScreen
      onGetStarted={() => {
        void completeOnboarding().then(() => router.replace('/home'));
      }}
    />
  );
}

