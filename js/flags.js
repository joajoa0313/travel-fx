window.renderFlag = function (iso) {
  if (!/^[a-z]{2}$/i.test(iso)) return "";
  return `<img class="flag-img" src="icons/flags/${iso.toLowerCase()}.svg" width="36" height="27" alt="">`;
};
