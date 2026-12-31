'use strict';

// 不依賴圖示字型，離線亦可顯示。
const paths = {
  case:'M9 6V4q0-1 1-1h4q1 0 1 1v2 M4 6h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Z M7 6v14M17 6v14',
  down:'m6 9 6 6 6-6', left:'m15 6-6 6 6 6', right:'m9 6 6 6-6 6',
  close:'M6 6l12 12M18 6 6 18', refresh:'M20 10a8.4 8.4 0 0 0-14-4L3 9m0-6v6h6m-5 5a8.4 8.4 0 0 0 14 4l3-3m0 6v-6h-6',
  settings:'M9 4l1-2h4l1 2 2 1 2-.2 2.2 3.4-1.3 2V14l1.3 2-2.2 3.4-2.1-.5-2 1.1-1 2h-4l-1-2-2-1.1-2.1.5L2.6 16 4 14v-4L2.7 8 5 4.6l2 .4Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  moon:'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2Zm2-3v6m10-6v6M3 11h18',
  wallet:'M19 8V4L5 6q-2 0-2 3v9q0 2 2 2h16V8H5m16 4h-5a2 2 0 0 0 0 4h5',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
  alert:'M10.5 4q1.5-2.5 3 0L22 19q.5 2-2 2H4q-2.5 0-2-2ZM12 9v5m0 3v.1',
  route:'M7 5h10a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h10 M7 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M22 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  map:'m2 5 6-3 8 3 6-3v17l-6 3-8-3-6 3Zm6-3v17m8-14v17',
  ticket:'M2 5h20v5a2.3 2.3 0 0 0 0 4v5H2v-5a2.3 2.3 0 0 0 0-4Zm13 0v2m0 4v2m0 4v2',
  place:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  flight:'m2 15 2-1 4 1 4-5-8-4 2-2 10 2 3-3c3-2 4 0 2 3l-3 3 2 10-2 2-4-8-5 4 1 4-1 1-3-5Z',
  hotel:'M3 21V4h12v17M1 21h22M15 9h6v12M7 8h.3m3.7 0h.3M7 12h.3m3.7 0h.3M8 21v-5h2v5m8-8h.2M18 17h.2',
  train:'M8 3h8q3 0 3 3v10q0 3-3 3H8q-3 0-3-3V6q0-3 3-3Z M5 7h14M5 12h14M9 19l-3 3m9-3 3 3M9 15.5h.1m5.8 0h.1M12 7v5',
  meal:'M4 3v6q0 3 3 3t3-3V3M7 3v18M19 3v18m0-18c-5 3-5 8-5 11h5',
  temple:'M2 4q10 3 20 0M4 10h16M8 6l-2 15m10-15 2 15M12 6v4m-8 11h5m6 0h5',
  shop:'M4 8h16l1 13H3ZM8 10V6a4 4 0 0 1 8 0v4',
  walk:'M15 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0 M5 12l2-4 5-1 3 4 4 1M12 8l-2 6 5 3 1 5M10 14l-2 5-4 2',
  coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M8 7l4 5 4-5m-4 5v6m-3-6h6m-6 3h6',
  nav:'m3 11 18-8-8 18-2-8Z',
  bookmark:'M6 3h12v18l-6-4-6 4ZM9 9l2 2 4-4',
  speech:'M7 17H5q-3 0-3-3V6q0-3 3-3h14q3 0 3 3v8q0 3-3 3h-5l-6 5ZM7 10h.1m4.9 0h.1m4.9 0h.1'
};
function icon(key) {
  return '<svg class="symbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[key] + '"/></svg>';
}
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const str = value => String(value ?? '').trim();
const pad = n => String(n).padStart(2,'0');
const number = n => Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const yen = n => '¥' + number(n);
const weekdays = '日一二三四五六';

