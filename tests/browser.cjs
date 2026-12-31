// Local integration tests. Requires Node + Playwright and Chrome or Chromium.
const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const root=path.resolve(__dirname,'..');
const api='https://script.google.com/macros/s/testDeployment/exec';
const [kansai,tohoku]=require('./fixtures.cjs');
const output=path.join(root,'.test-output');
fs.mkdirSync(output,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  const p=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,p.slice('/trip/'.length)||'index.html');
  const type=mime[path.extname(file)];
  if(!p.startsWith('/trip/')||!file.startsWith(root+path.sep)||!type||!fs.existsSync(file)){
    res.writeHead(404).end();return;
  }
  res.writeHead(200,{'Content-Type':type});
  if(type.startsWith('text/html')) return res.end(fs.readFileSync(file,'utf8').replace(/name="trip-api" content="[^"]*"/,'name="trip-api" content="'+api+'"'));
  fs.createReadStream(file).pipe(res);
});
async function test(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/trip/';
  const options=fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')?{channel:'chrome'}:{};
  const browser=await chromium.launch({headless:true,...options});
  try {
    const ctx=await browser.newContext({viewport:{width:1440,height:960},locale:'zh-TW',colorScheme:'light'});
    const page=await ctx.newPage();
    await page.clock.install({time:new Date('2026-12-30T12:00:00Z')});
    page.setDefaultTimeout(5000);
    const errors=[];
    page.on('pageerror',err=>{errors.push(err.message);console.error(err);});
    const shot=name=>page.screenshot({path:path.join(output,name+'.png')});
    const a='a'.repeat(30),b='b'.repeat(30),c='c'.repeat(30);
    const trips=[tohoku,kansai,{id:a,name:'測試 A',status:'已完成'},{id:b,name:'測試 B'}];
    let calls=0,fail=false;
    const days=[{title:'1/14(三)',items:[
      {time:'0840',name:'<img src=x onerror=alert(1)> 機場',cost:'¥2,400',coords:'33,135',note:'機票'},
      {time:'0845~0915',name:'CHECK IN',cost:'1500',note:'【預約1730】<script>bad</script>',coords:'33.1,135.1'},
      {time:'0900',name:'鳥貴族',cost:'另計',maps:'javascript:alert(1)'}
    ]},{title:'1/15(四)',items:[]}];
    await ctx.route('https://script.google.com/**',async route=>{
      calls++;
      const req=route.request();
      const body=req.postData()?JSON.parse(req.postData()):{};
      const id=new URL(req.url()).searchParams.get('id')||body.id;
      assert(req.url().startsWith(api));
      const match=trips.find(t=>t.id===id);
      const data=fail?{ok:false,message:'無法讀取'}:id?{ok:true,id,name:match?.name||'匯入行程',days:match?.days||days}:
        {ok:true,trips:trips.map(({id,name,status})=>({id,name,status}))};
      if(body.id) {
        trips.push({id,name:data.name,status:body.status});
        data.created=true;data.index={ok:true,trips};
      }
      await new Promise(resolve=>setTimeout(resolve,100));
      await route.fulfill({json:data,headers:{'Access-Control-Allow-Origin':'*'}});
    });
    if(!process.env.LIVE_MAP) await ctx.route('https://tile.openstreetmap.org/**',route=>route.abort());
    await page.goto(url);
    await page.waitForSelector('.stop');
    assert.equal(calls,2);
    assert.equal(await page.inputValue('#trips'),kansai.id);
    await page.evaluate(()=>navigator.serviceWorker.ready);
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    const install=await page.evaluate(async()=>{
      const manifest=await (await fetch('./manifest.json')).json();
      return Promise.all(manifest.icons.map(async i=>[i.sizes,!!(await caches.match(new URL(i.src,location.href)))]));
    });
    assert(install.every(([,ok])=>ok));
    await shot('desktop');
    for (const width of [320,375,390,430,620,768,1024]){
      await page.setViewportSize({width,height:844});
      await page.waitForTimeout(100);
      assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),'overflow at '+width);
      if([320,390,768].includes(width))await shot('mobile'+width);
    }
    await page.setViewportSize({width:390,height:844});
    await page.click('#theme');await page.waitForTimeout(300);await shot('dark');
    await page.click('#theme');
    await page.click('#dates button:nth-child(2)');
    assert.match(await page.innerText('.danger'),/5 分鐘/);
    await page.click('[data-view="map"]');
    assert.equal(await page.locator('.pin').count(),4);
    assert(await page.locator('.leaflet-overlay-pane svg').evaluate(el=>el.clientWidth>300));
    assert.equal(await page.locator('.leaflet-overlay-pane path').getAttribute('stroke-dasharray'),'7 9');
    await page.waitForTimeout(400);
    if(process.env.LIVE_MAP) {
      await page.waitForSelector('img.leaflet-tile-loaded');
      await page.waitForLoadState('networkidle');
      assert(await page.locator('img.leaflet-tile-loaded').first().evaluate(img=>img.naturalWidth>0 && getComputedStyle(img).opacity==='1'));
    }
    await shot('route');
    await page.locator('.pin').first().click({force:true});
    await page.waitForSelector('.leaflet-popup');
    await page.waitForTimeout(350);
    await shot('map');
    await page.click('[data-view="summary"]');
    await shot('summary');
    await page.locator('.show').first().click();
    await page.waitForSelector('#showCard[open]');
    await shot('show');
    await page.click('#showCard [data-close]');
    await page.selectOption('#trips',tohoku.id);
    await page.waitForSelector('#name:has-text("東北")');
    assert.match(await page.innerText('.danger'),/重疊 10/);
    await page.clock.setSystemTime(new Date('2026-04-03T12:00:00'));
    await page.selectOption('#trips',kansai.id);
    await page.waitForFunction(()=>!document.querySelector('#refresh').disabled);
    assert.match(await page.innerText('#dates [aria-pressed=true]'),/4\/3/);
    await page.click('.total');
    await page.fill('#rate','0.2');
    await page.click('#save');
    assert.match(await page.innerText('.total'),/NT\$588/);
    await page.click('#settings');
    await shot('settings');
    assert.equal(await page.locator('#api,#demo').count(),0);
    assert(await page.isDisabled('#ods')); // already deployed GAS without file support
    await page.click('#cancel');
    await page.selectOption('#trips',a);
    await page.waitForSelector('#name:has-text("測試 A")');
    const before=calls;
    await page.evaluate(()=>{document.querySelector('#refresh').click();document.querySelector('#refresh').click();});
    await page.waitForFunction(()=>!document.querySelector('#refresh').disabled);
    assert.equal(calls,before+2);
    fail=true;
    await page.click('#refresh');
    await page.waitForSelector('#notice:has-text("最近一次同步")');
    fail=false;
    assert.match(await page.innerText('.total'),/3,900/);
    assert.equal(await page.locator('.danger').count(),2);
    assert.equal(await page.locator('h3 img,.card script').count(),0);
    assert.match(await page.locator('.nav-link').last().getAttribute('href'),/^https:\/\/www.google.com\/maps\/search/);
    await page.locator('.reserved .show').click();
    assert.equal(await page.innerText('#japanese strong'),'17:30');
    await page.keyboard.press('Escape');
    await page.click('#dates button:nth-child(2)');
    await page.waitForSelector('.empty');
    await ctx.setOffline(true);
    await page.selectOption('#trips',b);
    assert.match(await page.innerText('#notice'),/還沒有快取/);
    await ctx.setOffline(false);
    await page.waitForTimeout(350);
    await page.selectOption('#trips',b);
    await page.waitForSelector('#name:has-text("測試 B")');
    await page.click('#settings');
    await page.fill('#sheet','https://docs.google.com/spreadsheets/d/'+c+'/edit#gid=0');
    await page.click('#save');
    await page.waitForSelector('#name:has-text("匯入行程")');
    await ctx.setOffline(true);
    await page.reload();
    await page.waitForSelector('#name:has-text("關西")');
    await page.selectOption('#trips',c);
    await page.waitForSelector('#name:has-text("匯入行程")');
    assert.match(await page.innerText('#status'),/離線模式.*最後更新/);
    await page.selectOption('#trips',a);
    await page.waitForSelector('#name:has-text("測試 A")');
    await page.click('[data-view="summary"]');
    assert.equal(await page.locator('.bookings .card').count(),2);
    await page.click('[data-view="map"]');
    assert.equal(await page.locator('.pin').count(),2);
    await ctx.setOffline(false);
    await page.waitForFunction(()=>!document.querySelector('#refresh').disabled);
    assert.deepEqual(errors,[]);
    console.log('PASS shared startup, layouts, timeline, map, bookings, cache, offline, XSS escaping');
  } finally {await browser.close();}
}
test().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
