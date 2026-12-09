{
// ===== Настройки сайта =====
const FIREBASE_CONFIG={apiKey:"AIzaSyAFopjIMI0SMtZA_z-JO2lsErHqLpQ1KJ8",authDomain:"ffguildbattle.firebaseapp.com",projectId:"ffguildbattle",storageBucket:"ffguildbattle.firebasestorage.app",messagingSenderId:"320139108148",appId:"1:320139108148:web:5d8fbbcc658c2e512e8f61"};
const ADMIN_EMAILS=['obukhovartem0911@gmail.com']; // владельцы сайта: вкладка «Админ» и все телефоны
const MAX=55; // максимум участников в гильдии
// Уровни гильдии 1–100: очки = победа +10, поражение +3; 20 очков на уровень. Каждые 5 уровней — новая рамка (20 рамок).
const XP_WIN=10,XP_LOSS=3,XP_LVL=20;
// Рейтинг игроков и монеты: победа гильдии +2 балла и +10 монет каждому, поражение −1 балл (не ниже 0)
const PTS_WIN=2,PTS_LOSS=1,COIN_WIN=10;
const RAR=[{n:'Обычная',p:30,c:'#b8c0e0'},{n:'Редкая',p:70,c:'#4f9dff'},{n:'Эпическая',p:150,c:'#b26bff'},{n:'Легендарная',p:300,c:'#f5c542'}];
const FRR=[0,0,0,0,0,1,1,1,1,1,2,2,2,2,2,3,3,3,3,3,0,0,1,1,1,2,2,2,3,3];
const rarOf=t=>RAR[FRR[t]??Math.min(3,Math.floor(t/5))];
const FR_SRC='photo_2026-12-04_02-20-28.jpg'; // лист с 20 рамками (5 в ряд, 4 ряда)
const FR_ROWS=[[32,272],[290,540],[567,820],[838,1106]],FR_COLS=[[9,248],[260,500],[513,746],[760,996],[1008,1246]];
const FR_NAMES=['Багровая','Стальная','Рубиновая','Цепная','Алая корона','Аметист','Ледяная','Золотая корона','Змей','Демон','Золотые крылья','Красный дракон','Призрак','Серафим','Кровавая корона','Волк','Ледяной дракон','Император','Мистик','Феникс'];
const FR_GLOW=['#ff3046','#ff5a5a','#ff3046','#e8e8e8','#ff3046','#b26bff','#4fb6ff','#ffc23a','#b26bff','#ff3046','#ffc23a','#ff3046','#b26bff','#ffc23a','#ff3046','#e8e8e8','#4fb6ff','#ffc23a','#b26bff','#ffb020'];
// Внутренний проём каждой рамки [лево,верх,право,низ] в пикселях кадра 256×256 — аватар вписывается точно в него
const FRG=[[27,34,237,225],[28,33,228,222],[34,39,224,226],[40,48,215,216],[29,52,219,224],[39,52,215,223],[41,51,217,224],[40,56,213,221],[44,49,215,221],[42,48,214,217],[48,44,208,206],[48,70,216,218],[41,48,214,215],[64,49,193,195],[46,54,211,216],[66,45,220,213],[50,72,211,215],[62,64,193,193],[44,49,210,209],[56,92,200,214]];
const frGeo=ft=>{const [L,T,R,B]=FRG[ft]||[44,50,212,216],t=7,pc=v=>(v/2.56).toFixed(2)+'%';return `--al:${pc(L-t)};--at:${pc(T-t)};--aw:${pc(R-L+2*t)};--ah:${pc(B-T+2*t)}`};
let FR=[];
// Вырезаем рамки из листа и делаем чёрный фон прозрачным
(function loadFrames(){const im=new Image();im.onload=async()=>{const out=[];
  for(const [y0,y1] of FR_ROWS)for(const [x0,x1] of FR_COLS){const s=Math.max(x1-x0,y1-y0)+12,cx=(x0+x1)/2,cy=(y0+y1)/2,N=256,cv=document.createElement('canvas');cv.width=cv.height=N;
    const g=cv.getContext('2d');g.drawImage(im,cx-s/2,cy-s/2,s,s,0,0,N,N);const d=g.getImageData(0,0,N,N),p=d.data;
    const k0=N/s,ox=cx-s/2,oy=cy-s/2,X0=(x0-1-ox)*k0,X1=(x1+1-ox)*k0,Y0=(y0-1-oy)*k0,Y1=(y1+1-oy)*k0;
    for(let i=0;i<p.length;i+=4){const q=i/4,x=q%N,y=(q/N)|0;if(x<X0||x>X1||y<Y0||y>Y1){p[i+3]=0;continue}const m=Math.max(p[i],p[i+1],p[i+2]);if(m<28){p[i+3]=0;continue}const k=255/m;p[i]=Math.min(255,p[i]*k);p[i+1]=Math.min(255,p[i+1]*k);p[i+2]=Math.min(255,p[i+2]*k);p[i+3]=Math.min(255,(m-28)*2.4)}
    g.putImageData(d,0,0);out.push(await new Promise(r=>cv.toBlob(b=>r(URL.createObjectURL(b)),'image/png')))}
  FR=out;render()};im.src=FR_SRC}());

firebase.initializeApp(FIREBASE_CONFIG);
const fs=firebase.firestore(),auth=firebase.auth();
const db={doc:p=>fs.doc(p),collection:k=>fs.collection(k)};

const app=document.getElementById('app'),meEl=document.getElementById('me'),noteEl=document.getElementById('note'),crestEl=document.getElementById('crest');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MODES=['Clash Squad 4×4','Clash Squad 2×2','Battle Royale — сквады','Lone Wolf 1×1'];
const SEXN={m:'♂ мужской',f:'♀ женский'};const sexTag=s=>SEXN[s]?`<span class="sex ${s}">${SEXN[s]}</span> · `:'';
const ST={pending:'Ждёт ответа',accepted:'Принят',declined:'Отклонён',cancelled:'Отменён',reported:'Ждёт подтверждения',done:'Завершён'};
const RN={leader:'Лидер',vice:'Вице-лидер',officer:'Офицер',player:'Игрок'},RK={leader:4,vice:3,officer:2,player:1};
// Коды стран СНГ: [код, страна, цифр после кода]
const CC=[['7','Россия',10],['7','Казахстан',10],['996','Кыргызстан',9],['998','Узбекистан',9],['992','Таджикистан',9],['993','Туркменистан',8],['375','Беларусь',9],['374','Армения',8],['994','Азербайджан',9],['995','Грузия',9],['373','Молдова',8],['380','Украина',9]];
let rq=0,seenT=0;
let uid=null,owner=false,tab='me',S={players:{},clans:{},requests:{},wars:{},duels:{},contacts:{},friends:{},chat:[],dm:[],convs:{},sup:{},supm:[]},loaded=new Set(),unsubs=[];
let contactsMode='',contactsUnsub=null,chatClan='',chatUnsub=null,dmPair='',dmUnsub=null,supSub='',supUnsub=null,dmWith='',findG='',findP='',viewP='',aEdit='',zoom=null,fTab='chats',fq='';

function toast(t){noteEl.textContent=t;noteEl.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>noteEl.style.display='none',3600)}
const me=()=>S.players[uid];
const clanOf=id=>{const p=S.players[id];return p&&p.clan&&S.clans[p.clan]?p.clan:''};
const myClan=()=>clanOf(uid);
const roleOf=id=>{const c=clanOf(id);if(!c)return'';if(S.clans[c].leader===id)return'leader';const r=S.players[id].role;return r&&r!=='leader'&&RK[r]?r:'player'};
const myRank=()=>RK[roleOf(uid)]||0;
const canPhones=()=>owner||myRank()>=2; // лидеры, вице-лидеры и офицеры видят телефоны лидеров
const canWar=()=>myRank()>=2; // вызовы бросают и принимают лидер, вице-лидер и офицеры
const below=r=>['vice','officer','player'].filter(x=>RK[x]<RK[r]);
const members=c=>Object.entries(S.players).filter(([id])=>clanOf(id)===c).sort((a,b)=>RK[roleOf(b[0])]-RK[roleOf(a[0])]);
const clanName=c=>S.clans[c]?S.clans[c].name:'Удалённая гильдия';
const gidOf=c=>S.clans[c]?.gid||c;
const len=s=>[...String(s||'')].length; // длина с учётом любых символов (эмодзи, спецшрифты)
// Быстродействие: картинки из базы (data:URL) превращаем в короткие blob-ссылки один раз — страница перерисовывается намного легче
const BU=new Map(),BR=new Map();
function burl(src){if(!src||typeof src!=='string'||!src.startsWith('data:'))return src;let u=BU.get(src);if(u)return u;
  try{const i=src.indexOf(','),mime=src.slice(5,src.indexOf(';'))||'image/jpeg',bin=atob(src.slice(i+1)),arr=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)arr[k]=bin.charCodeAt(k);u=URL.createObjectURL(new Blob([arr],{type:mime}))}catch(e){u=src}
  BU.set(src,u);BR.set(u,src);return u}
const realSrc=u=>BR.get(u)||u;
const ava=(src,name,cls='')=>src?`<img class="ava ${cls}" src="${esc(burl(src))}" alt="" decoding="async">`:`<span class="ava ${cls}" aria-hidden="true">${esc(([...String(name||'?').trim()][0]||'?').toUpperCase())}</span>`;
const pByFf=f=>Object.entries(S.players).find(([,p])=>p.ffId===f);
function record(c){let w=0,l=0;for(const x of Object.values(S.wars)){if(x.status!=='done'||(x.a!==c&&x.b!==c))continue;x.winner===c?w++:l++}return{w,l}}
function level(c){const r=record(c),xp=r.w*XP_WIN+r.l*XP_LOSS,ov=+S.clans[c]?.lvl||0,n=ov?Math.max(1,Math.min(100,ov)):Math.min(100,1+Math.floor(xp/XP_LVL)),tier=Math.floor((n-1)/5);
  return{n,tier,name:FR_NAMES[tier],xp,curXp:(n-1)*XP_LVL,nextXp:n*XP_LVL,w:r.w,fixed:!!ov}}

// ===== Личный рейтинг, монеты и рамки игроков =====
let PST=null;
function pStats(){if(PST)return PST;const m={},g=id=>m[id]||(m[id]={pts:0,w:0,l:0});
  const done=Object.values(S.wars).filter(w=>w.status==='done'&&w.winner).sort((x,y)=>(x.doneTs||x.ts||0)-(y.doneTs||y.ts||0));
  for(const w of done){const side=(c,arr)=>Array.isArray(arr)?arr:members(c).map(x=>x[0]);
    for(const [c,arr] of [[w.a,w.ma],[w.b,w.mb]]){const win=w.winner===c;for(const id of side(c,arr)){const s=g(id);if(win){s.pts+=PTS_WIN;s.w++}else{s.pts=Math.max(0,s.pts-PTS_LOSS);s.l++}}}}
  return PST=m}
const pst=id=>pStats()[id]||{pts:0,w:0,l:0};
const myFrames=id=>{const f=S.players[id]?.frames;return Array.isArray(f)?f.filter(t=>Number.isInteger(t)&&t>=0&&t<SF_NAMES.length):[]};
const spent=id=>myFrames(id).reduce((s,t)=>s+rarOf(t).p,0)+myBgs(id).reduce((s,t)=>s+bgRar(t).p,0);
const coins=id=>Math.max(0,pst(id).w*COIN_WIN+(+S.players[id]?.bonus||0)-spent(id));
const pFrame=id=>{const t=S.players[id]?.pframe;return Number.isInteger(t)&&myFrames(id).includes(t)?t:-1};
const PFS={'':'md',sm:'xs',lg:'lg',xl:'xl',xxl:'xl'};
// Рамки аватара в стиле Steam: тонкие, по размеру аватарки, с анимацией
const SF_NAMES=['Сталь','Синий неон','Красный неон','Комикс','Радужные блоки','Бесконечность','Облако','Оранжевый портал','Листва','Электро','Огненная','Глитч','Кибер','Галактика','Кристалл','Золотая корона','Дракон','Феникс','Аура тьмы','Божественная','Пиксель','Мята','Опасность','Лаванда','Океан','Голограмма','Ядерная','Сердца','Звёздная пыль','Император'];
const SFC=g=>`<i class="sfx sfc"><b>${g}</b><b>${g}</b><b>${g}</b><b>${g}</b></i>`;
const SFX={27:SFC('♥'),28:SFC('✦'),29:SFC('◆'),6:'<i class="sfx"></i>',8:'<i class="sfx"></i>',15:'<i class="sfx">♛</i>',19:'<i class="sfx"></i>'};
const sfBox=(t,inner,cls='',title='')=>`<span class="sf sf${t} ${cls}"${title?` title="${esc(title)}"`:''}>${inner}${SFX[t]||''}</span>`;
const pava=(id,cls='')=>{const p=S.players[id],ft=p?pFrame(id):-1;if(ft<0)return ava(p?.ava,p?.nick,cls);return sfBox(ft,ava(p.ava,p.nick,cls),cls,`Рамка «${SF_NAMES[ft]}» · ${rarOf(ft).n}`)};
// Фоны профиля в стиле Steam
const BG_NAMES=['Ночной город','Северное сияние','Синтвейв','Звёздное небо','Лавовый поток','Глубокий океан','Сакура','Матрица','Гроза','Туманность','Пустыня','Закат на море','Киберпанк','Зимний лес','Подводный мир','Кровавая луна','Радужный вихрь','Королевский'];
const BGR=[0,0,1,1,1,2,2,2,3,3,0,0,1,1,1,2,2,3],BGP=[50,100,180,350];
const bgRar=i=>({...RAR[BGR[i]],p:BGP[BGR[i]]});
const myBgs=id=>{const f=S.players[id]?.pbgs;return Array.isArray(f)?f.filter(t=>Number.isInteger(t)&&t>=0&&t<BG_NAMES.length):[]};
const pBg=id=>{const t=S.players[id]?.pbg;return Number.isInteger(t)&&myBgs(id).includes(t)?t:-1};
const bgCls=id=>{const b=pBg(id);return b<0?'':` pbg pb${b}`};
const BGX=new Set([8,13,14,17]);const bgXi=b=>BGX.has(b)?'<i class="pbx"></i>':'';
const bgX=id=>bgXi(pBg(id));
// Рамка гильдии: выбранная лидером (если открыта по уровню), иначе — самая новая открытая
const frameTier=c=>{const k=S.clans[c],l=level(c);return Number.isInteger(k?.frame)&&k.frame>=0&&k.frame<=l.tier?k.frame:l.tier};
const frameBox=(ft,inner,cls,t)=>FR[ft]?`<span class="lvf ${cls} t${ft}${ft>=15?' hi':''}" style="--g:${FR_GLOW[ft]};${frGeo(ft)}" title="${t}">${inner}<img class="fr" src="${FR[ft]}" alt=""><img class="fr shine" src="${FR[ft]}" alt="">${ft>=10?'<i class="spk"></i>':''}</span>`:`<span class="frame f1" title="${t}">${inner}</span>`;
const framed=(c,cls='')=>{const k=S.clans[c],l=level(c),ft=frameTier(c);return frameBox(ft,ava(k?.ava,k?.name,FR[ft]?'':cls),cls,`Уровень ${l.n} · рамка «${FR_NAMES[ft]}»`)};
function framePicker(c){const l=level(c),cur=frameTier(c),k=S.clans[c];
  return`<div class="card" style="margin-top:16px"><h2>Рамка гильдии</h2><p class="mut">Открыто рамок: ${l.tier+1} из 20. Новая рамка открывается каждые 5 уровней. Менять рамку может только лидер.</p>
  <div class="frgrid">${FR_NAMES.map((n,i)=>{const open=i<=l.tier;return`<button class="frpick${i===cur?' on':''}${open?'':' locked'}" ${open?`data-a="pickfr" data-id="${i}"`:'disabled'} title="${esc(n)}${open?'':` — откроется на ур. ${i*5+1}`}">${frameBox(i,ava(k?.ava,k?.name),'lg','')}<span>${esc(n)}</span><small>${open?(i===cur?'✓ Выбрана':'Выбрать'):`🔒 ур. ${i*5+1}`}</small></button>`}).join('')}</div></div>`}
