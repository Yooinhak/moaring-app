import AsyncStorage from '@react-native-async-storage/async-storage';

import { WELCOME_SEEN } from './welcome';

/** 사용자별 키 — 같은 기기에서 계정을 바꿔도 섞이지 않는다 */
const keyFor = (userId: string) => `moaring.welcome.v1.${userId}`;

/** 실패는 호출부에서 catch → 캐러셀을 띄우지 않는다(안전한 쪽) */
export function readWelcome(userId: string): Promise<string | null> {
  return AsyncStorage.getItem(keyFor(userId));
}

/** 멱등 — 다시 보기 후 닫을 때 또 써도 무해 */
export async function markWelcomeSeen(userId: string): Promise<void> {
  await AsyncStorage.setItem(keyFor(userId), WELCOME_SEEN).catch(() => {});
}

export async function clearWelcome(userId: string): Promise<void> {
  await AsyncStorage.removeItem(keyFor(userId)).catch(() => {});
}
