/* 配役と台本 → Word（.docx）。ブラウザ: GekiDocx.build(result, opts) → Blob を返す Promise
   node: require('./docx_export.js')(require('docx')).build(result, opts) → Buffer */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.GekiDocx = factory(root.docx);
})(this, function (X) {
  var MIN = 'BIZ UD明朝', GOT = 'BIZ UDゴシック';
  var FM = { ascii: MIN, eastAsia: MIN, hAnsi: MIN }, FG = { ascii: GOT, eastAsia: GOT, hAnsi: GOT };
  var W = 9638;

  function fw(t) { return String(t).replace(/!/g, '！').replace(/\?/g, '？').replace(/[0-9]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) + 0xFEE0); }); }
  function runs(text, o) {
    o = o || {}; var out = [];
    String(text).split('**').forEach(function (p, i) {
      if (!p) return;
      out.push(new X.TextRun({ text: o.vertical ? fw(p) : p, bold: i % 2 === 1 || undefined, highlight: o.hl ? 'yellow' : undefined }));
    });
    return out.length ? out : [new X.TextRun('')];
  }
  function P(text, style, o) { o = o || {}; return new X.Paragraph({ style: style, alignment: o.align, pageBreakBefore: o.pb || undefined, children: runs(text, o) }); }
  function border() { var b = { style: X.BorderStyle.SINGLE, size: 4, color: '999999' }; return { top: b, bottom: b, left: b, right: b }; }
  function table(head, rows, widths) {
    var sum = widths.reduce(function (a, b) { return a + b; }, 0);
    function cell(t, w, h) {
      return new X.TableCell({ borders: border(), width: { size: w, type: X.WidthType.DXA }, margins: { top: 40, bottom: 40, left: 80, right: 80 },
        shading: h ? { fill: 'EFE7D5', type: X.ShadingType.CLEAR, color: 'auto' } : undefined,
        children: String(t == null ? '' : t).split('\n').map(function (l) { return new X.Paragraph({ style: 'Hyou', children: [new X.TextRun({ text: l, bold: h || undefined })] }); }) });
    }
    return new X.Table({ width: { size: sum, type: X.WidthType.DXA }, columnWidths: widths,
      rows: [new X.TableRow({ tableHeader: true, children: head.map(function (h, i) { return cell(h, widths[i], true); }) })]
        .concat(rows.map(function (r) { return new X.TableRow({ cantSplit: true, children: r.map(function (c, i) { return cell(c, widths[i]); }) }); })) });
  }

  function build(R, opts) {
    opts = opts || {};
    var names = opts.names || {}, mark = opts.mark !== false;
    var G = opts.geki, V = opts.ver, segName = {}, VN = V === 'l' ? '長い版' : 'ふつうの版';
    R.segs.forEach(function (s) { segName[s] = s; });
    var JIKAN = G.v[V].time + (R.narrators ? '分（語り部を入れて、あと2分ほど）' : '分');

    /* ---------- 前の部分（横書き） ---------- */
    var F = [];
    F.push(P('★', 'Hyoushi3', { align: X.AlignmentType.CENTER }));
    F.push(P(G.title, 'Hyoushi1', { align: X.AlignmentType.CENTER }));
    F.push(P('〜' + G.sub + '〜', 'Hyoushi2', { align: X.AlignmentType.CENTER }));
    F.push(P('学習発表会のための劇 ／ ' + VN + ' ／ 上演 約' + JIKAN + 'の見こみ', 'Hyoushi3', { align: X.AlignmentType.CENTER }));
    F.push(P(R.N + '人で上演する台本' + (opts.school ? '（' + opts.school + '）' : ''), 'Hyoushi2', { align: X.AlignmentType.CENTER }));
    F.push(P('作：川合智宏', 'Hyoushi3', { align: X.AlignmentType.CENTER }));
    F.push(P('この台本の使い方', 'Midashi1', { pb: true }));
    [
      'この台本は、劇の台本のサイト「THE ENCORE THEATER」で、人数を入れて作ったものです。役の割りふり・セリフ・ト書きは、Wordでそのまま直せます。',
      'セリフは「セリフ」、ト書きは「ト書き」、場面の見出しは「場面」「小見出し」という名前のスタイルになっています。［ホーム］→［スタイル］でスタイルを変えると、台本全体の文字の大きさや書体がまとめて変わります。',
      '上演時間は、字の数から出した見こみです。読み合わせで、いちど計ってください。',
      '本文は縦書き・A4です。ページ番号は下に入っています。',
      (mark ? '黄色の印の所は、人数に合わせて見直したい所です（1人で2つの役を兼ねた所など）。直したら、印は［ホーム］→［蛍光ペン］→［色なし］で消せます。' : ''),
      (R.narrators ? 'この人数では「' + G.v[V].narrName + '」（場面のつなぎの群読）が入ります。全体で2分ほど長くなります。' : ''),
      (Object.keys(R.mergeTo).length ? '〈元：〇〇〉とある行は、休む役のセリフを、その組のほかの役がかわりに言う所です。' : '')
    ].filter(Boolean).forEach(function (t) { F.push(P('・' + t, 'Setsumei')); });

    F.push(P('上演・利用について', 'Midashi1'));
    [
      '学校での上演は無料です。連絡はいりません。',
      '台本は、子どもの実態や人数に合わせて自由に直してかまいません。',
      'この台本やサイトの中身を、そのまま、または直したものを、販売したり、ほかのサイトで配ったりすることはできません。',
      '上演の録画を公開するときは、学校で使った曲の著作権を、各校でたしかめてください。背景の絵が入ったままの公開はかまいません。',
      'BGMは、音楽生成AI（Google Gemini・Suno）で作った曲です。学校の劇で無料で使えます。',
      '上演したら、Xで教えてもらえるとうれしいです（@rohimotoiwaka）。おねがいで、決まりではありません。'
    ].forEach(function (t) { F.push(P('・' + t, 'Setsumei')); });

    F.push(P('あらすじ', 'Midashi1'));
    F.push(P(V === 'l' ? G.about + G.aboutLong : G.about, 'Setsumei'));
    // ふつうの版のWordには、長い版だけの説明を出さない
    var ONLY = function (a) { return V === 'l' ? a : a.map(function (t) { return t.indexOf('（長い版）') >= 0 ? '' : t.indexOf('長い版') < 0 ? t : t.split('。').filter(function (q) { return q.indexOf('長い版') < 0; }).join('。'); }).filter(function (t) { return t; }); };
    [['用意する物', ONLY(G.mono)], ['むずかしい所のやり方', ONLY(G.yarikata)], ['けずる時', ONLY(G.kezuru)], ['気をつけたいこと', ONLY(G.chui)]].forEach(function (x) {
      F.push(P(x[0], 'Midashi1')); x[1].forEach(function (t) { F.push(P('・' + t.replace(/<\/?b>/g, '**').replace(/<[^>]+>/g, ''), 'Setsumei')); }); });

    F.push(P('配役表（' + R.N + '人）', 'Midashi1', { pb: true }));
    var rows = R.actors.map(function (a) {
      var segs = R.segs.filter(function (s) { return a.segs[s]; });
      var note = a.desc || '';
      if (a.also.length) note += (note ? '／' : '') + a.also.join('・') + 'のセリフも言う';
      if (a.range && /[①-⑨]$/.test(a.label)) note += (note ? '／' : '') + '受け持ち：' + a.range.filter(function (x) { return a.segs[x]; }).map(function (x) { return segName[x]; }).join('・');
      return [a.group, a.label, note, segs.join('・'), a.lines, names[a.label] || ''];
    });
    F.push(table(['組', '役', 'メモ', 'セリフのある場面', 'セリフ', '名前'], rows, [1750, 1750, 2000, 2100, 700, 1338]));
    F.push(P('※交代で演じる役（①②…）は、さいごに全員そろって舞台に上がります。', 'Setsumei'));

    F.push(P('登場場面一覧（○＝セリフがある場面）', 'Midashi1'));
    var cw = Math.floor((W - 2100) / R.segs.length), short = function (s) { return s.length > 2 ? s.slice(0, Math.ceil(s.length / 2)) + '\n' + s.slice(Math.ceil(s.length / 2)) : s; };
    F.push(table(['役'].concat(R.segs.map(short)), R.actors.map(function (a) { return [a.label].concat(R.segs.map(function (s) { return a.segs[s] ? '○' : ''; })); }), [W - cw * R.segs.length].concat(R.segs.map(function () { return cw; }))));

    if (opts.zu && opts.zu.length) {
      F.push(P('舞台図（上が舞台の奥、下がお客さん）', 'Midashi1', { pb: true }));
      opts.zu.forEach(function (z) {
        F.push(P(z.seg + '　' + z.name, 'Midashi1'));
        F.push(new X.Paragraph({ alignment: X.AlignmentType.CENTER, keepNext: true, children: [new X.ImageRun({ type: 'png', data: z.png, transformation: { width: 385, height: 308 } })] }));
        ONLY(z.moves).forEach(function (t) { F.push(P('・' + t, 'Setsumei')); });
      });
    }

    if (R.review.length) {
      F.push(P('人数に合わせて見直したい所（' + R.review.length + 'か所・本文では黄色の印）', 'Midashi1', { pb: true }));
      R.review.forEach(function (r) {
        F.push(P('・' + segName[r.seg] + '　' + r.sp + '「' + r.text.replace(/\*\*/g, '').slice(0, 28) + (r.text.length > 28 ? '…' : '') + '」→ ' + r.why.join('／'), 'Setsumei'));
      });
    }

    /* ---------- 本文（縦書き） ---------- */
    var B = [];
    R.blocks.forEach(function (b) {
      var hl = mark && b.flags && b.flags.length;
      if (b.t === 'h1') { B.push(P(b.text, 'Bamen', { vertical: true })); (b.swap || []).forEach(function (s) { B.push(P('【交代】' + s, 'Togaki', { vertical: true, hl: mark })); }); return; }
      if (b.t === 'h2') { B.push(P(b.text, 'Komidashi', { vertical: true }));
        (b.swap || []).forEach(function (s) { B.push(P('【交代】' + s, 'Togaki', { vertical: true, hl: mark })); }); return; }
      if (b.t === 'h3') { B.push(P(b.text, 'Komidashi', { vertical: true })); return; }
      if (b.t === 'dir') { B.push(P(b.text, 'Togaki', { vertical: true, hl: hl })); return; }
      if (b.t === 'note') { B.push(P(b.text, 'Togaki', { vertical: true })); return; }
      if (b.t === 'line') {
        var kids = [new X.TextRun({ text: fw(b.sp), style: 'Yakumei', highlight: hl ? 'yellow' : undefined })];
        if (b.asRole) kids.push(new X.TextRun({ text: '〈元：' + b.asRole + '〉', size: 16, color: '666666' }));
        kids = kids.concat([new X.TextRun('　')], runs(b.text, { vertical: true, hl: hl }));
        B.push(new X.Paragraph({ style: 'Serifu', children: kids }));
      }
    });

    var page = { size: { width: 11906, height: 16838 }, margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 } };
    var footer = { default: new X.Footer({ children: [new X.Paragraph({ alignment: X.AlignmentType.CENTER, children: [new X.TextRun({ children: [X.PageNumber.CURRENT], font: GOT, size: 18 })] })] }) };
    var PS = function (id, name, run, para, extra) { return Object.assign({ id: id, name: name, basedOn: 'Normal', next: 'Normal', quickFormat: true, run: run, paragraph: para }, extra || {}); };
    var doc = new X.Document({
      creator: 'KawaiLab', title: G.title + '（' + VN + '・' + R.N + '人）', description: '人数に合わせて作った台本',
      styles: {
        default: { document: { run: { font: FM, size: 21 }, paragraph: { spacing: { line: 300 } } } },
        paragraphStyles: [
          PS('Serifu', 'セリフ', { font: FM, size: 22 }, { indent: { left: 1100, hanging: 1100 }, spacing: { after: 60 } }),
          PS('Togaki', 'ト書き', { font: FG, size: 19, color: '444444' }, { indent: { left: 660 }, spacing: { before: 60, after: 80 } }),
          PS('Bamen', '場面', { font: FG, size: 30, bold: true }, { spacing: { before: 240, after: 180 }, keepNext: true, outlineLevel: 0, pageBreakBefore: true }),
          PS('Komidashi', '小見出し', { font: FG, size: 25, bold: true }, { spacing: { before: 200, after: 120 }, keepNext: true, outlineLevel: 1 }),
          PS('Uta', '歌', { font: FG, size: 24, bold: true, color: '7A4E00' }, { spacing: { before: 160, after: 100 }, keepNext: true, outlineLevel: 2 }),
          PS('Midashi1', '前書きの見出し', { font: FG, size: 28, bold: true }, { spacing: { before: 280, after: 140 }, keepNext: true, outlineLevel: 0 }),
          PS('Setsumei', '前書きの本文', { font: FM, size: 21 }, { indent: { left: 210, hanging: 210 }, spacing: { after: 80 } }),
          PS('Hyou', '表の文字', { font: FG, size: 17 }, { spacing: { line: 240 } }),
          PS('Hyoushi1', '表紙の題', { font: FG, size: 64, bold: true }, { spacing: { before: 400, after: 300 } }),
          PS('Hyoushi2', '表紙の副題', { font: FG, size: 30 }, { spacing: { after: 400 } }),
          PS('Hyoushi3', '表紙の文字', { font: FM, size: 24 }, { spacing: { before: 200, after: 120 } })
        ],
        characterStyles: [{ id: 'Yakumei', name: '役名', basedOn: 'DefaultParagraphFont', quickFormat: true, run: { font: FG, bold: true, size: 22 } }]
      },
      sections: [
        { properties: { page: page }, footers: footer, children: F },
        { properties: { page: Object.assign({}, page, { textDirection: X.PageTextDirectionType.TOP_TO_BOTTOM_RIGHT_TO_LEFT }), type: X.SectionType.NEXT_PAGE }, footers: footer, children: B }
      ]
    });
    return (typeof window !== 'undefined' && X.Packer.toBlob) ? X.Packer.toBlob(doc) : X.Packer.toBuffer(doc);
  }
  return { build: build };
});
