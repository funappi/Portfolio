/* Ouvre une appli en ligne et en tire des captures + une vidéo, en version ordinateur et téléphone.
   Usage : ADRESSE=https://… node robot/filmer.mjs <dossier de sortie> */
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const out = path.resolve(process.argv[2] || "sortie");
const adresse = new URL(process.env.ADRESSE || "");
if (adresse.protocol !== "https:" && !process.env.ROBOT_TEST) throw new Error("L'adresse doit commencer par https://");
fs.mkdirSync(out, { recursive: true });

const FORMATS = [
  { nom: "pc", w: 1280, h: 800, dpr: 1, tel: false, sortieW: 1280 },
  { nom: "tel", w: 390, h: 844, dpr: 2, tel: true, sortieW: 540 }
];
const MAX_CAPTURES = 10;
/* Jamais cliqué : tout ce qui efface, paie, se connecte, partage ou quitte l'appli */
const INTERDIT = /suppr|effac|delete|remove|r[ée]initial|reset|vider|pay|achet|buy|connex|connect|login|log ?in|sign|inscri|d[ée]conn|logout|partag|share|envoy|send|t[ée]l[ée]charg|download|export|import|imprim|print|github|funappi|plein ?[ée]cran|install/i;
const ACCUEIL = [/exemple|d[ée]mo\b|essayer|example|try/i, /tout accepter|accepter|accept|j'ai compris|got it|^ok$/i, /passer|skip|fermer|close|commencer|c'est parti|start/i];
const FERMER = /^(fermer|close|terminer|annuler|cancel|retour|plus tard|ok|[×✕x])$|^(fermer|close)\b/i;

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a.map(String)], { stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1e8 });
/* Miniature grise 16×16 : sert à écarter les captures en double */
const empreinte = (f) => ff("-i", f, "-vf", "scale=16:16,format=gray", "-f", "rawvideo", "-");
const ecart = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };

/* Éléments visibles et cliquables de la page, avec leur position */
const cibles = (page) => page.evaluate(() => {
  const vus = [];
  document.querySelectorAll("[data-robot]").forEach((e) => e.removeAttribute("data-robot"));
  document.querySelectorAll("button, a[href], [role=tab], [role=button], summary").forEach((e, i) => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 16 || r.height < 16 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth || s.visibility === "hidden" || e.disabled) return;
    const x = r.x + r.width / 2, y = r.y + r.height / 2, dessus = document.elementFromPoint(x, y);
    if (!dessus || !(e === dessus || e.contains(dessus))) return;
    let interne = true;
    if (e.tagName === "A") { const u = new URL(e.href, location.href); interne = u.origin === location.origin && u.pathname.startsWith(location.pathname.replace(/[^/]*$/, "")) && e.target !== "_blank" && !e.hasAttribute("download"); }
    vus.push({ x, y, i, interne, texte: (e.innerText || e.getAttribute("aria-label") || e.title || "").trim().replace(/\s+/g, " ").slice(0, 60),
      onglet: !!e.closest("nav, [role=tablist]"),
      nav: !!e.closest("nav, [role=tablist], [class*=tab], [class*=nav], [id*=tab], [id*=nav], header, aside") || e.getAttribute("role") === "tab",
      dialogue: !!e.closest("dialog, [role=dialog], [aria-modal=true], [class*=modal], [class*=cookie], [class*=consent]") });
  });
  return vus;
});

async function defiler(page, y) {
  await page.evaluate((y) => {
    const c = [document.scrollingElement, ...document.querySelectorAll("main, section, div")].filter((e) => e && e.scrollHeight > e.clientHeight + 120 && e.clientHeight > innerHeight * 0.5 && (e === document.scrollingElement || /auto|scroll/.test(getComputedStyle(e).overflowY)));
    (c[0] || window).scrollBy({ top: y, behavior: "smooth" });
  }, y);
  await attendre(1100);
}

