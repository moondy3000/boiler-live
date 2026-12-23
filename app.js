'use strict';
/* 귀뚜라미보일러 IoT 매니저 계정으로 보일러를 조작하는 비공식 앱.
   명령 형식 참고: github.com/stkang/ha-component-kiturami, github.com/blazepsyki/Local_nctr200 */
const API='https://igis.krb.co.kr/api';
const $=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P={
 floor:'<path d="M4 19h16M7 15c-1.5-1.7 1.5-3.3 0-5s1.5-3.3 0-5M12 15c-1.5-1.7 1.5-3.3 0-5s1.5-3.3 0-5M17 15c-1.5-1.7 1.5-3.3 0-5s1.5-3.3 0-5"/>',
 temp:'<path d="M14 14V5.5a2.5 2.5 0 0 0-5 0V14a4.5 4.5 0 1 0 5 0zM11.5 9v8M17 6h3M17 10h2"/>',
 drop:'<path d="M12 3.5c3 3.7 5.5 6.5 5.5 10a5.5 5.5 0 0 1-11 0c0-3.5 2.5-6.3 5.5-10z"/>',
 bath:'<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM7 19l-1 2M17 19l1 2M6 12V6a2.5 2.5 0 0 1 5 0"/>',
 out:'<path d="M13 4H6v16h7M10 12h11M17 8l4 4-4 4"/>',power:'<path d="M12 3v8M6.5 6.5a8 8 0 1 0 11 0"/>',
 minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
 gear:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',
 right:'<path d="M9 5l7 7-7 7"/>',left:'<path d="M15 5l-7 7 7 7"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',wait:'<path d="M12 4a8 8 0 1 0 8 8"/>',
 pin:'<path d="M12 21c4-4.6 6.5-7.8 6.5-11a6.5 6.5 0 0 0-13 0c0 3.2 2.5 6.4 6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',moon:'<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
 part:'<path d="M8 6.5V5M4.2 8.2L3 7M3.5 12H2M11.8 8.2L13 7M5.2 13.5a3.5 3.5 0 1 1 6-3.4"/><path d="M9 20h8.5a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8.4 14 3 3 0 0 0 9 20z"/>',
 cloud:'<path d="M7 18.5h10a4 4 0 0 0 .5-8A6 6 0 0 0 6.2 11.5 3.5 3.5 0 0 0 7 18.5z"/>',fog:'<path d="M7 13h10a3.6 3.6 0 0 0 .4-7.2A5.5 5.5 0 0 0 7 6.8 3.1 3.1 0 0 0 7 13zM5 16.5h14M7 20h10"/>',
 rain:'<path d="M7 14h10a3.6 3.6 0 0 0 .4-7.2A5.5 5.5 0 0 0 7 7.8 3.1 3.1 0 0 0 7 14zM8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3"/>',snow:'<path d="M7 14h10a3.6 3.6 0 0 0 .4-7.2A5.5 5.5 0 0 0 7 7.8 3.1 3.1 0 0 0 7 14zM8 18h.01M12 18h.01M16 18h.01M10 21h.01M14 21h.01" stroke-width="2.2"/>',
 storm:'<path d="M7 14h10a3.6 3.6 0 0 0 .4-7.2A5.5 5.5 0 0 0 7 7.8 3.1 3.1 0 0 0 7 14zM12.5 14l-2.5 4h3.5L11.5 21.5"/>'};
const ic=(n,s=24)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

const M={
 heat:{n:'난방',d:'방 온도에 맞춰요',i:'temp',id:'0102',lo:10,hi:45,l:'설정한 방 온도'},
 floor:{n:'온돌',d:'바닥을 데워요',i:'floor',id:'0104',lo:45,hi:85,l:'바닥으로 보내는 물 온도'},
 water:{n:'온수',d:'난방 없이 물만',i:'drop',id:'0114',lo:35,hi:60,l:'온수 온도'},
 bath:{n:'목욕',d:'뜨거운 물 넉넉히',i:'bath',id:'0105'},
 away:{n:'외출',d:'얼지 않을 만큼만 약하게 돌려요',i:'out',id:'0106'},
 sched:{n:'시간 예약',id:'0107'},rep:{n:'반복 예약',id:'0108'}
};
const BY={'0101':'off'};for(const k in M)BY[M[k].id]=k;
const hex=n=>n.toString(16).toUpperCase().padStart(2,'0');
const num=(v,lo,hi)=>{const s=String(v??'');if(!/^[0-9a-f]{1,2}$/i.test(s))return null;const n=parseInt(s,16);return n>=lo&&n<=hi?n:null};

/* ---- 저장: 로그인 정보는 이 휴대폰에만 ---- */
const KEY='kiturami-live';
let store={};try{store=JSON.parse(localStorage[KEY]||'{}')}catch(e){}
const mine=()=>({big:store.big,wx:store.wx,wxd:store.wxd,tip:store.tip,tipNo:store.tipNo}); // 계정과 상관없는 설정
const save=()=>{try{localStorage[KEY]=JSON.stringify(store)}catch(e){}};

const S={view:store.id&&store.hash?'home':'login',st:'load',mode:null,code:'',room:null,set:{heat:null,floor:null,water:null},bath:null,
 slots:null,rep:null,rd:{h:3,m:30},q:null,sent:'',err:'',busy:false,at:0,devs:[],raw:{}};
let key='',kicked=0,polled=0,jobs=0,chain=Promise.resolve(),dialT,snackT,undo,loginP;
const can=()=>store.ok===store.node&&S.st==='ok';

