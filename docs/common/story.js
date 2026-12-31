/* あらすじ（紙芝居）トモリ以外の18本共通。5本は GEKI.hon に台本の場所の名前を入れる。絵は img/<id>.jpg・無い絵は文字だけで進む */
(function () {
  var G = window.GEKI, HON = G.hon || 'haiyaku', has = function (n) { return G.img.indexOf(n) >= 0; }, last = "title";
  var SCENES = (G.arasuji && G.arasuji.length ? G.arasuji : G.stills).map(function (x, i) { if (has(x.id) || G.arasuji && G.arasuji.length) last = x.id; return { bg: "img/" + last + ".jpg", ch: x.ch, fx: 50, p: 1, lines: x.lines, tip: x.tip }; });
  SCENES.push({ end: true, bg: "img/" + last + ".jpg", p: 2 });
  (function () { var c = ''; SCENES.forEach(function (x) { if (x.ch) c = x.ch; x.chap = c; }); })();
  var reduce = false; try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  var BG = window.GekiBgm && GekiBgm.theme ? GekiBgm : null, snd = false;
  var tch = ls('geki_story_tch') === '1';
  var prevWasBack = false, root, layers, cur = -1, open = false, lock = false, top = 0, hidden = [];

  function build() {
    root = document.createElement('div'); root.id = 'story'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'あらすじ');
    root.innerHTML =
      '<div class="st-amb"></div><div class="st-bg"></div><div class="st-bg"></div><div class="st-shade"></div><canvas class="st-fx" aria-hidden="true"></canvas><div class="st-chap" aria-hidden="true"></div><div class="st-prog"><i></i></div>' +
      '<div class="st-start"><div class="st-sub">どんなお話？</div>' +
      '<p>あらすじを、絵本のように、終わりまで見られます（' + (SCENES.length - 1) + '枚）。画面を押すと進みます。</p>' +
      '<p class="st-tnote">先生は、下の「先生向け」を押すと、場面ごとの演じ方のコツも出ます。</p>' +
      (BG ? '<button type="button" class="st-go" data-oto="1">音楽つきで見る</button><button type="button" class="st-go st-quiet">音楽なしで見る</button>' : '<button type="button" class="st-go">あらすじを見る</button>') +
      '<button type="button" class="st-skipnow">あらすじを見ないで、台本へ</button></div>' +
      '<div class="st-text" aria-live="polite"></div>' +
      '<div class="st-bar"><button type="button" class="st-back" aria-label="前の場面へ">‹ 前へ</button><div class="st-dots"></div>' +
      (BG ? '<button type="button" class="st-snd"></button>' : '') + '<button type="button" class="st-tch" aria-pressed="false">先生向け</button><button type="button" class="st-skip">台本へ ›</button></div>' +
      '<div class="st-hint">画面を押すと、次へ</div>';
    document.body.appendChild(root);
    layers = root.querySelectorAll('.st-bg');
    var d = root.querySelector('.st-dots');
    root.querySelectorAll('.st-go').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); snd = b.getAttribute('data-oto') === '1'; if (BG) { BG.rewind(); } sndSet(); begin(); }); });
    root.querySelector('.st-skipnow').addEventListener('click', function (e) { e.stopPropagation(); close(HON); });
    root.querySelector('.st-skip').addEventListener('click', function (e) { e.stopPropagation(); close(HON); });
    root.querySelector('.st-back').addEventListener('click', function (e) { e.stopPropagation(); go(cur - 1); });
    if (BG) root.querySelector('.st-snd').addEventListener('click', function (e) { e.stopPropagation(); snd = !snd; sndSet(); });
    var tb = root.querySelector('.st-tch');
    function tchLabel() { tb.setAttribute('aria-pressed', tch ? 'true' : 'false'); tb.classList.toggle('on', tch); }
    tchLabel();
    tb.addEventListener('click', function (e) { e.stopPropagation(); tch = !tch; ls('geki_story_tch', tch ? '1' : '0'); tchLabel(); if (cur >= 0) { prevWasBack = true; render(cur); } });
    root.addEventListener('click', function (e) {
      if (!root.classList.contains('playing')) return;
      if (e.target.closest('button,a')) return;
      go(cur + 1);
    });
    var sx = null, sy = null;
    root.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (sx === null || !root.classList.contains('playing')) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { e.preventDefault(); go(cur + (dx < 0 ? 1 : -1)); }
    });
    document.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') { close(); return; }
      if (!root.classList.contains('playing')) return;
      if ((e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('button,a')) return;
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); go(cur + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    });
    setBg(SCENES[0].bg, 0);
  }

  var front = 0;
  function setBg(src, i) {
    var next = layers[1 - front];
    next.style.backgroundImage = 'url("' + src + '")';
    next.style.setProperty('--fx', (SCENES[i].fx || 50) + '%');
    root.querySelector('.st-amb').style.backgroundImage = 'url("' + src + '")';
    next.classList.remove('kb0', 'kb1', 'kb2', 'kb3'); void next.offsetWidth; if (!reduce) next.classList.add('kb' + (i % 4));
    next.classList.add('on'); layers[front].classList.remove('on'); front = 1 - front;
    [1, 2].forEach(function (k) { var n = SCENES[i + k]; if (n) { var im = new Image(); im.src = n.bg; } });
  }

  function render(i) {
    var s = SCENES[i], box = root.querySelector('.st-text');
    if (s.end) {
      box.className = 'st-text st-end';
      box.innerHTML = G.ending.map(function (t, j) { return '<p class="l" style="--d:' + j + '">' + t + '</p>'; }).join('') +
        '<p class="l st-big" style="--d:' + (G.ending.length + .4) + '">おしまい</p>' +
        '<p class="l" style="--d:' + (G.ending.length + 1) + '"><button type="button" class="st-tohai">' + (G.hon ? '台本を見る' : '人数を入れて台本を見る') + '</button> <button type="button" class="st-again">もう一度見る</button></p>';
      box.querySelector('.st-tohai').addEventListener('click', function (e) { e.stopPropagation(); close(HON); });
      box.querySelector('.st-again').addEventListener('click', function (e) { e.stopPropagation(); go(0); });
    } else {
      box.className = 'st-text';
      var first = !!s.ch && (i === 0 || !prevWasBack), wait = first ? 2.5 : 0.4;
      var h = '<div class="k l" style="--d:' + (wait - 0.2) + '">' + s.chap + '</div>';
      s.lines.forEach(function (t, j) { h += '<p class="l' + (/[^\s　。、!?>]<q>|、<q>[^<]*<\/q>[^\s　]|<\/q>[^\s　<]/.test(t) ? ' st-in' : '') + '" style="--d:' + (wait + j * 1.1) + '">' + t + '</p>'; });
      if (tch && s.tip) h += '<div class="st-tip l" style="--d:' + (wait + s.lines.length * 1.1) + '"><b>演じ方のコツ</b>' + s.tip + '</div>';
      box.innerHTML = h;
      var cp = root.querySelector('.st-chap');
      cp.classList.remove('on'); void cp.offsetWidth;
      if (first) { var m = s.ch.split('　'); cp.innerHTML = (m[1] ? '<small>' + m[0] + '</small>' : '') + '<span>' + (m[1] || m[0]) + '</span>'; cp.classList.add('on'); }
    }
    root.classList.toggle('ending', !!s.end);
    makuEnd(!!s.end);
    root.querySelector('.st-prog i').style.width = (i / (SCENES.length - 1) * 100) + '%';
    root.querySelector('.st-dots').textContent = s.end ? '' : (i + 1) + ' / ' + (SCENES.length - 1);
    fxLevel(s.p || 0);
    root.querySelector('.st-back').style.visibility = i > 0 ? 'visible' : 'hidden';
    root.querySelector('.st-hint').style.display = s.end ? 'none' : '';
  }

  /* 終わりは幕が閉じ、言葉だけが残る。もどる・閉じる時は幕を開ける */
  var mt = 0;
  function makuEnd(e) { var C = window.Kaien && Kaien.main; if (!C || !root) return; clearTimeout(mt); if (e) { C.aim = 0; mt = setTimeout(function () { root.classList.add('maku'); }, reduce ? 0 : 1000); } else { root.classList.remove('maku'); C.aim = 1; } }

  function go(i) {
    if (i < 0 || i >= SCENES.length || i === cur || lock) return;
    lock = true; setTimeout(function () { lock = false; }, 450);   /* 連打で場面が飛ばないように */
    var prev = cur; cur = i; prevWasBack = i < prev;
    if (prev < 0 || SCENES[prev].bg !== SCENES[i].bg) setBg(SCENES[i].bg, i);
    render(i);
  }

  var cv, cx, parts = [], want = 0, raf = 0;
  function fxLevel(n) { want = reduce ? 0 : [0, 18, 40, 80][n] || 0; if (want && !raf) raf = requestAnimationFrame(tick); }
  function tick() {
    raf = 0; if (!open) { parts = []; return; }
    if (!cv) { cv = root.querySelector('.st-fx'); cx = cv.getContext('2d'); }
    var w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h);
    while (parts.length < want) parts.push({ x: Math.random() * w, y: h + Math.random() * h * 0.5, r: 0.8 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.6, s: Math.random() * 6.28, a: 0 });
    parts.forEach(function (q) {
      q.y -= q.v; q.s += 0.02; q.x += Math.sin(q.s) * 0.35; q.a = Math.min(1, q.a + 0.01);
      var fade = Math.min(1, q.y / (h * 0.35)) * q.a * (0.55 + 0.45 * Math.sin(q.s * 3));
      cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 6.29);
      cx.fillStyle = 'rgba(255,214,130,' + Math.max(0, fade).toFixed(3) + ')'; cx.shadowColor = 'rgba(255,190,90,.9)'; cx.shadowBlur = 8; cx.fill();
    });
    parts = parts.filter(function (q) { return q.y > -10; });
    if (parts.length > want) parts.splice(0, parts.length - want > 2 ? 2 : parts.length - want);
    if (want || parts.length) raf = requestAnimationFrame(tick); else cx.clearRect(0, 0, w, h);
  }

  function sndSet() { if (!BG) return; var b = root.querySelector('.st-snd'); b.textContent = snd ? '♪ 止める' : '♪ 流す'; b.setAttribute('aria-label', snd ? '音楽を止める' : '音楽を流す'); if (snd) BG.on(); else BG.off(); }
  function begin() {
    ls('geki_story_' + G.id, '1');
    root.classList.add('playing'); cur = -1; go(0);
  }
  function show() {
    if (!root) build();
    ls('geki_story_' + G.id, '1');
    open = true; top = window.scrollY; document.documentElement.classList.add('st-lock');
    hidden = []; Array.prototype.forEach.call(document.body.children, function (el) { if (el !== root && el.id !== 'splash' && el.id !== 'tob' && el.tagName !== 'SCRIPT') { el.inert = true; hidden.push(el); } });
    root.classList.remove('playing', 'ending'); root.classList.add('show');
    root.querySelector('.st-text').innerHTML = ''; cur = -1;
    setTimeout(function () { var b = root.querySelector('.st-go'); if (b) b.focus(); }, 50);
  }
  function close(to) {
    if (!root) return;
    open = false; want = 0; if (BG) BG.off(); makuEnd(false);
    root.classList.remove('show', 'playing'); document.documentElement.classList.remove('st-lock');
    hidden.forEach(function (el) { el.inert = false; }); hidden = [];
    if (to) { var el = document.getElementById(to); if (el) el.scrollIntoView({ block: 'start' }); }
    else window.scrollTo(0, top);
    var b = document.getElementById(to ? 'nRange' : 'storyBtn'); if (b) b.focus({ preventScroll: true });
  }
  window.GekiStory = { show: show, close: close, seen: function () { return ls('geki_story_' + G.id) === '1'; } };
})();