const badge=c=>`<span class="tag">${S.clans[c]?.ava?`<img src="${esc(S.clans[c].ava)}" alt="">`:''}${esc(clanName(c))}</span>`;
function fmt(d){if(!d)return'дата не указана';const t=new Date(d);return isNaN(t)?esc(d):t.toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}
const hm=ts=>new Date(ts).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const digits=s=>String(s||'').replace(/\D/g,'');
const pairId=(a,b)=>[a,b].sort().join('_');
// Онлайн: сайт раз в минуту отмечает игрока (seen); онлайн — кто был активен последние 2,5 минуты
const ONLINE_MS=150000;let hb=null;
const isOn=id=>Date.now()-(+S.players[id]?.seen||0)<ONLINE_MS;
const onlineCount=()=>Object.keys(S.players).filter(isOn).length;
const dot=id=>isOn(id)?'<i class="dot" title="Онлайн"></i>':'';
function beat(){if(uid&&S.players[uid]&&document.visibilityState!=='hidden')db.doc('players/'+uid).update({seen:Date.now()}).catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')beat()});
const isFriend=id=>S.friends[pairId(uid,id)]?.status==='accepted';
const isStaff=id=>RK[roleOf(id)]>=2;
// писать можно друзьям; лидеры, вице-лидеры и офицеры могут писать друг другу
// Приватность ЛС: кто может писать игроку (настройка в его профиле)
const PRIV=[['all','Все игроки'],['staff','Лидеры, вице-лидеры и офицеры'],['leaders','Только лидеры гильдий'],['friends','Только друзья'],['none','Никто']];
const privOk=id=>{const p=S.players[id];if(!p)return false;const m=p.dmFrom||'staff';
  if(m!=='none'&&p.dmFriends!==false&&isFriend(id))return true;
  return m==='all'||(m==='staff'&&myRank()>=2)||(m==='leaders'&&roleOf(uid)==='leader')};
const openedBy=id=>!!(S.convs||{})[pairId(uid,id)]?.['by_'+id]; // собеседник сам писал мне — можно отвечать
const canDm=id=>!!id&&id!==uid&&!!S.players[id]&&(privOk(id)||openedBy(id));
const EMO='😀 😁 😂 🤣 😊 😍 😘 😎 🤔 😏 😴 😡 😭 😱 🤯 🥳 😇 🤝 👍 👎 👏 🙏 💪 🔥 💯 ⚡ 🎯 🏆 🥇 👑 ⚔️ 🛡️ 🔫 💣 🎮 🕹️ ❤️ 💔 ✅ ❌ ⏰ 📢 🎉 😈 💀 👀 🤡 🚀'.split(' ');
const emoPanel=k=>`<div class="emo" id="emo-${k}" hidden>${EMO.map(e=>`<button type="button" data-a="emoi" data-id="${k}" data-e="${e}">${e}</button>`).join('')}</div>`;
const emoBtn=k=>`<button type="button" class="btn ghost" data-a="emo" data-id="${k}" title="Эмодзи" aria-label="Эмодзи">😊</button>`;
const seenDm=k=>{try{return +localStorage.getItem('dmSeen_'+uid+'_'+k)||0}catch(e){return 0}};
const unreadDm=()=>Object.entries(S.convs||{}).filter(([k,c])=>c.from!==uid&&c.ts>seenDm(k)).length;

// ===== Телефоны с кодами СНГ =====
function phoneOk(ccIdx,raw){const c=CC[+ccIdx]||CC[0];let d=digits(raw);
  if(d.length===c[2]+c[0].length&&d.startsWith(c[0]))d=d.slice(c[0].length);
  if(c[0]==='7'&&d.length===11&&d[0]==='8')d=d.slice(1);
  return d.length===c[2]?'+'+c[0]+d:''}
const phoneErr=cc=>`Неверный номер: для ${CC[+cc||0][1]} нужно ${CC[+cc||0][2]} цифр после кода`;
function fmtPhone(p){const s=String(p||'');const c=[...CC].sort((a,b)=>b[0].length-a[0].length).find(x=>s.startsWith('+'+x[0]));if(!c)return s;
  const d=s.slice(c[0].length+1);return`+${c[0]} ${d.slice(0,3)} ${d.slice(3,6)}-${d.slice(6)}`}
const ccSelect=(name='cc',sel=0)=>`<select name="${name}" aria-label="Код страны" class="cc">${CC.map(([k,n],i)=>`<option value="${i}" ${i==sel?'selected':''}>${n} +${k}</option>`).join('')}</select>`;
const phoneRow=(id,cur)=>{let sel=0,num='';if(cur){const c=[...CC.entries()].sort((a,b)=>b[1][0].length-a[1][0].length).find(([,x])=>cur.startsWith('+'+x[0]));if(c){sel=c[0];num=cur.slice(c[1][0].length+1)}}
  return`<div class="phone">${ccSelect('cc',sel)}<input id="${id}" name="phone" type="tel" inputmode="tel" maxlength="16" required placeholder="номер без кода" value="${esc(num)}"></div>`};
const leaderPhone=c=>{const L=S.clans[c]?.leader,ph=L&&S.contacts[L];return ph?`<a href="tel:${esc(ph.phone)}">${esc(fmtPhone(ph.phone))}</a>`:'<span class="mut">не указан</span>'};

// ===== Аватарки: сжимаем до 128×128 и храним в базе =====
async function pickAvatar(file){if(!file)return'';if(!/^image\//.test(file.type))throw'Нужна картинка (jpg, png)';
  const img=await createImageBitmap(file),s=Math.min(img.width,img.height);
  const cut=(N,q)=>{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,N,N);return c.toDataURL('image/jpeg',q)};
  const small=cut(256,.82);let F=Math.min(800,Math.max(256,s)),full=cut(F,.88);
  while(full.length>900000&&F>300){F=Math.round(F*.8);full=cut(F,.84)}
  // большая версия хранится отдельно и грузится только при увеличении аватарки
  try{await db.doc('avafull/'+akey(small)).set({src:full,ts:Date.now()})}catch(e){}
  return small}
// ключ большой копии аватарки — по содержимому маленькой
function akey(src){let h=5381;for(let i=0;i<src.length;i++)h=(h*33+src.charCodeAt(i))>>>0;return'a'+h.toString(36)+src.length.toString(36)}
const AF={};
async function loadFull(src){const k=akey(src);if(k in AF)return AF[k];try{const d=await db.doc('avafull/'+k).get();AF[k]=d.exists?d.data().src:''}catch(e){AF[k]=''}return AF[k]}

async function put(path,data,merge){
  try{merge?await db.doc(path).update(data):await db.doc(path).set(data)}
  catch(e){toast(e&&e.code==='permission-denied'?'Нет прав на это действие':'Не удалось сохранить, попробуйте ещё раз');throw e}}
async function del(path){try{await db.doc(path).delete()}catch(e){toast('Не удалось удалить')}}
async function claim(path,key,body){const ref=db.doc(path);
  try{return await fs.runTransaction(async t=>{const s=await t.get(ref);const cur=s.exists?s.data():null;if(cur&&cur[key]&&cur[key]!==uid)return false;t.set(ref,body);return true})}
  catch(e){toast('Не удалось сохранить, попробуйте ещё раз');throw e}}
async function claimPid(ff){const other=pByFf(ff);if(other&&other[0]!==uid)return false;return claim('pids/'+ff,'owner',{owner:uid,ts:Date.now()})}

function loginView(){return`<div class="card login"><h2>Вход</h2><p class="mut">Войди через Google, чтобы зарегистрироваться, собрать гильдию и бросать вызовы. Другим игрокам твоя почта не показывается.</p>
  <button class="btn" data-a="login"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#fff" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"/></svg>Войти через Google</button>
  <div class="err" data-err></div></div>`}

// ===== Значок в шапке: рамка по уровню гильдии =====
function renderCrest(){if(!crestEl)return;const c=uid&&S.players[uid]?myClan():'';
  if(!c){setHTML(crestEl,'<span class="frame f0"><span class="ava xl">FG</span></span>');crestEl.title='';return}
  const l=level(c);setHTML(crestEl,framed(c,'xl')+`<span class="lvl">LV ${l.n}</span>`);crestEl.title=`Уровень ${l.n} · ${l.name}`}

function friendState(id){const f=S.friends[pairId(uid,id)];if(!f)return'';if(f.status==='accepted')return'friend';return f.from===uid?'out':'in'}
const seenKey=()=>'chatSeen_'+uid+'_'+chatClan;
const mentionsMe=t=>{const p=me();return p&&String(t).includes('@'+p.nick)};
// Перерисовываем только то, что реально изменилось (без мигания картинок и перезапуска анимаций)
const LH=new WeakMap();function setHTML(el,h){if(LH.get(el)===h)return false;el.innerHTML=h;LH.set(el,h);return true}
function render(){PST=null;DST=null;if(rq){cancelAnimationFrame(rq);rq=0}
  if(!uid){setHTML(meEl,'');renderCrest();setHTML(app,loginView());return}
  if(!['players','clans'].every(k=>loaded.has(k))){setHTML(app,'<div class="empty">Загружаем данные…</div>');return}
  syncSubs();renderCrest();
  const p=me();
  setHTML(meEl,`<span class="onl" title="Игроков на сайте сейчас"><i class="dot"></i>${onlineCount()} онлайн</span>`+(p?`<div class="mecard">${pava(uid,'sm')}<div class="mecol"><span class="merole">${esc(RN[roleOf(uid)]||'Без гильдии')}</span><button class="lnk nk me-nk" data-a="viewp" data-id="${esc(uid)}">${esc(p.nick)}</button><button class="mebal" data-tab="shop" title="Баланс — открыть магазин рамок">🪙 ${coins(uid)}<i>⭐ ${pst(uid).pts}</i></button></div></div>`:'')+(p?bellBtn():'')+'<button class="out" data-a="logout">Выйти</button>');
  if(!p){setHTML(app,regView());return}
  const c=myClan(),req=c&&myRank()>=2?Object.values(S.requests).filter(r=>r.clan===c).length:0;
  const inc=c&&canWar()?Object.values(S.wars).filter(w=>w.b===c&&w.status==='pending'||((w.a===c||w.b===c)&&w.status==='reported'&&w.by!==c)).length:0;
  const fr=Object.values(S.friends).filter(f=>f.status==='pending'&&f.from!==uid).length;
  let seen=0;try{seen=+localStorage.getItem(seenKey())||0}catch(e){}
  if(tab==='chat'){seen=Date.now();try{localStorage.setItem(seenKey(),seen)}catch(e){}}
  const ment=S.chat.filter(m=>m.ts>seen&&m.uid!==uid&&mentionsMe(m.text)).length;
  const T=[['me','Профиль',0],['clan','Моя гильдия',req]];if(c)T.push(['chat','Чат гильдии',ment]);if(roleOf(uid)==='leader')T.push(['manage','Управление',0]);
  T.push(['wars','Войны',inc],['duels','Дуэли 1×1',duelTodo()],['top','Рейтинг',0],['find','Поиск',0],['friends','Друзья',fr+unreadDm()],['shop','Магазин',0],['support',owner?'Поддержка':'🛠 Поддержка',unreadSup()]);if(owner)T.push(['admin','Админ',0]);
  if(!T.some(t=>t[0]===tab))tab='me';
  const V={clan:()=>clanView(c)+(c?rulesBlock(c,true):''),chat:()=>chatView(c),manage:()=>manageView(c),wars:()=>warsView(c),top:()=>topView(c),find:()=>findView(c),friends:friendsView,me:()=>profileView(p),shop:shopView,duels:duelsView,support:supportView,admin:adminView};
  setHTML(app,`<nav class="tabs" role="tablist">${T.map(([k,n,b])=>`<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${n}${b?`<span class="n">${b}</span>`:''}</button>`).join('')}</nav>`+notifBar()+V[tab]());
  if(tab==='chat')scrollBox('msgs');if(tab==='friends'&&dmWith)scrollBox('dmmsgs');if(tab==='support')scrollBox('supmsgs');
  renderOvl();
}

const nickHint='<p class="mut" style="margin:6px 0 0">Можно любые символы: буквы, цифры, эмодзи, спецшрифты.</p>';
const guildFields=`<label for="gn">Название гильдии</label><input id="gn" name="gname" maxlength="60" required>${nickHint}
  <label for="gi">ID гильдии в Free Fire</label><input id="gi" name="gid" inputmode="numeric" pattern="[0-9]{10}" minlength="10" maxlength="10" title="Ровно 10 цифр" required placeholder="10 цифр">
  <label for="gp">Рабочий номер телефона лидера</label>${phoneRow('gp','')}
  <p class="mut" style="margin:6px 0 0">Номер увидят лидеры, вице-лидеры и офицеры других гильдий — чтобы договариваться о матчах.</p>`;
function regView(){return`<div class="card" style="max-width:600px;margin:0 auto"><h2>Регистрация</h2>
  <p class="mut">Один ID Free Fire — один аккаунт. <b>Ник и ID после регистрации изменить нельзя</b> — проверь их внимательно.</p>
  <form data-f="reg"><label for="rn">Ник в игре</label><input id="rn" name="nick" maxlength="50" required>${nickHint}
  <label for="ri">ID игрока в Free Fire</label><input id="ri" name="ffid" inputmode="numeric" pattern="[0-9]{10}" minlength="10" maxlength="10" title="Ровно 10 цифр" required placeholder="10 цифр">
  <label>Кем регистрируешься</label><div class="roles">${Object.entries(RN).map(([k,n])=>`<label><input type="radio" name="role" value="${k}" ${k==='player'?'checked':''}>${n}</label>`).join('')}</div>
  <fieldset data-for="leader" disabled><h3>Данные гильдии</h3>${guildFields}</fieldset>
  <fieldset data-for="member"><label for="rg">ID гильдии, куда вступаешь</label><input id="rg" name="join" inputmode="numeric" pattern="[0-9]{10}" minlength="10" maxlength="10" title="Ровно 10 цифр" placeholder="можно указать позже">
  <p class="mut" style="margin:6px 0 0">Заявку подтвердит лидер, вице-лидер или офицер гильдии.</p></fieldset>
  <div class="err" data-err></div><div class="row end"><button class="btn">Зарегистрироваться</button></div></form></div>`}

function profileView(p){const c=clanOf(uid),r=roleOf(uid),l=c?level(c):null,since=p.ts?new Date(p.ts).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}):'—';
  return`<div class="pwrap${bgCls(uid)}">${bgX(uid)}<div class="card phero">${pava(uid,'xxl')}<div class="grow"><h2 class="name">${esc(p.nick)}</h2>
  <dl class="kv"><dt>ID игрока</dt><dd>${esc(p.ffId)}</dd>
  <dt>Гильдия</dt><dd>${c?`<span class="who2">${framed(c,'sm')}<span><span class="name">${esc(clanName(c))}</span> <span class="mut">· ID ${esc(gidOf(c))}</span></span></span>`:'<span class="mut">не состоит в гильдии</span>'}</dd>
  ${c?`<dt>Роль</dt><dd><span class="role ${r}">${RN[r]}</span></dd><dt>Уровень гильдии</dt><dd>${l.n} · ${l.name}</dd>`:''}
  <dt>На сайте с</dt><dd>${since}</dd><dt>Друзей</dt><dd>${Object.values(S.friends).filter(f=>f.status==='accepted').length}</dd></dl>
  <div class="bio">${p.bio?esc(p.bio):'<span class="mut">Ты пока ничего не рассказал о себе — заполни «О себе» ниже.</span>'}</div></div></div>
  <div class="grid two" style="margin-top:16px"><div class="card"><h2>Редактировать профиль</h2>
  <div class="avaedit">${ava(p.ava,p.nick,'lg')}<div><label class="btn ghost file">Загрузить аватарку<input type="file" accept="image/*" data-up="me" hidden></label>
  ${p.ava?'<button class="btn ghost" data-a="avadel">Убрать</button>':''}<p class="mut" style="margin:6px 0 0">Квадратная картинка, лучше лицо или логотип.</p></div></div>
  <form data-f="bio"><label for="bio">О себе</label><textarea id="bio" name="bio" rows="4" maxlength="300" placeholder="Расскажи о себе: роль в команде, любимые режимы, когда обычно играешь…">${esc(p.bio||'')}</textarea>
  <div class="err" data-err></div><div class="row end"><button class="btn">Сохранить</button></div></form>
  <p class="mut">Ник и ID нельзя изменить — так никто не сможет выдать себя за другого игрока. Если при регистрации ошибка, напиши администратору сайта.</p></div>
  <div class="card"><h2>Приватность</h2><form data-f="privacy"><label for="pf">Кто может писать мне в личные сообщения</label>
  <select id="pf" name="dmFrom">${PRIV.map(([k,n])=>`<option value="${k}" ${k===(p.dmFrom||'staff')?'selected':''}>${n}</option>`).join('')}</select>
  <label class="chk"><input type="checkbox" name="dmFriends" ${p.dmFriends!==false?'checked':''}> Друзья могут писать всегда (кроме режима «Никто»)</label>
  <p class="mut">Если ты сам начал переписку, собеседник сможет тебе ответить при любой настройке.</p>
  <div class="row end"><button class="btn">Сохранить</button></div></form></div></div></div>`}

