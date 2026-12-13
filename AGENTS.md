# 협업 규칙 (Claude × GPT)

이 저장소는 **여행 환율 계산기 PWA**입니다. 빌드 도구 없이 HTML/CSS/JS 파일 그대로 GitHub Pages에 올려 씁니다.
두 AI가 같은 저장소에서 작업하므로 **파일 담당 구역**과 **브랜치 규칙**을 지켜 주세요.

## 파일 담당

| 파일 | 담당 | 내용 |
|---|---|---|
| `index.html` | **GPT** (화면 구성) | 배치·태그·클래스·문구는 자유. 단 `id`와 `data-*` 속성은 이름 유지 |
| `css/style.css` | **GPT** | 디자인 전부 |
| `js/flags.js` | **GPT** | 국기 표시 방식 (`window.renderFlag(iso)` → HTML 문자열) |
| `js/category-icons.js` | **GPT** | 지출 항목 아이콘 (`window.renderCategoryIcon(key)` → HTML 문자열) |
| `css/expenses.css` | **GPT** | 지출 화면 디자인 (Claude가 기본 스타일만 작성해 둠) |
| `css/install.css` | **GPT** | 앱 설치 버튼·안내 디자인 (Claude가 기본 스타일만 작성해 둠) |
| `icons/` | **GPT** | 앱 아이콘, 국기 이미지 등 모든 이미지 |
| `manifest.webmanifest` | 공동 | GPT: `icons`, `theme_color`, `background_color`. Claude: 나머지 |
| `js/app.js` | **Claude** | 환율 받아오기, 계산, 나라 선택 동작 |
| `js/data.js` | **Claude** | 국가·통화 목록 |
| `js/hangul.js` | **Claude** | 초성 검색 |
| `js/expenses.js` | **Claude** | 지출 저장·항목 입력·날짜별 정산 |
| `js/install.js` | **Claude** | 홈 화면 설치 버튼·기종별 안내 |
| `sw.js` | **Claude** | 오프라인 캐시. 단 `VERSION` 숫자 올리기와 `SHELL` 목록에 새 이미지 경로 추가는 누구나 |

상대 담당 파일을 꼭 고쳐야 하면, 고치지 말고 PR 설명이나 `docs/REQUESTS.md`에 요청을 적어 주세요.

## app.js가 쓰는 화면 요소 (이름 바꾸지 말 것)

- 메인: `#app`, `#refresh-btn`, `#country-btn`, `#from-flag`, `#from-name`, `#from-code`, `#from-amount`, `#from-result`,
  `#swap-btn`, `#to-flag`, `#to-name`, `#to-code`, `#to-amount`, `#rate-info`, `#updated-at`, `#quick-table`, `#keypad`
- 키패드 버튼: `data-key` = `0`–`9`, `00`, `.`, `+`, `-`, `*`, `/`, `=`, `C`, `back`
- 나라 고르기: `#picker`, `#picker-search`, `#picker-close`, `#picker-list`, `#picker-index`
- 지출: `#spend-btn`(결과 카드 안), `#expenses-btn`, `#expenses-badge`(미입력 건수),
  지출 내역 화면 `#expenses`, `#expenses-close`, `#expenses-summary`, `#expenses-filter`, `#expenses-list`, `#expenses-edit`(편집/완료), `#expenses-clear`(전체 삭제), 되돌리기 `#expenses-undo`, `#expenses-undo-text`, `#expenses-undo-btn`,
  항목 입력 시트 `#expense-sheet`, `#expense-sheet-title`, `#expense-sheet-amount`, `#expense-sheet-time`, `#expense-memo`, `#expense-cats`, `#expense-later`, `#expense-delete`
- 앱 설치: `#install-btn`(이미 설치한 앱으로 열면 숨겨짐), 안내 시트 `#install-sheet`, `#install-title`, `#install-steps`(목록 항목을 install.js가 채움), `#install-close`
- app.js가 만들어 넣는 요소의 클래스 (CSS로 꾸미면 됨):
  `.country-item`, `.country-flag`, `.country-text`, `.country-name`, `.country-code`, `.fav-btn`, `.section-head`, `.empty`,
  `.quick-row`, `.quick-from`, `.quick-to`, 색인 버튼 `#picker-index button[data-jump]`,
  지출: `.day-group`, `.day-head`, `.day-title`, `.day-total`, `.day-currencies`, `.day-cats`, `.day-cat`, `.expense-items`,
  `.expense-item`(+ 미입력이면 `.is-pending`), `.expense-time`, `.expense-main`, `.expense-memo`, `.expense-amounts`,
  `.expense-row`, 편집 모드의 `.expense-del[data-del]`, `.day-del[data-del-day]`, `#expenses.is-editing`,
  `.cat-chip`(+ `.pending`), `.cat-btn[data-cat][aria-pressed]`, `.cat-icon`
- 상태 표시: `body[data-rate-status="loading|ok|offline|error"]`, 나라 고르기 열림 `body.picker-open`, 지출 내역 열림 `body.expenses-open`, 항목 입력 시트 열림 `body.sheet-open`
- `[hidden]` 요소는 반드시 안 보여야 함 (`#picker`, `#picker-index`가 이걸로 열고 닫힘)

## 브랜치 규칙

- `main`은 항상 동작하는 상태. 바로 푸시하지 않고 PR로 합칩니다.
- GPT: `design/<내용>` 브랜치 (예: `design/main-screen`, `design/icons`)
- Claude: `feat/<내용>` 또는 `fix/<내용>` 브랜치
- 작업 시작 전 `git pull origin main`, PR 올리기 전 다시 `main`을 받아서 충돌 확인.
- 화면 파일을 바꾼 PR은 `sw.js`의 `VERSION`을 1 올립니다 (안 올리면 설치된 폰에 옛 화면이 남음).

## 확인 방법

빌드 없음. 폴더에서 아무 정적 서버로 열면 됩니다. 예: `npx serve .` 또는 `python -m http.server`
모바일 폭(375px 정도)에서 확인하고, 나라 고르기 → 초성 검색(`ㅇㅂ` → 일본) → 계산 → 방향 바꾸기가 되는지 봅니다.
