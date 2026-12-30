/* BGM 9本共通。曲は bgm/<ファイル>・一覧は GEKI.bgm。押した時だけ鳴る（勝手に鳴らさない） */
(function(){var G=window.GEKI,L=G.bgm||[],$=function(i){return document.getElementById(i);};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').split('"').join('&quot;');}
function mmss(t){t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+('0'+t%60).slice(-2);}
var au=null,ft=null,key='',loop=false,bar;
function mk(){if(!au){au=new Audio();au.preload='none';au.addEventListener('timeupdate',tick);au.addEventListener('ended',stop);au.addEventListener('error',function(){if(key){var b=bar;stop();if(b){b.classList.add('on','err');$('bgT').textContent='曲を読みこめませんでした。もう一度押してください。';}}});}return au;}
function paint(){document.querySelectorAll('[data-bgm]').forEach(function(b){var on=b.getAttribute('data-k')===key;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.firstChild.textContent=on?'■ 止める':'▶ 流す';});if(bar)bar.classList.toggle('on',!!key);}
function tick(){if(key&&bar&&au.duration){$('bgS').textContent=mmss(au.currentTime)+' / '+mmss(au.duration);}}
function stop(){clearInterval(ft);ft=null;key='';if(au){au.pause();}paint();}
function fade(){if(!key||ft)return;var v=1;ft=setInterval(function(){v-=.05;if(v<=0.01){stop();au.volume=1;return;}au.volume=v;},150);}   /* 3秒で小さくして止める（iPhone・iPadは音量を変えられないので、3秒後に止まる） */
function play(i,k){var x=L[i];if(!x)return;mk();clearInterval(ft);ft=null;au.pause();au.src='bgm/'+x.file;au.volume=1;au.loop=loop;key=k;if(bar){bar.classList.remove('err');$('bgT').textContent='♪ '+x.title;$('bgS').textContent='読みこみ中…';}paint();
 var p=au.play();if(p&&p.catch)p.catch(function(e){if(e&&e.name==='AbortError')return;if(key===k)stop();});}
function btn(i,k){return '<button type="button" class="bgb" data-bgm="'+i+'" data-k="'+k+'" aria-pressed="false" aria-label="'+esc(L[i].title)+'を流す・止める"><span>▶ 流す</span></button>';}
function mkbar(){bar=document.createElement('div');bar.id='bgbar';bar.innerHTML='<b id="bgT"></b><span id="bgS"></span><label><input type="checkbox" id="bgL"> くり返す</label><button type="button" id="bgF">小さくして止める</button><button type="button" id="bgX">すぐ止める</button>';document.body.appendChild(bar);
 $('bgL').onchange=function(){loop=this.checked;if(au)au.loop=loop;};$('bgF').onclick=fade;$('bgX').onclick=function(){stop();bar.classList.remove('on','err');};
 document.addEventListener('click',function(e){var b=e.target.closest('[data-bgm]');if(!b)return;var k=b.getAttribute('data-k');if(k===key)stop();else play(+b.getAttribute('data-bgm'),k);});}
/* あらすじで流すテーマ曲 */
var th=null;L.forEach(function(x){if(x.theme)th=x;});var ta=null,want=false;
document.addEventListener('visibilitychange',function(){if(!ta)return;if(document.hidden)ta.pause();else if(want)ta.play().catch(function(){});});
window.GekiBgm={list:L,theme:th,
 on:function(){if(!th)return;want=true;if(!ta){ta=new Audio('bgm/'+th.file);ta.loop=true;ta.volume=.6;}ta.play().catch(function(){});},
 off:function(){want=false;if(ta)ta.pause();},rewind:function(){if(ta)ta.currentTime=0;},
 cell:function(ba,ki){return L.map(function(x,i){return x.use.some(function(u){return u.ba===ba&&u.kikkake===ki;})?'<div class="bgc">'+btn(i,'r'+i+ba+esc(ki))+'<span>♪ '+esc(x.title)+'</span></div>':'';}).join('');},
 page:function(){mkbar();$('songs').innerHTML=L.map(function(x,i){var w=x.use.map(function(u){return u.ba;}).filter(function(b,j,a){return a.indexOf(b)===j;}).join('・');
  return '<li>'+btn(i,'s'+i)+'<div><b>'+esc(x.title)+'</b><span>'+(x.theme?'テーマ曲　':'')+(w?w+'で使う　':'')+mmss(x.sec)+'</span></div><a class="dlp" href="bgm/'+x.file+'" download="'+esc(G.title+'_'+x.title)+'.mp3">この曲を保存する</a></li>';}).join('');}};
})();
