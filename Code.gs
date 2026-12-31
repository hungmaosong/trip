/**
 * 旅日和 • Apps Script V8
 * 設定 MASTER_SHEET_ID 後，網站用 POST action=register 將行程加入總控表。
 * 選填 TRIP_KEY 可鎖定整個總控表 API。不要把實際 ID 或金鑰寫進 GitHub。
 */
function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'confirm') return confirmation_(e.parameter);
  return serve_(e && e.parameter || {}, '');
}

// 私人匯入頁只接受以開發者本人身分執行的要求。無法辨識訪客時一律拒絕。
// 不傳回 JSON，不接受任意回傳網址，也不放寬公開 action=trip 的白名單。
function ownerImportAllowed_() {
  var active = Session.getActiveUser().getEmail();
  return !!active && active === Session.getEffectiveUser().getEmail() &&
    !PropertiesService.getScriptProperties().getProperty('TRIP_KEY');
}

function confirmation_(p) {
  var file = p.file === '1';
  var id = file ? '' : sheetId_(p.id);
  var opts = {name: String(p.name || '').slice(0, 120), status: tripStatus_(p.status)};
  if ((!file && !id) || p.register !== '1' || !/^[a-f0-9-]{36}$/i.test(p.nonce || '')) {
    return HtmlService.createHtmlOutput('請從新版旅日和的設定頁重新開啟。');
  }
  var html = '<!doctype html><html lang="zh-Hant"><head><style>' +
    'body{background:#faf9f6;color:#1c3147;font:16px/1.65 system-ui;padding:7%;overflow-wrap:anywhere}' +
    'button,a{display:inline-block;border:0;border-radius:12px;padding:12px 16px;color:white;background:#c64233;font:inherit;text-decoration:none}' +
    'button:disabled{opacity:.55}small{display:block;color:#506273;margin-bottom:20px}</style></head><body><h2>旅日和 · 加入總控表</h2>';
  if (!ownerImportAllowed_()) {
    var back = ScriptApp.getService().getUrl() + '?action=confirm&id=' + id + '&nonce=' + p.nonce +
      '&register=1&file=' + (file ? '1' : '0') + '&name=' + encodeURIComponent(opts.name) + '&status=' + encodeURIComponent(opts.status);
    html += '<p>請選擇部署這份 Apps Script 的帳號。若無法確認身分，請改貼可公開讀取的 Google 試算表連結。</p>' +
      '<a target="_top" href="https://accounts.google.com/AccountChooser?continue=' + encodeURIComponent(back) + '">選擇 Google 帳號</a>';
  } else {
    html += (file
      ? '<p>將所選檔案的行程欄位存為新的 Google 試算表，並登錄到旅遊總控表。</p>'
      : '<p>將這份試算表的名稱、網址和狀態加入旅遊總控表。原試算表不會變更。</p><small>文件 ID　' + id + '</small>') +
      '<p>所有開啟網站的人都能查看行程和備註。</p><button id="confirm">' +
      (file ? '建立試算表並加入總控表' : '確認加入總控表') + '</button><p id="info" role="status"></p>' +
      '<script>var btn=document.getElementById("confirm"),info=document.getElementById("info");' +
      'var site="https://hungmaosong.github.io",nonce="' + p.nonce + '";' +
      'btn.onclick=function(){if(btn.disabled)return;var receiver=window.top.opener;' +
      'if(!receiver){info.textContent="找不到原視窗，請回到旅日和再試一次。";return;}' +
      'btn.disabled=true;info.textContent="正在加入總控表…";' +
      'var run=google.script.run.withSuccessHandler(function(data){' +
      'if(!data.ok){info.textContent=data.message;return;}' +
      'receiver.postMessage({kind:"tabi-import",nonce:nonce,trip:data},site);' +
      'info.textContent="已完成，請回到旅日和查看。";' +
      '}).withFailureHandler(function(){info.textContent="未能確認結果，請回到旅日和重新整理。";});' +
      (file
        ? 'window.addEventListener("message",function receive(e){' +
          'if(e.origin!==site||e.source!==receiver||!e.data||e.data.kind!=="tabi-file-data"||e.data.nonce!==nonce)return;' +
          'window.removeEventListener("message",receive);run.importConfirmedFile(e.data.data);});' +
          'receiver.postMessage({kind:"tabi-file-request",nonce:nonce},site);'
        : 'run.importConfirmedTrip("' + id + '",' + JSON.stringify(opts).replace(/</g, '\\u003c') + ');') +
      '};</script>';
  }
  return HtmlService.createHtmlOutput(html + '</body></html>')
    .setTitle('確認匯入行程').addMetaTag('viewport','width=device-width, initial-scale=1');
}