function clanView(c){
  if(!c){const r=S.requests[uid];
    return`<div class="grid two"><div class="card"><h2>Вступить в гильдию</h2>${r&&S.clans[r.clan]?`<p>Заявка в ${badge(r.clan)} на роль «${esc(RN[r.role]||'Игрок')}» ждёт подтверждения.</p><div class="row end"><button class="btn ghost" data-a="unreq">Отозвать заявку</button></div>`:
    `<form data-f="join"><label for="jg">ID гильдии</label><input id="jg" name="join" inputmode="numeric" pattern="[0-9]{10}" minlength="10" maxlength="10" title="Ровно 10 цифр" required>
    <label for="jr">Желаемая роль</label><select id="jr" name="role">${['player','officer','vice'].map(k=>`<option value="${k}">${RN[k]}</option>`).join('')}</select>
    <div class="err" data-err></div><div class="row end"><button class="btn">Отправить заявку</button></div></form><p class="mut">Не знаешь ID? Найди гильдию на вкладке «Поиск».</p>`}</div>
    <div class="card"><h2>Зарегистрировать гильдию</h2><p class="mut">Ты станешь лидером. Один ID гильдии можно зарегистрировать только один раз.</p>
    <form data-f="guild">${guildFields}<div class="err" data-err></div><div class="row end"><button class="btn">Зарегистрировать</button></div></form></div></div>`}
  const cl=S.clans[c],r=record(c),l=level(c),ms=members(c),mr=roleOf(uid),rk=RK[mr],reqs=Object.entries(S.requests).filter(([id,q])=>q.clan===c&&S.players[id]&&!clanOf(id));
  const noPhone=mr==='leader'&&!S.contacts[uid];
  return`<div class="grid two"><div class="card"><div class="clanhead">${framed(c,'xl')}<div><h2 class="name">${esc(cl.name)}</h2><span class="mut">ID гильдии <b>${esc(cl.gid)}</b> · ${ms.length}/${MAX} в составе · ${ms.filter(([id])=>isOn(id)).length} онлайн · ты: ${RN[mr]}</span>${cl.desc?`<p class="motto">${esc(cl.desc)}</p>`:''}</div></div>
  <div class="lvlbar"><span>Уровень ${l.n} · рамка «${l.name}»</span><span class="mut">${l.fixed?'уровень задан администратором':l.n<100?`${l.xp}/${l.nextXp} очков до ур. ${l.n+1}${l.n%5===0?' — новая рамка!':''}`:'максимальный уровень'}</span><i style="width:${l.fixed||l.n>=100?100:Math.round((l.xp-l.curXp)*100/XP_LVL)}%"></i></div>
  <p class="mut" style="margin:6px 0 0">Очки: победа +${XP_WIN}, поражение +${XP_LOSS}. ${XP_LVL} очков = уровень, каждые 5 уровней — новая рамка.</p>
  <div class="stats"><div><b>${r.w}</b>победы</div><div><b>${r.l}</b>поражения</div><div><b>${r.w+r.l?Math.round(r.w*100/(r.w+r.l)):0}%</b>винрейт</div></div>
  ${noPhone?`<form data-f="phone" class="war"><b>Укажи рабочий телефон лидера</b>${phoneRow('np','')}<div class="err" data-err></div><div class="row end"><button class="btn">Сохранить</button></div></form>`:''}
  <h3>Состав</h3><ul class="list">${ms.map(([id,p])=>{const tr=roleOf(id),canKick=id!==uid&&rk>=2&&rk>RK[tr],canRole=id!==uid&&rk>=3&&rk>RK[tr];
    return`<li>${pava(id)}<span class="grow"><button class="lnk" data-a="viewp" data-id="${esc(id)}">${esc(p.nick)}</button>${dot(id)} <span class="role ${tr}">${RN[tr]}</span><br><span class="mut">ID ${esc(p.ffId)}</span></span>
    ${canRole?`<select data-role="${esc(id)}" aria-label="Роль">${below(mr).map(k=>`<option value="${k}" ${k===tr?'selected':''}>${RN[k]}</option>`).join('')}</select>`:''}
    ${canKick?`<button class="btn ghost" data-a="kick" data-id="${esc(id)}">Удалить</button>`:''}</li>`}).join('')}</ul>
  ${mr!=='leader'?'<div class="row end"><button class="btn ghost" data-a="leave">Выйти из гильдии</button></div>':''}</div>
  <div class="card"><h2>Добавить в состав</h2>${rk>=2?(ms.length>=MAX?`<div class="empty">Гильдия заполнена: ${MAX}/${MAX}.</div>`:`<p class="mut">Игрок должен быть зарегистрирован на сайте и не состоять в другой гильдии. Мест: ${MAX-ms.length}.</p>
  <form data-f="add"><label for="af">ID игрока в Free Fire</label><input id="af" name="ffid" data-pick="p" maxlength="50" required placeholder="Начните вводить ник или ID" autocomplete="off">
  <label for="ar">Роль</label><select id="ar" name="role">${below(mr).map(k=>`<option value="${k}" ${k==='player'?'selected':''}>${RN[k]}</option>`).join('')}</select>
  <div class="err" data-err></div><div class="row end"><button class="btn cy">Добавить</button></div></form>`)+`
  <h3>Заявки на вступление</h3>${reqs.length?`<ul class="list">${reqs.map(([id,q])=>{const p=S.players[id],opts=below(mr),def=opts.includes(q.role)?q.role:'player';
    return`<li>${ava(p.ava,p.nick)}<span class="grow"><b>${esc(p.nick)}</b> · ID ${esc(p.ffId)}<br><span class="mut">просится: ${esc(RN[q.role]||'Игрок')}</span></span>
    <select data-reqrole="${esc(id)}" aria-label="Роль">${opts.map(k=>`<option value="${k}" ${k===def?'selected':''}>${RN[k]}</option>`).join('')}</select>
    <button class="btn" data-a="approve" data-id="${esc(id)}">Принять</button><button class="btn ghost" data-a="reject" data-id="${esc(id)}">✕</button></li>`}).join('')}</ul>`:'<div class="empty">Новых заявок нет. Дай игрокам ID гильдии — по нему они подают заявку.</div>'}`
  :'<div class="empty">Добавлять игроков могут лидер, вице-лидер и офицеры.</div>'}</div></div>`}

// ===== Чаты: гильдии и личные =====
function fmtMsg(text,pool){let h=esc(text);const nicks=[...new Set(pool.map(id=>S.players[id]?.nick).filter(Boolean))].sort((a,b)=>len(b)-len(a));
  const ph=[];for(const n of nicks){const e='@'+esc(n);if(h.includes(e)){h=h.split(e).join('\u0000'+ph.length+'\u0000');ph.push(`<span class="mention">${e}</span>`)}}
  return h.replace(/\u0000(\d+)\u0000/g,(_,i)=>ph[i])}
function msgList(arr,pool,empty,kind){if(!arr.length)return`<div class="empty">${empty}</div>`;
  return arr.map(m=>{const p=S.players[m.uid],mine=m.uid===uid,hit=!mine&&mentionsMe(m.text);const canDel=m.id&&(mine||(kind==='chat'&&(owner||myRank()>=3)));return`<div class="msg${mine?' mine':''}${hit?' hit':''}">${p?pava(m.uid,'sm'):ava('',m.nick,'sm')}<div class="bub"><div class="who">${p?`<button class="lnk nk" data-a="viewp" data-id="${esc(m.uid)}">${esc(p.nick)}</button>`:`<b>${esc(m.nick)}</b>`} <span class="mut">${hm(m.ts)}</span>${canDel?`<button class="mdel" data-a="delmsg" data-id="${kind}:${esc(m.id)}" title="Удалить сообщение" aria-label="Удалить сообщение">✕</button>`:''}</div>${fmtMsg(m.text,pool)}</div></div>`}).join('')}
const chatPool=()=>members(chatClan).map(([id])=>id);
function chatView(c){return`<div class="card chat"><h2>Чат гильдии <span class="name">${esc(clanName(c))}</span></h2><p class="mut">Видят только участники гильдии. Напиши <b>@</b>, чтобы упомянуть игрока.</p>
  <div class="msgs" id="msgs">${msgList(S.chat,chatPool(),'Сообщений пока нет. Напиши первым!','chat')}</div>
  <div class="sugg" id="sugg"></div>
  ${emoPanel('chat')}<form data-f="chat" class="row"><input name="text" maxlength="300" required autocomplete="off" placeholder="Сообщение… (@ — упомянуть)" class="grow" aria-label="Сообщение">${emoBtn('chat')}<button class="btn">Отправить</button></form></div>`}
function scrollBox(id){const m=document.getElementById(id);if(m)m.scrollTop=m.scrollHeight}
function refreshBox(id,html){const m=document.getElementById(id);if(!m)return;LH.delete(app);const atEnd=m.scrollHeight-m.scrollTop-m.clientHeight<80;m.innerHTML=html;if(atEnd)scrollBox(id)}
function onChat(){checkNotif();if(tab==='chat'&&document.getElementById('msgs')){refreshBox('msgs',msgList(S.chat,chatPool(),'Сообщений пока нет. Напиши первым!','chat'));try{localStorage.setItem(seenKey(),Date.now())}catch(e){}}
  else if(tab!=='manage'){const ae=document.activeElement;if(!(ae&&ae.closest&&ae.closest('form')))render()}}
function onDm(){if(dmPair)try{localStorage.setItem('dmSeen_'+uid+'_'+dmPair,Date.now())}catch(e){}refreshBox('dmmsgs',tgMsgs())}
function showSugg(input){const box=document.getElementById('sugg');if(!box)return;const m=input.value.slice(0,input.selectionStart).match(/@([^@\n]*)$/);
  if(!m){box.innerHTML='';return}const q=m[1].toLowerCase();const hits=chatPool().filter(id=>id!==uid&&String(S.players[id].nick).toLowerCase().startsWith(q)).slice(0,6);
  box.innerHTML=hits.map(id=>`<button type="button" class="chip" data-a="ment" data-id="${esc(id)}">${ava(S.players[id].ava,S.players[id].nick,'sm')}@${esc(S.players[id].nick)}</button>`).join('')}

// ===== Управление гильдией (только лидер) =====
function manageView(c){const cl=S.clans[c],ms=members(c).filter(([id])=>id!==uid),ph=S.contacts[uid]?.phone||'';
  return`<div class="grid two"><div class="card"><h2>Управление гильдией</h2>
  <div class="avaedit">${framed(c,'xl')}<div><label class="btn ghost file">Загрузить аватарку гильдии<input type="file" accept="image/*" data-up="clan" hidden></label>
  ${cl.ava?'<button class="btn ghost" data-a="cavadel">Убрать</button>':''}</div></div>
  <form data-f="clanedit"><label for="cn">Название гильдии</label><input id="cn" name="gname" maxlength="60" required value="${esc(cl.name)}">${nickHint}
  <label for="cd">Девиз / описание</label><textarea id="cd" name="desc" rows="2" maxlength="160">${esc(cl.desc||'')}</textarea>
  <label for="cp">Рабочий телефон лидера</label>${phoneRow('cp',ph)}
  <div class="err" data-err></div><div class="row end"><button class="btn">Сохранить</button></div></form></div>
  <div class="card"><h2>Лидерство</h2>${ms.length?`<form data-f="transfer"><label for="tl">Передать лидерство</label><select id="tl" name="to">${ms.map(([id,p])=>`<option value="${esc(id)}">${esc(p.nick)} · ${RN[roleOf(id)]}</option>`).join('')}</select>
  <p class="mut">Ты станешь вице-лидером. Новый лидер должен будет указать свой телефон.</p><div class="row end"><button class="btn cy">Передать</button></div></form>`:'<div class="empty">В гильдии пока никого, кроме тебя.</div>'}
  <h3>Опасная зона</h3><p class="mut">Распустить гильдию может только лидер. Нужно подтвердить 3 раза. Все участники выйдут из гильдии.</p><div class="row end"><button class="btn red" data-a="disband">Распустить гильдию</button></div></div></div>${framePicker(c)}`}

// ===== Войны =====
function warCard(id,w,c){const mine=c&&(w.a===c||w.b===c),boss=canWar(),other=w.a===c?w.b:w.a;let act='';
  if(mine&&boss){
    if(w.status==='pending'&&w.b===c)act=`<button class="btn" data-a="accept" data-id="${esc(id)}">Принять вызов</button><button class="btn ghost" data-a="decline" data-id="${esc(id)}">Отклонить</button>`;
    else if(w.status==='pending')act=`<button class="btn ghost" data-a="cancel" data-id="${esc(id)}">Отменить вызов</button>`;
    else if(w.status==='accepted')act=`<span class="mut grow">Кто победил?</span><button class="btn" data-a="won" data-id="${esc(id)}">Мы</button><button class="btn ghost" data-a="lost" data-id="${esc(id)}">${esc(clanName(other))}</button>`;
    else if(w.status==='reported'&&w.by!==c)act=`<span class="mut grow">Соперник заявил победу: ${esc(clanName(w.winner))}</span><button class="btn" data-a="confirm" data-id="${esc(id)}">Подтвердить</button><button class="btn ghost" data-a="dispute" data-id="${esc(id)}">Оспорить</button>`;
    else if(w.status==='reported')act='<span class="mut">Ждём, пока соперник подтвердит результат</span>';}
  return`<div class="war"><div class="vs">${badge(w.a)}<span class="x">VS</span>${badge(w.b)}<span class="grow"></span><span class="st ${esc(w.status)}">${ST[w.status]||''}</span></div>
  <div class="mut" style="margin-top:6px">${sexTag(w.sex)}ID ${esc(gidOf(w.a))} vs ${esc(gidOf(w.b))} · ${esc(w.mode)} · до ${esc(w.bo)} побед · ${fmt(w.when)}</div>
  ${mine&&canPhones()&&other&&S.clans[other]?`<div class="mut" style="margin-top:4px">Телефон лидера соперника: ${leaderPhone(other)}</div>`:''}
  ${w.msg?`<p style="margin:8px 0 0">«${esc(w.msg)}»</p>`:''}${act?`<div class="row end">${act}</div>`:''}</div>`}
const histRow=w=>`<li class="hist">${badge(w.a)}<span class="x">VS</span>${badge(w.b)}<span class="grow"></span><span class="st done">Завершён</span></li>`;