/* ---- 귀뚜라미 서버 ---- */
class Fail extends Error{constructor(kind,msg){super(msg||kind);this.kind=kind}}
async function raw(path,body){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{
    const r=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json; charset=UTF-8','AUTH-KEY':key},body:JSON.stringify(body),signal:c.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    const x=await r.text();let j=null;try{j=x?JSON.parse(x):null}catch(e){}
    return{status:r.status,j};
  }catch(e){throw new Fail(navigator.onLine===false?'net':'server')}finally{clearTimeout(t)}
}
async function sha(s){return[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function login(id,hash,again){
  const r=await raw('/member/login',{memberId:id,password:hash});
  // 자동 재로그인 중의 빈 응답은 서버의 일시 오류로 본다
  if(r.status!==200||(again&&!r.j))throw new Fail('server');
  if(!r.j||!r.j.authKey)throw new Fail('auth',r.j&&r.j.message);
  key=r.j.authKey;
}
const relogin=()=>loginP||(loginP=login(store.id,store.hash||S.hash,true).finally(()=>loginP=null));
async function post(path,body){
  if(!key)await relogin();
  // 서버는 아이디 하나에 마지막 로그인만 인정한다. 밀려나면 {"code":"103"} 이 오고 명령은 실행되지 않으므로 다시 로그인해 보낸다
  for(let i=0;;i++){
    const used=key,r=await raw(path,body),out=r.j&&['101','103'].includes(String(r.j.code));
    if(r.status===200&&r.j&&!out)return r.j;
    if(r.status>=500||i===3)throw new Fail('server');
    if(out)kicked=Date.now();
    if(i)await wait(300+Math.random()*900);
    if(key===used)await relogin();
  }
}
const info=async id=>S.raw[id]=await post('/device/getDeviceModeInfo',{nodeId:store.node,actionId:id,parentId:store.parent,slaveId:'01'});
const control=(id,body)=>post('/device/deviceControl',{nodeIds:[store.node],messageId:id,messageBody:body});

async function devices(){
  const r=await post('/member/getMemberNormalDeviceList',{parentId:'1'});S.devs=Array.isArray(r.memberDeviceList)?r.memberDeviceList:[];
  if(!S.devs.length)throw new Fail('none');
  const d=S.devs.find(x=>x.nodeId===store.node)||S.devs[0];store.node=d.nodeId;store.parent=d.parentId;store.name=d.deviceAlias;save();
}
const no=v=>!v||['N','n','false','0'].includes(v);
function take(r){
  if(!r||typeof r.deviceMode!=='string')throw new Fail('server');
  S.code=r.deviceMode;S.mode=BY[r.deviceMode]||'other';
  const room=num(r.currentTemp,0,60),t=num(r.value,M.heat.lo,M.heat.hi);
  S.room=room;if(t!==null&&!dialT)S.set.heat=t;S.at=Date.now();
}
async function extras(){ // 기능별로 마지막에 쓰던 값
  for(const[id,f]of[['0104',r=>{const v=num(r.value,45,85);if(v&&!dialT)S.set.floor=v}],['0115',r=>{const v=num(r.value,35,60);if(v&&!dialT)S.set.water=v}],['0114',r=>{const v=num(r.value,35,60);if(v&&!dialT&&(S.mode==='water'||!S.set.water))S.set.water=v}],
    ['0105',r=>{S.bath=num(r.value,35,85)}],['0107',r=>{S.slots=parseSlots(r.value)||S.slots;}],['0108',r=>{const h=num(r.value,1,24),m=num(r.option1,10,90);if(h&&m){const first=!S.rep;S.rep={h,m};if(first)S.rd={h,m}}}]])
    try{f(await info(id))}catch(e){if(e.kind==='auth')throw e}
}
const parseSlots=v=>{const s=String(v??'');return/^(0[01]){48}$/.test(s)?s.match(/../g).map(x=>+x):null};
let refreshing=false;
async function refresh(all){
  if(S.view==='login'||jobs||refreshing)return;refreshing=true;
  try{
    if(!S.devs.length)await devices();
    const a=S.raw.alive=await post('/device/isAliveNormal',{nodeId:store.node,parentId:store.parent});
    const r=await info('0102');if(jobs)return;take(r);
    S.st=no(a.deviceStat)||no(a.deviceStatus)||no(a.isAlive)?'dead':'ok';
    if(all){render();await extras()}
  }catch(e){fail(e)}finally{refreshing=false;render()}
}
function fail(e){
  if(e.kind==='auth'){key='';S.view='login';S.err='다시 로그인해 주세요. 비밀번호가 바뀌었을 수 있어요.';return}
  S.st=e.kind==='net'||e.kind==='none'?e.kind:'server';
}

/* ---- 명령: 한 번에 하나씩 보내고, 서버에서 다시 읽어 확인 ---- */
function send(steps,ok){
  jobs++;S.sent='wait';render();
  chain=chain.then(async()=>{
    let good=false;
    try{
      for(let i=0;i<steps.length;i++){if(i)await wait(1000);await control(...steps[i])}
      for(let i=0;i<5&&!good;i++){await wait(i?1500:700);good=await ok()}
    }catch(e){fail(e)}
    // 확인하지 못했으면 실제 값을 다시 읽어 화면을 되돌린다
    if(!good&&jobs===1&&S.st==='ok'&&S.view!=='login')try{take(await info('0102'));await extras()}catch(e){fail(e)}
    jobs--;if(!jobs)S.sent=dialT?'wait':good?'ok':'fail';
    render();
  });
  return chain;
}
const modeIs=(k,t)=>async()=>{const r=await info('0102');const hit=(BY[r.deviceMode]||'other')===k&&(t===undefined||num(r.value,0,99)===t);if(hit&&jobs===1)take(r);return hit};
const valueIs=(id,t)=>async()=>num((await info(id)).value,0,99)===t;
const both=(a,b)=>async()=>await a()&&await b();
const ON=['0101','010000000001'],body=t=>`00000000${hex(t)}00`;
function plan(k){ // 기능 k 로 바꾸는 명령과 확인 방법
  const s=S.set,on=S.mode==='off'?[ON]:[];
  if(k==='off')return[[['0101','010000000002']],modeIs('off')];
  if(k==='heat'){const t=s.heat||20;s.heat=t;return[[...on,['0102',`01000000${hex(t)}00`]],modeIs('heat',t)]}
  if(k==='floor'){const t=s.floor||45;s.floor=t;return[[...on,['0104',body(t)]],modeIs('floor')]}
  if(k==='water'){const t=s.water||45;s.water=t;return[[...on,['0114',body(t)]],modeIs('water')]}
  if(k==='bath')return[[...on,['0105',body(S.bath||60)]],modeIs('bath')];
  if(k==='away')return[[...on,['0106','010200000000']],modeIs('away')];
  if(k==='rep'){const r=S.rep;return[[...on,['0108',`01000000${hex(r.h)}${hex(r.m)}`]],modeIs('rep')]}
  if(k==='sched')return[[...on,['0107','01'+S.slots.map(x=>'0'+x).join('')]],modeIs('sched')];
}
function change(k,text,noUndo){
  if(!can())return;clearTimeout(dialT);dialT=0;
  const old=S.mode,p=plan(k);S.mode=k==='on'?old:k;send(...p);
  snack(text,noUndo||old==='other'||!old||(old==='rep'&&!S.rep)||(old==='sched'&&!S.slots)?null:()=>{const q=plan(old);S.mode=old;send(...q)});
}
function setTemp(v){
  const k=S.mode,m=M[k];if(!can()||!m||!m.lo)return;v=Math.max(m.lo,Math.min(m.hi,v));if(v===S.set[k])return;
  S.set[k]=v;S.sent='wait';clearTimeout(dialT);
  dialT=setTimeout(()=>{dialT=0;const t=S.set[k];
    if(k==='heat')send([['0102',`01000000${hex(t)}00`]],modeIs('heat',t));
    else send([[M[k].id,body(t)]],both(modeIs(k),valueIs(M[k].id,t)))},900);
  home();
}

/* ---- 작동 신호 찾기: 읽기만 하며, 조절기 불이 켜졌을 때와 꺼졌을 때의 응답을 비교 ---- */
const SECRET=/node|parent|alias|member|user|name|key|addr|tel|phone|mobile|mail|serial|ip$|^ip|mac|slave|wifi|ssid|qr|lat|lng|lon/i;
function flat(o,p,out){
  if(o&&typeof o==='object'){for(const k in o)flat(o[k],p+'.'+k,out);return out}
  const k=p.split('.').pop(),v=String(o);
  if(SECRET.test(k))return out;
  out[p]=/date|time/i.test(k)||/^(true|false|null|[0-9a-f.]{0,6}|[0-9a-f]{41,})$/i.test(v)?v:'(가림)';return out; // 전화번호, 제품 번호처럼 보이는 값은 저장하지 않음
}
async function probe(path,body){
  for(let i=0;i<2;i++){const used=key,r=await raw(path,body);if(r.j&&['101','103'].includes(String(r.j.code))){if(key===used)await relogin();continue}return r.j||{http:r.status}}
  return{http:'session'};
}
async function sample(on){
  if(S.busy)return;S.busy=true;S.err='';render();
  try{
    const v={},b={nodeId:store.node,parentId:store.parent};take(await info('0102'));flat(S.raw['0102'],'0102',v);
    for(const id of['0101','0103','0104','0109','010A','0110','01FF'])flat(await probe('/device/getDeviceModeInfo',{...b,actionId:id,slaveId:'01'}),id,v);
    flat(await probe('/device/getDeviceInfo',{...b,parentId:'1'}),'info',v);flat(await probe('/device/isAliveNormal',b),'alive',v);
    store.sig=[...(store.sig||[]),{on,t:Date.now(),v}].slice(-12);save();
  }catch(e){if(e.kind==='auth')fail(e);else S.err='값을 읽지 못했어요. 잠시 뒤 다시 눌러 주세요.'}
  S.busy=false;render();
}
const sigKeys=()=>[...new Set((store.sig||[]).flatMap(s=>Object.keys(s.v)))];
function sigDiff(){ // 켜짐과 꺼짐이 겹치지 않고, 한쪽은 늘 같은 값인 항목
  const s=store.sig||[];return sigKeys().filter(k=>{if(/date|time/i.test(k))return false;const a=new Set(s.filter(x=>x.on).map(x=>x.v[k])),b=new Set(s.filter(x=>!x.on).map(x=>x.v[k]));return a.size&&b.size&&(a.size===1||b.size===1)&&![...a].some(x=>b.has(x))});
}
function sigText(){
  const s=store.sig||[],same={},vary={};for(const k of sigKeys()){const a=s.map(x=>x.v[k]??'-');if(new Set(a).size===1)same[k]=a[0];else vary[k]=a.join(' | ')}
  return JSON.stringify({불:s.map(x=>x.on?'켜짐':'꺼짐').join(' | '),시각:s.map(x=>new Date(x.t).toLocaleTimeString('ko-KR')).join(' | '),갈리는값:sigDiff(),달라진값:vary,같은값:same},null,1);
}

/* ---- 날씨: Open-Meteo 에 고른 시·군의 좌표만 보낸다. 보일러 연결과 따로 움직임 ---- */
const REG={
 서울:'서울 37.57 126.98',
 부산:'부산 35.18 129.07,기장군 35.24 129.22',
 대구:'대구 35.87 128.60,군위군 36.24 128.57,달성군 35.77 128.43',
 인천:'인천 37.46 126.71,강화군 37.75 126.49,백령도 37.97 124.72',
 광주:'광주 35.15 126.92',
 대전:'대전 36.35 127.38',
 울산:'울산 35.54 129.31,울주군 35.52 129.24',
 세종:'세종 36.48 127.29',
 경기:'가평군 37.83 127.51,고양시 37.66 126.83,과천시 37.43 126.99,광명시 37.48 126.86,광주시 37.43 127.26,구리시 37.59 127.13,군포시 37.36 126.94,김포시 37.62 126.72,남양주시 37.64 127.23,동두천시 37.90 127.06,부천시 37.50 126.77,성남시 37.42 127.13,수원시 37.26 127.03,시흥시 37.38 126.80,안산시 37.32 126.83,안성시 37.01 127.28,안양시 37.39 126.96,양주시 37.79 127.05,양평군 37.49 127.49,여주시 37.30 127.64,연천군 38.10 127.08,오산시 37.15 127.08,용인시 37.24 127.18,의왕시 37.34 126.97,의정부시 37.74 127.03,이천시 37.27 127.44,파주시 37.76 126.78,평택시 36.99 127.11,포천시 37.89 127.20,하남시 37.53 127.21,화성시 37.20 126.83',
 강원:'강릉시 37.75 128.88,고성군 38.38 128.47,동해시 37.52 129.11,삼척시 37.45 129.17,속초시 38.21 128.59,양구군 38.11 127.99,양양군 38.08 128.62,영월군 37.18 128.46,원주시 37.34 127.92,인제군 38.07 128.17,정선군 37.38 128.66,철원군 38.15 127.31,춘천시 37.88 127.73,태백시 37.16 128.99,평창군 37.37 128.39,홍천군 37.70 127.89,화천군 38.11 127.71,횡성군 37.49 127.99',
 충북:'괴산군 36.82 127.79,단양군 36.98 128.37,보은군 36.49 127.73,영동군 36.18 127.78,옥천군 36.31 127.57,음성군 36.94 127.69,제천시 37.13 128.19,증평군 36.79 127.58,진천군 36.86 127.44,청주시 36.64 127.49,충주시 36.99 127.93',
 충남:'계룡시 36.27 127.25,공주시 36.45 127.12,금산군 36.11 127.49,논산시 36.19 127.10,당진시 36.89 126.65,보령시 36.33 126.61,부여군 36.28 126.91,서산시 36.78 126.45,서천군 36.08 126.70,아산시 36.79 127.00,예산군 36.68 126.85,천안시 36.82 127.11,청양군 36.46 126.80,태안군 36.75 126.30,홍성군 36.60 126.66',
 전북:'고창군 35.44 126.70,군산시 35.97 126.74,김제시 35.80 126.88,남원시 35.42 127.39,무주군 36.01 127.66,부안군 35.73 126.73,순창군 35.37 127.14,완주군 35.90 127.16,익산시 35.95 126.96,임실군 35.62 127.29,장수군 35.65 127.52,전주시 35.82 127.15,정읍시 35.57 126.86,진안군 35.79 127.42',
 전남:'강진군 34.64 126.77,고흥군 34.60 127.28,곡성군 35.28 127.29,광양시 34.94 127.70,구례군 35.20 127.46,나주시 35.02 126.71,담양군 35.32 126.99,목포시 34.81 126.39,무안군 34.99 126.48,보성군 34.77 127.08,순천시 34.95 127.49,신안군 34.83 126.35,여수시 34.76 127.66,영광군 35.28 126.51,영암군 34.80 126.70,완도군 34.31 126.76,장성군 35.30 126.78,장흥군 34.68 126.91,진도군 34.49 126.26,함평군 35.07 126.52,해남군 34.57 126.60,화순군 35.06 126.99',
 경북:'경산시 35.83 128.74,경주시 35.86 129.22,고령군 35.73 128.26,구미시 36.12 128.34,김천시 36.14 128.11,문경시 36.59 128.19,봉화군 36.89 128.73,상주시 36.41 128.16,성주군 35.92 128.28,안동시 36.57 128.73,영덕군 36.42 129.37,영양군 36.67 129.11,영주시 36.81 128.62,영천시 35.97 128.94,예천군 36.65 128.44,울릉군 37.48 130.91,울진군 36.99 129.40,의성군 36.35 128.70,청도군 35.65 128.73,청송군 36.44 129.06,칠곡군 36.00 128.40,포항시 36.02 129.34',
 경남:'거제시 34.88 128.62,거창군 35.69 127.91,고성군 34.97 128.32,김해시 35.23 128.89,남해군 34.84 127.89,밀양시 35.50 128.75,사천시 35.00 128.06,산청군 35.42 127.87,양산시 35.33 129.04,의령군 35.32 128.26,진주시 35.18 128.11,창녕군 35.54 128.49,창원시 35.23 128.68,통영시 34.85 128.43,하동군 35.07 127.75,함안군 35.27 128.41,함양군 35.52 127.73,합천군 35.57 128.17',
 제주:'서귀포시 33.25 126.56,제주시 33.50 126.53'
};
const places=p=>REG[p].split(',').map(x=>{const[n,la,lo]=x.split(' ');return{n,la,lo}});
const place=()=>{const[p,n]=(store.wx||'').split('|');return REG[p]?places(p).find(x=>x.n===n):null};
let wxSeq=0,wxTry=0,wxBad=false;
async function weather(force){
  const p=place(),k=store.wx,w=store.wxd;if(!p||S.view==='login')return;
  if(!force&&((w&&w.k===k&&Date.now()-w.t<1800000&&Date.now()>=w.t)||Date.now()-wxTry<60000))return;
  wxTry=Date.now();const q=++wxSeq,c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{
    const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.la}&longitude=${p.lo}&current=temperature_2m,apparent_temperature,weather_code,is_day&hourly=temperature_2m,weather_code,is_day,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FSeoul&forecast_days=7`,{signal:c.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    const j=await r.json();if(!r.ok||typeof j.current?.temperature_2m!=='number'||!j.daily?.time?.length||!j.hourly?.time?.length)throw 0;
    if(q!==wxSeq)return;store.wxd={k,t:Date.now(),d:{c:j.current,h:j.hourly,y:j.daily}};wxBad=false;save();
  }catch(e){if(q!==wxSeq)return;wxBad=true}finally{clearTimeout(t)}
  render();
}
const wxData=()=>{const w=store.wxd;return w&&w.k===store.wx&&Date.now()-w.t<10800000?w:null}; // 3시간 지난 날씨는 보여주지 않음
const deg=v=>typeof v==='number'?(Math.round(v)||0)+'°':'-';
const sky=(c,day=1)=>c===0?['맑음',day?'sun':'moon']:c===1?['대체로 맑음',day?'sun':'moon']:c===2?['구름 조금',day?'part':'cloud']:c===3?['흐림','cloud']:c===45||c===48?['안개','fog']:c>=51&&c<=55?['이슬비','rain']:c===56||c===57||c===66||c===67?['어는 비','rain']:c>=61&&c<=65?['비','rain']:c>=71&&c<=77?['눈','snow']:c>=80&&c<=82?['소나기','rain']:c===85||c===86?['소낙눈','snow']:c>=95?['천둥번개','storm']:['알 수 없음','cloud'];
const seoul=()=>new Date(Date.now()+32400000).toISOString(); // 한국 시각
const clock=t=>new Date(t).toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit'});
function wxDays(d){const a=d.y.time.map((t,i)=>({t,c:d.y.weather_code[i],hi:d.y.temperature_2m_max[i],lo:d.y.temperature_2m_min[i],r:d.y.precipitation_probability_max[i]})).filter(x=>x.t>=seoul().slice(0,10));
  return a.map((x,i)=>({...x,n:['오늘','내일','모레'][i]||'일월화수목금토'[new Date(x.t+'T00:00Z').getUTCDay()]+'요일'}))}
function wxHours(d,n,slim){ // 지금부터 n칸. 첫 칸은 관측에 가까운 현재 값
  const H=d.h,now=seoul().slice(0,13)+':00',i0=H.time.findIndex(t=>t>=now);if(i0<0)return'';
  const a=H.time.slice(i0,i0+n).map((t,k)=>({x:+t.slice(11,13),k,c:k?H.weather_code[i0+k]:d.c.weather_code,day:k?H.is_day[i0+k]:d.c.is_day,v:k?H.temperature_2m[i0+k]:d.c.temperature_2m,r:H.precipitation_probability[i0+k]})),wet=a.some(x=>x.r>=30);
  if(slim)return a.map(({x,k,c,day,v})=>`<li><span>${k?(x&&(k===1||x===12||x===1)?(x<12?'오전 ':'오후 '):'')+(x===0?'자정':(x%12||12)+'시'):'지금'}</span><b>${ic(sky(c,day)[1],16)}${deg(v)}</b></li>`).join('');
  return a.map(({x,k,c,day,v,r})=>`<li><span>${k?(x===0?'자정':(x<12?'오전 ':'오후 ')+(x%12||12)+'시'):'지금'}</span>${ic(sky(c,day)[1],26)}<b>${deg(v)}</b>${wet?`<small>${r>=30?r+'%':''}</small>`:''}</li>`).join('');
}
function wxStrip(){
  const p=place(),w=wxData();let h;
  if(!p)h=`<button class="wx" data-a="region">${ic('pin',22)}<span class="wn"><b>날씨 지역 정하기</b></span>${ic('right',16)}</button>`;
  else if(!w)h=`<button class="wx" data-a="${wxBad?'wxagain':'region'}">${ic(wxBad?'x':'wait',22)}<span class="wn"><b>${p.n}</b> <small>${wxBad?'날씨를 못 받았어요. 다시 받기':'날씨를 불러오는 중'}</small></span></button>`;
  else{const c=w.d.c,s=sky(c.weather_code,c.is_day),t=wxDays(w.d)[0];
    h=`<button class="wx" data-a="go" data-v="wx" aria-label="${p.n} 지금 ${deg(c.temperature_2m)} ${s[0]}, 자세한 예보 보기">${ic(s[1],22)}<span class="wn"><b>${p.n} ${deg(c.temperature_2m)}</b> <small>${Date.now()-w.t>3600000?clock(w.t)+' 기준':s[0]}</small></span>${t?`<span class="wd">오늘 <b>${deg(t.lo)}<i>/</i>${deg(t.hi)}</b></span>`:''}${ic('right',16)}</button><ul class="wh wh12" tabindex="0" aria-label="앞으로 12시간 기온">${wxHours(w.d,13,1)}</ul>`}
  const o=$('wx');if(o._h!==h){o.innerHTML=h;o._h=h}
}
function wxPage(){
  const p=place(),w=wxData(),back=`<button class="back" data-a="go" data-v="home">${ic('left')}홈</button>`;
  if(!p||!w)return`<div class="page">${back}<h2>날씨</h2><p class="empty" style="margin-top:22px">${wxBad?'날씨를 불러오지 못했어요.':'날씨를 불러오는 중이에요.'}</p><div class="stack"><button class="pri" data-a="wxagain">다시 불러오기</button><button class="pri sec" data-a="region">지역 바꾸기</button></div></div>`;
  const c=w.d.c,s=sky(c.weather_code,c.is_day),hr=wxHours(w.d,24);
  return`<div class="page">${back}<h2>${p.n} 날씨</h2><div class="sum wnow">${ic(s[1],56)}<div><b>${deg(c.temperature_2m)} ${s[0]}</b><p>몸으로 느끼는 온도 ${deg(c.apparent_temperature)}</p></div></div>
  <h3>앞으로 24시간</h3><ul class="wh" tabindex="0" aria-label="시간별 날씨">${hr}</ul><h3>이번 주</h3><div class="list">${wxDays(w.d).map(x=>{const k=sky(x.c);return`<div class="row wy">${ic(k[1],26)}<span>${x.n}<small>${k[0]}${x.r>=30?`, 비나 눈 올 확률 ${x.r}%`:''}</small></span><b>${deg(x.lo)} / ${deg(x.hi)}</b></div>`}).join('')}</div>
  <div class="stack"><button class="pri sec" data-a="region">${ic('pin',22)}지역 바꾸기</button></div><p class="fine">${clock(w.t)}에 받은 예보예요. 낮은 온도 / 높은 온도 순서예요.<br>날씨 정보: <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a></p></div>`;
}
function regionPage(){
  const r=S.rg,o=(a,s)=>a.map(x=>`<option ${x===s?'selected':''}>${x}</option>`).join('');
  return`<div class="page"><button class="back" data-a="go" data-v="${r.back}">${ic('left')}${{set:'설정',wx:'날씨',tip:'온도 추천',sched:'예약',q:'예약'}[r.back]||'홈'}</button><h2>날씨 지역 정하기</h2><p class="lead">집이 있는 시·군을 고르세요. 이 휴대폰에만 저장돼요.</p>
  <div class="times pick" style="margin-top:22px"><label>시·도<select id="rp">${o(Object.keys(REG),r.p)}</select></label><label>시·군<select id="rn">${o(places(r.p).map(x=>x.n),r.n)}</select></label></div>
  <div class="stack"><button class="pri" data-a="rsave">${r.n}${r.back==='sched'||r.back==='q'?' 기준으로 보기':' 날씨 보기'}</button></div><p class="fine">날씨를 받으려고 고른 시·군의 위치만 Open-Meteo에 보내요. 아이디나 보일러 정보는 보내지 않아요.</p></div>`;
}

/* ---- 날씨에 맞춘 온도 추천: 제안만 하고, 눌렀을 때만 보낸다 ----
   평소 온도(base)를 기준으로 계산하므로 여러 휴대폰에서 눌러도 계속 더해지지 않는다 */
const TIP={base:20,c1:0,d1:1,c2:-10,d2:2,max:24};
const coldest=()=>{const w=wxData();if(!w)return null;const H=w.d.h,i=H.time.findIndex(t=>t>=seoul().slice(0,13)+':00');if(i<0)return null;const a=[...H.temperature_2m.slice(i,i+13),w.d.c.temperature_2m].filter(x=>typeof x==='number');return a.length?Math.round(Math.min(...a))||0:null};
const tipFor=(t,c)=>Math.max(t.base,Math.min(t.max,t.base+(c<t.c2?t.d2:c<t.c1?t.d1:0)));
function tipCard(){
  const c=coldest(),t=store.tip,now=S.set.heat;let h='';
  if(can()&&S.mode==='heat'&&now&&c!==null&&!jobs&&!dialT){
    if(!t)h=`<div class="tip"><p><b>날씨에 맞춰 온도를 추천해 드릴까요?</b>추운 날 알려드리고, 눌러야만 바뀌어요.</p><div><button class="pri" data-a="tip">평소 온도 정하기</button><button class="pri sec" data-a="tipoff">안 할래요</button></div></div>`;
    else if(t.on&&store.tipNo!==seoul().slice(0,10)){const to=tipFor(t,c),up=now<to&&to>t.base,down=now>to&&store.tipTo===now;
      if(up||down)h=`<div class="tip"><p><b>${up?`${to}°로 올릴까요?`:`${to}°로 내릴까요?`}</b>${up?`앞으로 12시간 안에 바깥이 ${c}°까지 내려가요.`:to===t.base?'추위가 풀렸어요. 평소 온도로 돌아가요.':'추위가 조금 누그러졌어요.'}</p><div><button class="pri" data-a="tipgo" data-n="${to}">${to}°로 ${up?'올리기':'내리기'}</button><button class="pri sec" data-a="tipno">오늘은 괜찮아요</button></div></div>`}
  }
  const o=$('tip');if(o._h!==h){o.innerHTML=h;o._h=h}
}
function tipPage(){
  const t=S.td,c=coldest(),on=store.tip&&store.tip.on,sel=(k,lo,hi,f)=>{let x='';for(let i=lo;i<=hi;i++)x+=`<option value="${i}" ${i===t[k]?'selected':''}>${f(i)}</option>`;return`<select data-tip="${k}">${x}</select>`},d=i=>i+'°',b=i=>i+'° 아래면',u=i=>i+'° 올리기';
  return`<div class="page"><button class="back" data-a="go" data-v="${t.back}">${ic('left')}${t.back==='set'?'설정':'홈'}</button><h2>날씨에 맞춘 온도 추천</h2><p class="lead">추운 날 홈에서 알려드려요. 누르기 전에는 보일러 온도가 바뀌지 않아요.</p>
  ${place()?'':`<div class="note">날씨를 보려면 지역을 먼저 정해야 해요.<button class="pri" data-a="region">날씨 지역 정하기</button></div>`}
  <h3>춥지 않은 날의 온도</h3><div class="times pick"><label>평소 온도${sel('base',10,30,d)}</label><label>추천할 가장 높은 온도${sel('max',10,30,d)}</label></div>
  <h3>추운 날</h3><div class="times pick"><label>바깥 온도가${sel('c1',-15,10,b)}</label><label>평소보다${sel('d1',1,4,u)}</label></div>
  <h3>아주 추운 날</h3><div class="times pick"><label>바깥 온도가${sel('c2',-25,9,b)}</label><label>평소보다${sel('d2',1,5,u)}</label></div>
  ${c===null?'':`<div class="sum"><b>오늘 추천은 ${tipFor(t,c)}°예요</b><p>앞으로 12시간 중 가장 추울 때가 ${c}°예요.</p></div>`}
  <div class="stack"><button class="pri" data-a="tipsave">${on?'저장하기':'추천 켜기'}</button>${on?'<button class="pri sec" data-a="tipoff">추천 끄기</button>':''}</div><p class="fine">난방을 쓸 때만 추천해요. 이 휴대폰에만 저장돼요.</p></div>`;
}

/* ---- 화면 ---- */
const ko=i=>{const h=Math.floor(i/2)%24;return`${h===0?'밤':h===12?'낮':h<12?'오전':'오후'} ${h%12||12}:${i%2?'30':'00'}`};
const ranges=s=>{const o=[];let a=-1;for(let i=0;i<=48;i++){if(s&&s[i]&&a<0)a=i;else if((!s||!s[i])&&a>=0){o.push([a,i]);a=-1}}
  if(o.length>1&&o[0][0]===0&&o[o.length-1][1]===48){const l=o.pop(),f=o.shift();o.push([l[0],f[1]])}return o}; // 자정을 넘기는 시간은 하나로
const rTxt=([a,b])=>a===0&&b===48?'하루 종일':`${ko(a)} ~ ${ko(b)}`;
const nowSlot=()=>{const d=new Date();return d.getHours()*2+(d.getMinutes()>=30?1:0)};
const repTxt=r=>`${r.h}시간 쉬고 ${r.m}분 난방`;
function snack(t,u){undo=u;clearTimeout(snackT);$('snack').innerHTML=`<div class="snack" role="status"><span>${t}</span>${u?'<button data-a="undo">되돌리기</button>':''}</div>`;snackT=setTimeout(()=>$('snack').innerHTML='',6000)}

function home(){
  wxStrip();tipCard();
  const k=S.mode,m=M[k]||{},t=S.set[k],st=S.st,good=st==='ok',on=k&&k!=='off',locked=!can();
  // 불꽃: 공식 앱과 같이 온도를 비교해 추정. 알 수 없는 기능에서는 숨김
  let run=null;if(good){if(k==='heat'&&S.room!==null&&t)run=S.room<t;else if(k==='off')run=false;else if(k==='sched'&&S.slots)run=!!S.slots[nowSlot()]}
  $('field').className='field '+(!good?'lost':k==='off'?'off':k==='away'?'away':k==='floor'?'floor':k==='water'||k==='bath'?'water':run?'burn':'hold');
  $('name').textContent=store.name||'우리집';
  $('conn').innerHTML=st==='load'?'불러오는 중':good?ic('check',16)+'조절기 연결됨':'<span class="bad">연결 안 됨</span>';
  $('pow').hidden=!good||!on;$('pow').disabled=locked;$('pow').innerHTML=ic('power',20)+'끄기';
  $('fire').hidden=run===null;$('fire').className='fire'+(run?' lit':'');$('firel').textContent=k==='off'?'꺼짐':run?'작동 예상':'멈춤 예상';
  const dial=good&&m.lo&&t;$('ctl').hidden=!dial;
  let say='',sub=S.room===null?'':`지금 방 온도 ${S.room}°`,alt='';
  const sent=S.sent==='wait'?ic('wait',16)+'조절기로 보내는 중':S.sent==='fail'?ic('x',16)+'확인하지 못했어요. 조절기를 봐주세요':S.sent==='ok'?ic('check',16)+'적용됐어요':'';
  if(st==='load'){say='보일러 상태를 불러오고 있어요';sub='잠시만 기다려 주세요'}
  else if(!good){
    const w={net:0,server:1,none:2,dead:2}[st],row=(i,n)=>`<li class="${i<w?'ok':i===w?'bad':''}">${ic(i<w?'check':i===w?'x':'wait')}<span>${n}</span><em>${i<w?'정상':i===w?'안 됨':'확인 못 함'}</em></li>`;
    say=['휴대폰이 인터넷에 연결되지 않았어요','귀뚜라미 서버가 응답하지 않아요',st==='none'?'계정에 등록된 보일러가 없어요':'집 조절기가 응답하지 않아요'][w];sub='';
    alt=`<ul class="checks">${row(0,'휴대폰 인터넷')}${row(1,'귀뚜라미 서버')}${row(2,'집 조절기')}</ul><div class="big"><button class="pri" data-a="again">다시 확인하기</button><p class="t15">${['와이파이나 데이터를 켜 주세요.','잠시 뒤 다시 해보세요. 그동안 벽에 있는 조절기로 바꿀 수 있어요.',st==='none'?'귀뚜라미보일러 IoT 매니저 앱에서 보일러를 먼저 등록해 주세요.':'조절기의 전원과 와이파이를 확인하세요. 다시 연결은 귀뚜라미보일러 IoT 매니저 앱에서 할 수 있어요.'][w]}</p></div>`}
  else if(k==='off'){say='보일러가 꺼져 있어요';alt=`<div class="big"><button class="pri" data-a="on" ${locked?'disabled':''}>${ic('power',22)}보일러 켜기</button><p class="sent">${sent}</p></div>`}
  else if(k==='heat')say=run?`${t}°까지 데우고 있어요`:t&&S.room>t?`방이 이미 ${t}°보다 따뜻해요`:t?`${t}°로 유지하고 있어요`:'난방을 쓰고 있어요';
  else if(k==='floor')say='온돌로 바닥을 데워요';
  else if(k==='water')say='온수만 쓰고 있어요';
  else if(k==='bath'){say='목욕 기능을 쓰고 있어요';alt=`<p class="t15" style="margin-top:14px">물 온도는 조절기에 정해진 대로 나와요. 끝나면 난방을 눌러 돌아가세요.</p><p class="sent" style="margin-top:10px">${sent}</p>`}
  else if(k==='away'){say='외출 중이라 난방을 줄였어요';alt=`<div class="big"><button class="pri" data-a="back" ${locked?'disabled':''}>집에 왔어요</button><p class="sent">${sent}</p></div>`}
  else if(k==='sched'||k==='rep'){say=k==='rep'?'반복 예약을 쓰고 있어요':run?'예약한 난방 시간이에요':'예약에 따라 쉬는 시간이에요';alt=`<p class="sent" style="margin-top:14px">${sent}</p>`}
  else say='조절기에서 다른 기능을 쓰고 있어요';
  if(good&&locked)alt+=`<div class="ask"><b>벽에 있는 조절기와 같은가요?</b><p>기능: ${esc(k==='off'?'꺼짐':m.n||'기타 '+S.code)}<br>지금 방 온도: ${S.room===null?'확인 못 함':S.room+'°'}${t?`<br>설정 온도: ${t}°`:''}</p><p>같다고 확인해 주시면 조작할 수 있게 켜 드려요.</p><button class="pri" data-a="same">네, 같아요</button><button class="pri sec" data-a="diff">달라요</button></div>`;
  if($('say').textContent!==say)$('say').textContent=say;$('sub').textContent=sub;
  if($('alt')._h!==alt){$('alt').innerHTML=alt;$('alt')._h=alt}
  if(dial){$('num').innerHTML=t+'<i>°</i>';$('numl').textContent=m.l;
    $('minus').disabled=locked||t<=m.lo;$('plus').disabled=locked||t>=m.hi;$('sent').innerHTML=sent}
  document.querySelectorAll('#modes .mode').forEach(b=>{b.setAttribute('aria-pressed',good&&b.dataset.m===k);b.disabled=locked});
  const rs=ranges(S.slots);
  $('next').innerHTML=ic('clock')+`<span><b>${k==='sched'?'시간 예약 사용 중':k==='rep'?'반복 예약 사용 중':'예약'}</b>${k==='rep'&&S.rep?repTxt(S.rep):k==='sched'&&S.slots&&nextAt(S.slots)!==null?`${sleeping()?'잠자는 시간에 맞춰요. ':''}${ko(nextAt(S.slots))}에 ${S.slots[nowSlot()]?'쉬어요':'난방해요'}`:k==='sched'&&rs.length?rs.map(rTxt).slice(0,2).join(', '):'정한 시간에 자동으로 난방해요'}</span>`+ic('right',20);
}
/* ---- 예약: 질문에 답하며 고르기 ---- */
const WHEN=[['am','아침에 일어날 때','part',12,18],['day','낮에 집에 있을 때','sun',18,36],['pm','저녁에 집에 있을 때','home',36,46],['zz','잠잘 때','moon',46,12]];
const WARM=[['조금만',4,20],['보통으로',3,30],['따뜻하게',2,40]];
const toSlots=a=>{const d=Array(48).fill(0);for(const{s,e}of a)if(s<e)for(let i=s;i<e;i++)d[i]=1;else{for(let i=s;i<48;i++)d[i]=1;for(let i=0;i<e;i++)d[i]=1}return d};
// 잠잘 때: 더 데우는 순서의 네 단계. 시간 예약은 켜고 끄기만 되므로 난방하는 시간의 길이로 맞춘다
const NIGHT=[['더워서 깨요','잠든 뒤에는 쉬고, 일어나기 1시간 전에 데워요',(i,n)=>i<1||i>=n-2],['새벽에만 추워요','처음에는 쉬고, 일어나기 3시간 전부터 데워요',(i,n)=>i<1||i>=n-2||(i>=n-6&&(n-i)%2===0)],
 ['추워서 깨요','밤새 1시간 쉬고 30분 데우기를 반복해요',(i,n)=>i%3===0||i>=n-2],['아주 추워요','밤새 30분 쉬고 30분 데우기를 반복해요',(i,n)=>i%2===0||i>=n-2]];
function sleepSlots({b,w,lv},day){const d=toSlots(day);if(lv==null)return d;const n=(w-b+48)%48;for(let i=0;i<n;i++)d[(b+i)%48]=NIGHT[lv][2](i,n)?1:0;return d}
const gap=(a,b)=>(b-a+48)%48;
// 잠잘 때 시간표를 손으로 고치면 모든 난방을 cut 에 담는다. a 는 단계에 따라 자동으로 들어간 밤사이 30분 난방
// refill: 자동으로 들어간 난방만 지금 단계에 맞게 다시 채운다
function refill(z,cut){const l=cut.filter(p=>!p.a).map(p=>({...p})),d=toSlots(l),n=z.lv==null?0:gap(z.b,z.w);for(let i=1;i<n-2;i++){const t=(z.b+i)%48;if(NIGHT[z.lv][2](i,n)&&!d[t]&&!d[(t+1)%48]&&!d[(t+47)%48])l.push({s:t,e:t+1,a:1})}return l.sort((p,q)=>p.s-q.s)}
const zCut=z=>z.v?z.cut:refill(z,z.cut); // 예전에 저장한 예약에는 자동 난방이 따로 적혀 있지 않다
const zSlots=z=>z.cut?toSlots(zCut(z)):sleepSlots(z,z.day);
const qSlots=q=>q.sl?q.cut?toSlots(q.cut):sleepSlots(q.sl,q.parts):toSlots(q.parts);
const sleeping=()=>{const z=store.sleep;return S.mode==='sched'&&S.slots&&z&&zSlots(z).join()===S.slots.join()?z:null};
// 고른 지역의 오늘 해 뜨고 지는 시각(한국 시각, 분). 인터넷 없이 위치와 날짜로 계산
function sunTimes(la,lo,ms=Date.now()){
  const R=Math.PI/180,J=Math.floor((ms+32400000)/864e5)-10957-lo/360,M=(357.5291+.98560028*J)%360*R,
    L=(M/R+1.9148*Math.sin(M)+.02*Math.sin(2*M)+.0003*Math.sin(3*M)+282.9372)%360*R,noon=J+.0053*Math.sin(M)-.0069*Math.sin(2*L),
    sd=Math.sin(L)*Math.sin(23.44*R),w=Math.acos((Math.sin(-.833*R)-Math.sin(la*R)*sd)/(Math.cos(la*R)*Math.cos(Math.asin(sd))))/R/360,
    m=x=>Math.round((((x%1)+1)%1*1440+1260)%1440);
  return{up:m(noon-w),dn:m(noon+w)};
}
const hm=m=>`${m<720?'오전':'오후'} ${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,'0')}`;
const nextAt=s=>{const n=nowSlot();for(let i=1;i<48;i++)if(s[(n+i)%48]!==s[n])return(n+i)%48;return null};
// 24시간 원형 시계: 낮 12시가 위, 밤 12시가 아래. 안쪽은 낮과 밤, 바깥 테두리는 난방하는 시간
// ed: 손잡이로 시간을 바꾸는 시계. h=손잡이들, on=지금 잡은 손잡이
function dial24(s,live,ed){
  const p=place(),g=p||{la:37.57,lo:126.98},u=sunTimes(+g.la,+g.lo),X=170,Y=152,
    at=(m,r)=>{const a=(m/1440*360+90)*Math.PI/180;return[(X+r*Math.cos(a)).toFixed(1),(Y+r*Math.sin(a)).toFixed(1)]},
    arc=(a,b,r)=>`A${r} ${r} 0 ${(b-a+1440)%1440>720?1:0} 1 ${at(b,r)}`,pie=(a,b,c)=>`<path class="${c}" d="M${X} ${Y}L${at(a,98)}${arc(a,b,98)}Z"/>`;
  const all=s.every(Boolean),heat=all?`<circle class="dh" cx="${X}" cy="${Y}" r="113"/>`:ranges(s).map(([a,b])=>`<path class="dh" d="M${at(a*30,113)}${arc(a*30,b*30%1440,113)}"/>`).join('');
  const b0=ed&&ed.h.find(h=>h.k==='b'),w0=b0&&ed.h.find(h=>h.k==='w'),zz=b0&&[b0.v,w0.v],tg=b0?[hdXY(b0),hdXY(w0)]:[]; // 자는 동안을 잇는 선
  let tick='';for(let h=0;h<24;h++)tick+=`<path class="dt" d="M${at(h*60,h%6?118:103)}L${at(h*60,123)}"/>`;
  // 둘레 글씨: 켜는 시각, 끄는 시각, 12시, 나머지 숫자 순서로 놓고 겹치면 뺀다
  const box=[],put=(m,c,k=0)=>{ // k: 0 그대로, 1 '시' 빼기, 2 바깥 둘째 줄
    m%=1440;const h=m/60|0,x=(h%12||12)+(m%60?':30':c&&k!==1?'시':''),f=c?13.5:12,w=[...x].reduce((a,q)=>a+(/[가-힣]/.test(q)?.88:/\d/.test(q)?.6:.28),0)*f/2+(c?4:1),H=c?9.5:7,
    a=(m/1440*360+90)*Math.PI/180,R=127+Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*H+(k===2?26:0),cx=X+R*Math.cos(a),cy=Y+R*Math.sin(a);
    if(box.some(b=>Math.abs(b[0]-cx)<b[2]+w+1&&Math.abs(b[1]-cy)<b[3]+H+1))return c&&k<2?put(m,c,k+1):0;box.push([cx,cy,w,H]);
    lbl+=`<g class="dl ${c}">${c?`<rect x="${(cx-w).toFixed(1)}" y="${(cy-H).toFixed(1)}" width="${(2*w).toFixed(1)}" height="${2*H}" rx="7"/>`:''}<text x="${cx.toFixed(1)}" y="${(cy+f*.36).toFixed(1)}">${x}</text></g>`};
  let lbl='';const px=ed&&pins(ed.h);if(ed)ed.h.forEach(h=>{if(!h.t){const[x,y]=xy(px.get(h.k),PIN),[a,b]=xy(h.v*7.5,130);box.push([x,y,15,15],[a,b,4,4])}});
  const pin=x=>ed&&ed.h.some(h=>h.c==='st'&&h.v===x[0]%48),rg=all?[]:ranges(s).filter(x=>!pin(x)&&!(ed&&(x[1]-x[0]+48)%48>1));rg.forEach(x=>put(x[0]*30,'st'));const len=x=>(x[1]-x[0]+48)%48;[...rg].sort((p,q)=>len(q)-len(p)).forEach(x=>put(x[1]*30,'en'));
  put(0,'');put(720,'');for(let h=1;h<24;h++)if(h!==12)put(h*60,'');
  const x0=Math.floor(Math.min(0,...box.map(b=>Math.min(b[0]-b[2],340-b[0]-b[2])-2))),y0=Math.floor(Math.min(4,...box.map(b=>b[1]-b[3]-2))),y1=Math.ceil(Math.max(300,...box.map(b=>b[1]+b[3]+2)));
  const d=new Date(),now=d.getHours()*60+d.getMinutes(),on=s[nowSlot()],
    free=(x,y,w)=>tg.every(q=>Math.abs(q[0]-x)>w+20||Math.abs(q[1]-y)>25), // 이름표와 겹치지 않는 자리에만 글씨를 둔다
    word=(ms,x,c,n)=>{for(const m of ms){const a=(m/4+90)*Math.PI/180,px=X+73*Math.cos(a),py=Y+73*Math.sin(a);if(free(px,py,n?24:13))return(n?`<g class="di ${n}" transform="translate(${(px-23).toFixed(1)} ${(py-13).toFixed(1)}) scale(1.08)">${P[n]}</g>`:'')+`<text class="ap ${c}" x="${(px+(n?12:0)).toFixed(1)}" y="${(py+4.5).toFixed(1)}">${x}</text>`}return''};
  return`<figure class="dial24${ed&&ed.mini?' mini':''}"><svg viewBox="${ed?ed.mini?'0 -8 340 320':'0 -18 340 340':`${x0} ${y0} ${340-2*x0} ${y1-y0}`}" ${ed?'class="edit"':''} role="${ed?'group':'img'}" aria-label="하루 예약 시계. 난방 ${s.some(Boolean)?ranges(s).map(rTxt).join(', '):'없음'}. 일출 ${hm(u.up)}, 일몰 ${hm(u.dn)}">
  <g class="dyn"><circle class="dr" cx="${X}" cy="${Y}" r="113"/>${heat}${tick}${pie(u.up,u.dn,'dd')}${pie(u.dn,u.up,'dn')}${word([720,840,600],'낮','','sun')}${word([1440,150,210,1290],'밤','w','moon')}${word([545],'오전','')}${word([895],'오후','')}
  ${live?`<path class="dw" d="M${at(now,92)}L${at(now,123)}"/><circle class="dp" cx="${at(now,123)[0]}" cy="${at(now,123)[1]}" r="5"/>`:''}<circle class="dc" cx="${X}" cy="${Y}" r="48"/>
  <g class="dm">${live?`<text x="${X}" y="${Y-3}">${on?'난방 시간':'쉬는 시간'}</text><text x="${X}" y="${Y+18}" class="b">${hm(now)}</text>`:ed&&ed.on?`<text x="${X}" y="${Y-5}">${ed.on.n}</text><text x="${X}" y="${Y+19}" class="b">${ko(ed.on.v)}</text>`:`<text x="${X}" y="${Y-5}">하루 난방</text><text x="${X}" y="${Y+19}" class="b">${s.filter(Boolean).length/2}시간</text>`}</g>
  ${zz?`<path class="zz" d="M${at(zz[0]*30,95)}${arc(zz[0]*30,zz[1]*30,95)}"/>${zz.map(v=>`<path class="zz" d="M${at(v*30,80)}L${at(v*30,98)}"/>`).join('')}`:''}${lbl}</g>${ed?ed.h.map(h=>hdSvg(h,px,ed.on&&ed.on.k===h.k)).join(''):''}</svg>
  ${ed&&ed.mini?'':`<figcaption><div><span class="key"><i></i>난방하는 시간</span><span class="key off"><i></i>쉬는 시간</span>${zz?'<span class="key zk"><i></i>자는 동안</span>':''}</div><div><span class="key">${ic('sun',20)}일출 <b>${hm(u.up)}</b></span><span class="key">${ic('moon',20)}일몰 <b>${hm(u.dn)}</b></span></div></figcaption>
  ${p?`<p class="dg">일출과 일몰은 ${p.n} 기준이에요.</p>`:`<button class="dg" data-a="region">서울 기준이에요. 우리 지역으로 바꾸기${ic('right',16)}</button>`}`}</figure>`;
}
// 손잡이: 난방의 시작과 끝, 잠잘 때 맞추기는 자는 시간과 일어나는 시간도
const hdXY=h=>{const a=(h.v*7.5+90)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);let r=84;while(Math.hypot(Math.abs(r*c)+18,Math.abs(r*s)+10)>93)r-=.5;return[170+r*c,152+r*s]}; // 이름표는 안쪽 원을 벗어나지 않게
let drag=null;
const PIN=150,xy=(deg,r)=>{const a=(deg+90)*Math.PI/180;return[170+r*Math.cos(a),152+r*Math.sin(a)]};
// 핀 머리가 서로 겹치면 끝은 제자리에 두고 머리만 양옆으로 기울인다
function pins(hs){const a=hs.filter(h=>!h.t).map(h=>({h,x:h.v*7.5})).sort((p,q)=>p.x-q.x||(p.h.c==='en'?-1:1));
  if(a.length>1)for(let k=0;k<60;k++)a.forEach((p,i)=>{const q=a[(i+1)%a.length],d=q.x-p.x+(i===a.length-1?360:0);if(d<12.4){const m=(12.4-d)/2;p.x-=m;q.x+=m}});
  return new Map(a.map(p=>[p.h.k,p.x]))}
function hdSvg(h,px,on){
  const A=`data-h="${h.k}" tabindex="0" role="slider" aria-label="${h.n}" aria-valuemin="0" aria-valuemax="47" aria-valuenow="${h.v}" aria-valuetext="${ko(h.v)}"`,g=on?' grab':'';
  if(h.t){const[x,y]=hdXY(h);return`<g class="hd tag${g}" ${A} transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="ht" r="21"/><rect class="tg" x="-18.5" y="-11" width="37" height="22" rx="7"/><text class="tt" y="4.3">${h.t}</text></g>`}
  const[tx,ty]=xy(h.v*7.5,122),[x,y]=xy(px.get(h.k),PIN),L=Math.hypot(x-tx,y-ty),R=Math.atan2(x-tx,ty-y)*180/Math.PI,m=Math.floor(h.v/2)%12||12;
  return`<g class="hd pin ${h.c}${g}" ${A}><circle class="ht" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="21"/><path class="pn" transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${R.toFixed(1)})" d="M0 0C-3 ${(-L*.3).toFixed(1)} -14.5 ${(-L*.55).toFixed(1)} -14.5 ${(-L).toFixed(1)}A14.5 14.5 0 0 1 14.5 ${(-L).toFixed(1)}C14.5 ${(-L*.55).toFixed(1)} 3 ${(-L*.3).toFixed(1)} 0 0Z"/><text class="pt${h.v%2&&m>9?' sm':''}" x="${x.toFixed(1)}" y="${(y+4.2).toFixed(1)}">${h.v%2?m+':30':m+'시'}</text></g>`;
}
// 난방 덩이들. 맞닿은 것은 하나로 본다
const list=q=>q.sl?q.cut:q.parts;
function bands(q){
  if(q.sl&&!q.cut){const z=q.sl,n=gap(z.b,z.w);return ranges(sleepSlots(z,q.parts)).map(([s,e])=>({s,e,...(gap(s,e)===1&&gap(z.b,s)>0&&gap(z.b,s)<n-2?{a:1}:{})}))}
  const l=list(q),g=ranges(toSlots(l));return g.length===l.length||(drag&&!/[bw]/.test(drag.k))?l:g.map(([s,e])=>{const x=l.find(p=>p.s===s&&p.e%48===e%48),f=x||l.find(p=>p.s===s);return{...(f&&f.id?{id:f.id}:{}),...(x&&x.a?{a:1}:{}),s,e:e||48}});
}
function handles(q){
  const z=q.sl,b=qSlots(q).every(Boolean)?[]:bands(q),mk=few=>b.flatMap((x,i)=>[{k:'s'+i,v:x.s%48,n:'켜는 시간',c:'st'},{k:'e'+i,v:x.e%48,n:'끄는 시간',c:'en'}].filter(h=>!(drag&&drag.k!==h.k&&b.some((y,j)=>j!==i&&(h.c==='st'?y.e:y.s)%48===h.v))).filter(h=>!few||h.c==='st'||gap(x.s,x.e)>1||(drag&&drag.k===h.k)));
  let o=mk(0);const px=pins(o);if(o.some(h=>Math.abs(px.get(h.k)-h.v*7.5)>17))o=mk(1); // 자리가 좁으면 30분 난방에는 켜는 핀만 단다
  return z?[...o,{k:'b',v:z.b,n:'자는 시간',t:'취침'},{k:'w',v:z.w,n:'일어나는 시간',t:'기상'}]:o;
}
const mv=(v,n)=>(v+n+48)%48;
// 손잡이 k 를 n칸(한 칸 30분) 옮긴다. 다른 시간과 겹치거나 앞뒤가 뒤집히는 쪽으로는 가지 않는다
function nudge(q,k,n){
  const z=q.sl,fine=l=>{const d=toSlots(l);return ranges(d).length===l.length&&!d.every(Boolean)&&l.every(p=>gap(p.s,p.e)>0)};
  if(k==='b'||k==='w'){const L=gap(z.b,z.w)+(k==='w'?n:-n);if(L<4||L>40)return false;const old=z[k],to=mv(old,n);
    if(q.cut){ // 손으로 고친 뒤에는 자고 일어나는 때에 붙은 난방의 끝만 함께 옮긴다
      const N=gap(z.b,z.w),ins=v=>gap(z.b,v)>0&&gap(z.b,v)<N,near=p=>p.s%48===old||p.e%48===old||gap(p.s,old)<gap(p.s,p.e),
        m=q.cut.map(p=>{if(!near(p)||p.a)return p;const o={...p};if(p.s%48===old||(k==='w'&&ins(p.s)))o.s=mv(p.s,n);if(p.e%48===old||(k==='b'&&ins(p.e)))o.e=mv(p.e,n)||48;return gap(o.s,o.e)>0&&Math.abs(gap(o.s,o.e)-gap(p.s,p.e))<2?o:p}),
        Z={...z,[k]:to},base=toSlots(m.filter(p=>!p.a)),c=m.filter(p=>!p.a||(gap(Z.b,p.s)>0&&gap(Z.b,p.s)<gap(Z.b,Z.w)&&!base[p.s%48]&&!base[(p.s+1)%48]&&!base[(p.s+47)%48]));
      if(!fine(c))return false;q.cut=c}
    else if(k==='b')for(const p of q.parts)if(p.e%48===old&&gap(p.s,to)>0&&gap(p.s,p.e)+n>0)p.e=to||48; // 잠들기 전 난방도 함께 따라온다
    z[k]=to;if(q.cut)q.sig=sigOf(q);return true}
  const l=list(q),p=l[+k.slice(1)],s=k[0]==='s';if(!p)return false;const L=gap(p.s,p.e)+(s?-n:n),o={...p};if(L<1||L>47)return false;
  if(s)p.s=mv(p.s,n);else p.e=mv(p.e,n)||48;
  const d=toSlots(l);if(d.every(Boolean)||l.reduce((a,x)=>a+gap(x.s,x.e),0)!==d.filter(Boolean).length){Object.assign(p,o);return false}delete p.a;return true; // 옆 난방에 닿는 것까지는 된다. 손을 떼면 하나로 합쳐진다
}
// 대답이 바뀌어도 시계에서 직접 고친 난방은 남긴다
const recut=(q,d)=>{const old=[...(q.cut||[]),...bands({...q,cut:null})];q.cut=ranges(d).map(([s,e])=>({s,e:e||48,...(old.some(p=>p.a&&p.s===s&&p.e%48===e%48)?{a:1}:{})}));q.sig=sigOf(q)};
const picked=(q,w)=>{if(q.parts.some(x=>x.id===w[0]))return true;const d=qSlots(q);return toSlots([{s:w[3],e:w[4]}]).every((x,i)=>!x||d[i])};
const useCut=z=>{if(z.cut){const c=zCut(z).map(p=>({...p}));S.q.cut=S.q.sl.lv===z.lv?c:refill(S.q.sl,c);S.q.sig=sigOf(S.q)}};
const sigOf=q=>JSON.stringify([q.sl,q.parts.map(p=>[p.s,p.e])]);
// 고치기 전 상태를 남겨 두고, 맞닿은 시간은 하나로 묶어 손잡이와 짝을 맞춘다
function tidy(q,k){const c=a=>a&&a.map(p=>({...p}));q.o=q.o||{parts:c(q.parts),sl:q.sl&&{...q.sl},cut:c(q.cut),d:qSlots(q).join()+JSON.stringify(q.sl)};if(k==='b'||k==='w')return;
  const b=bands(q).map(p=>({...p}));if(q.sl){q.cut=b;q.sig=sigOf(q)}else if(!qSlots(q).every(Boolean))q.parts=b}
