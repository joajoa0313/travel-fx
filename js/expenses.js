// 지출 기록 (담당: Claude)
// 계산 후 [지출]을 누르면 금액·나라·시각을 바로 저장하고, 항목(맛집·숙소…)과 메모는 그 자리에서 또는 나중에 넣는다.
(function () {
  const KEY = "fx.expenses";
  const $ = (id) => document.getElementById(id);
  const CATS = window.FX_CATEGORIES;
  const catByKey = Object.fromEntries(CATS.map((c) => [c.key, c]));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let list = load();
  let editingId = null;
  let pendingOnly = false;
  let editing = false; // 지출 내역 [편집] 모드: 줄마다 삭제 버튼이 보인다
  let undo = null; // 방금 지운 것 { items, timer } — [되돌리기]용


  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(list)); renderBadge(); }

  const fmtKrw = (n) => window.FX.fmt(n, "KRW") + "원";
  const fmtForeign = (n, code, unit) => `${window.FX.fmt(n, code)} ${unit}`;
  const dayKey = (ts) => {
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const dayLabel = (ts) => new Date(ts).toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });
  const timeLabel = (ts) => new Date(ts).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
  const catHtml = (key) => {
    const c = catByKey[key];
    return c
      ? `<span class="cat-chip" data-cat="${c.key}">${window.renderCategoryIcon(c.key)}<span>${c.label}</span></span>`
      : `<span class="cat-chip pending">항목 미입력</span>`;
  };

  // ---------- 지출 저장 ----------
  function spend() {
    const s = window.FX.snapshot();
    if (!s) return;
    const item = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      ts: Date.now(),
      iso: s.iso, name: s.name, code: s.code, unit: s.unit,
      foreign: s.foreign, krw: Math.round(s.krw), krwPer: s.krwPer,
      category: null, memo: "",
    };
    list.unshift(item);
    save();
    window.FX.clear();
    openSheet(item.id, true);
  }

  // ---------- 항목 입력 시트 ----------
  function openSheet(id, justSaved) {
    const it = list.find((x) => x.id === id);
    if (!it) return;
    editingId = id;
    $("expense-sheet-title").textContent = justSaved ? "지출을 저장했어요" : "지출 수정";
    $("expense-sheet-amount").innerHTML =
      `${window.renderFlag(it.iso)}<strong>${esc(fmtForeign(it.foreign, it.code, it.unit))}</strong>` +
      `<span>${fmtKrw(it.krw)}</span>`;
    $("expense-sheet-time").textContent = `${dayLabel(it.ts)} ${timeLabel(it.ts)}`;
    $("expense-memo").value = it.memo || "";
    $("expense-cats").innerHTML = CATS.map((c) =>
      `<button type="button" class="cat-btn" data-cat="${c.key}" aria-pressed="${it.category === c.key}">
        ${window.renderCategoryIcon(c.key)}<span>${c.label}</span></button>`).join("");
    $("expense-later").textContent = it.category ? "닫기" : "나중에 입력";
    $("expense-delete").hidden = justSaved;
    $("expense-sheet").hidden = false;
    document.body.classList.add("sheet-open");
  }
  function closeSheet() {
    $("expense-sheet").hidden = true;
    document.body.classList.remove("sheet-open");
    editingId = null;
    renderList();
  }
  function update(patch) {
    const it = list.find((x) => x.id === editingId);
    if (!it) return;
    Object.assign(it, patch);
    save();
  }
  function saveMemo() { update({ memo: $("expense-memo").value.trim() }); }

  // ---------- 지출 내역 화면 ----------
  function sumBy(items, keyFn, valFn) {
    const m = new Map();
    items.forEach((x) => { const k = keyFn(x); m.set(k, (m.get(k) || 0) + valFn(x)); });
    return m;
  }
  function renderList() {
    if ($("expenses").hidden) return;
    const pending = list.filter((x) => !x.category).length;
    const total = list.reduce((a, x) => a + x.krw, 0);
    $("expenses-summary").innerHTML = list.length
      ? `<span>전체 <strong>${fmtKrw(total)}</strong></span><span>${list.length}건${pending ? ` · 미입력 ${pending}건` : ""}</span>`
      : "";
    const filterBtn = $("expenses-filter");
    filterBtn.hidden = !pending && !pendingOnly;
    filterBtn.setAttribute("aria-pressed", pendingOnly);
    filterBtn.textContent = pendingOnly ? "전체 보기" : `미입력만 보기 (${pending})`;

    const editBtn = $("expenses-edit");
    if (!list.length) editing = false;
    editBtn.hidden = !list.length;
    editBtn.textContent = editing ? "완료" : "편집";
    editBtn.setAttribute("aria-pressed", editing);
    $("expenses").classList.toggle("is-editing", editing);
    $("expenses-clear").hidden = !editing;

    const items = pendingOnly ? list.filter((x) => !x.category) : list;
    if (!items.length) {
      $("expenses-list").innerHTML = `<li class="empty">${pendingOnly
        ? "항목을 안 넣은 지출이 없어요"
        : "아직 지출이 없어요.<br>계산한 뒤 [지출]을 누르면 여기에 쌓여요."}</li>`;
      return;
    }
    const days = new Map();
    items.forEach((x) => { const k = dayKey(x.ts); (days.get(k) || days.set(k, []).get(k)).push(x); });
    let html = "";
    for (const [, dayItems] of days) {
      const dayTotal = dayItems.reduce((a, x) => a + x.krw, 0);
      const byCur = sumBy(dayItems, (x) => x.code, (x) => x.foreign);
      const unitOf = Object.fromEntries(dayItems.map((x) => [x.code, x.unit]));
      const byCat = [...sumBy(dayItems, (x) => x.category || "", (x) => x.krw)].sort((a, b) => b[1] - a[1]);
      html += `<li class="day-group"><div class="day-head">
          <div class="day-title"><strong>${dayLabel(dayItems[0].ts)}</strong><span class="day-total">${fmtKrw(dayTotal)}</span></div>
          ${editing ? `<button type="button" class="day-del" data-del-day="${dayKey(dayItems[0].ts)}">이 날 ${dayItems.length}건 모두 삭제</button>` : ""}
          <div class="day-currencies">${[...byCur].map(([c, v]) => esc(fmtForeign(v, c, unitOf[c]))).join(" · ")}</div>
          <div class="day-cats">${byCat.map(([k, v]) =>
            `<span class="day-cat">${k ? window.renderCategoryIcon(k) + catByKey[k].label : "미입력"} ${fmtKrw(v)}</span>`).join("")}</div>
        </div><ul class="expense-items">` +
        dayItems.map((x) => `<li class="expense-row"><button type="button" class="expense-item${x.category ? "" : " is-pending"}" data-id="${x.id}">
            <span class="expense-time">${timeLabel(x.ts)}</span>
            <span class="expense-main">${catHtml(x.category)}${x.memo ? `<span class="expense-memo">${esc(x.memo)}</span>` : ""}</span>
            <span class="expense-amounts"><strong>${esc(fmtForeign(x.foreign, x.code, x.unit))}</strong><span>${fmtKrw(x.krw)}</span></span>
          </button>${editing ? `<button type="button" class="expense-del" data-del="${x.id}"
            aria-label="${esc(timeLabel(x.ts) + " " + fmtForeign(x.foreign, x.code, x.unit))} 삭제">삭제</button>` : ""}</li>`).join("") +
        `</ul></li>`;
    }
    $("expenses-list").innerHTML = html;
  }
  // ---------- 삭제 ----------
  function remove(ids, message) {
    const gone = list.filter((x) => ids.includes(x.id));
    if (!gone.length) return;
    list = list.filter((x) => !ids.includes(x.id));
    save();
    renderList();
    showUndo(gone, message);
  }
  function showUndo(items, message) {
    if (undo) clearTimeout(undo.timer);
    const bar = $("expenses-undo");
    $("expenses-undo-text").textContent = message;
    bar.hidden = false;
    undo = { items, timer: setTimeout(hideUndo, 6000) };
  }
  function hideUndo() {
    if (undo) clearTimeout(undo.timer);
    undo = null;
    $("expenses-undo").hidden = true;
  }
  function restore() {
    if (!undo) return;
    list = [...list, ...undo.items].sort((a, b) => b.ts - a.ts);
    save();
    hideUndo();
    renderList();
  }

  function renderBadge() {
    const n = list.filter((x) => !x.category).length;
    const b = $("expenses-badge");
    b.textContent = n;
    b.hidden = !n;
    $("expenses-btn").setAttribute("aria-label", n ? `지출 내역 (항목 미입력 ${n}건)` : "지출 내역");
  }
  function openExpenses() {
    $("expenses").hidden = false;
    document.body.classList.add("expenses-open");
    renderList();
    $("expenses-list").scrollTop = 0;
  }
  function closeExpenses() {
    $("expenses").hidden = true;
    document.body.classList.remove("expenses-open");
    pendingOnly = false;
    editing = false;
    hideUndo();
  }

  // ---------- 이벤트 ----------
  $("spend-btn").addEventListener("click", spend);
  $("expenses-btn").addEventListener("click", openExpenses);
  $("expenses-close").addEventListener("click", closeExpenses);
  $("expenses-filter").addEventListener("click", () => { pendingOnly = !pendingOnly; renderList(); });
  $("expenses-list").addEventListener("click", (e) => {
    const del = e.target.closest("[data-del]");
    if (del) { remove([del.dataset.del], "지출 1건을 지웠어요"); return; }
    const day = e.target.closest("[data-del-day]");
    if (day) {
      const ids = list.filter((x) => dayKey(x.ts) === day.dataset.delDay).map((x) => x.id);
      if (confirm(`이 날 지출 ${ids.length}건을 모두 지울까요?`)) remove(ids, `지출 ${ids.length}건을 지웠어요`);
      return;
    }
    const b = e.target.closest("[data-id]");
    if (b) openSheet(b.dataset.id, false);
  });
  $("expenses-edit").addEventListener("click", () => { editing = !editing; renderList(); });
  $("expenses-clear").addEventListener("click", () => {
    if (!confirm(`지출 내역 ${list.length}건을 모두 지울까요?`)) return;
    remove(list.map((x) => x.id), `지출 ${list.length}건을 모두 지웠어요`);
  });
  $("expenses-undo-btn").addEventListener("click", restore);
  // 항목 하나 누르면 바로 저장하고 닫힘 (바쁠 때 한 번에 끝나도록). 메모를 먼저 썼으면 같이 저장.
  $("expense-cats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    saveMemo();
    update({ category: b.dataset.cat });
    closeSheet();
  });
  $("expense-memo").addEventListener("keydown", (e) => { if (e.key === "Enter") { saveMemo(); closeSheet(); } });
  $("expense-later").addEventListener("click", () => { saveMemo(); closeSheet(); });
  $("expense-sheet").addEventListener("click", (e) => { if (e.target === $("expense-sheet")) { saveMemo(); closeSheet(); } });
  $("expense-delete").addEventListener("click", () => {
    const id = editingId;
    closeSheet();
    remove([id], "지출 1건을 지웠어요");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!$("expense-sheet").hidden) { saveMemo(); closeSheet(); }
    else if (!$("expenses").hidden) closeExpenses();
  });

  renderBadge();
})();
