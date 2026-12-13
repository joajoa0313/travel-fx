// 홈 화면에 설치 (담당: Claude)
// - Chrome·Edge·삼성 인터넷(안드로이드/PC): 브라우저 설치 창을 바로 띄운다.
// - 아이폰·아이패드, 설치 창을 못 띄우는 브라우저: 직접 추가하는 방법을 보여준다.
// - 카카오톡 등 앱 안 브라우저: 설치가 안 되므로 Safari/Chrome으로 열라고 안내한다.
// - 이미 설치한 앱으로 열었으면 버튼을 숨긴다.
(function () {
  const $ = (id) => document.getElementById(id);
  const btn = $("install-btn");
  const sheet = $("install-sheet");
  if (!btn || !sheet) return;

  const ua = navigator.userAgent;
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|DaumApps|; wv\)/i.test(ua);
  let deferred = null; // 브라우저가 준 설치 창

  if (standalone) return; // 이미 앱으로 실행 중

  btn.hidden = false;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    btn.hidden = true;
    closeSheet();
  });

  function guide() {
    if (inApp) {
      return {
        title: "브라우저에서 열어 주세요",
        steps: [
          "지금은 카카오톡 같은 앱 안의 화면이라 설치할 수 없어요.",
          "오른쪽 위(또는 아래) 메뉴에서 <b>다른 브라우저로 열기</b>를 눌러 주세요.",
          isIOS ? "Safari에서 열린 뒤 다시 <b>앱 설치</b>를 누르면 돼요." : "Chrome에서 열린 뒤 다시 <b>앱 설치</b>를 누르면 돼요.",
        ],
      };
    }
    if (isIOS) {
      return {
        title: "아이폰 홈 화면에 추가하기",
        steps: [
          "화면 아래(또는 위)의 <b>공유 버튼</b> <span class=\"install-icon\" aria-hidden=\"true\">⬆︎</span>을 눌러요.",
          "목록을 내려서 <b>홈 화면에 추가</b>를 눌러요.",
          "오른쪽 위 <b>추가</b>를 누르면 끝! 홈 화면 아이콘으로 바로 열려요.",
        ],
      };
    }
    return {
      title: "홈 화면에 추가하기",
      steps: [
        "브라우저 오른쪽 위 <b>메뉴(⋮)</b>를 눌러요.",
        "<b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 눌러요.",
        "<b>설치</b>를 누르면 홈 화면 아이콘으로 바로 열려요.",
      ],
    };
  }

  function openSheet() {
    const g = guide();
    $("install-title").textContent = g.title;
    $("install-steps").innerHTML = g.steps.map((s) => `<li>${s}</li>`).join("");
    sheet.hidden = false;
    document.body.classList.add("sheet-open");
  }
  function closeSheet() {
    sheet.hidden = true;
    document.body.classList.remove("sheet-open");
  }

  btn.addEventListener("click", async () => {
    if (deferred) {
      deferred.prompt();
      const { outcome } = await deferred.userChoice;
      deferred = null;
      if (outcome === "accepted") btn.hidden = true;
      return;
    }
    openSheet();
  });
  $("install-close").addEventListener("click", closeSheet);
  sheet.addEventListener("click", (e) => { if (e.target === sheet) closeSheet(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) closeSheet(); });
})();
