/* KUZ ⇄ Supabase sync layer.
   Keeps the app's in-memory state `S` (same shape as before) but loads it from Supabase,
   writes every action to Supabase, and listens to Realtime so all phones see the same data. */
(function(){
'use strict';
var C=window.KUZ_CONFIG||{};
var KUZ=window.KUZ={ready:false,uid:null};
KUZ.misconfigured=!window.supabase||!C.url||!C.anon||/YOUR/.test(C.url+C.anon);
if(KUZ.misconfigured)console.error('KUZ: jaza kuz-config.js (SUPABASE URL + ANON KEY)');
var sb=KUZ.sb=KUZ.misconfigured?null:window.supabase.createClient(C.url,C.anon);
function noop(){}
function say(m){try{toast(m)}catch(e){}}
function errMsg(e){
 var m=(e&&e.message)||String(e),map={insufficient_coins:'Coins hazitoshi',need_ref:'Weka namba ya muamala',
 already_verified:'Umeshathibitishwa ✓',already_pending:'Wait for MSAKUZI PAYMENT APPROVAL',bad_pack:'Kifurushi hakipo',
 forbidden:'Huruhusiwi',not_allowed:'Akaunti haiwezi kufanya hivi (imesimamishwa?)',nothing_to_cash:'Hakuna zawadi za cash out',
 bad_rate:'Kiwango si sahihi','maximum allowed size':'Video ni kubwa mno, ikate iwe fupi','row-level security':'Huruhusiwi kufanya hivi (ingia tena?)'};
 for(var k in map)if(m.indexOf(k)>=0)return map[k];
 return m}
KUZ.errMsg=errMsg;
function pub(bucket,path){return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl}
function vid(v){return{id:v.id,m:v.music||'',u:v.username,t:v.caption||'',src:pub('videos',v.storage_path),path:v.storage_path,l:0,ts:Date.parse(v.created_at),views:Number(v.views)||0,fx:v.fx||'none',a:Number(v.t_start)||0,b:(v.t_end==null?null:Number(v.t_end)),status:!!v.is_status,nocom:v.allow_comments===false}}

/* username -> fake e-mail (hex keeps any unicode name valid). Users never see it. */
KUZ.email=function(u){return 'u'+Array.prototype.map.call(new TextEncoder().encode(u),function(b){return ('0'+b.toString(16)).slice(-2)}).join('')+'@users.kuz-app.com'};

/* paginated read (PostgREST returns max 1000 rows per request) */
async function all(table,sel,order,flt){
 var out=[],from=0,step=1000;
 for(;;){
  var q=sb.from(table).select(sel).range(from,from+step-1);if(order)q=q.order(order);if(flt)q=flt(q);
  var r=await q;if(r.error)throw r.error;out=out.concat(r.data);if(r.data.length<step)break;from+=step}
 return out}

/* ---------- LOAD ---------- */
async function pullProfiles(){
 var P=await all('profiles','username,avatar_url,verified,banned','created_at');
 S.users={};S.verified={};S.avatars={};S.banned={};
 P.forEach(function(p){S.users[p.username]={};if(p.verified)S.verified[p.username]=1;if(p.avatar_url)S.avatars[p.username]=p.avatar_url;if(p.banned)S.banned[p.username]=true});
 if(S.me&&S.banned[S.me])forceOut('Akaunti yako imesimamishwa na admin')}
async function pullPublic(){
 var VNEW='id,username,caption,music,storage_path,created_at,views,fx,t_start,t_end,is_status,allow_comments',VOLD='id,username,caption,music,storage_path,created_at',V;
 try{V=await all('videos',VNEW,'created_at')}catch(e){V=await all('videos',VOLD,'created_at')}
 window.mine=V.reverse().map(vid);
 async function safe(f){try{await f()}catch(e){console.warn('pull:',e)}}
 await safe(pullProfiles);
 await safe(async function(){(await all('like_boosts','video_id,n')).forEach(function(r){var it=window.mine.filter(function(m){return String(m.id)===r.video_id})[0];if(it)it.l=Number(r.n)||0})});
 await safe(async function(){var st=await sb.from('settings').select('rate').eq('id',1).maybeSingle();if(st.data)S.rate=st.data.rate});
 await safe(async function(){S.likes={};(await all('likes','username,video_id','created_at')).forEach(function(r){S.likes[r.username+'|'+r.video_id]=true})});
 await safe(async function(){S.follows={};(await all('follows','follower,followee','created_at')).forEach(function(r){S.follows[r.follower+'|'+r.followee]=true})});
 await safe(async function(){S.comments={};(await all('comments','id,video_id,username,body','id')).forEach(function(r){(S.comments[r.video_id]=S.comments[r.video_id]||[]).push({id:r.id,u:r.username,t:r.body})})});
 S.views=S.views||{}}
function addMsg(m){
 var me=S.me;if(m.kind==='mention'&&m.sender===me)return;
 var other=m.sender===me?m.receiver:m.sender,k=me+'|'+other;
 (S.msgs[k]=S.msgs[k]||[]).push({id:m.id,f:m.sender===me?'me':'them',t:m.body})}
async function pullMsgs(){
 var a=await all('messages','id,sender,receiver,body,kind','id',function(q){return q.eq('sender',S.me)});
 var b=await all('messages','id,sender,receiver,body,kind','id',function(q){return q.eq('receiver',S.me)});
 S.msgs={};a.concat(b).sort(function(x,y){return x.id-y.id}).forEach(function(m,i,arr){if(i&&arr[i-1].id===m.id)return;addMsg(m)})}
async function pullRecv(){
 var r=await sb.from('gifts_received').select('id,from_user,gift_key,status,request_id,created_at').eq('to_user',S.me).order('id');
 S.recv={};S.recv[S.me]=(r.data||[]).map(function(g){return{id:g.id,k:g.gift_key,from:g.from_user,ts:Date.parse(g.created_at),st:g.status,rid:g.request_id}})}
async function pullPay(){
 var r=await sb.from('payments').select('*').order('id',{ascending:false}).limit(500);
 S.pay=(r.data||[]).reverse().map(function(p){return{id:p.id,u:p.username,type:p.type,key:p.key,e:p.emoji,label:p.label,tsh:p.tsh,usd:+p.usd,coins:p.coins,ref:p.ref,st:p.status,ts:Date.parse(p.created_at)}})}
async function pullWallet(){
 var w=await sb.from('wallets').select('coins').eq('username',S.me).maybeSingle();S.coins[S.me]=w.data?w.data.coins:0}
async function pullPrivate(){if(!S.me)return;await Promise.all([pullWallet(),pullMsgs(),pullRecv(),pullPay()])}
function resetPrivate(){S.me=null;S.isAdmin=false;KUZ.uid=null;S.msgs={};S.coins={};S.recv={};S.pay=[]}

async function setUser(user){
 if(!user){resetPrivate();return}
 var p=await sb.from('profiles').select('username,banned').eq('id',user.id).maybeSingle();
 KUZ.dbg=p.error?('kusoma profile: '+p.error.message+(p.error.code?' ['+p.error.code+']':'')):(p.data?'':'profile haipo kwa akaunti hii (id '+String(user.id).slice(0,8)+')');
 if(p.error){
  var c='';try{c=localStorage.getItem('kuz_me_'+user.id)||''}catch(e){}
  if(!c){say('Mtandao unasumbua, fungua app tena');return}
  p={data:{username:c,banned:false}}}
 if(!p.data||p.data.banned){KUZ.banned=!!(p.data&&p.data.banned);await sb.auth.signOut();resetPrivate();return}
 KUZ.uid=user.id;S.me=p.data.username;KUZ.banned=false;
 try{localStorage.setItem('kuz_me_'+user.id,S.me)}catch(e){}
 var a=await sb.rpc('am_i_admin');S.isAdmin=!!a.data;
 await pullPrivate();subPrivate()}

function forceOut(msg){
 if(!S.me)return;resetPrivate();sb.auth.signOut().then(noop,noop);
 try{closeAll();renderFeed();open_('auth')}catch(e){}say(msg||'Umetolewa')}

/* ---------- AUTH ---------- */
KUZ.auth=async function(mode,u,p){
 if(KUZ.misconfigured)return{err:'⚠️ Jaza kuz-config.js kwanza'};
 try{
  var em=KUZ.email(u);
  if(mode===2){
   var av=await sb.rpc('username_available',{p_username:u});
   if(av.error)return{err:errMsg(av.error)};
   if(!av.data)return{err:'e4'};
   var r=await sb.auth.signUp({email:em,password:p,options:{data:{username:u}}});
   if(r.error){var sm=r.error.message||'';
    if(/already registered|already exists/i.test(sm))return{err:'Jina hili tayari lina akaunti. Gusa "Ingia" na utumie nenosiri ulilotumia.'};
    if(/invalid_username/i.test(sm))return{err:'e4'};
    return{err:'Supabase: '+sm}}
   if(!r.data.session)return{err:'Supabase: zima "Confirm email" (Authentication → Sign In / Providers → Email)'}
  }else{
   var r2=await sb.auth.signInWithPassword({email:em,password:p});
   if(r2.error){sb.rpc('log_failed_login',{p_username:u}).then(noop,noop);var lm=r2.error.message||'';
    if(/not confirmed/i.test(lm))return{err:'Akaunti haijathibitishwa. Admin: run SQL ya "confirm" kwenye Supabase.'};
    if(/invalid login/i.test(lm))return{err:'e5'};
    return{err:'Supabase: '+lm}}
  }
  var g=await sb.auth.getUser();await setUser(g.data&&g.data.user);
  if(!S.me)return{err:KUZ.banned?'Akaunti hii imesimamishwa na admin. Wasiliana na support.':('Umeingia lakini '+(KUZ.dbg||'profile haisomeki'))};
  S.users[S.me]=S.users[S.me]||{};
  return{ok:1}
 }catch(e){return{err:errMsg(e)}}};
KUZ.signOut=async function(){try{await sb.auth.signOut()}catch(e){}resetPrivate();subPrivate()};

/* ---------- WRITES (optimistic, rolled back on error) ---------- */
KUZ.log=function(ty,d){
 if(!S.me||!sb)return Promise.resolve();
 return sb.from('activity_log').insert({username:S.me,type:ty,detail:String(d||'').slice(0,500),device:navigator.userAgent}).then(noop,noop)};
KUZ.beat=function(){if(S.me&&sb)sb.rpc('beat').then(noop,noop)};
KUZ.like=function(id,on){
 var k=S.me+'|'+id;S.likes[k]=!!on;
 var p=on?sb.from('likes').insert({username:S.me,video_id:id}):sb.from('likes').delete().eq('username',S.me).eq('video_id',id);
 p.then(function(r){if(r.error&&r.error.code!=='23505'){S.likes[k]=!on;say(errMsg(r.error));ui('counts')}})};
KUZ.follow=function(u,on){
 var k=S.me+'|'+u;S.follows[k]=!!on;
 var p=on?sb.from('follows').insert({follower:S.me,followee:u}):sb.from('follows').delete().eq('follower',S.me).eq('followee',u);
 p.then(function(r){if(r.error&&r.error.code!=='23505'){S.follows[k]=!on;say(errMsg(r.error));ui('counts')}})};
KUZ.dev=function(){var k='kuz_dev',v='';try{v=localStorage.getItem(k)||''}catch(e){}
 if(!v||v.length<8){v='d'+Math.random().toString(36).slice(2,12)+Date.now().toString(36);try{localStorage.setItem(k,v)}catch(e){}}return v};
KUZ.view=function(id){
 return sb.rpc('record_view',{p_video:id,p_viewer:KUZ.dev()}).then(function(r){
  if(r.error||r.data==null)return;
  var n=Number(r.data);if(!isFinite(n))return;
  var it=(window.mine||[]).filter(function(m){return m.id===id})[0];
  if(it&&n>(it.views||0)){it.views=n;ui('counts')}},noop)};
KUZ.comment=function(vidId,text){
 var item={u:S.me,t:text};(S.comments[vidId]=S.comments[vidId]||[]).push(item);
 sb.from('comments').insert({video_id:vidId,username:S.me,body:text}).select('id').single().then(function(r){
  if(r.error){S.comments[vidId]=S.comments[vidId].filter(function(c){return c!==item});say(errMsg(r.error));ui('counts')}else item.id=r.data.id})};
KUZ.sendMsg=function(to,text,kind){
 var item={f:'me',t:text};
 if(kind!=='mention'){var k=S.me+'|'+to;(S.msgs[k]=S.msgs[k]||[]).push(item)}
 sb.from('messages').insert({sender:S.me,receiver:to,body:text,kind:kind||'dm'}).then(function(r){
  if(r.error){if(item){var k2=S.me+'|'+to;S.msgs[k2]=(S.msgs[k2]||[]).filter(function(m){return m!==item})}say(errMsg(r.error));ui('chat')}})};

KUZ.uploadVideo=async function(id,blob,meta){
 try{
  var ct=((blob.type||'video/webm').split(';')[0])||'video/webm',ext=/mp4/.test(ct)?'mp4':/quicktime/.test(ct)?'mov':'webm',path=KUZ.uid+'/'+id+'.'+ext;
  var up=await sb.storage.from('videos').upload(path,blob,{contentType:ct,cacheControl:'31536000'});
  if(up.error)throw up.error;
  var row={id:id,username:S.me,caption:meta.t,music:meta.m,storage_path:path,size_bytes:blob.size},row2;Object.assign(row,window.postOpts||{});row2=Object.assign({},row);
  if(meta.fx&&meta.fx!=='none')row2.fx=meta.fx;
  if(meta.a>0)row2.t_start=meta.a;
  if(meta.b>0)row2.t_end=meta.b;
  var ins=await sb.from('videos').insert(row2);
  if(ins.error&&(row2.fx||row2.t_start||row2.t_end)&&/column|schema cache|PGRST204|42703/i.test((ins.error.message||'')+(ins.error.code||''))){
   ins=await sb.from('videos').insert(row);say('Video imepakiwa bila filter/trim (admin: run SQL ya upgrade).')}
  if(ins.error){await sb.storage.from('videos').remove([path]);throw ins.error}
  var it=window.mine.filter(function(m){return m.id===id})[0];if(it)it.path=path;
  return true
 }catch(e){say('Video haikupakiwa: '+errMsg(e));return false}};
KUZ.delVideo=async function(id){
 try{
  var it=window.mine.filter(function(m){return m.id===id})[0];
  if(it&&it.path)await sb.storage.from('videos').remove([it.path]);
  var r=await sb.from('videos').delete().eq('id',id);if(r.error)throw r.error;return true
 }catch(e){say(errMsg(e));return false}};
KUZ.setAvatar=function(f){
 return new Promise(function(res,rej){
  var im=new Image();im.onload=function(){var c=document.createElement('canvas');c.width=c.height=256;var m=Math.min(im.width,im.height);
   c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,256,256);c.toBlob(function(b){res(b)},'image/jpeg',.8)};
  im.onerror=rej;im.src=URL.createObjectURL(f)
 }).then(async function(b){
  var path=KUZ.uid+'/'+Date.now()+'.jpg',up=await sb.storage.from('avatars').upload(path,b,{contentType:'image/jpeg'});
  if(up.error)throw up.error;
  var url=pub('avatars',path),r=await sb.rpc('set_avatar',{p_url:url});if(r.error)throw r.error;
  S.avatars[S.me]=url;return true
 }).catch(function(e){say(errMsg(e));return false})};

KUZ.sendGift=async function(to,key){
 var r=await sb.rpc('send_gift',{p_to:to||'',p_key:key});
 if(r.error){say(errMsg(r.error));return false}S.coins[S.me]=r.data;return true};
KUZ.submitPay=async function(it,ref){
 var r=await sb.rpc('submit_payment',{p_type:it.type,p_tsh:it.tsh,p_ref:ref});
 if(r.error){say(errMsg(r.error));return false}await pullPay();return true};
KUZ.cashout=async function(){
 var r=await sb.rpc('request_cashout');if(r.error){say(errMsg(r.error));return null}
 await Promise.all([pullRecv(),pullPay()]);return +r.data};
KUZ.decide=async function(id,ok){
 var r=await sb.rpc('admin_decide_payment',{p_id:id,p_ok:!!ok});if(r.error){say(errMsg(r.error));return false}
 await Promise.all([pullPay(),pullProfiles()]);return true};
KUZ.setRate=async function(n){
 var r=await sb.rpc('admin_set_rate',{p_rate:n});if(r.error){say(errMsg(r.error));return false}S.rate=n;return true};

/* ---------- REALTIME ---------- */
var uiT,uiK={};
function ui(k){
 uiK[k]=1;clearTimeout(uiT);
 uiT=setTimeout(function(){
  var f=uiK;uiK={};
  try{
   if(f.feed&&!$('cam').classList.contains('open')&&!document.querySelector('.sheet.open:not(#com):not(#chat)'))renderKeep(document.body);
   else updateCounts();
   if($('com').classList.contains('open')&&window.curClip)drawCom();
   if($('chat').classList.contains('open')&&f.chat)drawChat();
   if(f.private){if($('prof').classList.contains('open')&&S.me&&!window.viewUser)showProfile();if($('gifts').classList.contains('open')&&S.me)openGifts();if($('adm').classList.contains('open'))drawAdmin()}
  }catch(e){}
 },350)}
function updateCounts(){
 if(!window.feed)return;
 Array.prototype.forEach.call(feed.children,function(d){
  var c=d._c;if(!c)return;
  var lk=d.querySelector('.lk'),ln=d.querySelector('.ln'),cm=d.querySelector('.cm'),fo=d.querySelector('.fol');
  if(ln)ln.textContent=fmt(c.l+likeN(c.id));
  var vw=d.querySelector('.vw');if(vw&&vw.lastChild)vw.lastChild.textContent=fmt(c.views||0);
  if(lk)lk.classList.toggle('on',!!S.likes[S.me+'|'+c.id]);
  if(cm&&cm.lastChild)cm.lastChild.textContent=(c.cm||0)+cc(c.id);
  if(fo){var on=!!S.follows[S.me+'|'+c.u];fo.classList.toggle('done',on);var i=fo.querySelector('i');if(i)i.textContent=on?'✓':'+'}})}
function onChange(t,p){
 var n=p.new||{},o=p.old||{},ev=p.eventType;
 if(t==='likes'){var k=(n.username||o.username)+'|'+(n.video_id||o.video_id);if(ev==='DELETE')delete S.likes[k];else S.likes[k]=true;ui('counts')}
 else if(t==='follows'){var f=(n.follower||o.follower)+'|'+(n.followee||o.followee);if(ev==='DELETE')delete S.follows[f];else S.follows[f]=true;ui('counts')}
 else if(t==='video_views'){if(ev==='INSERT'){(S.views[n.video_id]=S.views[n.video_id]||{})[n.username]=Date.parse(n.created_at)}}
 else if(t==='comments'){
  if(ev==='INSERT'){if(n.username===S.me)return;(S.comments[n.video_id]=S.comments[n.video_id]||[]).push({id:n.id,u:n.username,t:n.body})}
  else if(ev==='DELETE'){Object.keys(S.comments).forEach(function(v){S.comments[v]=S.comments[v].filter(function(c){return c.id!==o.id})})}
  ui('counts')}
 else if(t==='videos'){
  if(ev==='INSERT'){if(window.mine.some(function(m){return m.id===n.id}))return;window.mine.unshift(vid(n));ui('feed')}
  else if(ev==='DELETE'){window.mine=window.mine.filter(function(m){return m.id!==o.id});ui('feed')}
  else if(ev==='UPDATE'){var it2=window.mine.filter(function(m){return m.id===n.id})[0];if(it2&&n.views!=null&&Number(n.views)>(it2.views||0)){it2.views=Number(n.views);ui('counts')}}}
 else if(t==='profiles'){pullProfiles().then(function(){ui('feed')},noop)}
 else if(t==='settings'){if(n.rate)S.rate=n.rate;ui('private')}
 else if(t==='messages'){if(ev==='INSERT'&&n.receiver===S.me&&n.sender!==S.me){addMsg(n);say('💬 @'+n.sender);ui('chat')}}
 else if(t==='wallets'){if(n.username===S.me){S.coins[S.me]=n.coins;ui('private')}}
 else if(t==='payments'){pullPay().then(function(){ui('private')},noop);
  if(ev==='UPDATE'&&n.username===S.me&&n.status!=='pending')say(n.status==='ok'?'✓ Malipo yamekubaliwa: '+n.label:'✕ Malipo yamekataliwa: '+n.label)}
 else if(t==='gifts_received'){if(ev==='INSERT'&&n.to_user===S.me){say('🎁 Umepokea zawadi kutoka @'+n.from_user)}pullRecv().then(function(){ui('private')},noop)}
}
var chPub=null,chPriv=null;
function subPublic(){
 chPub=sb.channel('kuz-public');
 ['likes','comments','follows','videos','profiles','settings'].forEach(function(t){chPub.on('postgres_changes',{event:'*',schema:'public',table:t},function(p){onChange(t,p)})});
 chPub.subscribe()}
function subPrivate(){
 if(chPriv){sb.removeChannel(chPriv);chPriv=null}
 if(!S.me)return;
 chPriv=sb.channel('kuz-private-'+S.me);
 ['messages','wallets','payments','gifts_received'].forEach(function(t){chPriv.on('postgres_changes',{event:'*',schema:'public',table:t},function(p){onChange(t,p)})});
 chPriv.subscribe()}

KUZ.boot=async function(){
 if(KUZ.misconfigured){say('⚠️ Jaza kuz-config.js (URL + anon key)');return}
 function fail(e){console.error(e);say('Tatizo la mtandao/Supabase: '+errMsg(e))}
 try{
  var s=await sb.auth.getSession();if(s.data&&s.data.session){KUZ.hasSession=true;await setUser(s.data.session.user)}
 }catch(e){fail(e)}
 try{await pullPublic()}catch(e){fail(e)}
 sb.auth.onAuthStateChange(function(ev){if(ev==='SIGNED_OUT'&&S.me)forceOut('Umetolewa. Ingia tena.')});
 subPublic();KUZ.ready=true;
 if(S.me){KUZ.log('app_open');KUZ.beat()}};
})();