// 회색 칸을 누르면 난방 30분을 넣고, 30분짜리 난방을 누르면 뺀다
function tapSlot(i){
  const q=S.q,d=qSlots(q);tidy(q);const l=list(q),j=l.findIndex(p=>p.s%48===i&&gap(p.s,p.e)===1);
  if(d[i]&&j<0)return;
  if(j>=0){if(l.length<2&&q.s==='ok')return snack('마지막 남은 난방은 뺄 수 없어요');l.splice(j,1)}
  else{const n=toSlots([...l,{s:i,e:i+1}]);if(n.every(Boolean))return;if(ranges(n).length>12)return snack('난방은 12번까지 나눌 수 있어요');l.push({s:i,e:i+1});const b=bands(q).map(p=>({...p}));if(q.sl)q.cut=b;else q.parts=b}
  buzz(25);render();
}
let dropped=0,down=null;
const ringR=(s,x,y)=>{const p=new DOMPoint(x,y).matrixTransform(s.getScreenCTM().inverse());return Math.hypot(p.x-170,p.y-152)},onRing=(s,x,y)=>{const R=ringR(s,x,y);return R>=99&&R<=127};
// 휴대폰은 손가락 근처의 다른 단추를 대신 눌러 주기도 해서, 테두리를 눌렀는지는 처음 닿은 자리로 가린다
document.addEventListener('pointerdown',e=>{if(e.isPrimary)down={clientX:e.clientX,clientY:e.clientY}},true);
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.dial24 svg.edit');if(!s||drag||!down||Date.now()-dropped<350)return;if(!onRing(s,down.clientX,down.clientY))return;const i=Math.floor(slotAt(s,down))%48;if(S.view==='sched')A.qnew({t:'free'});tapSlot(i)});
const buzz=n=>{try{navigator.vibrate?.(n)}catch(x){}};

