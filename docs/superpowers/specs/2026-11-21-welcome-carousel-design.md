# 첫 사용자 웰컴 캐러셀 설계

- 작성: 2026-11-21
- 상태: 승인됨 (사용자 선택: A안 웰컴 캐러셀)
- BACKLOG: I-007

## 1. 문제

처음 로그인한 사용자는 빈 "나의 서랍" 과 "＋ 첫 폴더 만들기" 버튼만 본다. 앱의 핵심 세 가지가 설명되지 않는다.

- 링크를 폴더로 모은다.
- 다른 앱에서 "공유 → 모아링" 으로 바로 저장한다. 지금은 빈 폴더 안의 hint 한 줄로만 알린다.
- 친구와 공유 그룹으로 함께 모은다. 개인 서랍과 그룹의 차이도 설명이 없다.

## 2. 결정

첫 로그인 직후 3장짜리 웰컴 캐러셀을 한 번 보여준다.

검토 후 고르지 않은 안:
- **시작하기 체크리스트 (B안)**: 처음 쓰는 사람은 클립보드에 링크가 없어 "첫 링크 저장" 단계가 링크를 직접 입력하거나 다른 앱에 다녀오게 만든다. 사용자가 이 부담을 이유로 제외했다.
- **코치마크 투어 (C안)**: RN 레이아웃 측정이 깨지기 쉽고 시트·키보드와 충돌한다.

비목표:
- 샘플 폴더·링크 자동 생성.
- 서버 컬럼(profiles.onboarded_at 등) 추가. I-003(DB 분리) 전에 마이그레이션을 늘리지 않는다.
- 로그인 전 인트로. 로그인 화면이 이미 한 줄 소개를 한다.

## 3. 화면

전체 화면 오버레이. 가로 페이징 3장. 하단에 점 인디케이터와 버튼, 우상단 "건너뛰기".

| # | 장면 (WelcomeScenes — 앱 UI 축소판, 2026-12-05 사용자 피드백으로 아이콘에서 변경) | 배경 | 제목 | 본문 |
|---|---|---|---|---|
| 1 | 링크 카드 3장 → "주말 맛집" 폴더 | 개인(라벤더) | 흩어진 링크를 한 곳에 | 인스타에서 본 맛집, 유튜브에서 본 카페 — 폴더를 만들어 차곡차곡 모아보세요 |
| 2 | Android: 공유 시트 + 모아링 강조 + 저장 토스트 / iOS: 복사 → ＋ → 자동 채움 시트 | 개인(라벤더) | 공유하기 한 번이면 저장 | 플랫폼별 (아래) |
| 3 | 공유 폴더 + 친구 아바타 + "○○님이 담았어요" |  sunset 무드로 크로스페이드 | 친구와 함께 모아요 | 그룹을 만들어 친구를 초대하면 서로 담은 링크가 한 곳에 모여요. 배경색이 지금 어느 공간인지 알려줘요 |

2번 본문:
- Android: 유튜브·인스타에서 "공유" → 모아링을 누르면 끝. 목록에 없으면 "더보기"에서 찾아 고정해두세요
- iOS (공유 확장 출시 전): 링크를 복사하고 모아링의 ＋ 를 누르면 자동으로 채워져요

버튼:
- 1·2장: "다음" (primary). 3장: "시작하기".
- "건너뛰기" 와 "시작하기" 모두 완료로 기록하고 닫는다.
- 스와이프로도 넘긴다. Android 뒤로가기는 캐러셀을 닫고 완료로 기록한다.

3장으로 넘어갈 때 GlassBackground 의 mood 를 sunset 으로 바꿔 280ms 크로스페이드가 일어나게 한다. "공간마다 배경색이 다르다" 를 말 대신 보여준다. 동작 줄이기 설정이 켜져 있으면 GlassBackground 의 기존 처리를 따른다.

## 4. 표시 조건과 상태

- AsyncStorage 키 `moaring.welcome.v1.<userId>` = `"seen"`. 사용자별 키라 같은 기기에서 계정을 바꿔도 섞이지 않는다.
- 판정은 순수 함수 `decideWelcome(stored, linkCount)`:
  - 키가 있다 → `skip`
  - 키가 없고 링크 0개 → `show`
  - 키가 없고 링크 1개 이상 → `markSeen` (1.0.0 기존 사용자. 보여주지 않고 키만 쓴다)
- 링크 수는 내가 볼 수 있는 posts head count. ProfileScreen 의 "모은 링크" 쿼리를 `useTotalLinkCountQuery` 로 승격해 공유한다. 키를 `[FOLDER_LIST, 'total-link-count']` 에 두어 링크 저장·삭제 때 이미 하는 FOLDER_LIST 무효화에 같이 걸리게 한다. 지금 저장해도 프로필 숫자가 안 바뀌는 문제도 같이 고쳐진다.
- 읽기 실패나 로딩 중엔 보여주지 않는다 (홈이 깜빡이지 않게).
- 계정 삭제 성공 시 키를 지운다.
- 프로필 메뉴 "앱 소개 다시 보기" 로 언제든 다시 연다. 다시 볼 때는 키를 건드리지 않는다.

## 5. 다른 흐름과의 관계

