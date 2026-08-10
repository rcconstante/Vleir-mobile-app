import { useLocalSearchParams } from 'expo-router';

import { ImportScreen } from '@/features/clean/import-screen';
import type { PrivacyToolId } from '@/types/privacy';

const TOOLS: PrivacyToolId[] = ['photo', 'screenshot', 'id', 'document'];

export default function ImportRoute() {
  const { tool: rawTool } = useLocalSearchParams<{ tool: string }>();
  const tool = TOOLS.includes(rawTool as PrivacyToolId) ? rawTool as PrivacyToolId : 'photo';
  return <ImportScreen tool={tool} />;
}

