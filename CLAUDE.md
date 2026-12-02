# 모아링 (moaring-app) — Claude Code 작업 규칙

## 기본
- 응답은 한국어.
- 패키지 매니저 bun. Expo 관련 패키지는 반드시 `npx expo install` (bun add 금지 — SDK 비호환 버전이 조용히 들어감).
- 스택: Expo SDK 55, RN 0.83, Supabase(Auth·Postgres RLS·Edge Functions), React Query v5. 상세는 README.md, docs/superpowers/ (spec·plan·HANDOFF).
- `gh` 는 `env -u GH_TOKEN gh …` 로 호출 (Orca 세션 환경의 만료된 GH_TOKEN 이 키링 로그인을 가림).

## 커밋·브랜치
- 커밋 메시지: `feat. 한국어 설명` / `fix. …` / `chore. …` / `test. …`
- Co-Authored-By 트레일러 넣지 않음.
- 기준 브랜치 `develop`. 작업 `feature/<slug>`, 주간 스캔 `improve/YYYY-MM-DD`. PR 대상은 `develop`, 릴리스 때 `develop → main`.

## 비밀
- `.env*`, `*.keystore`, `*.jks`, `*.p8`, `*.p12`, `~/.gradle/gradle.properties` 의 `MOARING_UPLOAD_*` 는 읽지도 수정·커밋하지도 않는다 (훅이 편집을 막음).
- `.claude/settings.json` 에 토큰·키를 넣지 않는다.
- 한계: Bash 명령(cat, echo >, sed -i)은 훅·deny 로 완전히 막히지 않는다 — 비밀 파일 경로를 Bash 에 쓰지 않는다.

## 검증 명령
- 타입: `bunx tsc --noEmit -p .`
- 린트: `bun run lint` (경고 0 목표)
- Edge Function 테스트: `bun test ./supabase/functions/link-preview/__tests__/*.test.ts` (디렉터리 인자는 bun 1.3.5 에서 EMFILE)
- RN 자동 테스트는 아직 없다 → spec 의 "검증" 섹션에 적은 시뮬레이터 체크로 대신한다.

## 시뮬레이터 검증 (iOS, AXe)
- 시뮬레이터: iPhone 17 Pro (iOS 26.5). Xcode 27 에 Simulator.app 없음 → `xcrun simctl` + AXe.
- 탭: `axe touch -x <x> -y <y> --down --up --delay 0.15 --udid <UDID>` (`axe tap` 은 안 먹힘)
- 스와이프·시트 닫기: `axe drag ... --pre-delay 0.15`
- 텍스트 입력: `xcrun simctl pbcopy <UDID>` 후 붙여넣기 메뉴 (`axe type` 안 먹힘)
- 화면 구조: `axe describe-ui --udid <UDID>`

## 빌드
| 상황 | iOS 실기기 | Android APK | Play 업로드용 AAB |
|---|---|---|---|
| JS만 | `bun run ios:release` | `bun run android:apk` | `bun run android:aab` |
| app.json·아이콘 | `bun run ios:release:prebuild` | `bun run android:apk:prebuild` | `bash scripts/build-android-aab.sh prebuild` |
| 번들ID·스킴 | `bun run ios:release:clean` | `bun run android:apk:clean` | `bun run android:aab:clean` |
- iOS 공유 확장은 Apple 유료 멤버십 전까지 시뮬레이터 전용.

## 릴리스 정책
- Play Console 업로드·게시는 사용자 확인 후에만.
- 프로덕션은 단계별 출시 20% 로 시작, 비정상 종료 없으면 확대.
- 절차: `/release-android` 스킬.

## 개선 사이클
1. 매주 월 09:00 KST Orca 봇 `moa` 가 워커로 `/improve-scan` 실행 → `docs/improve/YYYY-MM-DD-candidates.md` + `docs/improve/BACKLOG.md` 갱신(머지된 PR 의 `BACKLOG:` 줄로 done 동기화 포함) → `develop` 대상 PR.
2. 같은 워커가 이어서 `/improve-signals` → Play Console·Sentry 신호 집계를 같은 PR 에 추가 (상세는 봇 대화창). 수동 실행도 가능.
3. 사용자가 후보 1개 선택 → BACKLOG 상태 `picked`. ← 게이트 ① (picked 표시는 scan PR 브랜치에서 하고, 그 scan PR 을 develop 에 머지한다 (닫으면 picked·done 변경이 사라진다). 다음 스캔 전에 scan PR 을 머지해야 한다)
4. `superpowers:brainstorming` → spec (`docs/superpowers/specs/`, **"검증" 섹션 필수**: 화면·조작·기대 결과).
5. `superpowers:writing-plans` → plan (`docs/superpowers/plans/`).
6. `superpowers:executing-plans` 또는 `subagent-driven-development` → `feature/<slug>` 에서 구현.
7. 검증: tsc + lint + 관련 bun test + spec 검증 섹션 시뮬레이터 체크.
8. `superpowers:finishing-a-development-branch` → `develop` 대상 PR. ← 게이트 ②
9. 머지 후 BACKLOG `done` + PR 링크는 다음 improve-scan 이 PR 본문 `BACKLOG: I-NNN` 줄로 자동 반영 (develop 에 직접 커밋하지 않음).
10. done 항목이 쌓이면 `/release-android`.

BACKLOG 상태값: `open` / `picked` / `done` / `rejected` / `parked` (rejected·parked 는 한 줄 이유 필수).

## Orca 봇 `moa`
- Orca 상주 봇. 개선 사이클 운영·PR 검증·릴리스 보조·위임 구현. 설계: `docs/superpowers/specs/2026-11-28-orca-bot-teammate-design.md`.
- 규칙 원본 `docs/bots/moa/SOUL.md` (봇 홈 `~/.orca/bots/moa/SOUL.md` 에 복사해 사용 — 원본을 고치면 다시 복사).
- 자동화 명령·prompt 원본 `docs/bots/moa/automations.md`, `docs/bots/moa/prompts/`.
- 봇은 게이트 ①②, spec 승인, Play 업로드·출시·확대, GitHub 게시 전에 반드시 사용자에게 묻는다. PR 머지는 하지 않는다.
- 저장소 작업은 워커(`--base-branch origin/develop`)로만. 릴리스 빌드는 메인 체크아웃에서.