async function passage(nav, f) {
  const ctx = await nav.newContext({ viewport: { width: f.w, height: f.h }, deviceScaleFactor: f.dpr, isMobile: f.tel, hasTouch: f.tel, locale: "fr-FR", timezoneId: "Europe/Paris", serviceWorkers: "block", acceptDownloads: false });
  await ctx.addInitScript(() => {
    addEventListener("pointerdown", (e) => {
      const d = document.createElement("div");
      d.style.cssText = `position:fixed;left:${e.clientX - 22}px;top:${e.clientY - 22}px;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.35);border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.3);z-index:2147483647;pointer-events:none`;
      document.documentElement.appendChild(d);
      d.animate([{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(1.3)", opacity: 0 }], 550).onfinish = () => d.remove();
    }, true);
  });
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  ctx.on("page", (p) => { if (p !== page) p.close().catch(() => {}); });
  const rep = await page.goto(adresse.href, { waitUntil: "load", timeout: 45000 });
  if (rep && rep.status() >= 400) throw new Error(`Le site répond ${rep.status()}`);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  await attendre(1500);
  const depart = page.url().split("#")[0];

  const captures = [], signes = [];
  const prendre = async () => {
    if (captures.length >= MAX_CAPTURES) return;
    const nom = `${f.nom}-${String(captures.length + 1).padStart(2, "0")}.jpg`, p = path.join(out, nom);
    await page.screenshot({ path: p, type: "jpeg", quality: 86 });
    const e = empreinte(p);
    if (signes.some((s) => ecart(s, e) < 3)) return fs.unlinkSync(p);
    signes.push(e); captures.push(nom);
  };
  const toucher = async (c) => {
    if (f.tel) await page.touchscreen.tap(c.x, c.y);
    else { await page.mouse.move(c.x, c.y, { steps: 18 }); await attendre(150); await page.mouse.click(c.x, c.y); }
    await attendre(1500);
    if (page.url().split("#")[0] !== depart && !new URL(page.url()).href.startsWith(new URL(".", depart).href)) await page.goto(adresse.href, { waitUntil: "load" });
  };

  // Images de la vidéo
  const dossier = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP || "/tmp", "film-"));
  const images = [];
  const cdp = await ctx.newCDPSession(page);
  cdp.on("Page.screencastFrame", (p) => {
    const n = path.join(dossier, String(images.length).padStart(5, "0") + ".jpg");
    fs.writeFileSync(n, Buffer.from(p.data, "base64"));
    images.push([p.metadata.timestamp, n]);
    cdp.send("Page.screencastFrameAck", { sessionId: p.sessionId }).catch(() => {});
  });
  const max = Math.max(f.w, f.h) * f.dpr;

  // Fenêtre d'accueil ou bandeau : on préfère « voir un exemple », sinon on ferme
  await prendre();
  for (let k = 0; k < 2; k++) {
    const c = await cibles(page), boite = c.some((x) => x.dialogue);
    let choix = null;
    for (const re of ACCUEIL) { choix = c.find((x) => x.interne && re.test(x.texte) && x.texte.length < 40 && (x.dialogue || (!boite && re === ACCUEIL[0]))); if (choix) break; }
    if (!choix) break;
    await toucher(choix).catch(() => {});
    await prendre();
  }

  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: max, maxHeight: max, everyNthFrame: 1 });
  const debut = Date.now(), DUREE = 28000;
  await attendre(900);
  await defiler(page, f.h * 0.6); await prendre();
  await defiler(page, -f.h * 0.6);

  // Onglets et menus, un par un
  const faits = new Set();
  while (Date.now() - debut < DUREE && captures.length < MAX_CAPTURES) {
    const c = (await cibles(page).catch(() => [])).filter((x) => x.interne && x.texte && !INTERDIT.test(x.texte) && !faits.has(x.texte));
    const x = c.find((y) => y.onglet) || c.find((y) => y.nav) || c.find((y) => !y.dialogue);
    if (!x) break;
    faits.add(x.texte);
    try { await toucher(x); await prendre(); if (faits.size % 2) { await defiler(page, f.h * 0.45); await defiler(page, -f.h * 0.45); } } catch (e) {}
    // Une fenêtre s'est ouverte : on la referme avant de continuer
    if ((await cibles(page).catch(() => [])).some((y) => y.dialogue)) {
      await page.keyboard.press("Escape").catch(() => {});
      await attendre(500);
      const f2 = (await cibles(page).catch(() => [])).find((y) => y.dialogue && FERMER.test(y.texte));
      if (f2) await toucher(f2).catch(() => {});
    }
  }
  await attendre(500);
  await cdp.send("Page.stopScreencast").catch(() => {});
  await ctx.close();

  // Montage de la vidéo à 30 images par seconde
  let video = null;
  if (images.length > 1) {
    const l = path.join(dossier, "liste.txt");
    fs.writeFileSync(l, images.map(([t, n], i) => `file '${n}'\nduration ${Math.max(i + 1 < images.length ? images[i + 1][0] - t : 0.6, 0.001).toFixed(4)}`).join("\n") + `\nfile '${images.at(-1)[1]}'\n`);
    video = f.nom + ".mp4";
    ff("-f", "concat", "-safe", "0", "-i", l, "-vf", `fps=30,scale=${f.sortieW}:-2:flags=lanczos`, "-c:v", "libx264", "-preset", "medium", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", "-t", "30", path.join(out, video));
  }
  fs.rmSync(dossier, { recursive: true, force: true });
  return { captures, video };
}

const nav = await chromium.launch({ channel: "chrome", args: ["--hide-scrollbars"] });
const res = { adresse: adresse.href, formats: {}, erreurs: [] };
for (const f of FORMATS) {
  try { res.formats[f.nom] = await passage(nav, f); }
  catch (e) { res.erreurs.push(`${f.nom} : ${String(e.message).split("\n")[0]}`); }
}
await nav.close();
fs.writeFileSync(path.join(out, "resultat.json"), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
if (!Object.keys(res.formats).length) process.exit(1);
