// Browser import flows on synthetic origins. No credentials or external network traffic.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {deflateRawSync,crc32}=require('node:zlib');
const root=path.resolve(__dirname,'..');
const home='https://hungmaosong.github.io/trip/';
const api='https://script.google.com/macros/s/test/exec';
const pub='public'.repeat(6), priv='private'.repeat(6);
const sheet=id=>'https://docs.google.com/spreadsheets/d/'+id+'/edit?gid=0';
const mime='application/vnd.oasis.opendocument.spreadsheet';
function archive(xml) {
  const src=Buffer.from(xml),data=deflateRawSync(src),name=Buffer.from('content.xml');
  const head=Buffer.alloc(30),dir=Buffer.alloc(46),end=Buffer.alloc(22);
  head.writeUInt32LE(0x04034b50);head.writeUInt16LE(20,4);head.writeUInt16LE(8,8);
  head.writeUInt32LE(crc32(src),14);head.writeUInt32LE(data.length,18);
  head.writeUInt32LE(src.length,22);head.writeUInt16LE(name.length,26);
  dir.writeUInt32LE(0x02014b50);head.copy(dir,6,4,30);
  end.writeUInt32LE(0x06054b50);end.writeUInt16LE(1,8);end.writeUInt16LE(1,10);
  end.writeUInt32LE(dir.length+name.length,12);end.writeUInt32LE(head.length+name.length+data.length,16);
  return Buffer.concat([head,name,data,dir,name,end]);
}
const td=v=>'<table:table-cell><text:p>'+v+'</text:p></table:table-cell>';
const tr=v=>'<table:table-row>'+v+'</table:table-row>';
function ods(city='京都') {
  const tab=day=>'<table:table table:name="'+day+'">'+
    tr(['行程','交通','備註','費用','時間','座標','Google Maps 連結'].map(td).join(''))+
    tr(td(city+'晚餐')+'<table:table-cell table:number-columns-repeated="1"/>'+td('預約1730')+td('¥2,400')+
      '<table:table-cell office:time-value="PT17H30M00S"/>'+td('34.1,135.2')+td('<text:a xlink:href="https://maps.app.goo.gl/id">導航</text:a>'))+
    '<table:table-row table:number-rows-repeated="1048574"><table:table-cell table:number-columns-repeated="1024"/></table:table-row></table:table>';
  return archive('<office:document-content xmlns:table="urn:test" xmlns:office="urn:o" xmlns:text="urn:t" xmlns:xlink="urn:x">'+
    tab('1/14(三)')+tab('1/15(四)')+'</office:document-content>');
}
const master='master'.repeat(6);
const fileBooks=new Map();
const table=[['狀態','試算表ID或網址','行程名稱']];
const values=rows=>({getDisplayValues:()=>rows.map(row=>[...row])});
let locked=false,allowWrite=true,flushes=0;
const indexSheet={getDataRange:()=>values(table),getLastColumn:()=>3,appendRow(row) {
  assert(locked);
  if(!allowWrite) throw Error('no edit permission');
  table.push(Array.from(row));
}};
const gas=vm.createContext({
  PropertiesService:{getScriptProperties:()=>({getProperty:key=>key==='MASTER_SHEET_ID'?master:''})},
  ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({setMimeType:()=>JSON.parse(text)})},
  LockService:{getScriptLock:()=>({tryLock(){assert(!locked);locked=true;return true;},releaseLock(){locked=false;}})},
  UrlFetchApp:{fetch:href=>({getResponseCode:()=>href.includes(priv)?403:200,getHeaders:()=>({'Content-Type':'text/csv; charset=utf-8'})})},
  SpreadsheetApp:{
    flush(){if(locked)flushes++;},
    create(name) {
      const id='file-sheet-from-import-'+fileBooks.size, tabs=[];
      function insertSheet(title) {
        let data=[];
        const tab={
          getName:()=>title,setName(t){title=t;return this;},getDataRange:()=>values(data),getMaxRows:()=>1000,
          getRange:(r,c,n)=>({
            setNumberFormat(fmt){assert.equal(fmt,'@');return this;},
            setValues(rows){data=rows;},
            getRichTextValues(){return Array.from({length:n},()=>[null]);}
          })
        };
        tabs.push(tab);return tab;
      }
      insertSheet('Sheet1');
      const book={getName:()=>name,getSheets:()=>tabs,getId:()=>id,insertSheet};
      fileBooks.set(id,book);
      return book;
    },
    openById(id){
      if(id===master)return {getSheets:()=>[indexSheet]};
      if(fileBooks.has(id))return fileBooks.get(id);
      const name=id===priv?'2025 私人旅行':'公開旅行';
      return {getName:()=>name,getSheets:()=>[{
        getName:()=>'1/14(三)',
        getDataRange:()=>values([['行程','時間','交通','費用','日期','備註'],[id===priv?'私人晚餐':'公開晚餐','18:00','','3600','2026/1/14','預約']])
      }]};
    }
  },
  Session:{getActiveUser:()=>({getEmail:()=>'owner'}),getEffectiveUser:()=>({getEmail:()=>'owner'})},
  HtmlService:{createHtmlOutput:html=>({setTitle:()=>({addMetaTag:()=>html})})}
});
vm.runInContext(fs.readFileSync(path.join(root,'Code.gs'),'utf8'),gas);
async function main() {
  const browser=await chromium.launch(fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')?{channel:'chrome'}:{});
  try {
    const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    const requests=[],errors=[];
    let confirmedHTML='';
    const authHost='https://test-script.googleusercontent.com/confirm';
    const serve=async route=>{
      const req=route.request(),href=req.url(),url=new URL(href);
      requests.push(href);
      if(href===home) {
        const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/name="trip-api" content="[^"]*"/,'name="trip-api" content="'+api+'"');
        return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
      }
      if(href.startsWith(home)) return route.fulfill({path:path.join(root,href.slice(home.length))});
      if(href===authHost) return route.fulfill({contentType:'text/html; charset=utf-8',body:confirmedHTML});
      if(href===authHost+'/invoke') {
        const {method,args}=req.postDataJSON();
        assert(['importConfirmedTrip','importConfirmedFile'].includes(method));
        return route.fulfill({json:gas[method](...args)});
      }
      if(href.startsWith(api)) {
        if(url.searchParams.get('action')==='confirm') {
          const p=Object.fromEntries(url.searchParams);
          const remote=gas.doGet({parameter:p});
          const mock=`<script>window.google={script:{run:{
            withSuccessHandler(cb){this.cb=cb;return this},withFailureHandler(){return this},
            call(method,args){fetch('/confirm/invoke',{method:'POST',body:JSON.stringify({method,args})}).then(r=>r.json()).then(this.cb)},
            importConfirmedTrip(...a){this.call('importConfirmedTrip',a)},
            importConfirmedFile(...a){this.call('importConfirmedFile',a)}
          }}}</script>`;
          confirmedHTML=remote.replace('<body>','<body>'+mock);
          return route.fulfill({contentType:'text/html',body:'<iframe width="480" height="620" src="'+authHost+'"></iframe>'});
        }
        const e={parameter:Object.fromEntries(url.searchParams),postData:{contents:req.postData()}};
        const json=req.method()==='POST'?gas.doPost(e):gas.doGet(e);
        return route.fulfill({json,headers:{'access-control-allow-origin':'*'}});
      }
      return route.abort();
    };
    await ctx.route('**/*',serve);
    const page=await ctx.newPage();
    page.setDefaultTimeout(5000);page.on('pageerror',e=>errors.push(e.message));
    const prefix='tabi:1:/trip/:';
    await page.goto(home);
    await page.waitForSelector('.empty:has-text("總控表還沒有行程")');
    await page.evaluate(({prefix,pub})=>{
      localStorage.setItem(prefix+'preferences',JSON.stringify({api:'https://example.test/old',rate:0.21,theme:'system'}));
      localStorage.setItem(prefix+'imports',JSON.stringify([{id:pub,name:'京都旅行',source:'link'}]));
      localStorage.setItem(prefix+'last',JSON.stringify(pub));
    },{prefix,pub});
    await page.reload();
    await page.waitForSelector('.empty:has-text("總控表還沒有行程")');
    assert.equal(await page.locator('#trips option').count(),2);
    assert.equal(await page.locator('#api,#demo').count(),0);
    await page.click('#settings');
    await page.fill('#sheet',sheet(priv));
    await page.screenshot({path:path.join(root,'.test-output/import.png')});
    await page.click('#save');
    await page.waitForSelector('#formError:has-text("帳號確認")');
    assert.equal(table.length,1);
    const opened=page.waitForEvent('popup');
    await page.click('#googleConfirm');
    const popup=await opened;
    await popup.frameLocator('iframe').locator('#confirm').click();
    await page.waitForSelector('h3:has-text("私人晚餐")');
    assert.deepEqual(table[1],['規劃中',sheet(priv).split('?')[0],'2025 私人旅行']);
    await page.reload();await page.waitForSelector('h3:has-text("私人晚餐")');
    await page.click('#settings');
    await page.screenshot({path:path.join(root,'.test-output/register.png')});
    await page.click('[data-register]');
    await page.waitForSelector('h3:has-text("公開晚餐")');
    assert.deepEqual(table[2],['規劃中',sheet(pub).split('?')[0],'京都旅行']);
    await page.click('#settings');
    assert.equal(await page.locator('[data-register]').count(),0);
    await page.fill('#sheet',sheet(pub));
    await page.fill('#importName','不覆寫');
    await page.selectOption('#importStatus','已完成');
    await page.click('#save');
    await page.waitForSelector('#toast:has-text("已在總控表")');
    assert.equal(table.length,3);
    assert.equal(table[2][2],'京都旅行');
    assert.equal(table[2][0],'規劃中');
    await page.click('#settings');
    const other='other'.repeat(6);
    await page.fill('#sheet',sheet(other));
    await page.selectOption('#importStatus','已完成');
    await page.screenshot({path:path.join(root,'.test-output/register-new.png')});
    allowWrite=false;
    await page.click('#save');
    await page.waitForSelector('#formError:has-text("編輯權限")');
    assert(!locked);
    assert.equal(table.length,3);
    assert.equal(await page.locator('#trips option').count(),3);
    assert.equal(await page.evaluate(prefix=>JSON.parse(localStorage.getItem(prefix+'imports')||'[]').length,prefix),0);
    allowWrite=true;
    await page.click('#save');
    await page.waitForSelector('#name:has-text("公開旅行")');
    assert.deepEqual(table[3],['已完成',sheet(other).split('?')[0],'公開旅行']);
    assert.equal(flushes,3);
    const second=await browser.newContext({serviceWorkers:'block'});
    await second.route('**/*',serve);
    const phone=await second.newPage();
    phone.setDefaultTimeout(5000);
    await phone.goto(home);
    await phone.waitForSelector('h3:has-text("私人晚餐")');
    await phone.selectOption('#trips',pub);
    await phone.waitForSelector('#name:has-text("京都旅行")');
    assert.equal(await phone.locator('#trips option').count(),4);
    await page.click('#settings');await page.locator('#fileHelp summary').click();
    const local={name:'2024舊旅行.ods',mimeType:mime,buffer:ods('長崎')};
    await page.setInputFiles('#ods',local);
    await page.selectOption('#importStatus','進行中');
    const newPopup=page.waitForEvent('popup');
    await page.click('#save');
    const owner=await newPopup;
    assert.equal(fileBooks.size,0);
    await owner.frameLocator('iframe').locator('#confirm').click();
    await page.waitForSelector('h3:has-text("長崎晚餐")');
    assert.equal(fileBooks.size,1);
    assert.equal(table.length,5);
    assert.equal(table[4][0],'進行中');
    assert.equal(table[4][2],'2024舊旅行');
    assert.equal(await page.locator('[data-day]').count(),2);
    assert.equal(await page.innerText('.when'),'17:30');
    assert.match(await page.innerText('.total'),/2,400/);
    await page.click('.reserved .show');await page.keyboard.press('Escape');
    await phone.click('#refresh');
    await phone.waitForFunction(()=>document.querySelectorAll('#trips option').length===5);
    assert.equal(await phone.inputValue('#trips'),pub);
    for(const device of [phone,page]) {
      await device.reload();
      await device.waitForSelector('#name:has-text("2024舊旅行")');
      await device.waitForFunction(()=>!document.querySelector('#refresh').disabled);
      assert.equal(await device.locator('#trips option').count(),5);
      assert.match(await device.innerText('h3'),/長崎/);
      assert.deepEqual(await device.locator('#trips option').allTextContents(),
        [...table.slice(1).map(([status,,name])=>name+' · '+status),'＋ 手動匯入與設定']);
      assert.equal(await device.evaluate(prefix=>JSON.parse(localStorage.getItem(prefix+'imports')||'[]').length,prefix),0);
    }
    await second.close();
    await page.click('#settings');await page.locator('#fileHelp summary').click();
    await page.setInputFiles('#ods',{...local,buffer:Buffer.from('corrupt')});
    const invalidPopup=page.waitForEvent('popup');
    await page.click('#save');
    await (await invalidPopup).frameLocator('iframe').locator('#confirm').click();
    await page.waitForSelector('#formError:has-text("無法讀取")');
    assert.equal(table.length,5);
    assert.equal(fileBooks.size,1);
    await page.click('#cancel');
    await page.evaluate(prefix=>{
      const old={id:'file:legacy',source:'file',name:'舊檔行程'};
      localStorage.setItem(prefix+'imports',JSON.stringify([old]));
      localStorage.setItem(prefix+'import:'+old.id,JSON.stringify({data:{...old,days:[{title:'5/1',items:[{name:'小樽',time:'0840'}]}]}}));
    },prefix);
    await page.click('#settings');
    const oldPopup=page.waitForEvent('popup');
    await page.click('[data-register]');
    await (await oldPopup).frameLocator('iframe').locator('#confirm').click();
    await page.waitForSelector('h3:has-text("小樽")');
    assert.equal(await page.innerText('.when'),'08:40');
    assert.equal(await page.evaluate(prefix=>localStorage.getItem(prefix+'import:file:legacy'),prefix),null);
    assert.equal(table.length,6);
    assert.equal(fileBooks.size,2);
    table.splice(1);
    await page.click('#refresh');
    await page.waitForSelector('.empty:has-text("總控表還沒有行程")');
    assert.equal(await page.locator('#trips option').count(),2);
    assert(requests.some(u=>u.includes('action=register')));
    assert(!requests.some(u=>u.startsWith('https://docs.google.com')||u.startsWith('https://example.test')));
    assert.deepEqual(errors,[]);
    console.log('PASS master-only writes, locks, owner confirmation, deduplication, migration, write failure, shared ODS, two devices and empty index');
  } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
