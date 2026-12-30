/* 人数 → 配役と台本（9本共通）。ブラウザ: GekiEngine(DATA版) / node: require('./engine.js')(DATA版) → {assign, NMIN, NMAX}
   もとの配役（base）から、少ない時は「交代をまとめる・小さな役を兼ねる」、多い時は「交代をふやす・語り部を入れる」 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory; else root.GekiEngine = factory;
})(this, function (D) {
  var NUM = ['', '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'], CIR = '①②③④⑤⑥⑦⑧⑨';
  var SEGS = D.segs, SI = {}; SEGS.forEach(function (s, i) { SI[s] = i; });
  var LINES = D.blocks.filter(function (b) { return b.t === 'line'; });
  /* ---- 役を「同じ役の交代（①②③）」でまとめる ---- */
  var ROLES = [], BY = {}, OWNER = {};
  D.groups.forEach(function (g, gi) {
    g.chars.forEach(function (c) {
      var m = c.n.match(/^(.+?)([①-⑨])$/), base = m ? m[1] : c.n;
      var r = BY[base];
      if (!r) { r = BY[base] = { name: base, g: gi, desc: c.d, slots: [], fixed: !!g.fixed || (g.keep || []).indexOf(base) >= 0 }; ROLES.push(r); }
      r.slots.push({ label: c.n, d: c.d, segs: c.s }); OWNER[c.n] = r;
    });
  });
  function split(sp) { if (OWNER[sp]) return [sp]; var p = sp.split('と'); return p.length > 1 && p.every(function (x) { return OWNER[x]; }) ? p : null; }
  var W = {}; /* その役の、その場のセリフ数 */
  LINES.forEach(function (b) { (split(b.sp) || []).forEach(function (n) { var k = n + '|' + b.seg; W[k] = (W[k] || 0) + 1; }); });
  ROLES.forEach(function (r) {
    r.units = []; r.main = r.slots.length > 1;
    r.slots.forEach(function (s, si) { SEGS.forEach(function (g) { var w = W[s.label + '|' + g] || 0; if (w) r.units.push({ slot: si, label: s.label, seg: g, w: w }); }); });
    r.total = r.units.reduce(function (a, u) { return a + u.w; }, 0); r.n0 = r.slots.length;
  });
  /* 単位の列を k 人に分ける（一番多い人のセリフが一番少なくなる分け方）。返す値＝切れ目の位置 */
  var CACHE = {};
  function cuts(r, k) {
    var key = r.name + k; if (CACHE[key] !== undefined) return CACHE[key];
    var U = r.units, orig = []; for (var i = 1; i < U.length; i++) if (U[i].slot !== U[i - 1].slot) orig.push(i);
    var best = null, bs = null, minw = r.main ? 3 : 2;
    if (k === r.n0) return CACHE[key] = orig;
    (function rec(cs, from) {
      if (cs.length === k - 1) {
        if (k > r.n0 && !orig.every(function (o) { return cs.indexOf(o) >= 0; })) return;
        var p = [0].concat(cs, [U.length]), mx = 0, mn = 1e9;
        for (var a = 0; a < k; a++) { var w = 0; for (var b = p[a]; b < p[a + 1]; b++) w += U[b].w; mx = Math.max(mx, w); mn = Math.min(mn, w); }
        if (mn < (k > r.n0 ? minw : 2)) return;
        if (bs === null || mx < bs) { bs = mx; best = cs.slice(); }
        return;
      }
      for (var i = from; i < U.length; i++) {
        if (k < r.n0 && orig.indexOf(i) < 0) continue;
        if (k > r.n0 && orig.indexOf(i) < 0 && U[i].seg === U[i - 1].seg) continue;
        rec(cs.concat([i]), i + 1);
      }
    })([], 1);
    return CACHE[key] = best;
  }
  function maxW(r, k) { var c = cuts(r, k); if (!c) return null; var p = [0].concat(c, [r.units.length]), mx = 0; for (var a = 0; a < k; a++) { var w = 0; for (var b = p[a]; b < p[a + 1]; b++) w += r.units[b].w; mx = Math.max(mx, w); } return mx; }

  /* ---- へらす順・ふやす順 ---- */
  var BASE = 0; ROLES.forEach(function (r) { BASE += r.n0; });
  var down = [], up = [];
  (function () {
    var off = [], left = {}, KEEP = D.keepMin || 2;
    D.groups.forEach(function (g, gi) { left[gi] = ROLES.filter(function (r) { return r.g === gi; }).length; });
    var pool = ROLES.filter(function (r) { return !r.fixed && !r.main; });
    while (true) {
      var c = pool.filter(function (r) { return left[r.g] > KEEP; }); if (!c.length) break;
      c.sort(function (a, b) { return left[b.g] - left[a.g] || a.total - b.total || ROLES.indexOf(b) - ROLES.indexOf(a); });
      var x = c[0]; off.push({ op: 'off', r: x }); left[x.g]--; pool.splice(pool.indexOf(x), 1);
    }
    var mg = [], kk = {}; ROLES.forEach(function (r) { kk[r.name] = r.n0; });
    while (true) {
      var m = ROLES.filter(function (r) { return r.main && kk[r.name] > 1; }); if (!m.length) break;
      m.sort(function (a, b) { return maxW(a, kk[a.name] - 1) - maxW(b, kk[b.name] - 1); });
      kk[m[0].name]--; mg.push({ op: 'main', r: m[0], k: kk[m[0].name] });
    }
    /* 小さな役を先に、まぜながら */
    var t = off.length + mg.length, a = 0, b = 0;
    for (var i = 0; i < t; i++) { if (b < mg.length && (a >= off.length || (b + 1) / mg.length < (a + 1) / off.length)) down.push(mg[b++]); else down.push(off[a++]); }
    /* ふやす：いちばんセリフの多い人から分ける */
    var ku = {}; ROLES.forEach(function (r) { ku[r.name] = r.n0; });
    while (up.length < (D.maxSplit || 60)) {
      var cand = ROLES.filter(function (r) { var k = ku[r.name]; return k < r.n0 + (r.main ? 2 : 1) && cuts(r, k + 1); });
      if (!cand.length) break;
      cand.sort(function (p, q) { return maxW(q, ku[q.name]) - maxW(p, ku[p.name]); });
      ku[cand[0].name]++; up.push({ r: cand[0], k: ku[cand[0].name] });
    }
  })();
  var NMIN = Math.max(20, BASE - down.length, D.nmin || 0), NMAX = D.nmax || 80;

  function mentions(text, o) { var t = text; ROLES.forEach(function (r) { if (r.name !== o && r.name.indexOf(o) >= 0) t = t.split(r.name).join(''); }); return t.indexOf(o) >= 0; }

  function assign(N) {
    N = Math.max(NMIN, Math.min(NMAX, Math.round(N)));
    var k = {}, offs = {}, X = 0;
    ROLES.forEach(function (r) { k[r.name] = r.n0; });
    if (N < BASE) down.slice(0, BASE - N).forEach(function (o) { if (o.op === 'off') offs[o.r.name] = 1; else k[o.r.name] = o.k; });
    if (N > BASE) { up.slice(0, N - BASE).forEach(function (o) { k[o.r.name] = o.k; }); X = Math.max(0, N - BASE - up.length); }
    function idxOf(r, ui) { var c = cuts(r, k[r.name]), i = 0; c.forEach(function (x) { if (ui >= x) i++; }); return i; }
    function lab(r, i) { return k[r.name] === 1 ? r.name : r.name + NUM[i + 1]; }
    function find(r, slotLabel, seg) { /* 元の役名＋場 → いまの役名 */
      var si = 0; r.slots.forEach(function (s, i) { if (s.label === slotLabel) si = i; });
      var ui = -1; r.units.forEach(function (u, i) { if (u.slot === si && (ui < 0 || SI[u.seg] <= SI[seg])) ui = i; });
      return ui < 0 ? lab(r, 0) : lab(r, idxOf(r, ui));
    }
    /* 休む役のセリフを、同じ組の残る役へ（つづけて同じ人が話さない相手をえらぶ） */
    var mergeTo = {};
    D.groups.forEach(function (g, gi) {
      var rs = ROLES.filter(function (r) { return r.g === gi && !r.main && !r.fixed; });
      var keep = rs.filter(function (r) { return !offs[r.name]; }).map(function (r) { return r.name; }), cl = {}, cn = {};
      keep.forEach(function (c) { cl[c] = [c]; cn[c] = BY[c].total; });
      rs.filter(function (r) { return offs[r.name]; }).forEach(function (r) {
        var o = r.name, best = null, bs = null;
        keep.forEach(function (c) {
          var conf = 0;
          for (var i = 1; i < LINES.length; i++) { var a = LINES[i - 1].sp, b = LINES[i].sp; if ((a === o && cl[c].indexOf(b) >= 0) || (b === o && cl[c].indexOf(a) >= 0)) conf++; }
          var s = conf * 1000 + cn[c]; if (bs === null || s < bs) { bs = s; best = c; }
        });
        mergeTo[o] = best; cl[best].push(o); cn[best] += r.total;
      });
    });
    function one(n, seg) { var r = OWNER[n]; if (mergeTo[r.name]) { r = BY[mergeTo[r.name]]; return find(r, r.slots[0].label, seg); } return find(r, n, seg); }

    var actors = {}, order = [];
    function actor(l, o) { actors[l] = Object.assign({ label: l, lines: 0, segs: {}, also: [], range: null }, o); order.push(l); }
    ROLES.forEach(function (r) {
      if (offs[r.name]) return;
      for (var i = 0; i < k[r.name]; i++) {
        var segs = r.units.filter(function (u, ui) { return idxOf(r, ui) === i; }).map(function (u) { return u.seg; });
        var first = r.units.filter(function (u, ui) { return idxOf(r, ui) === i; })[0], d = r.desc;
        if (first && r.slots[first.slot].d && r.slots[first.slot].d !== '同じ役') d = r.slots[first.slot].d;
        actor(lab(r, i), { group: D.groups[r.g].name, role: r.name, desc: d, range: k[r.name] > 1 ? segs : null });
      }
    });
    Object.keys(mergeTo).forEach(function (o) { var r = BY[mergeTo[o]]; for (var i = 0; i < k[r.name]; i++) actors[lab(r, i)].also.push(o); });

    /* 語り部：1人4文まで。大事な順に入れる。人数が多い時は2人以上で声をそろえる */
    var nSp = {}, nLab = {}, useT = {};
    if (X > 0) {
      var cap = 4 * X, used = 0, cnt = {}; D.narr.forEach(function (n) { cnt[n.k] = (cnt[n.k] || 0) + 1; });
      D.narrOrder.forEach(function (q) { if (used + cnt[q] <= cap) { useT[q] = 1; used += cnt[q]; } });
      var idx = []; D.narr.forEach(function (n, i) { if (useT[n.k]) idx.push(i); });
      var S = idx.length, ls = idx.map(function () { return []; }), team = 2 * X > S;
      if (!team) for (var s = 0; s < S; s++) ls[s].push(s % X + 1);
      else for (var j = 0; j < X; j++) { ls[(2 * j) % S].push(j + 1); ls[(2 * j + 1) % S].push(j + 1); }
      ls.forEach(function (l, p) { l.sort(function (a, b) { return a - b; }); nSp[idx[p]] = l; nLab[idx[p]] = D.narrName + (l.length > 4 ? l[0] + '〜' + l[l.length - 1] : l.join('・')); 
        if (l.length > 4 && l[l.length - 1] - l[0] !== l.length - 1) nLab[idx[p]] = D.narrName + l.join('・'); });
      for (var q = 1; q <= X; q++) actor(D.narrName + q, { group: D.narrName, role: D.narrName, desc: team ? '同じ文の人と、声をそろえて語る' : '場面のつなぎを語る' });
    }

    var blocks = [], review = [], prev = null;
    function mark(b, why) { b.flags = (b.flags || []).concat(why); }
    function fix(text, seg, b) {
      ROLES.forEach(function (r) {
        if (!r.main) return; var seen = {}, now = {};
        text = text.replace(new RegExp(r.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([①-⑨])', 'g'), function (a, c) {
          if (!OWNER[a]) return a; var z = find(r, a, seg); seen[a] = 1; now[z] = 1; return z; });
        if (Object.keys(seen).length > 1 && Object.keys(now).length < Object.keys(seen).length) mark(b, '交代がなくなりました→入れかわりの説明を直す');
      });
      return text;
    }
    D.blocks.forEach(function (b, bi) {
      if (b.k && (X === 0 || !useT[b.k])) return;
      if (b.t === 'narr') { nSp[b.ni].forEach(function (n) { var a = actors[D.narrName + n]; a.lines++; a.segs[b.seg] = 1; }); blocks.push({ t: 'line', seg: b.seg, sp: nLab[b.ni], who: nSp[b.ni].map(function (n) { return D.narrName + n; }), text: b.text, narr: true, src: bi }); prev = null; return; }
      var nb = { t: b.t, seg: b.seg, src: bi }; nb.text = fix(b.text, b.seg, nb);
      if (b.t !== 'line') {
        if (b.t === 'h1' && SI[b.seg] > 0) ROLES.forEach(function (r) {
          if (offs[r.name] || k[r.name] <= r.n0) return;
          for (var u = 1; u < r.units.length; u++) if (r.units[u].seg === b.seg && r.units[u - 1].seg !== b.seg && r.units[u].slot === r.units[u - 1].slot && idxOf(r, u) !== idxOf(r, u - 1))
            nb.swap = (nb.swap || []).concat(lab(r, idxOf(r, u - 1)) + ' → ' + lab(r, idxOf(r, u)));
        });
        if (b.t === 'dir') {
          prev = null;
          Object.keys(mergeTo).forEach(function (o) { if (mentions(b.text, o)) mark(nb, '「' + o + '」は' + mergeTo[o] + 'が兼ねています→ト書きの名前を直す'); });
        }
        blocks.push(nb); if (nb.flags) review.push({ seg: b.seg, sp: 'ト書き', text: nb.text, why: nb.flags, src: bi }); return;
      }
      var ps = split(b.sp), who = [];
      if (ps) { ps.forEach(function (n) { var l = one(n, b.seg); if (who.indexOf(l) < 0) who.push(l); }); nb.sp = who.join('と'); } else nb.sp = b.sp;
      nb.origSp = b.sp; nb.who = who;
      if (ps) ps.forEach(function (n) { if (mergeTo[OWNER[n].name]) nb.asRole = (nb.asRole ? nb.asRole + '・' : '') + OWNER[n].name; });
      who.forEach(function (l) { actors[l].lines++; actors[l].segs[b.seg] = 1; });
      if (prev && prev.sp === nb.sp && prev.origSp !== b.sp && who.length) mark(nb, '続けて同じ人が話す（前のセリフは元は「' + prev.origSp + '」）');
      Object.keys(mergeTo).forEach(function (o) { if (mentions(b.text, o)) mark(nb, '「' + o + '」は' + mergeTo[o] + 'が兼ねています→呼び名を直すか、二役にする'); });
      blocks.push(nb); prev = nb; if (nb.flags) review.push({ seg: b.seg, sp: nb.sp, text: nb.text, why: nb.flags, src: bi });
    });
    return { N: N, base: BASE, actors: order.map(function (l) { return actors[l]; }), blocks: blocks, review: review, mergeTo: mergeTo, narrators: X, segs: SEGS };
  }
  return { assign: assign, NMIN: NMIN, NMAX: NMAX, BASE: BASE, splits: up.length };
});
