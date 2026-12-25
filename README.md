# hiraganadara

왕초보 일본어 릴스 프로젝트. 유튜브 영상의 내용을 정리해 뜻과 쓰임은 같게, 예시는 새로 만들어 60초 이내 세로 릴스로 인스타그램에 올립니다.
[`english.no.thanks`](https://github.com/oss5dunk/english.no.thanks)와 같은 파이프라인입니다.

만드는 순서, 자동 게시, 주의 사항은 [OPERATIONS.md](OPERATIONS.md), 편성표는 [docs/episodes.md](docs/episodes.md).

```
python scripts/export_doodle.py plans/<이름>.beats.json --name <이름>   # 내 목소리 TTS + BGM
python scripts/render_reel.py <이름> --doodle                          # 영상 + 썸네일
python scripts/queue_reel.py <이름>                                    # 게시 대기열
```

이 저장소는 공개이고 Claude 훅이 `git add -A`로 자동 커밋·푸시합니다. 비밀 파일과 목소리 샘플은 `.env`, `keep/`, `inbox/`에만 둡니다.
