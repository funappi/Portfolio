/* Éditeur : accès à l'API GitHub (lecture du dépôt, pré-remplissage depuis un dépôt, publication en un commit).
   La clé n'est jamais écrite dans la console ni dans les messages d'erreur. */
(function () {
  "use strict";
  const API = "https://api.github.com";
  const OWNER = "funappi", REPO = "Portfolio", BRANCH = "main";
  const R = `/repos/${OWNER}/${REPO}`;
  const MAX_FICHIER = 40 * 1024 * 1024; // au-delà, l'API GitHub refuse ou échoue souvent

  let cle = "", cleLecture = "";

  class ErreurGH extends Error {
    constructor(status, detail, reste) { super(detail || "Erreur GitHub " + status); this.status = status; this.detail = detail || ""; this.reste = reste; }
  }

  async function req(method, path, body, o = {}) {
    const tk = o.token !== undefined ? o.token : cle;
    const headers = { Accept: o.accept || "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
    if (tk) headers.Authorization = "Bearer " + tk;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    let res;
    try {
      res = await fetch(path.startsWith("http") ? path : API + path, { method, headers, cache: "no-store", body: body === undefined ? undefined : JSON.stringify(body) });
    } catch (e) {
      throw new ErreurGH(0, "Connexion à GitHub impossible.");
    }
    if (!res.ok) {
      let m = "";
      try { m = (await res.json()).message || ""; } catch (e) {}
      throw new ErreurGH(res.status, m, res.headers.get("x-ratelimit-remaining"));
    }
    if (o.as === "blob") return res.blob();
    if (o.as === "text") return res.text();
    if (res.status === 204) return null;
    return res.json();
  }

  /* Message clair en français pour une erreur GitHub */
  function message(e, contexte) {
    if (!(e instanceof ErreurGH)) return (e && e.message) || "Erreur inattendue.";
    const s = e.status, d = e.detail || "";
    if (s === 0) return "Connexion à GitHub impossible. Vérifie ta connexion internet puis réessaie.";
    if (s === 401) return "GitHub refuse la clé : elle est invalide, expirée ou mal copiée. Clique sur « Oublier la clé » et colles-en une nouvelle.";
    if (s === 403 && e.reste === "0") return "Limite de requêtes GitHub atteinte. Réessaie dans une heure.";
    if (s === 403) return contexte === "ecriture"
      ? "Cette clé peut lire le dépôt Portfolio mais pas y écrire. Donne-lui « Contents : Read and write » (et fais approuver la clé dans l'organisation funappi si GitHub le demande)."
      : "La clé n'a pas accès à cette ressource (" + d + ").";
    if (s === 404) return contexte === "depot"
      ? "Dépôt introuvable, ou la clé n'y a pas accès (dépôt privé ?)."
      : "Le dépôt funappi/Portfolio est introuvable avec cette clé. Vérifie que « Resource owner » est bien funappi et que Portfolio est sélectionné.";
    if (s === 409) return "Conflit : le dépôt a changé pendant l'enregistrement. Recharge puis réessaie.";
    if (s === 413 || /too large|too big/i.test(d)) return "Fichier trop gros pour l'API GitHub. Compresse la vidéo (voir la commande ffmpeg du README) puis réessaie.";
    if (s === 422 && /fast forward/i.test(d)) return "Conflit : quelqu'un a modifié le dépôt pendant l'enregistrement.";
    if (s === 422) return "GitHub a refusé la modification : " + d;
    if (s >= 500) return "GitHub ne répond pas correctement (erreur " + s + "). Réessaie dans un instant.";
    return "Erreur GitHub " + s + (d ? " : " + d : "") + ".";
  }

  /* Déverrouillage : la clé doit pouvoir écrire dans Portfolio. On crée un petit blob isolé (invisible, sans commit). */
  async function verifier(tk) {
    try { await req("GET", R, undefined, { token: tk }); }
    catch (e) { throw new Error(message(e)); }
    try { await req("POST", R + "/git/blobs", { content: "verification de la cle de l'editeur", encoding: "utf-8" }, { token: tk }); }
    catch (e) { throw new Error(message(e, "ecriture")); }
    return true;
  }

  async function texteBlob(sha) {
    const b = await req("GET", `${R}/git/blobs/${sha}`);
    return Outils.b64Texte(b.content);
  }

  /* État actuel de main : commit, arbre complet et fichiers de données */
  async function charger() {
    const ref = await req("GET", `${R}/git/ref/heads/${BRANCH}`);
    const commit = await req("GET", `${R}/git/commits/${ref.object.sha}`);
    const tree = await req("GET", `${R}/git/trees/${commit.tree.sha}?recursive=1`);
    if (tree.truncated) throw new Error("Le dépôt est trop gros pour être lu d'un coup par l'API GitHub.");
    const files = {};
    tree.tree.forEach((t) => { if (t.type === "blob") files[t.path] = { sha: t.sha, size: t.size }; });
    for (const p of ["js/data.js", "js/media.js", "index.html"]) if (!files[p]) throw new Error(`Fichier ${p} absent du dépôt.`);
    const [data, media, index] = await Promise.all(["js/data.js", "js/media.js", "index.html"].map((p) => texteBlob(files[p].sha)));
    return { commit: ref.object.sha, tree: commit.tree.sha, files, data, media, index };
  }

  async function teteActuelle() {
    const ref = await req("GET", `${R}/git/ref/heads/${BRANCH}`);
    return ref.object.sha;
  }

  /* Fichiers changés entre deux commits */
  async function changes(base, head) {
    const c = await req("GET", `${R}/compare/${base}...${head}`);
    return (c.files || []).map((f) => f.filename).concat((c.files || []).map((f) => f.previous_filename).filter(Boolean));
  }

  /* Publication en UN commit : blobs, arbre, commit, puis avancée de la branche */
  async function publier({ parent, entries, message: msg, progres }) {
    const commit = await req("GET", `${R}/git/commits/${parent}`);
    const tree = [];
    let n = 0;
    const aEnvoyer = [...new Set(entries.filter((e) => e.blob).map((e) => e.blob))];
    for (const b of aEnvoyer) if (b.size > MAX_FICHIER) {
      const e = entries.find((x) => x.blob === b);
      throw new Error(`${e.path} fait ${(b.size / 1048576).toFixed(1)} Mo : trop gros pour l'API GitHub (40 Mo max). Compresse-le puis réessaie.`);
    }
    const envoyes = new Map(); // un même fichier (vidéo servant de boucle et de démo) n'est envoyé qu'une fois
    for (const e of entries) {
      if (e.blob) {
        if (!envoyes.has(e.blob)) {
          progres && progres(`Envoi de ${e.path} (${++n}/${aEnvoyer.length})`, n / (aEnvoyer.length + 2));
          const b = await req("POST", `${R}/git/blobs`, { content: await Outils.blobB64(e.blob), encoding: "base64" });
          envoyes.set(e.blob, b.sha);
        }
        tree.push({ path: e.path, mode: "100644", type: "blob", sha: envoyes.get(e.blob) });
      } else if (e.content !== undefined) tree.push({ path: e.path, mode: "100644", type: "blob", content: e.content });
      else tree.push({ path: e.path, mode: "100644", type: "blob", sha: e.sha }); // sha null = suppression
    }
    progres && progres("Création du commit", (aEnvoyer.length + 1) / (aEnvoyer.length + 2));
    const t = await req("POST", `${R}/git/trees`, { base_tree: commit.tree.sha, tree });
    const c = await req("POST", `${R}/git/commits`, { message: msg, tree: t.sha, parents: [parent] });
    await req("PATCH", `${R}/git/refs/heads/${BRANCH}`, { sha: c.sha, force: false });
    progres && progres("Publié", 1);
    return c;
  }

  /* ---------- Pré-remplissage depuis un dépôt ---------- */
  const tkLecture = () => cleLecture || cle;

  async function listeDepots() {
    const out = [];
    for (let page = 1; page <= 3; page++) {
      const l = await req("GET", `/orgs/${OWNER}/repos?per_page=100&sort=updated&type=all&page=${page}`, undefined, { token: tkLecture() });
      out.push(...l);
      if (l.length < 100) break;
    }
    return out.filter((d) => d.name !== REPO).map((d) => ({ owner: d.owner.login, name: d.name, prive: d.private, description: d.description || "" }));
  }

  /* « https://github.com/funappi/Legourmet », « funappi/Legourmet » ou « Legourmet » */
  function lireLien(txt) {
    const s = String(txt || "").trim().replace(/\.git$/, "").replace(/\/+$/, "");
    let m = s.match(/github\.com[/:]([\w.-]+)\/([\w.-]+)/i);
    if (m) return { owner: m[1], name: m[2] };
    m = s.match(/^([\w.-]+)\/([\w.-]+)$/);
    if (m) return { owner: m[1], name: m[2] };
    m = s.match(/^([\w.-]+)\.github\.io\/([\w.-]+)/i);
    if (m) return { owner: m[1], name: m[2] };
    if (/^[\w.-]+$/.test(s)) return { owner: OWNER, name: s };
    return null;
  }

  const DEPS = {
    react: (v) => "React" + maj(v), vue: (v) => "Vue" + maj(v), svelte: () => "Svelte", "@sveltejs/kit": () => "SvelteKit", next: () => "Next.js",
    "solid-js": () => "SolidJS", "@angular/core": (v) => "Angular" + maj(v), preact: () => "Preact", astro: () => "Astro", vite: () => "Vite", typescript: () => "TypeScript",
    tailwindcss: (v) => "Tailwind CSS" + maj(v), "chart.js": () => "Chart.js", three: () => "Three.js", d3: () => "D3.js", firebase: () => "Firebase",
    "@supabase/supabase-js": () => "Supabase", express: () => "Express", electron: () => "Electron", "vite-plugin-pwa": () => "PWA",
    "workbox-window": () => "Service Worker", dexie: () => "IndexedDB", "framer-motion": () => "Framer Motion", "@capacitor/core": () => "Capacitor",
    "react-native": () => "React Native", expo: () => "Expo", leaflet: () => "Leaflet", "socket.io": () => "Socket.IO", "socket.io-client": () => "Socket.IO",
    "@tensorflow/tfjs": () => "TensorFlow.js", openai: () => "OpenAI", "groq-sdk": () => "Groq", phaser: () => "Phaser", pixi: () => "PixiJS", "pixi.js": () => "PixiJS"
  };
  function maj(v) { const m = String(v || "").match(/\d+/); return m ? " " + m[0] : ""; }
  const LANG_IGNORE = new Set(["Shell", "Batchfile", "PowerShell", "Dockerfile", "Makefile", "Procfile", "Jinja", "Nix", "Roff"]);
  const LICENCES = { MIT: "MIT" };

  function chemin(dir, rel) {
    const parts = (dir ? dir.split("/") : []).concat(rel.split("/"));
    const out = [];
    for (const p of parts) { if (!p || p === ".") continue; if (p === "..") out.pop(); else out.push(p); }
    return out.join("/");
  }
  const encChemin = (p) => p.split("/").map(encodeURIComponent).join("/");

  async function fichierDepot(o, n, p, ref) {
    return req("GET", `/repos/${o}/${n}/contents/${encChemin(p)}${ref ? "?ref=" + encodeURIComponent(ref) : ""}`, undefined, { token: tkLecture(), accept: "application/vnd.github.raw", as: "blob" });
  }

  async function imageReadme(o, n, url, dir) {
    let m;
    const u = url.replace(/&amp;/g, "&");
    if (/^https?:/i.test(u)) {
      if ((m = u.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/([^/]+)\/([^?#]+)/))) return fichierDepot(m[1], m[2], decodeURIComponent(m[4]), m[3]);
      if ((m = u.match(/^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\/([^?#]+)/))) return fichierDepot(m[1], m[2], decodeURIComponent(m[4]), m[3]);
      const r = await fetch(u, { mode: "cors", referrerPolicy: "no-referrer" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.blob();
    }
    if (u.startsWith("/")) return fichierDepot(o, n, decodeURIComponent(u.slice(1).split(/[?#]/)[0]));
    return fichierDepot(o, n, chemin(dir, decodeURIComponent(u.split(/[?#]/)[0])));
  }

  function premierParagraphe(md) {
    const txt = md
      .replace(/```[\s\S]*?```/g, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_`~]/g, "");
    const paras = txt.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim());
    return paras.find((p) => p.length >= 60 && !/^(#|\||-|>|\d+\.)/.test(p)) || "";
  }

  /* Rassemble ce qu'on peut savoir d'un dépôt pour pré-remplir une fiche */
  async function preremplir(owner, name, onInfo) {
    const tk = tkLecture();
    let d;
    try { d = await req("GET", `/repos/${owner}/${name}`, undefined, { token: tk }); }
    catch (e) { throw new Error(message(e, "depot")); }
    const notes = [];
    const info = (t) => onInfo && onInfo(t);

    info("Langages…");
    let langs = [];
    try { const l = await req("GET", `/repos/${owner}/${name}/languages`, undefined, { token: tk }); langs = Object.keys(l).filter((x) => !LANG_IGNORE.has(x)); } catch (e) {}

    info("Fichiers du dépôt…");
    let racine = [];
    try { racine = (await req("GET", `/repos/${owner}/${name}/contents/`, undefined, { token: tk })).map((f) => f.name); } catch (e) {}

    const tech = [];
    const pills = [];
    if (racine.includes("package.json")) {
      info("package.json…");
      try {
        const pk = JSON.parse(await (await fichierDepot(owner, name, "package.json")).text());
        const deps = Object.assign({}, pk.dependencies, pk.devDependencies);
        for (const k of Object.keys(deps)) if (DEPS[k]) tech.push(DEPS[k](deps[k]));
      } catch (e) { notes.push("package.json illisible."); }
    }
    for (const l of langs.slice(0, 5)) if (!tech.some((t) => t.split(" ")[0] === l)) tech.push(l);
    if (racine.some((f) => /^(manifest\.json|manifest\.webmanifest|site\.webmanifest)$/i.test(f))) { if (!tech.includes("PWA")) tech.push("PWA"); pills.push("install"); }
    if (racine.some((f) => /^(sw|service-worker|serviceworker)\.js$/i.test(f))) { if (!tech.includes("Service Worker")) tech.push("Service Worker"); pills.push("offline"); }

    info("README…");
    let readme = "", readmeDir = "";
    try {
      const r = await req("GET", `/repos/${owner}/${name}/readme`, undefined, { token: tk });
      readme = Outils.b64Texte(r.content);
      readmeDir = r.path.includes("/") ? r.path.slice(0, r.path.lastIndexOf("/")) : "";
    } catch (e) { notes.push("Pas de README trouvé."); }

    const urls = [];
    const re = /!\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)|<img[^>]+src=["']([^"']+)["']/gi;
    let m;
    while ((m = re.exec(readme))) {
      const u = m[1] || m[2];
      if (/shields\.io|badge|badgen|\/workflows\/|\.svg(\?|$)|vercel\.app\/api|contrib\.rocks|readme-stats/i.test(u)) continue;
      if (!urls.includes(u)) urls.push(u);
    }
    const images = [];
    for (const u of urls.slice(0, 12)) {
      info(`Capture ${images.length + 1}…`);
      try {
        const b = await imageReadme(owner, name, u, readmeDir);
        if (b.size < 2000) continue;
        images.push(b);
      } catch (e) { notes.push("Image non récupérée : " + u.slice(0, 90)); }
    }

    const lic = d.license && d.license.spdx_id;
    let license = "";
    if (lic && LICENCES[lic]) license = LICENCES[lic];
    else if (/polyform/i.test((d.license && (d.license.name || d.license.key)) || "") || /polyform/i.test(readme)) license = "PolyForm NC";
    else if (lic && lic !== "NOASSERTION") notes.push(`Licence ${lic} : le site n'affiche que MIT ou PolyForm Noncommercial, choisis-la à la main.`);

    const joli = d.name.replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
    return {
      fields: {
        name: joli,
        repo: d.owner.login.toLowerCase() === OWNER ? d.name : "",
        live: d.homepage || (d.has_pages ? `https://${d.owner.login.toLowerCase()}.github.io/${d.name}/` : ""),
        status: d.homepage || d.has_pages ? "live" : "wip",
        start: (d.created_at || "").slice(0, 10),
        license,
        tech,
        pills,
        tagline: d.description || "",
        desc: premierParagraphe(readme)
      },
      images,
      readme,
      notes,
      prive: d.private,
      autreProprietaire: d.owner.login.toLowerCase() !== OWNER
    };
  }

  /* ---------- Robot (GitHub Actions) : captures et vidéo d'une appli en ligne ----------
     L'éditeur lance le workflow robot.yml, qui dépose son résultat dans une branche robot-<jeton>.
     Elle est lue puis supprimée. */
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  async function robot(url, onInfo) {
    const jeton = Outils.uid().replace(/[^a-z0-9]/g, "").slice(0, 24);
    const branche = "robot-" + jeton;
    onInfo("Démarrage du robot…");
    try { await req("POST", `${R}/actions/workflows/robot.yml/dispatches`, { ref: BRANCH, inputs: { url, jeton } }); }
    catch (e) {
      if (e.status === 403) throw new Error("Ta clé GitHub ne peut pas lancer le robot : ajoute-lui la permission « Actions : Read and write » (GitHub → Settings → Personal access tokens), puis réessaie.");
      if (e.status === 404) throw new Error("Le robot n'est pas encore installé sur la branche main du portfolio, ou ta clé n'a pas la permission « Actions ».");
      throw new Error(message(e));
    }
    const debut = Date.now();
    let run = null, pret = false;
    while (Date.now() - debut < 12 * 60000) {
      await pause(6000);
      const s = Math.round((Date.now() - debut) / 1000);
      onInfo(`Le robot ouvre et filme ton appli… ${s} s (compte 2 à 3 minutes)`);
      try {
        const l = await req("GET", `${R}/actions/runs?event=workflow_dispatch&per_page=20`);
        run = l.workflow_runs.find((x) => x.display_title === "Robot " + jeton) || run;
      } catch (e) { if (e.status && e.status < 500) throw new Error(message(e)); }
      if (run && run.status === "completed") {
        if (run.conclusion !== "success") { const err = new Error("Le robot n'a pas réussi à filmer cette adresse (site hors ligne, protégé, ou trop long à charger)."); err.lien = run.html_url; throw err; }
        pret = true; break;
      }
    }
    if (!pret) throw new Error("Le robot met trop de temps. Réessaie plus tard.");
    const lire = (f) => req("GET", `${R}/contents/${f}?ref=${branche}`, undefined, { accept: "application/vnd.github.raw", as: "blob" });
    try {
      onInfo("Récupération des captures…");
      const res = JSON.parse(await (await lire("resultat.json")).text());
      const out = { captures: [], videos: {} };
      for (const [nom, f] of Object.entries(res.formats)) {
        for (const c of f.captures) out.captures.push({ format: nom, blob: new Blob([await lire(c)], { type: "image/jpeg" }) });
        if (f.video) out.videos[nom] = new Blob([await lire(f.video)], { type: "video/mp4" });
      }
      return out;
    } finally { req("DELETE", `${R}/git/refs/heads/${branche}`).catch(() => {}); }
  }

  window.GH = {
    robot,
    lireReadme: async (nom) => Outils.b64Texte((await req("GET", `/repos/${OWNER}/${encodeURIComponent(nom)}/readme`, undefined, { token: tkLecture() })).content).slice(0, 14000),
    OWNER, REPO, MAX_FICHIER,
    setCle(k) { cle = k || ""; }, setCleLecture(k) { cleLecture = k || ""; },
    verifier, charger, teteActuelle, changes, publier, listeDepots, lireLien, preremplir, message, ErreurGH
  };
})();
