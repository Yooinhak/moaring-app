/**
 * 첫 사용자 웰컴 캐러셀 — 판정·문구 (RN 의존 없는 순수 모듈, bun test 대상).
 * spec: docs/superpowers/specs/2026-11-21-welcome-carousel-design.md
 */

export type WelcomeDecision = 'show' | 'skip' | 'markSeen';

/** AsyncStorage 에 저장하는 값 */
export const WELCOME_SEEN = 'seen';

/**
 * - 이미 봤다(키 있음) → skip
 * - 키 없음 + 링크 0개 → show (신규 사용자)
 * - 키 없음 + 링크 있음 → markSeen (1.0.0 기존 사용자 — 보여주지 않고 키만 쓴다)
 */
export function decideWelcome(stored: string | null, linkCount: number): WelcomeDecision {
  if (stored) return 'skip';
  return linkCount > 0 ? 'markSeen' : 'show';
}

export type WelcomeScene = 'collect' | 'shareSheet' | 'clipboard' | 'together';

export interface WelcomeSlide {
  key: 'collect' | 'share' | 'together';
  /** 가운데 장면 일러스트 — share 장은 플랫폼에 따라 공유 시트 / 복사 → ＋ */
  scene: WelcomeScene;
  /** true 면 sunset 무드(공유 그룹 공기)로 배경을 바꾼다 */
  warm: boolean;
  title: string;
  body: string;
}

/**
 * @param platform Platform.OS
 * @param iosShareExtensionShipped iOS 공유 확장(I-002)이 출시 빌드에 들어오면 true — 2장 문구가 Android 와 같아진다
 */
export function welcomeSlides(platform: string, iosShareExtensionShipped = false): WelcomeSlide[] {
  const useShareSheet = platform !== 'ios' || iosShareExtensionShipped;
  const shareBody = useShareSheet
    ? platform === 'android'
      ? '유튜브·인스타에서 "공유" → 모아링을 누르면 끝.\n목록에 없으면 "더보기"에서 찾아 고정해두세요'
      : '유튜브·인스타에서 "공유" → 모아링을 누르면 끝.\n목록에 없으면 "더 보기"에서 추가해두세요'
    : '링크를 복사하고 모아링의 ＋ 를 누르면\n복사한 링크가 자동으로 채워져요';

  return [
    {
      key: 'collect',
      scene: 'collect',
      warm: false,
      title: '흩어진 링크를 한 곳에',
      body: '인스타에서 본 맛집, 유튜브에서 본 카페 —\n폴더를 만들어 차곡차곡 모아보세요',
    },
    {
      key: 'share',
      scene: useShareSheet ? 'shareSheet' : 'clipboard',
      warm: false,
      title: useShareSheet ? '공유하기 한 번이면 저장' : '복사하면 바로 저장',
      body: shareBody,
    },
    {
      key: 'together',
      scene: 'together',
      warm: true,
      title: '친구와 함께 모아요',
      body: '그룹을 만들어 친구를 초대하면\n서로 담은 링크가 한 곳에 모여요.\n배경색이 지금 어느 공간인지 알려줘요',
    },
  ];
}
