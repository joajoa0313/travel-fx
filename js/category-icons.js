// 항목 선택, 날짜별 합계, 개별 내역에서 같은 그림을 크기만 달리해 사용한다.
(() => {
  const icons = {
    food: '<path d="M4 3v5a3 3 0 0 0 6 0V3M7 3v18M19 3c-3 2-4 5-4 10h4m0-10v18"/>',
    stay: '<path d="M2 20V5m0 11h20v4m0-4v-5a3 3 0 0 0-3-3h-8v8M2 13h9"/><circle cx="6.5" cy="10" r="2"/>',
    snack: '<path d="M6 12a6 6 0 1 1 12 0M5 12h14v3H5zM8 15l4 7 4-7M10 6l1 1m3 2 1-1"/>',
    drink: '<path d="M4 7h16M6 7l2 14h8l2-14m-6 0 2-5h4M7 12c4-3 6 3 10 0"/>',
    tour: '<path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
    transport: '<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 7h16M4 13h16M8 16h.5m7 0h.5M7 19l-1 2m11-2 1 2"/>',
    souvenir: '<path d="M6 17a9 9 0 1 1 12 0ZM6 17l-2 4h16l-2-4M5 15l5-7 4 6 2-3 3 4"/>',
    gift: '<path d="M3 8h18v5H3zM5 13v8h14v-8M12 8v13m0-13C1 8 6-4 12 8c6-12 11 0 0 0Z"/>',
    etc: '<circle cx="12" cy="12" r="9"/><path d="M8 12h.2m3.7 0h.2m3.7 0h.2" stroke-width="2.6"/>',
  };

  window.renderCategoryIcon = function (key) {
    const name = Object.prototype.hasOwnProperty.call(icons, key) ? key : "etc";
    return `<svg class="cat-icon cat-${name}" width="24" height="24" viewBox="0 0 24 24"
      aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"
      stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  };
})();
