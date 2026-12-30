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
const gas=vm.createContext({
  PropertiesService:{getScriptProperties:()=>({getProperty:()=>null})},
  Session:{getActiveUser:()=>({getEmail:()=>'owner'}),getEffectiveUser:()=>({getEmail:()=>'owner'})},
  HtmlService:{createHtmlOutput:html=>({setTitle:()=>({addMetaTag:()=>html})})}
});
vm.runInContext(fs.readFileSync(path.join(root,'Code.gs'),'utf8'),gas);
async function main() {
  const browser=await chromium.launch(fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')?{channel:'chrome'}:{});
  try {
    const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    const requests=[],errors=[];
    let doc=ods(),confirmedHTML='';
    const authHost='https://test-script.googleusercontent.com/confirm';
    await ctx.route('**/*',async route=>{
      const req=route.request(),href=req.url(),url=new URL(href);
      requests.push(href);
      if(href.startsWith(home)) return route.fulfill({path:path.join(root,href.slice(home.length)||'index.html')});
      if(url.hostname==='docs.google.com'){
        assert.equal(req.headers().cookie,undefined);
        if(!href.includes(pub)) return route.fulfill({status:403,headers:{'access-control-allow-origin':'*'},body:'denied'});
        return route.fulfill({contentType:mime,body:doc,headers:{'access-control-allow-origin':'*'}});
      }
      if(href===authHost) return route.fulfill({contentType:'text/html; charset=utf-8',body:confirmedHTML});
      if(href.startsWith(api)) {
        if(url.searchParams.get('action')==='confirm') {
          const p=Object.fromEntries(url.searchParams);
          const remote=gas.doGet({parameter:p});
          const result={id:p.id,name:'2025 私人旅行',ok:true,days:[{title:'4/1',items:[{name:'私人晚餐'}]}]};
          const mock='<script>window.google={script:{run:{withSuccessHandler(cb){this.cb=cb;return this},withFailureHandler(){return this},importConfirmedTrip(){this.cb('+JSON.stringify(result)+')}}}}</script>';
          confirmedHTML=remote.replace('<body>','<body>'+mock);
          return route.fulfill({contentType:'text/html',body:'<iframe width="480" height="620" src="'+authHost+'"></iframe>'});
        }
        assert.equal(url.searchParams.get('action'),'list');
        return route.fulfill({json:{ok:true,trips:[]},headers:{'access-control-allow-origin':'*'}});
      }
      return route.abort();
    });
    const page=await ctx.newPage();
    page.setDefaultTimeout(5000);page.on('pageerror',e=>errors.push(e.message));
    await page.goto(home);
    await page.click('#settings');
    await page.fill('#sheet',sheet(pub));
    await page.fill('#importName','京都旅行');
    await page.screenshot({path:path.join(root,'.test-output/import.png')});
    await page.click('#save');
    await page.waitForSelector('#name:has-text("京都旅行")');
    assert.equal(await page.locator('[data-day]').count(),2);
    assert.equal(await page.innerText('.when'),'17:30');
    assert.match(await page.innerText('.total'),/2,400/);
    await page.click('.reserved .show');await page.keyboard.press('Escape');
    doc=ods('大阪');await page.click('#refresh');
    await page.waitForSelector('h3:has-text("大阪晚餐")');
    doc=Buffer.from('corrupt');await page.click('#refresh');
    await page.waitForSelector('#notice:has-text("保留")');
    assert.match(await page.innerText('h3'),/大阪/);
    await page.click('#settings');await page.fill('#sheet',sheet(priv));
    await page.click('#save');await page.waitForSelector('#formError');
    assert.match(await page.innerText('#formError'),/Google 帳號確認/);
    assert.match(await page.locator('#downloadSheet').getAttribute('href'),/export\?format=ods/);
    await page.fill('#api',api);
    const opened=page.waitForEvent('popup');
    await page.click('#googleConfirm');
    const popup=await opened;
    await popup.frameLocator('iframe').locator('#confirm').click();
    await page.waitForSelector('h3:has-text("私人晚餐")');
    await page.reload();await page.waitForSelector('h3:has-text("私人晚餐")');
    await page.click('#refresh');await page.waitForSelector('#config[open]');
    assert.equal(await page.inputValue('#sheet'),priv);
    await page.click('#config [data-close]');
    await page.click('#settings');await page.locator('#fileHelp summary').click();
    const local={name:'2024舊旅行.ods',mimeType:mime,buffer:ods('長崎')};
    await page.setInputFiles('#ods',local);
    await page.click('#save');await page.waitForSelector('h3:has-text("長崎晚餐")');
    await page.reload();await page.waitForSelector('#name:has-text("2024舊旅行")');
    assert.equal(await page.locator('#trips option').count(),4);
    await page.click('#settings');
    await page.locator('[data-forget]').last().click();
    await page.waitForFunction(()=>!document.querySelector('#refresh').disabled);
    assert.equal(await page.locator('#trips option').count(),3);
    assert(!requests.some(u=>u.includes('action=trip')));
    assert.deepEqual(errors,[]);
    console.log('PASS signed-out public ODS, multi-tab, re-sync, failure recovery, cross-origin confirmation, local file, reload and removal');
  } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
