Yooinhak/moaring-app 에서 PR 이 머지됐다. 기록과 집계만 하고 결과는 이 대화창에 올린다. 저장소는 바꾸지 않는다.

1. `env -u GH_TOKEN gh pr view <번호> -R Yooinhak/moaring-app --json number,url,baseRefName,headRefName,body` 로 읽는다.
2. 본문에서 HTML 주석을 지운 뒤 `^BACKLOG: (I-[0-9]{3,})\s*$` 줄이 있으면 "I-NNN done 예정 (다음 주간 스캔이 반영)" 을 해당 Item 에 남긴다 (Item 이 없으면 대화창에만).
3. 이 PR 의 워커·워크트리가 내 것이면 `orca orchestration worker-release` 와 워크트리 정리를 사용자에게 제안한다 (삭제는 답을 받은 뒤).
4. 출시 준비 집계: 먼저 `git -C /Users/yuinhag/git-inhak/moaring-app fetch origin --tags` (실패하면 집계를 건너뛰고 "fetch 실패 — 집계 생략" 한 줄). 이어서 마지막 `v*` 태그를 `git -C /Users/yuinhag/git-inhak/moaring-app describe --tags --abbrev=0 --match 'v*' origin/develop` 로 찾고, `env -u GH_TOKEN gh pr list -R Yooinhak/moaring-app --base develop --state merged --search "merged:>=<그 태그 커밋 날짜>" --json number,body` 중 본문(HTML 주석 제거 후)에 `^BACKLOG: (I-[0-9]{3,})\s*$` 줄이 있는 PR 만 센다 (`BACKLOG: -` 는 제외). 태그 날짜 기준의 근사치다. 3건 이상이면 "릴리스할까요?" 를 덧붙인다.
5. base 가 main 이면 "main 머지 확인 — 태그·출시 상태는 /release-android 7단계 기준" 한 줄만 남긴다.
