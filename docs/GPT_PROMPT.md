# GPT에게 줄 프롬프트

ChatGPT(Codex 또는 GitHub 연결된 ChatGPT)에 저장소를 연결한 뒤 아래를 그대로 붙여 넣으세요.
저장소 주소는 이미 채워 두었습니다.

---

너는 이 저장소의 **디자인 담당**이야. 기능 코드는 Claude가 맡고 있고, 너는 이미지·이모지·화면 구성을 맡아.

저장소: https://github.com/joajoa0313/travel-fx (배포 주소: https://joajoa0313.github.io/travel-fx/)

## 먼저 할 일
1. 저장소 루트의 `AGENTS.md`를 끝까지 읽어. 파일 담당 구역, 바꾸면 안 되는 `id`/`data-*` 이름, 브랜치 규칙이 있어.
2. `index.html`, `css/style.css`, `js/flags.js`를 읽고 지금 화면이 어떻게 생겼는지 파악해.
3. `js/app.js`는 읽기만 해. 어떤 요소를 어떤 클래스로 만들어 넣는지 확인하는 용도야. 고치지 마.

## 앱 설명
해외여행 중에 가게 가격표를 보고 바로 "이게 한국 돈으로 얼마지?"를 확인하는 환율 계산기 PWA야.
휴대폰 홈 화면에 설치해서 한 손으로 빠르게 쓰는 게 핵심이야.

- 메인 화면: 위쪽 카드(외화, 누르면 나라 고르기) → 방향 바꾸기 버튼 → 아래 카드(원화 결과) → 기준 환율·갱신 시각 → 빠른 환산표 → 계산기 키패드
- 나라 고르기 화면: 검색창(초성 검색 가능) + 즐겨찾기/최근/ㄱ~ㅎ 구역별 목록 + 오른쪽 초성 색인 바
- 빌드 도구 없음. HTML/CSS/JS 그대로 GitHub Pages에 올림.

## 네가 할 일
1. **화면 구성 다듬기** (`index.html`, `css/style.css`)
   - 모바일 우선(폭 360~430px), 한 손 엄지로 누르기 쉬운 키패드, 결과 금액이 가장 크게 보이게.
   - 아이폰 노치/홈바 영역(`env(safe-area-inset-*)`) 고려.
   - 다크 모드(`prefers-color-scheme: dark`) 지원.
   - 상태 표시 꾸미기: `body[data-rate-status="offline"|"error"|"loading"]`.
   - 배치·태그·클래스·문구는 자유롭게 바꿔도 되지만 `AGENTS.md`에 적힌 `id`와 `data-*` 속성 이름은 그대로 둬야 해.
2. **국기 표시** (`js/flags.js`)
   - `window.renderFlag(iso)`가 HTML 문자열을 돌려주는 형태만 유지하면, 이모지든 이미지든 자유.
   - 참고: Windows에서는 국기 이모지가 글자(JP 등)로 보이니, 이미지 국기(예: `icons/flags/jp.svg`)를 쓰면 더 좋아.
     이미지를 쓰면 `js/data.js`의 모든 ISO 코드(소문자 파일명)에 대해 파일이 있어야 해.
3. **앱 아이콘** (`icons/`)
   - 만들 파일: `icons/icon-192.png`, `icons/icon-512.png`, `icons/icon-maskable-512.png`(가장자리 여백 넉넉히), `icons/apple-touch-icon.png`(180×180, 투명 배경 없이)
   - `manifest.webmanifest`의 `icons`에 등록하고, `index.html`의 `apple-touch-icon` 주석을 풀어.
   - 필요하면 `theme_color`, `background_color`, `index.html`의 `<meta name="theme-color">`도 디자인에 맞게 바꿔.
4. **캐시 버전**
   - 새 이미지 파일을 추가했으면 `sw.js`의 `SHELL` 배열에 경로를 넣고, `VERSION` 숫자를 1 올려. `sw.js`에서 그 외 부분은 건드리지 마.

## 하면 안 되는 것
- `js/app.js`, `js/data.js`, `js/hangul.js` 수정 (기능이 바뀌어야 하면 `docs/REQUESTS.md`에 요청을 적어)
- 빌드 도구(React, Tailwind 빌드, npm 패키지 등) 도입. 외부 CDN 글꼴은 써도 되지만 오프라인에서도 화면이 깨지지 않아야 해.
- `main`에 직접 푸시

## 작업 방법
1. `main`을 최신으로 받고 `design/<작업내용>` 브랜치를 만들어 (예: `design/main-screen`).
2. 작은 단위로 커밋해. 커밋 메시지는 한국어로 무엇을 바꿨는지 한 줄.
3. 끝나면 `main`으로 PR을 열고, PR 설명에:
   - 바뀐 화면 설명(가능하면 스크린샷),
   - 바꾼 파일 목록,
   - Claude에게 요청할 기능이 있으면 그 내용
   을 적어.
4. 확인: 폴더에서 정적 서버(`npx serve .` 등)로 열어 모바일 폭에서
   나라 고르기 → `ㅇㅂ` 입력 시 일본이 나오는지 → 숫자 입력·계산 → 방향 바꾸기 → 즐겨찾기 별표가 모두 되는지 봐.
