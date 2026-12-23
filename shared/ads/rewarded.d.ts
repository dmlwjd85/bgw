export function adsAvailable(): boolean;
export function adsRemoved(): boolean;
export function canOfferReward(): boolean;
export function rewardButtonLabel(watchLabel: string, premiumLabel?: string): string;
export function showRewarded(): Promise<{ rewarded: boolean; skipped?: string; reason?: string }>;
export function resetAdsForTest(): void;
