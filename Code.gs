/**
 * 旅日和 • Apps Script V8
 * 總控表模式設定 MASTER_SHEET_ID。手動匯入不需要 TRIP_KEY。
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
  if (!id || !/^[a-f0-9-]{36}$/i.test(p.nonce || '')) {
    return HtmlService.createHtmlOutput('請從旅日和的設定頁重新開啟。');
  }
  var html = '<!doctype html><html lang="zh-Hant"><head><style>' +
    'body{background:#faf9f6;color:#1c3147;font:16px/1.65 system-ui;padding:7%;overflow-wrap:anywhere}' +
    'button,a{display:inline-block;border:0;border-radius:12px;padding:12px 16px;color:white;background:#c64233;font:inherit;text-decoration:none}' +
    'button:disabled{opacity:.55}small{display:block;color:#506273;margin-bottom:20px}</style></head><body><h2>旅日和 · 私人行程</h2>';
  if (!ownerImportAllowed_()) {
    var back = ScriptApp.getService().getUrl() + '?action=confirm&id=' + id + '&nonce=' + p.nonce;
    html += '<p>請使用部署這份 Apps Script 的帳號登入。如果仍無法確認帳號，請回到網站使用 ODS 匯入。</p>' +
      '<a target="_top" href="https://accounts.google.com/AccountChooser?continue=' + encodeURIComponent(back) + '">選擇 Google 帳號</a>';
  } else {
    html += '<p>將下列試算表的行程與備註交給 hungmaosong.github.io，並保存在此裝置。原檔和總控表都不會變更。</p>' +
      '<small>文件 ID　' + id + '</small><button id="confirm">確認匯入這份行程</button><p id="info" role="status"></p>' +
      '<script>var btn=document.getElementById("confirm"),info=document.getElementById("info");' +
      'btn.onclick=function(){if(btn.disabled)return;var receiver=window.top.opener;' +
      'if(!receiver){info.textContent="找不到原視窗，請回到旅日和使用 ODS 匯入。";return;}' +
      'btn.disabled=true;info.textContent="正在讀取…";google.script.run.withSuccessHandler(function(data){' +
      'if(!data.ok){info.textContent=data.message;btn.disabled=false;return;}' +
      'receiver.postMessage({kind:"tabi-import",nonce:"' + p.nonce + '",trip:data},"https://hungmaosong.github.io");' +
      'info.textContent="請回到旅日和查看。若未收到資料，可改用 ODS 匯入。";' +
      '}).withFailureHandler(function(){btn.disabled=false;info.textContent="讀取失敗，請確認登入帳號與讀取權限。";})' +
      '.importConfirmedTrip("' + id + '");};</script>';
  }
  return HtmlService.createHtmlOutput(html + '</body></html>')
    .setTitle('確認匯入行程').addMetaTag('viewport','width=device-width, initial-scale=1');
}

// google.script.run 由使用者點擊確認後呼叫，在讀表當下再次驗證身分。
function importConfirmedTrip(input) {
  var id = sheetId_(input);
  if (!ownerImportAllowed_() || !id ||
      id === sheetId_(PropertiesService.getScriptProperties().getProperty('MASTER_SHEET_ID'))) {
    return {ok:false, message:'無法確認身分或行程網址，請使用 ODS 匯入。'};
  }
  try {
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
  return serve_(p, body && body.key);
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

function serve_(p, key) {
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

function readIndex_(id) {
  var sheet = openBook_(id, '總控表').getSheets()[0];
  if (!sheet) stop_('總控表沒有工作表。');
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
