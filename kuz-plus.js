(function(){
var $=function(i){return document.getElementById(i)},only=null,seen={};
try{seen=JSON.parse(localStorage.getItem('kuz_seen'))||{}}catch(e){}
var old=Object.assign({},seen),fol=function(u){return !!S.follows[S.me+'|'+u]};
/* video za uliowafollow ambazo hujaona zinakuja kwanza; au za mtu mmoja tu */
var vis0=window.vis;
window.vis=function(){
 var l=vis0();
 if(only)return l.filter(function(c){return c.u===only});
 var score=function(c){return c.src&&fol(c.u)&&!old[c.id]?1:0};
 return l.slice().sort(function(a,b){return score(b)-score(a)})};
var io=new IntersectionObserver(function(es){es.forEach(function(e){
 var c=e.target._c;if(!e.isIntersecting||!c)return;
 seen[c.id]=1;try{localStorage.setItem('kuz_seen',JSON.stringify(seen))}catch(x){}})},{threshold:.7});
function watch(){Array.prototype.forEach.call(feed.children,function(d){
 io.observe(d);var side=d.querySelector('.side');
 if(!d._c||!d._c.src||!side||side.querySelector('.rep'))return;
 var b=document.createElement('button');b.className='rep';b.innerHTML='<span class="ic">🚩</span>Ripoti';
 b.onclick=function(){form('Kwa nini unaripoti video hii?','RIPOTI video '+d._c.id+' (@'+d._c.u+'): ')};side.appendChild(b)})}
new MutationObserver(watch).observe(feed,{childList:true});watch();

/* scroll video za mtu husika tu */
var pill=document.createElement('button');pill.className='btn lime';
pill.style.cssText='position:fixed;top:60px;left:12px;z-index:30;display:none';document.body.appendChild(pill);
function leave(){only=null;pill.style.display='none';renderFeed()}
pill.onclick=leave;
var play=window.playMine;
window.playMine=function(id){
 var m=mine.filter(function(x){return x.id===id})[0];
 if(m){only=m.u;pill.textContent='✕ Video za @'+m.u;pill.style.display='block'}
 play(id)};
document.addEventListener('click',function(e){if(only&&e.target.closest('nav'))leave()},true);

/* page ya maoni */
function form(title,prefix){need(function(){
 var o=document.createElement('div');
 o.style.cssText='position:fixed;inset:0;z-index:300;background:#100b1f;color:#fff;padding:24px';
 o.innerHTML='<h2></h2><textarea class="fld" rows="6" maxlength="800" style="width:100%;margin:12px 0"></textarea><button class="btn lime" style="width:100%">Tuma</button><button class="btn" style="width:100%;margin-top:8px">Funga</button>';
 o.querySelector('h2').textContent=title;document.body.appendChild(o);
 var b=o.querySelectorAll('button');b[1].onclick=function(){o.remove()};
 b[0].onclick=async function(){
  var v=o.querySelector('textarea').value.trim();if(!v)return;b[0].disabled=true;
  var r=await KUZ.sb.from('feedback').insert({username:S.me,body:(prefix||'')+v});
  if(r.error){b[0].disabled=false;toast(KUZ.errMsg(r.error));return}
  o.remove();toast('✓ Asante, tumepokea')}})}
function add(label,fn){var b=document.createElement('button');b.className='btn';b.textContent=label;b.style.cssText='width:100%;margin:8px 0';b.onclick=fn;$('profb').appendChild(b)}
var prof=window.showProfile;
window.showProfile=function(){prof.apply(this,arguments);if(S.me)add('✍️ Toa maoni',function(){form('Maoni yako kwa KUZ')})};
var user=window.showUser;
window.showUser=function(u){user(u);if(u!==S.me&&fol(u))add('💬 Chat',function(){close_('prof');openChat(u)})};

/* notification: ujumbe mpya na video mpya za uliowafollow */
var known=null;
setInterval(function(){
 if(!S.me){known=null;return}
 var now={};
 Object.keys(S.msgs).forEach(function(k){if(k.indexOf(S.me+'|')===0)S.msgs[k].forEach(function(m){
  if(m.f==='them'&&m.id)now['m'+m.id]=['Ujumbe kutoka @'+k.slice(S.me.length+1),m.t]})});
 mine.forEach(function(v){if(fol(v.u))now['v'+v.id]=['Video mpya','@'+v.u+' ameweka video']});
 if(known)Object.keys(now).filter(function(k){return !known[k]}).slice(0,3).forEach(function(k){
  if(window.KuzAndroid)KuzAndroid.notify(now[k][0],now[k][1]);else toast(now[k][0])});
 known=Object.assign(known||{},now)},8000);
})();