function warsView(c){const all=Object.entries(S.wars).sort((x,y)=>(y[1].ts||0)-(x[1].ts||0));
  const mine=all.filter(([,w])=>c&&(w.a===c||w.b===c)),fin=['done','declined','cancelled'],active=mine.filter(([,w])=>!fin.includes(w.status)),hist=mine.filter(([,w])=>w.status==='done');
  const others=Object.entries(S.clans).filter(([id])=>id!==c);
  const form=!c?'<div class="empty">Вступи в гильдию или зарегистрируй свою.</div>':!canWar()?'<div class="empty">Вызывать на войну могут лидер, вице-лидер и офицеры.</div>':!others.length?'<div class="empty">Других гильдий пока нет.</div>':
  `<form data-f="war"><label for="wb">Соперник</label><select id="wb" name="b" required>${others.map(([id,k])=>`<option value="${esc(id)}">${esc(k.name)} · ID ${esc(k.gid)}</option>`).join('')}</select>
  <label for="wsx">Состав</label><div class="seg" id="wsx"><label><input type="radio" name="sex" value="m" checked><span>♂ Мужской</span></label><label><input type="radio" name="sex" value="f"><span>♀ Женский</span></label></div>
  <label for="wm">Режим</label><select id="wm" name="mode">${MODES.map(m=>`<option>${m}</option>`).join('')}</select>
  <div class="row"><div class="grow"><label for="wo">Играем до</label><select id="wo" name="bo"><option>1</option><option selected>2</option><option>3</option></select></div>
  <div class="grow"><label for="ww">Когда</label><input id="ww" type="datetime-local" name="when"></div></div>
  <label for="wt">Сообщение сопернику</label><textarea id="wt" name="msg" rows="2" maxlength="200"></textarea>
  <div class="row end"><button class="btn">Бросить вызов</button></div></form>`;
  return`<div class="grid two"><div class="card"><h2>Активные войны</h2>${active.length?active.map(([id,w])=>warCard(id,w,c)).join(''):'<div class="empty">Нет активных вызовов.</div>'}
  ${hist.length?`<h3>История войн</h3><ul class="list">${hist.slice(0,30).map(([,w])=>histRow(w)).join('')}</ul>`:''}</div><div class="card"><h2>Новый вызов</h2>${form}</div></div>`}

function topView(c){const rows=Object.entries(S.clans).map(([id,k])=>({id,k,...record(id),m:members(id).length,lv:level(id)})).sort((a,b)=>b.w-a.w||a.l-b.l),ph=canPhones();
  return`<div class="card"><h2>Рейтинг гильдий</h2><p class="mut">Считаются только войны, результат которых подтвердили обе стороны.</p>
  ${rows.length?`<div style="overflow-x:auto"><table><thead><tr><th>#</th><th>Гильдия</th><th>Ур.</th><th class="r">Состав</th><th class="r">П</th><th class="r">Пр</th><th>Лидер</th><th></th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td><div class="who2">${framed(r.id,'sm')}<span><button class="lnk name" data-a="openg" data-id="${esc(r.k.gid)}" title="Открыть гильдию">${esc(r.k.name)}</button><br><span class="mut">ID ${esc(r.k.gid)}</span></span></div></td><td><span class="lv">${r.lv.n}</span></td><td class="r">${r.m}/${MAX}</td><td class="r">${r.w}</td><td class="r">${r.l}</td>
  <td>${leaderCell(r.k.leader)}</td><td class="r">${canWar()&&r.id!==c?`<button class="btn cy" data-a="pick" data-id="${esc(r.id)}">Вызвать</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Гильдий пока нет.</div>'}</div>`+duelTop()+playersTop()}

// ===== Поиск (с подбором по мере ввода) =====
function guildCard(id,c){const k=S.clans[id],r=record(id),l=level(id),L=S.players[k.leader],ms=members(id);
  return`<div class="war"><div class="clanhead">${framed(id,'lg')}<div><h3 style="margin:0" class="name">${esc(k.name)}</h3><span class="mut">ID ${esc(k.gid)} · ур. ${l.n} ${l.name} · ${ms.length}/${MAX} · ${ms.filter(([pid])=>isOn(pid)).length} онлайн · ${r.w} П / ${r.l} Пр</span>${k.desc?`<p class="motto">${esc(k.desc)}</p>`:''}</div></div>
  <p class="mut" style="margin:8px 0 0">Лидер: ${L?`<button class="lnk" data-a="viewp" data-id="${esc(k.leader)}">${esc(L.nick)}</button>`:'—'}${canPhones()?` · телефон: ${leaderPhone(id)}`:''}</p>
  <ul class="list">${ms.slice(0,MAX).map(([pid,p])=>`<li>${pava(pid,'sm')}<span class="grow"><button class="lnk" data-a="viewp" data-id="${esc(pid)}">${esc(p.nick)}</button>${dot(pid)} <span class="role ${roleOf(pid)}">${RN[roleOf(pid)]}</span></span></li>`).join('')}</ul>
  ${rulesBlock(id,false)}
  <div class="row end">${!c&&!S.requests[uid]&&ms.length<MAX?`<button class="btn" data-a="joinid" data-id="${esc(id)}">Подать заявку</button>`:''}${canWar()&&c&&id!==c?`<button class="btn cy" data-a="pick" data-id="${esc(id)}">Вызвать на войну</button>`:''}</div></div>`}
function pActions(id){if(!id||id===uid||!S.players[id])return'';const fs_=friendState(id),b=[];
  if(canDm(id))b.push(`<button class="btn" data-a="dm" data-id="${esc(id)}">Написать</button>`);
  b.push(`<button class="btn ghost" data-a="dpick" data-id="${esc(id)}">⚔ Вызвать 1×1</button>`);
  if(fs_==='')b.push(`<button class="btn cy" data-a="fadd" data-id="${esc(id)}">В друзья</button>`);else if(fs_==='out')b.push('<span class="mut">Заявка в друзья отправлена</span>');else if(fs_==='in')b.push(`<button class="btn cy" data-a="facc" data-id="${esc(id)}">Принять в друзья</button>`);
  return b.join('')}
function leaderCell(id){const p=S.players[id];if(!p)return'<span class="mut">—</span>';
  return`<div class="who2">${pava(id,'sm')}<button class="lnk name" data-a="viewp" data-id="${esc(id)}">${esc(p.nick)}</button>${canDm(id)?`<button class="btn ghost mini" data-a="dm" data-id="${esc(id)}">Написать</button>`:''}</div>`}
function profileCard(id){const p=S.players[id],cl=clanOf(id);
  return`<div class="pcard">${pava(id,'xl')}<div class="grow"><h2 class="name" style="margin:0">${esc(p.nick)}</h2><div class="mut">ID ${esc(p.ffId)} · <span class="pts" title="Рейтинг игрока">⭐ ${pst(id).pts}</span> · <span class="mut">${pst(id).w} П / ${pst(id).l} Пр</span></div>${p.bio?`<div class="bio">${esc(p.bio)}</div>`:''}
  <div style="margin-top:6px">${cl?`${badge(cl)} <span class="role ${roleOf(id)}">${RN[roleOf(id)]}</span>`:'<span class="mut">без гильдии</span>'}</div>
  ${id!==uid&&!canDm(id)?'<p class="mut" style="margin:6px 0 0">Игрок ограничил, кто может писать ему в личные сообщения.</p>':''}
  <div class="row" style="margin-top:10px">${pActions(id)}${cl?`<button class="btn ghost" data-a="openg" data-id="${esc(S.clans[cl].gid)}">Гильдия</button>`:''}</div></div></div>`}
function playerCard(id){const p=S.players[id],cl=clanOf(id);
  let btn=pActions(id);
  return`<li>${pava(id)}<span class="grow"><button class="lnk" data-a="viewp" data-id="${esc(id)}">${esc(p.nick)}</button><br><span class="mut">ID ${esc(p.ffId)} · ${cl?`${esc(clanName(cl))}, ${RN[roleOf(id)]}`:'без гильдии'}</span></span>${btn}</li>`}
function guildResults(c){if(!findG.trim())return'';const q=findG.trim().toLowerCase(),d=digits(q),num=d&&d===q;
  const ex=num?Object.keys(S.clans).find(id=>S.clans[id].gid===d):'';
  const hits=ex?[ex]:Object.keys(S.clans).filter(id=>{const k=S.clans[id];return num?String(k.gid).startsWith(d):String(k.name).toLowerCase().includes(q)}).sort((a,b)=>String(S.clans[a].gid).localeCompare(String(S.clans[b].gid))).slice(0,30);
  if(!hits.length)return'<div class="empty">Гильдий не нашли.</div>';if(hits.length===1)return guildCard(hits[0],c);
  return`<ul class="list">${hits.map(id=>{const k=S.clans[id];return`<li>${framed(id)}<span class="grow"><b class="name">${esc(k.name)}</b><br><span class="mut">ID ${num?`<mark>${esc(k.gid.slice(0,d.length))}</mark>${esc(k.gid.slice(d.length))}`:esc(k.gid)} · ${members(id).length}/${MAX}</span></span><button class="btn ghost" data-a="openg" data-id="${esc(k.gid)}">Открыть</button></li>`}).join('')}</ul>`}
function playerResults(){if(!findP.trim())return'';const q=findP.trim().toLowerCase(),d=digits(q),num=d&&d===q;
  const hits=pMatch(findP,30).map(x=>x.id);
  return hits.length?`<ul class="list">${hits.map(playerCard).join('')}</ul>`:'<div class="empty">Никого не нашли.</div>'}
function findView(c){
  return`<div class="grid two"><div class="card"><h2>Поиск гильдии</h2><p class="mut">Начни вводить ID — подберём гильдии по первым цифрам. Или введи часть названия.</p><form data-f="findg" class="row"><input name="q" maxlength="60" placeholder="ID или название" class="grow" value="${esc(findG)}" aria-label="ID или название гильдии" autocomplete="off"></form><div id="gres">${guildResults(c)}</div></div>
  <div class="card"><h2>Поиск игроков</h2><p class="mut">Начни вводить ID или ник.</p><form data-f="findp" class="row"><input name="q" maxlength="50" placeholder="ID или ник" class="grow" value="${esc(findP)}" aria-label="ID или ник игрока" autocomplete="off"></form><div id="pres">${playerResults()}</div></div></div>`}

// ===== Друзья и личные сообщения =====
// ===== Друзья и личные сообщения — в стиле Telegram =====
const tgTime=ts=>{if(!ts)return'';const d=new Date(ts),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit'})};
const tgSeen=id=>{if(isOn(id))return'<span class="tg-st on">в сети</span>';const s=+S.players[id]?.seen||0;return`<span class="tg-st">${s?'был(а) '+hm(s):'был(а) давно'}</span>`};
const tgAv=(id,cls='')=>{const p=S.players[id];return`<span class="tg-av ${cls}">${ava(p?.ava,p?.nick)}${isOn(id)?'<i class="dot"></i>':''}</span>`};
function tgFriends(){return Object.entries(S.friends).map(([k,f])=>({k,f,o:f.users.find(x=>x!==uid)})).filter(x=>S.players[x.o])}
function tgList(){const q=fq.trim().toLowerCase(),hit=id=>!q||String(S.players[id].nick).toLowerCase().includes(q)||String(S.players[id].ffId).startsWith(q);
  const all=tgFriends();
  if(fTab==='friends'){const fr=all.filter(x=>x.f.status==='accepted'&&hit(x.o)).sort((a,b)=>(isOn(b.o)-isOn(a.o))||String(S.players[a.o].nick).localeCompare(String(S.players[b.o].nick)));
    if(!fr.length)return`<li class="tg-none">${q?'Никого не нашли':'Пока нет друзей.<br>Найди игроков на вкладке «Поиск».'}</li>`;
    return fr.map(x=>{const p=S.players[x.o],cl=clanOf(x.o);return`<li class="tg-item${x.o===dmWith?' on':''}" data-a="${canDm(x.o)?'dm':'viewp'}" data-id="${esc(x.o)}">${tgAv(x.o)}<div class="tg-mid"><div class="tg-top"><button class="lnk nk tg-nick" data-a="viewp" data-id="${esc(x.o)}" title="Открыть профиль">${esc(p.nick)}</button><button class="tg-x" data-a="fdel" data-id="${esc(x.o)}" title="Удалить из друзей" aria-label="Удалить из друзей">✕</button></div><div class="tg-bot"><span class="tg-prev">${isOn(x.o)?'<span class="tg-st on">в сети</span>':(cl?esc(clanName(cl)):'без гильдии')}</span></div></div></li>`}).join('')}
  if(fTab==='req'){const inc=all.filter(x=>x.f.status==='pending'&&x.f.from!==uid),out=all.filter(x=>x.f.status==='pending'&&x.f.from===uid);
    if(!inc.length&&!out.length)return'<li class="tg-none">Заявок нет</li>';
    const row=(x,b)=>{const p=S.players[x.o];return`<li class="tg-item" data-a="viewp" data-id="${esc(x.o)}">${tgAv(x.o)}<div class="tg-mid"><div class="tg-top"><button class="lnk nk tg-nick" data-a="viewp" data-id="${esc(x.o)}" title="Открыть профиль">${esc(p.nick)}</button></div><div class="tg-bot"><span class="tg-prev">ID ${esc(p.ffId)}</span></div><div class="tg-acts">${b}</div></div></li>`};
    return(inc.length?'<li class="tg-sec">Входящие</li>'+inc.map(x=>row(x,`<button class="btn mini" data-a="facc" data-id="${esc(x.o)}">Принять</button><button class="btn ghost mini" data-a="fdel" data-id="${esc(x.o)}">Отклонить</button>`)).join(''):'')
      +(out.length?'<li class="tg-sec">Отправленные</li>'+out.map(x=>row(x,`<button class="btn ghost mini" data-a="fdel" data-id="${esc(x.o)}">Отменить</button>`)).join(''):'')}
  const convs=Object.entries(S.convs||{}).sort((a,b)=>b[1].ts-a[1].ts).map(([k,c])=>({k,c,o:(c.users||[]).find(x=>x!==uid)})).filter(x=>S.players[x.o]&&hit(x.o));
  if(!convs.length)return`<li class="tg-none">${q?'Ничего не нашли':'Чатов пока нет.<br>Открой «Друзья» и напиши кому-нибудь.'}</li>`;
  return convs.map(x=>{const p=S.players[x.o],nw=x.c.from!==uid&&x.c.ts>seenDm(x.k)&&x.o!==dmWith;
    return`<li class="tg-item${x.o===dmWith?' on':''}${nw?' unread':''}" data-a="${canDm(x.o)?'dm':'viewp'}" data-id="${esc(x.o)}">${tgAv(x.o)}<div class="tg-mid"><div class="tg-top"><button class="lnk nk tg-nick" data-a="viewp" data-id="${esc(x.o)}" title="Открыть профиль">${esc(p.nick)}</button><span class="tg-time">${x.c.from===uid?'<i class="tg-ck">✓</i>':''}${tgTime(x.c.ts)}</span></div><div class="tg-bot"><span class="tg-prev">${x.c.from===uid?'<span class="tg-you">Вы: </span>':''}${esc(x.c.last||'')}</span>${nw?'<span class="tg-badge">1</span>':''}</div></div></li>`}).join('')}
function tgMsgs(){const arr=S.dm||[];if(!arr.length)return'<div class="tg-hello"><b>Сообщений пока нет</b><span>Напиши первым 👋</span></div>';
  let day='';return arr.map(m=>{const mine=m.uid===uid,d=new Date(m.ts).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});const sep=d!==day?(day=d,`<div class="tg-day">${d}</div>`):'';
    return`${sep}<div class="tg-b${mine?' out':''}">${fmtMsg(m.text,[uid,dmWith])}<span class="tg-meta">${mine&&m.id?`<button class="mdel" data-a="delmsg" data-id="dm:${esc(m.id)}" title="Удалить сообщение" aria-label="Удалить сообщение">✕</button>`:''}${new Date(m.ts).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}${mine?'<i class="tg-ck">✓</i>':''}</span></div>`}).join('')}
