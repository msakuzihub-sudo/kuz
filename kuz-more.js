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
})();
