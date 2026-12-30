'use strict';

// 只向 Google 要求指定文件。公開連結不夾帶 Cookie，私人檔不透過公開 API 代理。
const SheetImport = (() => {
  const MAX_FILE = 12 * 1024 * 1024;
  const MAX_XML = 24 * 1024 * 1024;
  const exportURL = id => 'https://docs.google.com/spreadsheets/d/'+encodeURIComponent(id)+'/export?format=ods';
  const oversize = () => Error('試算表過大，請改用總控表載入。');
  const invalid = () => Error('無法讀取這份檔案，請選擇從 Google 試算表下載的 .ods 檔。');

  async function limited(stream,limit) {
    const reader=stream.getReader();
    let size=0;
    const chunks=[];
    try {
      while (true) {
        const part=await reader.read();
        if (part.done) break;
        size+=part.value.byteLength;
        if (size>limit) {await reader.cancel();throw oversize();}
        chunks.push(part.value);
      }
    } finally {reader.releaseLock();}
    return new Blob(chunks);
  }

  // ODS 是 ZIP 封裝。只讀取 content.xml，忽略縮圖、程式碼及外部資源。
  async function content(file) {
    if (file.size>MAX_FILE) throw oversize();
    const data=new DataView(await file.arrayBuffer());
    const u16=p=>data.getUint16(p,true), u32=p=>data.getUint32(p,true);
    let end=data.byteLength-22;
    while(end>=0 && end>=data.byteLength-65557 && u32(end)!==0x06054b50) end--;
    if(end<0 || end<data.byteLength-65557 || u16(end+4)!==0) throw invalid();
    let pos=u32(end+16);
    for(let n=0;n<u16(end+10);n++) {
      if(pos+46>end || u32(pos)!==0x02014b50) throw invalid();
      const nameLen=u16(pos+28), next=pos+46+nameLen+u16(pos+30)+u16(pos+32);
      if(next>end) throw invalid();
      const name=new TextDecoder().decode(new Uint8Array(data.buffer,pos+46,nameLen));
      if(name==='content.xml') {
        const method=u16(pos+10), compressed=u32(pos+20), size=u32(pos+24), start=u32(pos+42);
        if(size>MAX_XML) throw oversize();
        if(start+30>pos || u32(start)!==0x04034b50 || u16(pos+8)&1) throw invalid();
        const offset=start+30+u16(start+26)+u16(start+28);
        if(offset+compressed>pos) throw invalid();
        let part=file.slice(offset,offset+compressed);
        if(method===8) {
          if (!window.DecompressionStream) throw Error('這個瀏覽器無法解壓縮 ODS，請更新瀏覽器後重試。');
          const stream=part.stream().pipeThrough(new DecompressionStream('deflate-raw'));
          part=await limited(stream,MAX_XML);
        } else if(method!==0) throw invalid();
        if(part.size!==size) throw invalid();
        return part.text();
      }
      pos=next;
    }
    throw invalid();
  }
  function cellText(cell,field) {
    if (!cell) return '';
    if(field==='maps') {
      const a=cell.getElementsByTagName('text:a')[0];
      if(a?.getAttribute('xlink:href')) return a.getAttribute('xlink:href');
    }
    if(field==='date' && cell.hasAttribute('office:date-value')) return cell.getAttribute('office:date-value').split('T')[0];
    if(field==='time') {
      const t=cell.getAttribute('office:time-value')?.match(/^PT(?:(\d+)H)?(?:(\d+)M)?/);
      if(t) return String(+(t[1]||0)).padStart(2,'0')+':'+String(+(t[2]||0)).padStart(2,'0');
    }
    const paragraphs=Array.from(cell.children).filter(c=>c.localName==='p');
    return paragraphs.map(p=>p.textContent).join('\n').trim() || cell.getAttribute('office:string-value') || cell.getAttribute('office:value') || '';
  }
  function cells(row) {
    const result=[];
    for (const el of row.children) {
      if(!['table-cell','covered-table-cell'].includes(el.localName)) continue;
      const repeat=Math.min(128-result.length,Number(el.getAttribute('table:number-columns-repeated'))||1);
      for(let j=0;j<repeat;j++) result.push(el);
      if(result.length===128) break;
    }
    return result;
  }
  function parse(xml,id,name) {
    if(/<!DOCTYPE|<!ENTITY/i.test(xml)) throw invalid();
    const doc=new DOMParser().parseFromString(xml,'application/xml');
    if(doc.querySelector('parsererror')) throw invalid();
    const fields={date:'日期',time:'時間',name:'行程',transport:'交通',cost:'費用',note:'備註',coords:'座標',maps:'GoogleMaps連結'};
    const days=[],warnings=[];
    let count=0;
    for(const table of doc.getElementsByTagName('table:table')) {
      const title=table.getAttribute('table:name')||'未命名分頁';
      let indices=null, date='', rowNo=0;
      const items=[];
      for(const row of table.getElementsByTagName('table:table-row')) {
        const repeated=Math.max(1,Number(row.getAttribute('table:number-rows-repeated'))||1);
        rowNo+=repeated;
        const values=cells(row);
        if(!indices) {
          const header=values.map(c=>cellText(c).replace(/\s/g,''));
          if(header.includes('行程')) {
            indices=Object.fromEntries(Object.entries(fields).map(([field,key])=>[field,header.indexOf(key)]));
          } else if(rowNo>30) break;
          continue;
        }
        const item={};
        for(const [k,index] of Object.entries(indices)) item[k]=cellText(values[index],k);
        date=date||item.date;
        if(!item.name) {
          if(Object.values(item).some(Boolean)) warnings.push('「'+title+'」第 '+(rowNo-repeated+1)+' 列行程空白，已略過。');
          continue;
        }
        item.date=item.date||date||title;
        count+=repeated;
        if(count>10000 || !Number.isSafeInteger(repeated) || (JSON.stringify(item).length*repeated)>MAX_XML) throw oversize();
        for(let i=0;i<repeated;i++) items.push(item);
      }
      if(indices) days.push({title,date:date||title,items});
      else warnings.push('「'+title+'」找不到「行程」欄，已略過。');
    }
    if(!days.length) throw Error('已讀到文件，但找不到含「行程」欄的分頁。請確認你貼的是行程表。');
    const first=days.find(d=>d.items.length)?.items[0];
    return {id,name:name||first?.name||days[0].title,days,warnings,status:'手動匯入'};
  }
  async function fromFile(file,id,name) {
    let xml;
    try {xml=await content(file);}
    catch(e) {if(e instanceof TypeError || e instanceof RangeError) throw invalid();throw e;}
    return parse(xml,id,name||file.name?.replace(/\.ods$/i,''));
  }
  async function fromLink(id,name) {
    if(!navigator.onLine) throw Error('目前離線，請選取已下載的 ODS 檔，或連線後再貼網址。');
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),18000);
    let file;
    try {
      const response=await fetch(exportURL(id),{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
      if(!response.ok || !response.body || /text\/html/i.test(response.headers.get('Content-Type')||'')) throw Error();
      file=await limited(response.body,MAX_FILE);
    } catch(e) {
      if(e.message===oversize().message) throw e;
      throw Error(controller.signal.aborted?'Google 回應逾時，請稍後重試。':'無法公開讀取。若這是私人行程，請點「Google 帳號確認」或下載 ODS 後選取檔案。');
    } finally {clearTimeout(timer);}
    return fromFile(file,id,name);
  }

  // 只有使用者點擊按鈕才開啟 Google 的確認頁。僅接收該視窗本次要求的試算表。
  function confirmGoogle(url,id,signal,options) {
    const u=new URL(url), nonce=crypto.randomUUID();
    u.search=new URLSearchParams({action:'confirm',id,nonce,register:'1',name:options.name,status:options.status});
    const popup=window.open(u.href,'_blank','popup,width=520,height=640');
    if(!popup) throw Error('瀏覽器擋住了確認視窗，請允許彈出式視窗或改用 ODS 匯入。');
    return new Promise((resolve,reject)=>{
      function finish(error,result) {
        clearTimeout(timer);clearInterval(checkClosed);
        window.removeEventListener('message',receive);
        signal.removeEventListener('abort',cancel);
        try {popup.close();} catch {}
        if(error) reject(Error(error));else resolve(result);
      }
      const cancel=()=>finish('已取消確認，原有行程已保留。');
      const timer=setTimeout(()=>finish('Google 確認逾時。請確認已更新 Code.gs，或改用 ODS 匯入。'),120000);
      const checkClosed=setInterval(()=>{if(popup.closed) cancel();},650);
      function receive(e) {
        if(!/^https:\/\/(?:script\.google\.com|(?:[a-z0-9-]+\.)*googleusercontent\.com)$/.test(e.origin)) return;
        try {if(e.source?.top!==popup) return;} catch {return;}
        const msg=e.data;
        if(msg?.kind!=='tabi-import'||msg.nonce!==nonce||msg.trip?.id!==id) return;
        finish('',msg.trip);
      }
      signal.addEventListener('abort',cancel,{once:true});
      window.addEventListener('message',receive);
    });
  }
  return {fromLink,fromFile,confirmGoogle,exportURL};
})();