function friendsView(){const all=tgFriends(),req=all.filter(x=>x.f.status==='pending'&&x.f.from!==uid).length,un=unreadDm();
  const d=dmWith&&canDm(dmWith)?S.players[dmWith]:null;
  const main=d?`<div class="tg-head">${tgAv(dmWith)}<div class="grow"><button class="lnk nk tg-name" data-a="viewp" data-id="${esc(dmWith)}">${esc(d.nick)}</button><br>${tgSeen(dmWith)}</div><button class="tg-x big" data-a="viewp" data-id="${esc(dmWith)}" title="Профиль" aria-label="Профиль">ⓘ</button><button class="tg-x big" data-a="closedm" title="Закрыть чат" aria-label="Закрыть чат">✕</button></div>
    <div class="tg-msgs" id="dmmsgs">${tgMsgs()}</div>
    <div class="tg-in">${emoPanel('dm')}<form data-f="dm"><button type="button" class="tg-emo" data-a="emo" data-id="dm" title="Эмодзи" aria-label="Эмодзи">😊</button><input name="text" maxlength="500" required autocomplete="off" placeholder="Сообщение" aria-label="Личное сообщение"><button class="tg-send" title="Отправить" aria-label="Отправить">➤</button></form></div>`
    :`<div class="tg-empty"><span>Выберите, кому хотели бы написать</span></div>`;
  const tb=(k,n,c)=>`<button class="${fTab===k?'on':''}" data-a="ftab" data-id="${k}">${n}${c?` <span class="tg-badge">${c}</span>`:''}</button>`;
  return`<div class="tg"><aside class="tg-side"><div class="tg-search"><input data-tgq placeholder="🔍 Поиск" value="${esc(fq)}" aria-label="Поиск по чатам и друзьям" autocomplete="off"></div>
    <div class="tg-tabs">${tb('chats','Чаты',un)}${tb('friends','Друзья',0)}${tb('req','Заявки',req)}</div>
    <ul class="tg-list" id="tglist">${tgList()}</ul></aside><section class="tg-main">${main}</section></div>`}

// ===== Окно профиля и увеличенная аватарка =====
let ovl=null;
function renderOvl(){if(!ovl){ovl=document.createElement('div');ovl.id='ovl';document.body.appendChild(ovl)}let h='';
  if(zoom)h=`<div class="ovbg"><div class="zoombox${zoom.doc?' zdoc':''}">${zoom.dl?`<a class="btn zdl" href="${esc(burl(zoom.src))}" download="${esc(zoom.dl)}">⬇ Скачать</a>`:''}${zoom.src?`<img src="${esc(burl(zoom.full||zoom.src))}" alt="Аватар"${!zoom.full&&!zoom.done&&!(akey(zoom.src) in AF)?' class="zload"':''}>`:`<span class="zbig">${esc(zoom.txt)}</span>`}<button class="mx" data-a="closez" aria-label="Закрыть">✕</button></div></div>`;
  else if(viewP&&S.players[viewP]){const p=S.players[viewP];h=`<div class="ovbg"><div class="modal${bgCls(viewP)}" role="dialog" aria-label="Профиль игрока">${bgX(viewP)}<button class="mx" data-a="closep" aria-label="Закрыть">✕</button><div class="mtitle">Профиль игрока ${viewP===uid?'<span class="mut">· это вы</span>':''}</div>${profileCard(viewP)}<div class="mfoot">${tgSeen(viewP)}</div></div></div>`}
  setHTML(ovl,h);document.body.classList.toggle('noscroll',!!h)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(zoom||viewP)){if(zoom)zoom=null;else viewP='';renderOvl()}});

// ===== Магазин рамок =====
function shopView(){const me_=S.players[uid],c=coins(uid),s=pst(uid),own=myFrames(uid),cur=pFrame(uid),my=ava(me_.ava,me_.nick,'lg'),ob=myBgs(uid),cb=pBg(uid);
  const btn=(on,has,lack,p,k,t)=>on?`<button class="btn ghost" data-a="unwear${k}" data-id="${t}">Снять</button>`:has?`<button class="btn cy" data-a="wear${k}" data-id="${t}">Надеть</button>`:lack>0?`<button class="btn ghost" disabled title="Не хватает ${lack} монет">🪙 ${p}</button>`:`<button class="btn" data-a="buy${k}" data-id="${t}">Купить · 🪙 ${p}</button>`;
  const st=(on,has)=>on?'<span class="sok">✓ Надета</span>':has?'<span class="sok mut">Куплена</span>':'';
  const item=t=>{const r=rarOf(t),has=own.includes(t),on=cur===t;
    return`<div class="sitem${on?' on':''}${has?' own':''}" style="--rc:${r.c}"><div class="sprev">${sfBox(t,my,'lg',SF_NAMES[t])}</div><b class="sname">${esc(SF_NAMES[t])}</b><span class="srar">${r.n}</span><div class="sbtn">${st(on,has)}${btn(on,has,r.p-c,r.p,'f',t)}</div></div>`};
  const bitem=t=>{const r=bgRar(t),has=ob.includes(t),on=cb===t;
    return`<div class="sitem${on?' on':''}${has?' own':''}" style="--rc:${r.c}"><div class="bgprev pbg pb${t}">${bgXi(t)}${pava(uid,'sm')}<b class="bgnick">${esc(me_.nick)}</b></div><b class="sname">${esc(BG_NAMES[t])}</b><span class="srar">${r.n}</span><div class="sbtn">${on?'<span class="sok">✓ Установлен</span>':st(on,has)}${btn(on,has,r.p-c,r.p,'b',t)}</div></div>`};
  return`<div class="card shophead"><div class="who2">${pava(uid,'xl')}<div><h2 style="margin:0">Магазин</h2><p class="mut" style="margin:4px 0 0">Рамки для аватарки и фоны профиля — как в Steam. Их видят все: в чатах, составе, рейтинге и в вашем профиле.</p></div></div>
    <div class="stats"><div><b>🪙 ${c}</b>монет</div><div><b>⭐ ${s.pts}</b>рейтинг</div><div><b>${s.w}</b>победы</div><div><b>${s.l}</b>поражения</div></div>
    <p class="mut" style="margin:8px 0 0">За каждую подтверждённую победу вашей гильдии: <b>+${COIN_WIN} монет</b> и <b>+${PTS_WIN}</b> к рейтингу. За поражение: <b>−${PTS_LOSS}</b> к рейтингу (если рейтинг 0 — ничего не меняется).</p></div>
    <div class="card"><h2>Рамки аватара</h2>${RAR.map((r,i)=>`<h3 style="color:${r.c}">${r.n} <span class="mut" style="font-size:14px">· 🪙 ${r.p}</span></h3><div class="sgrid">${SF_NAMES.map((_,t)=>t).filter(t=>FRR[t]===i).map(item).join('')}</div>`).join('')}</div>
    <div class="card"><h2>Фоны профиля</h2><p class="mut">Фон показывается в вашем профиле и в окне, которое видят другие игроки, когда нажимают на ваш ник.</p><div class="sgrid">${BG_NAMES.map((_,t)=>t).sort((x,y)=>BGR[x]-BGR[y]||x-y).map(bitem).join('')}</div></div>`}
function playersTop(){const rows=Object.keys(S.players).map(id=>({id,...pst(id)})).filter(r=>r.w+r.l>0).sort((a,b)=>b.pts-a.pts||b.w-a.w||a.l-b.l).slice(0,50);
  return`<div class="card"><h2>Рейтинг игроков</h2><p class="mut">Победа гильдии: +${PTS_WIN} каждому участнику, поражение: −${PTS_LOSS} (не ниже 0).</p>
  ${rows.length?`<div style="overflow-x:auto"><table><thead><tr><th>#</th><th>Игрок</th><th>Гильдия</th><th class="r">Рейтинг</th><th class="r">П</th><th class="r">Пр</th></tr></thead><tbody>${rows.map((r,i)=>{const p=S.players[r.id],cl=clanOf(r.id);
    return`<tr${r.id===uid?' class="mine"':''}><td>${i+1}</td><td><div class="who2">${pava(r.id,'sm')}<button class="lnk nk" data-a="viewp" data-id="${esc(r.id)}">${esc(p.nick)}</button></div></td><td>${cl?esc(clanName(cl)):'<span class="mut">—</span>'}</td><td class="r"><b class="pts">⭐ ${r.pts}</b></td><td class="r">${r.w}</td><td class="r">${r.l}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Пока никто не сыграл подтверждённых войн.</div>'}</div>`}

// ===== Дуэли 1×1 (личный рейтинг: победа +2, поражение −1, не ниже 0) =====
const DMODES=['Lone Wolf 1×1','Clash Squad 1×1','Тренировка 1×1'];
let DST=null;
function dStats(){if(DST)return DST;const m={},g=id=>m[id]||(m[id]={pts:0,w:0,l:0});
  const done=Object.values(S.duels||{}).filter(d=>d.status==='done'&&d.winner).sort((x,y)=>(x.doneTs||x.ts||0)-(y.doneTs||y.ts||0));
  for(const d of done){const lo=d.winner===d.a?d.b:d.a,W=g(d.winner),L=g(lo);W.pts+=PTS_WIN;W.w++;L.pts=Math.max(0,L.pts-PTS_LOSS);L.l++}
  return DST=m}
const dst=id=>dStats()[id]||{pts:0,w:0,l:0};
const myDuels=()=>Object.entries(S.duels||{}).filter(([,d])=>d.a===uid||d.b===uid).sort((x,y)=>(y[1].ts||0)-(x[1].ts||0));
const duelTodo=()=>myDuels().filter(([,d])=>(d.status==='pending'&&d.b===uid)||(d.status==='reported'&&d.by!==uid)).length;
const pName=id=>S.players[id]?esc(S.players[id].nick):'игрок';
const pLink=id=>S.players[id]?`<div class="who2">${pava(id,'sm')}<button class="lnk nk" data-a="viewp" data-id="${esc(id)}">${esc(S.players[id].nick)}</button></div>`:'<span class="mut">игрок удалён</span>';
function duelCard(id,d){const other=d.a===uid?d.b:d.a;let act='';
  if(d.status==='pending'&&d.b===uid)act=`<button class="btn" data-a="dacc" data-id="${esc(id)}">Принять вызов</button><button class="btn ghost" data-a="ddec" data-id="${esc(id)}">Отклонить</button>`;
  else if(d.status==='pending')act=`<span class="mut grow">Ждём ответа соперника</span><button class="btn ghost" data-a="dcan" data-id="${esc(id)}">Отменить вызов</button>`;
  else if(d.status==='accepted')act=`<span class="mut grow">Кто победил?</span><button class="btn" data-a="dwon" data-id="${esc(id)}">Я</button><button class="btn ghost" data-a="dlost" data-id="${esc(id)}">${pName(other)}</button>`;
  else if(d.status==='reported'&&d.by!==uid)act=`<span class="mut grow">Соперник заявил: победил ${d.winner===uid?'ты':pName(d.winner)}</span><button class="btn" data-a="dconf" data-id="${esc(id)}">Подтвердить</button><button class="btn ghost" data-a="ddisp" data-id="${esc(id)}">Оспорить</button>`;
  else if(d.status==='reported')act='<span class="mut">Ждём, пока соперник подтвердит результат</span>';
  return`<div class="war duel"><div class="vs">${pLink(d.a)}<span class="x">VS</span>${pLink(d.b)}<span class="grow"></span><span class="st ${esc(d.status)}">${ST[d.status]||''}</span></div>
  <div class="mut" style="margin-top:6px">${sexTag(d.sex)}${esc(d.mode||'1×1')} · до ${esc(d.bo||1)} побед · ${fmt(d.when)}</div>
  ${d.msg?`<p style="margin:8px 0 0">«${esc(d.msg)}»</p>`:''}${act?`<div class="row end">${act}</div>`:''}</div>`}
function duelTop(){const rows=Object.keys(S.players).map(id=>({id,...dst(id)})).filter(r=>r.w+r.l>0).sort((a,b)=>b.pts-a.pts||b.w-a.w||a.l-b.l).slice(0,50);
  return`<div class="card"><h2>Рейтинг 1×1</h2><p class="mut">Только личные дуэли. Победа: +${PTS_WIN}, поражение: −${PTS_LOSS} (если 0 — ничего не меняется).</p>
  ${rows.length?`<div style="overflow-x:auto"><table><thead><tr><th>#</th><th>Игрок</th><th>Гильдия</th><th class="r">Рейтинг</th><th class="r">П</th><th class="r">Пр</th><th></th></tr></thead><tbody>${rows.map((r,i)=>{const cl=clanOf(r.id);
    return`<tr${r.id===uid?' class="mine"':''}><td>${i+1}</td><td>${pLink(r.id)}</td><td>${cl?esc(clanName(cl)):'<span class="mut">—</span>'}</td><td class="r"><b class="pts">⭐ ${r.pts}</b></td><td class="r">${r.w}</td><td class="r">${r.l}</td><td class="r">${r.id!==uid?`<button class="btn mini" data-a="dpick" data-id="${esc(r.id)}">Вызвать 1×1</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Пока никто не сыграл дуэлей. Будь первым!</div>'}</div>`}
function duelsView(){const all=myDuels(),fin=['done','declined','cancelled'],act=all.filter(([,d])=>!fin.includes(d.status)),hist=all.filter(([,d])=>d.status==='done').slice(0,20),s=dst(uid);
  return`<div class="grid two"><div class="card"><h2>Вызвать на 1×1</h2>
  <div class="stats" style="margin-bottom:12px"><div><b>⭐ ${s.pts}</b>рейтинг 1×1</div><div><b>${s.w}</b>победы</div><div><b>${s.l}</b>поражения</div></div>
  <form data-f="duel"><label for="dff">ID соперника</label><input id="dff" name="ff" data-pick="p" maxlength="50" required placeholder="Начните вводить ник или ID соперника" autocomplete="off">
  <label for="dsx">Состав</label><div class="seg" id="dsx"><label><input type="radio" name="sex" value="m" checked><span>♂ Мужской</span></label><label><input type="radio" name="sex" value="f"><span>♀ Женский</span></label></div>
  <label for="dmo">Режим</label><select id="dmo" name="mode">${DMODES.map(m=>`<option>${m}</option>`).join('')}</select>
  <div class="row"><div class="grow"><label for="dbo">Играем до</label><select id="dbo" name="bo"><option>1</option><option selected>2</option><option>3</option><option>5</option></select></div>
  <div class="grow"><label for="dwh">Когда</label><input id="dwh" type="datetime-local" name="when"></div></div>
  <label for="dms">Сообщение</label><input id="dms" name="msg" maxlength="120" placeholder="Например: жду в 20:00, без читов" autocomplete="off">
  <button class="btn" style="margin-top:12px">Отправить вызов</button><p class="err" data-err></p></form>
  <p class="mut" style="margin:10px 0 0">Подсказка: вызвать можно и из профиля игрока или из таблицы рейтинга.</p></div>
  <div class="card"><h2>Мои дуэли</h2>${act.length?act.map(([id,d])=>duelCard(id,d)).join(''):'<div class="empty">Активных дуэлей нет.</div>'}
  ${hist.length?`<h3>История</h3><ul class="list">${hist.map(([,d])=>`<li class="hist">${pLink(d.a)}<span class="x">VS</span>${pLink(d.b)}<span class="grow"></span><span class="st ${d.winner===uid?'done':'declined'}">${d.winner===uid?'Победа':'Поражение'}</span></li>`).join('')}</ul>`:''}</div></div>
  ${duelTop()}`}

// ===== Правила КВ (фото): загружают лидер и вице-лидер, смотрят и скачивают все =====
const RUL={},RMAX=4;
function getRules(cl){if(RUL[cl]!==undefined)return RUL[cl];RUL[cl]=null;
  db.collection('kvrules').where('clan','==',cl).get().then(s=>{RUL[cl]=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.n-b.n);render()}).catch(()=>{RUL[cl]=[];render()});return null}
const canRules=cl=>owner||(myClan()===cl&&['leader','vice'].includes(roleOf(uid)));
function rulesBlock(cl,big){const r=getRules(cl),ed=canRules(cl),nm=clanName(cl);
  const list=r===null?'<div class="mut">Загружаем правила…</div>':!r.length?`<div class="mut">${ed?'Правила ещё не загружены. Загрузите фото правил — их увидят все, кто смотрит гильдию.':'Гильдия ещё не загрузила правила КВ.'}</div>`:
    `<div class="rgrid">${r.map(x=>`<figure class="rpage"><img src="${esc(burl(x.src))}" alt="Правила КВ, страница ${x.n+1}" data-a="zrule" data-id="${esc(x.id)}" title="Открыть крупно"><figcaption><span>Стр. ${x.n+1}</span><a class="btn ghost mini" href="${esc(burl(x.src))}" download="Правила КВ ${esc(nm)} ${x.n+1}.jpg">⬇ Скачать</a>${ed?`<button class="btn ghost mini" data-a="rdel" data-id="${esc(x.id)}" title="Удалить страницу" aria-label="Удалить страницу">✕</button>`:''}</figcaption></figure>`).join('')}</div>`;
  const up=ed&&r&&r.length<RMAX?`<label class="btn ${r.length?'ghost':''} file">📷 Загрузить фото правил<input type="file" accept="image/*" data-up="rules" data-id="${esc(cl)}" multiple hidden></label><span class="mut"> до ${RMAX} фото · видят все, загружают только лидер и вице-лидер</span>`:'';
  return big?`<div class="card"><h2>Правила КВ</h2>${list}${up?`<div class="row" style="margin-top:12px">${up}</div>`:''}</div>`:`<div class="rbox"><h4>Правила КВ</h4>${list}${up?`<div class="row" style="margin-top:8px">${up}</div>`:''}</div>`}
