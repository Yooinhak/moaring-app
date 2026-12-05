# 봇 `moa` 자동화

prompt 원본은 `prompts/`. 바꾼 뒤에는 `orca automations edit <id> --prompt "$(cat …)"` 로 다시 넣는다.
모든 명령은 이 문서가 있는 체크아웃(머지 전에는 `/Users/yuinhag/git-inhak/moaring-app-orca-bot`)에서 실행한다.

## 1단계 (spec §8)

```bash
P="$(git rev-parse --show-toplevel)/docs/bots/moa/prompts"
for f in "$P"/{pr-review,ci-failed,pr-merged,weekly-scan}.md; do test -s "$f" || { echo "missing $f"; exit 1; }; done
orca automations create --bot moa --name "PR 리뷰" \
  --on "github.pr_opened in=Yooinhak/moaring-app from=me" \
  --results-to chat --missed-run-grace-minutes 1440 \
  --prompt "$(cat "$P/pr-review.md")"

orca automations create --bot moa --name "CI 실패" \
  --on "github.ci_failed in=Yooinhak/moaring-app" \
  --results-to chat --missed-run-grace-minutes 1440 \
  --prompt "$(cat "$P/ci-failed.md")"

orca automations create --bot moa --name "머지" \
  --on "github.pr_merged in=Yooinhak/moaring-app" \
  --results-to chat --missed-run-grace-minutes 1440 \
  --prompt "$(cat "$P/pr-merged.md")"
```

## 2단계

아래 명령도 위 1단계 블록의 `P` 정의·가드를 먼저 실행한 셸에서 돌린다.

```bash
orca automations create --bot moa --name "주간 개선 스캔" \
  --trigger "0 9 * * 1" --timezone Asia/Seoul --missed-run-grace-minutes 1440 \
  --precheck 'n=$(env -u GH_TOKEN gh pr list -R Yooinhak/moaring-app --base develop --state open --json headRefName --jq "[.[]|select(.headRefName|startswith(\"improve/\"))]|length") || exit 0; [ "$n" = 0 ]' \
  --prompt "$(cat "$P/weekly-scan.md")"
```

## 4단계 (봇이 직접 만듦)
출시 감시: 사용자가 20% 출시를 확인하면 봇이 `--once --by <+48시간 ISO> --item <릴리스 Item>` 리마인더를 만든다.

## 확인
`orca automations list`, `orca automations show <id>` — 결과 위치 `chat`, grace `1440`.
