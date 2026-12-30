/* 衣装カード・映す背景・パネル（9本共通）。中身は各劇の ih.js（build_ih.py が作る） */
(function(){var G=window.GEKI,D=window.IH,$=function(i){return document.getElementById(i);},K='enc_ban_'+G.id;
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
function has(n){return D.have.indexOf(n)>=0;}
function src(n){return 'img/'+n+'.jpg';}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
var ban=ls(K)==='l'?'l':'s';
function names(v){var n=0;G.v[v].groups.forEach(function(g){n+=g.chars.length;});return n;}
function banBar(el,go){el.innerHTML='<span class="lb">台本の長さ</span>'+['s','l'].map(function(v){return '<button type="button" class="ih-b'+(v===ban?' on':'')+'" data-v="'+v+'">'+(v==='s'?'ふつうの版':'長い版')+'（役 '+names(v)+'）</button>';}).join('');
 el.onclick=function(e){var v=e.target.getAttribute('data-v');if(!v)return;ban=v;ls(K,v);el.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-v')===v);});go();};}
/* 全画面で映す */
var sh,list=[],at=0,tm,cur=0;
function wake(){sh.classList.add('wake');clearTimeout(tm);tm=setTimeout(function(){sh.classList.remove('wake');},3000);}
function put(i){at=Math.max(0,Math.min(list.length-1,i));var I=sh.querySelectorAll('img'),x=list[at],nx=I[1-cur];
 function sw(){if(list[at]!==x)return;I[cur].classList.remove('on');nx.classList.add('on');cur=1-cur;}
 if(I[cur].getAttribute('src')!==x.src){nx.setAttribute('src',x.src);if(nx.decode)nx.decode().then(sw,sw);else nx.onload=sw;}
 sh.querySelector('.lb').textContent=(at+1)+' / '+list.length+'　'+x.t;sh.querySelector('.p').hidden=at===0;sh.querySelector('.n').hidden=at===list.length-1;
 var n=list[at+1];if(n){var q=new Image();q.src=n.src;}}
function open(L,i,o){o=o||{};list=L;sh.className='on'+(o.fade?' fade':'')+(o.paper?' paper':'');sh.querySelectorAll('img').forEach(function(m){m.style.filter=o.filter||'';});put(i);wake();if(sh.requestFullscreen)sh.requestFullscreen().catch(function(){});}
function shut(){sh.classList.remove('on');if(document.fullscreenElement)document.exitFullscreen();}
function mk(){sh=document.createElement('div');sh.id='ihs';sh.innerHTML='<img alt=""><img alt=""><div class="lb"></div><button type="button" class="x">とじる</button><button type="button" class="p">‹ 前</button><button type="button" class="n">次 ›</button>';document.body.appendChild(sh);
 sh.addEventListener('mousemove',wake);
 sh.addEventListener('click',function(e){var c=e.target.className;if(c==='x')return shut();if(c==='p')put(at-1);else put(at+1);if(e.target.tagName==='BUTTON')wake();});
 document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement)sh.classList.remove('on');});
 document.addEventListener('keydown',function(e){if(!sh.classList.contains('on'))return;var k=e.key;if(k==='Escape')shut();else if(k==='ArrowRight'||k===' '||k==='Enter'||k==='PageDown'){e.preventDefault();if(!e.repeat)put(at+1);}else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();if(!e.repeat)put(at-1);}else if(k==='h'||k==='H')sh.classList.toggle('lab');});}
