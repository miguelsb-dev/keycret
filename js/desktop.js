(() => {
  const desktop = window.keycretDesktop;
  if (!desktop || !desktop.isDesktop) return;

  document.body.classList.add("is-desktop");
  const titlebar = document.getElementById("titlebar");
  if (titlebar) titlebar.hidden = false;

  document.getElementById("btn-win-min")?.addEventListener("click", () => desktop.minimize());
  document.getElementById("btn-win-max")?.addEventListener("click", () => desktop.maximize());
  document.getElementById("btn-win-close")?.addEventListener("click", () => desktop.close());
})();
