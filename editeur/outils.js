/* Éditeur : outils sans interface (fichiers du brouillon, images, vidéo, couleurs, encodage). */
(function () {
  "use strict";

  /* ---------- Fichiers du brouillon (IndexedDB : les images et vidéos ne tiennent pas dans le localStorage) ---------- */
  const DB_NAME = "editeur-portfolio", STORE = "fichiers";
  let dbP = null;
  function db() {
    if (!dbP) dbP = new Promise((ok, ko) => {
      const rq = indexedDB.open(DB_NAME, 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore(STORE);
      rq.onsuccess = () => ok(rq.result);
      rq.onerror = () => ko(rq.error);
    });
    return dbP;
  }
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((ok, ko) => {
      const t = d.transaction(STORE, mode), st = t.objectStore(STORE);
      const r = fn(st);
      t.oncomplete = () => ok(r && "result" in r ? r.result : undefined);
      t.onerror = () => ko(t.error);
      t.onabort = () => ko(t.error);
    });
  }
  const Fichiers = {
    put: (k, blob) => tx("readwrite", (st) => st.put(blob, k)),
    get: (k) => tx("readonly", (st) => st.get(k)),
    del: (k) => tx("readwrite", (st) => st.delete(k)),
    keys: () => tx("readonly", (st) => st.getAllKeys()),
    clear: () => tx("readwrite", (st) => st.clear())
  };

  /* ---------- Encodage ---------- */
  const blobB64 = (blob) => new Promise((ok, ko) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1] || "");
    r.onerror = () => ko(r.error);
    r.readAsDataURL(blob);
  });
  function b64Texte(b64) {
    const bin = atob(String(b64).replace(/\s/g, ""));
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(u);
  }
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

  /* ---------- Images ---------- */
  const canvasBlob = (cv, type, q) => new Promise((ok, ko) => cv.toBlob((b) => (b ? ok(b) : ko(new Error("Conversion impossible"))), type, q));

  async function bitmap(blob) {
    try { return await createImageBitmap(blob); }
    catch (e) {
      // certains formats (SVG) passent mieux par un <img>
      const url = URL.createObjectURL(blob);
      try {
        const img = new Image();
        img.decoding = "async";
        img.src = url;
        await img.decode();
        return img;
      } catch (e2) { throw new Error("Ce fichier n'est pas une image lisible."); }
      finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
    }
  }
  const largeur = (b) => b.width || b.naturalWidth;
  const hauteur = (b) => b.height || b.naturalHeight;

  /* Capture : largeur max 1600 px, JPEG de bonne qualité */
  async function capture(blob, maxW = 1600, q = 0.88) {
    const bmp = await bitmap(blob);
    let w = largeur(bmp), h = hauteur(bmp);
    if (!w || !h) throw new Error("Image vide.");
    if (w > maxW) { h = Math.round((h * maxW) / w); w = maxW; }
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, 0, 0, w, h);
    if (bmp.close) bmp.close();
    return { blob: await canvasBlob(cv, "image/jpeg", q), w, h };
  }

  /* Icône : un SVG est gardé tel quel, une image est réduite et emballée dans icon.svg */
  async function icone(file) {
    const isSvg = file.type === "image/svg+xml" || /\.svg$/i.test(file.name || "");
    if (isSvg) {
      const txt = await file.text();
      if (!/<svg[\s>]/i.test(txt)) throw new Error("Ce fichier SVG n'est pas valide.");
      return new Blob([txt], { type: "image/svg+xml" });
    }
    const bmp = await bitmap(file);
    let w = largeur(bmp), h = hauteur(bmp);
    const m = 256 / Math.max(w, h);
    if (m < 1) { w = Math.round(w * m); h = Math.round(h * m); }
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, 0, 0, w, h);
    const png = await blobB64(await canvasBlob(cv, "image/png"));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><image href="data:image/png;base64,${png}" width="${w}" height="${h}"/></svg>`;
    return new Blob([svg], { type: "image/svg+xml" });
  }

  /* ---------- Vidéo ---------- */
  function videoInfos(blob) {
    return new Promise((ok, ko) => {
      const v = document.createElement("video");
      const url = URL.createObjectURL(blob);
      v.preload = "metadata"; v.muted = true;
      v.onloadedmetadata = () => { ok({ w: v.videoWidth, h: v.videoHeight, duree: v.duration || 0 }); URL.revokeObjectURL(url); };
      v.onerror = () => { ko(new Error("Vidéo illisible par le navigateur (utilise un MP4 en H.264).")); URL.revokeObjectURL(url); };
      v.src = url;
    });
  }

  /* Affiche (poster.jpg) tirée d'une image de la vidéo, à l'instant t (secondes) */
  function affiche(blob, t = 1) {
    return new Promise((ok, ko) => {
      const v = document.createElement("video");
      const url = URL.createObjectURL(blob);
      v.muted = true; v.playsInline = true; v.preload = "auto";
      const fin = (err, res) => { URL.revokeObjectURL(url); err ? ko(err) : ok(res); };
      v.onloadedmetadata = () => { v.currentTime = Math.min(Math.max(t, 0), Math.max((v.duration || 1) - 0.05, 0)); };
      v.onseeked = async () => {
        try {
          let w = v.videoWidth, h = v.videoHeight;
          if (w > 1600) { h = Math.round((h * 1600) / w); w = 1600; }
          const cv = document.createElement("canvas");
          cv.width = w; cv.height = h;
          cv.getContext("2d").drawImage(v, 0, 0, w, h);
          fin(null, { blob: await canvasBlob(cv, "image/jpeg", 0.86), w, h });
        } catch (e) { fin(e); }
      };
      v.onerror = () => fin(new Error("Impossible de lire la vidéo pour en tirer l'affiche."));
      v.src = url;
    });
  }

  /* ---------- Couleurs tirées d'une image ---------- */
  function hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    let h = 0, s = 0;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h /= 6;
    }
    return [h * 360, s, l];
  }
  function hex(h, s, l) {
    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
    return "#" + [f(0), f(8), f(4)].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  async function couleurs(blobs) {
    const buckets = new Array(18).fill(0).map(() => ({ n: 0, h: 0, s: 0 }));
    for (const blob of blobs.slice(0, 4)) {
      const bmp = await bitmap(blob);
      const cv = document.createElement("canvas");
      cv.width = 48; cv.height = 48;
      const ctx = cv.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(bmp, 0, 0, 48, 48);
      const d = ctx.getImageData(0, 0, 48, 48).data;
      for (let i = 0; i < d.length; i += 4) {
        const [h, s, l] = hsl(d[i], d[i + 1], d[i + 2]);
        if (s < 0.25 || l < 0.12 || l > 0.9) continue;
        const b = buckets[Math.floor(h / 20) % 18], wgt = s * (1 - Math.abs(l - 0.5));
        b.n += wgt; b.h += h * wgt; b.s += s * wgt;
      }
    }
    const top = buckets.filter((b) => b.n > 0).sort((a, b) => b.n - a.n).map((b) => ({ h: b.h / b.n, s: b.s / b.n }));
    const pick = [];
    for (const c of top) if (pick.every((p) => Math.min(Math.abs(p.h - c.h), 360 - Math.abs(p.h - c.h)) > 35)) pick.push(c);
    while (pick.length < 3) pick.push({ h: ((pick[0] ? pick[0].h : 25) + 120 * pick.length) % 360, s: 0.8 });
    const main = pick[0];
    return [
      hex(main.h, 0.55, 0.06),
      hex(main.h, Math.max(main.s, 0.8), 0.56),
      hex(pick[1].h, Math.max(pick[1].s, 0.75), 0.58),
      hex(pick[2].h, Math.max(pick[2].s, 0.7), 0.62)
    ];
  }

  /* ---------- Montage : diaporama animé fait avec les captures ---------- */
  const typeMontage = () => typeof MediaRecorder === "undefined" ? "" : ["video/mp4;codecs=avc1.640028", "video/mp4;codecs=avc1.42E01E", "video/mp4"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
  async function montage(blobs, onInfo) {
    const type = typeMontage();
    if (!type) throw new Error("Ce navigateur ne sait pas créer de vidéo MP4 : fais le montage avec Chrome ou Edge à jour.");
    const imgs = await Promise.all(blobs.slice(0, 6).map(bitmap));
    const portrait = imgs.filter((i) => hauteur(i) > largeur(i)).length > imgs.length / 2;
    const W = portrait ? 540 : 1280, H = portrait ? 1168 : 800, PAR = 2600, FONDU = 500;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d", { alpha: false });
    const image = (im, alpha, k, sens) => {
      const iw = largeur(im), ih = hauteur(im);
      ctx.globalAlpha = alpha;
      const pose = (ech) => { const w = iw * ech, h = ih * ech; ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); };
      ctx.filter = "blur(28px) brightness(.5)"; pose(Math.max(W / iw, H / ih) * 1.1); ctx.filter = "none";
      pose(Math.min(W / iw, H / ih) * (sens ? 1 + 0.05 * k : 1.05 - 0.05 * k));
      ctx.globalAlpha = 1;
    };
    const total = PAR * imgs.length;
    const dessin = (t) => {
      const i = Math.min(Math.floor(t / PAR), imgs.length - 1), r = t - i * PAR;
      image(imgs[i], 1, r / PAR, i % 2 === 0);
      if (r > PAR - FONDU && i + 1 < imgs.length) image(imgs[i + 1], (r - PAR + FONDU) / FONDU, 0, (i + 1) % 2 === 0);
    };
    dessin(0);
    const rec = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 2500000 });
    const bouts = [];
    rec.ondataavailable = (e) => e.data.size && bouts.push(e.data);
    const fini = new Promise((ok, ko) => { rec.onstop = ok; rec.onerror = () => ko(new Error("Le montage a échoué.")); });
    rec.start();
    const t0 = performance.now();
    await new Promise((ok) => {
      const h = setInterval(() => {
        const t = performance.now() - t0;
        if (t >= total) { clearInterval(h); return ok(); }
        dessin(t);
        onInfo && onInfo(t / total);
      }, 33);
    });
    rec.stop();
    await fini;
    return new Blob(bouts, { type: "video/mp4" });
  }

  window.Outils = { montage, Fichiers, blobB64, b64Texte, uid, capture, icone, videoInfos, affiche, couleurs };
})();
