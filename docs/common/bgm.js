/* BGM 全部の劇で共通。曲は bgm/<ファイル>・一覧は GEKI.bgm。押した時だけ鳴る（勝手に鳴らさない） */
(function(){var G=window.GEKI,L=G.bgm||[],$=function(i){return document.getElementById(i);};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').split('"').join('&quot;');}
function mmss(t){t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+('0'+t%60).slice(-2);}
var BA=G.base||'bgm/',VO=G.vol||1;
var au=null,ft=null,key='',loop=false,bar;
function mk(){if(!au){au=new Audio();au.preload='none';au.addEventListener('timeupdate',tick);au.addEventListener('ended',stop);au.addEventListener('error',function(){if(key){var b=bar;stop();if(b){b.classList.add('on','err');$('bgT').textContent='曲を読みこめませんでした。もう一度押してください。';}}});}return au;}
function paint(){document.querySelectorAll('[data-bgm]').forEach(function(b){var on=b.getAttribute('data-k')===key;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.firstChild.textContent=on?'■ 止める':'▶ 流す';});if(bar)bar.classList.toggle('on',!!key);}
function tick(){if(key&&bar&&au.duration){$('bgS').textContent=mmss(au.currentTime)+' / '+mmss(au.duration);}}
function stop(){clearInterval(ft);ft=null;key='';if(au){au.pause();}paint();}
function fade(){if(!key||ft)return;var v=1;ft=setInterval(function(){v-=.05;if(v<=0.01){stop();au.volume=VO;return;}au.volume=v*VO;},150);}   /* 3秒で小さくして止める（iPhone・iPadは音量を変えられないので、3秒後に止まる） */
function play(i,k){var x=L[i];if(!x)return;mk();clearInterval(ft);ft=null;au.pause();au.src=BA+x.file;au.volume=VO;au.loop=loop;key=k;if(bar){bar.classList.remove('err');$('bgT').textContent='♪ '+x.title;$('bgS').textContent='読みこみ中…';}paint();
 var p=au.play();if(p&&p.catch)p.catch(function(e){if(e&&e.name==='AbortError')return;if(key===k)stop();});}
function btn(i,k){return '<button type="button" class="bgb" data-bgm="'+i+'" data-k="'+k+'" aria-pressed="false" aria-label="'+esc(L[i].title)+'を流す・止める"><span>▶ 流す</span></button>';}
function mkbar(){bar=document.createElement('div');bar.id='bgbar';bar.innerHTML='<b id="bgT"></b><span id="bgS"></span><label><input type="checkbox" id="bgL"> くり返す</label><button type="button" id="bgF">小さくして止める</button><button type="button" id="bgX">すぐ止める</button>';document.body.appendChild(bar);
 $('bgL').onchange=function(){loop=this.checked;if(au)au.loop=loop;};$('bgF').onclick=fade;$('bgX').onclick=function(){stop();bar.classList.remove('on','err');};
 document.addEventListener('click',function(e){var b=e.target.closest('[data-bgm]');if(!b)return;var k=b.getAttribute('data-k');if(k===key)stop();else play(+b.getAttribute('data-bgm'),k);});}
/* あらすじで流すテーマ曲 */
var th=null;L.forEach(function(x){if(x.theme)th=x;});var ta=null,want=false;
document.addEventListener('visibilitychange',function(){if(!ta)return;if(document.hidden)ta.pause();else if(want)ta.play().catch(function(){});});
/* 全部の曲を1つのzipにして保存する（曲はもともと小さくしてあるので、まとめるだけ） */
var CT=null;function crc(b){if(!CT){CT=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?3988292384^(c>>>1):c>>>1;CT[n]=c>>>0;}}var r=-1;for(var i=0;i<b.length;i++)r=CT[(r^b[i])&255]^(r>>>8);return (r^-1)>>>0;}
function head(sig,z,cd){var b=new Uint8Array((cd?46:30)+z.n.length),v=new DataView(b.buffer),o=cd?2:0;v.setUint32(0,sig,true);if(cd)v.setUint16(4,20,true);v.setUint16(4+o,20,true);v.setUint16(6+o,2048,true);v.setUint16(12+o,33,true);v.setUint32(14+o,z.c,true);v.setUint32(18+o,z.b.length,true);v.setUint32(22+o,z.b.length,true);v.setUint16(26+o,z.n.length,true);if(cd)v.setUint32(42,z.o,true);b.set(z.n,cd?46:30);return b;}
function zen(b){var tx=b.textContent,Z=[],P=[],o=0;b.disabled=true;(function go(i){if(i<L.length){b.textContent='集めています '+(i+1)+' / '+L.length;return fetch(BA+L[i].file).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).then(function(a){a=new Uint8Array(a);var z={n:new TextEncoder().encode(('0'+(i+1)).slice(-2)+'_'+L[i].title.replace(/[\\\/:*?<>|]/g,'')+'.mp3'),b:a,c:crc(a),o:o};var h=head(67324752,z);P.push(h,a);o+=h.length+a.length;Z.push(z);return go(i+1);});}
 var s=0,e=new Uint8Array(22),v=new DataView(e.buffer);Z.forEach(function(z){var h=head(33639248,z,1);P.push(h);s+=h.length;});v.setUint32(0,101010256,true);v.setUint16(8,Z.length,true);v.setUint16(10,Z.length,true);v.setUint32(12,s,true);v.setUint32(16,o,true);P.push(e);var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(P,{type:'application/zip'}));a.download=G.title+'_BGM.zip';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},60000);b.textContent='保存しました';b.disabled=false;return Promise.resolve();})(0).catch(function(){b.textContent='集められませんでした。もう一度押してください';b.disabled=false;});setTimeout(function(){if(!b.disabled)b.textContent=tx;},60000);}
window.GekiBgm={list:L,theme:th,btn:btn,
 on:function(){if(!th)return;want=true;if(!ta){ta=new Audio(BA+th.file);ta.loop=true;ta.volume=.6;}ta.play().catch(function(){});},
 off:function(){want=false;if(ta)ta.pause();},rewind:function(){if(ta)ta.currentTime=0;},
 cell:function(ba,ki){return L.map(function(x,i){return x.use.some(function(u){return u.ba===ba&&u.kikkake===ki;})?'<div class="bgc">'+btn(i,'r'+i+ba+esc(ki))+'<span>♪ '+esc(x.title)+'</span></div>':'';}).join('');},
 page:function(){mkbar();if(L.length>1){var zb=document.createElement('button');zb.type='button';zb.className='bgz';zb.textContent='全部の曲をまとめて保存する（'+L.length+'曲）';zb.onclick=function(){zen(zb);};$('songs').before(zb);}$('songs').innerHTML=L.map(function(x,i){var w=x.use.map(function(u){return u.ba;}).filter(function(b,j,a){return a.indexOf(b)===j;}).join('・');
  return '<li>'+btn(i,'s'+i)+'<div><b>'+esc(x.title)+'</b><span>'+(x.theme?'テーマ曲　':'')+(w?w+'で使う　':'')+mmss(x.sec)+'</span></div><a class="dlp" href="'+BA+x.file+'" download="'+esc(G.title+'_'+x.title)+'.mp3">この曲を保存する</a></li>';}).join('');}};
})();
