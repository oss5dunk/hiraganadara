# hiraganadara 운영 메모

## 자동 게시
- `.github/workflows/publish-reel.yml`이 15분마다 확인하고, 마지막 게시 후 24시간이 지나면 1편 게시합니다.
- 대기열 = 초안 릴리스 `reel-<이름>`. 추가: `python scripts/queue_reel.py <이름>`, 상태: `python scripts/check_status.py`
- 인스타 계정 `hiraganadara`. 토큰은 만료 없는 시스템 사용자 토큰. 바꾸면 `python scripts/refresh_token.py --push-secret`
- 음성 검사(장면별 받아쓰기)를 통과하면 사용자 확인 없이 대기열에 넣습니다 (2026-12-25 지시).

## 대본 규칙
- 원본의 암기 문구·예문은 그대로 쓰지 않고 새로 만듭니다. 일본어 사실은 확인합니다.
- 장면당 한 문장. 화면은 일본어 크게, 아래에 한글 발음.
- `say`에 일본어를 한글로 적지 않습니다. 가나만 있는 장면은 Japanese 음성, 섞이면 Auto입니다.
- 낱글자 は, へ는 조사(와, 에)로 읽힐 수 있어 `say`에는 가타카나(ハ, ヘ)를 씁니다.
- 캡션에 AI 음성 표기를 넣지 않습니다 (내 목소리).

## TTS
- 이 PC는 `TTS_DTYPE=bfloat16`으로 돌립니다. 다른 `tts.py`가 돌고 있으면 끝난 뒤에 실행합니다 (여유 RAM 약 7GB 필요).

## 노션
허브: https://app.notion.com/p/436550b01cec8039b24def8f3e36b5f3 (양식 기준: 돈병상련 페이지 https://app.notion.com/p/3fd550b01cec80feb51dc8fa38f92d35)

영상을 만들거나 게시할 때마다 노션도 같이 갱신합니다.
- 허브: 안내 callout, 색상 대분류 토글 2단, 번호 붙은 하위 페이지 mention. 같은 내용은 한 페이지에만 두고 나머지는 링크.
- 노트 페이지: "NNN. 제목" + 아이콘, 핵심 한 줄 callout, 표나 그림, 회색 각주. 새 내용은 주제 페이지에 합치거나 새 번호(009부터)를 만들고 허브에 연결.
- 001 지도·이해 체크, 005 영상 목록·편성표·대본, 007 영상 DB(상태·업로드날짜·링크)를 함께 갱신.