function dl(c){return '<dl><dt>土台の服</dt><dd>'+c.base+'</dd><dt>目じるし</dt><dd class="mk">'+c.mark+'</dd>'+(c.memo?'<dt>ひとこと</dt><dd>'+c.memo+'</dd>':'')+'</dl>';}
function ishou(){mk();var all=[];D.groups.forEach(function(g){g.c.forEach(function(c){all.push(c);});});
 $('rule').innerHTML=D.rules.map(function(t){return '<li>'+t+'</li>';}).join('');$('tc').innerHTML=D.teacher.map(function(t){return '<li>'+t+'</li>';}).join('');
 function shown(){return all.filter(function(c){return c.v.indexOf(ban)>=0;});}
 function big(img){var L=shown().filter(function(c){return has(c.img);}).map(function(c){return {src:src(c.img),t:c.n,k:c.img};}),i=L.map(function(x){return x.k;}).indexOf(img);if(i>=0)open(L,i,{paper:true});}
 function mine(n){var L=shown().filter(function(c){return c.who.indexOf(n)>=0;}),m=$('mine');document.body.classList.toggle('ih-one',!!L.length);m.classList.toggle('on',!!L.length);
  m.innerHTML=L.map(function(c){return (has(c.img)?'<img data-i="'+c.img+'" src="'+src(c.img)+'" alt="'+esc(c.n)+'の衣装">':'<span></span>')+'<div><h3>'+esc(c.n)+'</h3>'+dl(c)+'</div>';}).join('');}
 function draw(){$('list').innerHTML=D.groups.map(function(g){var L=g.c.filter(function(c){return c.v.indexOf(ban)>=0;});if(!L.length)return '';
   return '<div class="ih-g"><h2>'+esc(g.t)+'</h2>'+(g.lead?'<p>'+g.lead+'</p>':'')+'<div class="ih-cards">'+L.map(function(c){return '<article class="ih-c"><button type="button" class="im" data-i="'+c.img+'" aria-label="'+esc(c.n)+'の絵を大きく見る">'+(has(c.img)?'<img loading="lazy" data-i="'+c.img+'" src="'+src(c.img)+'" alt="'+esc(c.n)+'の衣装">':'絵は、じゅんび中です')+'</button><div class="tx"><h3>'+esc(c.n)+'</h3>'+(c.who.length>1?'<p class="who">'+c.who.map(esc).join('・')+'</p>':'')+dl(c)+'</div></article>';}).join('')+'</div></div>';}).join('');
  var o=[],s=$('yaku'),old=s.value;G.v[ban].groups.forEach(function(g){o.push('<optgroup label="'+esc(g.name)+'">'+g.chars.map(function(c){return '<option>'+esc(c.n)+'</option>';}).join('')+'</optgroup>');});s.innerHTML='<option value="">役をえらぶ</option>'+o.join('')+(G.v[ban].narr.length?'<option>語り部</option>':'');s.value=old;if(s.selectedIndex<0)s.value='';mine(s.value);}
 $('yaku').onchange=function(){mine(this.value);};document.querySelector('main').addEventListener('click',function(e){var i=e.target.getAttribute('data-i');if(i)big(i);});
 $('prAll').onclick=function(){document.body.classList.remove('ih-one');document.querySelectorAll('.ih-c img').forEach(function(m){m.loading='eager';});Promise.all([].map.call(document.querySelectorAll('.ih-c img'),function(m){return m.decode?m.decode().catch(function(){}):0;})).then(function(){print();mine($('yaku').value);});};
 $('prOne').onclick=function(){if(!$('yaku').value){$('yaku').focus();$('say').textContent='先に、役をえらんでください。';return;}$('say').textContent='';print();};
 banBar($('ban'),draw);draw();}
