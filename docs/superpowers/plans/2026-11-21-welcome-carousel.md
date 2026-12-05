# 첫 사용자 웰컴 캐러셀 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 첫 로그인한 신규 사용자에게 3장짜리 웰컴 캐러셀(모으기 / 공유하기로 저장 / 친구와 함께)을 한 번 보여준다.

**Architecture:** MainStack 을 감싸는 `WelcomeProvider` 가 사용자별 AsyncStorage 키와 링크 수로 표시 여부를 1회 판정하고, 아래 화면 위에 `WelcomeCarousel` 오버레이를 그린다. 판정·문구는 RN 의존 없는 순수 모듈로 분리해 `bun test` 로 검증한다. 가운데는 장별 장면(`WelcomeScenes`, 앱 UI 축소판)을 그린다.

**Tech Stack:** Expo SDK 55 / RN 0.83, React Query v5, AsyncStorage 2.2, bun test.

Spec: `docs/superpowers/specs/2026-11-21-welcome-carousel-design.md`

## Global Constraints

- 커밋 `feat. …` / `chore. …` 한국어, Co-Authored-By 트레일러 없음. 브랜치 `feature/welcome-carousel` → PR 대상 `develop`.
- 새 패키지·DB 마이그레이션 없음.
- AsyncStorage 키 `moaring.welcome.v1.<userId>` = `"seen"`.
- 디자인 토큰은 `src/constants/theme.ts` 만. 폰트 `LINESeedKR` / `LINESeedKR-Bold`.
- 검증: `bunx tsc --noEmit -p .`, `bun run lint`, `bun test ./src/utils/onboarding/__tests__/*.test.ts`.

---

### Task 1: 판정·문구 순수 모듈 + 테스트

**Files:** Create `src/utils/onboarding/welcome.ts`, `src/utils/onboarding/__tests__/welcome.test.ts`. Modify `tsconfig.json`, `.eslintrc.json` (`src/**/__tests__/**` 제외).

**Produces:**
- `decideWelcome(stored: string | null, linkCount: number): 'show' | 'skip' | 'markSeen'`
- `welcomeSlides(platform: string, iosShareExtensionShipped = false): WelcomeSlide[]`
- `WELCOME_SEEN = 'seen'`

- [x] 테스트 작성 → 실패 확인 → 구현 → `bun test ./src/utils/onboarding/__tests__/welcome.test.ts` 8 pass
- [ ] Commit `feat. 웰컴 캐러셀 판정·문구 순수 모듈 + bun test`

### Task 2: 저장소 + 링크 수 쿼리 공유

**Files:** Create `src/utils/onboarding/welcomeStorage.ts`, `src/hooks/queries/useTotalLinkCount.ts`. Modify `src/hooks/queries/index.ts`.

**Produces:**
- `readWelcome(userId): Promise<string | null>`, `markWelcomeSeen(userId)`, `clearWelcome(userId)`
- `useTotalLinkCountQuery()` — 키 `[queryKeys.FOLDER_LIST, 'total-link-count']` (FOLDER_LIST 무효화에 같이 걸림)

- [x] 구현, tsc 통과

### Task 3: 캐러셀 화면 + Provider + 연결

**Files:** Create `src/components/WelcomeCarousel.tsx`, `src/contexts/WelcomeContext.tsx`. Create `src/components/WelcomeScenes.tsx`. Modify `src/navigation/MainStack.tsx`, `src/screens/ProfileScreen.tsx`.

**Produces:** `WelcomeProvider`, `useWelcome(): { openWelcome(): void }`, `<WelcomeCarousel onClose />`

- [x] Provider: 사용자당 1회 판정 (ref), `show` 면 표시, `markSeen` 이면 키만 기록, 읽기 실패면 숨김. 닫을 때 `markWelcomeSeen`.
- [x] 캐러셀: 가로 페이징 FlatList, 점 인디케이터, 다음/시작하기, 건너뛰기, Android 뒤로가기 = 닫기, 3장 배경 sunset 크로스페이드, 동작 줄이기 시 scrollToIndex 애니메이션 끔.
- [x] Profile: 링크 수 훅으로 교체, "앱 소개 다시 보기" 메뉴, 계정 삭제 성공 시 `clearWelcome`.
- [x] tsc 통과, lint 신규 경고 0 (Toast.tsx 경고 1건은 develop 기존분)
- [ ] Commit `feat. 첫 사용자 웰컴 캐러셀 + 프로필 앱 소개 다시 보기, 모은 링크 수 즉시 반영`

### Task 4: 검증 + PR

- [ ] spec §7 시뮬레이터 체크 1~8
- [x] Android APK 로 3장 장면·2장 문구 확인, 2→3장 배경 비침 수정 (실기기 SM-G991N)
- [ ] Android 뒤로가기 닫기, 신규 계정 자동 표시 (§7)
- [ ] `superpowers:finishing-a-development-branch` → `develop` PR (게이트 ②), 머지 후 BACKLOG I-007 `done`
