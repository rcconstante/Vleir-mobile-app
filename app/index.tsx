import { Redirect } from 'expo-router';

import { useApp } from '@/context/app-provider';

export default function IndexRoute() {
  const { onboardingComplete } = useApp();
  return <Redirect href={onboardingComplete ? '/home' : '/onboarding'} />;
}

