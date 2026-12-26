(function(){
var APP=location.origin+location.pathname;
var st=document.createElement('style');st.textContent='.wm{position:absolute;left:12px;top:45%;font-weight:800;color:#fff;opacity:.6;text-shadow:0 1px 4px #000;pointer-events:none;z-index:3}.clip{-webkit-touch-callout:none;user-select:none}';document.head.appendChild(st);
/* watermark juu ya kila video iliyopakiwa */
function mark(){Array.prototype.forEach.call(feed.children,function(d){
 if(!d._c||!d._c.src||d.querySelector('.wm'))return;
 var w=document.createElement('div');w.className='wm';w.textContent='KUZ @'+d._c.u;d.appendChild(w)})}
new MutationObserver(mark).observe(feed,{childList:true});mark();

function share(text){
 if(window.KuzAndroid&&KuzAndroid.share)KuzAndroid.share(text);
 else if(navigator.share)navigator.share({text:text}).catch(function(){});
 else navigator.clipboard.writeText(text).then(function(){toast('Link copied')})}

async function record(c,ac){
 var vd=document.createElement('video');var res=await fetch(c.src);if(!res.ok)throw new Error(res.status);
 var total=+res.headers.get('content-length')||0,got=0,parts0=[],rd=res.body.getReader();
 for(;;){var x=await rd.read();if(x.done)break;parts0.push(x.value);got+=x.value.length;if(total)pct('Inapakua',got/total)}
 var local=URL.createObjectURL(new Blob(parts0,{type:res.headers.get('content-type')||'video/mp4'}));vd.src=local;vd.preload='auto';vd.playsInline=true;
 await new Promise(function(ok,no){vd.onloadeddata=ok;vd.onerror=no});
 var cv=document.createElement('canvas');var k=Math.min(1,720/vd.videoWidth);cv.width=Math.round(vd.videoWidth*k/2)*2;cv.height=Math.round(vd.videoHeight*k/2)*2;
 var g=cv.getContext('2d'),out=ac.createMediaStreamDestination(),size=Math.round(cv.width/18);
 ac.createMediaElementSource(vd).connect(out);
 function draw(){g.drawImage(vd,0,0,cv.width,cv.height);g.font='bold '+size+'px sans-serif';g.fillStyle='rgba(255,255,255,.7)';g.shadowColor='#000';g.shadowBlur=6;g.fillText('KUZ @'+c.u,size,cv.height*(vd.currentTime%8<4?.12:.85));g.shadowBlur=0}
 var rec=new MediaRecorder(new MediaStream(cv.captureStream(30).getVideoTracks().concat(out.stream.getAudioTracks())),Object.assign({videoBitsPerSecond:2500000},MediaRecorder.isTypeSupported('video/mp4')?{mimeType:'video/mp4'}:{})),parts=[];
 rec.ondataavailable=function(e){if(e.data.size)parts.push(e.data)};
 var done=new Promise(function(ok){rec.onstop=ok});
 await ac.resume();await vd.play();draw();rec.start();
 await new Promise(function(ok){(function f(){if(vd.ended)return ok();draw();pct('Inaweka watermark',vd.currentTime/(vd.duration||1));requestAnimationFrame(f)})()});
 rec.stop();await done;URL.revokeObjectURL(local);return new Blob(parts,{type:rec.mimeType||'video/webm'})}

async function save(blob,name){
 if(window.KuzAndroid&&KuzAndroid.startSave){
  if(!KuzAndroid.startSave(name,blob.type.split(';')[0]))throw new Error('save');
  for(var i=0;i<blob.size;i+=393216){
   var b64=await new Promise(function(ok){var r=new FileReader();r.onload=function(){ok(r.result.split(',')[1])};r.readAsDataURL(blob.slice(i,i+393216))});
   KuzAndroid.chunk(b64)}
  KuzAndroid.endSave()}
 else{var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('✓ Downloaded')}}

var busy=false,bar=document.createElement('div');
bar.style.cssText='position:fixed;left:16px;right:16px;top:40%;z-index:400;background:#181820;color:#fff;padding:14px;border-radius:12px;text-align:center';
function pct(t,v){if(!bar.isConnected)document.body.appendChild(bar);bar.textContent=t+' '+Math.min(100,Math.round(v*100))+'%'}
async function download(c){
 if(!c.src){toast('This clip cannot be downloaded');return}
 if(busy)return;busy=true;var ac=new AudioContext();
 toast('Preparing download, stay on this screen…');
 try{var b=await record(c,ac);await save(b,'KUZ_'+Date.now()+(b.type.indexOf('mp4')>=0?'.mp4':'.webm'))}
 catch(e){console.error(e);toast('Download failed')}
 busy=false;ac.close();bar.remove()}

var inside=window.openShare;
function menu(c){
 if(document.getElementById('kmenu'))return;
 var o=document.createElement('div');o.id='kmenu';o.style.cssText='position:fixed;inset:0;z-index:250;background:rgba(0,0,0,.5);display:flex;flex-direction:column;justify-content:flex-end;padding:16px';
 [['⬇️ Download',function(){download(c)}],['↗️ Share',function(){share('@'+c.u+' on KUZ: '+APP)}],['👥 Invite friends',function(){share('Join me on KUZ: '+APP)}],['💬 Send inside KUZ',function(){inside(c)}],['Close',function(){}]].forEach(function(x){
  var b=document.createElement('button');b.className='btn';b.textContent=x[0];b.style.cssText='width:100%;margin-top:8px';
  b.onclick=function(){o.remove();x[1]()};o.appendChild(b)});
 o.onclick=function(e){if(e.target===o)o.remove()};document.body.appendChild(o)}
window.openShare=menu;

/* shikilia screen */
var t;function stop(){clearTimeout(t)}
feed.addEventListener('touchstart',function(e){
 var d=e.target.closest('.clip');if(!d||!d._c||e.target.closest('button'))return;
 t=setTimeout(function(){menu(d._c)},600)},{passive:true});
['touchend','touchmove','touchcancel','scroll'].forEach(function(n){feed.addEventListener(n,stop,{passive:true})});
feed.addEventListener('contextmenu',function(e){e.preventDefault()});
})();
