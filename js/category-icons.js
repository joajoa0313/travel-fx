// 지출 항목 아이콘 (담당: GPT — 디자인 영역)
// expenses.js는 이 함수만 호출한다. key: food, stay, snack, drink, tour, transport, souvenir, gift, etc
// 반환값은 HTML 문자열. 지금은 임시 이모지. 이미지/SVG로 바꿔도 된다.
window.renderCategoryIcon = function (key) {
  const emoji = { food: "🍜", stay: "🏨", snack: "🍡", drink: "🥤", tour: "🎡", transport: "🚌", souvenir: "🎎", gift: "🎁", etc: "🧾" }[key] || "🧾";
  return `<span class="cat-icon" aria-hidden="true">${emoji}</span>`;
};
