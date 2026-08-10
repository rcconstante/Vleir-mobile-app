import type { PrivacyToolId } from '@/types/privacy';

export const PRIVACY_TOOLS = [
  { id: 'photo', title: 'Clean Photo', description: 'Remove metadata and hidden details.', image: require('../../../assets/clean-photo.png') },
  { id: 'screenshot', title: 'Clean Screenshot', description: 'Hide sensitive information before sharing.', image: require('../../../assets/clean-screenshot.png') },
  { id: 'id', title: 'Protect ID', description: 'Redact personal details from IDs.', image: require('../../../assets/protect-id.png') },
  { id: 'document', title: 'Clean Document', description: 'Remove hidden data and annotations.', image: require('../../../assets/clean-document.png') },
] as const satisfies readonly { id: PrivacyToolId; title: string; description: string; image: number }[];

export type { PrivacyToolId } from '@/types/privacy';
