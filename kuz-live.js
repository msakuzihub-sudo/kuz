/* KUZ LIVE — real live streaming.
   Video/audio: WebRTC, host -> each viewer (peer-to-peer).
   Signalling, chat, viewer count, "who is live": Supabase Realtime (broadcast + presence).
   No schema change needed. */
(function(){
'use strict';
var C=window.KUZ_CONFIG||{};
var LIVE=window.KUZ_LIVE={};
var sb=window.KUZ&&window.KUZ.sb;
if(!sb||!window.RTCPeerConnection)LIVE.disabled=true;

function $(i){return document.getElementById(i)}
function noop(){}
function tr(sw,en){return (typeof L!=='undefined'&&L==='en')?en:sw}
function say(m){try{toast(m)}catch(e){}}
function hex(u){return Array.prototype.map.call(new TextEncoder().encode(u),function(b){return('0'+b.toString(16)).slice(-2)}).join('')}
function rid(){return Math.random().toString(36).slice(2,10)}
function iceCfg(){
 var s=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}];
 if(C.turn&&C.turn.length)s=s.concat(C.turn);
 return{iceServers:s}}
function desc(d){return{type:d.type,sdp:d.sdp}}
function sendOn(ch,ev,p){try{var r=ch.send({type:'broadcast',event:ev,payload:p});if(r&&r.catch)r.catch(noop)}catch(e){}}
function okUser(u){return typeof S!=='undefined'&&S.users&&S.users[u]}
function addLine(box,u,x,k){
 var b=$(box);if(!b)return;
 var d=document.createElement('div'),s=document.createElement('b');
 s.textContent=(k==='g'?'🎁 ':'')+'@'+u+' ';d.appendChild(s);d.appendChild(document.createTextNode(x));
 b.appendChild(d);while(b.children.length>(box==='lchat'?6:60))b.removeChild(b.firstChild);
 b.scrollTop=b.scrollHeight}

/* ================= LOBBY: who is live now ================= */
var lobby=null,lobbyReady=false,lobbyState={};
function joinLobby(){
 if(lobby)return;
 lobby=sb.channel('kuz-live-lobby',{config:{presence:{key:'p'+rid()}}});
 lobby.on('presence',{event:'sync'},function(){
  var st=lobby.presenceState(),out={};
  Object.keys(st).forEach(function(k){st[k].forEach(function(m){if(m&&m.u)out[m.u]=m})});
  lobbyState=out;renderList()});
 lobby.subscribe(function(s){if(s==='SUBSCRIBED'){lobbyReady=true;if(host)trackHost()}})}
function renderList(){
 var box=$('livelist');if(!box||!$('livel')||!$('livel').classList.contains('open'))return;
 var names=Object.keys(lobbyState).filter(function(u){return !(host&&host.me===u)});
 box.innerHTML='';
 if(!names.length){
  var e=document.createElement('div');e.className='hint';e.style.textAlign='center';e.style.marginTop='40px';
  e.textContent=tr('Hakuna anayerusha live sasa hivi. Wewe anza!','Nobody is live right now. Go live yourself!');box.appendChild(e);return}
 names.forEach(function(u){
  var m=lobbyState[u],r=document.createElement('div');r.className='pc';r.style.cssText='display:flex;align-items:center;gap:10px;cursor:pointer';
  r.setAttribute('data-u',u);
  var dot=document.createElement('span');dot.textContent='🔴';
  var mid=document.createElement('div');mid.style.flex='1';
  var b=document.createElement('b');b.textContent='@'+u;
  var sm=document.createElement('small');sm.style.color='var(--mute)';sm.textContent=m.title||'';
  mid.appendChild(b);mid.appendChild(document.createElement('br'));mid.appendChild(sm);
  var n=document.createElement('span');n.textContent='👁 '+(m.n||0);
  r.appendChild(dot);r.appendChild(mid);r.appendChild(n);
  r.onclick=function(){LIVE.watch(u)};
  box.appendChild(r)})}