var FL={a:'',b:'brightness(1.18)',c:'contrast(1.15) saturate(1.2)',d:'brightness(1.2) contrast(1.2) saturate(1.3)'};
function haikei(){mk();var fl='a',fade=true;
 function cues(){return D.cues.filter(function(c){return c.v.indexOf(ban)>=0&&has(c.img);});}
 function show(i){open(cues().map(function(c){return {src:src(c.img),t:c.t+'（'+c.seg+'）'};}),i,{fade:fade,filter:FL[fl]});}
 function draw(){var L=cues();$('num').textContent=L.length;$('cues').innerHTML=L.map(function(c,i){var q=c.who==='-'?'<small>始まる前</small>'+esc(c.text):c.who?'<small>'+esc(c.who)+'のせりふで</small>「'+esc(c.text)+'」':c.text?'<small>舞台の動きで</small>'+esc(c.text.replace(/）$/,'')):'<small>場の始まりで</small>'+esc(c.seg)+'が始まったら';
   return '<div class="ih-cue"><div class="no">'+(i+1)+'</div><button type="button" class="im" data-c="'+i+'" aria-label="'+esc(c.t)+'から映す"><img loading="lazy" data-c="'+i+'" src="'+src(c.img)+'" alt="'+esc(c.t)+'"></button><div class="bd"><div class="sg">'+esc(c.seg)+'　絵：'+esc(c.t)+'</div><div class="q">'+q+'</div><p class="tp">'+esc(c.tip)+'</p></div></div>';}).join('');}
 $('cues').onclick=function(e){var i=e.target.getAttribute('data-c');if(i!==null)show(+i);};$('go').onclick=function(){show(0);};
 function pick(id,f){$(id).onclick=function(e){var v=e.target.getAttribute('data-v');if(v===null)return;f(v);this.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b===e.target);});};}
 pick('fl',function(v){fl=v;$('cues').querySelectorAll('img').forEach(function(m){m.style.filter=FL[v];});});pick('fd',function(v){fade=v==='1';});
 $('pr').onclick=function(){var I=$('cues').querySelectorAll('img');I.forEach(function(m){m.loading='eager';});Promise.all([].map.call(I,function(m){return m.decode?m.decode().catch(function(){}):0;})).then(function(){print();});};
 var T=Object.keys(D.titles).filter(has);$('pics').innerHTML=T.map(function(n,i){return '<figure><img loading="lazy" src="'+src(n)+'" alt="'+esc(D.titles[n])+'" data-p="'+i+'"><figcaption><b>'+esc(D.titles[n])+'</b><br><a class="dlp" href="'+src(n)+'" download="'+esc(G.title+'_背景_'+D.titles[n])+'.jpg">この絵を保存する</a></figcaption></figure>';}).join('');
 $('pics').onclick=function(e){var i=e.target.getAttribute('data-p');if(i!==null)open(T.map(function(n){return {src:src(n),t:D.titles[n]};}),+i,{fade:fade,filter:FL[fl]});};
 $('phow').innerHTML=D.panelHow;$('pn').innerHTML=D.panels.map(function(p){return '<h3>'+esc(p.t)+'</h3><p>'+esc(p.use)+'</p><div class="ih-pn">'+[['c','色の見本'],['l','なぞる線画']].map(function(k){var n=p.id+k[0];return '<div>'+(has(n)?'<button type="button" data-k="'+n+'" data-t="'+esc(p.t+' '+k[1])+'"><img loading="lazy" data-k="'+n+'" data-t="'+esc(p.t+' '+k[1])+'" src="'+src(n)+'" alt="'+esc(p.t+' '+k[1])+'"></button><p><b>'+k[1]+'</b>　<a href="'+src(n)+'" download="'+esc(G.title+'_パネル_'+p.t+'_'+k[1])+'.jpg">保存する</a></p>':'<p>絵は、じゅんび中です</p>')+'</div>';}).join('')+'</div>';}).join('');
 $('pn').onclick=function(e){var n=e.target.getAttribute('data-k');if(n)open([{src:src(n),t:e.target.getAttribute('data-t')}],0,{paper:/l$/.test(n)});};
 $('tb2').onclick=function(e){var t=e.target.getAttribute('data-s');if(!t)return;['eizo','panel'].forEach(function(s){$('s-'+s).hidden=s!==t;});this.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b===e.target);});};
 banBar($('ban'),draw);draw();}
window.IHP={ishou:ishou,haikei:haikei};})();