function parseClock(raw) {
  const s = str(raw).normalize('NFKC').toUpperCase().replace(/\s/g,'');
  const m = s.match(/^(上午|下午|AM|PM)?(\d{1,2}):?(\d{2})(?::[0-5]\d)?(AM|PM)?$/);
  if (!m || +m[2]>23 || +m[3]>59 || (m[1] && m[4])) return null;
  const period=m[1]||m[4];
  if (period && (+m[2]<1||+m[2]>12)) return null;
  const hour=period ? (+m[2]%12)+(/下午|PM/.test(period)?12:0) : +m[2];
  return hour*60 + +m[3];
}
function clockText(minutes) {
  return pad(Math.floor(minutes/60)%24)+':'+pad(minutes%60);
}
function parseTime(raw) {
  const parts = str(raw).normalize('NFKC').split(/\s*(?:~|〜|–|—|-|至)\s*/);
  const start = parseClock(parts[0]);
  const end = parts.length===2 ? parseClock(parts[1]) : start;
  if (start===null || end===null || parts.length>2) return {label:str(raw)||'未定'};
  const finish = end<start ? end+1440 : end;
  const from = clockText(start);
  const to = parts.length===2 ? (finish>=1440?'翌日 ':'')+clockText(end) : '';
  return {start,finish,from,to,label:from+(to?' – '+to:'')};
}
function gapMinutes(a,b) {
  if (!Number.isFinite(a.finish) || !Number.isFinite(b.start)) return null;
  // 深夜到凌晨跨日。其他逆序視作重疊，避免掩蓋排程問題。
  const midnight = a.start>=18*60 && b.start<6*60;
  return b.start+(midnight?1440:0)-a.finish;
}
function amount(raw) {
  const s = str(raw).normalize('NFKC').replace(/\s/g,'');
  if (!s || /^(免費|無料|無|[-—])$/.test(s)) return 0;
  const m = s.match(/^(?:¥|JPY|日圓|日幣|日元)?(-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?)(?:円|日圓|日幣|日元|JPY)?$/i);
  const n = m ? Number(m[1].replaceAll(',','')) : NaN;
  return Number.isSafeInteger(Math.round(n*100)) ? n : null;
}
function coordinates(value) {
  const m = str(value).normalize('NFKC').match(/^([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)$/);
  return m && Math.abs(m[1])<=90 && Math.abs(m[2])<=180 ? [+m[1],+m[2]] : null;
}
function mapsURL(item) {
  if (item.point) return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(item.point.join(','));
  try {
    const u = new URL(item.maps);
    const ok = /^(?:(?:www\.)?google\.(?:com|com\.tw|co\.jp)|maps\.google\.(?:com|com\.tw|co\.jp)|maps\.app\.goo\.gl|goo\.gl)$/i;
    if (u.protocol==='https:' && ok.test(u.hostname) && !u.username && !u.password &&
        (u.hostname.startsWith('maps.') || /^\/maps(?:[/?]|$)/.test(u.pathname))) return u.href;
  } catch { /* 無有效連結時改用名稱搜尋。 */ }
  return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(item.name);
}
function category(name,transport) {
  const rules = [
    ['flight',/機場|空港|航班|機票|飛機|虎航|\bIT\s?\d{2,4}/i],
    ['hotel',/飯店|旅館|住宿|民宿|ホテル|hotel|check[\s-]*in/i],
    ['meal',/餐|食堂|鳥貴族|拉麵|壽司|燒肉|咖啡|居酒屋|勝牛|甜點|牛舌|午茶|café/i],
    ['shop',/購物|永旺|百貨|商店|藥妝|買物|PARCO|OUTLET|AEON/i],
    ['temple',/神社|大社|寺|鳥居|天守閣/],
    ['train',/列車|特急|車站|電車|新幹線|地鐵|捷運|巴士|HARUKA|JR|南海/i]
  ];
  for (const text of [name,transport]) {
    const match = rules.find(([,re])=>re.test(text));
    if (match) return match[0];
  }
  return 'place';
}
function dateParts(text) {
  const m = str(text).normalize('NFKC').match(/^(?:(\d{4})[年./-])?(\d{1,2})[月./-](\d{1,2})(?!\d)/);
  return m ? {y:+m[1]||0,m:+m[2],d:+m[3]} : null;
}
function dayDate(day, year, lastMonth) {
  const label = dateParts(day.title);
  const cell = dateParts(day.date) || dateParts(day.items[0]?.date);
  const p = label || cell;
  if (!p) return null;
  const y = p.y || cell?.y || year + (lastMonth===12 && p.m===1 ? 1:0);
  const dt = new Date(y,p.m-1,p.d);
  return dt.getMonth()===p.m-1 && dt.getDate()===p.d ? dt : null;
}
function prepare(data) {
  if (!data || !Array.isArray(data.days) || !data.days.length) throw Error('找不到行程分頁，請確認日期分頁及標題列。');
  const warnings = Array.isArray(data.warnings) ? data.warnings.map(str) : [];
  let year = +(str(data.name).match(/(?:19|20)\d\d/)?.[0] || new Date().getFullYear());
  let lastMonth = 0;
  const days = data.days.map((day,d)=>{
    if (!Array.isArray(day?.items)) throw Error('第 '+(d+1)+' 個分頁缺少 items 陣列。');
    const date = dayDate(day,year,lastMonth);
    if (date) {year=date.getFullYear();lastMonth=date.getMonth()+1;}
    const title = str(day.title) || 'Day '+pad(d+1);
    const items = [];
    day.items.forEach(row=>{
      const name = str(row?.name);
      if (!name) {warnings.push(title+' 有行程名稱空白，已略過。');return;}
      const note=str(row.note), transport=str(row.transport), cost=str(row.cost);
      const time = parseTime(row.time), money=amount(cost), point=coordinates(row.coords);
      if (money===null) warnings.push(title+'「'+name+'」費用 '+cost+' 非單一日圓金額，未計入。');
      if (str(row.coords) && !point) warnings.push(title+'「'+name+'」座標格式有誤，已改用搜尋連結。');
      if (str(row.time) && !time.from) warnings.push(title+'「'+name+'」時間無法解析，保留原文。');
      const info=[name,note,transport].join(' ');
      const reserved=note.includes('預約');
      const booking=/預約|機票|check[\s-]*in/i.test(info);
      const type=category(name,transport);
      items.push({name, note, transport, cost, money, time, point, maps:str(row.maps),
        reserved,booking,type,day:d,index:items.length});
    });
    const total = items.reduce((sum,item)=>sum+Math.round((item.money||0)*100),0)/100;
    return {title,date,items,total};
  });
  return {id:data.id, name:str(data.name)||'未命名旅程', status:str(data.status), days,warnings};
}

// 依網站路徑、部署與試算表 ID 分隔快取，避免同網域的 Pages 專案互相覆蓋。
const prefix = 'tabi:1:'+new URL('.',location.href).pathname+':';
let storageFailed=false;
function read(key,fallback,session=false) {
  try {
    const target = session ? sessionStorage : localStorage;
    return JSON.parse(target.getItem(prefix+key)) ?? fallback;
  } catch {storageFailed=true;return fallback;}
}
function write(key,value,session=false) {
  try {
    const target = session ? sessionStorage : localStorage;
    if (value===null) target.removeItem(prefix+key);
    else target.setItem(prefix+key,JSON.stringify(value));
    return true;
  } catch {storageFailed=true;return false;}
}
const config=read('preferences',{theme:'system',rate:0.21});
const systemDark=matchMedia('(prefers-color-scheme: dark)');
delete config.api;
// 唯一資料來源隨網站一起發布，忽略舊版每台裝置各自儲存的 api 及上次旅程。
const api=document.querySelector('meta[name="trip-api"]').content.trim();
let key=read('session:'+api,'',true);
let entries=[], notices=[], trip=null, updated=0, indexLoaded=false, fileSupport=false;
let confirmation=null, locked=false, lastSync=0;
const registered=id=>entries.some(t=>t.id===id);
const firstTrip=()=>entries.find(t=>t.status==='進行中')||entries[0];
const importKey=id=>'import:'+id;
let selected=0, page='timeline', busy=false, stale=false, message='', toastTimer;
let map=null, pins=new Map();
const cacheKey=id=>'trip:'+api+':'+id;
const twd=value=>config.rate ? '≈ NT$'+number(Math.round(value*config.rate)) : '';
const selectedDay=()=>trip?.days[selected];
function toast(text) {
  clearTimeout(toastTimer);
  $('toast').textContent=text;
  $('toast').hidden=false;
  toastTimer=setTimeout(()=>{$('toast').hidden=true;},3000);
}
function theme() {
  const dark=config.theme==='system' ? systemDark.matches : config.theme==='dark';
  document.documentElement.dataset.theme=dark?'dark':'light';
  document.querySelector('meta[name=theme-color]').content=dark?'#111b27':'#faf9f6';
  $('theme').innerHTML=icon(dark?'sun':'moon');
  $('theme').title=dark?'切換淺色模式':'切換深色模式';
  $('theme').setAttribute('aria-label',$('theme').title);
}
function status() {
  const off=!navigator.onLine||stale;
  const when=updated ? new Date(updated).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}) : '';
  const s=$('status');
  s.className=off?'offline':'';
  s.textContent=[!navigator.onLine?'離線模式':stale?'快取模式':'',busy?'同步總控表中…':when?'最後更新 '+when:indexLoaded?'已連接總控表':'尚未同步'].filter(Boolean).join(' · ');
  const info=[message,storageFailed?'瀏覽器儲存空間不足或受限制，設定或離線快取可能未儲存。':''].filter(Boolean).join(' ');
  $('notice').hidden=!info;
  $('notice').innerHTML=info ? esc(info)+' <button data-action="settings">設定</button>' : '';
}
function loading(flag) {
  busy=flag;
  $('refresh').disabled=flag;
  $('refresh').setAttribute('aria-busy',String(flag));
  $('trips').disabled=flag;
  $('save').disabled=flag;
  $('save').setAttribute('aria-busy',String(flag));
  $('save').innerHTML=flag?'<span class="spin">'+icon('refresh')+'</span>'+(confirmation?'等待確認…':'讀取中…'):'儲存設定';
  $('cancelConfirm').hidden=!confirmation;
  $('cancel').hidden=!!confirmation;
  $('settings').disabled=flag;
  for (const input of $('options').querySelectorAll('input,select,#saved button,#googleConfirm')) input.disabled=flag;
  if (!flag) importControls();
  status();
}
function tripId(raw) {
  const match=str(raw).match(/^https:\/\/docs\.google\.com\/spreadsheets\/(?:u\/\d+\/)?d\/([\w-]{20,})(?:[/?#]|$)/i);
  if (match) return match[1];
  if (/^[\w-]{20,}$/.test(str(raw))) return str(raw);
  throw Error('請貼上有效的 Google 試算表網址或 ID。');
}
function endpoint(raw) {
  const m=str(raw).match(/^(https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec)\/?(?:[?#].*)?$/);
  if (!m) throw Error('網站尚未設定有效的旅遊總控表連線。請更新網站的 trip-api 設定。');
  return m[1];
}
async function request(url, secret, id='', registration=null) {
  if (!navigator.onLine) throw Error('目前離線，請連線後重試。');
  const u=new URL(endpoint(url));
  u.searchParams.set('action',registration?'register':id?'trip':'list');
  if (id&&!registration) u.searchParams.set('id',tripId(id));
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),registration?45000:22000);
  let text;
  try {
    const options={signal:controller.signal,cache:'no-store',redirect:'follow',credentials:'omit'};
    if (secret||registration) {
      options.method='POST';
      options.body=JSON.stringify(registration?{id:tripId(id),key:secret,...registration}:{key:secret});
    }
    const response=await fetch(u,options);
    if (!response.ok) throw Error();
    text=await response.text();
  } catch {
    if(registration) throw Error('未能確認總控表是否寫入。請檢查網路與 GAS 網址後重試，同一份表不會重複新增。');
    throw Error(controller.signal.aborted?'連線逾時，請稍後重試。':'無法連線至 GAS，請檢查網路、部署網址與存取權限。');
  } finally {clearTimeout(timer);}
  let data;
  try {data=JSON.parse(text);} catch {throw Error('GAS 未回傳 JSON。請確認使用正式 /exec 網址且部署允許存取。');}
  if (registration && data?.code==='ACTION') throw Error('這個 GAS 版本還不能寫入總控表。請更新 Code.gs 並部署新版本，再按「匯入並同步」。');
  if (!data?.ok) {
    if(data?.code==='LOCKED') locked=true;
    throw Error(str(data?.message)||'無法讀取旅程，請檢查 Code.gs 版本。');
  }
  if (id) {
    if (data.id!==id) throw Error('回傳的試算表 ID 不符。');
    if(!registration) prepare(data); // 成功驗證前不覆蓋前一份快取。
  } else {
    if (!Array.isArray(data.trips)) throw Error('讀取總控表失敗，缺少行程清單。');
    data.trips=data.trips.map(t=>({id:tripId(t.id), name:str(t.name)||'未命名旅程',status:str(t.status)}));
  }
  return data;
}
function menu(id) {
  const list=entries;
  $('trips').replaceChildren();
  for (const t of list) $('trips').add(new Option(t.name+(t.status?' · '+t.status:''),t.id));
  if (!list.length) $('trips').add(new Option('尚無行程',''));
  $('trips').add(new Option('＋ 手動匯入與設定','settings'));
  $('trips').value=id||'';
  $('trips').title=list.find(t=>t.id===id)?.name||'切換行程';
}
function useTrip(raw, stamp=0, keepDay=false) {
  const previous=keepDay && trip?.id===raw?.id ? selectedDay().title : null;
  trip=raw?prepare(raw):null;
  updated=stamp;
  selected=0;
  if (trip) {
    const today=new Date().toDateString();
    const savedDay=trip.days.findIndex(d=>d.title===previous);
    selected=savedDay>=0?savedDay:Math.max(0,trip.days.findIndex(d=>d.date?.toDateString()===today));
  }
  menu(trip?.id);
  draw();
}
function acceptIndex(data,persist=true) {
  if(!data?.ok || !Array.isArray(data.trips)) throw Error('總控表未回傳有效的行程清單。');
  entries=data.trips.map(t=>({id:tripId(t.id),name:str(t.name)||'未命名旅程',status:str(t.status)}));
  notices=Array.isArray(data.warnings)?data.warnings:[];
  fileSupport=data.fileUpload===true;
  if(persist) {
    write('index:'+api,{ok:true,trips:entries,warnings:notices,fileUpload:fileSupport});
    indexLoaded=true;
    lastSync=Date.now();
  }
  menu(trip?.id||firstTrip()?.id);
}
function cachedTrip(id) {
  if(!id||!registered(id)) return null;
  const cached=read(cacheKey(id),null);
  return cached?.data?.id===id?cached:null;
}
function loadStored() {
  const index=read('index:'+api,null);
  if(!index?.trips) {useTrip(null);return;}
  try {
    acceptIndex(index,false);
    // 離線時優先選擇有快取的旅程。上線後依總控表決定預設旅程。
    let cached=cachedTrip(firstTrip()?.id);
    if(!navigator.onLine&&!cached) {
      for(const item of entries) {
        cached=cachedTrip(item.id);
        if(cached) break;
      }
    }
    useTrip(cached?.data,cached?.updated);
    if(!trip) menu(firstTrip()?.id);
  } catch {entries=[];useTrip(null);}
}
function storeTrip(raw,keepDay) {
  if(!registered(raw.id)) throw Error('總控表沒有這份行程，請重新整理。');
  const stamp=Date.now();
  write(cacheKey(raw.id),{data:raw,updated:stamp});
  useTrip(raw,stamp,keepDay);
}
// 網路讀取永遠以總控表為準。只有成功寫入後才能進入下拉清單。
async function sync(id='',refresh=false,startup=false) {
  if(busy) return;
  message='';stale=false;
  if(id&&!registered(id)) return;
  if(!navigator.onLine) {
    const cached=cachedTrip(id);
    if(cached) useTrip(cached.data,cached.updated);
    else if(id||!trip) message='目前離線，這份行程還沒有快取。請連線後重試。';
    else if(refresh) toast('目前離線，顯示上次同步的內容');
    menu(trip?.id||firstTrip()?.id);status();return;
  }
  loading(true);
  if(!trip) draw();
  try {
    if(!id) {
      const index=await request(api,key);
      acceptIndex(index);
      id=(!startup&&registered(trip?.id)?trip.id:firstTrip()?.id);
      if(!id) {useTrip(null);return;}
    }
    if(id!==trip?.id) {
      const cached=cachedTrip(id);
      try {useTrip(cached?.data,cached?.updated);} catch {useTrip(null);}
      menu(id);
    }
    const data=await request(api,key,id);
    storeTrip(data,true);
    if(refresh) toast('已同步總控表與行程');
  } catch(e) {
    if(!id) indexLoaded=false;
    message=e.message;
    stale=!!trip;
    if(stale) message+=' 目前顯示最近一次同步的內容。';
    menu(trip?.id||id);
  } finally {
    loading(false);
    if(!trip) draw();
    else warnings();
  }
}
// 只有新版上線前留下的匯入才會在這裡出現。這些資料不會混入共用清單。
function pendingTrips() {
  const old=[read('imports',[]),read('manual:'+api,[])].filter(Array.isArray).flat();
  return old.filter((t,i)=>typeof t?.id==='string'&&!registered(t.id)&&old.findIndex(x=>x?.id===t.id)===i);
}
function clearPending(id) {
  for(const list of ['imports','manual:'+api]) {
    const old=read(list,[]);
    if(Array.isArray(old)&&old.some(t=>t?.id===id)) write(list,old.filter(t=>t?.id!==id));
  }
  write(importKey(id),null);
}
function pendingRows() {
  const old=pendingTrips();
  return old.length?'<p class="hint">舊版有 '+old.length+' 份行程尚未同步，加入後所有裝置都能查看。</p>'+
    old.map((t,i)=>'<div class="row sync-row"><span>'+esc(t.name)+'</span><button type="button" data-register="'+i+'">加入總控表</button></div>').join(''):'';
}
function importControls() {
  const sheet=str($('sheet').value),file=$('ods').files[0];
  const input=!!sheet||!!file;
  $('importFields').hidden=!input;
  $('googleConfirm').hidden=$('ownerHint').hidden=!sheet||!!file||!!$('key').value;
  $('save').textContent=input?'匯入並同步':'儲存設定';
  $('ods').disabled=!fileSupport||!!$('key').value;
  $('fileHint').textContent=!fileSupport?'上傳 ODS 需要更新 Apps Script。已有 Google 試算表請直接貼上網址。':
    $('key').value?'金鑰模式請直接貼上試算表網址。':'由部署者確認後，會將行程轉成新的 Google 試算表並加入總控表。每次上傳會建立一份新表。';
  $('masterState').classList.toggle('disconnected',!indexLoaded||!navigator.onLine);
  $('masterState').textContent=!navigator.onLine?'離線瀏覽中，連線後才能匯入':indexLoaded?'共用總控表 · '+entries.length+' 趟旅程':'尚未連上總控表';
}
function openSettings(focusRate=false) {
  if(busy) return;
  $('key').value=key;
  $('advanced').hidden=!locked&&!key;
  $('advanced').open=locked;
  $('sheet').value='';
  $('importName').value='';
  $('importStatus').value='規劃中';
  $('ods').value='';
  $('fileHelp').open=false;
  $('appearance').value=config.theme;
  $('rate').value=config.rate||'';
  $('formError').hidden=true;
  $('saved').innerHTML=pendingRows();
  importControls();
  $('config').showModal();
  if(focusRate) $('rate').focus();
}
function preferences() {
  config.rate=Number($('rate').value)||0;
  config.theme=$('appearance').value;
  write('preferences',{rate:config.rate,theme:config.theme});
  theme();
}
function showError(error) {
  $('formError').textContent=error.message;
  $('formError').hidden=false;
  $('formError').scrollIntoView({block:'center'});
}
function requireConnection() {
  if(!navigator.onLine) throw Error('目前離線，尚未上傳。請連線後再試。');
  endpoint(api);
}
async function upload(source,id,legacy=null) {
  requireConnection();
  const secret=$('key').value;
  const registration={name:legacy?.name||str($('importName').value),status:$('importStatus').value};
  const file=source==='file';
  if(source==='google'||file) {
    if(secret) throw Error('這個部署已啟用金鑰，請改用 Google Sheets 網址並按「匯入並同步」。');
    if(location.origin!=='https://hungmaosong.github.io') throw Error('請從旅日和正式網站進行 Google 帳號確認。');
    if(file&&!fileSupport) throw Error('上傳 ODS 需要新版 Code.gs。請更新部署，或直接貼上原始 Google Sheets 網址。');
    confirmation=new AbortController();
  }
  loading(true);
  try {
    let result;
    if(file) {
      const old=legacy&&read(importKey(legacy.id),null)?.data;
      if(legacy&&!old) throw Error('找不到舊檔，請重新選取 ODS 檔。');
      const selected=$('ods').files[0];
      const getData=async()=>{
        const raw=old||await SheetImport.fromFile(selected,'ods',registration.name);
        prepare(raw);
        return {name:raw.name,status:registration.status,days:raw.days};
      };
      result=await SheetImport.confirmGoogle(api,'',confirmation.signal,registration,getData);
    } else if(source==='google') {
      result=await SheetImport.confirmGoogle(api,id,confirmation.signal,registration);
    } else {
      result=await request(api,secret,id,registration);
    }
    if(!result.index?.ok||!Array.isArray(result.index.trips)||!result.index.trips.some(t=>t.id===result.id)||(!file&&result.id!==id)) {
      throw Error('未收到總控表的寫入確認。請重新整理，確認後再試。');
    }
    const {index,created,...data}=result;
    prepare(data);
    acceptIndex(index);
    key=secret;write('session:'+api,key||null,true);
    message='';stale=false;page='timeline';
    preferences();
    storeTrip(data,false);
    clearPending(legacy?.id||data.id);
    $('config').close();
    window.scrollTo(0,0);
    toast(created?'已加入總控表 · '+data.name:'已在總控表，已更新行程');
  } finally {
    confirmation=null;loading(false);
  }
}
async function saveSettings(event) {
  event.preventDefault();
  if(busy) return;
  $('formError').hidden=true;
  try {
    const input=str($('sheet').value);
    if($('ods').files.length) return await upload('file','');
    if(input) return await upload('link',tripId(input));
    const secret=$('key').value;
    if(secret!==key) {
      requireConnection();
      loading(true);
      try {
        acceptIndex(await request(api,secret));
        key=secret;write('session:'+api,key||null,true);
      } finally {loading(false);}
    }
    preferences();$('config').close();draw();
    if(!trip&&indexLoaded&&firstTrip()) await sync(firstTrip().id);
  } catch(e) {showError(e);}
}

// 日期、時間軸與統計。所有外部文字進入 HTML 前都會跳脫。
function warnings() {
  const messages=[...notices,...(trip?.warnings||[])];
  $('warnings').hidden=!messages.length;
  $('warnings').innerHTML='<details><summary>有 '+messages.length+' 項資料提醒</summary>'+
    messages.map(w=>'<p>'+esc(w)+'</p>').join('')+'</details>';
}
function dateLabel(date,year=true) {
  return (year?date.getFullYear()+'.':'')+pad(date.getMonth()+1)+'.'+pad(date.getDate());
}
function cover() {
  const days=trip.days, first=days[0].date, last=days.at(-1).date;
  const range=first && last ? dateLabel(first)+(days.length>1?' – '+dateLabel(last,last.getFullYear()!==first.getFullYear()):'') :
    days[0].title+(days.length>1?' – '+days.at(-1).title:'');
  $('name').innerHTML=esc(trip.name)+'<span class="seal" aria-hidden="true">旅</span>';
  const consecutive=days.every((d,i)=>first && d.date?.toDateString()===new Date(first.getFullYear(),first.getMonth(),first.getDate()+i).toDateString());
  const length=days.length+' 天'+(days.length>1&&consecutive?' '+(days.length-1)+' 夜':'');
  $('range').innerHTML='<span>'+icon('calendar')+esc(range)+'</span><span class="length">'+length+'</span>';
  $('dates').innerHTML=days.map((d,i)=>{
    const label=esc(d.title).replace(/\s*([（(][日一二三四五六天][）)])$/,'<small>$1</small>');
    return '<button aria-pressed="'+(i===selected)+'" data-day="'+i+'">'+label+'</button>';
  }).join('');
  $('prev').disabled=selected===0;
  $('next').disabled=selected===days.length-1;
  requestAnimationFrame(centerDate);
}
function centerDate() {
  if ($('dateBar').hidden) return;
  const el=$('dates');
  $('dateBar').classList.remove('overflow');
  $('dateBar').classList.toggle('overflow',el.scrollWidth>el.clientWidth+2);
  const active=el.children[selected];
  if (active) el.scrollLeft+=active.getBoundingClientRect().left-el.getBoundingClientRect().left-(el.clientWidth-active.offsetWidth)/2;
}
function head(day) {
  return '<div class="section-head"><h2 class="day-title">Day '+pad(selected+1)+'<small>'+day.items.length+
    ' 個行程</small></h2><button class="total" data-action="rate" aria-label="當日費用 '+yen(day.total)+' '+twd(day.total)+'，設定匯率">'+
    icon('wallet')+'<span class="total-label">當日費用</span><b>'+yen(day.total)+'</b>'+twd(day.total)+'</button></div>';
}
function link(item) {
  return '<a href="'+esc(mapsURL(item))+'" aria-label="'+esc(item.name)+'，開啟 Google Maps" target="_blank" rel="noopener noreferrer" class="nav-link">'+icon('nav')+'<span>導航</span></a>';
}
function card(item,overview=false) {
  const tag=item.reserved?'<span class="reserved-tag">'+icon('bookmark')+'已預約</span>':'';
  const display=item.booking||item.type==='meal';
  const transit=item.transport ? '<span class="badge">'+icon(/步行|走路/.test(item.transport)?'walk':item.type==='flight'?'flight':'train')+esc(item.transport)+'</span>':'';
  const price=item.cost ? '<span class="badge cost">'+icon('coin')+esc(item.money===null||item.money===0?item.cost:yen(item.money))+'</span>':'';
  const show=display?'<button class="show" data-show="'+item.index+'" data-on="'+item.day+'">'+icon('speech')+'展示給店員看</button>':'';
  const stamp=overview?'<div class="stamp">'+esc(trip.days[item.day].title)+'　'+esc(item.time.label)+'</div>':'';
  return '<article class="card'+(item.reserved?' reserved':'')+'">'+stamp+
    '<div class="glyph '+item.type+'">'+icon(item.type)+'</div><div class="card-title"><h3>'+esc(item.name)+'</h3>'+tag+'</div>'+
    link(item)+(item.note?'<p class="description">'+esc(item.note)+'</p>':'')+
    (transit||price||show?'<div class="badges">'+transit+price+show+'</div>':'')+'</article>';
}
function gap(item,next) {
  if (!next) return '';
  const diff=gapMinutes(item.time,next.time);
  if (diff===null) return '<div class="gap"></div>';
  return '<div class="gap'+(diff<10?' danger':'')+'">'+icon(diff<10?'alert':'clock')+
    (diff<0?'重疊 ':'間隔 ')+Math.abs(diff)+' 分鐘</div>';
}
function timeline(day) {
  return '<ol class="timeline">'+day.items.map((item,i)=>{
    const t=item.time;
    return '<li class="stop"><div class="when">'+esc(t.from||t.label)+(t.to?'<small>'+t.to+'</small>':'')+
      '</div><span class="node"></span>'+card(item)+gap(item,day.items[i+1])+'</li>';
  }).join('')+'</ol>';
}
function summary() {
  const bookings=trip.days.flatMap(d=>d.items.filter(i=>i.booking));
  const total=trip.days.reduce((s,d)=>s+d.total,0);
  const peak=Math.max(0,...trip.days.map(d=>Math.abs(d.total)));
  const bars=trip.days.map((d,i)=>{
    const width=peak?Math.abs(d.total)/peak*100:0;
    return '<button class="bar-row'+(width===100?' peak':'')+'" data-jump="'+i+'"><span>'+esc(d.title)+
      '</span><span class="track"><i style="width:'+width+'%"></i></span><b>'+yen(d.total)+'</b></button>';
  }).join('');
  return '<div class="summary"><section class="panel expenses"><div class="panel-head"><h2>旅程總花費</h2>'+
    '<button data-action="rate">設定匯率 '+icon('right')+'</button></div><div class="sum">'+yen(total)+
    ' <small>'+twd(total)+'</small></div><div class="chart" aria-label="每日花費比較">'+bars+
    '</div></section><section class="bookings"><h2>重要預約 <small>共 '+bookings.length+' 筆</small></h2>'+
    (bookings.map(i=>card(i,true)).join('')||'<div class="empty">還沒有預約、機票或入住資料。</div>')+'</section></div>';
}
function showJapanese(item) {
  const info=item.name+' '+item.note+' '+item.transport;
  const greeting=/check[\s-]*in/i.test(info)?'チェックインをお願いします。':
    /預約/.test(info)?'予約しています。':/機票/.test(info)?'搭乗手続きをお願いします。':'こちらをお願いします。';
  const d=trip.days[item.day];
  const label=d.date ? (d.date.getMonth()+1)+'月'+d.date.getDate()+'日（'+weekdays[d.date.getDay()]+'）' : d.title;
  const reservation=info.match(/預約\s*[:：]?\s*(\d{1,2}:?\d{2})(?!\d)/);
  const at=reservation && parseClock(reservation[1]);
  const time=at!=null ? clockText(at) : item.time.from||str(item.time.label).replace('未定','');
  $('japanese').innerHTML='<h2 id="japaneseTitle">'+greeting+'</h2><p>'+esc(label)+'</p><strong>'+esc(time)+'</strong>'+
    '<b>'+esc(item.name)+'</b>'+(item.note?'<p class="memo">'+esc(item.note)+'</p>':'');
  $('showCard').showModal();
  $('showCard').scrollTop=0;
}

// 地圖只在開啟時讀取當前視窗的圖磚，不預抓或離線下載 OSM 底圖。
function renderMap(day) {
  const points=day.items.filter(i=>i.point);
  const rows=day.items.map(item=>{
    const idx=points.indexOf(item);
    const tag=idx>=0&&window.L?'button':'div';
    return '<div class="row"><span class="pos">'+(idx>=0?idx+1:icon('place'))+'</span>'+
      '<'+tag+' class="info" data-point="'+idx+'">'+esc(item.name)+'<small>'+esc(item.time.label)+
      (idx<0?' · 無座標，使用 Google Maps 開啟':'')+'</small></'+tag+'>'+link(item)+'</div>';
  }).join('');
  $('view').insertAdjacentHTML('beforeend','<div id="mapAlert" class="map-alert" hidden></div>'+
    (points.length && window.L?'<div id="map" aria-label="當日移動路線"></div>':'')+'<div class="route-list">'+rows+'</div>');
  function explain(text) {
    $('mapAlert').hidden=false;
    $('mapAlert').textContent=text;
  }
  if (!points.length) {explain('今天沒有座標，可從下方清單用 Google Maps 開啟景點。');return;}
  if (!window.L) {explain('無法載入 Leaflet，仍可使用下方清單導航。');return;}
  const current=map=L.map('map',{scrollWheelZoom:false,attributionControl:true});
  current.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  if (navigator.onLine) {
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).on('tileerror',()=>{
      if (map===current) explain('部分地圖圖磚暫時無法載入，仍可查看標記和路線清單。');
    }).addTo(current);
  } else explain('離線時只顯示標記與連線，底圖和導航需要網路。');
  const line=points.map(t=>t.point);
  if (line.length>1) L.polyline(line,{color:'#395d80',weight:4,dashArray:'7 9'}).addTo(current);
  points.forEach((item,index)=>{
    const marker=L.marker(item.point,{
      title:item.name,alt:String(index+1)+' '+item.name,
      icon:L.divIcon({className:'pin-anchor',html:'<div class="pin"><b>'+(index+1)+'</b></div>',iconSize:[32,32],iconAnchor:[16,36],popupAnchor:[0,-32]})
    }).addTo(current);
    marker.bindPopup('<strong>'+esc(item.name)+'</strong><p>'+esc(item.time.label)+'<br>'+esc(item.note)+'</p><a href="'+
      esc(mapsURL(item))+'" target="_blank" rel="noopener noreferrer">'+icon('nav')+'開啟 Google Maps 導航</a>',
      {maxWidth:250, minWidth:175});
    pins.set(index,marker);
  });
  current.fitBounds(line,{padding:[38,48],maxZoom:15});
}
function draw() {
  if (map) {map.remove();map=null;pins.clear();}
  const view=$('view');
  document.querySelectorAll('[data-view]').forEach(b=>{
    if (b.dataset.view===page) b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  });
  $('cover').hidden=!trip;
  $('dateBar').hidden=!trip||page==='summary';
  status();
  warnings();
  if (!trip) {
    const empty=indexLoaded&&!entries.length;
    view.innerHTML='<div class="empty">'+(busy?'正在同步旅遊總控表…':'<h2>'+(empty?'總控表還沒有行程':'目前沒有可顯示的行程')+'</h2>'+
      (empty?'貼上 Google Sheets 網址，即可與所有裝置同步。':'請確認網路、重新整理或從上方切換行程。')+
      '<br><button class="primary" data-action="settings">匯入行程與設定</button>')+'</div>';
    return;
  }
  cover();
  if (page==='summary') {view.innerHTML=summary();return;}
  const day=selectedDay();
  view.innerHTML=head(day);
  if (!day.items.length) view.insertAdjacentHTML('beforeend','<div class="empty">這個分頁還沒有行程。</div>');
  else if (page==='timeline') view.insertAdjacentHTML('beforeend',timeline(day));
  else renderMap(day);
}
function navigate(view,day=selected) {
  if (!trip || day<0 || day>=trip.days.length) return;
  page=view;selected=day;draw();window.scrollTo(0,0);
}
function init() {
  document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
  theme();
  systemDark.addEventListener('change',theme);
  $('theme').onclick=()=>{
    config.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';
    write('preferences',config);theme();status();
  };
  $('trips').onchange=event=>{
    const id=event.target.value;
    if (id==='settings') {menu(trip?.id);openSettings();return;}
    if (!id || id===trip?.id || busy) return;
    page='timeline';window.scrollTo(0,0);sync(id);
  };
  $('settings').onclick=()=>openSettings();
  $('key').oninput=importControls;
  $('refresh').onclick=()=>sync('',true);
  $('options').onsubmit=saveSettings;
  $('sheet').oninput=()=>{$('ods').value='';$('formError').hidden=true;importControls();};
  $('ods').onchange=()=>{if($('ods').files.length) $('sheet').value='';$('formError').hidden=true;importControls();};
  $('googleConfirm').onclick=async()=>{
    if(busy) return;
    $('formError').hidden=true;
    try {await upload('google',tripId($('sheet').value));}
    catch(e) {showError(e);}
  };
  $('cancelConfirm').onclick=()=>confirmation?.abort();
  $('config').oncancel=event=>{if (busy) {event.preventDefault();confirmation?.abort();}};
  $('prev').onclick=()=>navigate(page,selected-1);
  $('next').onclick=()=>navigate(page,selected+1);
  document.addEventListener('click',async event=>{
    const button=event.target.closest('button');
    if (!button || button.disabled) return;
    const d=button.dataset;
    if ('close' in d && (!busy||button.closest('dialog')!==$('config'))) button.closest('dialog').close();
    else if (d.action==='settings'||d.action==='rate') openSettings(d.action==='rate');
    else if (d.view) navigate(d.view);
    else if ('jump' in d) navigate('timeline',+d.jump);
    else if ('day' in d) navigate(page,+d.day);
    else if ('show' in d) showJapanese(trip.days[+d.on].items[+d.show]);
    else if ('point' in d && pins.has(+d.point)) {
      const marker=pins.get(+d.point);
      $('map').scrollIntoView({block:'center'});
      map.setView(marker.getLatLng(),Math.max(map.getZoom(),14),{animate:false});
      marker.openPopup();
    } else if ('register' in d && !busy) {
      const item=pendingTrips()[+d.register];
      if(!item) { $('saved').innerHTML=pendingRows();return; }
      const file=item.id.startsWith('file:');
      $('formError').hidden=true;
      $('ods').value='';
      $('sheet').value=file?'':item.id;
      $('importName').value=item.name;
      importControls();
      try {
        const source=file?'file':item.source==='google'?'google':'link';
        await upload(source,file?'':tripId(item.id),item);
      } catch(e) {showError(e);}
    }
  });
  window.addEventListener('resize',centerDate);
  window.addEventListener('offline',()=>{status();if(!busy) importControls();if (page==='map') draw();});
  window.addEventListener('online',()=>{if (page==='map') draw();sync();});
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible'&&!document.querySelector('dialog[open]')&&navigator.onLine&&Date.now()-lastSync>60000) sync();
  });
  loadStored();
  sync('',false,true);
  if ('serviceWorker' in navigator && ['http:','https:'].includes(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(()=>toast('離線服務註冊失敗，請確認 HTTPS 與 sw.js。'));
  }
}
init();