LIVE.openList=function(){
 if(LIVE.disabled){say(tr('Live haifanyi kazi kwenye kivinjari hiki','Live is not supported in this browser'));return}
 $('livet').textContent='🔴 Live';$('livego').textContent=tr('🔴 Anza Live','🔴 Go Live');
 joinLobby();renderList()};
window.showLive=function(){open_('livel');LIVE.openList()};

/* ================= HOST ================= */
var host=null;
function trackHost(){
 if(!(lobby&&lobbyReady&&host))return;
 try{var r=lobby.track({u:host.me,title:host.title,n:host.n,ts:host.ts});if(r&&r.catch)r.catch(noop)}catch(e){}}
function closePeer(id){
 if(!host)return;var pc=host.peers[id];if(!pc)return;
 try{pc.onicecandidate=null;pc.onconnectionstatechange=null;pc.close()}catch(e){}
 delete host.peers[id]}
function setBitrate(pc){
 try{pc.getSenders().forEach(function(s){
  if(s.track&&s.track.kind==='video'){
   var p=s.getParameters();if(!p.encodings||!p.encodings.length)p.encodings=[{}];
   p.encodings[0].maxBitrate=window.KUZ_LIVE_RATE||500000;p.encodings[0].maxFramerate=24;p.degradationPreference='maintain-resolution';s.setParameters(p).catch(noop)}})}catch(e){}}
function hostJoin(p){
 if(!host||!p||!p.v)return;
 if(host.peers[p.v])closePeer(p.v);
 if(Object.keys(host.peers).length>=(C.maxViewers||8)){sendOn(host.room,'full',{to:p.v});return}
 var pc=new RTCPeerConnection(iceCfg());
 pc._t=Date.now();pc._q=[];pc._rd=false;pc._oq=[];pc._sent=false;
 host.peers[p.v]=pc;
 outTracks().forEach(function(t){pc.addTrack(t,host.stream)});
 pc.onicecandidate=function(e){
  if(!e.candidate)return;
  var c=e.candidate.toJSON?e.candidate.toJSON():e.candidate;
  if(pc._sent)sendOn(host.room,'ice',{from:'host',to:p.v,cand:c});else pc._oq.push(c)};
 pc.onconnectionstatechange=function(){if(pc.connectionState==='failed'||pc.connectionState==='closed')closePeer(p.v)};
 pc.createOffer().then(function(o){return pc.setLocalDescription(o)}).then(function(){
  if(!host||host.peers[p.v]!==pc)return;
  sendOn(host.room,'offer',{to:p.v,sdp:desc(pc.localDescription)});
  pc._sent=true;pc._oq.forEach(function(c){sendOn(host.room,'ice',{from:'host',to:p.v,cand:c})});pc._oq=[];
  setBitrate(pc)}).catch(function(){closePeer(p.v)})}
function hostAnswer(p){
 if(!host||!p||p.to!=='host')return;var pc=host.peers[p.from];if(!pc||pc._rd)return;
 pc.setRemoteDescription(p.sdp).then(function(){
  pc._rd=true;pc._q.forEach(function(c){pc.addIceCandidate(c).catch(noop)});pc._q=[]}).catch(noop)}
function hostIce(p){
 if(!host||!p||p.to!=='host')return;var pc=host.peers[p.from];if(!pc)return;
 if(pc._rd)pc.addIceCandidate(p.cand).catch(noop);else pc._q.push(p.cand)}
function hostCount(){
 if(!host)return;
 var st=host.room.presenceState(),ids={},n=0;
 Object.keys(st).forEach(function(k){st[k].forEach(function(m){if(m&&!m.host&&m.id){ids[m.id]=1;n++}})});
 host.n=n;var vw=$('viewers');if(vw)vw.textContent='👁 '+n;
 Object.keys(host.peers).forEach(function(id){if(!ids[id]&&Date.now()-host.peers[id]._t>10000)closePeer(id)});
 if(n!==host.lastN){host.lastN=n;clearTimeout(host.tt);host.tt=setTimeout(trackHost,1500)}}
function onChat(p,boxId){
 if(!p||!p.x||!okUser(p.u))return;
 var x=String(p.x).slice(0,200);
 addLine(boxId,p.u,x,p.k);
 if(p.k==='g'&&p.e&&typeof S!=='undefined'&&p.u!==S.me){try{flyGift({e:p.e},false)}catch(e){}}}

