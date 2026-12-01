# 소흡 디펜스 공개판 준비본

기존 비공개 게임과 데이터가 분리된 공개판입니다. 게임 에셋은 `game/`에 있고 사진 원본·플레이 기록·개인 메모·서비스 토큰은 포함하지 않습니다. Google 로그인 뒤 닉네임이 없으면 먼저 등록해야 입장할 수 있습니다. Google 이메일/실명은 랭킹에 표시하지 않습니다. 랭킹을 따로 등록한 플레이어의 닉네임과 클리어·별이 로그인 사용자에게 표시됩니다. 오답·별 등 전투 저장은 브라우저별, Google 계정별로 분리됩니다.

## 게시에 필요한 설정
1. GitHub 저장소를 정하고 권한을 연결합니다. 이 저장소의 Pages 소스는 GitHub Actions입니다.
2. 별도 게임용 Google Cloud 프로젝트에서 Web application OAuth Client ID를 만들고, [Google 로그인 설정](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid)에 따라 Pages 호스트의 오리진(예: `https://OWNER.github.io`, 저장소 경로 제외)을 등록합니다. 일반 Google 계정을 허용하려면 Audience에서 External/공개 상태인지 확인합니다. Client secret은 이 코드에서 요구하지 않습니다.
3. 공개판 백엔드 Worker와 별도 D1 데이터베이스를 만듭니다. `backend/wrangler.example.toml` 복사본에 실제 (PUBLIC_ORIGIN, GOOGLE_CLIENT_ID, DB ID)을 입력하고, D1 마이그레이션을 먼저 적용합니다. API의 CORS 허용 범위는 게임 오리진 하나입니다. 기존 Daily Anatomy 프로젝트나 비공개 Sites의 랭킹 DB를 쓰지 않습니다.
4. GitHub 저장소 변수를 설정합니다: `GOOGLE_CLIENT_ID`, `PUBLIC_API_ORIGIN`(스킴과 호스트만). Pages Actions를 실행하면 `pages/` 정적 결과가 게시됩니다. 누락 상태를 공개하지 않도록 배포 빌드는 설정이 없으면 실패합니다.
5. 기본 공개판에서 Daily Anatomy 메뉴는 꺼져 있습니다. 별도 운영자의 Firebase 승인 도메인 추가가 검증된 뒤에만 `ENABLE_DAILY_ANATOMY=1`을 지정하면 메뉴를 켤 수 있습니다.

## 확인
`node tools/verify.mjs`로 토큰 검증, 허용 오리진, 첫 닉네임, 랭킹 규칙을 테스트합니다. 실제 배포 뒤 새 Google 계정으로 처음 입장해 닉네임, 재접속, 등록·철회, 다른 Google 계정의 진행 분리를 확인합니다.

## 캠페인 업데이트
레벨 3의 모든 타워에서 55G로 두 전직 중 하나를 선택합니다. 전투 내 첫 정답은 +25G, 오답은 보유 금액에서 최대 −10G입니다. 32종의 새 몬스터와 전직 효과를 도감과 전투에 반영했습니다. 팬 제작 학습 게임이며 학교나 병원의 공식 서비스가 아닙니다. 직원·교수 역할로 나오는 캐릭터는 특정 실존 인물이 아닙니다.
