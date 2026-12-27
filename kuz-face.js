/* filters za uso (MediaPipe, zinafanya kazi ndani ya simu) kwa kurekodi na Live */
(function(){
var md=navigator.mediaDevices;if(!md||!md.getUserMedia)return;
var CDN='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14',model=null,loading=false,pick='none',live=0;
var LIST=[['none','🚫'],['glasses','🕶️'],['crown','👑'],['dog','🐶'],['hearts','😍'],['beauty','✨']];
async function load(){
 if(model||loading)return;loading=true;toast(L==='sw'?'Inapakia filter…':'Loading filter…');
 try{var v=await import(CDN+'/vision_bundle.mjs'),fs=await v.FilesetResolver.forVisionTasks(CDN+'/wasm');
  model=await v.FaceLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'VIDEO',numFaces:1})}
 catch(e){console.error(e);toast(L==='sw'?'Filter imeshindikana kupakia':'Filter failed to load')}
 loading=false}
function deco(g,p,w,h){
 var pt=function(i){return{x:p[i].x*w,y:p[i].y*h}},a=pt(33),b=pt(263),top=pt(10),nose=pt(1),ang=Math.atan2(b.y-a.y,b.x-a.x),fw=Math.hypot(pt(454).x-pt(234).x,pt(454).y-pt(234).y);
 function put(t,x,y,size){g.save();g.translate(x,y);g.rotate(ang);g.font=size+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,0);g.restore()}
 if(pick==='glasses')put('🕶️',(a.x+b.x)/2,(a.y+b.y)/2,fw);
 if(pick==='crown')put('👑',top.x,top.y-fw*.3,fw*.8);
 if(pick==='dog'){put('🐽',nose.x,nose.y,fw*.3);put('🐾',pt(234).x,top.y-fw*.15,fw*.35);put('🐾',pt(454).x,top.y-fw*.15,fw*.35)}
 if(pick==='hearts'){put('❤️',a.x+(b.x-a.x)*.1,a.y,fw*.28);put('❤️',b.x-(b.x-a.x)*.1,b.y,fw*.28)}}
var raw=md.getUserMedia.bind(md);
md.getUserMedia=async function(c){
 var src=await raw(c);if(!c||!c.video||(typeof mode!=='undefined'&&mode==='live'))return src; /* live: kamera halisi, bila AI */
 try{
  var vd=document.createElement('video');vd.muted=true;vd.playsInline=true;vd.srcObject=src;await vd.play();
  var cv=document.createElement('canvas');cv.width=vd.videoWidth;cv.height=vd.videoHeight;var g=cv.getContext('2d');
  if(!cv.width)return src;
  var timer=setInterval(function(){
   if(cv.width!==vd.videoWidth){cv.width=vd.videoWidth;cv.height=vd.videoHeight}
   g.filter=pick==='beauty'?'brightness(1.08) saturate(1.1) blur(1px)':'none';g.drawImage(vd,0,0,cv.width,cv.height);g.filter='none';
   if(model&&pick!=='none'&&pick!=='beauty'){var r=model.detectForVideo(vd,performance.now());if(r.faceLandmarks[0])deco(g,r.faceLandmarks[0],cv.width,cv.height)}},40);
  var track=cv.captureStream(25).getVideoTracks()[0],stop=track.stop.bind(track);live++;
  track.stop=function(){if(!timer)return;clearInterval(timer);timer=0;live--;src.getVideoTracks().forEach(function(t){t.stop()});stop()};
  return new MediaStream([track].concat(src.getAudioTracks()))
 }catch(e){console.error(e);return src}};
var bar=document.createElement('div');bar.style.cssText='position:fixed;left:8px;top:120px;z-index:240;display:none;flex-direction:column;gap:6px';
LIST.forEach(function(f){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=f[1];b.style.padding='8px 12px';
 b.onclick=function(){pick=f[0];if(pick!=='none'&&pick!=='beauty')load();Array.prototype.forEach.call(bar.children,function(x){x.className='btn'+(x===b?' lime':'')})};bar.appendChild(b)});
document.body.appendChild(bar);
setInterval(function(){var c=document.getElementById('cam');bar.style.display=live&&c&&c.classList.contains('open')?'flex':'none'},600);
})();