/* ---- Filters that viewers also see: camera -> <canvas> (ctx.filter) -> captureStream -> WebRTC ---- */
function camVideo(){var a=host&&host.stream?host.stream.getVideoTracks():[];return a[0]||null}
function camAudio(){return host&&host.stream?host.stream.getAudioTracks():[]}
function outVideo(){return (host&&host.cvTrack&&host.filter!=='none')?host.cvTrack:camVideo()}
function outTracks(){var v=outVideo(),r=camAudio().slice();if(v)r.unshift(v);return r}
function canFilter(){
 try{var c=document.createElement('canvas').getContext('2d');return !!c&&('filter' in c)&&!!HTMLCanvasElement.prototype.captureStream}catch(e){return false}}
function stopCanvas(){
 if(!host)return;clearInterval(host.cvTimer);host.cvTimer=null;
 if(host.sv){try{host.sv.pause()}catch(e){}host.sv.srcObject=null;host.sv=null}
 if(host.cvTrack){try{host.cvTrack.stop()}catch(e){}host.cvTrack=null}
 host.cv=null;host.cx=null}
function startCanvas(){
 if(host.cv)return true;
 var sv=document.createElement('video');sv.muted=true;sv.playsInline=true;sv.setAttribute('playsinline','');
 var cvt=camVideo();if(!cvt)return false;
 sv.srcObject=new MediaStream([cvt]);var pl=sv.play();if(pl&&pl.catch)pl.catch(noop);
 var cv=document.createElement('canvas'),cx=cv.getContext('2d');
 cv.width=720;cv.height=1280;
 host.sv=sv;host.cv=cv;host.cx=cx;
 host.cvTimer=setInterval(function(){
  if(!host||!host.sv||host.sv.readyState<2)return;
  var w=sv.videoWidth,h=sv.videoHeight;if(!w||!h)return;
  var k=Math.min(1,1280/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  cx.filter=host.filter;cx.drawImage(sv,0,0,w,h)},33);
 host.cvTrack=cv.captureStream(30).getVideoTracks()[0];
 return !!host.cvTrack}
function swapVideo(){
 if(!host)return;var nt=outVideo();if(!nt)return;
 Object.keys(host.peers).forEach(function(id){
  host.peers[id].getSenders().forEach(function(s){
   if(s.track&&s.track.kind==='video'&&s.track!==nt)s.replaceTrack(nt).catch(noop)})})}
LIVE.setFilter=function(f){
 if(!host)return;f=f||'none';
 if(f==='none'){host.filter='none';swapVideo();stopCanvas();return}
 if(!canFilter()){
  if(!host.warned){host.warned=1;say(tr('Kifaa chako hakiruhusu filters kwa watazamaji (wataona video ya kawaida).','This device cannot apply filters for viewers (they will see the normal video).'))}
  return}
 host.filter=f;
 if(!startCanvas()){host.filter='none';return}
 swapVideo()};

LIVE.startHost=function(stream,title){
 if(LIVE.disabled){say(tr('Live haifanyi kazi kwenye kivinjari hiki','Live is not supported in this browser'));return false}
 if(host||!stream||typeof S==='undefined'||!S.me)return false;
 host={me:S.me,stream:stream,peers:{},title:title||'',n:0,lastN:-1,ts:Date.now(),filter:'none'};
 joinLobby();
 var room=sb.channel('kuz-live-r-'+hex(host.me),{config:{broadcast:{self:true,ack:false},presence:{key:'h'}}});
 host.room=room;
 room.on('broadcast',{event:'join'},function(m){hostJoin(m.payload)})
  .on('broadcast',{event:'answer'},function(m){hostAnswer(m.payload)})
  .on('broadcast',{event:'ice'},function(m){hostIce(m.payload)})
  .on('broadcast',{event:'chat'},function(m){onChat(m.payload,'lchat')})
  .on('presence',{event:'sync'},hostCount)
  .subscribe(function(s){
   if(s==='SUBSCRIBED'){room.track({host:true});trackHost()}
   else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT')say(tr('Tatizo la mtandao wa live. Jaribu tena.','Live network problem. Try again.'))});
 return true};
LIVE.hostSay=function(){
 var i=$('lci');if(!host||!i)return;var x=i.value.trim().slice(0,200);if(!x)return;
 i.value='';sendOn(host.room,'chat',{u:host.me,x:x,k:'c'})};
LIVE.onStream=function(ns){
 if(!host||!ns)return;host.stream=ns;
 if(host.cv){
  var cvt=camVideo();
  if(cvt&&host.sv){host.sv.srcObject=new MediaStream([cvt]);var pl=host.sv.play();if(pl&&pl.catch)pl.catch(noop)}}
 Object.keys(host.peers).forEach(function(id){
  host.peers[id].getSenders().forEach(function(s){
   if(!s.track)return;
   var nt=s.track.kind==='video'?outVideo():ns.getAudioTracks()[0];
   if(nt&&s.track!==nt)s.replaceTrack(nt).catch(noop)})})};
LIVE.stopHost=function(){
 if(!host)return;var h=host;stopCanvas();host=null;
 sendOn(h.room,'end',{});
 Object.keys(h.peers).forEach(function(id){try{h.peers[id].close()}catch(e){}});
 clearTimeout(h.tt);
 try{if(lobby)lobby.untrack()}catch(e){}
 setTimeout(function(){try{sb.removeChannel(h.room)}catch(e){}},500)};
window.addEventListener('pagehide',function(){LIVE.stopHost()});

/* ================= VIEWER ================= */
var view=null;
function vstat(m){var s=$('lvstat');if(!s)return;s.textContent=m||'';s.style.display=m?'flex':'none'}
function sendJoin(){if(view)sendOn(view.room,'join',{v:view.id})}
function vflush(){
 if(!view||!view.pc||!view.pc._rd)return;
 view.pq.forEach(function(c){view.pc.addIceCandidate(c).catch(noop)});view.pq=[]}
function onOffer(p){
 if(!view||!p||p.to!==view.id)return;
 if(view.pc&&view.pc.connectionState==='connected')return;
 if(view.pc){try{view.pc.close()}catch(e){}}
 view.lastOffer=Date.now();
 var pc=new RTCPeerConnection(iceCfg());view.pc=pc;pc._rd=false;
 pc.ontrack=function(e){
  var vv=$('lvv');if(e.streams&&e.streams[0]&&vv.srcObject!==e.streams[0])vv.srcObject=e.streams[0];
  view.connected=true;vstat('');
  vv.muted=false;var pl=vv.play();
  if(pl&&pl.catch)pl.catch(function(){vv.muted=true;vv.play().catch(noop);$('lvm').style.display=''})};
 pc.onicecandidate=function(e){
  if(e.candidate)sendOn(view.room,'ice',{from:view.id,to:'host',cand:e.candidate.toJSON?e.candidate.toJSON():e.candidate})};
 pc.onconnectionstatechange=function(){
  if(!view||view.pc!==pc)return;
  if(pc.connectionState==='failed'||pc.connectionState==='disconnected'){
   view.connected=false;view.lastOffer=0;vstat(tr('Muunganisho umekatika, ninajaribu tena...','Connection lost, retrying...'))}};
 pc.setRemoteDescription(p.sdp).then(function(){
  pc._rd=true;vflush();return pc.createAnswer()}).then(function(a){
  return pc.setLocalDescription(a)}).then(function(){
  sendOn(view.room,'answer',{from:view.id,to:'host',sdp:desc(pc.localDescription)})}).catch(function(){
  view.lastOffer=0})}
function onVIce(p){
 if(!view||!p||p.to!==view.id)return;
 if(view.pc&&view.pc._rd)view.pc.addIceCandidate(p.cand).catch(noop);else view.pq.push(p.cand)}
function vcount(){
 if(!view)return;
 var st=view.room.presenceState(),n=0,hostHere=false;
 Object.keys(st).forEach(function(k){st[k].forEach(function(m){if(!m)return;if(m.host)hostHere=true;else n++})});
 $('lvn').textContent='👁 '+n;
 if(hostHere){view.hostSeen=true;clearTimeout(view.gone);view.gone=null}
 else if(view.hostSeen&&!view.gone){view.gone=setTimeout(function(){if(view){say(tr('Live imeisha','Live ended'));LIVE.leave()}},8000)}}

LIVE.watch=function(user){
 if(LIVE.disabled){say(tr('Live haifanyi kazi kwenye kivinjari hiki','Live is not supported in this browser'));return}
 if(view)LIVE.leave(true);
 var id=rid();
 view={host:user,id:id,pc:null,pq:[],connected:false,lastOffer:0,tries:0,hostSeen:false};
 $('lvh').textContent='@'+user;$('lvn').textContent='👁 0';$('lvchat').innerHTML='';
 $('lvm').style.display='none';$('lvv').srcObject=null;
 var guest=(typeof S==='undefined'||!S.me);
 $('lvi').disabled=guest;$('lvi').placeholder=guest?tr('Ingia ili kuchati','Log in to chat'):tr('Andika ujumbe...','Say something...');
 vstat(tr('Inaunganisha...','Connecting...'));
 open_('lview');
 var room=sb.channel('kuz-live-r-'+hex(user),{config:{broadcast:{self:true,ack:false},presence:{key:'v'+id}}});
 view.room=room;
 room.on('broadcast',{event:'offer'},function(m){onOffer(m.payload)})
  .on('broadcast',{event:'ice'},function(m){onVIce(m.payload)})
  .on('broadcast',{event:'chat'},function(m){onChat(m.payload,'lvchat')})
  .on('broadcast',{event:'end'},function(){say(tr('Live imeisha','Live ended'));LIVE.leave()})
  .on('broadcast',{event:'full'},function(m){if(m.payload&&m.payload.to===id){say(tr('Live imejaa watazamaji','This live is full'));LIVE.leave()}})
  .on('presence',{event:'sync'},vcount)
  .subscribe(function(s){
   if(!view||view.room!==room)return;
   if(s==='SUBSCRIBED'){
    room.track({id:id,u:(typeof S!=='undefined'&&S.me)||''});sendJoin();
    view.iv=setInterval(function(){
     if(!view)return;
     if(view.connected)return;
     if(Date.now()-view.lastOffer<15000)return;
     view.tries++;
     if(view.tries>10){vstat(tr('Live hii haipatikani (huenda imeisha).','This live is not available (it may have ended).'));clearInterval(view.iv);return}
     sendJoin()},4000)}
   else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT')vstat(tr('Tatizo la mtandao. Jaribu tena.','Network problem. Try again.'))})};
LIVE.leave=function(keepSheet){
 var v=view;view=null;
 if(v){
  clearInterval(v.iv);clearTimeout(v.gone);
  try{if(v.pc){v.pc.onicecandidate=null;v.pc.ontrack=null;v.pc.close()}}catch(e){}
  try{sb.removeChannel(v.room)}catch(e){}}
 var vv=$('lvv');if(vv){try{vv.pause()}catch(e){}vv.srcObject=null}
 if(!keepSheet)close_('lview')};
LIVE.say=function(){
 if(!view)return;
 if(typeof S==='undefined'||!S.me){LIVE.leave();open_('auth');return}
 if(S.banned&&S.banned[S.me])return;
 var i=$('lvi'),x=i.value.trim().slice(0,200);if(!x)return;
 var now=Date.now();if(view.lastSay&&now-view.lastSay<1000)return;view.lastSay=now;
 i.value='';sendOn(view.room,'chat',{u:S.me,x:x,k:'c'})};
LIVE.unmute=function(){var vv=$('lvv');vv.muted=false;vv.play().catch(noop);$('lvm').style.display='none'};
LIVE.gift=function(){
 if(!view)return;
 if(typeof S==='undefined'||!S.me){LIVE.leave();open_('auth');return}
 curRecv=view.host;openGifts()};
LIVE.gifted=function(emoji,name){
 if(!view||typeof S==='undefined'||!S.me)return;
 sendOn(view.room,'chat',{u:S.me,x:name,k:'g',e:emoji})};
})();
