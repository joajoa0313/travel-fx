// 앱 동작 (담당: Claude)
// 화면 요소는 index.html의 id / data-* 속성으로만 찾는다. 디자인을 바꿀 때 그 이름만 지키면 된다.
(function () {
  const RATE_URL = "https://open.er-api.com/v6/latest/KRW";
  const RATE_KEY = "fx.rates";
  const STATE_KEY = "fx.state";
  const STALE_MS = 6 * 60 * 60 * 1000; // 6시간 지나면 새로 받아온다
  const HOME = { code: "KRW", unit: "원", iso: "KR", name: "대한민국" };

  const $ = (id) => document.getElementById(id);
  const countries = window.FX_COUNTRIES.slice().sort((a, b) => a.name.localeCompare(b.name, "ko"));
  const byIso = Object.fromEntries(countries.map((c) => [c.iso, c]));

  // ---------- 상태 ----------
  const saved = JSON.parse(localStorage.getItem(STATE_KEY) || "{}");
  const state = {
    iso: byIso[saved.iso] ? saved.iso : "JP",
    reverse: !!saved.reverse, // false: 외화 → 원, true: 원 → 외화
    favorites: (saved.favorites || []).filter((i) => byIso[i]),
    recents: (saved.recents || []).filter((i) => byIso[i]),
    expr: "",
  };
  let rates = JSON.parse(localStorage.getItem(RATE_KEY) || "null");

  const save = () =>
    localStorage.setItem(STATE_KEY, JSON.stringify({
      iso: state.iso, reverse: state.reverse, favorites: state.favorites, recents: state.recents,
    }));

  const country = () => byIso[state.iso];
  const fromCur = () => (state.reverse ? HOME : country());
  const toCur = () => (state.reverse ? country() : HOME);

  // ---------- 숫자 ----------
  const digitsCache = {};
  function fractionDigits(code) {
    if (!(code in digitsCache)) {
      try {
        digitsCache[code] = new Intl.NumberFormat("en", { style: "currency", currency: code })
          .resolvedOptions().maximumFractionDigits;
      } catch { digitsCache[code] = 2; }
    }
    return digitsCache[code];
  }
  function fmt(n, code) {
    if (n == null || !isFinite(n)) return "—";
    const d = fractionDigits(code);
    // 아주 작은 값(예: 1원 = 0.0007달러)은 유효숫자를 더 보여준다
    const max = Math.abs(n) > 0 && Math.abs(n) < 1 ? Math.max(d, 4) : d;
    return n.toLocaleString("ko-KR", { maximumFractionDigits: max });
  }

  // 1 외화 = ? 원
  function krwPer(code) {
    if (!rates || !rates.rates || !rates.rates[code]) return null;
    return 1 / rates.rates[code];
  }
  function convert(amount) {
    const k = krwPer(country().code);
    if (k == null) return null;
    return state.reverse ? amount / k : amount * k;
  }

  // ---------- 계산식 (+ − × ÷) ----------
  const OPS = "+-*/";
  function evaluate(expr) {
    const tokens = expr.match(/\d*\.?\d+|\d+\.|[+\-*/]/g) || [];
    while (tokens.length && OPS.includes(tokens[tokens.length - 1])) tokens.pop();
    if (!tokens.length) return 0;
    // 곱셈·나눗셈 먼저
    const stack = [parseFloat(tokens[0])];
    for (let i = 1; i < tokens.length; i += 2) {
      const op = tokens[i], n = parseFloat(tokens[i + 1]);
      if (op === "*") stack.push(stack.pop() * n);
      else if (op === "/") stack.push(n === 0 ? NaN : stack.pop() / n);
      else stack.push(op === "-" ? -n : n);
    }
    return stack.reduce((a, b) => a + b, 0);
  }
  function prettyExpr(expr) {
    if (!expr) return "0";
    return expr
      .replace(/\d+(\.\d*)?/g, (m) => {
        const [i, f] = m.split(".");
        return Number(i).toLocaleString("ko-KR") + (f !== undefined ? "." + f : "");
      })
      .replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/\+/g, " + ").replace(/-/g, " − ");
  }
  function press(key) {
    let e = state.expr;
    const last = e.slice(-1);
    const curNum = (e.match(/[\d.]*$/) || [""])[0];
    if (key === "C") e = "";
    else if (key === "back") e = e.slice(0, -1);
    else if (key === "=") { const v = evaluate(e); e = isFinite(v) ? String(+v.toFixed(8)) : ""; }
    else if (OPS.includes(key)) {
      if (!e) return;
      e = OPS.includes(last) ? e.slice(0, -1) + key : e + key;
    } else if (key === ".") {
      if (curNum.includes(".")) return;
      e += curNum ? "." : "0.";
    } else { // 숫자, 00
      if (curNum.replace(".", "").length >= 12) return;
      if (curNum === "0") e = e.slice(0, -1);
      if (key === "00" && !curNum) key = "0";
      e += key;
    }
    state.expr = e;
    renderAmounts();
  }

  // ---------- 환율 받아오기 ----------
  async function loadRates(force) {
    const fresh = rates && Date.now() - rates.fetchedAt < STALE_MS;
    if (fresh && !force) return renderAll();
    setStatus("loading");
    try {
      const res = await fetch(RATE_URL, { cache: "no-store" });
      const data = await res.json();
      if (data.result !== "success") throw new Error("bad response");
      rates = { rates: data.rates, updated: data.time_last_update_unix * 1000, fetchedAt: Date.now() };
      localStorage.setItem(RATE_KEY, JSON.stringify(rates));
      setStatus("ok");
    } catch {
      setStatus(rates ? "offline" : "error");
    }
    renderAll();
  }
  function setStatus(s) {
    document.body.dataset.rateStatus = s; // CSS에서 [data-rate-status="offline"] 등으로 꾸밀 수 있음
    const el = $("updated-at");
    if (!el) return;
    const when = rates ? new Date(rates.updated).toLocaleString("ko-KR", {
      month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit",
    }) : "";
    el.textContent = {
      loading: "환율 불러오는 중…",
      ok: `${when} 기준 환율`,
      offline: `오프라인 · ${when} 기준 환율`,
      error: "환율을 불러오지 못했어요. 인터넷 연결 후 새로고침해 주세요.",
    }[s];
  }

  // ---------- 화면 그리기 ----------
  function renderCountry() {
    const c = country();
    $("from-flag").innerHTML = window.renderFlag(fromCur().iso);
    $("to-flag").innerHTML = window.renderFlag(toCur().iso);
    $("from-name").textContent = fromCur().name;
    $("to-name").textContent = toCur().name;
    $("from-code").textContent = `${fromCur().code} · ${fromCur().unit}`;
    $("to-code").textContent = `${toCur().code} · ${toCur().unit}`;
    const k = krwPer(c.code);
    $("rate-info").textContent = k == null
      ? `${c.code} 환율 정보가 없어요`
      : `1 ${c.unit}(${c.code}) = ${k.toLocaleString("ko-KR", { maximumFractionDigits: k >= 100 ? 1 : k >= 1 ? 2 : 4 })}원`;
  }
  function renderAmounts() {
    const v = evaluate(state.expr);
    $("from-amount").textContent = prettyExpr(state.expr);
    const hasOp = /[+\-*/]\d/.test(state.expr);
    $("from-result").textContent = hasOp && isFinite(v) ? "= " + fmt(v, fromCur().code) : "";
    const out = convert(v);
    $("to-amount").textContent = fmt(out, toCur().code);
    const spend = $("spend-btn");
    if (spend) spend.disabled = !(v > 0 && out != null && isFinite(out));
  }
  function renderQuickTable() {
    const k = krwPer(country().code);
    const box = $("quick-table");
    if (k == null) { box.innerHTML = ""; return; }
    // 외화 1단위가 몇 원인지에 맞춰 보기 좋은 금액을 고른다
    const from = fromCur().code;
    const per = state.reverse ? 1 : k; // 1 from 단위 = per 원
    const unit = Math.pow(10, Math.max(0, Math.floor(Math.log10(1000 / per))));
    const rows = [1, 5, 10, 50, 100, 500].map((m) => m * unit);
    box.innerHTML = rows.map((a) =>
      `<button type="button" class="quick-row" data-amount="${a}">
        <span class="quick-from">${fmt(a, from)} ${fromCur().unit}</span>
        <span class="quick-to">${fmt(state.reverse ? a / k : a * k, toCur().code)} ${toCur().unit}</span>
      </button>`).join("");
  }
  function renderAll() {
    renderCountry();
    renderAmounts();
    renderQuickTable();
  }

  // ---------- 나라 고르기 ----------
  function countryItem(c) {
    const fav = state.favorites.includes(c.iso);
    return `<li class="country-item" data-iso="${c.iso}" role="option">
      <span class="country-flag">${window.renderFlag(c.iso)}</span>
      <span class="country-text"><span class="country-name">${c.name}</span>
        <span class="country-code">${c.code} · ${c.unit}</span></span>
      <button type="button" class="fav-btn" data-fav="${c.iso}" aria-pressed="${fav}"
        aria-label="${c.name} 즐겨찾기">${fav ? "★" : "☆"}</button>
    </li>`;
  }
  function searchScore(c, q) {
    const fields = [c.name, c.code, c.en, c.unit, c.keywords];
    for (let f = 0; f < fields.length; f++) {
      const i = window.Hangul.matchIndex(fields[f] || "", q);
      // 국가명 > 통화 > 영문 순, 앞부분 일치 먼저, 같으면 짧은 이름(ㅇㅂ → 알바니아보다 일본) 먼저
      if (i >= 0) return f * 1000 + i * 20 + Math.min(fields[f].length, 19);
    }
    return -1;
  }
  function renderPicker() {
    const q = $("picker-search").value.trim();
    const list = $("picker-list");
    const index = $("picker-index");
    if (q) {
      const hits = countries
        .map((c) => [c, searchScore(c, q)])
        .filter(([, s]) => s >= 0)
        .sort((a, b) => a[1] - b[1])
        .map(([c]) => c);
      list.innerHTML = hits.length
        ? hits.map(countryItem).join("")
        : `<li class="empty">"${q.replace(/[<>&"]/g, "")}"에 맞는 나라가 없어요</li>`;
      index.hidden = true;
      return;
    }
    let html = "";
    const section = (id, title, items) => {
      if (items.length) html += `<li class="section-head" id="sec-${id}">${title}</li>` + items.map(countryItem).join("");
    };
    section("fav", "즐겨찾기", state.favorites.map((i) => byIso[i]));
    section("recent", "최근", state.recents.filter((i) => !state.favorites.includes(i)).map((i) => byIso[i]));
    const groups = {};
    countries.forEach((c) => (groups[window.Hangul.sectionOf(c.name)] ||= []).push(c));
    window.Hangul.INDEX.forEach((ch) => section(ch, ch, groups[ch] || []));
    list.innerHTML = html;
    index.hidden = false;
    index.innerHTML = window.Hangul.INDEX
      .map((ch) => `<button type="button" data-jump="${ch}" ${groups[ch] ? "" : "disabled"}>${ch}</button>`).join("");
  }
  function openPicker() {
    $("picker").hidden = false;
    document.body.classList.add("picker-open");
    $("picker-search").value = "";
    renderPicker();
    $("picker-list").scrollTop = 0;
  }
  function closePicker() {
    $("picker").hidden = true;
    document.body.classList.remove("picker-open");
    $("picker-search").blur();
  }
  function choose(iso) {
    state.iso = iso;
    state.recents = [iso, ...state.recents.filter((i) => i !== iso)].slice(0, 5);
    save();
    closePicker();
    renderAll();
  }
  function jumpTo(ch) {
    const el = document.getElementById("sec-" + ch);
    if (el) $("picker-list").scrollTop = el.offsetTop - $("picker-list").offsetTop;
  }

  // ---------- 이벤트 ----------
  $("country-btn").addEventListener("click", openPicker);
  $("picker-close").addEventListener("click", closePicker);
  $("picker-search").addEventListener("input", () => { renderPicker(); $("picker-list").scrollTop = 0; });
  $("picker-search").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const first = $("picker-list").querySelector(".country-item"); if (first) choose(first.dataset.iso); }
    if (e.key === "Escape") closePicker();
  });
  $("picker-list").addEventListener("click", (e) => {
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      const iso = fav.dataset.fav;
      state.favorites = state.favorites.includes(iso)
        ? state.favorites.filter((i) => i !== iso) : [...state.favorites, iso];
      save();
      const top = $("picker-list").scrollTop;
      renderPicker();
      $("picker-list").scrollTop = top;
      return;
    }
    const item = e.target.closest(".country-item");
    if (item) choose(item.dataset.iso);
  });
  // 초성 색인: 누르거나 손가락으로 훑으면 해당 구역으로 이동
  const idx = $("picker-index");
  const jumpAtPoint = (e) => {
    const t = document.elementFromPoint(e.clientX, e.clientY);
    if (t && t.dataset && t.dataset.jump) jumpTo(t.dataset.jump);
  };
  idx.addEventListener("pointerdown", (e) => { try { idx.setPointerCapture(e.pointerId); } catch {} jumpAtPoint(e); e.preventDefault(); });
  idx.addEventListener("pointermove", (e) => { if (e.buttons) jumpAtPoint(e); });

  $("swap-btn").addEventListener("click", () => {
    // 지금 결과 금액을 새 입력값으로 넘겨서 바로 이어서 볼 수 있게
    const out = convert(evaluate(state.expr));
    state.reverse = !state.reverse;
    state.expr = out && isFinite(out) ? String(+out.toFixed(fractionDigits(fromCur().code))) : "";
    save();
    renderAll();
  });
  $("keypad").addEventListener("click", (e) => {
    const b = e.target.closest("[data-key]");
    if (b) press(b.dataset.key);
  });
  $("quick-table").addEventListener("click", (e) => {
    const r = e.target.closest("[data-amount]");
    if (r) { state.expr = r.dataset.amount; renderAmounts(); }
  });
  $("refresh-btn").addEventListener("click", () => loadRates(true));
  document.addEventListener("keydown", (e) => {
    if (!$("picker").hidden || document.body.matches(".expenses-open, .sheet-open") || e.target.tagName === "INPUT") return;
    const map = { Enter: "=", Backspace: "back", Escape: "C", Delete: "C" };
    const k = map[e.key] || e.key;
    if (/^[\d.+\-*/=]$/.test(k) || ["back", "C"].includes(k)) press(k);
  });
  window.addEventListener("online", () => loadRates(true));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) loadRates(false); });

  // 지출 기록(expenses.js)이 쓰는 창구: 지금 화면의 계산 결과를 외화·원화로 돌려준다
  window.FX = {
    snapshot() {
      const c = country();
      const k = krwPer(c.code);
      const v = evaluate(state.expr);
      if (k == null || !(v > 0) || !isFinite(v)) return null;
      const foreign = state.reverse ? v / k : v;
      const krw = state.reverse ? v : v * k;
      return { iso: c.iso, name: c.name, code: c.code, unit: c.unit, foreign, krw, krwPer: k };
    },
    clear() { state.expr = ""; renderAmounts(); },
    fmt,
  };

  renderAll();
  setStatus(rates ? "ok" : "loading");
  loadRates(false);

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
})();