async function pickDoc(file){if(!file||!/^image\//.test(file.type))throw'Нужна картинка (jpg, png)';const img=await createImageBitmap(file);
  let M=1800,q=.86,out='';for(let i=0;i<8;i++){const k=Math.min(1,M/Math.max(img.width,img.height)),w=Math.round(img.width*k),h=Math.round(img.height*k),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(img,0,0,w,h);out=c.toDataURL('image/jpeg',q);if(out.length<940000)return out;M=Math.round(M*.85);q=Math.max(.7,q-.04)}
  throw'Фото слишком большое'}
async function upRules(cl,files){if(!canRules(cl))throw'Загружать правила могут только лидер и вице-лидер';const have=(RUL[cl]||[]).map(x=>x.n);let ok=0;
  for(const f of [...files]){let n=0;while(have.includes(n))n++;if(n>=RMAX){toast(`Можно не больше ${RMAX} фото`);break}
    const src=await pickDoc(f);await db.doc(`kvrules/${cl}_${n}`).set({clan:cl,n,src,by:uid,ts:Date.now()});have.push(n);ok++}
  delete RUL[cl];render();if(ok)toast(ok>1?`Загружено фото: ${ok}`:'Правила загружены')}

// ===== Чат техподдержки: игрок пишет администратору, администратор видит все обращения =====
let supWith='';
const seenSup=k=>{try{return +localStorage.getItem('supSeen_'+uid+'_'+k)||0}catch(e){return 0}};
const supThr=()=>owner?supWith:uid;
const unreadSup=()=>Object.entries(S.sup||{}).filter(([k,m])=>m.from!==uid&&(owner?m.from===k:true)&&m.ts>seenSup(k)&&!(tab==='support'&&supThr()===k)).length;
function onSup(){checkNotif();const k=supThr();if(k)try{localStorage.setItem('supSeen_'+uid+'_'+k,Date.now())}catch(e){}refreshBox('supmsgs',supMsgs())}
function supMsgs(){const arr=S.supm||[],thr=supThr();
  if(!arr.length)return owner?'<div class="tg-hello"><b>Сообщений нет</b></div>':'<div class="tg-hello"><b>Здравствуйте! 👋</b><span>Опишите проблему или вопрос — администратор ответит здесь.</span></div>';
  let day='';return arr.map(m=>{const mine=m.uid===uid,staff=m.uid!==thr,d=new Date(m.ts).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});const sep=d!==day?(day=d,`<div class="tg-day">${d}</div>`):'';
    return`${sep}<div class="tg-b${mine?' out':''}">${!mine&&staff?'<div class="sup-who">🛠 Поддержка</div>':''}${fmtMsg(m.text,[])}<span class="tg-meta">${(mine||owner)&&m.id?`<button class="mdel" data-a="supdel" data-id="${esc(m.id)}" title="Удалить сообщение" aria-label="Удалить сообщение">✕</button>`:''}${new Date(m.ts).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}${mine?'<i class="tg-ck">✓</i>':''}</span></div>`}).join('')}
function supInput(){return`<div class="tg-in">${emoPanel('sup')}<form data-f="sup"><button type="button" class="tg-emo" data-a="emo" data-id="sup" title="Эмодзи" aria-label="Эмодзи">😊</button><input name="text" maxlength="1000" required autocomplete="off" placeholder="${owner?'Ответ игроку':'Опишите проблему…'}" aria-label="Сообщение в поддержку"><button class="tg-send" title="Отправить" aria-label="Отправить">➤</button></form></div>`}
function supportView(){
  if(!owner)return`<div class="tg one"><section class="tg-main"><div class="tg-head"><span class="sup-ic">🛠</span><div class="grow"><b class="tg-name">Техподдержка</b><br><span class="tg-st">Ответ администратора придёт сюда · переписку видите только вы и администратор</span></div></div>
    <div class="tg-msgs" id="supmsgs">${supMsgs()}</div>${supInput()}</section></div>`;
  const th=Object.entries(S.sup||{}).sort((a,b)=>(b[1].ts||0)-(a[1].ts||0));
  const list=th.length?th.map(([k,m])=>{const p=S.players[k],nw=m.from===k&&m.ts>seenSup(k)&&k!==supWith;
    return`<li class="tg-item${k===supWith?' on':''}${nw?' unread':''}" data-a="supopen" data-id="${esc(k)}">${tgAv(k)}<div class="tg-mid"><div class="tg-top"><b>${esc(p?.nick||'Игрок')}</b><span class="tg-time">${tgTime(m.ts)}</span></div><div class="tg-bot"><span class="tg-prev">${m.from!==k?'<span class="tg-you">Вы: </span>':''}${esc(m.last||'')}</span>${nw?'<span class="tg-badge">1</span>':''}</div></div></li>`}).join(''):'<li class="tg-none">Обращений пока нет</li>';
  const p=supWith&&S.players[supWith];
  const main=supWith?`<div class="tg-head">${tgAv(supWith)}<div class="grow">${p?`<button class="lnk nk tg-name" data-a="viewp" data-id="${esc(supWith)}">${esc(p.nick)}</button>`:'<b>Игрок</b>'}<br>${p?`<span class="tg-st">ID ${esc(p.ffId)}${clanOf(supWith)?' · '+esc(clanName(clanOf(supWith))):''}</span>`:''}</div><button class="tg-x big" data-a="supclose" title="Закрыть" aria-label="Закрыть">✕</button></div>
    <div class="tg-msgs" id="supmsgs">${supMsgs()}</div>${supInput()}`:'<div class="tg-empty"><span>Выберите обращение</span></div>';
  return`<div class="tg"><aside class="tg-side"><div class="tg-search"><b class="sup-ttl">🛠 Обращения в поддержку</b></div><ul class="tg-list">${list}</ul></aside><section class="tg-main">${main}</section></div>`}

// ===== Уведомления: браузерные (когда вкладка свёрнута) + звук + всплывашки на сайте =====
const NSEEN=new Set();let NREADY=false,NHID=0;const TITLE0=document.title;
const nOn=()=>{try{return localStorage.getItem('notif_'+uid)!=='off'}catch(e){return true}};
const nPerm=()=>('Notification' in window)?Notification.permission:'unsupported';
let swReg=null;if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').then(r=>swReg=r).catch(()=>{});
function beep(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=beep.c||(beep.c=new C()),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(880,c.currentTime);o.frequency.setValueAtTime(1320,c.currentTime+.09);g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.18,c.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.28);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.3)}catch(e){}}
function pushN(title,body,to){if(!nOn())return;beep();
  if(document.hidden){NHID++;document.title=`(${NHID}) ${TITLE0}`}
  if(document.hidden&&nPerm()==='granted'){const opt={body,icon:'photo_2026-12-04_02-20-28.jpg',tag:to+':'+title,data:{to}};
    try{const n=new Notification(title,opt);n.onclick=()=>{window.focus();tab=to;render();n.close()}}catch(e){if(swReg)swReg.showNotification(title,opt).catch(()=>{})}}
  else toast(`🔔 ${title}${body?' — '+body:''}`)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){NHID=0;document.title=TITLE0}});
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.to){tab=e.data.to;render()}});
function checkNotif(){if(!uid||!S.players[uid])return;const ev=[],c=myClan(),nk=id=>S.players[id]?.nick||'Игрок',cut=s=>String(s||'').slice(0,90);
  for(const[k,m]of Object.entries(S.convs||{}))if(m.from!==uid&&!(tab==='friends'&&dmPair===k&&!document.hidden))ev.push(['dm'+k+m.ts,'Сообщение от '+nk(m.from),cut(m.last),'friends']);
  for(const m of S.chat||[])if(m.uid!==uid&&mentionsMe(m.text)&&!(tab==='chat'&&!document.hidden))ev.push(['ch'+m.id,nk(m.uid)+' упомянул(а) вас в чате гильдии',cut(m.text),'chat']);
  for(const[k,f]of Object.entries(S.friends||{}))if(f.status==='pending'&&f.from!==uid)ev.push(['fr'+k,'Заявка в друзья',nk(f.from)+' хочет добавить вас в друзья','friends']);
  if(c&&canWar())for(const[k,w]of Object.entries(S.wars||{})){if(w.b===c&&w.status==='pending')ev.push(['wp'+k,'Вызов на войну!',`Гильдия ${clanName(w.a)} бросила вам вызов${w.sex==='f'?' (женский состав)':''}`,'wars']);
    if(w.status==='accepted'&&w.a===c)ev.push(['wa'+k,'Вызов принят',`${clanName(w.b)} приняли ваш вызов на войну`,'wars']);
    if(w.status==='reported'&&w.by!==c&&(w.a===c||w.b===c))ev.push(['wr'+k+w.winner,'Подтвердите результат войны',`Соперник заявил победу: ${clanName(w.winner)}`,'wars'])}
  for(const[k,d]of Object.entries(S.duels||{})){if(d.b===uid&&d.status==='pending')ev.push(['dp'+k,'Вызов на 1×1!',nk(d.a)+' вызывает вас на дуэль'+(d.sex==='f'?' (женский)':''),'duels']);
    if(d.a===uid&&d.status==='accepted')ev.push(['da'+k,'Дуэль принята',nk(d.b)+' принял(а) ваш вызов 1×1','duels']);
    if(d.status==='reported'&&d.by!==uid&&(d.a===uid||d.b===uid))ev.push(['dr'+k+d.winner,'Подтвердите результат дуэли',`Соперник заявил: победил ${d.winner===uid?'вы':nk(d.winner)}`,'duels'])}
  if(c&&myRank()>=2)for(const[k,r]of Object.entries(S.requests||{}))if(r.clan===c)ev.push(['rq'+k,'Заявка в гильдию',nk(k)+' хочет вступить в гильдию','clan']);
  for(const[k,m]of Object.entries(S.sup||{}))if(m.from!==uid&&(owner?m.from===k:true)&&!(tab==='support'&&supThr()===k&&!document.hidden))ev.push(['sp'+k+m.ts,owner?'Обращение в поддержку от '+nk(k):'Ответ техподдержки',cut(m.last),'support']);
  const fresh=ev.filter(e=>!NSEEN.has(e[0]));fresh.forEach(e=>NSEEN.add(e[0]));if(!NREADY)return;
  if(fresh.length>3)pushN(`Новых уведомлений: ${fresh.length}`,fresh.slice(0,3).map(e=>e[1]).join(' · '),fresh[0][3]);else fresh.forEach(e=>pushN(e[1],e[2],e[3]))}
async function bellToggle(){if(nPerm()==='default'){const r=await Notification.requestPermission();try{localStorage.setItem('notif_'+uid,'on')}catch(e){}toast(r==='granted'?'Уведомления включены 🔔':'Браузер запретил уведомления — включите их в настройках сайта (значок замка слева от адреса)');return render()}
  if(nPerm()==='denied'&&nOn()){toast('Браузер блокирует уведомления. Разрешите их: значок замка слева от адреса → Уведомления → Разрешить');return}
  const on=!nOn();try{localStorage.setItem('notif_'+uid,on?'on':'off')}catch(e){}toast(on?'Уведомления включены 🔔':'Уведомления выключены 🔕');render()}
// Запрос разрешения: баннер на сайте + системный запрос браузера при первом нажатии на странице
const nLater=()=>{try{return +localStorage.getItem('nlater_'+uid)>Date.now()}catch(e){return false}};
function askNotif(){if(nPerm()!=='default')return;const h=()=>{document.removeEventListener('pointerdown',h,true);if(nPerm()==='default')Notification.requestPermission().then(r=>{if(r==='granted'){try{localStorage.setItem('notif_'+uid,'on')}catch(e){}toast('Уведомления включены 🔔')}render()}).catch(()=>{})};document.addEventListener('pointerdown',h,true)}
const notifBar=()=>nPerm()==='default'&&!nLater()?`<div class="nbar" role="status"><span class="nbi">🔔</span><div class="grow"><b>Включите уведомления</b><br><span class="mut">Узнавайте сразу о сообщениях, вызовах на войну и 1×1, заявках и ответах поддержки.</span></div><button class="btn" data-a="bell">Разрешить</button><button class="btn ghost" data-a="nlater">Не сейчас</button></div>`:'';
const bellBtn=()=>{const on=nOn()&&nPerm()!=='denied',ask=nPerm()==='default';return`<button class="bell${on?'':' off'}${ask?' ask':''}" data-a="bell" title="${ask?'Включить уведомления':on?'Уведомления включены — нажмите, чтобы выключить':'Уведомления выключены'}" aria-label="Уведомления">${on?'🔔':'🔕'}</button>`};

// ===== Подсказки игроков: в любом поле «ID игрока» с первой буквы или цифры показываем похожих =====
function pFind(v){v=String(v||'').trim();const d=digits(v);if(d.length===10&&pByFf(d))return pByFf(d);const l=v.toLowerCase();return Object.entries(S.players).find(([,p])=>String(p.nick).toLowerCase()===l)||null}
function pMatch(q,lim=8){q=String(q||'').trim().toLowerCase();if(!q)return[];const d=digits(q),num=!!d&&d===q;
  return Object.entries(S.players).map(([id,p])=>{const n=String(p.nick).toLowerCase(),f=String(p.ffId);let s=-1;
    if(num&&f.startsWith(q))s=3;else if(num&&f.includes(q))s=0;if(n.startsWith(q))s=Math.max(s,num?1:3);else if(n.includes(q))s=Math.max(s,2);
    return{id,p,s}}).filter(x=>x.s>=0).sort((a,b)=>b.s-a.s||(isOn(b.id)-isOn(a.id))||String(a.p.nick).localeCompare(String(b.p.nick))).slice(0,lim)}
let pickEl=null,pickIn=null,pickI=0,pickL=[];
function pickHide(){if(pickEl)pickEl.hidden=true;pickIn=null}
function pickShow(inp){pickIn=inp;pickL=pMatch(inp.value);pickI=0;if(!pickEl){pickEl=document.createElement('div');pickEl.className='pick';pickEl.setAttribute('role','listbox');document.body.appendChild(pickEl);
    pickEl.addEventListener('mousedown',e=>{const it=e.target.closest('[data-pi]');if(!it)return;e.preventDefault();pickPut(+it.dataset.pi)})}
  if(!inp.value.trim()){pickHide();return}
  pickEl.innerHTML=pickL.length?pickL.map((x,i)=>{const cl=clanOf(x.id);return`<div class="pi${i===pickI?' on':''}" data-pi="${i}" role="option">${ava(x.p.ava,x.p.nick,'sm')}<span class="grow"><b>${esc(x.p.nick)}</b>${isOn(x.id)?' <i class="dot"></i>':''}<br><span class="mut">ID ${esc(x.p.ffId)} · ${cl?esc(clanName(cl)):'без гильдии'}</span></span></div>`}).join(''):'<div class="pnone">Никого не нашли</div>';
  const r=inp.getBoundingClientRect();Object.assign(pickEl.style,{left:r.left+'px',top:(r.bottom+4)+'px',width:Math.max(r.width,280)+'px'});pickEl.hidden=false}
function pickPut(i){const x=pickL[i];if(!x||!pickIn)return;pickIn.value=x.p.ffId;const inp=pickIn;pickHide();inp.dispatchEvent(new Event('change',{bubbles:true}));inp.focus()}
document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('[data-pick]'))pickShow(t)},true);
document.addEventListener('focusin',e=>{const t=e.target;if(t.matches&&t.matches('[data-pick]')&&t.value.trim())pickShow(t)});
document.addEventListener('focusout',e=>{if(e.target===pickIn)setTimeout(()=>{if(document.activeElement!==pickIn)pickHide()},120)});
document.addEventListener('keydown',e=>{if(!pickIn||!pickEl||pickEl.hidden||e.target!==pickIn||!pickL.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();pickI=(pickI+(e.key==='ArrowDown'?1:-1)+pickL.length)%pickL.length;[...pickEl.children].forEach((c,i)=>c.classList.toggle('on',i===pickI))}
  else if(e.key==='Enter'&&!/^\d{10}$/.test(pickIn.value.trim())){e.preventDefault();pickPut(pickI)}else if(e.key==='Escape')pickHide()},true);