const slotAt=(svg,e)=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return(Math.atan2(p.y-152,p.x-170)*180/Math.PI-90+720)%360/7.5};
function paint(){ // 잡고 있는 동안에는 손잡이를 새로 그리지 않고 옮기기만 한다
  const q=S.q,o=$('other'),t=document.createElement('div'),hs=handles(q),d=qSlots(q);t.innerHTML=okSum(q,d)+dial24(d,0,{h:hs,mini:q.s!=='ok',on:hs.find(h=>h.k===drag.k)});
  const same=(a,b)=>{for(const x of b.attributes)a.setAttribute(x.name,x.value);if(a.tagName==='text')a.textContent=b.textContent;else[...a.children].forEach((c,i)=>same(c,b.children[i]))};
  if(o.querySelector('.sum'))o.querySelector('.sum').innerHTML=t.querySelector('.sum').innerHTML;o.querySelector('.dyn').innerHTML=t.querySelector('.dyn').innerHTML;
  o.querySelectorAll('.hd').forEach(g=>{const n=t.querySelector(`[data-h="${g.dataset.h}"]`);g.style.display=n?'':'none';if(n)same(g,n)});
}
document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('.hd');if(!g||drag||!e.isPrimary||e.button||onRing(g.ownerSVGElement,e.clientX,e.clientY))return;
  // 손잡이가 붙어 있으면 손가락에 더 가까운 쪽을 잡는다
  const svg=g.ownerSVGElement,a=slotAt(svg,e),near=[...svg.querySelectorAll('.hd')].map(x=>{const b=x.querySelector('.ht').getBoundingClientRect();return[Math.hypot(b.x+b.width/2-e.clientX,b.y+b.height/2-e.clientY),x]}).sort((x,y)=>x[0]-y[0])[0][1];
  tidy(S.q,near.dataset.h);drag={k:near.dataset.h,id:e.pointerId,svg,a,acc:0};paint()});