- 캐러셀은 MainStack 안의 absoluteFill 오버레이다. Home 의 InviteAcceptSheet·SaveLinkSheet 는 BottomSheet 의 RN `<Modal>`(별도 네이티브 창)이라, 둘이 같이 열려 있으면 항상 시트가 캐러셀 위에 그려진다.
- 그래서 WelcomeContext 가 판정 단계(`deciding` → `showing` | `done`, `welcome.ts` 의 `gateAfterDecision`)를 갖고 `sheetsAllowed` 를 내준다. Home 은 `done` 이 될 때까지 두 시트를 미룬다 — 초대 토큰·공유 URL 은 그대로 들고 있다가 캐러셀을 닫으면 연다. 판정 전에 시트가 잠깐 떴다 덮이는 깜빡임도 없다.
- 시트가 영영 안 뜨는 일 방지: 사용자 없음·링크 수 조회 실패·저장소 읽기 실패면 바로 `done`, 판정이 4초(`WELCOME_DECIDE_TIMEOUT_MS`) 안에 안 끝나면 `done`. 시간 초과 뒤 늦게 온 `show` 판정은 무시한다(키를 쓰지 않으므로 다음 실행 때 캐러셀이 뜬다).
- 초대 링크로 들어온 신규 사용자: 캐러셀이 먼저 뜨고, 닫으면 InviteAcceptSheet 가 열린다. 3장 내용(그룹)과 자연스럽게 이어진다.
- 공유하기로 앱을 처음 켠 신규 사용자(iOS, 또는 HomeScreen pendingUrl 경로): 캐러셀을 닫으면 SaveLinkSheet 가 열린다. Android 공유 시트는 별도 ShareSheetActivity 라 해당하지 않는다.
- 프로필 "앱 소개 다시 보기" 중 들어온 초대·공유도 같은 규칙으로 캐러셀을 닫은 뒤 열린다.
- 확인 항목: 로그아웃 상태에서 앱이 떠 있을 때 받은 초대 링크가 로그인 후 처리되는지 시뮬레이터로 확인한다. 안 되면 별도 BACKLOG 항목으로 올린다 (이번 범위 밖).

## 6. 변경 파일

| 파일 | 변경 |
|---|---|
| `src/utils/onboarding/welcome.ts` | 신규 — 순수 함수 `decideWelcome`, 슬라이드 문구 (RN import 없음, Platform 은 인자로 받음) |
| `src/utils/onboarding/__tests__/welcome.test.ts` | 신규 — bun test |
| `src/utils/onboarding/welcomeStorage.ts` | 신규 — AsyncStorage 읽기·쓰기·삭제 |
| `src/hooks/queries/useTotalLinkCount.ts` | 신규 |
| `src/contexts/WelcomeContext.tsx` | 신규 — 표시 판정, `openWelcome()`, 오버레이 렌더 |
| `src/components/WelcomeCarousel.tsx` | 신규 — 화면 (루트 불투명 bg: 무드 크로스페이드 순간 아래 화면 비침 방지) |
| `src/components/WelcomeScenes.tsx` | 신규 — 장별 장면 |
| `src/navigation/MainStack.tsx` | WelcomeProvider 로 감싸기 |
| `src/screens/ProfileScreen.tsx` | 링크 수 훅 공유, "앱 소개 다시 보기" 메뉴, 계정 삭제 시 키 삭제 |
| `src/hooks/queries/index.ts`, `src/utils/react-query/queryKeys.ts` | export, 키 |
| `tsconfig.json`, `.eslintrc.json` | `src/**/__tests__/**` 제외 (bun:test 타입이 RN tsconfig 에 없음) |

## 7. 검증

자동:
- `bunx tsc --noEmit -p .`
- `bun run lint` (경고 0)
- `bun test ./src/utils/onboarding/__tests__/*.test.ts`

시뮬레이터 (iPhone 17 Pro, AXe):

| # | 화면·조작 | 기대 결과 |
|---|---|---|
| 1 | 링크 0개 계정으로 첫 로그인 | 캐러셀 1장 "흩어진 링크를 한 곳에", 점 3개 중 첫 번째 활성 |
| 2 | "다음" 탭 | 2장. iOS 문구는 "복사 → ＋" 방식 |
| 3 | 왼쪽 스와이프 | 3장, 배경이 웜(sunset) 으로 바뀜, 버튼 "시작하기" |
| 4 | "시작하기" 탭 | 캐러셀 닫히고 홈(나의 서랍) |
| 5 | 앱 종료 후 재실행 | 캐러셀 안 뜸 |
| 6 | 프로필 → "앱 소개 다시 보기" | 캐러셀 1장부터. "건너뛰기" 로 닫힘 |
| 7 | 링크가 있는 기존 계정으로 로그인 | 캐러셀 안 뜸 |
| 8 | 링크 저장 후 프로필 | "모은 링크" 숫자 즉시 반영 |
| 9 | 링크 0개 계정, 앱 종료 상태에서 초대 링크(`moaring://invite/...`)로 처음 실행 | 캐러셀이 먼저 뜨고 시트는 안 보임(깜빡임 없음). "건너뛰기"/"시작하기"로 닫으면 그룹 초대 시트가 열림 |
| 10 | 그룹 참여·나가기·삭제 직후 프로필 | "모은 링크" 숫자가 바뀐 값으로 보임 |

Android 실기기(APK) 로 2장 문구가 Android 판인지, 뒤로가기로 닫히는지 1회 확인.
