// 한글 초성 검색 (담당: Claude)
(function () {
  const CHO = ["ㄱ","ㄲ","ㄴ","ㄷ","ㄸ","ㄹ","ㅁ","ㅂ","ㅃ","ㅅ","ㅆ","ㅇ","ㅈ","ㅉ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
  const BASE = 0xac00, LAST = 0xd7a3;
  const SECTION = { "ㄲ": "ㄱ", "ㄸ": "ㄷ", "ㅃ": "ㅂ", "ㅆ": "ㅅ", "ㅉ": "ㅈ" };

  const isSyllable = (c) => { const n = c.charCodeAt(0); return n >= BASE && n <= LAST; };
  const isJamo = (c) => CHO.includes(c);
  const choOf = (c) => (isSyllable(c) ? CHO[Math.floor((c.charCodeAt(0) - BASE) / 588)] : c);
  const hasFinal = (c) => (c.charCodeAt(0) - BASE) % 28 !== 0;
  const sameChoJung = (a, b) =>
    Math.floor((a.charCodeAt(0) - BASE) / 28) === Math.floor((b.charCodeAt(0) - BASE) / 28);

  // 글자 하나 비교. last=true면 입력 중인 마지막 글자로 보고 받침 없는 글자는 받침 있는 글자와도 맞춘다 ("이" → "일").
  function charMatch(q, n, last) {
    if (!n) return false;
    if (isJamo(q)) return choOf(n) === q;
    if (q === n) return true;
    if (last && isSyllable(q) && isSyllable(n) && !hasFinal(q)) return sameChoJung(q, n);
    return q.toLowerCase() === n.toLowerCase();
  }

  // text 안에서 query가 시작하는 위치를 돌려준다. 없으면 -1.
  function matchIndex(text, query) {
    const t = text.replace(/\s+/g, "");
    const q = query.replace(/\s+/g, "");
    if (!q) return 0;
    for (let i = 0; i + q.length <= t.length; i++) {
      let ok = true;
      for (let j = 0; j < q.length; j++) {
        if (!charMatch(q[j], t[i + j], j === q.length - 1)) { ok = false; break; }
      }
      if (ok) return i;
    }
    return -1;
  }

  // 목록 구역(ㄱ, ㄴ, …)에 쓸 초성. 된소리는 예사소리 구역에 넣는다.
  function sectionOf(text) {
    const c = choOf(text.trim()[0] || "");
    return SECTION[c] || c;
  }

  window.Hangul = { matchIndex, sectionOf, choOf, INDEX: ["ㄱ","ㄴ","ㄷ","ㄹ","ㅁ","ㅂ","ㅅ","ㅇ","ㅈ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"] };
})();