document.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const a=slotAt(drag.svg,e);drag.acc+=(a-drag.a+72)%48-24;drag.a=a;let hit=false;
  while(Math.abs(drag.acc)>=.6){const n=Math.sign(drag.acc);if(!nudge(S.q,drag.k,n)){drag.acc=n*Math.min(Math.abs(drag.acc),24);break}drag.acc-=n;hit=true}
  if(hit){buzz(!/[bw]/.test(drag.k)&&ranges(qSlots(S.q)).length<list(S.q).length?30:10);paint()}});
$('other').addEventListener('touchstart',e=>{const g=e.target.closest('.hd'),f=e.touches[0];if(g&&e.cancelable&&!onRing(g.ownerSVGElement,f.clientX,f.clientY))e.preventDefault()},{passive:false}); // 손잡이를 잡은 동안 화면이 내려가지 않게
const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const k=drag.k;drag=null;tidy(S.q,k);dropped=Date.now();$('other')._h='';render()};
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
document.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('.hd'),n={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!g||!n||drag)return;e.preventDefault();tidy(S.q,g.dataset.h);nudge(S.q,g.dataset.h,n);tidy(S.q,g.dataset.h);render();$('other').querySelector(`[data-h="${g.dataset.h}"]`)?.focus({preventScroll:true})});
// 난방하는 시간을 글로. 지금 해당하는 칸은 색으로 표시
const timeList=s=>{const n=nowSlot();return`<h3>난방하는 시간 <small>매일, 모두 ${s.filter(Boolean).length/2}시간</small></h3><ul class="tl">${ranges(s).map(r=>{const c=(n-r[0]+48)%48<((r[1]-r[0]+48)%48||48);return`<li ${c?'class="on"':''}>${rTxt(r)}${c?'<b>지금</b>':''}</li>`}).join('')}</ul>`};
const repBar=r=>{let g='';for(let x=r.h*60;x<1440;x+=r.h*60+r.m)g+=`<i style="left:${x/14.4}%;width:${Math.min(r.m,1440-x)/14.4}%"></i>`;return`<div class="day"><div class="track">${g}</div>${hours(['시작','6시간','12시간','18시간','24시간'])}</div>`};
const pickBtn=(a,i,b,t,on)=>`<button class="mode" ${a} ${on===undefined?'':`aria-pressed="${on}"`}>${ic(i,28)}<span><b>${b}</b><small>${t}</small></span>${ic(on===undefined?'right':on?'check':'plus',20)}</button>`;
function schedPage(dis,why){
  const k=S.mode,s=S.slots,rs=ranges(s),n=nowSlot(),z=sleeping();let now='';
  if(S.st==='ok'&&k==='sched'){const x=s&&nextAt(s),t=!s?'예약 시간을 불러오는 중이에요.':x===null?(s[n]?'하루 종일 난방해요.':'난방하는 시간이 없어요.'):s[n]?`지금 난방 시간이에요. ${ko(x)}에 쉬어요.`:`지금은 쉬는 시간이에요. ${ko(x)}에 난방해요.`;
    now=`<div class="sum run"><b>${z?'잠자는 시간에 맞춰 난방해요':'시간 예약을 쓰고 있어요'}</b><p>${t}</p>${z?`<p>자는 시간 ${rTxt([z.b,z.w])}. ${z.cut?'시계에서 직접 맞춘 시간이에요.':NIGHT[z.lv][1]+'.'}</p>`:''}</div>${s?dial24(s,1)+(rs.length?timeList(s):''):''}${z?`<h3>어젯밤은 어땠어요?</h3><div class="seg2">${z.lv>0?'<button class="pri sec" data-a="night" data-n="-1">더웠어요</button>':''}${z.lv<3?'<button class="pri sec" data-a="night" data-n="1">추웠어요</button>':''}</div>`:''}`}
  if(S.st==='ok'&&k==='rep')now=`<div class="sum run"><b>반복 예약을 쓰고 있어요</b><p>${S.rep?repTxt(S.rep):''}</p><p>시각을 정하지 않고 하루 종일 반복해요.</p></div>`;
  const off=S.st==='load'?['예약을 확인하고 있어요','잠시만 기다려 주세요.']:S.st!=='ok'?['예약을 확인하지 못했어요','보일러와 연결되면 여기에 보여요.']:k==='off'?['지금은 예약이 꺼져 있어요','보일러도 꺼져 있어요.']:k==='other'||!M[k]?['지금은 예약이 꺼져 있어요','조절기에서 다른 기능을 쓰고 있어요.']:['지금은 예약이 꺼져 있어요',`${M[k].n} 기능을 쓰고 있어요.`];
  return`<div class="page"><h2>난방 예약</h2>${now?now+`<div class="stack"><button class="pri" data-a="qedit">시간 바꾸기</button><button class="pri sec" data-a="stop" ${dis}>예약 끄고 난방으로</button></div>${why}<h3>다른 방법으로 예약하기</h3>`:`<div class="sum"><b>${off[0]}</b><p>${off[1]}</p></div>${S.st==='ok'?`<p class="tipline">시계의 회색을 눌러 바로 만들거나,<br>아래에서 골라 주세요.</p>${dial24(Array(48).fill(0),0,{h:[],mini:1})}`:''}<h3>어떻게 예약할까요?</h3>`}
  <div class="choice">${pickBtn('data-a="qnew" data-t="sleep"','moon','잠잘 때 맞추기','더워서, 추워서 깨지 않게 정해요')}${!now&&rs.length?pickBtn('data-a="qlast"','clock','지난번 시간 그대로',rs.slice(0,2).map(rTxt).join('<br>')+(rs.length>2?` 외 ${rs.length-2}개`:'')):''}${pickBtn('data-a="qnew" data-t="when"','sun','정한 시간에만 난방','아침, 저녁처럼 필요한 때를 골라요')}${pickBtn('data-a="qnew" data-t="rep"','wait','하루 종일 조금씩 난방','쉬었다가 잠깐 난방하기를 반복해요')}${pickBtn('data-a="qnew" data-t="free"','clock','직접 만들기','시계를 눌러 원하는 시간을 넣어요')}</div></div>`;
}
const okSum=(q,d)=>`<div class="sum">${q.sl?`<b>자는 시간 ${rTxt([q.sl.b,q.sl.w])}</b>${q.cut?`<p>${bands(q).length>4?`난방을 하루 ${bands(q).length}번으로 나눠서 해요.`:`난방: ${bands(q).map(p=>[p.s%48,p.e]).sort((a,b)=>a[0]-b[0]).map(rTxt).join(', ')}`}</p>`:`${q.sl.lv==null?'':`<p>${NIGHT[q.sl.lv][1]}.</p>`}<p>깨어 있을 때: ${q.parts.length?ranges(toSlots(q.parts)).map(rTxt).join(', '):'난방 안 함'}</p>`}`:ranges(d).map(x=>`<b>${rTxt(x)}</b>`).join('')}<p>하루에 모두 ${d.filter(Boolean).length/2}시간 난방해요.</p></div>`;
// 시계: 대답하는 대로 채워지고, 언제든 직접 고칠 수 있다
const ring=(q,d)=>`<p class="tipline">${/ok|free/.test(q.s)?`회색을 누르면 난방 30분, 다시 누르면 없어져요.<br>핀${q.sl?'과 보라색 이름표':''}을 잡고 돌리면 시간이 바뀌어요.`:'답하면 시계에 채워져요. 직접 고쳐도 돼요.'}</p>${dial24(d,0,{h:handles(q),mini:q.s!=='ok'})}${q.o&&q.o.d!==d.join()+JSON.stringify(q.sl)?'<button class="dg" data-a="qreset">처음 시간으로 되돌리기</button>':''}`.replace('이름표을','이름표를');
function askPage(dis,why){
  const q=S.q,r=S.rd,fl=q.s==='free'?[]:q.sl?['sleep','feel','when','ok']:q.kind==='rep'?['rep','repset','ok']:['when','hours','ok'],n=fl.indexOf(q.s)+1,time=q.kind==='time',d=time?qSlots(q):null,any=time&&d.some(Boolean),top=`<div class="page${time&&q.s!=='ok'?' wiz':''}"><div class="qtop"><button class="back" data-a="qback">${ic('left')}이전</button><div class="prog" aria-hidden="true">${fl.map((_,i)=>i+1).map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div></div>${time?ring(q,d):q.s==='repset'?repBar(r):''}`,book=any&&q.s!=='ok'?`<button class="pri${q.s==='free'?'':' sec'}" data-a="sgo" ${dis}>이대로 예약하기</button>`:'',h2=(t,l)=>`<h2 class="qh2">${t}</h2><p class="lead">${l}</p>`;
  const opt=(a,b,v)=>{let x='';for(let i=a;i<=b;i++)x+=`<option value="${i}" ${i===v?'selected':''}>${ko(i)}</option>`;return x};
  if(q.s==='free')return top+h2('직접 만들기',any?'다 만들었으면 아래 단추를 눌러 주세요.':'위 시계에서 난방할 시간을 눌러 주세요.')+`<div class="stack">${book||'<button class="pri" disabled>이대로 예약하기</button>'}</div>${any?why+okSum(q,d):''}</div>`;
  if(q.s==='sleep')return top+h2('몇 시에 자고 일어나세요?','보통 때를 기준으로 골라 주세요.')+`<div class="times pick" style="margin-top:22px"><label>자는 시간<select data-q="z" data-k="b">${opt(0,47,q.sl.b)}</select></label><label>일어나는 시간<select data-q="z" data-k="w">${opt(0,47,q.sl.w)}</select></label></div>${S.err?`<p class="err" role="alert">${S.err}</p>`:''}<div class="stack"><button class="pri" data-a="qto" data-t="feel">다음</button>${book}</div>${book&&why}</div>`;
  if(q.s==='feel')return top+h2('자다가 왜 깨세요?','고르면 밤사이 난방이 시계에 채워져요.')+`<div class="choice">${NIGHT.slice(0,3).map((x,i)=>pickBtn(`data-a="qfeel" data-n="${i}"`,['drop','part','temp'][i],x[0],x[1])).join('')}</div>${book&&`<div class="stack">${book}</div>${why}`}</div>`;
  if(q.s==='when')return top+(q.sl?h2('깨어 있을 때도 난방할까요?','고르지 않은 시간에는 난방을 쉬어요.'):h2('언제 따뜻하면 좋을까요?','여러 개를 골라도 돼요. 시간은 다음에 바꿀 수 있어요.'))+`<div class="choice">${WHEN.filter(x=>!q.sl||x[0]!=='zz').map(([id,b,i,a,e])=>{const p=q.parts.find(x=>x.id===id);return pickBtn(`data-a="qpick" data-t="${id}"`,i,b,rTxt(p?[p.s,p.e]:[a,e]),picked(q,WHEN.find(x=>x[0]===id)))}).join('')}</div><div class="stack"><button class="pri" data-a="qto" data-t="${q.sl?'ok':'hours'}" ${q.parts.length||q.sl?'':'disabled'}>${q.sl&&!q.parts.length&&!q.cut?'밤에만 난방하기':'다음'}</button>${book}</div>${book&&why}</div>`;
  if(q.s==='hours')return top+h2('몇 시에 켜고 끌까요?','이대로 좋으면 다음을 누르세요.')+q.parts.map((p,i)=>{const w=WHEN.find(x=>x[0]===p.id),nm=w?w[1]:q.parts.length>1?i+1+'번째 시간':'난방할 시간';return`<div class="qh"><h3>${nm}</h3>${q.parts.length>1?`<button data-a="qdel" data-n="${i}" aria-label="${nm} 빼기">빼기</button>`:''}</div><div class="times pick"><label>켜는 시간<select data-q="${i}" data-k="s">${opt(0,47,p.s)}</select></label><label>끄는 시간<select data-q="${i}" data-k="e">${opt(1,48,p.e)}</select></label></div>`}).join('')+`${S.err?`<p class="err" role="alert">${S.err}</p>`:''}<div class="stack"><button class="pri" data-a="qto" data-t="ok" ${any?'':'disabled'}>다음</button><button class="pri sec" data-a="qadd">${ic('plus',22)}시간 하나 더 넣기</button>${book}</div>${book&&why}</div>`;
  if(q.s==='rep')return top+h2('얼마나 따뜻하게 할까요?','하루 종일 쉬었다가 잠깐 난방하기를 반복해요.')+`<div class="choice">${WARM.map(([b,h,m])=>pickBtn(`data-a="qwarm" data-h="${h}" data-m="${m}"`,'temp',b,repTxt({h,m}))).join('')}${pickBtn('data-a="qto" data-t="repset"','gear','직접 정하기','쉬는 시간과 난방 시간을 골라요')}</div></div>`;
  if(q.s==='repset')return top+h2('얼마나 쉬고, 얼마나 난방할까요?','버튼을 눌러 맞춰 주세요.')+`<h3>쉬는 시간</h3>${step('h',r.h,'시간',1,24,1,'쉬는 시간')}<h3>난방 시간</h3>${step('m',r.m,'분',10,90,5,'난방 시간')}<div class="stack"><button class="pri" data-a="qto" data-t="ok">다음</button></div></div>`;
  const go=time?'sgo':'rgo';
  return top+h2('이렇게 예약할까요?',time?'매일 같은 시간에 난방해요. 요일은 나눌 수 없어요.':'시작하면 보통 쉬는 시간이 먼저예요.')+(time?okSum(q,d):`<div class="sum"><b>${repTxt(r)}</b><p>끌 때까지 계속 반복해요.</p></div>`)+`${time?'':repBar(r)}
  <div class="stack"><button class="pri" data-a="${go}" ${dis}>네, 예약할게요</button><button class="pri sec" data-a="qto" data-t="${q.sl?'sleep':time?'hours':'repset'}">시간 고치기</button></div>${why}</div>`;
}
const step=(k,v,u,lo,hi,d,n)=>`<div class="step"><button data-a="rs" data-t="${k}" data-n="${-d}" ${v<=lo?'disabled':''} aria-label="${n} 줄이기">${ic('minus')}</button><strong aria-live="polite">${v}${u}</strong><button data-a="rs" data-t="${k}" data-n="${d}" ${v>=hi?'disabled':''} aria-label="${n} 늘리기">${ic('plus')}</button></div>`;
const hours=a=>`<div class="hours">${a.map((x,i)=>`<span style="left:${i*25}%">${x}</span>`).join('')}</div>`;
function other(){
  const o=$('other'),v=S.view,dis=can()&&!jobs?'':'disabled',why=can()?'':`<p class="err">${S.st==='ok'?'홈에서 조절기와 값이 같은지 먼저 확인해 주세요.':'지금은 보일러와 연결되어 있지 않아요.'}</p>`;let h='';
  if(v==='login'){
    h=`<form class="page" id="lf"><h2>내 보일러에 연결하기</h2><p class="lead">‘귀뚜라미보일러 IoT 매니저’ 앱에서 쓰는 아이디와 비밀번호를 입력하세요.</p>
    <div class="form"><label>아이디<input id="lid" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" value="${esc(store.id||'')}"></label><label>비밀번호<input id="lpw" name="password" type="password" autocomplete="current-password"></label></div>
    <label class="keep"><input type="checkbox" id="lk" checked><span>로그인 유지<small>다음부터 바로 열려요. 가족이 함께 쓰는 휴대폰이면 꺼 주세요.</small></span></label>
    ${S.err?`<p class="err" role="alert">${esc(S.err)}</p>`:''}<div class="stack"><button class="pri" ${S.busy?'disabled':''}>${S.busy?'연결하는 중':'연결하기'}</button></div>
    <p class="fine">개인이 만든 비공식 앱이며 귀뚜라미와 관계가 없습니다. 입력한 정보는 귀뚜라미 서버(igis.krb.co.kr)로만 보내고, 이 휴대폰 밖 다른 곳에는 저장하지 않습니다.</p></form>`}
  if(v==='sched')h=schedPage(dis,why);
  if(v==='q')h=askPage(dis,why);
  if(v==='sig'){const s=store.sig||[],a=s.filter(x=>x.on).length,b=s.length-a;
    h=`<div class="page"><button class="back" data-a="go" data-v="set">${ic('left')}설정</button><h2>작동 신호 찾기</h2><p class="lead">벽에 있는 조절기의 불을 보고, 보이는 대로 눌러 주세요. 값을 읽기만 하고 보일러는 건드리지 않아요.</p>
    <div class="stack"><button class="pri" data-a="sig" data-n="1" ${S.busy?'disabled':''}>불이 켜져 있어요</button><button class="pri sec" data-a="sig" data-n="0" ${S.busy?'disabled':''}>불이 꺼져 있어요</button></div>
    <p class="sent" role="status" style="margin-top:12px">${S.busy?ic('wait',16)+'값을 읽는 중':s.length?ic('check',16)+`켜짐 ${a}번, 꺼짐 ${b}번 기록했어요`:''}</p>${S.err?`<p class="err" role="alert">${S.err}</p>`:''}
    <h3>이렇게 해주세요</h3><p class="t15">조절기 불이 바뀌면 바로 한 번, 5분쯤 뒤 불이 그대로일 때 한 번 더 누르세요. 켜짐과 꺼짐을 각각 2번 이상 기록하면 돼요.</p>
    <div class="stack"><button class="pri ${a>1&&b>1?'':'sec'}" data-a="sigcopy" ${s.length?'':'disabled'}>기록 복사하기</button>${s.length?'<button class="pri sec" data-a="sigclear">기록 지우기</button>':''}</div><p class="fine">아이디, 이름, 제품 번호는 기록하지 않아요.</p></div>`}
  if(v==='wx')h=wxPage();
  if(v==='region')h=regionPage();
  if(v==='tip')h=tipPage();
  if(v==='set'){
    h=`<div class="page"><h2>설정</h2><h3>화면</h3><div class="list"><div class="row"><span>큰 글씨로 보기</span><button class="sw" role="switch" aria-checked="${!!store.big}" aria-label="큰 글씨로 보기" data-a="big"></button></div><button class="row" data-a="region"><span>날씨 지역<small>${place()?store.wx.replace('|',' ').replace(/^(\S+) \1$/,'$1'):'아직 정하지 않았어요'}</small></span>${ic('right',20)}</button><button class="row" data-a="tip"><span>날씨에 맞춘 온도 추천<small>${store.tip&&store.tip.on?`켜짐, 평소 온도 ${store.tip.base}°`:'꺼짐'}</small></span>${ic('right',20)}</button></div>
    ${S.devs.length>1?`<h3>보일러 고르기</h3><div class="list">${S.devs.map((d,i)=>`<button class="row" data-a="dev" data-n="${i}"><span>${esc(d.deviceAlias||'보일러 '+(i+1))}</span>${d.nodeId===store.node?ic('check',22):''}</button>`).join('')}</div>`:''}
    <h3>문제가 있을 때</h3><div class="list"><button class="row" data-a="copy"><span>연결 정보 복사하기<small>아이디, 비밀번호, 제품 번호는 빠져요</small></span>${ic('right',20)}</button><button class="row" data-a="go" data-v="sig"><span>작동 신호 찾기<small>조절기 불과 앱의 불꽃을 맞추기 위한 기록</small></span>${ic('right',20)}</button>${store.ok?`<button class="row" data-a="lock"><span>조작 잠그고 다시 확인하기<small>상태 보기만 할 수 있게 돼요</small></span>${ic('right',20)}</button>`:''}</div>
    <h3>계정</h3><div class="list"><div class="row"><span>${esc(store.id||'')}<small>귀뚜라미보일러 IoT 매니저 계정</small></span></div><button class="row" data-a="logout"><span class="bad">로그아웃<small>이 휴대폰에 저장한 로그인 정보를 지워요</small></span></button></div>
    <p class="fine">개인이 만든 비공식 앱입니다. 조작이 안 되면 벽에 있는 조절기나 귀뚜라미보일러 IoT 매니저 앱을 쓰세요.</p></div>`}
  if(drag||o._h===h)return;
  const ae=document.activeElement,q=ae&&o.contains(ae)&&ae.dataset.a?Object.entries(ae.dataset).map(([k,x])=>`[data-${k}="${x}"]`).join(''):'',keep=v==='login'&&$('lid')?[$('lid').value,$('lpw').value,$('lk').checked]:null;
  o.innerHTML=h;o._h=h;if(keep){[$('lid').value,$('lpw').value]=keep;$('lk').checked=keep[2]}if(q)o.querySelector(q)?.focus({preventScroll:true});
}
function render(){
  const h=S.view==='home',t={q:'sched',set:'set',sig:'set',sched:'sched',region:S.rg?({set:'set',sched:'sched',q:'sched'})[S.rg.back]||'home':'home',tip:S.td&&S.td.back==='set'?'set':'home'}[S.view]||'home';
  $('home').hidden=!h;$('other').hidden=h;$('tabs').hidden=S.view==='login';$('app').style.setProperty('--k',store.big?1.2:1);$('app').classList.toggle('xl',!!store.big);
  if(h)home();else other();
  $('tabs').innerHTML=[['home','홈','home'],['sched','예약','clock'],['set','설정','gear']].map(([v,n,i])=>`<button data-a="go" data-v="${v}" ${t===v?'aria-current="page"':''}>${ic(i)}${n}</button>`).join('');
}
function go(v){$('snack').innerHTML='';S.view=v;S.err='';render();$(v==='home'?'home':'other').scrollTop=0}

