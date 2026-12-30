/* 素材のページ（舞台・背景・スチル画・衣装・音）9本共通 */
(function(){var G=window.GEKI,$=function(i){return document.getElementById(i);},has=function(n){return G.img.indexOf(n)>=0;};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
var list=[],at=0,tm=null,sh=$('show');
function wake(){sh.classList.remove('hide');clearTimeout(tm);tm=setTimeout(function(){sh.classList.add('hide');},3000);}
function open(i){at=(i+list.length)%list.length;sh.querySelector('img').src='img/'+list[at]+'.jpg';sh.classList.add('on');wake();}
function shut(){sh.classList.remove('on');if(document.fullscreenElement)document.exitFullscreen();}
sh.querySelector('.x').onclick=shut;sh.querySelector('.p').onclick=function(){open(at-1);};sh.querySelector('.n').onclick=function(){open(at+1);};sh.addEventListener('mousemove',wake);sh.addEventListener('click',wake);
document.addEventListener('keydown',function(e){if(!sh.classList.contains('on'))return;if(e.key==='Escape')shut();if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();open(at+1);}if(e.key==='ArrowLeft')open(at-1);});
document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement)sh.classList.remove('on');});
function pics(a,full){a=a.filter(function(x){return has(x[0]);});list=a.map(function(x){return x[0];});
 $('pics').innerHTML=a.length?a.map(function(x,i){return '<figure><img loading="lazy" src="img/'+x[0]+'.jpg" alt="'+esc(x[1])+'" data-i="'+i+'"><figcaption><b>'+esc(x[1])+'</b><br>'+esc(x[2]||'')+'<br><a class="dlp" href="img/'+x[0]+'.jpg" download="'+esc(G.title+'_'+x[1].split('「').join('').split('」').join(''))+'.jpg">この絵を保存する</a></figcaption></figure>';}).join(''):'<p>絵は、じゅんび中です。</p>';
 $('pics').onclick=function(e){var i=e.target.getAttribute('data-i');if(i===null)return;open(+i);if(full&&sh.requestFullscreen)sh.requestFullscreen().catch(function(){});};}
var LONG=G.v.l.segs.filter(function(s){return G.v.s.segs.indexOf(s)<0;});
window.Sozai={
 butai:function(){var S=G.stage;$('mono').innerHTML=G.mono.map(function(t){return '<li>'+t+'</li>';}).join('');
  $('tabs').innerHTML=S.map(function(s,i){return '<button type="button" data-i="'+i+'">'+esc(s.seg)+(s.seg.split('・').every(function(z){return LONG.indexOf(z)>=0;})?'（長い版）':'')+'</button>';}).join('');
  function go(i){var s=S[i];$('tabs').querySelectorAll('button').forEach(function(b,j){b.classList.toggle('on',i===j);});
   $('box').innerHTML='<h2>'+esc(s.seg+'「'+s.name+'」')+'</h2><p class="note yoko">図は、横に動かせます →</p><div class="zu">'+GekiStage.draw(s)+'</div><p class="note">図の見方：上が舞台の奥、下がお客さん。左が下手、右が上手。丸は人です（赤い丸は、その場の中心の役）。赤い点線は、動く道です。</p><h3>置く物</h3><ul>'+(s.items||[]).filter(function(x){return x.t;}).map(function(x){return '<li><b>'+esc(x.n)+'</b>：'+esc(x.t)+'</li>';}).join('')+'</ul><h3>立ち位置と転換</h3><ul>'+(s.moves||[]).map(function(t){return '<li>'+esc(t)+'</li>';}).join('')+'</ul>';}
  $('tabs').onclick=function(e){var i=e.target.getAttribute('data-i');if(i!==null)go(+i);};go(0);pics(G.stagepic.map(function(p){return [p[0],p[1],''];}));},
 haikei:function(){pics(G.haikei.map(function(h){return [h[0],h[1],h[2]];}),true);},
 still:function(){pics([['title','題名の絵','ポスターやプログラムの表紙に']].concat(G.stills.map(function(s){return [s.id,s.ch||s.lines[0].replace(/<[^>]+>/g,'').slice(0,24),s.lines.join('').replace(/<[^>]+>/g,'')];})));},
 ishou:function(){$('sheet').innerHTML=has('sheet')?'<img class="wide" src="img/sheet.jpg" alt="衣装の絵">':'';$('tb').innerHTML='<tr><th>役</th><th>衣装と目じるし</th></tr>'+G.ishou.map(function(x){return '<tr><td class="role">'+esc(x[0])+'</td><td>'+esc(x[1])+'</td></tr>';}).join('');},
 oto:function(){$('tb').innerHTML='<tr><th>場</th><th>きっかけ</th><th>音</th></tr>'+G.oto.map(function(x){return '<tr><td>'+esc(x[0])+(LONG.indexOf(x[0])>=0?'（長い版）':'')+'</td><td>'+esc(x[1])+'</td><td>'+esc(x[2])+GekiBgm.cell(x[0],x[1])+'</td></tr>';}).join('');GekiBgm.page();}
};})();
