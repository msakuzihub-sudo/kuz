(function(){
var $=function(i){return document.getElementById(i)},en=function(a,b){return L==='sw'?a:b};
function btn(t,fn,cls){var b=document.createElement('button');b.type='button';b.className='btn '+(cls||'');b.textContent=t;b.style.cssText='width:100%;margin-top:8px';b.onclick=fn;return b}
function sheet(){var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:260;background:#100b1f;color:#fff;overflow:auto;padding:16px';document.body.appendChild(o);return o}

/* ---- collage ---- */
function collage(){
 var o=sheet(),items=[],side=false,busy=false,c=document.createElement('canvas');
 c.width=720;c.height=1280;c.style.cssText='width:auto;height:45vh;display:block;margin:auto;background:#000';
 var g=c.getContext('2d'),inp=document.createElement('input');inp.type='file';inp.accept='image/*,video/*';inp.hidden=true;
 function cells(n){
  if(n<2)return[[0,0,720,1280]];
  if(n===2)return side?[[0,0,360,1280],[360,0,360,1280]]:[[0,0,720,640],[0,640,720,640]];
  if(n===3)return side?[[0,0,360,1280],[360,0,360,640],[360,640,360,640]]:[[0,0,720,640],[0,640,360,640],[360,640,360,640]];
  return[[0,0,360,640],[360,0,360,640],[0,640,360,640],[360,640,360,640]]}
 function draw(){g.fillStyle='#000';g.fillRect(0,0,720,1280);
  cells(items.length).forEach(function(r,i){var m=items[i];if(!m)return;
   var w=m.videoWidth||m.width,h=m.videoHeight||m.height,k=Math.max(r[2]/w,r[3]/h),sw=r[2]/k,sh=r[3]/k;
   g.drawImage(m,(w-sw)/2,(h-sh)/2,sw,sh,r[0]+4,r[1]+4,r[2]-8,r[3]-8)})}
 var timer=setInterval(draw,33);
 function close(){clearInterval(timer);items.forEach(function(m){if(m.pause)m.pause()});o.remove()}
 inp.onchange=function(){var f=inp.files[0];inp.value='';if(!f||items.length>=4)return;
  var url=URL.createObjectURL(f);
  if(f.type.indexOf('video')===0){var v=document.createElement('video');v.src=url;v.muted=v.loop=v.playsInline=true;v.onloadeddata=function(){v.play();items.push(v)}}
  else{var i=new Image();i.onload=function(){items.push(i)};i.src=url}};
 var make=btn(en('✓ Tengeneza video','✓ Make video'),async function(){
  if(busy)return;if(items.length<2){toast(en('Weka picha au video 2 hadi 4','Add 2 to 4 photos or videos'));return}
  busy=true;
  var sec=Math.min(15,Math.max.apply(null,items.map(function(m){return isFinite(m.duration)?m.duration:8})));
  items.forEach(function(m){if(m.play){m.currentTime=0;m.play()}});
  var rec=new MediaRecorder(c.captureStream(30),{videoBitsPerSecond:2500000}),parts=[];
  rec.ondataavailable=function(e){if(e.data.size)parts.push(e.data)};
  rec.onstop=function(){var b=new Blob(parts,{type:rec.mimeType||'video/webm'});close();openEditor(URL.createObjectURL(b),b,'none',sec)};
  rec.start(500);var t0=Date.now(),p=setInterval(function(){var x=(Date.now()-t0)/(sec*1000);make.textContent='⏳ '+Math.min(99,Math.round(x*100))+'%';if(x>=1){clearInterval(p);rec.stop()}},200)},'lime');
 o.append(c,btn(en('➕ Ongeza picha/video','➕ Add photo/video'),function(){inp.click()}),
  btn(en('🔲 Badili mpangilio','🔲 Change layout'),function(){side=!side}),
  btn(en('↩ Ondoa ya mwisho','↩ Remove last'),function(){var m=items.pop();if(m&&m.pause)m.pause()}),make,btn(en('Funga','Close'),function(){if(!busy)close()}),inp)}
var up=$('up');
if(up)up.parentNode.insertBefore(btn('🧩 Collage',function(){need(function(){var s=up.closest('.open');if(s)s.classList.remove('open');collage()})},'lime'),up);

/* ---- invite kwenye live ---- */
var watching='';
var watch=KUZ_LIVE.watch;KUZ_LIVE.watch=function(u){watching=u;return watch.apply(this,arguments)};
function hosting(){return $('cam').classList.contains('islive')}
function invite(){
 var who=hosting()?S.me:watching,link=location.origin+location.pathname+'?live='+encodeURIComponent(who);
 var text='🔴 @'+who+en(' yuko live kwenye KUZ: ',' is live on KUZ: ')+link;
 var o=sheet();o.style.background='rgba(16,11,31,.97)';
 var h=document.createElement('h3');h.textContent=en('Alika kwenye live','Invite to this live');o.appendChild(h);
 var wa=document.createElement('a');wa.className='btn lime';wa.textContent='WhatsApp';wa.href='https://wa.me/?text='+encodeURIComponent(text);wa.target='_blank';wa.style.cssText='display:block;text-align:center;margin-top:8px;text-decoration:none';
 o.append(wa,btn(en('Share sehemu nyingine','Share elsewhere'),function(){
  if(window.KuzAndroid&&KuzAndroid.share)KuzAndroid.share(text);else if(navigator.share)navigator.share({text:text}).catch(function(){});else navigator.clipboard.writeText(text).then(function(){toast('Link copied')})}));
 var me=S.me;
 Object.keys(S.follows).filter(function(k){return me&&k.indexOf(me+'|')===0&&S.follows[k]}).slice(0,20).forEach(function(k){
  var n=k.slice(me.length+1),b=btn('💬 @'+n,async function(){b.disabled=true;try{await KUZ.sendMsg(n,text);b.textContent='✓ @'+n}catch(e){b.disabled=false;toast(KUZ.errMsg(e))}});o.appendChild(b)});
 o.appendChild(btn(en('Funga','Close'),function(){o.remove()}))}
var fab=document.createElement('button');fab.className='btn lime';fab.textContent='👥 Invite';
fab.style.cssText='position:fixed;right:12px;top:70px;z-index:240;display:none';fab.onclick=invite;document.body.appendChild(fab);
setInterval(function(){fab.style.display=hosting()||$('lview').classList.contains('open')?'block':'none'},700);

/* mtu akifungua link ya live */
var u=new URLSearchParams(location.search).get('live');
if(u)setTimeout(function(){KUZ_LIVE.openList();KUZ_LIVE.watch(u)},2500);

/* ubora wa live dhidi ya bando: chagua kabla ya kwenda live */
var q=document.createElement('select');q.className='fld';
[['300000','💧 Bando kidogo / Data saver'],['500000','👌 Safi / Clear'],['1000000','HD (bando zaidi / more data)']].forEach(function(x){q.add(new Option(x[1],x[0]))});
try{q.value=localStorage.getItem('kuz_rate')||'500000'}catch(e){q.value='500000'}
function rate(){window.KUZ_LIVE_RATE=+q.value;try{localStorage.setItem('kuz_rate',q.value)}catch(e){}}
q.onchange=rate;rate();
var lc=$('lcin');if(lc)lc.parentNode.insertBefore(q,lc);
setInterval(function(){q.style.display=lc&&lc.offsetParent?'block':'none'},500);
})();
