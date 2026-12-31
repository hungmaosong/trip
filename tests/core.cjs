// No npm packages required. Exercise the real Apps Script file against a Sheets mock
// and the browser's pure formatting/data functions without a connected account.
'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const source=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const master='M'.repeat(28), listed='A'.repeat(28), hidden='B'.repeat(28);
const sheetURL=id=>'https://docs.google.com/spreadsheets/d/'+id+'/edit?gid=12#gid=12';
const props={MASTER_SHEET_ID:sheetURL(master)};
const sheet=(name,values)=>({
  getName:()=>name,getDataRange:()=>({getDisplayValues:()=>values.map(row=>[...row])}),
  getRange:(r,c,n)=>({getRichTextValues:()=>Array.from({length:n},()=>[{getLinkUrl:()=>'https://maps.app.goo.gl/abc'}])})
});
const idx=sheet('Index',[
  ['行程名稱','試算表 ID 或網址','狀態'],
  ['2026 關西自由行',sheetURL(listed),'規劃中'],['重複',listed,''],['','bad',''],['','','']
]);
const day=sheet('1/14(三)',[
  ['以前的旅行手帳'],
  ['行程','交通','費用','時間','日期','備註','座標','Google Maps 連結'],
  ['機場','IT210','¥2,400','0840','2026/1/14','','34,135','地圖'],
  ['午餐','步行','1,100','1130~1230','','預約','', ''],
  ['','','','','','','',''],
  ['','','','1150','','','','']
]);
const book=(name,sheets)=>({getName:()=>name,getSheets:()=>sheets});
const books={
  [master]:book('總控',[idx]),
  [listed]:book('A',[day,sheet('空白',[['']]),sheet('1/15(四)',[['行程']])]),
  [hidden]:book('手動行程',[day])
};
const opened=[];
let active='';
const owner='account@example.test';
const context=vm.createContext({
  Session:{getActiveUser:()=>({getEmail:()=>active}),getEffectiveUser:()=>({getEmail:()=>owner})},
  PropertiesService:{getScriptProperties:()=>({getProperty:key=>props[key]||null})},
  ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({setMimeType:()=>JSON.parse(text)})},
  SpreadsheetApp:{openById(id){opened.push(id); if (!books[id]) throw Error('private: '+id);return books[id];}}
});
vm.runInContext(source('Code.gs'),context);
const get=(action,id)=>context.doGet({parameter:{action,id}});
const post=(action,id,key)=>context.doPost({parameter:{action,id},postData:{contents:JSON.stringify({key})}});
const result=get('list');
assert.deepEqual(result.trips,[{id:listed,name:'2026 關西自由行',status:'規劃中'}]);
assert.equal(result.warnings.length,2);
assert.equal(get('trip',hidden).code,'NOT_LISTED');
assert.equal(get('register',hidden).code,'METHOD');
const register=(id,key)=>context.doPost({parameter:{action:'register'},postData:{contents:JSON.stringify({id,key})}});
assert.equal(register(master).code,'ID');
assert.equal(register('invalid').code,'ID');
assert.equal(register(hidden).code,'CONFIRM_REQUIRED');
assert(!opened.includes(hidden));
assert.equal(get('trip',master).code,'ID');
assert.equal(get('trip','bad').code,'ID');
assert.equal(get('unknown').code,'ACTION');
const data=get('trip',sheetURL(listed));
assert.equal(data.days.length,2);
assert.equal(data.days[0].items.length,2);
assert.equal(data.days[0].items[1].date,'2026/1/14');
assert.equal(data.days[0].items[0].time,'0840');
assert.equal(data.days[0].items[0].maps,'https://maps.app.goo.gl/abc');
assert.equal(data.warnings.length,3);
assert.equal(context.importConfirmedTrip(hidden).ok,false);
active='another@example.test';
assert.equal(context.importConfirmedTrip(hidden).ok,false);
assert(!opened.includes(hidden));
active=owner;
assert.equal(context.importConfirmedTrip(master).ok,false);
assert.equal(context.importConfirmedTrip(hidden).ok,false);
assert.equal(result.fileUpload,true);
assert.equal(context.importConfirmedFile({days:[]}).ok,false);
assert.equal(context.plainText_(' =1+2'),"'=1+2");
assert.equal(context.plainText_('0840'),'0840');
assert.equal(get('trip',hidden).code,'NOT_LISTED');
props.TRIP_KEY='example-for-mocked-testing-only';
assert.equal(context.importConfirmedFile({days:[{title:'1/1',items:[{name:'A'}]}]}).ok,false);
assert.equal(context.importConfirmedTrip(hidden).ok,false);
assert.equal(get('list').code,'LOCKED');
assert.equal(register(hidden,'incorrect').code,'LOCKED');
assert.equal(post('trip',hidden,'wrong').code,'LOCKED');
assert.equal(post('trip',hidden,props.TRIP_KEY).name,'手動行程');
books[hidden]=book('B',[sheet('notes',[['notes']])]);
assert.match(post('trip',hidden,props.TRIP_KEY).message,/找不到/);
assert(!post('trip','z'.repeat(22),props.TRIP_KEY).message.includes('zz'));
assert.equal(context.doPost({postData:{contents:'invalid'}}).code,'BAD_BODY');
console.log('PASS GAS list/trip, allowlist, private mode, errors, column order, rich links');

const scope=vm.createContext({URL,Date,location:new URL('https://example.org/trip/')});
vm.runInContext(source('app.js').split('const config=read(')[0],scope);
const {parseTime,gapMinutes,amount,coordinates,category,prepare}=scope;
const gap=(a,b)=>gapMinutes(parseTime(a),parseTime(b));
assert.equal(parseTime('840').label,'08:40');
assert.equal(parseTime('08:40:00').label,'08:40');
assert.equal(parseTime('下午 5:30:00').label,'17:30');
assert.equal(parseTime('12:10 AM').label,'00:10');
assert.equal(gap('０８４０','09:00'),20);
assert.equal(gap('1730~1930','19:39'),9);
assert.equal(gap('1730～1930','19:20'),-10);
assert.equal(gap('1730～1930','19:30'),0);
assert.equal(gap('2330~0030','0100'),30);
assert.equal(gap('23:50','00:20'),30);
assert.equal(gap('2560','11:00'),null);
assert.equal(gap('','1730'),null);
assert.equal(amount('￥ 1,300'),1300);
assert.equal(amount('免費'),0);
assert.equal(amount('2,300円'),2300);
assert.equal(amount('飯店 2 晚'),null);
assert.equal(amount('NT$ 250'),null);
assert.equal(coordinates('91,121'),null);
assert.equal(coordinates('34.1，135.2').join(','),'34.1,135.2');
assert.equal(category('搭飛機','IT 201'),'flight');
assert.equal(category('鳥貴族','JR'),'meal');
assert.equal(category('check-in',''),'hotel');
assert.equal(category('PARCO','步行'),'shop');
assert.equal(category('海岸',''),'place');
const trip=prepare(data);
assert.equal(trip.days[0].total,3500);
assert.equal(trip.days[0].items[1].reserved,true);
assert.equal(trip.days[0].date.getFullYear(),2026);
const next=prepare({name:'2026 冬天',days:[{title:'12/31(四)',items:[]},{title:'1/1(五)',items:[]}]});
assert.equal(next.days[1].date.getFullYear(),2027);
assert.throws(()=>prepare({days:[]}),/找不到/);
console.log('PASS time intervals, money, coordinates, categories, dates and year rollover');
