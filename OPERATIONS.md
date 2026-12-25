# hiraganadara 운영 메모

## 자동 게시
- `.github/workflows/publish-reel.yml`이 3시간마다 확인하고 (2207085 오류 때문에 임시로 15분에서 늦춤), 마지막 게시 후 24시간이 지나면 1편 게시합니다.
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
https://app.notion.com/p/_3-436550b01cec8039b24def8f3e36b5f3
