/* 舞台図（真上から）。x=0下手〜100上手、y=0奥〜58舞台のふち〜80フロア。item: {n,k,x,y,w,d,r,c}  k=rect|circle|panel|light／ people: {n,x,y,num,c} */
(function (root) {
  var K = 9, W = 1000, H = 800;
  function X(x) { return 50 + x * K; } function Y(y) { return 40 + y * K; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.s || 19) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.f || '#2b2b2b') + '" stroke="#fffaf0" stroke-width="4" paint-order="stroke" font-family="BIZ UDPGothic,Hiragino Sans,Meiryo,sans-serif">' + esc(s) + '</text>'; }
  function draw(s) {
    var h = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="舞台図">';
    h += '<rect width="1000" height="800" fill="#f4efe2"/><rect x="50" y="40" width="900" height="522" fill="#e9d3a8" stroke="#8a6a3a" stroke-width="3"/>';
    h += '<rect x="230" y="30" width="540" height="12" fill="#5a6b8c"/>' + txt(500, 24, 'スクリーン（背景の絵）', { s: 17, f: '#34425e' });
    h += '<rect x="50" y="562" width="900" height="16" fill="#b98f55"/>' + txt(60, 600, '舞台のふち', { s: 15, a: 'start', f: '#6d5327' });
    h += txt(28, 300, '下', { s: 20 }) + txt(28, 324, '手', { s: 20 }) + txt(972, 300, '上', { s: 20 }) + txt(972, 324, '手', { s: 20 }) + txt(500, 786, 'お客さん', { s: 20, f: '#6d5327' });
    var lab = '';
    (s.items || []).forEach(function (i) {
      var x = X(i.x), y = Y(i.y), c = i.c || '#c0623a', w = (i.w || 10) * K, d = (i.d || 6) * K;
      if (i.k === 'light') h += '<circle cx="' + x + '" cy="' + y + '" r="' + w / 2 + '" fill="#fff2a8" opacity=".75"/>';
      else if (i.k === 'circle') h += '<circle cx="' + x + '" cy="' + y + '" r="' + w / 2 + '" fill="' + c + '" stroke="#4a3520" stroke-width="2"/>';
      else h += '<rect x="' + (x - w / 2) + '" y="' + (y - d / 2) + '" width="' + w + '" height="' + d + '" rx="' + (i.k === 'panel' ? 0 : 5) + '" fill="' + c + '" stroke="#4a3520" stroke-width="2" transform="rotate(' + (i.r || 0) + ' ' + x + ' ' + y + ')"/>';
      lab += txt(x, i.k === 'panel' ? y + d / 2 + 19 : i.k === 'circle' ? y - w / 2 - 9 : y + 6, i.n, { s: 17 });
    });
    (s.people || []).forEach(function (p) {
      var x = X(p.x), y = Y(p.y), n = p.num || 1, c = p.c || '#2f6fa8';
      if (n === 1) h += '<circle cx="' + x + '" cy="' + y + '" r="15" fill="' + c + '" stroke="#fff" stroke-width="3"/>';
      else { var cols = p.col || Math.min(6, n), rows = Math.ceil(n / cols), g = 27; for (var i = 0; i < n; i++) { var q = i % cols, r = Math.floor(i / cols); h += '<circle cx="' + (x + (q - (Math.min(cols, n) - 1) / 2) * g) + '" cy="' + (y + (r - (rows - 1) / 2) * g) + '" r="11" fill="' + c + '" stroke="#fff" stroke-width="2"/>'; } y += (rows - 1) / 2 * g; }
      lab += txt(x, y + 33, p.n, { s: 16, f: '#173a5c' });
    });
    (s.arrows || []).forEach(function (a) { h += '<defs><marker id="ya" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c22f2f"/></marker></defs><path d="M' + X(a[0]) + ' ' + Y(a[1]) + 'L' + X(a[2]) + ' ' + Y(a[3]) + '" stroke="#c22f2f" stroke-width="5" stroke-dasharray="12 8" fill="none" marker-end="url(#ya)"/>'; });
    return h + lab + '</svg>';
  }
  function png(s) { return new Promise(function (ok, ng) { var im = new Image(); im.onload = function () { var c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(im, 0, 0); c.toBlob(function (b) { b.arrayBuffer().then(ok, ng); }, 'image/png'); }; im.onerror = ng; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(draw(s)); }); }
  var api = { draw: draw, png: png }; if (typeof module === 'object' && module.exports) module.exports = api; else root.GekiStage = api;
})(typeof window === 'undefined' ? this : window);