window.addEventListener('scroll',()=>{if(pickIn&&pickEl&&!pickEl.hidden){const r=pickIn.getBoundingClientRect();pickEl.style.top=(r.bottom+4)+'px';pickEl.style.left=r.left+'px'}},true);

function adminView(){const rows=Object.entries(S.clans),e=aEdit&&S.clans[aEdit]?aEditForm(aEdit):'';
  return`${e}<div class="card"><h2>Монеты игроку</h2><p class="mut">Начислить (или списать минусом) монеты для магазина рамок.</p><form data-f="acoins" class="row"><input name="ffid" data-pick="p" maxlength="50" placeholder="Ник или ID игрока" required class="grow" aria-label="ID игрока" autocomplete="off"><input name="amt" type="number" required placeholder="Сколько, напр. 50 или -20" style="max-width:220px" aria-label="Количество монет"><button class="btn">Начислить</button></form><p class="err" data-err></p></div>
  <div class="card"><h2>Гильдии</h2><p class="mut">Эта вкладка видна только владельцу сайта. Нажми «Изменить», чтобы поменять название, девиз, уровень, лидера, телефон или аватарку.</p>
  ${rows.length?`<div style="overflow-x:auto"><table><thead><tr><th>Гильдия</th><th>Ур.</th><th>Лидер</th><th>Телефон</th><th></th></tr></thead><tbody>${rows.map(([id,k])=>{const L=S.players[k.leader],l=level(id);
  return`<tr><td><div class="who2">${framed(id,'sm')}<span><b class="name">${esc(k.name)}</b><br><span class="mut">ID ${esc(k.gid)}</span></span></div></td><td><span class="lv">${l.n}</span>${l.fixed?' <span class="mut">вручную</span>':''}</td>
  <td>${esc(L?.nick||'—')}<br><span class="mut">ID ${esc(L?.ffId||'—')}</span></td><td class="nw">${leaderPhone(id)}</td>
  <td class="r nw"><button class="btn" data-a="aedit" data-id="${esc(id)}">Изменить</button> <button class="btn red" data-a="adel" data-id="${esc(id)}">Удалить</button></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Гильдий пока нет.</div>'}</div>`}
function aEditForm(id){const k=S.clans[id],ms=members(id),l=level(id),ph=S.contacts[k.leader]?.phone||'';
  return`<div class="card" style="margin-bottom:16px"><div class="row"><h2 class="grow">Редактировать гильдию <span class="name">${esc(k.name)}</span></h2><button class="btn ghost" data-a="aclose">✕</button></div>
  <div class="avaedit">${framed(id,'lg')}<div><label class="btn ghost file">Сменить аватарку<input type="file" accept="image/*" data-up="aclan" data-id="${esc(id)}" hidden></label>
  ${k.ava?'<label class="chk"><input type="checkbox" name="noava" form="aform"> Убрать аватарку</label>':''}</div></div>
  <form data-f="aedit" id="aform"><input type="hidden" name="id" value="${esc(id)}">
  <div class="grid two"><div><label for="an">Название</label><input id="an" name="gname" maxlength="60" required value="${esc(k.name)}"></div>
  <div><label for="al">Уровень (1–100)</label><input id="al" name="lvl" type="number" min="1" max="100" value="${k.lvl||''}" placeholder="авто: ${Math.min(100,1+Math.floor(l.xp/XP_LVL))}"><p class="mut" style="margin:4px 0 0">Пусто — уровень считается автоматически по победам. Рамка меняется каждые 5 уровней.</p></div></div>
  <label for="ad">Девиз / описание</label><textarea id="ad" name="desc" rows="2" maxlength="160">${esc(k.desc||'')}</textarea>
  <div class="grid two"><div><label for="ald">Лидер</label><select id="ald" name="leader">${ms.map(([pid,p])=>`<option value="${esc(pid)}" ${pid===k.leader?'selected':''}>${esc(p.nick)} · ID ${esc(p.ffId)}</option>`).join('')}</select></div>
  <div><label for="aph">Телефон лидера</label>${phoneRow('aph',ph).replace(' required','')}</div></div>
  <div class="err" data-err></div><div class="row end"><button class="btn ghost" type="button" data-a="aclose">Отмена</button><button class="btn">Сохранить изменения</button></div></form></div>`}
function checkName(name,max,what){if(!name)throw'Укажи '+what;if(len(name)>max)throw`${what[0].toUpperCase()+what.slice(1)}: не больше ${max} символов`}
async function regGuild(d){const name=(d.gname||'').trim(),gid=digits(d.gid),phone=phoneOk(d.cc,d.phone);
  checkName(name,28,'название гильдии');if(!/^\d{10}$/.test(gid))throw'ID гильдии — ровно 10 цифр';
  if(!phone)throw phoneErr(d.cc);
  if(pByFf(gid))throw'Этот ID уже занят игроком — ID гильдии и игрока не могут совпадать';
  if(S.clans[gid]||Object.values(S.clans).some(k=>k.gid===gid))throw'Гильдия с ID '+gid+' уже зарегистрирована';
  if(!await claim('clans/'+gid,'leader',{name,gid,leader:uid,ts:Date.now()}))throw'Гильдия с ID '+gid+' уже зарегистрирована';
  await put('contacts/'+uid,{phone,gid});await put('players/'+uid,{clan:gid,role:'leader'},true);
  if(S.requests[uid])await del('requests/'+uid)}
async function sendReq(gidRaw,role){const g=digits(gidRaw);if(!S.clans[g])throw'Гильдия с ID '+g+' не найдена на сайте';if(members(g).length>=MAX)throw'Гильдия заполнена';await put('requests/'+uid,{clan:g,role:RK[role]&&role!=='leader'?role:'player',ts:Date.now()})}

app.addEventListener('input',e=>{const t=e.target,f=t.form&&t.form.dataset.f;
  if(f==='findg'){findG=t.value;const b=document.getElementById('gres');if(b)b.innerHTML=guildResults(myClan())}
  else if(f==='findp'){findP=t.value;const b=document.getElementById('pres');if(b)b.innerHTML=playerResults()}
  else if(f==='chat')showSugg(t);
  else if(t.matches('[data-tgq]')){fq=t.value;const b=document.getElementById('tglist');if(b)b.innerHTML=tgList()}});
app.addEventListener('change',async e=>{const t=e.target;
  if(t.name==='role'&&t.type==='radio'){const f=t.form,lead=t.value==='leader';f.querySelector('[data-for=leader]').disabled=!lead;f.querySelector('[data-for=member]').disabled=lead}
  else if(t.dataset.up==='rules'){try{await upRules(t.dataset.id,t.files)}catch(m){toast(typeof m==='string'?m:'Не получилось загрузить, попробуйте ещё раз')}t.value=''}
  else if(t.dataset.up){try{const a=await pickAvatar(t.files[0]);if(t.dataset.up==='me')await put('players/'+uid,{ava:a},true);else if(t.dataset.up==='aclan')await put('clans/'+t.dataset.id,{ava:a},true);else await put('clans/'+myClan(),{ava:a},true);toast('Аватарка обновлена')}catch(m){if(typeof m==='string')toast(m)}}
  else if(t.dataset.role){const id=t.dataset.role,v=t.value;try{await put('players/'+id,{role:v},true);toast('Роль изменена')}catch(x){}render()}});
document.addEventListener('click',async e=>{
  if(e.target.classList&&e.target.classList.contains('ovbg')){if(zoom)zoom=null;else viewP='';return renderOvl()}
  const av=e.target.closest&&e.target.closest('.ava');
  if(av&&!av.closest('button,a,label,.frpick,[data-a],.zoombox')){const src=av.tagName==='IMG'?realSrc(av.getAttribute('src')):'';zoom={src,txt:av.textContent||'?',full:src?AF[akey(src)]:''};renderOvl();
    if(src&&!(akey(src) in AF)){const z=zoom;loadFull(src).then(f=>{if(zoom===z&&f){z.full=f;renderOvl()}else if(zoom===z){z.done=1;renderOvl()}})}return}
  const t=e.target.closest('[data-tab],[data-a]');if(!t)return;
  if(t.dataset.tab){tab=t.dataset.tab;return render()}
  const a=t.dataset.a,id=t.dataset.id,c=myClan(),w=S.wars[id];
  if(a==='login'){t.disabled=true;try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}catch(x){const er=app.querySelector('[data-err]');if(er&&x.code!=='auth/popup-closed-by-user'&&x.code!=='auth/cancelled-popup-request')er.textContent='Не удалось войти: '+(x.code||x.message)}t.disabled=false;return}
  if(a==='logout'){await auth.signOut();return}
  if(a==='viewp'){viewP=id;zoom=null;return renderOvl()}
  if(a==='closep'){viewP='';zoom=null;return renderOvl()}
  if(a==='ftab'){fTab=id;return render()}
  if(a==='closez'){zoom=null;return renderOvl()}
  if(a==='bell')return bellToggle();
  if(a==='nlater'){try{localStorage.setItem('nlater_'+uid,Date.now()+3*864e5)}catch(e){}return render()}
  if(a==='supopen'){supWith=id;render();setTimeout(()=>document.querySelector('[data-f=sup] input')?.focus(),50);return}
  if(a==='supclose'){supWith='';return render()}
  if(a==='supdel'){const th=supThr();try{await db.doc('support/'+th+'/msgs/'+id).delete();toast('Сообщение удалено')}catch(e){toast('Не получилось удалить')}return}
  if(a==='zrule'){const cl=id.slice(0,id.lastIndexOf('_')),x=(RUL[cl]||[]).find(y=>y.id===id);if(x){zoom={src:x.src,full:x.src,doc:1,dl:`Правила КВ ${clanName(cl)} ${x.n+1}.jpg`};renderOvl()}return}
  if(a==='rdel'){const cl=id.slice(0,id.lastIndexOf('_'));if(!canRules(cl))return toast('Удалять правила могут только лидер и вице-лидер');try{await db.doc('kvrules/'+id).delete();delete RUL[cl];render();toast('Страница правил удалена')}catch(e){toast('Не получилось удалить')}return}
  if(a==='buyb'||a==='wearb'||a==='unwearb'){const t=+id;try{
    if(a==='buyb'){if(myBgs(uid).includes(t))throw'Этот фон уже ваш';const pr=bgRar(t).p;if(coins(uid)<pr)throw`Не хватает ${pr-coins(uid)} монет`;
      await db.doc('players/'+uid).update({pbgs:firebase.firestore.FieldValue.arrayUnion(t),pbg:t});toast(`Фон «${BG_NAMES[t]}» куплен и установлен!`)}
    else if(a==='wearb'){if(!myBgs(uid).includes(t))throw'Сначала купите фон';await db.doc('players/'+uid).update({pbg:t});toast('Фон установлен')}
    else{await db.doc('players/'+uid).update({pbg:-1});toast('Фон снят')}}catch(x){toast(typeof x==='string'?x:'Не получилось, попробуйте ещё раз')}return}
  if(a==='buyf'||a==='wearf'||a==='unwearf'){const t=+id;try{
    if(a==='buyf'){if(myFrames(uid).includes(t))throw'Эта рамка уже ваша';const pr=rarOf(t).p;if(coins(uid)<pr)throw`Не хватает ${pr-coins(uid)} монет`;
      await db.doc('players/'+uid).update({frames:firebase.firestore.FieldValue.arrayUnion(t),pframe:t});toast(`Рамка «${SF_NAMES[t]}» куплена и надета!`)}
    else if(a==='wearf'){if(!myFrames(uid).includes(t))throw'Сначала купите рамку';await db.doc('players/'+uid).update({pframe:t});toast('Рамка надета')}
    else{await db.doc('players/'+uid).update({pframe:-1});toast('Рамка снята')}}catch(x){toast(typeof x==='string'?x:'Не получилось, попробуйте ещё раз')}return}
  if(a==='aedit'){aEdit=id;render();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='aclose'){aEdit='';return render()}
  if(a==='openg'){findG=id;viewP='';zoom=null;tab='find';render();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='dm'){dmWith=id;viewP='';zoom=null;fTab='chats';tab='friends';render();window.scrollTo({top:0,behavior:'smooth'});const i=app.querySelector('form[data-f=dm] input');if(i)i.focus();return}
  if(a==='closedm'){dmWith='';return render()}
  if(a==='emo'){const pn=document.getElementById('emo-'+id);if(pn)pn.hidden=!pn.hidden;return}
  if(a==='emoi'){const i=app.querySelector(`form[data-f=${id}] input[name=text]`);if(i){const s0=i.selectionStart??i.value.length,s1=i.selectionEnd??s0,e2=t.dataset.e;if(len(i.value)+len(e2)<=+i.maxLength){i.value=i.value.slice(0,s0)+e2+i.value.slice(s1);i.focus();i.setSelectionRange(s0+e2.length,s0+e2.length)}}return}
  if(a==='ment'){const i=app.querySelector('form[data-f=chat] input'),n=S.players[id]?.nick;if(i&&n){const pos=i.selectionStart,before=i.value.slice(0,pos).replace(/@([^@\n]*)$/,'@'+n+' ');i.value=before+i.value.slice(pos);i.focus();i.setSelectionRange(before.length,before.length)}document.getElementById('sugg').innerHTML='';return}
  if(a==='disband'){if(roleOf(uid)!=='leader'){toast('Распустить гильдию может только лидер');return}
    const n=+(t.dataset.n||0)+1;if(n<=3){t.dataset.n=n;t.textContent=n<3?`Подтверждение ${n}/3 — нажми ещё`:'Подтверждение 3/3 — распустить навсегда';return}}
  if((a==='kick'||a==='adel'||a==='fdel'||a==='delmsg')&&t.dataset.sure!=='1'){t.dataset.sure='1';t.textContent='Точно?';return}
  t.disabled=true;
  try{
    if(a==='unreq')await del('requests/'+uid);
    else if(a==='joinid'){await sendReq(id,'player');toast('Заявка отправлена')}
    else if(a==='approve'){const r=document.querySelector(`[data-reqrole="${CSS.escape(id)}"]`)?.value||'player';if(clanOf(id)){toast('Игрок уже в другой гильдии')}else if(members(c).length>=MAX){toast(`Гильдия заполнена: ${MAX}/${MAX}`)}else{await put('players/'+id,{clan:c,role:below(roleOf(uid)).includes(r)?r:'player'},true);toast('Игрок принят')}if(members(c).length<MAX||clanOf(id))await del('requests/'+id)}
    else if(a==='reject')await del('requests/'+id);
    else if(a==='kick'){if(!(myRank()>=2&&myRank()>RK[roleOf(id)]))throw'Нет прав удалить этого игрока';await put('players/'+id,{clan:'',role:''},true);toast('Игрок удалён из состава')}
    else if(a==='leave')await put('players/'+uid,{clan:'',role:''},true);
    else if(a==='disband'){for(const[pid]of members(c))if(pid!==uid)await put('players/'+pid,{clan:'',role:''},true);await put('players/'+uid,{clan:'',role:''},true);await del('clans/'+c);await del('contacts/'+uid);tab='clan';toast('Гильдия распущена')}
    else if(a==='adel'){for(const[pid]of members(id))await put('players/'+pid,{clan:'',role:''},true);await del('clans/'+id);toast('Гильдия удалена')}
    else if(a==='avadel')await put('players/'+uid,{ava:''},true);
    else if(a==='cavadel')await put('clans/'+c,{ava:''},true);
    else if(a==='fadd'){await put('friends/'+pairId(uid,id),{users:[uid,id].sort(),from:uid,status:'pending',ts:Date.now()});toast('Заявка в друзья отправлена')}
    else if(a==='facc'){await put('friends/'+pairId(uid,id),{status:'accepted'},true);toast('Теперь вы друзья')}
    else if(a==='delmsg'){const [k2,mid]=id.split(':');await db.doc(k2==='chat'?'chats/'+chatClan+'/msgs/'+mid:'dms/'+dmPair+'/msgs/'+mid).delete();toast('Сообщение удалено')}
    else if(a==='pickfr'){if(roleOf(uid)!=='leader')throw'Рамку меняет только лидер';const i=+id;if(!(i>=0&&i<=level(c).tier))throw'Эта рамка ещё не открыта';await put('clans/'+c,{frame:i},true);toast('Рамка изменена: «'+FR_NAMES[i]+'»')}
    else if(a==='fdel'){await del('friends/'+pairId(uid,id));if(dmWith===id)dmWith=''}
    else if(a==='accept')await put('wars/'+id,{status:'accepted'},true);
    else if(a==='decline')await put('wars/'+id,{status:'declined'},true);
    else if(a==='cancel')await put('wars/'+id,{status:'cancelled'},true);
    else if(a==='won'||a==='lost')await put('wars/'+id,{status:'reported',by:c,winner:a==='won'?c:(w.a===c?w.b:w.a)},true);
    else if(a==='confirm'){await put('wars/'+id,{status:'done',doneTs:Date.now(),ma:members(w.a).map(x=>x[0]),mb:members(w.b).map(x=>x[0])},true);toast('Результат засчитан')}
    else if(a==='dispute'){await put('wars/'+id,{status:'accepted',by:'',winner:''},true);toast('Результат оспорен')}
    else if(a==='dpick'){viewP='';zoom=null;renderOvl();tab='duels';render();window.scrollTo({top:0,behavior:'smooth'});const f=document.getElementById('dff');if(f&&S.players[id]){f.value=S.players[id].ffId;f.focus()}return}
    else if(['dacc','ddec','dcan','dwon','dlost','dconf','ddisp'].includes(a)){const d=S.duels[id];if(!d||(d.a!==uid&&d.b!==uid))throw'Дуэль не найдена';const o=d.a===uid?d.b:d.a;
      if(a==='dacc')await put('duels/'+id,{status:'accepted'},true);
      else if(a==='ddec')await put('duels/'+id,{status:'declined'},true);
      else if(a==='dcan')await put('duels/'+id,{status:'cancelled'},true);
      else if(a==='dwon'||a==='dlost')await put('duels/'+id,{status:'reported',by:uid,winner:a==='dwon'?uid:o},true);
      else if(a==='dconf'){if(d.by===uid)throw'Результат должен подтвердить соперник';await put('duels/'+id,{status:'done',doneTs:Date.now()},true);toast('Результат дуэли засчитан')}
      else{await put('duels/'+id,{status:'accepted',by:'',winner:''},true);toast('Результат оспорен')}}
    else if(a==='pick'){tab='wars';render();const s=document.getElementById('wb');if(s){s.value=id;s.focus()}return}
  }catch(err){if(typeof err==='string')toast(err)}
  render();
});
app.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,k=f.dataset.f;if(k==='findg'||k==='findp')return;
  const d=Object.fromEntries(new FormData(f)),b=f.querySelector('button.btn:last-child')||f.querySelector('button'),er=f.querySelector('[data-err]');
  if(er)er.textContent='';if(b)b.disabled=true;let ok=true;
  try{
    if(k==='reg'){if(me())throw'Ты уже зарегистрирован';const nick=(d.nick||'').trim(),ff=digits(d.ffid);
      checkName(nick,24,'ник');if(!/^\d{10}$/.test(ff))throw'ID игрока — ровно 10 цифр';
      if(S.clans[ff]||Object.values(S.clans).some(k=>k.gid===ff))throw'Этот ID уже занят гильдией — ID игрока и гильдии не могут совпадать';
      if(d.role==='leader'){const g=digits(d.gid);if(g===ff)throw'ID гильдии не может совпадать с твоим ID игрока';if(S.clans[g]||Object.values(S.clans).some(k=>k.gid===g))throw'Гильдия с ID '+g+' уже зарегистрирована';if(pByFf(g))throw'Этот ID гильдии уже занят игроком'}
      if(!await claimPid(ff))throw'Игрок с ID '+ff+' уже зарегистрирован. Если это твой ID — напиши администратору';
      await put('players/'+uid,{nick,ffId:ff,clan:'',role:'',ava:'',ts:Date.now()});
      if(d.role==='leader')await regGuild(d);else if(digits(d.join))try{await sendReq(d.join,d.role)}catch(m){toast(m+'. Подай заявку на вкладке «Моя гильдия»')}
      toast('Добро пожаловать!');tab='clan'}
    else if(k==='guild'){await regGuild(d);toast('Гильдия зарегистрирована!')}
    else if(k==='join'){await sendReq(d.join,d.role);toast('Заявка отправлена')}
    else if(k==='phone'){const ph=phoneOk(d.cc,d.phone);if(!ph)throw phoneErr(d.cc);await put('contacts/'+uid,{phone:ph,gid:myClan()});toast('Телефон сохранён')}
    else if(k==='clanedit'){const name=(d.gname||'').trim(),ph=phoneOk(d.cc,d.phone);checkName(name,28,'название гильдии');if(!ph)throw phoneErr(d.cc);
      await put('clans/'+myClan(),{name,desc:(d.desc||'').trim()},true);await put('contacts/'+uid,{phone:ph,gid:myClan()});toast('Гильдия обновлена')}
    else if(k==='transfer'){const to=d.to;if(!S.players[to]||clanOf(to)!==myClan())throw'Игрок не найден в составе';
      await put('clans/'+myClan(),{leader:to},true);await put('players/'+to,{role:'leader'},true);await put('players/'+uid,{role:'vice'},true);tab='clan';toast('Лидерство передано')}
    else if(k==='add'){const hit=pFind(d.ffid),ff=hit?hit[1].ffId:digits(d.ffid);if(members(myClan()).length>=MAX)throw`Гильдия заполнена: ${MAX}/${MAX}`;if(!hit)throw'Игрок с ID '+ff+' не зарегистрирован на сайте';if(clanOf(hit[0]))throw'Этот игрок уже состоит в гильдии';
      await put('players/'+hit[0],{clan:myClan(),role:below(roleOf(uid)).includes(d.role)?d.role:'player'},true);if(S.requests[hit[0]])await del('requests/'+hit[0]);toast(hit[1].nick+' добавлен в состав')}
    else if(k==='duel'){const hit=pFind(d.ff);if(!hit)throw'Игрок с таким ID не найден';const o=hit[0];if(o===uid)throw'Нельзя вызвать самого себя';
      if(Object.values(S.duels).some(x=>((x.a===uid&&x.b===o)||(x.a===o&&x.b===uid))&&['pending','accepted','reported'].includes(x.status)))throw'С этим игроком уже есть незавершённая дуэль';
      await put('duels/'+nid(),{a:uid,b:o,mode:d.mode,sex:d.sex==='f'?'f':'m',bo:d.bo,when:d.when||'',msg:(d.msg||'').trim().slice(0,120),status:'pending',by:'',winner:'',ts:Date.now()});toast('Вызов на 1×1 отправлен!');f.reset()}
    else if(k==='war'){if(!canWar())throw'Нет прав';await put('wars/'+nid(),{a:myClan(),b:d.b,mode:d.mode,sex:d.sex==='f'?'f':'m',bo:d.bo,when:d.when||'',msg:(d.msg||'').trim(),status:'pending',by:'',winner:'',ts:Date.now()});toast('Вызов отправлен!')}
    else if(k==='aedit'){if(!owner)throw'Только для администратора';const id=d.id,cl=S.clans[id];if(!cl)throw'Гильдия не найдена';
      const name=(d.gname||'').trim();checkName(name,28,'название гильдии');const lv=d.lvl===''?0:Math.round(+d.lvl);if(lv&&(lv<1||lv>100))throw'Уровень — от 1 до 100';
      const upd={name,desc:(d.desc||'').trim(),lvl:lv?lv:firebase.firestore.FieldValue.delete()};if(d.noava)upd.ava='';
      const nl=d.leader;if(nl&&nl!==cl.leader&&clanOf(nl)===id)upd.leader=nl;
      let ph='';if((d.phone||'').trim()){ph=phoneOk(d.cc,d.phone);if(!ph)throw phoneErr(d.cc)}
      await put('clans/'+id,upd,true);
      if(upd.leader){await put('players/'+nl,{role:'leader'},true);if(S.players[cl.leader])await put('players/'+cl.leader,{role:'vice'},true)}
      if(ph)await put('contacts/'+(upd.leader||cl.leader),{phone:ph,gid:id});
      aEdit='';toast('Гильдия обновлена')}
    else if(k==='acoins'){if(!owner)throw'Только для администратора';const hit=pFind(d.ffid),n=Math.trunc(+d.amt);if(!hit)throw'Игрок с таким ID не найден';if(!n)throw'Введите число монет';
      const id=hit[0];await db.doc('players/'+id).update({bonus:firebase.firestore.FieldValue.increment(n)});toast(`${n>0?'Начислено':'Списано'} ${Math.abs(n)} монет игроку ${S.players[id].nick}`);f.reset()}
    else if(k==='bio'){const bio=(d.bio||'').trim();if(len(bio)>300)throw'Не больше 300 символов';await put('players/'+uid,{bio},true);toast('Профиль сохранён')}
    else if(k==='privacy'){const m=PRIV.some(([x])=>x===d.dmFrom)?d.dmFrom:'staff';await put('players/'+uid,{dmFrom:m,dmFriends:!!d.dmFriends},true);toast('Настройки приватности сохранены')}
    else if(k==='chat'){ok=false;const text=(d.text||'').trim();if(text){await db.collection('chats/'+myClan()+'/msgs').add({uid,nick:me().nick,text,ts:Date.now()});f.reset();document.getElementById('sugg').innerHTML='';f.querySelector('input').focus()}}
    else if(k==='sup'){ok=false;const text=(d.text||'').trim(),th=supThr();if(text&&th){const ts=Date.now();await db.collection('support/'+th+'/msgs').add({uid,text:text.slice(0,1000),ts});await db.doc('support/'+th).set({uid:th,last:text.slice(0,80),from:uid,ts},{merge:true});f.reset();f.querySelector('input').focus()}}
    else if(k==='dm'){ok=false;const text=(d.text||'').trim();if(text&&dmWith){const pr=pairId(uid,dmWith),ts=Date.now();await db.collection('dms/'+pr+'/msgs').add({uid,text,ts});await db.doc('dms/'+pr).set({users:[uid,dmWith].sort(),last:text.slice(0,80),from:uid,ts,['by_'+uid]:true},{merge:true});f.reset();f.querySelector('input').focus()}}
  }catch(m){ok=false;if(typeof m==='string'&&er)er.textContent=m;else if(typeof m==='string')toast(m);else if(k==='dm'||k==='chat'||k==='sup')toast('Не удалось отправить')}finally{if(b)b.disabled=false}
  if(ok)render();
});