// google.script.run 由使用者點擊確認後呼叫，在讀表當下再次驗證身分。
function importConfirmedTrip(input, opts) {
  var id = sheetId_(input);
  var master = sheetId_(PropertiesService.getScriptProperties().getProperty('MASTER_SHEET_ID'));
  if (!ownerImportAllowed_() || !id || id === master || !opts) {
    return {ok:false, message:'無法確認身分或行程網址，請從新版網站重新匯入。'};
  }
  try {
    return registerTrip_(master, id, opts, true);
  } catch (err) {
    return {ok:false, message:err.userMessage || '無法讀取，請確認檔案權限。'};
  }
}

function plainText_(value) {
  var text = String(value == null ? '' : value).trim();
  return /^[=+\-@']/.test(text) ? "'" + text : text;
}

// 只有部署者能建立檔案。ODS 只轉存行程欄位，不執行原檔公式或巨集。
function importConfirmedFile(input) {
  if (!ownerImportAllowed_()) return {ok:false, message:'請使用部署者帳號。'};
  var master = sheetId_(PropertiesService.getScriptProperties().getProperty('MASTER_SHEET_ID'));
  var book;
  try {
    if (!master) stop_('請先設定 MASTER_SHEET_ID。');
    readIndex_(master);
    if (!input || !Array.isArray(input.days) || !input.days.length || input.days.length > 100) {
      stop_('請選擇含 1 到 100 個行程分頁的檔案。');
    }
    var name = String(input.name || '').trim().slice(0,120) || '未命名旅程';
    var columns = ['date','time','name','transport','cost','note','coords','maps'];
    var count = 0, titles = new Set();
    var tabs = input.days.map(function(day, i) {
      if (!day || !Array.isArray(day.items) || (count += day.items.length) > 10000) {
        stop_('行程格式無效或超出 10,000 筆，請改貼試算表網址。');
      }
      var title = String(day.title || '').trim() || 'Day ' + (i+1);
      if (title.length > 100 || titles.has(title.toLowerCase())) stop_('日期分頁名稱太長或重複。');
      titles.add(title.toLowerCase());
      var rows = [['日期','時間','行程','交通','費用','備註','座標','Google Maps 連結']];
      day.items.forEach(function(item) {
        if (!item || !String(item.name || '').trim()) stop_('請確認每筆行程都有名稱。');
        rows.push(columns.map(function(k) { return plainText_(item[k]); }));
      });
      return {title:title, rows:rows};
    });
    if (!count) stop_('找不到行程內容。');
    book = SpreadsheetApp.create(name);
    tabs.forEach(function(tab, i) {
      var sheet = i ? book.insertSheet(tab.title) : book.getSheets()[0].setName(tab.title);
      var extra = tab.rows.length - sheet.getMaxRows();
      if (extra > 0) sheet.insertRowsAfter(sheet.getMaxRows(), extra);
      sheet.getRange(1,1,tab.rows.length,columns.length).setNumberFormat('@').setValues(tab.rows);
    });
    SpreadsheetApp.flush();
    return registerTrip_(master, book.getId(), {name:name, status:input.status}, true);
  } catch (err) {
    var message = err.userMessage || '無法建立行程，請檢查 Google 試算表權限及檔案內容。';
    if (book) message += ' 已建立試算表，請到雲端硬碟核對內容後改貼該表網址，以免重複建立。';
    return {ok:false, message:message};
  }
}

// 私人模式用簡單 POST，避免把金鑰放進網址、瀏覽記錄或預檢請求。
function doPost(e) {
  var p = e && e.parameter || {};
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return failure_('BAD_BODY', '請用文字格式傳送 JSON。');
  }
  return serve_(p, body && body.key, body);
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function failure_(code, message) {
  return json_({ok: false, code: code, message: message});
}

function sheetId_(value) {
  var text = String(value || '').trim();
  var match = text.match(/^https:\/\/docs\.google\.com\/spreadsheets\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{20,})(?:[/?#]|$)/i);
  if (match) return match[1];
  return /^[a-zA-Z0-9_-]{20,}$/.test(text) ? text : '';
}

function serve_(p, key, body) {
  try {
    var props = PropertiesService.getScriptProperties();
    var secret = props.getProperty('TRIP_KEY') || '';
    if (secret && secret.length < 24) {
      return failure_('CONFIG', '請將 TRIP_KEY 設為至少 24 字元的隨機值。');
    }
    if (secret && secret !== key) {
      return failure_('LOCKED', '私人行程需要正確的連線金鑰，請到設定輸入。');
    }
    var master = sheetId_(props.getProperty('MASTER_SHEET_ID'));
    if (!master) return failure_('CONFIG', '請在指令碼屬性設定 MASTER_SHEET_ID。');
    if (p.action === 'register') {
      if (!body) return failure_('METHOD', '請用 POST 新增行程。');
      var target = sheetId_(body.id);
      if (!target || target === master) return failure_('ID', '請貼上行程試算表的網址，不能使用總控表本身。');
      return json_(registerTrip_(master, target, body, !!secret));
    }
    if (p.action !== 'list' && p.action !== 'trip') {
      return failure_('ACTION', '請指定 action=list 或 action=trip&id=試算表ID。');
    }
    var index = readIndex_(master);
    if (p.action === 'list') return json_(index);
    var id = sheetId_(p.id);
    if (!id || id === master) return failure_('ID', '請提供有效的行程試算表 ID 或網址。');
    var entry = index.trips.find(function (trip) { return trip.id === id; });
    // 以擁有者身分執行的公開部署不可任意 openById。
    if (!entry && !secret) {
      return failure_('NOT_LISTED', '此行程未列入總控表。請重新整理或到設定匯入。');
    }
    return json_(readTrip_(id, entry));
  } catch (err) {
    // 不回傳底層例外，避免洩露檔案 ID、權限與堆疊。
    return failure_('READ_FAILED', err.userMessage || '讀取失敗，請確認試算表存在、部署者有權限，並稍後再試。');
  }
}

function stop_(message) {
  var err = new Error(message);
  err.userMessage = message;
  throw err;
}

function openBook_(id, label) {
  try {
    return SpreadsheetApp.openById(id);
  } catch (err) {
    stop_('無法開啟' + label + '，請檢查 ID 與部署者的讀取權限。');
  }
}

// 依欄名取值，容許欄位換序、空格和空儲存格。保留顯示的時間和貨幣格式。
function table_(sheet, itinerary) {
  var rows = sheet.getDataRange().getDisplayValues();
  // 舊行程常在表頭前放標題或住宿資訊，容許欄名列出現在前 30 列。
  var offset = itinerary ? rows.slice(0, 30).findIndex(function (row) {
    return row.some(function (s) { return s.replace(/\s/g, '') === '行程'; });
  }) : 0;
  offset = Math.max(0, offset);
  rows = rows.slice(offset);
  var header = (rows.shift() || []).map(function (s) { return s.trim().replace(/\s/g, ''); });
  function column(name) { return header.indexOf(name.replace(/\s/g, '')); }
  function get(row, name) { return String(row[column(name)] || '').trim(); }
  return {rows: rows, column: column, get: get, firstDataRow: offset + 2};
}

function indexSheet_(id) {
  var sheet = openBook_(id, '總控表').getSheets()[0];
  if (!sheet) stop_('總控表沒有工作表。');
  return sheet;
}

function readIndex_(id, sheet) {
  sheet = sheet || indexSheet_(id);
  var t = table_(sheet);
  var required = ['行程名稱', '試算表ID或網址', '狀態'];
  if (required.some(function (name) { return t.column(name) < 0; })) {
    stop_('總控表第一列需要「行程名稱、試算表ID或網址、狀態」三個欄名。');
  }
  var trips = [], warnings = [], seen = new Set();
  t.rows.forEach(function (row, i) {
    if (!row.some(function (s) { return s.trim(); })) return;
    var name = t.get(row, '行程名稱');
    var tripId = sheetId_(t.get(row, '試算表ID或網址'));
    if (!name || !tripId || tripId === id || seen.has(tripId)) {
      warnings.push('總控表第 ' + (i + 2) + ' 列缺少名稱、ID 無效或重複，已略過。');
      return;
    }
    seen.add(tripId);
    trips.push({id: tripId, name: name, status: t.get(row, '狀態')});
  });
  return {ok: true, trips: trips, warnings: warnings, fileUpload: true};
}

function tripStatus_(value) {
  return ['進行中', '已完成', '規劃中'].indexOf(value) >= 0 ? value : '規劃中';
}

// 以無登入狀態確認公開連結。未公開的表沿用部署者的 Google 確認視窗。
function publiclyReadable_(id) {
  try {
    var res = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + id + '/export?format=csv', {
      muteHttpExceptions: true, followRedirects: true, timeoutSeconds: 12
    });
    var headers = res.getHeaders();
    return res.getResponseCode() === 200 && /^text\/csv\b/i.test(headers['Content-Type'] || headers['content-type'] || '');
  } catch (err) { return false; }
}

function registerTrip_(master, id, opts, authorized) {
  if (!master) stop_('請先在指令碼屬性填入 MASTER_SHEET_ID。');
  function findEntry(index) { return index.trips.find(function (item) { return item.id === id; }); }
  var before = readIndex_(master);
  var existing = findEntry(before);
  if (!existing && !authorized && !publiclyReadable_(id)) {
    return {ok:false, code:'CONFIRM_REQUIRED', message:'無法確認此行程可公開讀取。請按「Google 帳號確認」將行程加入總控表。'};
  }
  // 先驗證可以讀取行程，避免把無效網址或不含行程分頁的檔案寫進清單。
  var data = readTrip_(id, existing);
  var name = String(opts.name || '').trim() || String(data.name).trim();
  var status = tripStatus_(opts.status);
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) stop_('總控表正在更新，請稍後再試。');
  try {
    // 跨裝置同時送出時，在鎖內重讀並按 ID 去重，既有名稱與狀態一律保留。
    var sheet = indexSheet_(master);
    var index = readIndex_(master, sheet);
    var entry = findEntry(index);
    data.created = !entry;
    if (!entry) {
      var t = table_(sheet);
      if (t.rows.some(function (row) { return sheetId_(t.get(row, '試算表ID或網址')) === id; })) {
        stop_('總控表已有此網址但缺少行程名稱，請補上原列的名稱。');
      }
      var row = Array(sheet.getLastColumn()).fill('');
      // 儲存文字，避免把外部文件名稱當成試算表公式。
      row[t.column('行程名稱')] = plainText_(name);
      row[t.column('試算表ID或網址')] = 'https://docs.google.com/spreadsheets/d/' + id + '/edit';
      row[t.column('狀態')] = status;
      try {
        sheet.appendRow(row);
        SpreadsheetApp.flush();
      } catch (err) {
        stop_('寫入總控表失敗，請確認部署帳號有編輯權限，再重新匯入。');
      }
      index = readIndex_(master, sheet);
      entry = findEntry(index);
      if (!entry) stop_('無法確認總控表是否已寫入，請重新整理後再試。');
    }
    data.name = entry.name;
    data.status = entry.status;
    data.index = index;
    return data;
  } finally {
    lock.releaseLock();
  }
}

function readTrip_(id, entry) {
  var book = openBook_(id, '行程試算表');
  var days = [], warnings = [];
  book.getSheets().forEach(function (sheet) {
    var title = sheet.getName();
    var t = table_(sheet, true);
    if (t.column('行程') < 0) {
      warnings.push('「' + title + '」缺少行程欄或分頁空白，已略過。');
      return;
    }
    var missing = ['日期','時間','交通','費用','備註'].filter(function (k) { return t.column(k) < 0; });
    if (missing.length) warnings.push('「' + title + '」缺少' + missing.join('、') + '欄，以空白顯示。');
    var items = [], date = '';
    var mapCol = t.column('Google Maps 連結');
    // 同時支援直接貼上的網址與帶有顯示文字的超連結。
    var links = mapCol >= 0 && t.rows.length
      ? sheet.getRange(t.firstDataRow, mapCol + 1, t.rows.length, 1).getRichTextValues() : [];
    t.rows.forEach(function (row, i) {
      date = date || t.get(row, '日期');
      var name = t.get(row, '行程');
      if (!name) {
        if (row.some(function (s) { return s.trim(); })) {
          warnings.push('「' + title + '」第 ' + (i + t.firstDataRow) + ' 列行程空白，已略過。');
        }
        return;
      }
      var link = links[i] && links[i][0];
      items.push({
        date: t.get(row, '日期') || date || title,
        time: t.get(row, '時間'), name: name,
        transport: t.get(row, '交通'), cost: t.get(row, '費用'),
        note: t.get(row, '備註'), coords: t.get(row, '座標'),
        maps: (link && link.getLinkUrl()) || t.get(row, 'Google Maps 連結')
      });
    });
    days.push({title: title, date: date || title, items: items});
  });
  if (!days.length) stop_('找不到可用的行程分頁，請確認前 30 列有「行程」欄。');
  return {
    ok: true, id: id, name: entry ? entry.name : book.getName(),
    status: entry ? entry.status : '手動匯入',
    days: days, warnings: warnings
  };
}
