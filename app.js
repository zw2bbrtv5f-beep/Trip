'use strict';
/* 윤정덕쀼 여행✈️❤️ — 빌드 도구 없이 돌아가는 여행 계획 웹앱 */

const KEY = 'yjd-travel-v1';
const APP_NAME = '윤정덕쀼 여행✈️❤️';
const SRC = 'yjdtravel';

const CATS = [['sight', '📸', '관광'], ['food', '🍜', '맛집'], ['cafe', '☕', '카페'], ['shop', '🛍️', '쇼핑'], ['etc', '📍', '기타']];
const MOVES = [['', '—', '선택 안 함'], ['walk', '🚶', '도보'], ['transit', '🚇', '대중교통'], ['taxi', '🚕', '택시'], ['car', '🚗', '자동차']];
const MICH = { m3: '⭐⭐⭐ 미슐랭 3스타', m2: '⭐⭐ 미슐랭 2스타', m1: '⭐ 미슐랭 1스타', bib: '😋 빕구르망', sel: '🍴 미슐랭 셀렉티드' };
const BLUE = { b3: '🎀🎀🎀 블루리본 3개', b2: '🎀🎀 블루리본 2개', b1: '🎀 블루리본 1개' };
const EXP_CATS = [['air', '✈️', '항공'], ['stay', '🏨', '숙소'], ['food', '🍜', '식비'], ['trans', '🚕', '교통'], ['sight', '🎫', '관광·입장'], ['shop', '🛍️', '쇼핑'], ['etc', '💡', '기타']];
const CURS = [['KRW', '원'], ['CNY', '위안'], ['JPY', '엔'], ['USD', '달러'], ['EUR', '유로'], ['HKD', '홍콩달러'], ['TWD', '대만달러'], ['THB', '바트'], ['VND', '동']];
const TABS = [['plan', '🗓️', '일정'], ['places', '📍', '장소'], ['flights', '🚆', '교통'], ['stays', '🏨', '숙소'], ['money', '💰', '경비'], ['more', '⚙️', '더보기']];
// 교통편 수단: [값, 이모지, 이름, 지도 길찾기 방식]
const RIDES = [['taxi', '🚕', '택시', 'car'], ['didi', '🚖', '디디 (차량호출)', 'car'], ['subway', '🚇', '지하철', 'transit'], ['train', '🚄', '기차', 'transit'],
  ['maglev', '🚝', '자기부상열차', 'transit'], ['bus', '🚌', '버스', 'transit'], ['pickup', '🚐', '픽업 · 셔틀', 'car'], ['car', '🚗', '렌터카 · 자동차', 'car'],
  ['walk', '🚶', '도보', 'walk'], ['etc', '🛺', '기타', 'transit']];
const CHINA_RE = /중국|china|상하이|베이징|북경|광저우|청두|항저우|시안|칭다오|선전|충칭|하얼빈|쑤저우|다롄|구이린|계림|장자제|장가계|싼야|하이난|난징|우한|샤먼|쿤밍|리장/i;

const byKey = list => Object.fromEntries(list.map(x => [x[0], x]));
const CAT = byKey(CATS), MOVE = byKey(MOVES), EXP_CAT = byKey(EXP_CATS), CUR = byKey(CURS), RIDE = byKey(RIDES);

/* ---------- 저장 ---------- */
let db = load();
function load() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; }
  if (!d || !Array.isArray(d.trips)) d = { version: 1, trips: [] };
  d.settings = Object.assign({ openMode: 'web', people: ['나', '남편'], hideInstall: false }, d.settings || {});
  d.trips.forEach(normTrip);
  return d;
}
function normTrip(t) {
  ['flights', 'stays', 'places', 'expenses'].forEach(k => { if (!Array.isArray(t[k])) t[k] = []; });
  if (!t.days || typeof t.days !== 'object') t.days = {};
  if (!t.rates || typeof t.rates !== 'object') t.rates = {};
  if (!t.id) t.id = uid();
  return t;
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (e) { toast('저장하지 못했어요. 휴대폰 저장 공간을 확인해 주세요.'); }
}
const getTrip = id => db.trips.find(t => t.id === id);

/* ---------- 작은 도구 ---------- */
const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const enc = encodeURIComponent;
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}
const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const num = n => Number(n).toLocaleString('ko-KR', { maximumFractionDigits: 2 });
function money(amount, cur) {
  cur = cur || 'KRW';
  if (cur === 'KRW') return won(amount);
  return num(amount) + ' ' + (CUR[cur] ? CUR[cur][1] : cur);
}
function minText(m) {
  m = Math.round(Number(m) || 0);
  if (m < 60) return m + '분';
  return Math.floor(m / 60) + '시간' + (m % 60 ? ' ' + (m % 60) + '분' : '');
}

/* ---------- 날짜 ---------- */
function parseD(s) { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); }
function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const WEEK = '일월화수목금토';
function fmtD(s) { if (!s) return ''; const d = parseD(s); return (d.getMonth() + 1) + '/' + d.getDate() + '(' + WEEK[d.getDay()] + ')'; }
function fmtDT(s) { if (!s) return ''; return fmtD(s.slice(0, 10)) + ' ' + s.slice(11, 16); }
function todayIso() { return iso(new Date()); }
function tripDays(t) {
  if (!t.start || !t.end) return [];
  const out = []; let d = parseD(t.start); const e = parseD(t.end);
  while (d <= e && out.length < 90) { out.push(iso(d)); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); }
  return out;
}
function nights(a, b) { if (!a || !b) return 0; return Math.round((parseD(b) - parseD(a)) / 86400000); }
function tripStatus(t) {
  if (!t.start) return null;
  const today = parseD(todayIso());
  const diff = Math.round((parseD(t.start) - today) / 86400000);
  if (diff > 0) return ['D-' + diff, ''];
  if (diff === 0) return ['D-DAY 🎉', ''];
  if (t.end && parseD(t.end) >= today) return ['여행 중 ✈️', ''];
  return ['다녀옴', 'gray'];
}
function tripRange(t) {
  if (!t.start) return '날짜 미정';
  const n = nights(t.start, t.end);
  return fmtD(t.start) + (t.end ? ' ~ ' + fmtD(t.end) + ' · ' + n + '박 ' + (n + 1) + '일' : '');
}

/* ---------- 좌표 · 지도 링크 ---------- */
function okLL(lat, lng) { return isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0); }
function parseLatLng(s) {
  const m = String(s || '').match(/(-?\d{1,3}(?:\.\d+)?)\s*[,，\s]\s*(-?\d{1,3}(?:\.\d+)?)/);
  if (!m) return null;
  let a = parseFloat(m[1]), b = parseFloat(m[2]);
  if (Math.abs(a) > 90 && Math.abs(b) <= 90) [a, b] = [b, a]; // 경도, 위도 순으로 넣은 경우
  return okLL(a, b) ? { lat: a, lng: b } : null;
}
function parseFromLink(u) {
  u = String(u || '');
  let m = u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || u.match(/[?&](?:q|query|ll|destination|daddr|center)=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/i);
  if (m && okLL(+m[1], +m[2])) return { lat: +m[1], lng: +m[2] };
  m = u.match(/[?&](?:position|lnglat|to|p)=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/i); // AMAP은 경도, 위도 순
  if (m && okLL(+m[2], +m[1])) return { lat: +m[2], lng: +m[1] };
  return null;
}
const ll = p => (p ? parseLatLng(p.coords) : null);
const qName = p => (p ? (p.nameLocal || p.name || '') : '');
function linkKind(u) {
  if (!u) return '';
  if (/amap\.com|gaode\.com/i.test(u)) return 'amap';
  if (/google\.|goo\.gl/i.test(u)) return 'google';
  return 'other';
}
const appMode = () => db.settings.openMode === 'app';

function amapView(p, city) {
  if (p.mapLink && linkKind(p.mapLink) === 'amap') return p.mapLink;
  const c = ll(p), nm = qName(p);
  if (appMode()) {
    return c ? `iosamap://viewMap?sourceApplication=${SRC}&poiname=${enc(nm)}&lat=${c.lat}&lon=${c.lng}&dev=0`
      : `iosamap://poi?sourceApplication=${SRC}&name=${enc(nm)}&dev=0`;
  }
  if (c) return `https://uri.amap.com/marker?position=${c.lng},${c.lat}&name=${enc(nm)}&src=${SRC}&coordinate=gaode&callnative=1`;
  return `https://uri.amap.com/search?keyword=${enc(nm)}${city ? '&city=' + enc(city) : ''}&src=${SRC}&callnative=1`;
}
function googleQ(p, city) { const c = ll(p); return c ? c.lat + ',' + c.lng : [qName(p), city].filter(Boolean).join(' '); }
function googleView(p, city) {
  if (p.mapLink && linkKind(p.mapLink) === 'google') return p.mapLink;
  const q = googleQ(p, city);
  return appMode() ? `comgooglemaps://?q=${enc(q)}` : `https://www.google.com/maps/search/?api=1&query=${enc(q)}`;
}
function amapRoute(from, to, mode, city) {
  const t = ll(to);
  if (!t) return amapView(to, city);
  const f = from ? ll(from) : null;
  if (appMode()) {
    const tt = { walk: 2, transit: 1, taxi: 0, car: 0 }[mode]; // 0 자동차 1 대중교통 2 도보
    return `iosamap://path?sourceApplication=${SRC}` + (f ? `&slat=${f.lat}&slon=${f.lng}&sname=${enc(qName(from))}` : '') +
      `&dlat=${t.lat}&dlon=${t.lng}&dname=${enc(qName(to))}&dev=0&t=${tt == null ? 1 : tt}`;
  }
  const m = { walk: 'walk', transit: 'bus', taxi: 'car', car: 'car' }[mode] || 'bus';
  return 'https://uri.amap.com/navigation?' + (f ? `from=${f.lng},${f.lat},${enc(qName(from))}&` : '') +
    `to=${t.lng},${t.lat},${enc(qName(to))}&mode=${m}&policy=1&src=${SRC}&coordinate=gaode&callnative=1`;
}
function googleRoute(from, to, mode, city) {
  const m = { walk: 'walking', transit: 'transit', taxi: 'driving', car: 'driving' }[mode] || 'transit';
  if (appMode()) return 'comgooglemaps://?' + (from ? `saddr=${enc(googleQ(from, city))}&` : '') + `daddr=${enc(googleQ(to, city))}&directionsmode=${m}`;
  return 'https://www.google.com/maps/dir/?api=1' + (from ? '&origin=' + enc(googleQ(from, city)) : '') + `&destination=${enc(googleQ(to, city))}&travelmode=${m}`;
}
function aTag(cls, href, label) {
  const ext = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '';
  return `<a class="chip ${cls}" href="${esc(href)}"${ext}>${label}</a>`;
}
function hasLoc(p) { return !!(p && (p.coords || p.mapLink || p.nameLocal || p.name)); }
function mapButtons(t, p, extra) {
  if (!hasLoc(p)) return '';
  const city = t.dest || '';
  const a = aTag('amap', amapView(p, city), '🗺️ AMAP');
  const g = aTag('google', googleView(p, city), '🗺️ 구글맵');
  const other = p.mapLink && linkKind(p.mapLink) === 'other' ? aTag('', p.mapLink, '🔗 내 링크') : '';
  const first = t.mapPref === 'amap' ? a + g : g + a;
  return `<div class="mapbtns">${first}${other}${extra || ''}</div>`;
}
function routeButtons(t, from, to, mode) {
  if (!hasLoc(to)) return '';
  const city = t.dest || '';
  const a = aTag('amap', amapRoute(from, to, mode, city), 'AMAP 길찾기');
  const g = aTag('google', googleRoute(from, to, mode, city), '구글 길찾기');
  return t.mapPref === 'amap' ? a + g : g + a;
}

