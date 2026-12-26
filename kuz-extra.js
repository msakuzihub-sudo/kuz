/* KUZ extra: profile za wengine, mapendekezo ya @tag, kuunganisha video + music */
(function(){
var $=function(i){return document.getElementById(i)};

/* ---- profile ya mtu mwingine (kutazama tu) ---- */
window.showUser=function(u){
 if(u===S.me){showProfile();return}
 window.viewUser=u;
 var vids=mine.filter(function(m){return m.u===u});
 var fl=Object.keys(S.follows).filter(function(k){return k.indexOf(u+'|')===0&&S.follows[k]}).length;
 var lk=vids.reduce(function(a,m){return a+m.l+likeN(m.id)},0),on=!!S.follows[S.me+'|'+u];
 $('profb').innerHTML='<div style="text-align:center;margin-top:10px"><div class="av" style="width:84px;height:84px;font-size:42px;margin:auto;overflow:hidden">'+avt(u,'👤')+'</div><h2 style="margin-top:10px">@'+esc(u)+vt(u)+'</h2></div>'+
 '<div class="stats"><div><b>'+fl+'</b><span>'+t('following')+'</span></div><div><b>'+followerN(u)+'</b><span>'+t('followers')+'</span></div><div><b>'+lk+'</b><span>'+t('likes')+'</span></div></div>'+
 '<button class="btn lime" id="ufol" style="width:100%">'+(on?'✓ '+t('following'):'+ Follow')+'</button><div class="grid">'+
 vids.map(function(m){return '<div onclick="playMine(\''+m.id+'\')"><video src="'+m.src+'#t=0.1" preload="metadata" muted playsinline></video></div>'}).join('')+'</div>';
 $('ufol').onclick=function(){need(function(){KUZ.follow(u,!S.follows[S.me+'|'+u]);renderFeed();showUser(u)})};
 open_('prof')};

/* ---- @tag: mapendekezo ---- */
var box=document.createElement('div');
box.style.cssText='position:fixed;left:8px;right:8px;z-index:200;display:none;background:#181820;color:#fff;border:1px solid #444;border-radius:12px;max-height:200px;overflow:auto';
document.body.appendChild(box);
document.addEventListener('input',function(e){
 var el=e.target;box.style.display='none';
 if(!el.matches('textarea,input[type=text],input:not([type])')||el.id==='au')return;
 var pos=el.selectionStart,m=el.value.slice(0,pos).match(/(^|\s)@([\p{L}\p{N}_.]*)$/u);
 if(!m)return;
 var q=m[2].toLowerCase(),list=Object.keys(S.users).filter(function(n){return n!==S.me&&!S.banned[n]&&n.indexOf(q)===0}).slice(0,8);
 if(!list.length)return;
 box.innerHTML='';
 list.forEach(function(n){
  var b=document.createElement('button');b.type='button';b.textContent='@'+n;
  b.style.cssText='display:block;width:100%;text-align:left;padding:12px;background:none;border:0;color:inherit';
  b.onpointerdown=function(ev){ev.preventDefault()};
  b.onclick=function(){
   var head=el.value.slice(0,pos-m[2].length-1)+'@'+n+' ';
   el.value=head+el.value.slice(pos);el.focus();el.setSelectionRange(head.length,head.length);box.style.display='none'};
  box.appendChild(b)});
 var r=el.getBoundingClientRect(),above=r.top>220;
 box.style.top=above?'auto':(r.bottom+4)+'px';box.style.bottom=above?(innerHeight-r.top+4)+'px':'auto';
 box.style.display='block'});
document.addEventListener('click',function(e){if(!box.contains(e.target))box.style.display='none'});

/* ---- music juu ya video ---- */
var wrap=document.createElement('div');
wrap.innerHTML='<label style="display:block;margin:8px 0">🎵 Weka music (chagua audio)<br><input type="file" id="emix" accept="audio/*"></label><label><input type="checkbox" id="ekeep"> Bakiza sauti ya video pia</label><div style="margin:6px 0">✂️ Kipande cha wimbo: kuanzia sekunde <input type="number" id="s0" min="0" value="0" style="width:64px"> hadi <input type="number" id="s1" min="0" placeholder="mwisho" style="width:74px"> <button type="button" class="btn" id="sprev">▶ Sikiliza</button></div>';
$('emus').insertAdjacentElement('afterend',wrap);
var pv=new Audio();
$('sprev').onclick=function(){var f=$('emix').files[0];if(!f)return;if(!pv.paused){pv.pause();return}
 var a=+$('s0').value||0,b=+$('s1').value||0;pv.src=URL.createObjectURL(f);pv.onloadedmetadata=function(){pv.currentTime=a;pv.play()};pv.ontimeupdate=function(){if(b>a&&pv.currentTime>=b)pv.pause()}};
$('emix').onchange=function(){var f=this.files[0];if(f&&!$('emus').value)$('emus').value=f.name.replace(/\.[^.]+$/,'')};

/* kila hatua ina muda wa mwisho, na saa ndiyo inayosimamisha kurekodi (si video) */
function limit(p,ms,step){return Promise.race([p,new Promise(function(_,no){setTimeout(function(){no(new Error(step))},ms)})])}
async function mix(src,file,a,b,keep,ac){
 var vd=document.createElement('video');vd.playsInline=true;vd.preload='auto';vd.muted=!keep;
 vd.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none';document.body.appendChild(vd);
 var timer,rec,song;
 try{
  await limit(ac.resume(),5000,'sauti');
  var music=await limit(ac.decodeAudioData(await file.arrayBuffer()),60000,'wimbo');
  await limit(new Promise(function(ok,no){vd.onloadeddata=ok;vd.onerror=function(){no(new Error('video'))};vd.src=src;vd.load()}),20000,'video');
  var k=Math.min(1,720/vd.videoWidth),c=document.createElement('canvas');
  c.width=Math.round(vd.videoWidth*k/2)*2;c.height=Math.round(vd.videoHeight*k/2)*2;
  var g=c.getContext('2d'),out=ac.createMediaStreamDestination();
  var s0=Math.max(0,Math.min(+$('s0').value||0,music.duration-1)),s1=+$('s1').value||music.duration;s1=Math.min(music.duration,s1>s0?s1:music.duration);
  song=ac.createBufferSource();song.buffer=music;song.loop=true;song.loopStart=s0;song.loopEnd=s1;song.connect(out);
  if(keep)ac.createMediaElementSource(vd).connect(out);
  if(a>0)await limit(new Promise(function(ok){vd.onseeked=ok;vd.currentTime=a}),8000,'seek');
  rec=new MediaRecorder(new MediaStream(c.captureStream(30).getVideoTracks().concat(out.stream.getAudioTracks())),{videoBitsPerSecond:2000000});
  var parts=[];rec.ondataavailable=function(e){if(e.data.size)parts.push(e.data)};
  var done=new Promise(function(ok){rec.onstop=ok});
  await limit(vd.play(),8000,'play');
  g.drawImage(vd,0,0,c.width,c.height);rec.start(500);song.start(0,s0);
  var len=(b-a)*1000,t0=Date.now();
  await new Promise(function(ok){timer=setInterval(function(){
   g.drawImage(vd,0,0,c.width,c.height);var p=(Date.now()-t0)/len;
   $('edpost').textContent='⏳ '+Math.min(99,Math.round(p*100))+'%';
   if(p>=1||vd.ended)ok()},33)});
  rec.stop();await limit(done,10000,'kuhifadhi');
  if(!parts.length)throw new Error('tupu');
  return new Blob(parts,{type:rec.mimeType||'video/webm'})
 }finally{
  clearInterval(timer);vd.pause();vd.remove();
  try{song.stop()}catch(e){}
  if(rec&&rec.state!=='inactive')rec.stop()}}

var post=window.edPost,busy=false;
window.edPost=async function(){
 var f=$('emix').files[0];
 if(!ED||!f){post();return}
 if(busy)return;
 if(!ED.dur){toast('Subiri video ipakie');return}
 busy=true;var e=ED,btn=$('edpost'),ac=new AudioContext();
 btn.textContent='⏳ Inaunganisha… usitoke';$('ev').pause();
 try{
  var blob=await mix(e.src,f,e.a,e.b,$('ekeep').checked,ac);
  if(ED===e){e.blob=blob;e.src=URL.createObjectURL(blob);e.a=0;e.b=e.dur=0;$('emix').value='';post()}
 }catch(err){console.error(err);toast('Imeshindikana kuunganisha music ('+err.message+')')}
 busy=false;btn.textContent='Post video';ac.close()};
var open0=window.openEditor;
window.openEditor=function(){$('s0').value=0;$('s1').value='';pv.pause();$('emix').value='';$('ekeep').checked=false;open0.apply(this,arguments)};

/* ---- admin: ongeza likes (server inakagua tena kama ni admin) ---- */
function adminBtns(){
 if(!S.isAdmin)return;
 Array.prototype.forEach.call(feed.children,function(d){
  var c=d._c,side=d.querySelector('.side');
  if(!c||!c.src||!side||side.querySelector('.boost'))return;
  var b=document.createElement('button');b.className='boost';b.innerHTML='<span class="ic">➕</span>Likes';
  b.onclick=async function(){
   var n=parseInt(prompt('Ongeza likes ngapi?','10'),10);if(!(n>0))return;
   var r=await KUZ.sb.rpc('admin_add_likes',{p_video:String(c.id),p_n:n});
   if(r.error){toast(KUZ.errMsg(r.error));return}
   c.l=r.data;renderKeep(document.body);toast('✓ Likes '+n+' zimeongezwa')};
  side.appendChild(b)})}
new MutationObserver(adminBtns).observe(feed,{childList:true});adminBtns();
})();
