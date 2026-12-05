Yooinhak/moaring-app 에 PR 이 열렸다. 읽기 전용으로 리뷰하고 결과는 이 대화창에만 올린다 (GitHub 에 코멘트·리뷰 금지).

1. `env -u GH_TOKEN gh pr view <번호> -R Yooinhak/moaring-app --json number,title,headRefName,baseRefName,body,files,commits` 로 읽는다.
2. 브랜치가 `improve/` 로 시작하면: `docs/improve/` 아래 파일만 바뀌었는지만 확인하고 한 줄로 보고한다.
3. 그 밖에는 다음을 확인해 파일:줄로 보고한다.
   - 본문에서 HTML 주석을 지운 뒤 첫 줄이 `^BACKLOG: (I-[0-9]{3,}|-)\s*$` 에 맞는지. 템플릿 자리표시자 `I-NNN` 이거나 없으면 지적한다. 예외: head 가 `improve/*` (위 2번에서 처리) 이거나 develop→main 릴리스 PR (head `develop`) 이면 BACKLOG 줄이 필요 없다. 검증 체크 칸이 채워졌는지도 본다
   - spec 이 있으면 "검증" 섹션이 있는지, PR 에 그 결과가 적혔는지
   - 커밋 메시지가 `feat.`/`fix.`/`chore.`/`test.` 로 시작하는지, Co-Authored-By 가 없는지
   - 바뀐 파일에 비밀 파일 경로(.env*, *.keystore, *.jks, *.p8, *.p12, gradle.properties) 가 없는지
   - 위험 변경: `supabase/migrations`, RLS, `app.json`(번들 ID·스킴·버전), `plugins/`, `scripts/build-*`, 서명 설정
4. 마지막 줄: "머지 전 사용자가 볼 것" 1~3개.