const A={
 go:d=>go(d.v),undo(){const u=undo;$('snack').innerHTML='';u&&u()},
 again(){S.st='load';render();refresh(true)},
 on(){if(!can())return;S.mode='heat';send([ON],async()=>{const r=await info('0102');const ok=r.deviceMode!=='0101';if(ok&&jobs===1)take(r);return ok})},
 back(){change('heat','난방을 켰어요')},stop(){change('heat','예약을 끄고 난방으로 바꿨어요');go('home')},
 same(){store.ok=store.node;save();render();snack('이제 조작할 수 있어요')},
 diff(){snack('조작은 잠가 두었어요. 설정에서 ‘연결 정보 복사하기’를 눌러 알려주세요')},
 lock(){delete store.ok;save();go('home')},
 qnew(d){S.q={s:d.t,kind:d.t==='rep'?'rep':'time',parts:[],h:[]};if(d.t==='sleep')S.q.sl={b:46,w:14,lv:null};go('q')},
 qfeel(d){const q=S.q,z=q.sl,had=z.lv!=null,lv=+d.n;delete q.o;if(q.cut){if(had){z.lv=lv;q.cut=refill(z,q.cut);q.sig=sigOf(q)}else{const o=toSlots(q.cut);z.lv=lv;recut(q,sleepSlots(z,q.parts).map((x,i)=>x||o[i]?1:0))}}else z.lv=lv;A.qto({t:'when'})},
 night(d){const z=sleeping();if(!z)return;S.q={s:'ok',kind:'time',parts:z.day.map(x=>({...x})),h:[],sl:{b:z.b,w:z.w,lv:Math.max(0,Math.min(3,z.lv+ +d.n))}};useCut(z);go('q')},
 qlast(){S.q={s:'ok',kind:'time',parts:ranges(S.slots).map(([s,e])=>({s,e})),h:[]};go('q')},
 qedit(){const t=S.mode==='sched',z=sleeping();if(z){S.q={s:'sleep',kind:'time',parts:z.day.map(x=>({...x})),h:[],sl:{b:z.b,w:z.w,lv:z.lv}};useCut(z);return go('q')}if(!t&&S.rep)S.rd={...S.rep};S.q={s:t?'hours':'repset',kind:t?'time':'rep',parts:t?ranges(S.slots).map(([s,e])=>({s,e})):[],h:[]};if(t&&!S.q.parts.length)S.q.parts=[{s:12,e:18}];go('q')},
 qpick(d){const q=S.q,i=q.parts.findIndex(x=>x.id===d.t),w=WHEN.find(x=>x[0]===d.t),now=qSlots(q),was=picked(q,w),R=i<0?[w[3],w[4]]:[q.parts[i].s,q.parts[i].e],on=toSlots([{s:R[0],e:R[1]}]);delete q.o;
  if(i>=0)q.parts.splice(i,1);else if(!was)q.parts.push({id:d.t,s:w[3],e:w[4]});else if(!q.sl)q.parts=ranges(now.map((x,k)=>on[k]?0:x)).map(([s,e])=>({s,e}));
  if(q.cut){const keep=sleepSlots(q.sl,q.parts);recut(q,now.map((x,k)=>was?(on[k]&&!keep[k]?0:x):x||on[k]?1:0))}
  q.parts.sort((a,b)=>WHEN.findIndex(x=>x[0]===a.id)-WHEN.findIndex(x=>x[0]===b.id));render()},
 qwarm(d){S.rd={h:+d.h,m:+d.m};A.qto({t:'ok'})},
 qto(d){const q=S.q;if(d.t==='feel'&&q.sl.b===q.sl.w){S.err='자는 시간과 일어나는 시간이 같아요. 하나를 바꿔 주세요.';return render()}if(d.t==='ok'&&q.kind==='time'&&q.parts.some(p=>p.s===p.e)){S.err='켜는 시간과 끄는 시간이 같아요. 하나를 바꿔 주세요.';return render()}q.h.push(q.s);q.s=d.t;delete q.o;if(q.cut&&q.sig!==sigOf(q))delete q.cut;go('q')},
 qreset(){const q=S.q;q.parts=q.o.parts;if(q.o.sl)q.sl=q.o.sl;if(q.o.cut){q.cut=q.o.cut;q.sig=sigOf(q)}else delete q.cut;delete q.o;render()},
 qback(){const q=S.q;if(!q.h.length)return go('sched');q.s=q.h.pop();go('q')},
 qadd(){S.q.parts.push({s:36,e:46});S.err='';render()},qdel(d){S.q.parts.splice(+d.n,1);S.err='';render()},
 rs(d){const r=S.rd;r[d.t]+=+d.n;r.h=Math.max(1,Math.min(24,r.h));r.m=Math.max(10,Math.min(90,r.m));render()},
 rgo(){if(!can()||jobs)return;const o=S.mode;S.rep={...S.rd};go('home');change('rep','반복 예약을 시작했어요',o==='rep')},
 sgo(){const q=S.q,d=qSlots(q);if(!can()||jobs||!d.some(Boolean))return;const o=S.mode;S.slots=d;if(q.sl&&q.sl.lv!=null)store.sleep={...q.sl,day:q.parts,...(q.cut?{cut:q.cut,v:2}:{})};else delete store.sleep;save();go('home');change('sched','시간 예약을 시작했어요',o==='sched')},
 sig(d){sample(d.n==='1')},sigclear(){delete store.sig;save();render()},
 async sigcopy(){try{await navigator.clipboard.writeText(sigText());snack('복사했어요. 대화에 붙여넣어 주세요')}catch(e){snack('복사하지 못했어요')}},
 region(){const[p,n]=place()?store.wx.split('|'):['강원',places('강원')[0].n];S.rg={p,n,back:S.view};go('region')},
 rsave(){const r=S.rg;store.wx=r.p+'|'+r.n;save();wxBad=false;weather(true);go(r.back==='sched'||r.back==='q'?r.back:'home')},
 tip(){const n=S.set.heat;S.td={...TIP,base:n>=10&&n<=30?n:20,...store.tip,back:S.view==='set'?'set':'home'};S.td.max=Math.max(S.td.max,S.td.base);go('tip')},
 tipsave(){const{back,...t}=S.td;store.tip={...t,on:1};delete store.tipNo;save();go('home');snack('추운 날 홈에서 알려드릴게요')},
 tipoff(){store.tip={...store.tip,on:0};save();if(S.view==='tip')go(S.td.back);else render();snack('추천을 껐어요. 설정에서 다시 켤 수 있어요')},
 tipno(){store.tipNo=seoul().slice(0,10);save();render()},
 tipgo(d){if(!can()||S.mode!=='heat'||jobs)return;const old=S.set.heat,t=+d.n;S.set.heat=t;store.tipTo=t>store.tip.base?t:0;save();send(...plan('heat'));
   snack(`${t}°로 ${t>old?'올렸':'내렸'}어요`,()=>{S.set.heat=old;store.tipTo=t<old?old:0;store.tipNo=seoul().slice(0,10);save();S.mode='heat';send(...plan('heat'))})},
 wxagain(){wxBad=false;render();weather(true)},
 big(){store.big=!store.big;save();render()},
 dev(d){const x=S.devs[+d.n];if(x.nodeId===store.node)return;delete store.tipTo;store.node=x.nodeId;store.parent=x.parentId;store.name=x.deviceAlias;save();Object.assign(S,{st:'load',mode:null,room:null,slots:null,rep:null,bath:null,sent:'',set:{heat:null,floor:null,water:null},raw:{}});go('home');refresh(true)},
 async copy(){const hide=(k,v)=>/node|parent|alias|member|user|name|key|addr|tel|phone|mail|serial|ip|mac|slave/i.test(k)&&typeof v!=='object'?'(가림)':v;
   const t=JSON.stringify({st:S.st,mode:S.mode,sent:S.sent,at:S.at&&new Date(S.at).toISOString(),raw:S.raw},hide,1);try{await navigator.clipboard.writeText(t);snack('복사했어요. 대화에 붙여넣어 주세요')}catch(e){snack('복사하지 못했어요')}},
 logout(){store=mine();save();key='';S.hash='';Object.assign(S,{st:'load',mode:null,room:null,devs:[],slots:null,rep:null,sent:'',raw:{},set:{heat:null,floor:null,water:null}});go('login')}
};
// 버튼을 누르면 짧게 진동. 진동을 막아 둔 휴대폰에서는 조용히 넘어간다
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)buzz(b.id==='plus'||b.id==='minus'?25:15)},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset)});
document.addEventListener('submit',async e=>{e.preventDefault();if(S.busy)return;const id=$('lid').value.trim(),pw=$('lpw').value,keep=$('lk').checked;
  if(!id||!pw){S.err='아이디와 비밀번호를 모두 입력해 주세요.';return render()}
  S.busy=true;S.err='';render();
  try{const h=await sha(pw);await login(id,h);if(store.id!==id)store=mine();store.id=id;S.hash=h;if(keep)store.hash=h;else delete store.hash;save();S.busy=false;S.st='load';S.devs=[];go('home');refresh(true);weather()}
  catch(x){S.busy=false;S.err=x.kind==='auth'?'아이디나 비밀번호가 맞지 않아요. 귀뚜라미보일러 IoT 매니저에서 쓰는 것과 같은지 확인해 주세요.':x.kind==='net'?'휴대폰이 인터넷에 연결되지 않았어요.':'귀뚜라미 서버가 응답하지 않아요. 잠시 뒤 다시 해주세요.';render()}});
