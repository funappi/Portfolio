/* Page FreeFlix : présente les fiches de js/data.js dont le parent est « freeflix ». */
(function () {
  const { APPS, MEDIA, PILLS, PLATFORMS } = window;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const group = APPS.find((a) => a.id === "freeflix");
  const apps = APPS.filter((a) => a.parent === "freeflix");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = {
    fr: { back: "Portfolio", open: "Ouvrir", code: "Voir le code", demo: "Voir la démo", see: "Découvrir", shots: "Captures d'écran", close: "Fermer", lang: "EN" },
    en: { back: "Portfolio", open: "Open", code: "View the code", demo: "Watch the demo", see: "Explore", shots: "Screenshots", close: "Close", lang: "FR" }
  };
  let lang = null;
  try { lang = localStorage.getItem("lang"); } catch (e) {}
  lang = lang || ((navigator.language || "fr").toLowerCase().startsWith("fr") ? "fr" : "en");

  const L = (o) => (o ? o[lang] || o.fr : "");
  const file = (a, f) => `../media/${a.id}/${f}`;

  function project(a) {
    const m = MEDIA[a.id] || { shots: [], video: null };
    const t = T[lang];
    const portrait = m.video && m.video[0] < m.video[1];
    const chips = [...a.platforms.map((p) => L(PLATFORMS[p])), ...a.pills.map((p) => L(PILLS[p]))];
    const film = m.video
      ? `<button class="film ${portrait ? "portrait" : ""}" type="button" data-demo="${a.id}" aria-label="${esc(t.demo + " : " + a.name)}">
           <video muted loop playsinline preload="metadata" width="${m.video[0]}" height="${m.video[1]}" poster="${file(a, "poster.jpg")}" src="${file(a, "loop.mp4")}"></video></button>`
      : "";
    return `<section class="project" id="${a.id}">
      <div>
        <h2><img src="${file(a, "icon.svg")}" alt="">${esc(a.name)}</h2>
        <p class="tag">${esc(L(a.tagline))}</p>
        <p>${esc(L(a.desc))}</p>
        <ul class="chips">${chips.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
        <div class="actions">
          ${a.live ? `<a class="btn" href="${esc(a.live)}" target="_blank" rel="noopener">${t.open} ${esc(a.name)}</a>` : ""}
          ${m.video ? `<button class="btn ghost" type="button" data-demo="${a.id}">${t.demo}</button>` : ""}
          ${a.repo ? `<a class="btn ghost" href="https://github.com/funappi/${a.repo}" target="_blank" rel="noopener">${t.code}</a>` : ""}
        </div>
      </div>
      ${film}
      ${m.shots.length ? `<div class="row"><h3>${t.shots}</h3><div class="strip">${m.shots.map((s, i) =>
        `<button type="button" data-shot="${a.id}" data-i="${i}"><img src="${file(a, "shots/" + s[0])}" alt="${esc(a.name)} ${i + 1}" width="${s[1]}" height="${s[2]}" loading="lazy"></button>`).join("")}</div></div>` : ""}
    </section>`;
  }

  /* Les vidéos ne tournent que lorsqu'elles sont à l'écran */
  const watcher = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !reduced && !$("#box").open) e.target.play().catch(() => {});
    else e.target.pause();
  }), { threshold: 0.25 });

  function render() {
    const t = T[lang];
    document.documentElement.lang = lang;
    $("#back").textContent = "← " + t.back;
    $("#backFoot").textContent = "← " + t.back;
    $("#langBtn").textContent = t.lang;
    $("#boxClose").textContent = t.close;
    $("#heroName").textContent = group.name;
    $("#heroText").textContent = L(group.tagline) + ".";
    $("#nav").innerHTML = apps.map((a) => `<a href="#${a.id}">${esc(a.name)}</a>`).join("");
    $("#heroActions").innerHTML = apps.map((a, i) => `<a class="btn ${i ? "ghost" : "white"}" href="#${a.id}">${t.see} ${esc(a.name)}</a>`).join("");
    watcher.disconnect();
    $("#projects").innerHTML = apps.map(project).join("");
    document.querySelectorAll("video").forEach((v) => watcher.observe(v));
  }

  const box = $("#box"), stage = $("#stage");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-demo], [data-shot]");
    if (!b) return;
    const a = apps.find((x) => x.id === (b.dataset.demo || b.dataset.shot));
    stage.innerHTML = b.dataset.demo
      ? `<video controls autoplay muted playsinline src="${file(a, "demo.mp4")}" poster="${file(a, "poster.jpg")}"></video>`
      : `<img src="${file(a, "shots/" + MEDIA[a.id].shots[+b.dataset.i][0])}" alt="${esc(a.name)}">`;
    document.querySelectorAll("main video").forEach((v) => v.pause());
    box.showModal();
  });
  $("#boxClose").addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
  box.addEventListener("close", () => {
    stage.innerHTML = "";
    document.querySelectorAll("main video").forEach((v) => { watcher.unobserve(v); watcher.observe(v); });
  });
  $("#langBtn").addEventListener("click", () => {
    lang = lang === "fr" ? "en" : "fr";
    try { localStorage.setItem("lang", lang); } catch (e) {}
    render();
  });

  render();
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView();
})();
