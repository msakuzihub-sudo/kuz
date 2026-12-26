(function(){
var $=function(i){return document.getElementById(i)},boost={},names={},score={},cached={};
var st=document.createElement('style');st.textContent='#feed,.feed{scroll-behavior:smooth;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}';document.head.appendChild(st);

/* telezesha kushoto = profile ya aliyepost */
var x,y,d;
feed.addEventListener('touchstart',function(e){d=e.target.closest('.clip');x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
feed.addEventListener('touchend',function(e){
 var dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
 if(d&&d._c&&d._c.src&&dx<-70&&Math.abs(dy)<60)showUser(d._c.u)},{passive:true});

/* video zinazotazamwa zaidi zinapanda juu */
var vis0=window.vis;
window.vis=function(){
 var l=vis0();
 if(!navigator.onLine)return l.filter(function(c){return cached[c.src]});
 l.forEach(function(c){if(!(c.id in score))score[c.id]=(S.follows[S.me+'|'+c.u]?1e9:0)+(c.views||0)+likeN(c.id)*3});
 return l.slice().sort(function(a,b){return score[b.id]-score[a.id]})};

/* video 3 za kutazama bila data */
if(navigator.serviceWorker)navigator.serviceWorker.register('sw.js').catch(function(){});
async function offline(){
 if(!window.caches)return;
 var c=await caches.open('kuz-vid'),keys=await c.keys();keys.forEach(function(r){cached[r.url]=1});
 if(!navigator.onLine){renderFeed();return}
 if(navigator.connection&&navigator.connection.saveData)return;
 var top=vis().filter(function(v){return v.src&&v.src.indexOf('http')===0}).slice(0,3).map(function(v){return v.src});
 if(!top.length)return;
 for(var i=0;i<top.length;i++){if(cached[top[i]])continue;try{await c.add(new Request(top[i],{mode:'cors'}));cached[top[i]]=1}catch(e){}}
 keys.forEach(function(r){if(top.indexOf(r.url)<0){c.delete(r);delete cached[r.url]}})}
setTimeout(offline,9000);
window.addEventListener('online',function(){KUZ.boot().then(function(){renderFeed();offline()})});
window.addEventListener('offline',offline);

/* followers za nyongeza na jina la kuonyesha */
var fn0=window.followerN;window.followerN=function(u){return fn0(u)+(boost[u]||0)};
async function extra(){
 var r=await KUZ.sb.from('follow_boosts').select('username,n');(r.data||[]).forEach(function(a){boost[a.username]=a.n});
 var p=await KUZ.sb.from('profiles').select('username,display_name').not('display_name','is',null);(p.data||[]).forEach(function(a){names[a.username]=a.display_name});label()}
function label(){Array.prototype.forEach.call(feed.children,function(el){
 var b=el.querySelector('.uname'),c=el._c;if(b&&c&&names[c.u])b.textContent=names[c.u]+' · @'+c.u})}
new MutationObserver(label).observe(feed,{childList:true});setTimeout(extra,1500);
var prof=window.showProfile;
window.showProfile=function(){prof.apply(this,arguments);if(!S.me)return;
 var b=document.createElement('button');b.className='btn';b.style.cssText='width:100%;margin:8px 0';b.textContent='✏️ Badili jina'+(names[S.me]?' ('+names[S.me]+')':'');
 b.onclick=async function(){
  var v=prompt('Jina jipya la kuonyesha',names[S.me]||S.me);if(v===null)return;v=v.trim().slice(0,30);
  var r=await KUZ.sb.rpc('set_display_name',{p_name:v});if(r.error){toast(KUZ.errMsg(r.error));return}
  if(v)names[S.me]=v;else delete names[S.me];label();showProfile()};
 $('profb').appendChild(b)};

/* kata wimbo kwa kuburuta */
var old=$('s0').parentNode;old.style.display='none';
var tr=document.createElement('div');tr.style.cssText='display:none;margin:10px 0';
tr.innerHTML='<b id="tt"></b><canvas id="wv" width="600" height="90" style="width:100%;height:60px;display:block;margin:6px 0"></canvas>▶| <input type="range" id="ra" min="0" step="0.1" style="width:85%"><br>|◀ <input type="range" id="rb" min="0" step="0.1" style="width:85%"><br><button type="button" class="btn lime" id="tp" style="width:100%"></button>';
old.parentNode.insertBefore(tr,old);
var song=null,peaks=[],dur=0,au=new Audio();
function clock(v){return Math.floor(v/60)+':'+('0'+Math.floor(v%60)).slice(-2)}
function paint(){
 var a=+$('ra').value,b=+$('rb').value,g=$('wv').getContext('2d');g.clearRect(0,0,600,90);
 peaks.forEach(function(p,i){var t=i/peaks.length*dur;g.fillStyle=t>=a&&t<=b?'#c6ff3d':'#4a4460';var h=Math.max(3,p*86);g.fillRect(i*5,45-h/2,3,h)});
 $('s0').value=a;$('s1').value=b;
 $('tt').textContent='✂️ '+(L==='sw'?'Kata wimbo: ':'Cut the song: ')+clock(a)+' → '+clock(b);
 $('tp').textContent=au.paused?(L==='sw'?'▶ Sikiliza kipande':'▶ Play this part'):'⏸ Stop'}
function play(){au.currentTime=+$('ra').value;au.play()}
$('tp').onclick=function(){if(au.paused)play();else au.pause()};
au.onplay=au.onpause=paint;au.ontimeupdate=function(){if(au.currentTime>=+$('rb').value)au.pause()};
$('ra').oninput=function(){if(+this.value>+$('rb').value-1)this.value=Math.max(0,+$('rb').value-1);au.pause();paint()};
$('rb').oninput=function(){if(+this.value<+$('ra').value+1)this.value=Math.min(dur,+$('ra').value+1);au.pause();paint()};
$('ra').onchange=$('rb').onchange=play;
setInterval(async function(){
 var f=$('emix').files[0]||null;
 if(!$('edpost').offsetParent)au.pause();
 if(f===song)return;song=f;au.pause();tr.style.display='none';
 if(!f)return;
 try{var ac=new AudioContext(),buf=await ac.decodeAudioData(await f.arrayBuffer());ac.close();if(f!==song)return;
  var data=buf.getChannelData(0),step=Math.floor(data.length/120),max=0.01;peaks=[];
  for(var i=0;i<120;i++){var m=0;for(var j=i*step;j<(i+1)*step;j+=50)m=Math.max(m,Math.abs(data[j]));peaks.push(m);max=Math.max(max,m)}
  peaks=peaks.map(function(p){return p/max});dur=buf.duration;au.src=URL.createObjectURL(f);
  $('ra').max=$('rb').max=dur;$('ra').value=0;$('rb').value=dur;tr.style.display='block';paint()}
 catch(e){old.style.display='block'}},500);

/* admin: followers moja kwa moja kwenye profile */
var user0=window.showUser;
window.showUser=function(u){user0(u);if(!S.isAdmin||u===S.me)return;
 var b=document.createElement('button');b.className='btn';b.style.cssText='width:100%;margin:8px 0';b.textContent='➕ Followers';
 b.onclick=async function(){
  var n=parseInt(prompt('Ongeza followers wangapi?','10'),10);if(!(n>0))return;
  var r=await KUZ.sb.rpc('admin_add_followers',{p_user:u,p_n:n});if(r.error){toast(KUZ.errMsg(r.error));return}
  boost[u]=r.data;showUser(u)};
 $('profb').appendChild(b)};
})();
