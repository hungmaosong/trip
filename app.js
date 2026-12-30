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

// 本機範例與後端共用同一份資料格式。時間、費用均為展示用。
function sample(id, name, month, start, sets) {
  return {id, name, status:'範例', days:sets.map((rows,i) => {
    const d = new Date(2026,month-1,start+i);
    const title = month + '/' + (start+i) + '(' + weekdays[d.getDay()] + ')';
    return {title, date:'2026/' + month + '/' + (start+i),
      items:rows.map(([time,name,transport,cost,note,coords]) => ({time,name,transport,cost,note,coords}))};
  })};
}
const samples = [
  sample('demo-kansai','2026 關西自由行',4,1,[
    [
      ['0840','抵達關西國際機場','台灣虎航 IT210','','第一航廈入境，領取行李與交通票券','34.4355,135.2440'],
      ['0940~1100','搭乘 HARUKA 前往京都','JR 關空特急','¥2,200','關西機場站上車，京都站下車','34.4359,135.2431'],
      ['1130~1230','京都勝牛 京都站前店','步行 5 分鐘','1,980','【預約1130】林様・2名様，請出示預約畫面','34.9880,135.7596'],
      ['1300','京都格蘭比亞飯店 CHECK IN','步行 6 分鐘',12800,'先寄放行李，15:00 後可入住','34.9858,135.7599'],
      ['1430~1700','清水寺、二年坂散策','市巴士 206 號',730,'從五条坂站步行上山','34.9949,135.7850'],
      ['1730~1930','鳥貴族 四条河原町店','京阪電車',3200,'【預約1730】林様・2名様','35.0038,135.7692']
    ],
    [
      ['0800~0930','伏見稻荷大社','JR 奈良線',150,'千本鳥居散步','34.9671,135.7727'],
      ['0935~1100','伏見稻荷參道早餐','步行',900,'豆皮烏龍麵','34.9675,135.7702'],
      ['1200~1400','錦市場午餐','阪急電車',2800,'','35.005,135.7647'],
      ['1500','八坂神社','步行',0,'沿祇園散策','35.0037,135.7785']
    ],
    [
      ['0900','嵐山竹林之道','JR 嵯峨野線',240,'','35.0170,135.6713'],
      ['1100','天龍寺','步行',500,'參觀庭園','35.0157,135.6744'],
      ['1230','渡月橋午餐','步行',2200,'【預約1230】林様・2名様','35.0129,135.6778']
    ],
    [
      ['0910','京都站出發','JR 京都線',580,'前往大阪','34.9858,135.7588'],
      ['1100','大阪城公園','大阪環狀線',180,'賞櫻散步','34.6873,135.5262'],
      ['1500','大阪日航飯店 CHECK IN','御堂筋線',14500,'林様・ツインルーム','34.6735,135.4996']
    ],
    [
      ['0900','奈良公園','近鐵奈良線',680,'購買鹿仙貝','34.6850,135.8430'],
      ['1130','東大寺','步行',800,'','34.6890,135.8398'],
      ['1730','道頓堀晚餐','近鐵奈良線',3600,'章魚燒、大阪燒','34.6687,135.5013']
    ],
    [
      ['1030','心齋橋 PARCO 購物','步行',6200,'攜帶護照辦理退稅','34.6735,135.5012'],
      ['1400','黑門市場午餐','地鐵',2400,'','34.6655,135.5066'],
      ['1830','梅田藍天大廈','JR 大阪站',2000,'空中庭園夜景','34.7053,135.4897']
    ],
    [
      ['0930','飯店退房','步行',0,'確認行李與護照','34.6735,135.4996'],
      ['1030','臨空城 Outlet 購物','南海電鐵',5200,'','34.4069,135.2940'],
      ['1540','關西機場返台','台灣虎航 IT211','','機票與護照，提前兩小時報到','34.4355,135.2440']
    ]
  ]),
  sample('demo-tohoku','2026 東北自由行',10,18,[
    [['1000','仙台車站','東北新幹線',11000,'寄放行李','38.2601,140.8824'],
     ['1130~1230','仙台牛舌午餐','步行',2500,'【預約1130】林様・2名様','38.2612,140.8819'],
     ['1220','青葉城跡','觀光巴士',630,'確認末班車','38.2520,140.8562']],
    [['0900','松島海岸','JR 仙石線',420,'','38.3683,141.0586'],
     ['1100','松島灣遊船','步行',1500,'預約 11:00，碼頭集合','38.3693,141.0627']],
    [['1000','仙台朝市','步行',1200,'伴手禮購物','38.2585,140.8789'],['','回程機票確認','','','確認報到櫃檯','']]
  ])
];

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
const config=read('preferences',{api:'',theme:'system',rate:0.21});
const systemDark=matchMedia('(prefers-color-scheme: dark)');
let api=config.api || '';
let key=api ? read('session:'+api,'',true) : '';
let entries=[], notices=[], manual=[], trip=null, updated=0;
// 舊版匯入與離線檔案保留在本機。相同 ID 優先採用總控表的最新資料。
let imports=read('imports',[]), confirmation=null, editFile='';
const registered=id=>entries.some(t=>t.id===id);
const imported=id=>!registered(id)&&imports.find(t=>t.id===id);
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
  const local=imported(trip?.id);
  const sample=!local&&!api;
  s.className=off?'offline':sample?'sample':'';
  s.textContent=[!navigator.onLine?'離線模式':stale?'快取模式':'',busy?'更新中…':sample?'範例行程':when?(local&&local.source!=='link'?'本機副本 · ':'')+'最後更新 '+when:'尚未同步'].filter(Boolean).join(' · ');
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
  $('demo').hidden=!!confirmation;
  $('demo').disabled=flag;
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
  if (!m) throw Error('請填入以 https://script.google.com/macros/s/ 開頭、以 /exec 結尾的部署網址。');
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
  if (!data?.ok) throw Error(str(data?.message)||'無法讀取旅程，請檢查 Code.gs 版本。');
  if (id) {
    if (data.id!==id) throw Error('回傳的試算表 ID 不符。');
    if(!registration) prepare(data); // 成功驗證前不覆蓋前一份快取。
  } else {
    if (!Array.isArray(data.trips)) throw Error('讀取總控表失敗，缺少行程清單。');
    data.trips=data.trips.map(t=>({id:tripId(t.id), name:str(t.name)||'未命名旅程',status:str(t.status)}));
  }
  return data;
}
function combined() {
  return [...entries,...manual.filter(t=>!imported(t.id)&&!registered(t.id)),...imports.filter(t=>!registered(t.id))];
}
function menu(id) {
  const list=combined();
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
    write('last:'+api,trip.id);
  }
  menu(trip?.id);
  draw();
}
function loadStored() {
  const index=api?read('index:'+api,{}):{trips:samples};
  entries=index.trips||[];
  notices=index.warnings||[];
  manual=api?read('manual:'+api,[]):[];
  const last=read('last:'+api,'');
  const target=combined().find(t=>t.id===last)||combined()[0];
  const direct=imported(target?.id);
  const cached=direct ? read(importKey(direct.id),null) : api && target ? read(cacheKey(target.id),null) : null;
  try {useTrip(api||direct?cached?.data:target,cached?.updated);}
  catch {useTrip(null);}
  if (!trip) menu(target?.id);
}
function storeTrip(raw,keepDay) {
  const stamp=Date.now();
  if(write(cacheKey(raw.id),{data:raw,updated:stamp}) && registered(raw.id)) {
    // 已建立總控表快取後，才移除同一份舊本機副本，以免佔兩倍儲存空間。
    if(imports.some(t=>t.id===raw.id)) {
      imports=imports.filter(t=>t.id!==raw.id);
      write('imports',imports);write(importKey(raw.id),null);
    }
    if(manual.some(t=>t.id===raw.id)) {
      manual=manual.filter(t=>t.id!==raw.id);
      write('manual:'+api,manual);
    }
  }
  useTrip(raw,stamp,keepDay);
}
function storeImport(raw,source,keepDay=false) {
  prepare(raw);
  const stamp=Date.now();
  const item={id:raw.id,name:raw.name,source,status:{link:'公開連結',google:'私人副本',file:'檔案副本'}[source]};
  const next=[...imports.filter(t=>t.id!==item.id),item];
  if(!write(importKey(item.id),{data:raw,updated:stamp}) || !write('imports',next)) {
    throw Error('無法儲存這份行程，請確認瀏覽器儲存空間足夠。');
  }
  imports=next;
  useTrip(raw,stamp,keepDay);
}
async function syncImport(item,refresh,checkIndex=false) {
  const cached=read(importKey(item.id),null);
  if(cached) useTrip(cached.data,cached.updated,true);
  else {useTrip(null);menu(item.id);message='此副本已失效，請在設定重新匯入。';}
  if(!navigator.onLine) {status();return;}
  const ask=refresh && item.source!=='link';
  loading(true);
  try {
    if(api && (refresh||checkIndex)) {
      try {
        const index=await request(api,key);
        entries=index.trips;notices=index.warnings||[];
        write('index:'+api,index);menu(item.id);
      } catch(e) {message='總控表未更新。'+e.message;}
    }
    if(registered(item.id)) {
      storeTrip(await request(api,key,item.id),true);
    } else if(item.source==='link') {
      const data=await SheetImport.fromLink(item.id,item.name);
      storeImport(data,'link',true);
      if(refresh) toast('已更新公開行程');
    }
  } catch(e) {
    stale=!!trip;message=e.message+(stale?' 已保留上次的副本。':'');
  } finally {loading(false);warnings();}
  if(ask&&!registered(item.id)) openSettings(false,item);
}
// 先顯示本機快取，背景重讀。重新整理同時檢查總控表有無新行程。
async function sync(id='',refresh=false) {
  if (busy) return;
  message='';
  stale=false;
  const local=imported(id||trip?.id||$('trips').value);
  if(local) return syncImport(local,refresh,!id);
  if (!api) {
    useTrip(samples.find(t=>t.id===(id||trip?.id))||samples[0],0,!id);
    if (refresh) toast('已重新載入範例行程');
    return;
  }
  const oldId=trip?.id;
  if (id && id!==oldId) {
    const cached=read(cacheKey(id),null);
    if (cached) {
      try {useTrip(cached.data,cached.updated);} catch {useTrip(null);}
    } else if (navigator.onLine) {useTrip(null);menu(id);}
  }
  if (!navigator.onLine) {
    if (id && trip?.id!==id) message='這份行程還沒有離線快取，請連線後再開啟。';
    else if (!trip) message='尚無離線快取，請先連線載入一次。';
    else if (refresh) toast('目前離線，已顯示上次儲存的行程');
    menu(trip?.id||id);status();return;
  }
  loading(true);
  if (!trip) draw();
  try {
    if (!id) {
      const data=await request(api,key);
      entries=data.trips;
      notices=data.warnings||[];
      write('index:'+api,data);
      const last=trip?.id||$('trips').value||read('last:'+api,'');
      id=(combined().find(t=>t.id===last)||combined()[0])?.id;
      if (!id) {useTrip(null);return;}
      if (imported(id)) {loading(false);return await syncImport(imported(id),false);}
      if (trip && trip.id!==id) useTrip(null);
      menu(id);
    }
    const data=await request(api,key,id);
    storeTrip(data,true);
    if (refresh) toast('已更新行程');
  } catch (e) {
    message=e.message;
    stale=!!trip;
    if (stale) message+=' 目前顯示上次儲存的資料。';
    menu(trip?.id||id);
  } finally {
    loading(false);
    if (!trip) draw();
    else warnings();
  }
}
function importControls() {
  let id='';
  try {id=tripId($('sheet').value);} catch {}
  const file=$('ods').files[0];
  const connected=!!str($('api').value);
  $('syncHint').classList.toggle('connected',connected&&!file);
  $('syncHint').textContent=file?'ODS 檔案只儲存在這台裝置，不會寫入總控表。':
    connected?'貼上網址，匯入時會自動加入總控表。其他裝置連接相同的 GAS 網址即可讀取。':
    '尚未連接總控表。請先填上方的 GAS 網址，留空只會儲存在這台裝置。';
  $('importFields').hidden=!id&&!file&&!editFile;
  $('statusLabel').hidden=$('importStatus').hidden=!connected||!id||!!file;
  $('googleConfirm').hidden=$('ownerHint').hidden=!id||!!file||!connected||!!$('key').value;
  $('importName').placeholder=connected&&!file?'留空時自動讀取試算表名稱':'行程名稱（選填）';
  $('downloadSheet').hidden=!id;
  if(id) $('downloadSheet').href=SheetImport.exportURL(id);
  else $('downloadSheet').removeAttribute('href');
  if(!busy) $('save').textContent=file?'匯入檔案':id?(connected?'匯入並同步':'只匯入本機'):'儲存設定';
}
function fillImport(item) {
  editFile=item.id.startsWith('file:')?item.id:'';
  $('sheet').value=editFile?'':item.id;
  $('importName').value=item.name;
  $('importStatus').value='規劃中';
  $('ods').value='';
  $('fileHelp').open=item.source==='file';
  $('formError').hidden=true;
  importControls();
  $('sheet').scrollIntoView({block:'center'});
}
function localTrips() {
  return [...imports,...manual.filter(t=>!imported(t.id))].filter(t=>!registered(t.id));
}
function localRows() {
  return localTrips().map((t,i)=>{
    const localIndex=imports.findIndex(entry=>entry.id===t.id);
    const remove=localIndex>=0?'data-forget="'+localIndex+'"':'data-remove="'+manual.indexOf(t)+'"';
    const add=t.id.startsWith('file:')?'':'<button type="button" data-register="'+i+'">加入總控表</button>';
    const edit=localIndex>=0?'<button type="button" data-edit="'+localIndex+'">重新匯入</button>':'';
    return '<div class="row sync-row"><span>'+esc(t.name)+' · 僅存本機</span>'+add+edit+
      '<button type="button" '+remove+'>移除本機副本</button></div>';
  }).join('');
}
function openSettings(focusRate=false,item=null) {
  if (busy) return;
  $('api').value=api;
  $('key').value=key;
  $('advanced').open=!!key;
  $('sheet').value='';
  editFile='';
  $('importName').value='';
  $('importStatus').value='規劃中';
  $('ods').value='';
  $('fileHelp').open=false;
  importControls();
  $('appearance').value=config.theme;
  $('rate').value=config.rate||'';
  $('formError').hidden=true;
  $('saved').innerHTML=localRows();
  $('config').showModal();
  if(item) fillImport(item);
  if (focusRate) $('rate').focus();
}
function preferences() {
  config.rate=Number($('rate').value)||0;
  config.theme=$('appearance').value;
  config.api=api;
  write('preferences',config);
  theme();
}
function showError(error) {
  $('formError').textContent=error.message;
  $('formError').hidden=false;
  $('formError').scrollIntoView({block:'center'});
}
async function directImport(source,id,url) {
  const file=$('ods').files[0], name=str($('importName').value);
  const secret=$('key').value;
  const registration={name,status:$('importStatus').value};
  if(source==='google') {
    if(!navigator.onLine) throw Error('目前離線，請改用已下載的 ODS 檔。');
    if(!url) throw Error('請填入你自己的新版 GAS 網址，再按 Google 帳號確認。也可以直接下載並選取 ODS 檔。');
    if($('key').value) throw Error('已設定私人金鑰，請直接按「匯入行程」。');
    if(location.origin!=='https://hungmaosong.github.io') throw Error('請在 https://hungmaosong.github.io/trip/ 確認私人行程，或改用 ODS 匯入。');
    confirmation=new AbortController();
  }
  loading(true);
  try {
    if(url && source!=='file') {
      const result=source==='google'
        ? await SheetImport.confirmGoogle(url,id,confirmation.signal,registration)
        : await request(url,secret,id,registration);
      if(!result.index?.ok||!Array.isArray(result.index.trips)||!result.index.trips.some(t=>t.id===id)||result.id!==id) {
        throw Error('未收到總控表的寫入確認。請更新 Code.gs 並部署新版本，再匯入一次。');
      }
      const {index,created,...data}=result;
      prepare(data);
      api=url;key=secret;entries=index.trips;notices=index.warnings||[];
      manual=read('manual:'+api,[]);
      write('index:'+api,index);
      write('session:'+api,key||null,true);
      message='';stale=false;page='timeline';
      preferences();
      storeTrip(data,false);
      $('config').close();window.scrollTo(0,0);
      toast(created?'已加入總控表 · '+data.name:'已在總控表，已更新行程');
      return;
    }
    let data;
    if(source==='file') data=await SheetImport.fromFile(file,editFile||'file:'+crypto.randomUUID(),name);
    else data=await SheetImport.fromLink(id,name||imported(id)?.name);
    if(name) data.name=name;
    prepare(data);
    // 單獨的 ODS 檔案沒有可跨裝置重讀的 Google 試算表 ID。
    const changed=url&&url!==api;
    let index=null, notice='';
    if(changed) {
      try {index=await request(url,$('key').value);}
      catch(e) {notice='已匯入本機。總控表未連接，'+e.message;}
    }
    message=notice;stale=false;page='timeline';
    storeImport(data,source);
    if(index) {
      api=url;key=$('key').value;
      entries=index?.trips||[];notices=index?.warnings||[];
      manual=read('manual:'+api,[]);
      if(index) write('index:'+api,index);
      write('session:'+api,key||null,true);
      write('last:'+api,data.id);
      menu(data.id);
    }
    preferences();
    $('config').close();draw();window.scrollTo(0,0);
    toast('僅存本機 · '+data.name);
  } catch(e) {
    if(source==='link'&&!url) $('fileHelp').open=true;
    throw e;
  } finally {
    confirmation=null;loading(false);
  }
}
async function saveSettings(event) {
  event.preventDefault();
  if (busy) return;
  $('formError').hidden=true;
  try {
    const url=str($('api').value) ? endpoint($('api').value) : '';
    const secret=$('key').value;
    const query=url && new URL($('api').value).searchParams;
    const input=str($('sheet').value);
    const sheet=input||(query && query.get('action')==='trip' && query.get('id'));
    const id=sheet ? tripId(sheet) : '';
    if($('ods').files.length) return await directImport('file',id,url);
    if(input) return await directImport('link',id,url);
    if(editFile&&!id) throw Error('請重新選取 ODS 檔案來更新此行程。');
    if (!id && api===url && secret===key) {
      preferences();$('config').close();draw();return;
    }
    if (!url) throw Error('請先貼上 GAS 部署網址。想切回內建資料請按「使用範例」。');
    loading(true);
    const list=await request(url,secret);
    const extras=read('manual:'+url,[]);
    const last=url===api?trip?.id:read('last:'+url,'');
    const target=id||[...list.trips,...extras].find(t=>t.id===last)?.id||list.trips[0]?.id||extras[0]?.id;
    let data=null, err='';
    if (target) {
      try {data=await request(url,secret,target);}
      catch (e) {
        if (id || url===api) throw e;
        err=e.message; // 總控表可用，即使第一份行程失效仍可切換其他旅程。
      }
    }
    api=url;key=secret;
    write('session:'+api,key||null,true);
    entries=list.trips;notices=list.warnings||[];
    manual=extras.filter(t=>t.id!==id);
    if (id && !entries.some(t=>t.id===id)) manual.push({id,name:data.name,status:'手動匯入'});
    write('manual:'+api,manual);
    write('index:'+api,list);
    preferences();
    message=err;stale=false;
    page='timeline';
    if (data) storeTrip(data,false);
    else {useTrip(null);menu(target);}
    $('config').close();
    if (!err) toast(id?'已匯入行程':'已連接總控表');
  } catch (e) {
    showError(e);
  } finally {
    loading(false);
    if (!trip) draw();
  }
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
    view.innerHTML='<div class="empty">'+(busy?'正在讀取旅程…':'<h2>尚未載入行程</h2>請選擇旅程，或在設定中連接試算表。<br><button class="primary" data-action="settings">手動匯入與設定</button>')+'</div>';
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
  $('api').addEventListener('input',()=>{$('key').value='';importControls();});
  $('key').oninput=importControls;
  $('refresh').onclick=()=>sync('',true);
  $('options').onsubmit=saveSettings;
  $('sheet').oninput=()=>{editFile='';$('ods').value='';$('formError').hidden=true;importControls();};
  $('ods').onchange=()=>{$('formError').hidden=true;importControls();};
  $('googleConfirm').onclick=async()=>{
    if(busy) return;
    $('formError').hidden=true;
    try {
      const url=str($('api').value);
      await directImport('google',tripId($('sheet').value),url?endpoint(url):'');
    } catch(e) {showError(e);}
  };
  $('cancelConfirm').onclick=()=>confirmation?.abort();
  $('config').oncancel=event=>{if (busy) {event.preventDefault();confirmation?.abort();}};
  $('demo').onclick=()=>{
    if (busy) return;
    if (api) write('session:'+api,null,true);
    api=key=message='';stale=false;page='timeline';
    write('last:',samples[0].id);
    preferences();$('config').close();loadStored();
  };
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
      const item=localTrips()[+d.register];
      fillImport(item);
      try {
        if(!str($('api').value)) {
          $('api').focus();
          throw Error('請先填入上方的 GAS 網址，再按「匯入並同步」。');
        }
        const source=item.source==='google'&&!$('key').value?'google':'link';
        await directImport(source,tripId(item.id),endpoint($('api').value));
      } catch(e) {showError(e);}
    } else if ('edit' in d && !busy) {
      fillImport(imports[+d.edit]);
    } else if ('forget' in d && !busy) {
      const [removed]=imports.splice(+d.forget,1);
      write('imports',imports);
      write(importKey(removed.id),null);
      $('config').close();message='';stale=false;
      if(trip?.id===removed.id) {loadStored();sync();}
      else menu(trip?.id);
      toast('已移除此裝置上的行程副本');
    } else if ('remove' in d && !busy) {
      const [removed]=manual.splice(+d.remove,1);
      write('manual:'+api,manual);
      if (!entries.some(t=>t.id===removed.id)) write(cacheKey(removed.id),null);
      $('config').close();
      if (trip?.id===removed.id) {loadStored();sync();}
      else menu(trip?.id);
    }
  });
  window.addEventListener('resize',centerDate);
  window.addEventListener('offline',()=>{status();if (page==='map') draw();});
  window.addEventListener('online',()=>{if (page==='map') draw();sync();});
  loadStored();
  if (api||imported(trip?.id)) sync();
  if ('serviceWorker' in navigator && ['http:','https:'].includes(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(()=>toast('離線服務註冊失敗，請確認 HTTPS 與 sw.js。'));
  }
}
init();
