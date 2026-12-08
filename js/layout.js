/* Placement des cases de la grille d'accueil, sans jamais laisser de trou.
   Utilisé par le site (js/app.js) et par l'éditeur (editeur/), pour que l'aperçu soit identique.
   Tailles : sm = 1×1, wide = 2 cases horizontales, tall = 2 cases verticales, big = 2×2. */
(function (root) {
  "use strict";
  const DIMS = { sm: [1, 1], wide: [2, 1], tall: [1, 2], big: [2, 2] };
  const DOWN = { big: ["wide", "tall", "sm"], wide: ["sm"], tall: ["sm"], sm: [] };
  const dims = (size, cols) => { const d = DIMS[size] || DIMS.sm; return [Math.min(d[0], cols), d[1]]; };

  /* Un essai de placement : chaque case va dans la première place libre (comme grid-auto-flow: dense),
     puis les trous de la fin sont comblés en agrandissant une case voisine. */
  function attempt(sizes, cols) {
    const occ = [];
    const at = (r, c) => (r < occ.length ? occ[r][c] : -1);
    const fits = (r, c, w, h) => {
      if (c + w > cols) return false;
      for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (at(y, x) !== -1) return false;
      return true;
    };
    const mark = (i, p) => {
      for (let y = p.row; y < p.row + p.h; y++) {
        while (occ.length <= y) occ.push(new Array(cols).fill(-1));
        for (let x = p.col; x < p.col + p.w; x++) occ[y][x] = i;
      }
    };
    const pos = new Array(sizes.length);
    const left = sizes.map((s, i) => i);
    let r = 0, c = 0;
    while (left.length) {
      while (at(r, c) !== -1) { if (++c >= cols) { c = 0; r++; } }
      let k = left.findIndex((i) => { const [w, h] = dims(sizes[i], cols); return fits(r, c, w, h); });
      let wh;
      if (k >= 0) wh = dims(sizes[left[k]], cols);
      else {
        k = 0;
        const s = sizes[left[0]];
        wh = [s, ...(DOWN[s] || [])].map((x) => dims(x, cols)).find(([w, h]) => fits(r, c, w, h)) || [1, 1];
      }
      const i = left.splice(k, 1)[0];
      pos[i] = { col: c, row: r, w: wh[0], h: wh[1] };
      mark(i, pos[i]);
    }

    const rows = occ.length;
    const grow = (maxW, maxH) => {
      let changed = true;
      while (changed) {
        changed = false;
        for (let y = 0; y < rows && !changed; y++) for (let x = 0; x < cols && !changed; x++) {
          if (at(y, x) !== -1) continue;
          const cands = [];
          if (x > 0 && at(y, x - 1) >= 0) cands.push([at(y, x - 1), "r"]);
          if (x < cols - 1 && at(y, x + 1) >= 0) cands.push([at(y, x + 1), "l"]);
          if (y > 0 && at(y - 1, x) >= 0) cands.push([at(y - 1, x), "d"]);
          for (const [i, dir] of cands) {
            const p = pos[i];
            const n = dir === "r" ? { col: p.col, row: p.row, w: p.w + 1, h: p.h }
              : dir === "l" ? { col: p.col - 1, row: p.row, w: p.w + 1, h: p.h }
              : { col: p.col, row: p.row, w: p.w, h: p.h + 1 };
            if (n.w > maxW || n.h > maxH || n.row + n.h > rows || n.col < 0 || n.col + n.w > cols) continue;
            let ok = true;
            for (let yy = n.row; yy < n.row + n.h && ok; yy++) for (let xx = n.col; xx < n.col + n.w; xx++) {
              const v = at(yy, xx);
              if (v !== -1 && v !== i) { ok = false; break; }
            }
            if (!ok) continue;
            pos[i] = n; mark(i, n); changed = true; break;
          }
        }
      }
    };
    grow(2, 2);
    grow(cols, 2);
    let holes = 0;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (at(y, x) === -1) holes++;
    return { pos, holes };
  }

  /* Positions {col, row, w, h} (à partir de 0) de chaque case, dans l'ordre donné. */
  function pack(sizes, cols) {
    cols = Math.max(1, cols | 0);
    const cur = sizes.slice();
    let res = attempt(cur, cols);
    for (let n = 0; res.holes && n < cur.length * 3; n++) {
      let j = cur.length - 1;
      while (j >= 0 && cur[j] === "sm") j--;
      if (j < 0) break;
      cur[j] = cur[j] === "big" ? "wide" : "sm";
      res = attempt(cur, cols);
    }
    return res.pos;
  }

  /* Classe de taille réellement affichée, pour la typographie de la case */
  const cls = (p) => (p.w >= 2 && p.h >= 2 ? "big" : p.w >= 2 ? "wide" : p.h >= 2 ? "tall" : "sm");

  /* Nombre de colonnes voulu par le CSS (--cols). On ne compte pas les colonnes de grid-template-columns :
     une fois les cases placées, la grille y ajoute des colonnes implicites. */
  function colsOf(grid) {
    const v = parseInt(getComputedStyle(grid).getPropertyValue("--cols"), 10);
    if (v > 0) return v;
    const t = getComputedStyle(grid).gridTemplateColumns;
    return Math.max(1, t && t !== "none" ? t.trim().split(/\s+/).filter((x) => parseFloat(x) > 0).length : 1);
  }

  /* Place les éléments d'une grille CSS. tiles et sizes sont dans le même ordre. */
  function apply(grid, tiles, sizes, cols) {
    const n = cols || colsOf(grid);
    const pos = pack(sizes, n);
    tiles.forEach((el, i) => {
      const p = pos[i];
      el.style.gridColumn = `${p.col + 1} / span ${p.w}`;
      el.style.gridRow = `${p.row + 1} / span ${p.h}`;
      el.classList.remove("sm", "wide", "tall", "big");
      el.classList.add(cls(p));
    });
    return pos;
  }

  root.Layout = { pack, apply, cls, colsOf, SIZES: Object.keys(DIMS) };
})(window);
