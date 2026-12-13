# 여행 환율

해외여행 중 바로 쓰는 환율 계산기. 휴대폰 홈 화면에 설치해서 앱처럼 씁니다.

- 나라를 스크롤로 찾거나, 초성(`ㅇㅂ` → 일본)·이름·통화코드(`USD`)·도시(`다낭`)로 검색
- 오른쪽 초성 색인(ㄱ~ㅎ)을 누르거나 훑어서 바로 이동
- 즐겨찾기·최근 나라
- 계산기 키패드 (`1200 × 3` 처럼 계산하면서 환산)
- 외화 → 원 / 원 → 외화 방향 전환, 빠른 환산표
- 마지막으로 받은 환율을 저장해서 오프라인에서도 동작

환율: [ExchangeRate-API](https://www.exchangerate-api.com) 무료 공개 API (하루 1회 갱신, KRW 기준)

## 홈 화면에 설치

GitHub Pages로 배포한 주소를 휴대폰에서 엽니다.

- **iPhone (Safari)**: 공유 버튼 → "홈 화면에 추가"
- **Android (Chrome)**: 메뉴(⋮) → "앱 설치" 또는 "홈 화면에 추가"

## 배포 (GitHub Pages)

저장소 Settings → Pages → Source: `Deploy from a branch`, Branch: `main` / `(root)` → Save.
몇 분 뒤 https://joajoa0313.github.io/travel-fx/ 에서 열립니다.

## 협업

Claude(기능)와 GPT(디자인)가 함께 작업합니다. 규칙은 [AGENTS.md](AGENTS.md).
