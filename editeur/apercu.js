/* Aperçu dans l'éditeur : le vrai site (index.html, css, app.js) avec les données non publiées de l'éditeur.
   Ne fonctionne qu'ouvert par l'éditeur (même origine). */
(async function () {
  "use strict";
  const get = window.parent && window.parent !== window && window.parent.EDITEUR_APERCU;
  if (!get) { document.body.textContent = "Aperçu disponible uniquement depuis l'éditeur."; return; }
  const P = get();

  // Même réglage d'effets et de langue que le site, sans l'intro
  const D = document.documentElement;
  let fx = null, lang = null;
  try { fx = localStorage.getItem("fx"); lang = localStorage.getItem("lang"); sessionStorage.setItem("introSeen", "1"); } catch (e) {}
  const lite = matchMedia("(pointer: coarse)").matches || matchMedia("(max-width: 820px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches;
  D.dataset.fx = fx || (lite ? "lite" : "max");
  D.lang = lang || "fr";

  // Corps de la vraie page d'accueil, sans ses scripts
  const html = await (await fetch("../index.html", { cache: "no-store" })).text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script").forEach((s) => s.remove());
  [...doc.body.childNodes].forEach((n) => document.body.appendChild(document.importNode(n, true)));

  // Chemins media/… : fichiers pas encore publiés (blob:) ou déjà en ligne (../media/…)
  const fix = (el, attr) => {
    const v = el.getAttribute(attr);
    if (!v || !v.startsWith("media/")) return;
    el.setAttribute(attr, P.urls[v] || "../" + v);
  };
  const scan = (root) => {
    if (root.nodeType !== 1) return;
    const els = root.matches("img,video,source") ? [root] : [];
    els.push(...root.querySelectorAll("img,video,source"));
    els.forEach((el) => { fix(el, "src"); fix(el, "poster"); });
  };
  new MutationObserver((ms) => ms.forEach((m) => {
    if (m.type === "attributes") fix(m.target, m.attributeName);
    else m.addedNodes.forEach(scan);
  })).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "poster"] });

  Object.assign(window, { SITE: P.SITE, UI: P.UI, PILLS: P.PILLS, PLATFORMS: P.PLATFORMS, APPS: P.APPS, MEDIA: P.MEDIA });
  const load = (src) => new Promise((ok, ko) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ko; document.body.appendChild(s); });
  await load("../js/bokeh.js");
  await load("../js/layout.js");
  await load("../js/app.js");

  // Les liens « Ouvrir l'appli » et GitHub s'ouvrent à côté, jamais dans le cadre
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (a && /^https?:/i.test(a.getAttribute("href"))) { e.preventDefault(); window.open(a.href, "_blank", "noopener"); }
  }, true);
})();
