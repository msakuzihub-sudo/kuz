(function(){
var $=function(i){return document.getElementById(i)},DAY=864e5;
var box=document.createElement('div');
box.innerHTML='<label style="display:block;margin:8px 0">Who can see <select id="pvis" class="fld"><option value="everyone">Everyone</option><option value="followers">Followers</option><option value="me">Only me</option></select></label>'+
'<label style="display:block"><input type="checkbox" id="pcom" checked> Allow comments</label><label style="display:block"><input type="checkbox" id="pst"> Post as Status (24 hours)</label>'+
'<label style="display:block;margin:8px 0">Schedule (optional) <input type="datetime-local" id="pat" class="fld"></label>'+
'<input id="pq" type="search" class="fld" placeholder="Tafuta wimbo wa KUZ"><button type="button" class="btn" id="pgo">🔥 Zinazotrend</button><div id="pres" style="max-height:220px;overflow:auto"></div>';
$('edpost').parentNode.insertBefore(box,$('edpost'));

/* maktaba ya KUZ: zinazotrend = zilizotumika zaidi siku 7 zilizopita */
function label(s){return (s.title+' – '+s.artist+' (KUZ)').slice(0,200)}
$('pgo').onclick=async function(){
 var out=$('pres');out.textContent='Inapakia…';
 var r=await KUZ.sb.from('songs').select('title,artist,path').order('created_at',{ascending:false}).limit(200);
 if(r.error){out.textContent=KUZ.errMsg(r.error);return}
 var q=$('pq').value.trim().toLowerCase();
 var uses=function(s){var l=label(s);return mine.filter(function(m){return m.m===l&&Date.now()-m.ts<7*DAY}).length};
 var list=r.data.filter(function(s){return label(s).toLowerCase().indexOf(q)>=0}).sort(function(a,b){return uses(b)-uses(a)}).slice(0,20);
 out.textContent=list.length?'':'Hakuna wimbo bado';
 list.forEach(function(s){
  var url=KUZ.sb.storage.from('songs').getPublicUrl(s.path).data.publicUrl;
  var row=document.createElement('div');row.style.cssText='display:flex;gap:6px;align-items:center;margin:6px 0';
  var name=document.createElement('span');name.style.flex='1';name.textContent=s.title+' – '+s.artist+' · video '+uses(s);
  var au=document.createElement('audio');au.src=url;au.preload='none';
  var p=document.createElement('button');p.type='button';p.className='btn';p.textContent='▶';
  p.onclick=function(){if(au.paused)au.play();else au.pause()};
  var use=document.createElement('button');use.type='button';use.className='btn lime';use.textContent='Tumia';
  use.onclick=async function(){
   au.pause();use.textContent='…';
   try{var res=await fetch(url);if(!res.ok)throw new Error(res.status);
    var dt=new DataTransfer();dt.items.add(new File([await res.blob()],'song.mp3',{type:'audio/mpeg'}));
    $('emix').files=dt.files;$('emus').value=label(s);use.textContent='✓'}
   catch(e){use.textContent='Tumia';toast('Wimbo haukupakia')}};
  row.append(name,p,use);out.appendChild(row)})};

/* settings are read when Post is pressed */
var post=window.edPost;
window.edPost=function(){
 var o={},at=$('pat').value;
 if($('pvis').value!=='everyone')o.visibility=$('pvis').value;
 if(!$('pcom').checked)o.allow_comments=false;
 if($('pst').checked)o.is_status=true;
 if(at)o.publish_at=new Date(at).toISOString();
 window.postOpts=o;return post.apply(this,arguments)};
var open0=window.openEditor;
window.openEditor=function(){$('pvis').value='everyone';$('pcom').checked=true;$('pst').checked=false;$('pat').value='';$('pres').textContent='';open0.apply(this,arguments)};

var com=KUZ.comment;
KUZ.comment=function(id,text){
 var v=mine.filter(function(m){return m.id===id})[0];
 if(v&&v.nocom&&v.u!==S.me){toast('Comments are turned off');return}
 return com(id,text)};

/* status bar */
var bar=document.createElement('div');
bar.style.cssText='position:fixed;top:58px;right:12px;left:12px;z-index:25;display:flex;gap:8px;overflow-x:auto';
document.body.appendChild(bar);
var vis0=window.vis;
window.vis=function(){return vis0().filter(function(c){return !c.status})};
function show(v){
 var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:300;background:#000';
 var vd=document.createElement('video');vd.src=v.src;vd.autoplay=true;vd.playsInline=true;vd.style.cssText='width:100%;height:100%;object-fit:contain';
 vd.onended=function(){o.remove()};o.onclick=function(){o.remove()};o.appendChild(vd);document.body.appendChild(o)}
var last='';
setInterval(function(){
 var l=mine.filter(function(m){return m.status&&Date.now()-m.ts<DAY}),key=l.map(function(m){return m.id}).join();
 bar.style.display=document.querySelector('.open')?'none':'flex';
 if(key===last)return;last=key;bar.innerHTML='';
 l.forEach(function(v){var b=document.createElement('button');b.className='btn lime';b.style.flex='none';b.textContent='◎ @'+v.u;b.onclick=function(){show(v)};bar.appendChild(b)})},1500);
})();