// ===== Подписки на данные =====
function syncSubs(){
  const want=canPhones()?'all':'own';
  if(want!==contactsMode){contactsMode=want;if(contactsUnsub)contactsUnsub();S.contacts={};
    contactsUnsub=want==='all'?db.collection('contacts').onSnapshot(s=>{const o={};for(const d of s.docs)o[d.id]=d.data();onData('contacts',o)},()=>{})
      :db.doc('contacts/'+uid).onSnapshot(s=>onData('contacts',s.exists?{[uid]:s.data()}:{}),()=>{})}
  const c=myClan();
  if(c!==chatClan){chatClan=c;if(chatUnsub)chatUnsub();chatUnsub=null;S.chat=[];
    if(c)chatUnsub=db.collection('chats/'+c+'/msgs').orderBy('ts').limitToLast(100).onSnapshot(s=>{S.chat=s.docs.map(d=>({...d.data(),id:d.id}));onChat()},()=>{})}
  const pr=canDm(dmWith)?pairId(uid,dmWith):'';
  if(pr!==dmPair){dmPair=pr;if(dmUnsub)dmUnsub();dmUnsub=null;S.dm=[];
    if(pr)dmUnsub=db.collection('dms/'+pr+'/msgs').orderBy('ts').limitToLast(100).onSnapshot(s=>{S.dm=s.docs.map(d=>({...d.data(),id:d.id}));onDm()},()=>{})}
  const st=tab==='support'?supThr():'';
  if(st!==supSub){supSub=st;if(supUnsub)supUnsub();supUnsub=null;S.supm=[];
    if(st)supUnsub=db.collection('support/'+st+'/msgs').orderBy('ts').limitToLast(150).onSnapshot(s=>{S.supm=s.docs.map(d=>({...d.data(),id:d.id}));onSup()},()=>{})}
}
function stopSubs(){unsubs.forEach(f=>f());unsubs=[];[contactsUnsub,chatUnsub,dmUnsub,supUnsub].forEach(f=>f&&f());contactsUnsub=chatUnsub=dmUnsub=supUnsub=null;contactsMode=chatClan=dmPair=supSub=''}
function softRender(){if(rq)return;rq=requestAnimationFrame(()=>{rq=0;const ae=document.activeElement;if(ae&&ae.closest&&ae.closest('form'))return;render()})}
// Изменилось только время «был в сети»? Тогда не перерисовываем всё, а обновляем счётчик онлайна (и раз в 30 сек — точки «в сети»)
function onlySeen(a,b){if(!a||!b)return false;for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(k==='seen')continue;const x=a[k],y=b[k];if(x===y)continue;if(x&&y&&typeof x==='object'&&JSON.stringify(x)===JSON.stringify(y))continue;return false}return true}
function onData(k,o,ch){const prev=S[k];S[k]=o;
  if(k==='players'&&loaded.has('players')&&ch&&ch.length&&ch.every(c=>c.type==='modified'&&onlySeen(prev[c.doc.id],o[c.doc.id]))){
    const on=meEl.querySelector('.onl');if(on)on.lastChild.textContent=` ${onlineCount()} онлайн`;if(!seenT)seenT=setTimeout(()=>{seenT=0;softRender()},30000);return}
  loaded.add(k);checkNotif();softRender()}
auth.onAuthStateChanged(u=>{
  stopSubs();loaded=new Set();S={players:{},clans:{},requests:{},wars:{},duels:{},contacts:{},friends:{},chat:[],dm:[],convs:{},sup:{},supm:[]};findG=findP=viewP=dmWith='';
  NREADY=false;NSEEN.clear();if(u)setTimeout(()=>{checkNotif();NREADY=true;askNotif()},5000);
  clearInterval(hb);hb=u?setInterval(beat,60000):null;if(u)setTimeout(beat,4000);
  uid=u?u.uid:null;owner=!!(u&&u.email&&ADMIN_EMAILS.includes(u.email.toLowerCase()));
  if(!u){tab='me';render();return}
  setHTML(app,'<div class="empty">Загружаем данные…</div>');
  const keep={clans:x=>x.name&&x.gid,players:x=>x.nick&&x.ffId};
  for(const k of ['players','clans','requests','wars'])unsubs.push(db.collection(k).onSnapshot(s=>{const o={};for(const d of s.docs){const x=d.data();if(!keep[k]||keep[k](x))o[d.id]=x}onData(k,o,s.docChanges?s.docChanges():null)},
    err=>{setHTML(app,'<div class="empty">Не удалось загрузить данные. Обнови страницу.</div>')}));
  unsubs.push((owner?db.collection('support').onSnapshot(s=>{const o={};for(const d of s.docs)o[d.id]=d.data();onData('sup',o)},()=>{}):db.doc('support/'+uid).onSnapshot(s=>onData('sup',s.exists?{[uid]:s.data()}:{}),()=>{})));
  unsubs.push(db.collection('duels').onSnapshot(s=>{const o={};for(const d of s.docs)o[d.id]=d.data();onData('duels',o)},()=>{}));
  unsubs.push(db.collection('friends').where('users','array-contains',uid).onSnapshot(s=>{const o={};for(const d of s.docs)o[d.id]=d.data();onData('friends',o)},()=>{}));
  unsubs.push(db.collection('dms').where('users','array-contains',uid).onSnapshot(s=>{const o={};for(const d of s.docs)o[d.id]=d.data();onData('convs',o)},()=>{}));
});
}
