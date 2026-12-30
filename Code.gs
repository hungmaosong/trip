/**
 * 旅日和 • Apps Script V8
 * 指令碼屬性 MASTER_SHEET_ID 必填（總控表網址或 ID）。
 * 建議另設 TRIP_KEY，至少 24 字元的隨機私密值。不要寫進 GitHub。
 */
function doGet(e) {
  return serve_(e && e.parameter || {}, '');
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
      return failure_('NOT_LISTED', '此行程未列入總控表。請先加入總控表，或啟用私人模式再匯入。');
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
function table_(sheet) {
  var rows = sheet.getDataRange().getDisplayValues();
  var header = (rows.shift() || []).map(function (s) { return s.trim().replace(/\s/g, ''); });
  function column(name) { return header.indexOf(name.replace(/\s/g, '')); }
  function get(row, name) { return String(row[column(name)] || '').trim(); }
  return {rows: rows, column: column, get: get};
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
    var t = table_(sheet);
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
      ? sheet.getRange(2, mapCol + 1, t.rows.length, 1).getRichTextValues() : [];
    t.rows.forEach(function (row, i) {
      date = date || t.get(row, '日期');
      var name = t.get(row, '行程');
      if (!name) {
        if (row.some(function (s) { return s.trim(); })) {
          warnings.push('「' + title + '」第 ' + (i + 2) + ' 列行程空白，已略過。');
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
  if (!days.length) stop_('找不到可用的行程分頁，請確認第一列有「行程」欄。');
  return {
    ok: true, id: id, name: entry ? entry.name : book.getName(),
    status: entry ? entry.status : '手動匯入',
    days: days, warnings: warnings
  };
}