document.addEventListener('change',e=>{const qi=e.target.dataset.q;if(qi){const q=S.q,k=e.target.dataset.k,v=+e.target.value;delete q.o;if(qi==='z'&&q.cut){const n=(v-q.sl[k]+72)%48-24;for(let i=0;i<Math.abs(n);i++)if(!nudge(q,k,Math.sign(n)))break;if(q.sl[k]!==v){delete q.cut;q.sl[k]=v}}else(qi==='z'?q.sl:q.parts[+qi])[k]=v;S.err='';return render()}
 const r=S.rg,k=e.target.dataset.tip,t=S.td;if(k){t[k]=+e.target.value;if(k==='base')t.max=Math.max(t.max,t.base);if(k==='max')t.base=Math.min(t.max,t.base);if(k==='c1')t.c2=Math.min(t.c2,t.c1-1);if(k==='c2')t.c1=Math.max(t.c1,t.c2+1);if(k==='d1')t.d2=Math.max(t.d2,t.d1);if(k==='d2')t.d1=Math.min(t.d1,t.d2);return render()}
 if(e.target.id==='rp'){r.p=e.target.value;r.n=places(r.p)[0].n;render()}else if(e.target.id==='rn'){r.n=e.target.value;render()}});
$('minus').innerHTML=ic('minus',32);$('plus').innerHTML=ic('plus',32);
$('minus').onclick=()=>setTemp(S.set[S.mode]-1);$('plus').onclick=()=>setTemp(S.set[S.mode]+1);
$('next').onclick=()=>go('sched');$('pow').onclick=()=>change('off','보일러를 껐어요');
$('modes').innerHTML=['heat','floor','water','bath','away'].map(k=>`<button class="mode ${k==='away'?'wide':''}" data-m="${k}">${ic(M[k].i,28)}<span><b>${M[k].n}</b><small>${M[k].d}</small></span></button>`).join('');
$('modes').onclick=e=>{const b=e.target.closest('.mode');if(!b||b.disabled||b.dataset.m===S.mode)return;const k=b.dataset.m;change(k,`${M[k].n}${k==='floor'||k==='water'?'로':'으로'} 바꿨어요`);$('home').scrollTo({top:0,behavior:'smooth'})};
// 다른 기기와 번갈아 쓰는 중이면 서로 덜 밀어내도록 1분에 한 번만 확인
setInterval(()=>{if(!document.hidden)weather();if(document.hidden||dialT||(Date.now()-kicked<300000&&Date.now()-polled<58000))return;polled=Date.now();refresh()},20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refresh();weather()}});addEventListener('online',()=>{refresh();wxTry=0;weather()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
render();refresh(true);weather();
