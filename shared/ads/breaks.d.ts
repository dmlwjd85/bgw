export const FREQ_KEY: string;
export const INTERSTITIAL_COUNT_KEY: string;
export const CLASS_KEY: string;
export const RULES: Readonly<{ everyMatches: number; freePlays: number }>;

export interface BreakContext {
  solo?: boolean;
  classroom?: boolean;
}

export function interstitialSupported(): boolean;
export function classModeOn(now?: number): boolean;
export function setClassMode(on: boolean, now?: number): boolean;
export function bichumLinked(): boolean;
export function adsBlocked(context?: BreakContext, now?: number): boolean;
export function optionalAdsOff(): boolean;
export function preloadInterstitial(): Promise<boolean>;
export function initBreakAds(now?: number): void;
export function afterSoloResult(context?: BreakContext, now?: number): Promise<{ shown: boolean; reason?: string }>;
export function gateNeeded(context?: BreakContext, now?: number): boolean;
export function beforeSoloStart(context?: BreakContext, now?: number): Promise<boolean>;
export function resetBreaksForTest(): void;
