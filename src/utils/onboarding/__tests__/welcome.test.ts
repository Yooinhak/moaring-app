// 실행: bun test ./src/utils/onboarding/__tests__/welcome.test.ts
import { describe, expect, test } from 'bun:test';

import { decideWelcome, WELCOME_SEEN, welcomeSlides } from '../welcome';

describe('decideWelcome', () => {
  test('이미 봤으면 skip — 링크 수와 무관', () => {
    expect(decideWelcome(WELCOME_SEEN, 0)).toBe('skip');
    expect(decideWelcome(WELCOME_SEEN, 5)).toBe('skip');
  });
  test('처음 + 링크 0개 → show', () => {
    expect(decideWelcome(null, 0)).toBe('show');
  });
  test('처음 + 링크 있음 → markSeen (기존 사용자에게 갑자기 띄우지 않는다)', () => {
    expect(decideWelcome(null, 1)).toBe('markSeen');
  });
  test('빈 문자열은 없는 키로 본다', () => {
    expect(decideWelcome('', 0)).toBe('show');
  });
});

describe('welcomeSlides', () => {
  test('3장, 마지막만 warm', () => {
    const s = welcomeSlides('android');
    expect(s.map((x) => x.key)).toEqual(['collect', 'share', 'together']);
    expect(s.map((x) => x.warm)).toEqual([false, false, true]);
  });
  test('장면: Android 는 공유 시트, iOS(확장 전)는 복사 → ＋', () => {
    expect(welcomeSlides('android').map((x) => x.scene)).toEqual(['collect', 'shareSheet', 'together']);
    expect(welcomeSlides('ios')[1].scene).toBe('clipboard');
    expect(welcomeSlides('ios', true)[1].scene).toBe('shareSheet');
  });
  test('Android 는 공유 시트 안내 + "더보기" 고정 팁', () => {
    const share = welcomeSlides('android')[1];
    expect(share.title).toBe('공유하기 한 번이면 저장');
    expect(share.body).toContain('더보기');
  });
  test('iOS 공유 확장 출시 전엔 복사 → ＋ 안내', () => {
    const share = welcomeSlides('ios')[1];
    expect(share.title).toBe('복사하면 바로 저장');
    expect(share.body).toContain('＋');
  });
  test('iOS 공유 확장 출시 후엔 공유 시트 안내', () => {
    const share = welcomeSlides('ios', true)[1];
    expect(share.title).toBe('공유하기 한 번이면 저장');
    expect(share.body).toContain('더 보기');
  });
});
