/**
 * 안드로이드 앱의 구글플레이 결제. 플러그인이 없으면 아무 것도 하지 않는다.
 * 웹 빌드는 Capacitor 가 없어 이 연결을 건너뛴다.
 */
import { FULL_PASS } from './catalog.js';
import { setBilling } from './billing.js';

function plugin() {
  try {
    return globalThis.Capacitor?.Plugins?.NativePurchases ?? null;
  } catch {
    return null;
  }
}

function purchasedAt(item) {
  const raw = item?.transactionDate || item?.purchaseDate || item?.purchaseTime;
  const ms = raw ? Date.parse(raw) : NaN;
  return Number.isFinite(ms) ? ms : Date.now();
}

export function connectPlayBilling() {
  const NativePurchases = plugin();
  if (!NativePurchases) return false;

  setBilling({
    available: true,
    async queryPurchases() {
      const result = await NativePurchases.getPurchases({ productType: 'inapp' });
      const list = result?.purchases || result || [];
      return list
        .filter((item) => item && (item.productIdentifier || item.productId))
        .map((item) => ({
          productId: item.productIdentifier || item.productId,
          purchasedAt: purchasedAt(item),
        }));
    },
    async purchase(productId = FULL_PASS) {
      try {
        const bought = await NativePurchases.purchaseProduct({
          productIdentifier: productId,
          productType: 'inapp',
        });
        if (!bought) return null;
        const token = bought.purchaseToken || bought.transactionId;
        if (token && NativePurchases.acknowledgePurchase) {
          try {
            await NativePurchases.acknowledgePurchase({ purchaseToken: token });
          } catch {
            /* 이미 확인된 구매는 그대로 둔다 */
          }
        }
        return {
          productId: bought.productIdentifier || bought.productId || productId,
          purchasedAt: purchasedAt(bought),
        };
      } catch (error) {
        const message = String(error?.message || error || '');
        if (/cancel/i.test(message)) return null;
        throw error;
      }
    },
  });
  return true;
}
