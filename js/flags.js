// 국기 표시 (담당: GPT — 디자인 영역)
// app.js는 이 함수만 호출한다. 반환값은 HTML 문자열.
// 지금은 ISO 코드로 국기 이모지를 만든다. 이미지로 바꾸려면 예:
//   return `<img class="flag-img" src="icons/flags/${iso.toLowerCase()}.svg" alt="">`;
window.renderFlag = function (iso) {
  const emoji = iso
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65));
  return `<span class="flag-emoji" aria-hidden="true">${emoji}</span>`;
};
