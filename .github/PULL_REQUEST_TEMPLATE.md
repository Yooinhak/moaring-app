BACKLOG: I-NNN

<!-- 위 줄: 이 PR 이 끝내는 BACKLOG 항목 ID 하나 (예: BACKLOG: I-007). 해당 없으면 "BACKLOG: -". 다음 improve-scan 이 이 줄로 done 을 반영한다. -->

## 무엇을 / 왜
<!-- 한두 줄 요약 -->

## 관련 문서
- spec:
- plan:

## 검증
- [ ] `bunx tsc --noEmit -p .`
- [ ] `bun run lint`
- [ ] 관련 `bun test` (해당 시)
- [ ] spec "검증" 섹션 시뮬레이터/실기기 체크 — 결과:
- [ ] DB 마이그레이션 있음 → 적용 순서 기재 / 없음

## 머지 후
- BACKLOG `done` 은 다음 주간 improve-scan 이 `BACKLOG:` 줄로 자동 반영한다 (develop 에 직접 커밋하지 않음).
