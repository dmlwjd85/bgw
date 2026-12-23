export const FULL_PASS: string;
export const store: {
  entitlements: {
    enforced: boolean;
    hasPass(): boolean;
    hasAdFree(): boolean;
    restore(): Promise<number>;
    buy(productId?: string): Promise<boolean>;
    history(): { productId: string; purchasedAt: number | null }[];
  };
};
export function connectPlayBilling(): boolean;
