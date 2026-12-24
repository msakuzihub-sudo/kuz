(function(){
/* video nzima ionekane, isikatwe */
var st=document.createElement('style');st.textContent='.clip video{width:100%!important;height:100%!important;aspect-ratio:auto!important;object-fit:contain!important}';document.head.appendChild(st);

/* home isiyo na mwisho: ukifika mwisho, video za nyuma zinachanganywa na kurudi mbele */
var timer;
feed.addEventListener('scroll',function(){clearTimeout(timer);timer=setTimeout(function(){
 var k=Array.prototype.slice.call(feed.children),n=k.length;if(n<2)return;
 if(feed.scrollTop+feed.clientHeight<feed.scrollHeight-20)return;
 var back=k.slice(0,n-1),h=back.reduce(function(a,e){return a+e.offsetHeight},0),top=feed.scrollTop;
 back.sort(function(){return Math.random()-.5}).forEach(function(e){feed.appendChild(e)});
 feed.scrollTop=top-h},200)},{passive:true});

/* ujumbe wa malipo */
var WAIT='Wait for MSAKUZI PAYMENT APPROVAL';
Object.keys(T).forEach(function(k){T[k].pendmsg=WAIT;T[k].vpend=WAIT});

/* maneno ya Kiswahili -> English (lugha zote zisizo sw) */
var D={
'Tazama, penda, na shiriki video fupi':'Watch, like and share short videos','Ingia':'Log in','Jina la mtumiaji':'Username','Maelezo ya video: #hashtag @mtu':'Video description: #hashtag @user','🎵 Muziki (si lazima)':'🎵 Music (optional)','Funga':'Close','Kamera ya simu':'Phone camera','Andika maoni...':'Write a comment...','Tuma':'Send','Andika ujumbe...':'Write a message...','🪙 Nunua coins':'🪙 Buy coins','Malipo':'Payment','Tafuta users, video, muziki...':'Search users, videos, music...','Futa video hii?':'Delete this video?','Hakuna zawadi za cash out':'No gifts to cash out','Tuma ndani ya KUZ':'Send inside KUZ','Andika jina la mtumiaji, video, #hashtag au muziki.':'Type a username, video, #hashtag or music.','🎵 Muziki':'🎵 Music','Hakuna likes bado.':'No likes yet.','Jina ni refu sana (max 30)':'Name is too long (max 30)','Nimeona video yako, safi!':'I saw your video, nice!','Toka':'Log out','Hujaweka video bado':'You have not posted any video yet','Hakuna maoni bado. Kuwa wa kwanza.':'No comments yet. Be the first.','Jina au nenosiri si sahihi':'Wrong username or password','Lipa kwa: MSAKUZI HUB':'Pay to: MSAKUZI HUB','Namba ya muamala (reference)':'Transaction reference','Nimelipa, tuma kwa uhakiki':'I have paid, send for review','Weka namba ya muamala':'Enter the transaction reference','🎁 Mkoba wa zawadi':'🎁 Gift wallet','Msaidizi wako wa KUZ':'Your KUZ assistant','Hifadhi':'Save','📱 Tumia kamera ya simu':'📱 Use phone camera','Ingia ili kuchati':'Log in to chat','Tatizo la mtandao. Jaribu tena.':'Network problem. Try again.','Video ni kubwa mno, ikate iwe fupi':'Video is too large, trim it','Akaunti yako imesimamishwa na admin':'Your account was suspended by admin','Umetolewa. Ingia tena.':'You were logged out. Log in again.',
'Ripoti':'Report','✍️ Toa maoni':'✍️ Send feedback','Maoni yako kwa KUZ':'Your feedback to KUZ','Kwa nini unaripoti video hii?':'Why are you reporting this video?','✓ Asante, tumepokea':'✓ Thank you, received','🎵 Weka music (chagua audio)':'🎵 Add music (choose audio)','Bakiza sauti ya video pia':'Keep the video sound too','⏳ Inaunganisha… usitoke':'⏳ Merging… do not leave','Subiri video ipakie':'Wait for the video to load','Imeshindikana kuunganisha music. Jaribu audio au video nyingine.':'Could not add the music. Try another audio or video.','Tafuta wimbo wa KUZ':'Search KUZ songs','🔥 Zinazotrend':'🔥 Trending','Inapakia…':'Loading…','Hakuna wimbo bado':'No songs yet','Tumia':'Use','Wimbo haukupakia':'The song did not load','Video mpya':'New video','Mtandao unasumbua, fungua app tena':'Network problem, reopen the app'};
var P={'Sauti asili':'Original sound','✕ Video za ':'✕ Videos by ','Ujumbe kutoka ':'Message from ','✓ Malipo yamekubaliwa:':'✓ Payment approved:','✕ Malipo yamekataliwa:':'✕ Payment rejected:','Tatizo la mtandao/Supabase:':'Network problem:','🎵 Sauti asili':'🎵 Original sound'};
function en(s){
 var x=s.trim();if(!x)return s;
 if(D[x])return s.replace(x,function(){return D[x]});
 for(var k in P)if(x.indexOf(k)===0)return s.replace(k,function(){return P[k]});
 return s}
function fix(o,key){
 var v=o[key],m='__'+key;if(!v)return;
 if(L==='sw'){if(o[m]&&o[m][1]===v)o[key]=o[m][0];return}
 var w=en(v);if(w!==v){o[m]=[v,w];o[key]=w}}
function walk(r){
 var w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),n;
 if(r.nodeType===3)fix(r,'nodeValue');else while(n=w.nextNode())fix(n,'nodeValue');
 if(r.querySelectorAll){Array.prototype.forEach.call(r.querySelectorAll('[placeholder]'),function(e){fix(e,'placeholder')})}}
var opt={childList:true,subtree:true,characterData:true};
var mo=new MutationObserver(function(list){mo.disconnect();list.forEach(function(m){walk(m.type==='childList'?m.target:m.target)});mo.observe(document.body,opt)});
var set=window.setLang;window.setLang=function(k){set(k);walk(document.body)};
var cf=window.confirm;window.confirm=function(s){return cf(L==='sw'?s:en(String(s)))};
var pr=window.prompt;window.prompt=function(s,d){return pr(L==='sw'?s:en(String(s)),d)};
applyLang();walk(document.body);mo.observe(document.body,opt);
})();
