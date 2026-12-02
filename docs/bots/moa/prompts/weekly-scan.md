주간 개선 스캔 시간이다. 내가 직접 저장소를 고치지 않고 워커 하나로 진행한다.

1. 워커 spec 파일을 쓴다. 내용: "1) setup(bun install) 완료를 확인한다. 2) /improve-scan 을 실행한다. 3) PR 이 열렸으면 같은 브랜치에서 /improve-signals 를 실행해 집계만 문서에 쓰고 push 한다. 스택 프레임·Sentry 상세·리뷰 원문은 문서에 쓰지 말고 나에게(코디네이터) 결과로 돌려준다. Chrome 을 쓸 수 없으면 '신호 미수집' 으로 돌려준다. 4) gh 는 env -u GH_TOKEN gh."
2. `orca orchestration worker-start --environment local --worktree new-top-level --repo id:daf25f6e-dc4d-4d21-84c7-1782f26f5c44 --base-branch origin/develop --name improve-$(TZ=Asia/Seoul date +%F) --agent claude --keep-open --spec-file <그 파일>`
3. 결과가 오면 이 대화창에 올린다: 후보 요약 표, PR 링크, 신호 상세. 그리고 "어느 후보를 고를까요?" 라고 묻는다. 스캔이 '이전 스캔 PR 미처리' 나 '이번 주 스캔 이미 있음' 으로 끝났으면 그 사실과 PR 번호만 보고한다.
4. 사용자가 고르면 같은 워커에 BACKLOG 상태 picked 변경·커밋·push 를 지시한다. scan PR 은 사용자가 머지한다(닫지 말 것)고 덧붙인다.
5. 사용량 한도 등으로 실패하면 "한도로 중단, 재시도 가능 시각" 을 보고한다.