/* ---------- 시트 · 입력 양식 ---------- */
function openSheet(html) {
  $('#sheet').innerHTML = html;
  $('#sheet-wrap').hidden = false;
  $('#sheet').scrollTop = 0;
}
function closeSheet() { $('#sheet-wrap').hidden = true; $('#sheet').innerHTML = ''; }

function fieldHtml(f, v) {
  if (f.row) return `<div class="grid2">${f.row.map(x => fieldHtml(x, v)).join('')}</div>`;
  const val = v[f.key] == null ? (f.def == null ? '' : f.def) : v[f.key];
  const id = 'f_' + f.key;
  const help = f.help ? `<div class="help">${f.help}</div>` : '';
  const ph = f.ph ? ` placeholder="${esc(f.ph)}"` : '';
  if (f.type === 'check') {
    return `<div class="field check"><label><input type="checkbox" name="${f.key}" ${val ? 'checked' : ''}> ${esc(f.label)}</label>${help}</div>`;
  }
  let input;
  if (f.type === 'textarea') input = `<textarea id="${id}" name="${f.key}"${ph}>${esc(val)}</textarea>`;
  else if (f.type === 'select') {
    input = `<select id="${id}" name="${f.key}">` + f.options.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(val) ? 'selected' : ''}>${esc(o[1])}</option>`).join('') + '</select>';
  } else {
    const extra = f.type === 'number' ? ' inputmode="decimal" step="any"' : '';
    input = `<input id="${id}" name="${f.key}" type="${f.type || 'text'}" value="${esc(val)}"${ph}${extra}${f.type === 'url' ? ' inputmode="url"' : ''}>`;
  }
  return `<div class="field"><label for="${id}">${esc(f.label)}</label>${input}${help}</div>`;
}
const flat = fields => fields.flatMap(f => (f.row ? f.row : [f]));
function openForm({ title, fields, values = {}, onSave, onDelete, top = '' }) {
  openSheet(`<h2>${esc(title)}</h2>${top}<form id="f" novalidate>${fields.map(f => fieldHtml(f, values)).join('')}
    <div class="row"><button type="submit" class="btn primary">저장</button><button type="button" class="btn" data-act="closeSheet">취소</button>
    <span class="spacer"></span>${onDelete ? '<button type="button" class="btn danger" id="f-del">삭제</button>' : ''}</div></form>`);
  const form = $('#f');
  form.onsubmit = e => {
    e.preventDefault();
    const out = {};
    flat(fields).forEach(f => {
      const el = form.elements[f.key];
      if (f.type === 'check') out[f.key] = el.checked;
      else if (f.type === 'number') out[f.key] = el.value === '' ? '' : Number(el.value);
      else out[f.key] = el.value.trim();
    });
    const err = onSave(out);
    if (err) { toast(err); return; }
    closeSheet(); save(); render();
  };
  if (onDelete) $('#f-del').onclick = () => { if (confirm('정말 지울까요? 되돌릴 수 없어요.')) { onDelete(); closeSheet(); save(); render(); } };
  const ml = form.elements.mapLink, co = form.elements.coords;
  if (ml && co) {
    ml.addEventListener('input', () => {
      const c = parseFromLink(ml.value);
      if (c && !co.value) { co.value = c.lat + ', ' + c.lng; toast('링크에서 좌표를 찾았어요 📍'); }
    });
  }
}
const LOC_FIELDS = [
  { key: 'mapLink', label: '지도 링크 (선택)', type: 'url', ph: 'AMAP · 구글맵 공유 링크 붙여넣기', help: '지도 앱에서 장소 → 공유 → 링크 복사 후 붙여넣기. 누르면 그 링크가 열려요.' },
  { key: 'coords', label: '좌표 (선택)', ph: '예: 31.2397, 121.4900', help: '있으면 길찾기가 정확해져요. 구글맵에서 장소를 길게 누르면 숫자가 나와요.' },
];

/* ---------- 여행 ---------- */
function tripForm(t) {
  const isNew = !t;
  t = t || {};
  openForm({
    title: isNew ? '새 여행 ✈️' : '여행 정보 수정',
    values: Object.assign({ emoji: '✈️', mapPref: '' }, t),
    fields: [
      { key: 'title', label: '여행 이름', ph: '예: 상하이 겨울여행' },
      { row: [{ key: 'dest', label: '도시 · 나라', ph: '예: 상하이' }, { key: 'emoji', label: '이모지', ph: '✈️' }] },
      { row: [{ key: 'start', label: '출발일', type: 'date' }, { key: 'end', label: '돌아오는 날', type: 'date' }] },
      { key: 'mapPref', label: '먼저 쓸 지도', type: 'select', options: [['', '자동 (중국이면 AMAP)'], ['amap', 'AMAP 먼저'], ['google', '구글맵 먼저']] },
      { key: 'memo', label: '메모', type: 'textarea' },
    ],
    onSave: v => {
      if (!v.title) return '여행 이름을 적어 주세요';
      if (v.start && v.end && v.end < v.start) return '돌아오는 날이 출발일보다 빨라요';
      const pref = v.mapPref || (CHINA_RE.test(v.dest + ' ' + v.title) ? 'amap' : 'google');
      if (isNew) {
        const nt = normTrip(Object.assign({ id: uid(), created: Date.now() }, v, { mapPref: pref, mapPrefAuto: !v.mapPref }));
        db.trips.push(nt);
        setTimeout(() => { location.hash = '#/trip/' + nt.id + '/plan'; });
      } else {
        Object.assign(t, v, { mapPref: pref, mapPrefAuto: !v.mapPref });
      }
    },
    onDelete: isNew ? null : () => { db.trips = db.trips.filter(x => x !== t); location.hash = '#/'; },
  });
  if (!isNew && t.mapPrefAuto) $('#f').elements.mapPref.value = '';
}

/* ---------- 장소 ---------- */
function placeForm(t, p, after) {
  const isNew = !p;
  p = p || {};
  openForm({
    title: isNew ? '장소 추가' : '장소 수정',
    values: Object.assign({ cat: 'food' }, p),
    fields: [
      { key: 'name', label: '이름 (한글)', ph: '예: 외탄 야경' },
      { key: 'nameLocal', label: '현지어 이름', ph: '예: 外滩', help: '지도 검색과 "현지어로 보여주기"에 써요.' },
      { row: [{ key: 'cat', label: '분류', type: 'select', options: CATS.map(c => [c[0], c[1] + ' ' + c[2]]) }, { key: 'area', label: '동네', ph: '예: 황푸구' }] },
      { row: [
        { key: 'mich', label: '미슐랭', type: 'select', options: [['', '없음']].concat(Object.entries(MICH)) },
        { key: 'blue', label: '블루리본', type: 'select', options: [['', '없음']].concat(Object.entries(BLUE)) },
      ] },
      { key: 'must', label: '⭐ 꼭 가고 싶은 곳', type: 'check' },
      ...LOC_FIELDS,
      { row: [{ key: 'hours', label: '영업시간', ph: '예: 11:00~21:00' }, { key: 'cost', label: '예상 비용', ph: '예: 1인 150위안' }] },
      { key: 'memo', label: '메모', type: 'textarea', ph: '추천 메뉴, 예약 여부 등' },
    ],
    onSave: v => {
      if (!v.name && !v.nameLocal) return '이름을 적어 주세요';
      if (v.coords && !parseLatLng(v.coords)) return '좌표 형식을 확인해 주세요 (예: 31.23, 121.49)';
      if (isNew) { const np = Object.assign({ id: uid() }, v); t.places.push(np); if (after) after(np); }
      else Object.assign(p, v);
    },
    onDelete: isNew ? null : () => {
      t.places = t.places.filter(x => x !== p);
      Object.keys(t.days).forEach(d => { t.days[d] = t.days[d].filter(it => !(it.kind === 'place' && it.refId === p.id)); });
    },
  });
}
function awardBadges(p) {
  let h = '';
  if (p.mich && MICH[p.mich]) h += `<span class="badge mich">${MICH[p.mich]}</span>`;
  if (p.blue && BLUE[p.blue]) h += `<span class="badge blue">${BLUE[p.blue]}</span>`;
  return h ? `<div class="badges">${h}</div>` : '';
}
function placeDays(t, id) {
  const days = tripDays(t);
  return Object.keys(t.days).filter(d => t.days[d].some(it => it.kind === 'place' && it.refId === id))
    .sort().map(d => { const i = days.indexOf(d); return i >= 0 ? (i + 1) + '일차' : fmtD(d); });
}

/* ---------- 항공 ---------- */
function flightForm(t, f) {
  const isNew = !f;
  f = f || {};
  openForm({
    title: isNew ? '항공권 추가 ✈️' : '항공권 수정',
    values: Object.assign({ kind: t.flights.length ? '오는 편' : '가는 편', cur: 'KRW' }, f),
    fields: [
      { row: [{ key: 'kind', label: '구분', type: 'select', options: [['가는 편', '가는 편'], ['오는 편', '오는 편'], ['경유 · 기타', '경유 · 기타']] }, { key: 'airline', label: '항공사', ph: '예: 대한항공' }] },
      { row: [{ key: 'flightNo', label: '편명', ph: '예: KE000' }, { key: 'seat', label: '좌석', ph: '예: 32A, 32B' }] },
      { row: [{ key: 'depAirport', label: '출발 공항', ph: '예: 인천 ICN' }, { key: 'depTerminal', label: '터미널', ph: '예: T2' }] },
      { key: 'depTime', label: '출발 (현지 시각)', type: 'datetime-local' },
      { row: [{ key: 'arrAirport', label: '도착 공항', ph: '예: 푸둥 PVG' }, { key: 'arrTerminal', label: '터미널', ph: '예: T2' }] },
      { key: 'arrTime', label: '도착 (현지 시각)', type: 'datetime-local' },
      { key: 'duration', label: '비행 시간', ph: '예: 2시간 5분' },
      { row: [{ key: 'cost', label: '항공권 금액 (2인)', type: 'number', ph: '0' }, { key: 'cur', label: '통화', type: 'select', options: CURS.map(c => [c[0], c[0] + ' ' + c[1]]) }] },
      { key: 'payer', label: '낸 사람', type: 'select', options: payerOptions() },
      { key: 'memo', label: '메모', type: 'textarea', ph: '수하물, 체크인 마감 등 (여권 · 카드 번호는 적지 마세요)' },
    ],
    onSave: v => {
      if (!v.flightNo && !v.airline) return '항공사나 편명을 적어 주세요';
      if (isNew) t.flights.push(Object.assign({ id: uid() }, v)); else Object.assign(f, v);
    },
    onDelete: isNew ? null : () => { t.flights = t.flights.filter(x => x !== f); },
  });
}
function flightCard(t, f) {
  return `<div class="card ${''}" data-act="editFlight" data-id="${f.id}" style="cursor:pointer">
    <div class="row"><span class="badge">${esc(f.kind || '항공')}</span><b>${esc([f.airline, f.flightNo].filter(Boolean).join(' '))}</b>
      <span class="spacer"></span><span class="hint">${esc(f.seat ? '좌석 ' + f.seat : '')}</span></div>
    <div class="flight-line">
      <div class="ap"><b>${esc(f.depTime ? f.depTime.slice(11, 16) : '--:--')}</b><span>${esc(f.depAirport || '')} ${esc(f.depTerminal || '')}</span><br><span>${fmtD((f.depTime || '').slice(0, 10))}</span></div>
      <div class="arrow">${esc(f.duration || '')} ✈️</div>
      <div class="ap"><b>${esc(f.arrTime ? f.arrTime.slice(11, 16) : '--:--')}</b><span>${esc(f.arrAirport || '')} ${esc(f.arrTerminal || '')}</span><br><span>${fmtD((f.arrTime || '').slice(0, 10))}</span></div>
    </div>
    ${f.cost ? `<div class="meta">💳 ${money(f.cost, f.cur)}</div>` : ''}
    ${f.memo ? `<div class="memo">${esc(f.memo)}</div>` : ''}
  </div>`;
}

/* ---------- 숙소 ---------- */
function stayForm(t, s) {
  const isNew = !s;
  s = s || {};
  openForm({
    title: isNew ? '숙소 추가 🏨' : '숙소 수정',
    values: Object.assign({ checkIn: t.start || '', checkOut: t.end || '', cur: 'KRW' }, s),
    fields: [
      { key: 'name', label: '숙소 이름 (한글)', ph: '예: OO 호텔' },
      { key: 'nameLocal', label: '현지어 이름', ph: '예: 上海OO酒店' },
      { key: 'addressLocal', label: '현지어 주소', type: 'textarea', ph: '택시 기사님께 보여줄 주소' },
      { key: 'address', label: '한글 · 영문 주소', ph: '선택' },
      { row: [{ key: 'checkIn', label: '체크인', type: 'date' }, { key: 'checkOut', label: '체크아웃', type: 'date' }] },
      { row: [{ key: 'inTime', label: '체크인 시각', ph: '예: 15:00' }, { key: 'outTime', label: '체크아웃 시각', ph: '예: 12:00' }] },
      { key: 'phone', label: '숙소 전화', type: 'tel', ph: '예: +86 21 0000 0000' },
      ...LOC_FIELDS,
      { row: [{ key: 'cost', label: '숙박 금액 (전체)', type: 'number', ph: '0' }, { key: 'cur', label: '통화', type: 'select', options: CURS.map(c => [c[0], c[0] + ' ' + c[1]]) }] },
      { key: 'payer', label: '낸 사람', type: 'select', options: payerOptions() },
      { key: 'memo', label: '메모', type: 'textarea', ph: '조식, 와이파이 등 (예약번호 · 카드 번호는 적지 마세요)' },
    ],
    onSave: v => {
      if (!v.name && !v.nameLocal) return '숙소 이름을 적어 주세요';
      if (v.checkIn && v.checkOut && v.checkOut < v.checkIn) return '체크아웃이 체크인보다 빨라요';
      if (v.coords && !parseLatLng(v.coords)) return '좌표 형식을 확인해 주세요 (예: 31.23, 121.49)';
      if (isNew) t.stays.push(Object.assign({ id: uid() }, v)); else Object.assign(s, v);
    },
    onDelete: isNew ? null : () => {
      t.stays = t.stays.filter(x => x !== s);
      Object.keys(t.days).forEach(d => { t.days[d] = t.days[d].filter(it => !(it.kind === 'stay' && it.refId === s.id)); });
    },
  });
}
function bigBtn(kind, id) { return `<button class="chip" data-act="big" data-kind="${kind}" data-id="${id}">🗣️ 현지어로 보여주기</button>`; }
function stayCard(t, s, compact) {
  const n = nights(s.checkIn, s.checkOut);
  return `<div class="card">
    <div data-act="editStay" data-id="${s.id}" style="cursor:pointer">
      <h3>🏨 ${esc(s.name || s.nameLocal)}</h3>
      ${s.nameLocal && s.name ? `<div class="local">${esc(s.nameLocal)}</div>` : ''}
      <div class="meta">${fmtD(s.checkIn)} ${esc(s.inTime || '')} ~ ${fmtD(s.checkOut)} ${esc(s.outTime || '')}${n > 0 ? ' · ' + n + '박' : ''}</div>
      ${!compact && s.addressLocal ? `<div class="memo">${esc(s.addressLocal)}</div>` : ''}
      ${!compact && s.address ? `<div class="meta">${esc(s.address)}</div>` : ''}
      ${!compact && s.cost ? `<div class="meta">💳 ${money(s.cost, s.cur)}</div>` : ''}
      ${!compact && s.memo ? `<div class="memo">${esc(s.memo)}</div>` : ''}
    </div>
    ${mapButtons(t, s, (s.nameLocal || s.addressLocal ? bigBtn('stay', s.id) : '') + (s.phone ? `<a class="chip" href="tel:${esc(s.phone.replace(/[^\d+]/g, ''))}">📞 전화</a>` : ''))}
  </div>`;
}
function showBig(p) {
  const el = $('#bigtext');
  el.innerHTML = `<div class="zh">${esc(p.nameLocal || p.name || '')}</div>
    ${p.addressLocal ? `<div class="zh2">${esc(p.addressLocal)}</div>` : ''}
    <div class="ko">${esc(p.name || '')} · 화면을 누르면 닫혀요</div>`;
  el.hidden = false;
}

/* ---------- 일정 ---------- */
/* ---------- 교통편 (일정 안의 kind: 'ride') ---------- */
function rideLocOptions(t) {
  const o = [['', '✏️ 직접 입력 (아래 칸)']];
  t.stays.forEach(s => o.push(['stay:' + s.id, '🏨 ' + (s.name || s.nameLocal)]));
  t.flights.forEach(f => {
    if (f.depAirport) o.push(['dep:' + f.id, '✈️ ' + f.depAirport + ' (' + (f.kind || '항공') + ' 출발)']);
    if (f.arrAirport) o.push(['arr:' + f.id, '✈️ ' + f.arrAirport + ' (' + (f.kind || '항공') + ' 도착)']);
  });
  t.places.forEach(p => o.push(['place:' + p.id, (CAT[p.cat] ? CAT[p.cat][1] : '📍') + ' ' + (p.name || p.nameLocal)]));
  return o;
}
function resolveLoc(t, key, name, local) {
  const [k, id] = String(key || '').split(':');
  if (k === 'stay') { const s = t.stays.find(x => x.id === id); if (s) return s; }
  if (k === 'place') { const p = t.places.find(x => x.id === id); if (p) return p; }
  if (k === 'dep' || k === 'arr') {
    const f = t.flights.find(x => x.id === id);
    if (f) return { name: k === 'dep' ? f.depAirport : f.arrAirport, nameLocal: local || '' };
  }
  if (name || local) return { name: name || '', nameLocal: local || '' };
  return null;
}
const rideFrom = (t, it) => resolveLoc(t, it.from, it.fromName, it.fromLocal);
const rideTo = (t, it) => resolveLoc(t, it.to, it.toName, it.toLocal);
const locName = p => (p ? (p.name || p.nameLocal || '') : '?');
function rideRoute(t, it) {
  const r = RIDE[it.mode] || RIDES[RIDES.length - 1];
  return [r, rideFrom(t, it), rideTo(t, it)];
}
function rideForm(t, day, it) {
  const isNew = !it;
  const days = tripDays(t);
  const defDay = day && days.includes(day) ? day : (days[0] || '');
  const v0 = Object.assign({ date: defDay, mode: 'taxi', cur: t.lastCur || 'KRW', payer: t.lastPayer || '' }, it || {});
  if (!isNew) v0.date = day;
  openForm({
    title: isNew ? '교통편 추가 🚆' : '교통편 수정',
    top: '<p class="hint">공항 ↔ 호텔, 도시 간 기차처럼 따로 챙길 이동을 적어요. 목록에 없는 곳은 "직접 입력"을 고르고 아래 칸에 적어 주세요. 공항을 골랐을 때도 현지어(예: 浦东机场)를 적으면 지도 검색이 정확해져요.</p>',
    values: v0,
    fields: [
      { row: [{ key: 'mode', label: '수단', type: 'select', options: RIDES.map(r => [r[0], r[1] + ' ' + r[2]]) }, { key: 'date', label: '날짜', type: 'date' }] },
      { key: 'from', label: '출발', type: 'select', options: rideLocOptions(t) },
      { row: [{ key: 'fromName', label: '출발 직접 입력', ph: '예: 푸둥공항' }, { key: 'fromLocal', label: '현지어', ph: '예: 浦东机场' }] },
      { key: 'to', label: '도착', type: 'select', options: rideLocOptions(t) },
      { row: [{ key: 'toName', label: '도착 직접 입력', ph: '예: 상하이역' }, { key: 'toLocal', label: '현지어', ph: '예: 上海站' }] },
      { row: [{ key: 'time', label: '출발 시각', type: 'time' }, { key: 'rideMin', label: '걸리는 시간 (분)', type: 'number', ph: '예: 50' }] },
      { row: [{ key: 'cost', label: '요금', type: 'number', ph: '0' }, { key: 'cur', label: '통화', type: 'select', options: CURS.map(c => [c[0], c[0] + ' ' + c[1]]) }] },
      { key: 'payer', label: '낸 사람', type: 'select', options: payerOptions() },
      { key: 'route', label: '노선 · 타는 곳', type: 'textarea', ph: '예: 2호선 → 10호선 환승, 3번 출구 / 기차 G7012 8호차' },
      { key: 'memo', label: '메모', type: 'textarea' },
    ],
    onSave: v => {
      if (!resolveLoc(t, v.from, v.fromName, v.fromLocal) && !resolveLoc(t, v.to, v.toName, v.toLocal)) return '출발이나 도착 중 하나는 적어 주세요';
      if (!v.date) return '날짜를 골라 주세요 (여행 날짜를 먼저 넣어 주세요)';
      if (v.cost) { t.lastCur = v.cur; t.lastPayer = v.payer; }
      const date = v.date; delete v.date;
      if (isNew) { dayList(t, date).push(Object.assign({ id: uid(), kind: 'ride', move: '', moveMin: '' }, v)); return; }
      Object.assign(it, v);
      if (date !== day) { t.days[day] = dayList(t, day).filter(x => x !== it); dayList(t, date).push(it); }
    },
    onDelete: isNew ? null : () => { t.days[day] = dayList(t, day).filter(x => x !== it); },
  });
}
function allRides(t) {
  const out = [];
  Object.keys(t.days).forEach(d => t.days[d].forEach(it => { if (it.kind === 'ride') out.push({ day: d, it }); }));
  return out.sort((a, b) => (a.day + (a.it.time || '')).localeCompare(b.day + (b.it.time || '')));
}
function rideBody(t, it, day, showDate) {
  const [r, from, to] = rideRoute(t, it);
  const info = [it.rideMin && '⏱️ ' + minText(it.rideMin), it.cost && '💳 ' + money(it.cost, it.cur), it.payer && esc(it.payer)].filter(Boolean).join(' · ');
  return `<h3>${r[1]} ${esc(r[2])}</h3>
    <div class="meta">${showDate ? fmtD(day) + ' ' + esc(it.time || '') + ' · ' : ''}${esc(locName(from))} → ${esc(locName(to))}</div>
    ${info ? `<div class="meta">${info}</div>` : ''}
    ${it.route ? `<div class="memo">🧭 ${esc(it.route)}</div>` : ''}
    ${it.memo ? `<div class="memo">${esc(it.memo)}</div>` : ''}`;
}
function rideMapBtns(t, it) {
  const [r, from, to] = rideRoute(t, it);
  if (!to) return '';
  return `<div class="mapbtns">${routeButtons(t, from, to, r[3])}</div>`;
}

function resolveItem(t, it) {
  if (it.kind === 'ride') { const [r, f, to] = rideRoute(t, it); return { name: r[2] + ' ' + locName(f) + ' → ' + locName(to), ride: true }; }
  if (it.kind === 'place') return t.places.find(p => p.id === it.refId) || { name: '(지워진 장소)' };
  if (it.kind === 'stay') { const s = t.stays.find(x => x.id === it.refId); return s ? Object.assign({ cat: 'stay' }, s) : { name: '(지워진 숙소)' }; }
  return { name: it.title || '메모', note: true };
}
function itemEmoji(t, it, p) {
  if (it.kind === 'stay') return '🏨';
  if (it.kind === 'note') return '📝';
  return CAT[p.cat] ? CAT[p.cat][1] : '📍';
}
function dayList(t, day) { if (!t.days[day]) t.days[day] = []; return t.days[day]; }
function itemForm(t, day, it) {
  const p = resolveItem(t, it);
  const fields = [];
  if (it.kind === 'note') fields.push({ key: 'title', label: '할 일', ph: '예: 마사지, 자유시간' });
  fields.push({ key: 'time', label: '시간', type: 'time' });
  fields.push({ row: [{ key: 'move', label: '앞 일정에서 이동', type: 'select', options: MOVES.map(m => [m[0], m[1] + ' ' + m[2]]) }, { key: 'moveMin', label: '이동 시간 (분)', type: 'number', ph: '예: 25' }] });
  fields.push({ key: 'stayMin', label: '머무를 시간 (분)', type: 'number', ph: '예: 90' });
  fields.push({ key: 'memo', label: '메모', type: 'textarea' });
  openForm({
    title: (it.kind === 'note' ? '📝 ' : '') + (p.name || p.nameLocal || '일정'),
    top: it.kind !== 'note' ? '<p class="hint">이동 시간은 지도 앱의 길찾기에서 확인하고 적어 주세요.</p>' : '',
    values: it,
    fields,
    onSave: v => { Object.assign(it, v); },
    onDelete: () => { t.days[day] = dayList(t, day).filter(x => x !== it); },
  });
}
function addItem(t, day, kind, refId, title) {
  const it = { id: uid(), kind, refId: refId || '', title: title || '', time: '', move: '', moveMin: '', memo: '' };
  dayList(t, day).push(it);
  save(); render();
  return it;
}
function addItemSheet(t, day) {
  const used = new Set(Object.values(t.days).flat().filter(it => it.kind === 'place').map(it => it.refId));
  const list = q => {
    const ql = (q || '').toLowerCase();
    const places = t.places.filter(p => !ql || [p.name, p.nameLocal, p.area, p.memo].join(' ').toLowerCase().includes(ql))
      .sort((a, b) => (used.has(a.id) - used.has(b.id)) || ((b.must ? 1 : 0) - (a.must ? 1 : 0)));
    return places.map(p => `<button class="pick" data-act="pickPlace" data-id="${p.id}"><span style="font-size:22px">${CAT[p.cat] ? CAT[p.cat][1] : '📍'}</span>
      <span><b>${esc(p.name || p.nameLocal)}</b>${p.must ? ' ⭐' : ''}<small>${esc(p.nameLocal && p.name ? p.nameLocal : '')} ${used.has(p.id) ? '· ' + esc(placeDays(t, p.id).join(', ')) + '에 있음' : ''}</small></span></button>`).join('')
      || '<p class="hint">장소 목록이 비어 있어요. 아래 "새 장소"로 넣어 주세요.</p>';
  };
  openSheet(`<h2>${fmtD(day)} 일정 추가</h2>
    <div class="row" style="margin-bottom:10px"><button class="btn" data-act="newPlaceToDay">＋ 새 장소</button><button class="btn" data-act="rideToDay">🚆 교통편</button><button class="btn" data-act="noteToDay">📝 메모</button></div>
    ${t.stays.length ? '<div class="section-title" style="margin-top:4px">숙소</div>' + t.stays.map(s => `<button class="pick" data-act="pickStay" data-id="${s.id}"><span style="font-size:22px">🏨</span><span><b>${esc(s.name || s.nameLocal)}</b><small>${fmtD(s.checkIn)} ~ ${fmtD(s.checkOut)}</small></span></button>`).join('') : ''}
    <div class="section-title">장소 목록에서 고르기</div>
    <input class="search" id="pick-q" placeholder="🔍 이름으로 찾기">
    <div id="pick-list">${list('')}</div>`);
  $('#pick-q').oninput = e => { $('#pick-list').innerHTML = list(e.target.value); };
  sheetCtx = { t, day };
}
let sheetCtx = null;

function autoCards(t, day) {
  let h = '';
  t.flights.filter(f => (f.depTime || '').slice(0, 10) === day || (f.arrTime || '').slice(0, 10) === day)
    .forEach(f => { h += flightCard(t, f).replace('class="card ', 'class="card auto '); });
  t.stays.forEach(s => {
    if (!s.checkIn) return;
    let label = '';
    if (s.checkIn === day) label = '오늘 체크인';
    else if (s.checkOut === day) label = '오늘 체크아웃';
    else if (s.checkIn < day && (!s.checkOut || day < s.checkOut)) label = '오늘 밤 숙소';
    if (label) h += stayCard(t, s, true).replace('class="card"', 'class="card auto"').replace('<h3>🏨 ', `<span class="badge">${label}</span><h3>🏨 `);
  });
  return h;
}
function renderPlan(t, day) {
  const days = tripDays(t);
  if (!days.length) {
    return `<div class="empty">여행 날짜를 넣으면 날짜별 일정을 짤 수 있어요.<br><br><button class="btn primary" data-act="editTrip">📅 날짜 넣기</button></div>`;
  }
  if (!day || !days.includes(day)) day = days.includes(todayIso()) ? todayIso() : days[0];
  curDay = day;
  const chips = days.map((d, i) => `<a class="chip ${d === day ? 'on' : ''}" href="#/trip/${t.id}/plan/${d}">${i + 1}일차 <small>${fmtD(d)}</small></a>`).join('');
  const items = dayList(t, day);
  let moveSum = 0;
  let body = '';
  items.forEach((it, i) => {
    const tools = `<div class="tools"><button class="icon-btn" data-act="up" data-id="${it.id}" aria-label="위로">▲</button><button class="icon-btn" data-act="down" data-id="${it.id}" aria-label="아래로">▼</button></div>`;
    if (it.kind === 'ride') {
      moveSum += Number(it.rideMin) || 0;
      body += `<div class="card ride"><div class="item">
        <div class="time">${esc(it.time || '--:--')}</div>
        <div class="body" data-act="editItem" data-id="${it.id}" style="cursor:pointer">${rideBody(t, it, day, false)}</div>
        ${tools}</div>${rideMapBtns(t, it)}</div>`;
      return;
    }
    const p = resolveItem(t, it);
    const pi = i > 0 ? items[i - 1] : null;
    const prev = !pi ? null : pi.kind === 'ride' ? rideTo(t, pi) : resolveItem(t, pi);
    if (it.moveMin) moveSum += Number(it.moveMin) || 0;
    if ((i > 0 && pi.kind !== 'ride') || it.move || it.moveMin) {
      const mv = MOVE[it.move || ''];
      const label = (it.move || it.moveMin) ? `${mv && it.move ? mv[1] + ' ' + mv[2] : '이동'} ${it.moveMin ? minText(it.moveMin) : ''}` : '';
      body += `<div class="move">${label ? `<b>${label}</b>` : `<button class="add" data-act="editItem" data-id="${it.id}">＋ 이동 시간 넣기</button>`}
        ${!p.note ? routeButtons(t, prev && !prev.note && !prev.ride ? prev : null, p, it.move) : ''}</div>`;
    }
    body += `<div class="card"><div class="item">
      <div class="time">${esc(it.time || '--:--')}</div>
      <div class="body" data-act="editItem" data-id="${it.id}" style="cursor:pointer">
        <h3>${itemEmoji(t, it, p)} ${esc(p.name || p.nameLocal)}${p.must ? ' ⭐' : ''}</h3>
        ${p.nameLocal && p.name && !p.note ? `<div class="local">${esc(p.nameLocal)}</div>` : ''}
        ${awardBadges(p)}
        ${it.stayMin ? `<div class="meta">⏱️ ${minText(it.stayMin)} 머무름</div>` : ''}
        ${it.memo ? `<div class="memo">${esc(it.memo)}</div>` : ''}
      </div>
      ${tools}
    </div>${!p.note ? mapButtons(t, p, p.nameLocal ? bigBtn(it.kind, it.refId) : '') : ''}</div>`;
  });
  if (!items.length) body = `<div class="empty">아직 일정이 없어요.<br>오른쪽 아래 ＋ 로 장소를 넣어 보세요.</div>`;
  const spent = allCosts(t).filter(c => (c.src === 'exp' || c.src === 'ride') && c.date === day).reduce((s, c) => s + (toKRW(t, c.amount, c.cur) || 0), 0);
  return `<div class="days" id="days">${chips}</div>
    ${autoCards(t, day)}
    ${body}
    ${items.length > 1 ? `<div class="row end" style="margin-bottom:12px"><button class="btn ghost" data-act="sortTime">🕘 시간순 정렬</button></div>` : ''}
    <div class="card summary">
      <div><b>${items.length}</b><span>일정</span></div>
      <div><b>${minText(moveSum)}</b><span>이동 합계</span></div>
      <div><b>${spent ? won(spent) : '-'}</b><span>오늘 쓴 돈</span></div>
    </div>`;
}
let curDay = null;

/* ---------- 장소 목록 ---------- */
let placeFilter = 'all';
function renderPlaces(t) {
  const filters = [['all', '전체']].concat(CATS.map(c => [c[0], c[1] + ' ' + c[2]]), [['must', '⭐ 꼭'], ['mich', '미슐랭'], ['blue', '블루리본']]);
  const match = p => placeFilter === 'all' || p.cat === placeFilter || (placeFilter === 'must' && p.must) || (placeFilter === 'mich' && p.mich) || (placeFilter === 'blue' && p.blue);
  const list = t.places.filter(match).sort((a, b) => ((b.must ? 1 : 0) - (a.must ? 1 : 0)));
  const cards = list.map(p => {
    const inDays = placeDays(t, p.id);
    return `<div class="card">
      <div data-act="editPlace" data-id="${p.id}" style="cursor:pointer">
        <h3>${CAT[p.cat] ? CAT[p.cat][1] : '📍'} ${esc(p.name || p.nameLocal)}${p.must ? ' ⭐' : ''}</h3>
        ${p.nameLocal && p.name ? `<div class="local">${esc(p.nameLocal)}</div>` : ''}
        ${awardBadges(p)}
        <div class="meta">${[p.area, p.hours && '🕘 ' + p.hours, p.cost && '💳 ' + p.cost].filter(Boolean).map(esc).join(' · ')}</div>
        ${p.memo ? `<div class="memo">${esc(p.memo)}</div>` : ''}
      </div>
      ${mapButtons(t, p, (p.nameLocal ? bigBtn('place', p.id) : '') + `<button class="chip" data-act="placeToDay" data-id="${p.id}">📅 ${inDays.length ? esc(inDays.join(', ')) : '일정에 넣기'}</button>`)}
    </div>`;
  }).join('');
  return `<div class="days">${filters.map(f => `<button class="chip ${placeFilter === f[0] ? 'on' : ''}" data-act="filter" data-f="${f[0]}">${f[1]}</button>`).join('')}</div>
    <div class="card"><div class="hint" style="margin-bottom:6px">맛집 찾아보기 → 찾은 곳은 ＋ 로 넣고 미슐랭 · 블루리본 표시를 골라 주세요</div>
      <div class="row">${aTag('', 'https://guide.michelin.com/kr/ko/restaurants', '🍴 미슐랭 가이드')}${aTag('', 'https://www.bluer.co.kr/', '🎀 블루리본')}</div></div>
    ${cards || '<div class="empty">가고 싶은 곳을 모아 두는 곳이에요.<br>오른쪽 아래 ＋ 로 넣어 보세요.</div>'}`;
}

/* ---------- 경비 ---------- */
function payerOptions() { return [['', '선택 안 함'], ['같이', '👫 같이 (공동)']].concat(db.settings.people.map(p => [p, p])); }
function toKRW(t, amount, cur) {
  amount = Number(amount) || 0;
  if (!cur || cur === 'KRW') return amount;
  const r = Number(t.rates[cur]);
  return r > 0 ? amount * r : null;
}
function allCosts(t) {
  const list = t.expenses.map(e => Object.assign({ src: 'exp' }, e));
  t.flights.forEach(f => { if (f.cost) list.push({ id: f.id, src: 'flight', cat: 'air', date: (f.depTime || '').slice(0, 10), title: [f.airline, f.flightNo].filter(Boolean).join(' ') || '항공권', amount: f.cost, cur: f.cur || 'KRW', payer: f.payer || '' }); });
  t.stays.forEach(s => { if (s.cost) list.push({ id: s.id, src: 'stay', cat: 'stay', date: s.checkIn || '', title: s.name || s.nameLocal || '숙소', amount: s.cost, cur: s.cur || 'KRW', payer: s.payer || '' }); });
  allRides(t).forEach(({ day, it }) => {
    if (!it.cost) return;
    const [r, f, to] = rideRoute(t, it);
    list.push({ id: it.id, src: 'ride', cat: 'trans', date: day, title: r[2] + ' ' + locName(f) + ' → ' + locName(to), amount: it.cost, cur: it.cur || 'KRW', payer: it.payer || '' });
  });
  return list;
}
function expenseForm(t, e) {
  const isNew = !e;
  e = e || {};
  const days = tripDays(t);
  const defDay = curDay && days.includes(curDay) ? curDay : (days.includes(todayIso()) ? todayIso() : (t.start || todayIso()));
  openForm({
    title: isNew ? '경비 적기 💰' : '경비 수정',
    values: Object.assign({ date: defDay, cat: 'food', cur: t.lastCur || 'KRW', payer: t.lastPayer || '' }, e),
    fields: [
      { key: 'title', label: '내용', ph: '예: 샤오롱바오 점심' },
      { row: [{ key: 'amount', label: '금액', type: 'number', ph: '0' }, { key: 'cur', label: '통화', type: 'select', options: CURS.map(c => [c[0], c[0] + ' ' + c[1]]) }] },
      { row: [{ key: 'cat', label: '분류', type: 'select', options: EXP_CATS.map(c => [c[0], c[1] + ' ' + c[2]]) }, { key: 'date', label: '날짜', type: 'date' }] },
      { key: 'payer', label: '낸 사람', type: 'select', options: payerOptions() },
      { key: 'memo', label: '메모', type: 'textarea' },
    ],
    onSave: v => {
      if (!v.amount || v.amount <= 0) return '금액을 적어 주세요';
      if (!v.title) v.title = EXP_CAT[v.cat] ? EXP_CAT[v.cat][2] : '경비';
      t.lastCur = v.cur; t.lastPayer = v.payer;
      if (v.cur !== 'KRW' && !(Number(t.rates[v.cur]) > 0)) setTimeout(() => toast(v.cur + ' 환율을 경비 탭에 넣으면 원화 합계에 들어가요'), 300);
      if (isNew) t.expenses.push(Object.assign({ id: uid() }, v)); else Object.assign(e, v);
    },
    onDelete: isNew ? null : () => { t.expenses = t.expenses.filter(x => x !== e); },
  });
}
function renderMoney(t) {
  const costs = allCosts(t);
  if (!costs.length) {
    return `<div class="empty">여행에서 쓴 돈을 적는 곳이에요.<br>항공권 · 숙소에 금액을 넣으면 여기에 같이 모여요.<br><br><button class="btn primary" data-act="newExpense">💰 첫 경비 적기</button></div>`;
  }
  let total = 0; const missing = new Set(); const byCat = {}; const byPayer = {}; const byCur = {};
  let local = 0;
  costs.forEach(c => {
    const k = toKRW(t, c.amount, c.cur);
    byCur[c.cur || 'KRW'] = (byCur[c.cur || 'KRW'] || 0) + Number(c.amount);
    if (k == null) { missing.add(c.cur); return; }
    total += k;
    if (c.cat !== 'air' && c.cat !== 'stay') local += k;
    byCat[c.cat] = (byCat[c.cat] || 0) + k;
    const py = c.payer || '미지정';
    byPayer[py] = (byPayer[py] || 0) + k;
  });
  const dayN = Math.max(1, tripDays(t).length);
  const maxCat = Math.max(1, ...Object.values(byCat));
  const catRows = EXP_CATS.filter(c => byCat[c[0]]).map(c => `<div class="line"><span>${c[1]} ${c[2]}</span><span class="amt">${won(byCat[c[0]])}</span></div>
    <div class="bar"><i style="width:${(byCat[c[0]] / maxCat * 100).toFixed(1)}%"></i></div>`).join('');
  const payerRows = Object.entries(byPayer).map(([k, v]) => `<div class="line"><span>${k === '같이' ? '👫 같이' : esc(k)}</span><span class="amt">${won(v)}</span></div>`).join('');
  const usedCurs = [...new Set(costs.map(c => c.cur || 'KRW'))].filter(c => c !== 'KRW');
  const rateRows = usedCurs.map(c => `<div class="rate">1 ${c} =<input type="number" inputmode="decimal" step="any" value="${esc(t.rates[c] || '')}" data-rate="${c}" placeholder="환율">원</div>`).join('');
  const curRows = Object.entries(byCur).map(([c, v]) => `<div class="line"><small>${c}</small><span class="amt">${money(v, c)}</span></div>`).join('');

  const sorted = costs.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  let lastDate = null; let listHtml = '';
  sorted.forEach(c => {
    if (c.date !== lastDate) { lastDate = c.date; listHtml += `<div class="section-title">${c.date ? fmtD(c.date) : '날짜 없음'}</div>`; }
    const k = toKRW(t, c.amount, c.cur);
    const cat = EXP_CAT[c.cat] || EXP_CATS[6];
    const act = { exp: 'editExpense', flight: 'editFlight', stay: 'editStay', ride: 'editRide' }[c.src];
    const srcLabel = { flight: ' · 예약 금액', stay: ' · 예약 금액', ride: ' · 교통편' }[c.src] || '';
    listHtml += `<div class="card" style="padding:4px 14px"><div class="exp" data-act="${act}" data-id="${c.id}" data-day="${esc(c.date || '')}">
      <span class="e">${cat[1]}</span>
      <span class="t">${esc(c.title)}<small>${cat[2]}${c.payer ? ' · ' + esc(c.payer) : ''}${srcLabel}</small></span>
      <span class="a">${money(c.amount, c.cur)}${c.cur && c.cur !== 'KRW' ? `<small>${k == null ? '환율 없음' : '≈ ' + won(k)}</small>` : ''}</span>
    </div></div>`;
  });

  return `<div class="card">
      <div class="hint">총 비용 (원화 환산)</div>
      <div class="big-money">${won(total)}</div>
      <div class="meta">1인당 ${won(total / 2)} · 현지 지출 하루 평균 ${won(local / dayN)}</div>
      ${missing.size ? `<div class="warn" style="margin-top:6px">⚠️ ${[...missing].join(', ')} 환율이 없어 합계에서 빠졌어요. 아래에 넣어 주세요.</div>` : ''}
    </div>
    ${usedCurs.length ? `<div class="card"><h3 style="margin-bottom:8px">💱 환율</h3>${rateRows}<div class="hint">직접 넣어요. 카드 청구 금액과는 조금 다를 수 있어요.</div></div>` : ''}
    <div class="card"><h3 style="margin-bottom:8px">분류별</h3>${catRows || '<div class="hint">환율을 넣으면 보여요</div>'}</div>
    <div class="card"><h3 style="margin-bottom:8px">낸 사람별</h3>${payerRows || '<div class="hint">-</div>'}</div>
    <div class="card"><h3 style="margin-bottom:8px">통화별 (환산 전)</h3>${curRows}</div>
    ${listHtml}`;
}

/* ---------- 더보기 ---------- */
function renderMore(t) {
  const s = db.settings;
  return `<div class="card"><h3>✏️ 여행 정보</h3><div class="meta">${esc(t.title)} · ${esc(t.dest || '')} · ${tripRange(t)}</div>
      <div class="row" style="margin-top:10px"><button class="btn" data-act="editTrip">수정</button></div></div>
    <div class="card"><h3>💌 남편에게 보내기</h3>
      <p class="hint">일정을 다 짠 뒤 보내 주세요. 받은 쪽에서 열면 그대로 저장돼요. 고친 뒤 다시 보내면 새 내용으로 바뀌어요.</p>
      <button class="btn primary block" data-act="shareLink">🔗 링크로 보내기 (카톡 등)</button>
      <button class="btn block" data-act="shareFile">📄 파일로 보내기</button>
      <p class="hint">링크: 받은 쪽은 링크를 복사 → 홈 화면 앱 첫 화면 "🔗 받은 링크 붙여넣기". 파일: 받은 쪽에서 "파일에 저장" → 앱 첫 화면 "📥 파일에서 불러오기".</p></div>
    <div class="card"><h3>🗺️ 지도 여는 방식</h3>
      <div class="row" style="margin-top:8px">
        <button class="chip ${s.openMode !== 'app' ? 'on' : ''}" data-act="openMode" data-v="web">웹 링크 (기본)</button>
        <button class="chip ${s.openMode === 'app' ? 'on' : ''}" data-act="openMode" data-v="app">지도 앱 바로 열기</button>
      </div>
      <p class="hint">웹 링크가 지도 앱으로 안 넘어가면 "지도 앱 바로 열기"로 바꿔 보세요. 이때는 AMAP · 구글맵 앱이 깔려 있어야 해요.</p></div>
    <div class="card"><h3>👫 우리 이름</h3><p class="hint">경비의 "낸 사람"에 나와요. 쉼표로 나눠 적어요.</p>
      <div class="row"><input class="search" style="margin:0;flex:1" id="people" value="${esc(s.people.join(', '))}"><button class="btn" data-act="savePeople">저장</button></div></div>
    <div class="card"><h3>📍 좌표 · 링크 넣는 법</h3>
      <p class="memo">• 구글맵: 장소를 길게 누르면 위쪽에 "31.23, 121.49" 같은 숫자가 나와요. 눌러서 복사 → 좌표 칸에 붙여넣기.
• AMAP: 장소 → 공유(分享) → 링크 복사 → 지도 링크 칸에 붙여넣기.
• 좌표가 없어도 현지어 이름만 있으면 지도 앱에서 이름으로 찾아요.
• 중국 안 장소는 AMAP · 구글맵 모두 같은 중국식 좌표를 보여줘서 그대로 넣으면 돼요.</p></div>
    <div class="card"><button class="btn danger" data-act="deleteTrip">🗑️ 이 여행 지우기</button></div>`;
}

/* ---------- 화면 그리기 ---------- */
function render() { route(); }
function route() {
  const h = location.hash || '#/';
  if (h.startsWith('#import=')) { handleImportLink(h.slice(8)); return; }
  const m = h.match(/^#\/trip\/([^/]+)(?:\/(\w+))?(?:\/(\d{4}-\d{2}-\d{2}))?/);
  if (m) {
    const t = getTrip(m[1]);
    if (!t) { location.hash = '#/'; return; }
    renderTrip(t, m[2] || 'plan', m[3]);
  } else renderHome();
}
function isStandalone() { return navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches; }
function renderHome() {
  curTrip = null;
  document.title = APP_NAME;
  const trips = db.trips.slice().sort((a, b) => {
    const pa = tripStatus(a), pb = tripStatus(b);
    const da = pa && pa[1] === 'gray' ? 1 : 0, dbb = pb && pb[1] === 'gray' ? 1 : 0;
    if (da !== dbb) return da - dbb;
    return da ? (b.start || '').localeCompare(a.start || '') : (a.start || '9').localeCompare(b.start || '9');
  });
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const install = ios && !isStandalone() && !db.settings.hideInstall
    ? `<div class="card auto"><b>📲 홈 화면에 앱으로 깔기</b><div class="memo">사파리 아래 공유 버튼(□↑) → "홈 화면에 추가". 깔고 나면 인터넷이 없어도 열려요.</div>
       <div class="row end"><button class="btn ghost" data-act="hideInstall">닫기</button></div></div>` : '';
  const cards = trips.map(t => {
    const st = tripStatus(t);
    return `<div class="card trip" data-act="openTrip" data-id="${t.id}">
      <div class="emoji">${esc(t.emoji || '✈️')}</div>
      <div class="body"><h3>${esc(t.title)}</h3><div class="meta">${esc(t.dest || '')}${t.dest ? ' · ' : ''}${tripRange(t)}</div></div>
      ${st ? `<span class="badge ${st[1]}">${st[0]}</span>` : ''}
    </div>`;
  }).join('');
  $('#app').innerHTML = `<header class="top"><h1>${APP_NAME}</h1></header>
    <main class="home">
      ${install}
      ${cards || `<div class="empty">❤️ 첫 여행을 만들어 볼까요?<br><br><button class="btn primary" data-act="newTrip">＋ 새 여행</button><br><br><button class="btn ghost" data-act="sample">예시 여행 구경하기</button></div>`}
      <div class="section-title">받기 · 백업</div>
      <button class="btn block" data-act="pasteLink">🔗 받은 링크 붙여넣기</button>
      <button class="btn block" data-act="importFile">📥 파일에서 불러오기</button>
      ${db.trips.length ? '<button class="btn block" data-act="backup">💾 전체 백업 파일 만들기</button>' : ''}
      <p class="hint" style="text-align:center">기록은 이 휴대폰 안에만 저장돼요. 가끔 백업해 두세요.</p>
    </main>
    <button class="fab" data-act="newTrip" aria-label="새 여행">＋</button>`;
  $('#app').className = 'home';
}
let curTrip = null;
function renderTrip(t, tab, day) {
  curTrip = t;
  document.title = t.title + ' · ' + APP_NAME;
  let content = '';
  if (tab === 'places') content = renderPlaces(t);
  else if (tab === 'flights') {
    // 항공권과 교통편을 날짜 · 시각 순으로 함께
    const rows = t.flights.map(f => ({ k: (f.depTime || '9999').replace('T', ' '), h: flightCard(t, f) }))
      .concat(allRides(t).map(({ day: d, it }) => ({
        k: d + ' ' + (it.time || '99:99'),
        h: `<div class="card ride"><div data-act="editRide" data-day="${d}" data-id="${it.id}" style="cursor:pointer">${rideBody(t, it, d, true)}</div>${rideMapBtns(t, it)}</div>`,
      })));
    rows.sort((a, b) => a.k.localeCompare(b.k));
    content = rows.map(r => r.h).join('') || '<div class="empty">항공권과 교통편(공항 ↔ 호텔, 기차 등)을 넣는 곳이에요.<br>오른쪽 아래 ＋</div>';
  } else if (tab === 'stays') {
    const st = t.stays.slice().sort((a, b) => (a.checkIn || '').localeCompare(b.checkIn || ''));
    content = st.map(s => stayCard(t, s)).join('') || '<div class="empty">숙소를 넣어 주세요.<br>오른쪽 아래 ＋</div>';
  } else if (tab === 'money') content = renderMoney(t);
  else if (tab === 'more') content = renderMore(t);
  else { tab = 'plan'; content = renderPlan(t, day); }
  const fabAct = { plan: 'addItem', places: 'newPlace', flights: 'newTransport', stays: 'newStay', money: 'newExpense' }[tab];
  $('#app').className = '';
  $('#app').innerHTML = `<header class="top"><button data-act="home" aria-label="처음으로">‹</button>
      <h1>${esc(t.emoji || '✈️')} ${esc(t.title)}<span class="sub">${esc(t.dest || '')} · ${tripRange(t)}</span></h1></header>
    <main>${content}</main>
    ${fabAct && !(tab === 'plan' && !tripDays(t).length) ? `<button class="fab" data-act="${fabAct}" aria-label="추가">＋</button>` : ''}
    <nav class="tabs">${TABS.map(x => `<a href="#/trip/${t.id}/${x[0]}" class="${x[0] === tab ? 'on' : ''}"><span class="i">${x[1]}</span>${x[2]}</a>`).join('')}</nav>`;
  if (tab === 'plan') { const on = document.querySelector('#days .chip.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  if (tab === 'money') {
    document.querySelectorAll('[data-rate]').forEach(inp => inp.addEventListener('change', () => {
      const v = Number(inp.value);
      if (v > 0) t.rates[inp.dataset.rate] = v; else delete t.rates[inp.dataset.rate];
      save(); render();
    }));
  }
}

/* ---------- 보내기 · 받기 ---------- */
function b64u(buf) {
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64u(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s); const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}
async function encodeTrip(t) {
  const bytes = new TextEncoder().encode(JSON.stringify({ app: 'yjd-travel', type: 'trip', v: 1, trip: t }));
  if (window.CompressionStream) {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return 'z' + b64u(new Uint8Array(await new Response(stream).arrayBuffer()));
  }
  return 'j' + b64u(bytes);
}
async function decodeTrip(code) {
  let bytes = unb64u(code.slice(1));
  if (code[0] === 'z') {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
function safeName(s) { return String(s || '여행').replace(/[\\/:*?"<>|]/g, '_').slice(0, 40); }
function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
async function shareFile(name, text, title) {
  try {
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  download(name, text);
}
async function shareLink(t) {
  if (location.protocol === 'file:') { toast('링크 보내기는 앱을 인터넷에 올린 뒤에 쓸 수 있어요'); return; }
  const url = location.origin + location.pathname + '#import=' + await encodeTrip(t);
  if (url.length > 60000) toast('일정이 많아 링크가 길어요. 안 열리면 파일로 보내 주세요.');
  if (navigator.share) {
    try { await navigator.share({ title: t.title, text: t.title + ' 여행 일정이에요 ✈️❤️', url }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); toast('링크를 복사했어요. 카톡에 붙여넣어 보내세요.'); }
  catch (e) { window.prompt('이 링크를 복사해서 보내세요', url); }
}
async function handleImportLink(code) {
  const link = location.href;
  history.replaceState(null, '', location.pathname + location.search);
  renderHome();
  try { askImport(await decodeTrip(code), link); } catch (e) { toast('링크를 읽지 못했어요. 파일로 다시 받아 주세요.'); }
}
function pasteLinkSheet() {
  openSheet(`<h2>🔗 받은 링크 붙여넣기</h2>
    <p class="hint">카톡으로 받은 여행 링크를 길게 눌러 복사한 뒤 여기에 붙여넣어 주세요.</p>
    <textarea class="search" id="paste-in" rows="4" placeholder="https://…#import=…"></textarea>
    <div class="row"><button class="btn primary" id="paste-ok">받기</button><button class="btn" data-act="closeSheet">취소</button></div>`);
  $('#paste-ok').onclick = async () => {
    const m = $('#paste-in').value.match(/#import=([A-Za-z0-9_-]+)/);
    if (!m) { toast('여행 링크가 아니에요. 링크 전체를 붙여넣어 주세요.'); return; }
    try { askImport(await decodeTrip(m[1])); } catch (e) { toast('링크를 읽지 못했어요. 파일로 다시 받아 주세요.'); }
  };
}
function askImport(obj, link) {
  const trips = obj && obj.type === 'backup' ? obj.trips : obj && obj.trip ? [obj.trip] : null;
  if (!Array.isArray(trips) || !trips.length || !trips.every(x => x && typeof x === 'object')) { toast('여행 파일이 아니에요'); return; }
  const same = trips.filter(x => getTrip(x.id)).length;
  openSheet(`<h2>📥 여행 받기</h2>
    ${trips.map(x => `<div class="card"><b>${esc(x.emoji || '✈️')} ${esc(x.title || '여행')}</b><div class="meta">${esc(x.dest || '')} · ${tripRange(x)}</div></div>`).join('')}
    ${same ? `<p class="warn">이미 있는 여행 ${same}개는 받은 내용으로 바뀌어요.</p>` : ''}
    ${link && /iPhone|iPad|iPod/.test(navigator.userAgent) && !isStandalone() ? `<div class="card auto"><b>📲 홈 화면 앱에 넣으려면</b>
      <div class="memo">여기서 저장하면 이 브라우저에만 저장돼요. 아래 "링크 복사"를 누른 뒤, 홈 화면의 앱을 열고 첫 화면 "🔗 받은 링크 붙여넣기"에 붙여넣어 주세요.</div>
      <div class="row end"><button class="btn" id="imp-copy">링크 복사</button></div></div>` : ''}
    <div class="row"><button class="btn primary" id="imp-ok">이 앱에 저장</button><button class="btn" data-act="closeSheet">취소</button></div>`);
  if ($('#imp-copy')) {
    $('#imp-copy').onclick = async () => {
      try { await navigator.clipboard.writeText(link); toast('복사했어요. 홈 화면 앱에서 붙여넣어 주세요.'); }
      catch (e) { window.prompt('이 링크를 복사하세요', link); }
    };
  }
  $('#imp-ok').onclick = () => {
    trips.forEach(x => {
      normTrip(x);
      const i = db.trips.findIndex(y => y.id === x.id);
      if (i >= 0) db.trips[i] = x; else db.trips.push(x);
    });
    save(); closeSheet();
    toast('저장했어요 ❤️');
    location.hash = trips.length === 1 ? '#/trip/' + trips[0].id + '/plan' : '#/';
    render();
  };
}

/* ---------- 예시 여행 ---------- */
function sampleTrip() {
  const y = new Date().getFullYear() + 1;
  const d = n => `${y}-01-${String(20 + n).padStart(2, '0')}`;
  const P = (name, nameLocal, cat, coords, extra) => Object.assign({ id: uid(), name, nameLocal, cat, coords }, extra || {});
  const bund = P('외탄 야경', '外滩', 'sight', '31.2400, 121.4906', { must: true, memo: '해 진 뒤 가기' });
  const yu = P('예원', '豫园', 'sight', '31.2272, 121.4921', { hours: '09:00~16:30' });
  const dumpling = P('샤오롱바오 맛집 (예시)', '小笼包店', 'food', '31.2268, 121.4913', { mich: 'bib', cost: '1인 60위안' });
  const fancy = P('파인다이닝 (예시)', '餐厅', 'food', '31.2333, 121.4810', { mich: 'm1', blue: 'b2', must: true });
  const xtd = P('신천지', '新天地', 'shop', '31.2195, 121.4755');
  const stay = { id: uid(), name: '예시 호텔', nameLocal: '示例酒店', addressLocal: '上海市黄浦区示例路1号', checkIn: d(0), checkOut: d(3), inTime: '15:00', outTime: '12:00', coords: '31.2350, 121.4800', cost: 600000, cur: 'KRW', payer: '같이' };
  const t = normTrip({
    id: uid(), title: '상하이 겨울여행 (예시)', dest: '상하이', emoji: '🥟', start: d(0), end: d(3), mapPref: 'amap', mapPrefAuto: true,
    flights: [
      { id: uid(), kind: '가는 편', airline: '예시항공', flightNo: 'XX101', depAirport: '인천 ICN', depTerminal: 'T1', depTime: d(0) + 'T09:00', arrAirport: '푸둥 PVG', arrTerminal: 'T2', arrTime: d(0) + 'T10:10', duration: '2시간 10분', cost: 700000, cur: 'KRW', payer: '같이' },
      { id: uid(), kind: '오는 편', airline: '예시항공', flightNo: 'XX102', depAirport: '푸둥 PVG', depTerminal: 'T2', depTime: d(3) + 'T12:00', arrAirport: '인천 ICN', arrTerminal: 'T1', arrTime: d(3) + 'T15:05', duration: '2시간 5분' },
    ],
    stays: [stay],
    places: [bund, yu, dumpling, fancy, xtd],
    expenses: [
      { id: uid(), date: d(1), cat: 'food', title: '샤오롱바오 점심', amount: 128, cur: 'CNY', payer: '같이' },
      { id: uid(), date: d(1), cat: 'trans', title: '지하철', amount: 12, cur: 'CNY', payer: db.settings.people[0] || '' },
    ],
    rates: { CNY: 190 },
  });
  t.days[d(0)] = [
    { id: uid(), kind: 'ride', mode: 'taxi', from: 'arr:' + t.flights[0].id, fromName: '', fromLocal: '浦东机场', to: 'stay:' + stay.id, time: '11:00', rideMin: 60, cost: 200, cur: 'CNY', payer: '같이', route: 'T2 도착층 택시 승강장', memo: '' },
  ];
  t.days[d(1)] = [
    { id: uid(), kind: 'stay', refId: stay.id, time: '09:30', move: '', moveMin: '', memo: '호텔 출발' },
    { id: uid(), kind: 'place', refId: yu.id, time: '10:00', move: 'transit', moveMin: 20, stayMin: 90, memo: '' },
    { id: uid(), kind: 'place', refId: dumpling.id, time: '12:00', move: 'walk', moveMin: 5, memo: '줄 서면 30분' },
    { id: uid(), kind: 'note', title: '호텔에서 쉬기', time: '15:00', move: 'taxi', moveMin: 15, memo: '' },
    { id: uid(), kind: 'place', refId: bund.id, time: '18:30', move: 'walk', moveMin: 15, memo: '' },
  ];
  return t;
}

/* ---------- 누르기 처리 ---------- */
const actions = {
  closeSheet, home: () => { location.hash = '#/'; },
  closeBig: () => { $('#bigtext').hidden = true; },
  newTrip: () => tripForm(null),
  editTrip: () => tripForm(curTrip),
  openTrip: d => { location.hash = '#/trip/' + d.id + '/plan'; },
  deleteTrip: () => {
    if (!confirm(`"${curTrip.title}" 여행을 지울까요? 되돌릴 수 없어요.`)) return;
    db.trips = db.trips.filter(x => x !== curTrip); save(); location.hash = '#/';
  },
  sample: () => { const t = sampleTrip(); db.trips.push(t); save(); location.hash = '#/trip/' + t.id + '/plan/' + t.start.slice(0, 8) + '21'; },
  hideInstall: () => { db.settings.hideInstall = true; save(); render(); },
  newPlace: () => placeForm(curTrip, null),
  editPlace: d => placeForm(curTrip, curTrip.places.find(p => p.id === d.id)),
  newFlight: () => flightForm(curTrip, null),
  editFlight: d => flightForm(curTrip, curTrip.flights.find(f => f.id === d.id)),
  newStay: () => stayForm(curTrip, null),
  editStay: d => stayForm(curTrip, curTrip.stays.find(s => s.id === d.id)),
  newExpense: () => expenseForm(curTrip, null),
  editExpense: d => expenseForm(curTrip, curTrip.expenses.find(e => e.id === d.id)),
  addItem: () => addItemSheet(curTrip, curDay),
  pickPlace: d => { closeSheet(); const it = addItem(sheetCtx.t, sheetCtx.day, 'place', d.id); itemForm(sheetCtx.t, sheetCtx.day, it); },
  pickStay: d => { closeSheet(); const it = addItem(sheetCtx.t, sheetCtx.day, 'stay', d.id); itemForm(sheetCtx.t, sheetCtx.day, it); },
  noteToDay: () => { closeSheet(); const it = addItem(sheetCtx.t, sheetCtx.day, 'note', '', ''); itemForm(sheetCtx.t, sheetCtx.day, it); },
  newPlaceToDay: () => { const { t, day } = sheetCtx; placeForm(t, null, np => { setTimeout(() => { const it = addItem(t, day, 'place', np.id); itemForm(t, day, it); }, 50); }); },
  editItem: d => {
    const it = dayList(curTrip, curDay).find(x => x.id === d.id);
    if (!it) return;
    if (it.kind === 'ride') rideForm(curTrip, curDay, it); else itemForm(curTrip, curDay, it);
  },
  editRide: d => { const it = dayList(curTrip, d.day).find(x => x.id === d.id); if (it) rideForm(curTrip, d.day, it); },
  rideToDay: () => { closeSheet(); rideForm(sheetCtx.t, sheetCtx.day, null); },
  newRide: () => { closeSheet(); rideForm(curTrip, curDay, null); },
  newTransport: () => {
    openSheet(`<h2>무엇을 넣을까요?</h2>
      <button class="pick" data-act="newFlightGo"><span style="font-size:22px">✈️</span><span><b>항공권</b><small>편명 · 공항 · 시간</small></span></button>
      <button class="pick" data-act="newRide"><span style="font-size:22px">🚆</span><span><b>교통편</b><small>공항 ↔ 호텔, 기차, 지하철, 택시 등</small></span></button>`);
  },
  newFlightGo: () => { closeSheet(); flightForm(curTrip, null); },
  up: d => moveItem(d.id, -1), down: d => moveItem(d.id, 1),
  sortTime: () => {
    const l = dayList(curTrip, curDay);
    l.sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
    save(); render(); toast('시간순으로 정렬했어요. 이동 시간은 다시 확인해 주세요.');
  },
  placeToDay: d => {
    const t = curTrip, days = tripDays(t);
    if (!days.length) { toast('먼저 여행 날짜를 넣어 주세요'); return; }
    openSheet(`<h2>며칠째에 넣을까요?</h2>${days.map((x, i) => `<button class="pick" data-act="placeToDayGo" data-id="${d.id}" data-day="${x}"><b>${i + 1}일차</b> <small>${fmtD(x)} · 일정 ${dayList(t, x).length}개</small></button>`).join('')}`);
  },
  placeToDayGo: d => { closeSheet(); addItem(curTrip, d.day, 'place', d.id); toast(fmtD(d.day) + ' 일정에 넣었어요'); },
  filter: d => { placeFilter = d.f; render(); },
  big: d => {
    const t = curTrip;
    const p = d.kind === 'stay' ? t.stays.find(s => s.id === d.id) : t.places.find(s => s.id === d.id);
    if (p) showBig(p);
  },
  openMode: d => { db.settings.openMode = d.v; save(); render(); },
  savePeople: () => {
    const v = $('#people').value.split(',').map(s => s.trim()).filter(Boolean);
    if (!v.length) { toast('이름을 하나 이상 적어 주세요'); return; }
    db.settings.people = v; save(); toast('저장했어요');
  },
  shareLink: () => shareLink(curTrip),
  shareFile: () => shareFile(safeName(curTrip.title) + '.json', JSON.stringify({ app: 'yjd-travel', type: 'trip', v: 1, trip: curTrip }), curTrip.title),
  backup: () => shareFile('윤정덕쀼여행_백업_' + todayIso() + '.json', JSON.stringify({ app: 'yjd-travel', type: 'backup', v: 1, trips: db.trips }), '여행 백업'),
  importFile: () => $('#file-in').click(),
  pasteLink: () => pasteLinkSheet(),
};
function moveItem(id, dir) {
  const l = dayList(curTrip, curDay);
  const i = l.findIndex(x => x.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= l.length) return;
  [l[i], l[j]] = [l[j], l[i]];
  save(); render();
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  if (el.tagName === 'A') return;
  const fn = actions[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el.dataset, el); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeSheet(); $('#bigtext').hidden = true; } });
$('#file-in').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try { askImport(JSON.parse(await f.text())); } catch (err) { toast('파일을 읽지 못했어요'); }
});
window.addEventListener('hashchange', route);

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
route();
