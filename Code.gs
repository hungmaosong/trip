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
  var id = sheetId_(p.id);
  var register = p.register === '1';
  var opts = register ? {name: String(p.name || '').slice(0, 120), status: tripStatus_(p.status)} : null;
  if (!id || !/^[a-f0-9-]{36}$/i.test(p.nonce || '')) {
    return HtmlService.createHtmlOutput('請從旅日和的設定頁重新開啟。');
  }
  var html = '<!doctype html><html lang="zh-Hant"><head><style>' +
    'body{background:#faf9f6;color:#1c3147;font:16px/1.65 system-ui;padding:7%;overflow-wrap:anywhere}' +
    'button,a{display:inline-block;border:0;border-radius:12px;padding:12px 16px;color:white;background:#c64233;font:inherit;text-decoration:none}' +
    'button:disabled{opacity:.55}small{display:block;color:#506273;margin-bottom:20px}</style></head><body><h2>旅日和 · 私人行程</h2>';
  if (!ownerImportAllowed_()) {
    var back = ScriptApp.getService().getUrl() + '?action=confirm&id=' + id + '&nonce=' + p.nonce +
      (register ? '&register=1&name=' + encodeURIComponent(opts.name) + '&status=' + encodeURIComponent(opts.status) : '');
    html += '<p>請使用部署這份 Apps Script 的帳號登入。如果仍無法確認帳號，請回到網站使用 ODS 匯入。</p>' +
      '<a target="_top" href="https://accounts.google.com/AccountChooser?continue=' + encodeURIComponent(back) + '">選擇 Google 帳號</a>';
  } else {
    html += (register
      ? '<p>將這份試算表的名稱、網址和狀態加入旅遊總控表，供其他裝置讀取。知道 GAS 網址的人也能讀取行程和備註。原試算表不會變更。</p>'
      : '<p>這份行程只會儲存在此裝置。</p>') +
      '<small>文件 ID　' + id + '</small><button id="confirm">' + (register ? '確認加入總控表' : '確認匯入這份行程') + '</button><p id="info" role="status"></p>' +
      '<script>var btn=document.getElementById("confirm"),info=document.getElementById("info");' +
      'btn.onclick=function(){if(btn.disabled)return;var receiver=window.top.opener;' +
      'if(!receiver){info.textContent="找不到原視窗，請回到旅日和使用 ODS 匯入。";return;}' +
      'btn.disabled=true;info.textContent="正在讀取…";google.script.run.withSuccessHandler(function(data){' +
      'if(!data.ok){info.textContent=data.message;btn.disabled=false;return;}' +
      'receiver.postMessage({kind:"tabi-import",nonce:"' + p.nonce + '",trip:data},"https://hungmaosong.github.io");' +
      'info.textContent="請回到旅日和查看。若未收到資料，可改用 ODS 匯入。";' +
      '}).withFailureHandler(function(){btn.disabled=false;info.textContent="讀取失敗，請確認登入帳號與讀取權限。";})' +
      '.importConfirmedTrip("' + id + '",' + JSON.stringify(opts).replace(/</g, '\\u003c') + ');};</script>';
  }
  return HtmlService.createHtmlOutput(html + '</body></html>')
    .setTitle('確認匯入行程').addMetaTag('viewport','width=device-width, initial-scale=1');
}

// google.script.run 由使用者點擊確認後呼叫，在讀表當下再次驗證身分。
function importConfirmedTrip(input, opts) {
  var id = sheetId_(input);
  var master = sheetId_(PropertiesService.getScriptProperties().getProperty('MASTER_SHEET_ID'));
  if (!ownerImportAllowed_() || !id || id === master) {
    return {ok:false, message:'無法確認身分或行程網址，請使用 ODS 匯入。'};
  }
  try {
    if (opts) return registerTrip_(master, id, opts, true);
    return readTrip_(id, null);
  } catch (err) {
    return {ok:false, message:err.userMessage || '無法讀取，請確認檔案權限。'};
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
      return failure_('NOT_LISTED', '此行程未列入總控表。可改從網站「手動匯入 Google Sheets」開啟。');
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
  return {ok: true, trips: trips, warnings: warnings};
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
      row[t.column('行程名稱')] = /^[=+\-@']/.test(name) ? "'" + name : name;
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
