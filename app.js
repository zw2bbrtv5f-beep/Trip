'use strict';
/* ODI — 우리 오디 갈까? 빌드 도구 없이 돌아가는 부부 여행 계획 웹앱
   선 아이콘 일부는 Lucide(ISC 허가) 모양을 참고해 그림 */

const KEY = 'yjd-travel-v1'; // 휴대폰 저장 이름 — 바꾸면 지금 기록이 안 보임 (3차 D3)
const APP_NAME = 'ODI';
const SRC = 'yjdtravel';

// [값, 이모지, 이름, 선 아이콘]
const CATS = [['food', '🍜', '맛집', 'fork'], ['deliv', '🛵', '배달', 'scooter'], ['sight', '📸', '관광', 'camera'], ['cafe', '☕', '카페', 'coffee'], ['shop', '🛍️', '쇼핑', 'bag'], ['etc', '📍', '기타', 'pin']];
const MOVES = [['walk', '🚶', '도보'], ['transit', '🚇', '대중교통'], ['taxi', '🚕', '택시'], ['car', '🚗', '자동차']];
const MICH = { m3: '⭐⭐⭐ 미슐랭 3스타', m2: '⭐⭐ 미슐랭 2스타', m1: '⭐ 미슐랭 1스타', bib: '😋 빕구르망', sel: '🍴 미슐랭 셀렉티드' };
const BLUE = { b3: '🎀🎀🎀 블루리본 3개', b2: '🎀🎀 블루리본 2개', b1: '🎀 블루리본 1개' };
const EXP_CATS = [['food', '🍜', '식비'], ['trans', '🚕', '교통'], ['sight', '🎫', '관광'], ['shop', '🛍️', '쇼핑'], ['air', '✈️', '항공'], ['stay', '🏨', '숙소'], ['etc', '💡', '기타']];
const CURS = [['KRW', '원'], ['CNY', '위안'], ['JPY', '엔'], ['USD', '달러'], ['EUR', '유로'], ['HKD', '홍콩달러'], ['TWD', '대만달러'], ['THB', '바트'], ['VND', '동']];
// 교통편 수단: [값, 이모지, 이름, 길찾기 방식]
const RIDES = [['taxi', '🚕', '택시', 'car'], ['didi', '🚖', '디디', 'car'], ['subway', '🚇', '지하철', 'transit'], ['train', '🚄', '기차', 'transit'],
  ['maglev', '🚝', '자기부상', 'transit'], ['bus', '🚌', '버스', 'transit'], ['pickup', '🚐', '픽업', 'car'], ['car', '🚗', '렌터카', 'car'],
  ['walk', '🚶', '도보', 'walk'], ['etc', '🛺', '기타', 'transit']];
const CHINA_RE = /중국|china|상하이|베이징|북경|광저우|청두|항저우|시안|칭다오|선전|충칭|하얼빈|쑤저우|다롄|구이린|계림|장자제|장가계|싼야|하이난|난징|우한|샤먼|쿤밍|리장/i;

const byKey = list => Object.fromEntries(list.map(x => [x[0], x]));
const CAT = byKey(CATS), MOVE = byKey(MOVES), EXP_CAT = byKey(EXP_CATS), CUR = byKey(CURS), RIDE = byKey(RIDES);

/* ---------- 선 아이콘 ---------- */
const ICONS = {
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  bed: '<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>',
  fork: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  coffee: '<path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2"/><path d="M8 2v3M12 2v3"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  check: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m8 12.5 2.8 2.8L16.5 9"/>',
  scooter: '<circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><path d="M8.5 17h7.2"/><path d="M18 14.5 15.5 5H13"/><path d="M15 12H9.5a3.5 3.5 0 0 0-3.5 2.5"/><rect x="3" y="6" width="6" height="5" rx="1"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14"/><path d="M8 21l2-4M16 21l-2-4"/><path d="M9 14h.01M15 14h.01"/>',
  car: '<path d="M5 17h14v-5l-2-5H7l-2 5z"/><path d="M5 12h14"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="M10 22l2-7 3 3v6"/><path d="M8 12l3-4 4 1 2 4"/><path d="M11 8l-1 6"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
  wallet: '<rect x="2" y="6" width="20" height="14" rx="3"/><path d="M2 10h20"/><path d="M17 15h.01"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  share: '<path d="M12 3v13"/><path d="m7 8 5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  route: '<path d="M3 11l19-9-9 19-2-8z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
};
function ic(n, cls) {
  return `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.pin}</svg>`;
}
// 목록 · 고르기 창의 네모 아이콘(.tl-ic)용 작은 그림 아이콘 (32 x 32, 색 여러 개).
// class="o" 는 얇고 연한 갈색 테두리(style.css .ic.art .o). 그림이 없는 아이콘은 선 아이콘 그대로
const ART = {
  plane: `<path class="o" d="M27.5 4.5c-1.3-1.3-3.6-.6-5 .8L18 9.8 7.5 6.6 5.4 8.7l8.4 5.4-4.3 4.6-3.8-.5-1.6 1.6 4.5 2.4 2.4 4.5 1.6-1.6-.5-3.8 4.6-4.3 5.4 8.4 2.1-2.1-3.2-10.5 4.5-4.5c1.4-1.4 2.1-3.7.8-5Z" fill="#fff"/>
    <path d="M22.5 5.3 18 9.8l2.2 2.2 4.5-4.5c.8-.8 1.4-2 1.2-2.9-.9-.2-2.1.4-3.4 1.2Z" fill="#8FB3D9"/>
    <path d="M7 27c1.2-.4 2.2-.4 3.2.2" stroke="#F2879E" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-dasharray=".1 2.6"/>`,
  car: `<path class="o" d="M6 16l2.5-6.2A2 2 0 0 1 10.4 8.5h11.2a2 2 0 0 1 1.9 1.3L26 16v6.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1Z" fill="#F6C445"/>
    <rect class="o" x="12.5" y="5" width="7" height="3.5" rx="1" fill="#fff"/>
    <path d="M9.6 15.5l1.6-4.3a1 1 0 0 1 .9-.7h7.8a1 1 0 0 1 .9.7l1.6 4.3Z" fill="#CFE3F6"/>
    <rect x="6" y="18" width="20" height="1.8" fill="#4A3B33" opacity=".75"/>
    <circle cx="10.5" cy="23.5" r="2.8" fill="#4A3B33"/><circle cx="21.5" cy="23.5" r="2.8" fill="#4A3B33"/>
    <circle cx="10.5" cy="23.5" r="1" fill="#ddd"/><circle cx="21.5" cy="23.5" r="1" fill="#ddd"/>`,
  bed: `<path class="o" d="M7 27V8.5a1.5 1.5 0 0 1 1.5-1.5h15A1.5 1.5 0 0 1 25 8.5V27Z" fill="#9CC8A6"/>
    <path class="o" d="M5 27h22" fill="none"/>
    <g fill="#fff"><rect x="10" y="10" width="3.5" height="3.5" rx=".6"/><rect x="18.5" y="10" width="3.5" height="3.5" rx=".6"/><rect x="10" y="16" width="3.5" height="3.5" rx=".6"/><rect x="18.5" y="16" width="3.5" height="3.5" rx=".6"/></g>
    <path d="M14 27v-4.5a2 2 0 0 1 4 0V27Z" fill="#C98A5E"/>
    <path d="M16 3.2c.9-1 2.6-.4 2.6.9 0 1.2-1.7 2.2-2.6 2.8-.9-.6-2.6-1.6-2.6-2.8 0-1.3 1.7-1.9 2.6-.9Z" fill="#F2879E"/>`,
  fork: `<path d="M10.5 3.5 14 13M15 3 16 13" stroke="#B07A4F" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M8.5 13c1.5-2.2 3.5-1 5 0s3.5 1.8 5 0 3.5-1 5 0" stroke="#F3C969" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path class="o" d="M4.5 14h23a11.5 11.5 0 0 1-23 0Z" fill="#E8825A"/>
    <path d="M7 18.5h18" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="2 2.2" opacity=".8"/>
    <path class="o" d="M11 25.5h10l-1 2.5h-8Z" fill="#C96641"/>`,
  coffee: `<path d="M11 3.5c-1 1.3 1 2.2 0 3.5M15.5 3.5c-1 1.3 1 2.2 0 3.5" stroke="#C9B6A6" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path class="o" d="M23 13.5h1.5a3.2 3.2 0 0 1 0 6.4H22" fill="none"/>
    <path class="o" d="M5.5 10h18v8.5a7 7 0 0 1-7 7h-4a7 7 0 0 1-7-7Z" fill="#fff"/>
    <path d="M6.5 11h16v2H6.5Z" fill="#A0704E"/>
    <path d="M14.5 16.6c.7-.8 2-.3 2 .7 0 .9-1.3 1.7-2 2.1-.7-.4-2-1.2-2-2.1 0-1 1.3-1.5 2-.7Z" fill="#F2879E"/>
    <path class="o" d="M3.5 27.5h22" fill="none"/>`,
  camera: `<path class="o" d="M5 10.5a2 2 0 0 1 2-2h3l2-3h8l2 3h3a2 2 0 0 1 2 2V24a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" fill="#8FB3D9"/>
    <circle class="o" cx="16" cy="17" r="6" fill="#fff"/><circle cx="16" cy="17" r="3.6" fill="#4A6B95"/><circle cx="14.8" cy="15.8" r="1.1" fill="#fff"/>
    <circle cx="23.5" cy="12" r="1.2" fill="#F2879E"/><rect x="7.5" y="11" width="3" height="1.6" rx=".6" fill="#fff" opacity=".8"/>`,
  bag: `<path class="o" d="M11 11V8.5a5 5 0 0 1 10 0V11" fill="none"/>
    <path class="o" d="M6.5 11h19l-1.3 15a1.5 1.5 0 0 1-1.5 1.4H9.3a1.5 1.5 0 0 1-1.5-1.4Z" fill="#B9A6E3"/>
    <path d="M6.6 14h18.8" stroke="#fff" stroke-width="1.2" opacity=".6"/>
    <path d="M16 19c1.1-1.3 3.3-.5 3.3 1.1 0 1.6-2.2 2.9-3.3 3.6-1.1-.7-3.3-2-3.3-3.6 0-1.6 2.2-2.4 3.3-1.1Z" fill="#F2879E"/>`,
  scooter: `<rect class="o" x="3.5" y="8" width="9" height="8" rx="1.5" fill="#E86A5C"/><path d="M5.5 11h5" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>
    <path class="o" d="M21 6h3l2.5 12" fill="none"/>
    <path class="o" d="M6 21a5 5 0 0 1 5-4h7.5l2-5H26v6a3 3 0 0 1-3 3Z" fill="#F2A541"/>
    <circle class="o" cx="9" cy="23.5" r="3" fill="#4A3B33"/><circle class="o" cx="24" cy="23.5" r="3" fill="#4A3B33"/>
    <circle cx="9" cy="23.5" r="1" fill="#ddd"/><circle cx="24" cy="23.5" r="1" fill="#ddd"/>`,
  train: `<path class="o" d="M8 22V9a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v13a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2Z" fill="#fff"/>
    <path d="M10 9.5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4H10Z" fill="#8FB3D9"/>
    <rect x="8" y="16" width="16" height="2.4" fill="#F2879E"/>
    <circle cx="11.5" cy="20.8" r="1.1" fill="#F3C969"/><circle cx="20.5" cy="20.8" r="1.1" fill="#F3C969"/>
    <path class="o" d="M11 24l-2.5 4M21 24l2.5 4M7 28h18" fill="none"/>`,
  walk: `<path class="o" d="M9 15.5c-2.4 0-3.5-2.6-3.5-5.2S6.8 5 9 5s3.3 2.7 3 5.3c-.3 2.7-1 5.2-3 5.2Z" fill="#8FB3D9"/>
    <ellipse class="o" cx="9.3" cy="18.6" rx="2.3" ry="1.8" fill="#8FB3D9"/>
    <path class="o" d="M22 22.5c-2.4 0-3.5-2.6-3.5-5.2S19.8 12 22 12s3.3 2.7 3 5.3c-.3 2.7-1 5.2-3 5.2Z" fill="#F7A9B8"/>
    <ellipse class="o" cx="22.3" cy="25.6" rx="2.3" ry="1.8" fill="#F7A9B8"/>`,
  note: `<path class="o" d="M7 5.5a1.5 1.5 0 0 1 1.5-1.5H19l6 6v16.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 7 26.5Z" fill="#FFF7E0"/>
    <path class="o" d="M19 4v6h6" fill="#F3E3B8"/>
    <path d="M10.5 15h11M10.5 19h11M10.5 23h7" stroke="#C9B9A6" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="11" cy="9" r="2" fill="#F2879E"/>`,
  pin: `<ellipse cx="16" cy="28" rx="5" ry="1.6" fill="#4A3B33" opacity=".15"/>
    <path class="o" d="M16 27.5s-9-8-9-14.5a9 9 0 0 1 18 0c0 6.5-9 14.5-9 14.5Z" fill="#F2879E"/>
    <circle cx="16" cy="13" r="3.6" fill="#fff"/>`,
  // 첫 화면 바로가기 · 준비물 카드용
  calendar: `<rect class="o" x="5" y="7" width="22" height="20" rx="3" fill="#fff"/>
    <path class="o" d="M5 10a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v3H5Z" fill="#8FB3D9"/>
    <rect x="10" y="4.5" width="2" height="5" rx="1" fill="#4A6B95"/><rect x="20" y="4.5" width="2" height="5" rx="1" fill="#4A6B95"/>
    <g fill="#D9E6F3"><circle cx="10" cy="17.5" r="1.3"/><circle cx="16" cy="17.5" r="1.3"/><circle cx="22" cy="17.5" r="1.3"/><circle cx="10" cy="22.5" r="1.3"/><circle cx="16" cy="22.5" r="1.3"/></g>
    <path d="M22 21c.8-.9 2.4-.4 2.4.8 0 1.1-1.6 2-2.4 2.6-.8-.6-2.4-1.5-2.4-2.6 0-1.2 1.6-1.7 2.4-.8Z" fill="#F2879E"/>`,
  suitcase: `<path class="o" d="M12 9V6.5A1.5 1.5 0 0 1 13.5 5h5A1.5 1.5 0 0 1 20 6.5V9" fill="none"/>
    <rect class="o" x="5" y="9" width="22" height="17" rx="3.5" fill="#F7A9B8"/>
    <path d="M11 9v17M21 9v17" stroke="#E7899D" stroke-width="1.6"/>
    <circle cx="9" cy="27.5" r="1.4" fill="#4A3B33"/><circle cx="23" cy="27.5" r="1.4" fill="#4A3B33"/>
    <rect x="13" y="13" width="6" height="4" rx="1" fill="#FFF7E0"/>
    <path d="M16 20.3c.7-.8 2-.3 2 .7 0 .9-1.3 1.7-2 2.1-.7-.4-2-1.2-2-2.1 0-1 1.3-1.5 2-.7Z" fill="#fff"/>`,
};
const tic = n => ART[n] ? `<svg class="ic art" viewBox="0 0 32 32" aria-hidden="true">${ART[n]}</svg>` : ic(n);
const catIcon = c => (CAT[c] ? CAT[c][3] : 'pin');
const rideIcon = m => ({ car: 'car', transit: 'train', walk: 'walk' }[(RIDE[m] || RIDES[RIDES.length - 1])[3]]);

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
  ['flights', 'stays', 'places', 'expenses', 'packing'].forEach(k => { if (!Array.isArray(t[k])) t[k] = []; });
  if (typeof t.packMemo !== 'string') t.packMemo = '';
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
const md = s => { const d = parseD(s); return (d.getMonth() + 1) + '.' + d.getDate(); };
const wk = s => WEEK[parseD(s).getDay()];
function fmtD(s) { if (!s) return ''; return md(s) + ' (' + wk(s) + ')'; }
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
  if (diff === 0) return ['D-DAY', ''];
  if (t.end && parseD(t.end) >= today) return ['여행 중', 'sky'];
  return ['다녀옴', 'gray'];
}
const isPast = t => { const s = tripStatus(t); return !!(s && s[1] === 'gray'); };
function tripRange(t) {
  if (!t.start) return '날짜 미정';
  const n = nights(t.start, t.end);
  return fmtD(t.start) + (t.end ? ' – ' + fmtD(t.end) + ' · ' + n + '박 ' + (n + 1) + '일' : '');
}

/* ---------- 좌표 · 지도 링크 ---------- */
function okLL(lat, lng) { return isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0); }
function parseLatLng(s) {
  const m = String(s || '').match(/(-?\d{1,3}(?:\.\d+)?)\s*[,，\s]\s*(-?\d{1,3}(?:\.\d+)?)/);
  if (!m) return null;
  let a = parseFloat(m[1]), b = parseFloat(m[2]);
  if (Math.abs(a) > 90 && Math.abs(b) <= 90) [a, b] = [b, a];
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
/* ---------- 주변 맛집 (지도 앱 검색을 바로 엶 — 맛집 목록 API는 키 · 요금이 필요해 쓰지 않음) ---------- */
function amapNearFood(p, city) {
  const c = ll(p);
  if (appMode()) {
    return c ? `iosamap://arroundpoi?sourceApplication=${SRC}&keywords=${enc('美食')}&lat=${c.lat}&lon=${c.lng}&dev=0`
      : `iosamap://poi?sourceApplication=${SRC}&name=${enc(qName(p) + ' 附近 美食')}&dev=0`;
  }
  // 웹 주소는 중심 좌표가 넘어가다 빠지는 일이 있어(PC에서 확인), 현지어 이름 + "附近 美食"로 찾게 함
  return `https://uri.amap.com/search?keyword=${enc(qName(p) + ' 附近 美食')}` + (c ? `&center=${c.lng},${c.lat}&coordinate=gaode` : (city ? '&city=' + enc(city) : '')) + `&src=${SRC}&callnative=1`;
}
function googleNearFood(p, city) {
  const c = ll(p);
  if (appMode()) return c ? `comgooglemaps://?q=restaurants&center=${c.lat},${c.lng}&zoom=16` : `comgooglemaps://?q=${enc('restaurants near ' + googleQ(p, city))}`;
  return c ? `https://www.google.com/maps/search/restaurants/@${c.lat},${c.lng},16z`
    : `https://www.google.com/maps/search/?api=1&query=${enc('restaurants near ' + googleQ(p, city))}`;
}
const DIANPING = () => (appMode() ? 'dianping://' : 'https://m.dianping.com/');
// 배달 가게: 지도 대신 현지어 이름을 복사해 메이퇀(美团) 검색창에 붙여넣게
const isDeliv = p => !!p && p.cat === 'deliv';
function meituanBtn(p) { return `<button class="dbtn wide pinkb" data-act="meituan" data-name="${esc(p.nameLocal || p.name || '')}">🛵 이름 복사하고 메이퇀 열기</button>`; }
function foodBtn(kind, id) { return `<button class="dbtn wide" data-act="nearFood" data-kind="${kind}" data-id="${id}">🍜 주변 맛집 찾기</button>`; }
function nearFoodSheet(t, p) {
  const a = `<a class="pick" href="${esc(amapNearFood(p, t.dest || ''))}" target="_blank" rel="noopener"><span class="tl-ic" data-i="${'map'}">${tic('map')}</span><span><b>AMAP 주변 맛집</b><small>중국에서 가장 정확해요 · 평점 · 거리순</small></span></a>`;
  const g = `<a class="pick" href="${esc(googleNearFood(p, t.dest || ''))}" target="_blank" rel="noopener"><span class="tl-ic" data-i="${'map'}">${tic('map')}</span><span><b>구글맵 주변 맛집</b><small>중국 밖 여행에서 쓰기 좋아요 · 리뷰</small></span></a>`;
  const dp = t.mapPref === 'amap' ? `<button class="pick" data-act="dianping" data-name="${esc(qName(p))}"><span class="tl-ic" data-i="${'fork'}">${tic('fork')}</span><span><b>따중디엔핑 (大众点评)</b><small>"${esc(qName(p))}" 이름을 복사하고 열어요 → 검색창에 붙여넣기</small></span></button>` : '';
  openSheet(`<h2 class="cute">${esc(p.name || p.nameLocal)} 주변 맛집</h2>
    ${ll(p) ? '' : '<p class="hint">좌표가 없어서 이름으로 찾아요. 지도 링크를 넣어 두면 더 정확해요.</p>'}
    ${t.mapPref === 'amap' ? a + dp + g : g + a}
    <p class="hint">마음에 드는 곳은 지도 앱에서 공유 → 링크 복사 → 장소 추가에 붙여넣으면 돼요.</p>`);
}
// 두 좌표 사이 거리 (m)
function distM(a, b) {
  const R = 6371000, rad = x => x * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function distText(m) {
  const d = m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + 'm' : (m / 1000).toFixed(1) + 'km';
  return m <= 2000 ? d + ' · 걸어서 ' + Math.max(1, Math.round(m / 75)) + '분' : d;
}

function linkBtn(cls, href, label) {
  const ext = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '';
  return `<a class="dbtn ${cls}" href="${esc(href)}"${ext}>${label}</a>`;
}
function hasLoc(p) { return !!(p && (p.coords || p.mapLink || p.nameLocal || p.name)); }
function viewBtns(t, p) {
  if (!hasLoc(p)) return '';
  const a = linkBtn('map', amapView(p, t.dest || ''), ic('map') + 'AMAP');
  const g = linkBtn('map', googleView(p, t.dest || ''), ic('map') + '구글맵');
  const other = p.mapLink && linkKind(p.mapLink) === 'other' ? linkBtn('map wide', p.mapLink, ic('map') + '내 지도 링크') : '';
  return (t.mapPref === 'amap' ? a + g : g + a) + other;
}
function routeBtns(t, from, to, mode) {
  if (!hasLoc(to)) return '';
  const a = linkBtn('map', amapRoute(from, to, mode, t.dest || ''), ic('route') + 'AMAP 길찾기');
  const g = linkBtn('map', googleRoute(from, to, mode, t.dest || ''), ic('route') + '구글 길찾기');
  return t.mapPref === 'amap' ? a + g : g + a;
}
// 지도 링크 칸 하나에 링크나 좌표를 받음 (3차: 좌표 칸을 링크 칸에 합침)
function applyLoc(v, obj) {
  const s = (v.loc || '').trim();
  delete v.loc;
  if (!s) { v.mapLink = ''; v.coords = ''; return null; }
  if (/^https?:\/\//i.test(s)) {
    v.mapLink = s;
    const c = parseFromLink(s);
    v.coords = c ? c.lat + ', ' + c.lng : (obj && obj.mapLink === s ? obj.coords || '' : '');
    return null;
  }
  if (parseLatLng(s)) { v.coords = s; v.mapLink = ''; return null; }
  return '지도 링크(https://…)나 좌표(예: 31.23, 121.49)를 넣어 주세요';
}
const locValue = o => (o && (o.mapLink || o.coords)) || '';
const LOC_FIELD = { key: 'loc', label: '지도 링크 또는 좌표', type: 'url', ph: 'AMAP · 구글맵 공유 링크 붙여넣기', help: '지도 앱 → 공유 → 링크 복사. 없으면 현지어 이름으로 찾아요.' };

/* ---------- 사진 첨부 (휴대폰 안 IndexedDB에 저장 — localStorage는 5MB라 사진이 안 들어감) ---------- */
// 사진 묶음: { id, tripId, type, name, blob, created }. 항공 · 숙소 · 장소 · 경비 · 일정 항목은 att: [사진 id …]만 가짐
let photoDbP = null;
function photoDb() {
  if (!photoDbP) {
    photoDbP = new Promise((res, rej) => {
      const r = indexedDB.open('yjd-travel-photos', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }).createIndex('trip', 'tripId');
      r.onsuccess = () => res(r.result);
      r.onerror = () => { photoDbP = null; rej(r.error); };
    });
  }
  return photoDbP;
}
async function ptx(mode, fn) {
  const d = await photoDb();
  return new Promise((res, rej) => {
    const tx = d.transaction('photos', mode);
    const req = fn(tx.objectStore('photos'));
    let out;
    if (req) req.onsuccess = () => { out = req.result; };
    tx.oncomplete = () => res(out);
    tx.onerror = tx.onabort = () => rej(tx.error);
  });
}
const photoPut = rec => ptx('readwrite', s => s.put(rec));
const photoGet = id => ptx('readonly', s => s.get(id));
const photoDel = id => ptx('readwrite', s => s.delete(id));
const photoKeys = () => ptx('readonly', s => s.getAllKeys());
const photoAll = () => ptx('readonly', s => s.getAll());

function loadImg(blob) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(blob), im = new Image();
    im.onload = () => { URL.revokeObjectURL(u); res(im); };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); };
    im.src = u;
  });
}
// 긴 쪽 1600px로 줄여 저장 (사진보관함 원본은 그대로)
async function shrink(file) {
  if (!/^image\//.test(file.type) || /gif|svg/.test(file.type)) return file;
  try {
    const im = await loadImg(file);
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
    return b && b.size < file.size ? b : file;
  } catch (e) { return file; }
}
async function savePhotos(files, tripId) {
  const ids = [];
  for (const f of files) {
    const isPdf = /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name || '');
    if (!/^image\//.test(f.type) && !isPdf) { toast('사진이나 PDF만 넣을 수 있어요'); continue; }
    if (f.size > 30e6) { toast('파일이 너무 커요 (30MB 넘음)'); continue; }
    const blob = await shrink(f);
    const id = 'p' + uid();
    try {
      await photoPut({ id, tripId, type: blob.type || (isPdf ? 'application/pdf' : 'image/jpeg'), name: f.name || '', blob, created: Date.now() });
      ids.push(id);
    } catch (e) { toast('사진을 저장하지 못했어요. 휴대폰 저장 공간을 확인해 주세요.'); break; }
  }
  return ids;
}
let photoPick = null;
function pickPhotos(fn, multiple) {
  photoPick = fn;
  const el = $('#photo-in');
  el.multiple = multiple !== false; el.value = '';
  el.click();
}
const urlCache = new Map();
async function photoUrl(id) {
  if (urlCache.has(id)) return urlCache.get(id);
  const r = await photoGet(id).catch(() => null);
  if (!r || !r.blob) return null;
  const u = { url: URL.createObjectURL(r.blob), type: r.type || '' };
  urlCache.set(id, u);
  return u;
}
function dropUrl(id) { const u = urlCache.get(id); if (u) { URL.revokeObjectURL(u.url); urlCache.delete(id); } }
// data-thumb="사진 id"가 붙은 칸에 작은 사진을 채움
async function fillThumbs(root) {
  for (const el of (root || document).querySelectorAll('[data-thumb]')) {
    const u = await photoUrl(el.dataset.thumb);
    if (!u) { el.classList.add('missing'); if (el.classList.contains('att')) el.textContent = '없음'; continue; }
    if (/pdf/i.test(u.type)) { el.textContent = 'PDF'; continue; }
    el.innerHTML = `<img src="${u.url}" alt="">`;
  }
}
let attCtx = null; // 지금 열린 창에서 사진을 붙일 대상 { owner }
function attInner(owner) {
  return (owner.att || []).map((id, i) => `<button type="button" class="att" data-act="viewAtt" data-i="${i}" data-thumb="${id}"></button>`).join('') +
    `<button type="button" class="att add" data-act="addAtt" aria-label="사진 넣기">＋</button>`;
}
function attBlock(owner, label) {
  attCtx = { owner };
  return `<div class="set-label">📎 ${esc(label)}</div><div class="atts" id="atts">${attInner(owner)}</div>`;
}
function refreshAtts() { const box = $('#atts'); if (box && attCtx) { box.innerHTML = attInner(attCtx.owner); fillThumbs(box); } }
function attChip(list, k, id, day) {
  if (!list || !list.length) return '';
  return `<button class="att-chip" data-act="quickAtt" data-k="${k}" data-id="${id}"${day ? ` data-day="${day}"` : ''} aria-label="첨부 ${list.length}장 보기">${ic('ticket')}${list.length}</button>`;
}
// 크게 보기
let view = null;
function openViewer(owner, i) {
  const ids = owner.att || [];
  if (!ids.length) return;
  view = { owner, i: Math.max(0, Math.min(i || 0, ids.length - 1)) };
  $('#pview').hidden = false;
  drawViewer();
}
async function drawViewer() {
  const el = $('#pview');
  if (!view) return;
  const ids = view.owner.att || [];
  if (!ids.length) { closeViewer(); return; }
  if (view.i >= ids.length) view.i = ids.length - 1;
  const u = await photoUrl(ids[view.i]);
  const body = !u ? '<div class="pview-msg">이 사진은 이 휴대폰에 없어요.<br>사진까지 받으려면 "파일로 보내기"로 받아 주세요.</div>'
    : /pdf/i.test(u.type) ? `<div class="pview-msg">PDF 파일<br><br><a class="btn primary" href="${u.url}" target="_blank" rel="noopener">PDF 열기</a></div>`
    : `<img src="${u.url}" alt="첨부 사진">`;
  el.innerHTML = `<div class="pview-top"><button data-act="closeViewer">닫기</button><span class="spacer"></span><span>${view.i + 1} / ${ids.length}</span><span class="spacer"></span><button data-act="delAtt">지우기</button></div>
    <div class="pview-body">${body}${ids.length > 1 ? '<button class="pview-nav prev" data-act="prevAtt" aria-label="앞 사진">‹</button><button class="pview-nav next" data-act="nextAtt" aria-label="다음 사진">›</button>' : ''}</div>`;
}
function closeViewer() { const el = $('#pview'); el.hidden = true; el.innerHTML = ''; view = null; }
function ownersOf(t) {
  const o = [].concat(t.flights, t.stays, t.places, t.expenses);
  Object.values(t.days).forEach(l => l.forEach(it => o.push(it)));
  return o;
}
function tripPhotoIds(t) {
  const s = new Set();
  ownersOf(t).forEach(x => (x.att || []).forEach(id => s.add(id)));
  if (t.cover) s.add(t.cover);
  return [...s];
}
// 어느 여행에도 안 쓰이는 사진을 지움 (항목 · 여행을 지운 뒤)
async function cleanupPhotos(force) {
  if (!force && !db.trips.length) return; // 기록을 못 읽은 경우 사진을 지우지 않도록
  const used = new Set(db.trips.flatMap(tripPhotoIds));
  const keys = await photoKeys().catch(() => []);
  for (const k of keys) if (!used.has(k)) { await photoDel(k).catch(() => {}); dropUrl(k); }
}
function blobB64(b) {
  return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = () => rej(fr.error); fr.readAsDataURL(b); });
}
function b64Blob(data, type) {
  const bin = atob(data); const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Blob([u], { type: type || 'application/octet-stream' });
}
async function exportPhotos(ids) {
  const out = [];
  for (const id of ids) {
    const r = await photoGet(id).catch(() => null);
    if (r && r.blob) out.push({ id: r.id, tripId: r.tripId, type: r.type, name: r.name || '', data: await blobB64(r.blob) });
  }
  return out;
}
const mb = n => (n < 102400 ? Math.max(1, Math.round(n / 1024)) + 'KB' : (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + 'MB');

/* ---------- 아래에서 올라오는 창 · 입력창 ---------- */
function openSheet(html) {
  $('#sheet').innerHTML = html + '<div class="sheet-pad"></div>';
  $('#sheet-wrap').hidden = false;
  $('#sheet').scrollTop = 0;
  fillThumbs($('#sheet'));
}
function closeSheet() { $('#sheet-wrap').hidden = true; $('#sheet').innerHTML = ''; attCtx = null; }

function fieldHtml(f, v) {
  if (f.row) return `<div class="grid2">${f.row.map(x => fieldHtml(x, v)).join('')}</div>`;
  const val = v[f.key] == null ? (f.def == null ? '' : f.def) : v[f.key];
  const id = 'f_' + f.key;
  const help = f.help ? `<div class="help">${f.help}</div>` : '';
  const ph = f.ph ? ` placeholder="${esc(f.ph)}"` : '';
  if (f.type === 'chips') {
    return `<div class="field">${f.label ? `<label>${esc(f.label)}</label>` : ''}<div class="chips" data-chipfor="${f.key}" data-toggle="${f.toggle ? 1 : 0}">` +
      f.options.map(o => `<button type="button" class="chip ${String(o[0]) === String(val) ? 'on' : ''}" data-chipval="${esc(o[0])}">${esc(o[1])}</button>`).join('') +
      `</div><input type="hidden" name="${f.key}" value="${esc(val)}">${help}</div>`;
  }
  let input;
  // 글을 쓰는 칸 오른쪽 끝 ✕: 길게 붙여넣은 링크 등을 한 번에 지움 (비어 있으면 숨김)
  const clr = t => `<div class="clr-wrap${String(val) === '' ? ' empty' : ''}${t ? ' ta' : ''}">${input}<button type="button" class="clr" aria-label="지우기" tabindex="-1">✕</button></div>`;
  if (f.type === 'textarea') { input = `<textarea id="${id}" name="${f.key}" rows="${f.rows || 2}"${ph}>${esc(val)}</textarea>`; input = clr(true); }
  else if (f.type === 'select') {
    input = `<select id="${id}" name="${f.key}">` + f.options.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(val) ? 'selected' : ''}>${esc(o[1])}</option>`).join('') + '</select>';
  } else {
    const extra = f.type === 'number' ? ' inputmode="decimal" step="any"' : f.type === 'url' ? ' inputmode="url" autocapitalize="off"' : '';
    input = `<input id="${id}" name="${f.key}" type="${f.type === 'url' ? 'text' : (f.type || 'text')}" value="${esc(val)}"${ph}${extra}>`;
    if (!f.type || ['text', 'url', 'number', 'search'].includes(f.type)) input = clr(false);
  }
  return `<div class="field">${f.label ? `<label for="${id}">${esc(f.label)}</label>` : ''}${input}${help}</div>`;
}
const flat = fields => fields.flatMap(f => (f.row ? f.row : [f]));
// fields: 처음 보이는 칸, more: "더 적기"를 눌러야 보이는 칸. 저장 · 취소는 늘 아래에 붙어 있음
function openForm({ title, fields, more = [], values = {}, onSave, onDelete, top = '' }) {
  openSheet(`<h2 class="cute">${esc(title)}</h2>${top}<form id="f" novalidate>
    ${fields.map(f => fieldHtml(f, values)).join('')}
    ${more.length ? `<details class="more"><summary>더 적기 ▾</summary>${more.map(f => fieldHtml(f, values)).join('')}</details>` : ''}
    <div class="sheet-foot"><button type="submit" class="btn primary">저장</button><button type="button" class="btn ghost" data-act="closeSheet">취소</button>
    ${onDelete ? '<button type="button" class="btn danger" id="f-del">삭제</button>' : ''}</div></form>`);
  const form = $('#f');
  form.addEventListener('click', e => {
    const b = e.target.closest('[data-chipval]');
    if (!b) return;
    const box = b.parentElement, inp = form.elements[box.dataset.chipfor];
    const off = box.dataset.toggle === '1' && b.classList.contains('on');
    box.querySelectorAll('.chip').forEach(x => x.classList.remove('on'));
    if (!off) b.classList.add('on');
    inp.value = off ? '' : b.dataset.chipval;
    inp.dispatchEvent(new Event('change'));
  });
  // PC 한글 입력: 마지막 글자가 아직 '조합 중'일 때 저장하면 그 글자가 빠짐 (예: 하이디라오 → 하이디라)
  // → 조합 중 Enter는 조합이 끝난 뒤 저장하고, 저장할 때는 칸을 빠져나와 조합을 끝낸 다음 값을 읽음
  let composing = false, wantSubmit = false;
  const submitNow = () => (form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })));
  form.addEventListener('compositionstart', () => { composing = true; });
  form.addEventListener('compositionend', () => {
    composing = false;
    if (wantSubmit) { wantSubmit = false; setTimeout(submitNow, 0); }
  });
  form.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229 || composing) && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); wantSubmit = true; }
  });
  form.onsubmit = e => {
    e.preventDefault();
    const ae = document.activeElement;
    if (ae && form.contains(ae) && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && !form.dataset.settled) {
      ae.blur(); // 조합 중인 글자를 확정시킴
      form.dataset.settled = '1';
      setTimeout(() => { submitNow(); delete form.dataset.settled; }, 30);
      return;
    }
    const out = {};
    flat(fields.concat(more)).forEach(f => {
      const el = form.elements[f.key];
      if (!el) return;
      if (f.type === 'number') out[f.key] = el.value === '' ? '' : Number(el.value);
      else out[f.key] = el.value.trim();
    });
    const err = onSave(out);
    if (err) { toast(err); return; }
    closeSheet(); save(); render();
  };
  if (onDelete) $('#f-del').onclick = () => { if (confirm('정말 지울까요? 되돌릴 수 없어요.')) { onDelete(); closeSheet(); save(); render(); cleanupPhotos(); } };
  return form;
}
const curOptions = () => CURS.map(c => [c[0], c[0] + ' ' + c[1]]);

/* ---------- 여행 ---------- */
function tripForm(t) {
  const isNew = !t;
  t = t || {};
  openForm({
    title: isNew ? '새 여행 ✈' : '여행 정보',
    values: Object.assign({ emoji: '✈️' }, t),
    fields: [
      { key: 'title', label: '여행 이름', ph: '예: 상하이 여행' },
      { key: 'dest', label: '도시 · 나라', ph: '예: 상하이' },
      { row: [{ key: 'start', label: '가는 날', type: 'date' }, { key: 'end', label: '오는 날', type: 'date' }] },
    ],
    more: [{ key: 'emoji', label: '이모지', ph: '✈️' }, { key: 'memo', label: '메모', type: 'textarea' }],
    onSave: v => {
      if (!v.title) return '여행 이름을 적어 주세요';
      if (v.start && v.end && v.end < v.start) return '오는 날이 가는 날보다 빨라요';
      v.mapPref = CHINA_RE.test(v.dest + ' ' + v.title) ? 'amap' : 'google'; // 먼저 쓸 지도는 도시로 자동
      if (isNew) {
        const nt = normTrip(Object.assign({ id: uid(), created: Date.now() }, v));
        db.trips.push(nt);
        setTimeout(() => { location.hash = '#/trip/' + nt.id + '/plan'; });
      } else Object.assign(t, v);
    },
    onDelete: isNew ? null : () => { db.trips = db.trips.filter(x => x !== t); location.hash = '#/'; },
  });
}

/* ---------- 장소 ---------- */
function placeForm(t, p, after, defCat) {
  const isNew = !p;
  p = p || {};
  openForm({
    title: isNew ? '장소 추가' : '장소 수정',
    values: Object.assign({ cat: CAT[defCat] ? defCat : 'food' }, p, { loc: locValue(p) }),
    fields: [
      { key: 'name', label: '이름', ph: '예: 딘타이펑' },
      { key: 'nameLocal', label: '현지어 이름', ph: '예: 鼎泰丰', help: '지도 검색과 "현지어로 보여주기"에 써요' },
      { key: 'cat', type: 'chips', options: CATS.map(c => [c[0], c[1] + ' ' + c[2]]) },
      LOC_FIELD,
    ],
    more: [
      { row: [
        { key: 'mich', label: '미슐랭', type: 'select', options: [['', '없음']].concat(Object.entries(MICH)) },
        { key: 'blue', label: '블루리본', type: 'select', options: [['', '없음']].concat(Object.entries(BLUE)) },
      ] },
      { key: 'area', label: '동네', ph: '예: 황푸구' },
      { key: 'memo', label: '메모', type: 'textarea', ph: '추천 메뉴, 예약 여부 등' },
    ],
    onSave: v => {
      if (!v.name && !v.nameLocal) return '이름을 적어 주세요';
      const err = applyLoc(v, p); if (err) return err;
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
function bigBtn(kind, id) { return `<button class="dbtn pinkb" data-act="big" data-kind="${kind}" data-id="${id}">${ic('chat')}현지어로 보여주기</button>`; }
function placeDetail(t, p) {
  const inDays = placeDays(t, p.id);
  openSheet(`<div class="row"><h2 class="cute" style="flex:1;margin:0">${esc(p.name || p.nameLocal)}</h2>
      <button class="heart-btn ${p.must ? 'on' : ''}" data-act="heart" data-id="${p.id}" aria-label="꼭 가기">${ic('heart', p.must ? 'fill' : '')}</button></div>
    ${p.nameLocal && p.name ? `<div class="meta">${esc(p.nameLocal)}</div>` : ''}
    ${awardBadges(p)}
    <div class="meta">${[CAT[p.cat] ? CAT[p.cat][2] : '', p.area, p.hours && '🕘 ' + p.hours, p.cost && '💳 ' + p.cost].filter(Boolean).map(esc).join(' · ')}</div>
    ${p.memo ? `<div class="memo">${esc(p.memo)}</div>` : ''}
    <div class="dbtns">${isDeliv(p) ? meituanBtn(p) : viewBtns(t, p) + (p.nameLocal ? bigBtn('place', p.id) : '')}
      <button class="dbtn pinkb ${p.nameLocal && !isDeliv(p) ? '' : 'wide'}" data-act="placeToDay" data-id="${p.id}">${ic('calendar')}${inDays.length ? esc(inDays.join(', ')) : '일정에 넣기'}</button>
      ${isDeliv(p) ? '' : foodBtn('place', p.id)}
      <button class="dbtn wide" data-act="editPlace" data-id="${p.id}">${ic('edit')}장소 정보 수정</button></div>
    ${attBlock(p, '사진 · 메뉴판 · 예약 확인서')}`);
}

/* ---------- 항공 ---------- */
function flightsSorted(t) { return t.flights.slice().sort((a, b) => (a.depTime || '').localeCompare(b.depTime || '')); }
function flightKind(t, f) {
  const l = flightsSorted(t), i = l.indexOf(f);
  if (i === 0) return '가는 편';
  if (i === l.length - 1) return '오는 편';
  return '경유';
}
function flightForm(t, f) {
  const isNew = !f;
  f = f || {};
  const d0 = t.start ? t.start + 'T09:00' : '';
  openForm({
    title: isNew ? '항공권 추가 ✈' : '항공권 수정',
    values: Object.assign({ depTime: d0, cur: 'KRW' }, f),
    fields: [
      { key: 'flightNo', label: '편명', ph: '예: KE000' },
      { row: [{ key: 'depAirport', label: '출발 공항', ph: '예: 인천' }, { key: 'arrAirport', label: '도착 공항', ph: '예: 상하이 푸둥' }] },
      { row: [{ key: 'depTime', label: '출발 (현지 시각)', type: 'datetime-local' }, { key: 'arrTime', label: '도착 (현지 시각)', type: 'datetime-local' }] },
    ],
    more: [
      { key: 'airline', label: '항공사', ph: '예: 대한항공' },
      { row: [{ key: 'depTerminal', label: '출발 터미널', ph: 'T2' }, { key: 'arrTerminal', label: '도착 터미널', ph: 'T2' }] },
      { key: 'seat', label: '좌석', ph: '예: 32A, 32B' },
      { row: [{ key: 'cost', label: '금액 (2인)', type: 'number', ph: '0' }, { key: 'cur', label: '통화', type: 'select', options: curOptions() }] },
      { key: 'memo', label: '메모', type: 'textarea', ph: '수하물 등 (여권 · 카드 번호는 적지 마세요)' },
    ],
    onSave: v => {
      if (!v.flightNo && !v.depAirport) return '편명이나 출발 공항을 적어 주세요';
      if (isNew) t.flights.push(Object.assign({ id: uid() }, v)); else Object.assign(f, v);
    },
    onDelete: isNew ? null : () => { t.flights = t.flights.filter(x => x !== f); },
  });
}
const hm = s => (s ? s.slice(11, 16) : '--:--');
function flightDetail(t, f) {
  openSheet(`<h2 class="cute">${esc(flightKind(t, f))} · ${esc([f.airline, f.flightNo].filter(Boolean).join(' '))}</h2>
    <div class="card" style="margin:0">
      <div class="meta">${fmtD((f.depTime || '').slice(0, 10))}</div>
      <div class="fl-times"><b>${esc(hm(f.depTime))}</b><span>${esc(f.depAirport || '')} ${esc(f.depTerminal || '')}</span><i></i>${ic('plane')}<i></i>
        <b>${esc(hm(f.arrTime))}</b><span>${esc(f.arrAirport || '')} ${esc(f.arrTerminal || '')}</span></div>
      ${f.seat ? `<div class="meta">좌석 ${esc(f.seat)}</div>` : ''}
      ${f.cost ? `<div class="meta">💳 ${money(f.cost, f.cur)}</div>` : ''}
      ${f.memo ? `<div class="memo">${esc(f.memo)}</div>` : ''}
    </div>
    ${attBlock(f, '항공권 · 탑승권')}
    <div class="dbtns"><button class="dbtn wide" data-act="editFlight" data-id="${f.id}">${ic('edit')}항공권 수정</button></div>`);
}

/* ---------- 숙소 ---------- */
function stayForm(t, s) {
  const isNew = !s;
  s = s || {};
  openForm({
    title: isNew ? '숙소 추가' : '숙소 수정',
    values: Object.assign({ checkIn: t.start || '', checkOut: t.end || '', cur: 'KRW' }, s, { loc: locValue(s) }),
    fields: [
      { key: 'name', label: '숙소 이름', ph: '예: OO 호텔' },
      { key: 'addressLocal', label: '현지어 주소', type: 'textarea', ph: '택시 기사님께 보여줄 주소' },
      { row: [{ key: 'checkIn', label: '체크인', type: 'date' }, { key: 'checkOut', label: '체크아웃', type: 'date' }] },
    ],
    more: [
      { key: 'nameLocal', label: '현지어 이름', ph: '예: 上海OO酒店' },
      LOC_FIELD,
      { key: 'phone', label: '숙소 전화', type: 'tel', ph: '예: +86 21 0000 0000' },
      { row: [{ key: 'cost', label: '숙박 금액 (전체)', type: 'number', ph: '0' }, { key: 'cur', label: '통화', type: 'select', options: curOptions() }] },
      { key: 'memo', label: '메모', type: 'textarea', ph: '조식 등 (예약번호 · 카드 번호는 적지 마세요)' },
    ],
    onSave: v => {
      if (!v.name && !v.nameLocal) return '숙소 이름을 적어 주세요';
      if (v.checkIn && v.checkOut && v.checkOut < v.checkIn) return '체크아웃이 체크인보다 빨라요';
      const err = applyLoc(v, s); if (err) return err;
      if (isNew) t.stays.push(Object.assign({ id: uid() }, v)); else Object.assign(s, v);
    },
    onDelete: isNew ? null : () => {
      t.stays = t.stays.filter(x => x !== s);
      Object.keys(t.days).forEach(d => { t.days[d] = t.days[d].filter(it => !(it.kind === 'stay' && it.refId === s.id)); });
    },
  });
}
function stayDetail(t, s) {
  const n = nights(s.checkIn, s.checkOut);
  openSheet(`<h2 class="cute">${esc(s.name || s.nameLocal)}</h2>
    ${s.nameLocal && s.name ? `<div class="meta">${esc(s.nameLocal)}</div>` : ''}
    <div class="meta">${fmtD(s.checkIn)} ${esc(s.inTime || '')} – ${fmtD(s.checkOut)} ${esc(s.outTime || '')}${n > 0 ? ' · ' + n + '박' : ''}</div>
    ${s.addressLocal ? `<div class="memo">${esc(s.addressLocal)}</div>` : ''}
    ${s.address ? `<div class="meta">${esc(s.address)}</div>` : ''}
    ${s.cost ? `<div class="meta">💳 ${money(s.cost, s.cur)}</div>` : ''}
    ${s.memo ? `<div class="memo">${esc(s.memo)}</div>` : ''}
    <div class="dbtns">${viewBtns(t, s)}${s.nameLocal || s.addressLocal ? bigBtn('stay', s.id) : ''}
      ${s.phone ? `<a class="dbtn" href="tel:${esc(s.phone.replace(/[^\d+]/g, ''))}">${ic('phone')}전화</a>` : ''}
      ${foodBtn('stay', s.id)}
      <button class="dbtn wide" data-act="editStay" data-id="${s.id}">${ic('edit')}숙소 수정</button></div>
    ${attBlock(s, '예약 확인서')}`);
}
function showBig(p) {
  const el = $('#bigtext');
  el.innerHTML = `<div class="zh">${esc(p.nameLocal || p.name || '')}</div>
    ${p.addressLocal ? `<div class="zh2">${esc(p.addressLocal)}</div>` : ''}
    <div class="ko">${esc(p.name || '')} · 화면을 누르면 닫혀요</div>`;
  el.hidden = false;
}

/* ---------- 교통편 (일정 안의 kind: 'ride') ---------- */
function rideLocOptions(t) {
  const o = [['', '✏️ 직접 입력']];
  t.stays.forEach(s => o.push(['stay:' + s.id, '🏨 ' + (s.name || s.nameLocal)]));
  t.flights.forEach(f => {
    if (f.depAirport) o.push(['dep:' + f.id, '✈️ ' + f.depAirport + ' (' + flightKind(t, f) + ' 출발)']);
    if (f.arrAirport) o.push(['arr:' + f.id, '✈️ ' + f.arrAirport + ' (' + flightKind(t, f) + ' 도착)']);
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
function rideRoute(t, it) { return [RIDE[it.mode] || RIDES[RIDES.length - 1], rideFrom(t, it), rideTo(t, it)]; }
function rideForm(t, day, it, showDate) {
  const isNew = !it;
  const days = tripDays(t);
  const defDay = day && days.includes(day) ? day : (days[0] || '');
  const v0 = Object.assign({ date: defDay, mode: 'taxi', cur: t.lastCur || 'KRW' }, it || {});
  if (!isNew) v0.date = day;
  const dateField = { key: 'date', label: '날짜', type: 'date' };
  openForm({
    title: isNew ? '교통편 추가' : '교통편 수정',
    values: v0,
    fields: [
      { key: 'mode', type: 'chips', options: RIDES.map(r => [r[0], r[1] + ' ' + r[2]]) },
      { row: [{ key: 'from', label: '출발', type: 'select', options: rideLocOptions(t) }, { key: 'to', label: '도착', type: 'select', options: rideLocOptions(t) }] },
      { row: [{ key: 'time', label: '출발 시각', type: 'time' }, { key: 'rideMin', label: '걸리는 시간 (분)', type: 'number', ph: '예: 50' }] },
    ].concat(showDate ? [dateField] : []),
    more: [
      { row: [{ key: 'fromName', label: '출발 직접 입력', ph: '예: 푸둥공항' }, { key: 'fromLocal', label: '현지어', ph: '浦东机场' }] },
      { row: [{ key: 'toName', label: '도착 직접 입력', ph: '예: 상하이역' }, { key: 'toLocal', label: '현지어', ph: '上海站' }] },
      { row: [{ key: 'cost', label: '요금', type: 'number', ph: '0' }, { key: 'cur', label: '통화', type: 'select', options: curOptions() }] },
      { key: 'route', label: '노선 · 타는 곳', type: 'textarea', ph: '예: 2호선 → 10호선 환승, 3번 출구' },
      { key: 'memo', label: '메모', type: 'textarea' },
    ].concat(showDate ? [] : [dateField]),
    onSave: v => {
      if (!resolveLoc(t, v.from, v.fromName, v.fromLocal) && !resolveLoc(t, v.to, v.toName, v.toLocal)) return '출발이나 도착을 골라 주세요 (목록에 없으면 "더 적기"에서 직접 입력)';
      if (!v.date) return '날짜를 골라 주세요 (여행 날짜를 먼저 넣어 주세요)';
      if (v.cost) t.lastCur = v.cur;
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

/* ---------- 일정 ---------- */
function resolveItem(t, it) {
  if (it.kind === 'ride') { const [r, f, to] = rideRoute(t, it); return { name: r[2] + ' ' + locName(f) + ' → ' + locName(to), ride: true }; }
  if (it.kind === 'place') return t.places.find(p => p.id === it.refId) || { name: '(지워진 장소)' };
  if (it.kind === 'stay') { const s = t.stays.find(x => x.id === it.refId); return s || { name: '(지워진 숙소)' }; }
  return { name: it.title || '메모', note: true };
}
function itemIcon(it, p) {
  if (it.kind === 'ride') return rideIcon(it.mode);
  if (it.kind === 'stay') return 'bed';
  if (it.kind === 'note') return 'note';
  return catIcon(p.cat);
}
function dayList(t, day) { if (!t.days[day]) t.days[day] = []; return t.days[day]; }
function itemForm(t, day, it) {
  const p = resolveItem(t, it);
  const fields = [];
  if (it.kind === 'note') fields.push({ key: 'title', label: '할 일', ph: '예: 마사지, 자유시간' });
  fields.push({ row: [{ key: 'time', label: '시간 (선택)', type: 'time' }, { key: 'moveMin', label: '앞에서 오는 시간 (분, 선택)', type: 'number', ph: '예: 25' }] });
  fields.push({ key: 'move', label: '앞 일정에서 어떻게 와요? (선택)', type: 'chips', toggle: true, options: MOVES.map(m => [m[0], m[1] + ' ' + m[2]]), help: '시간 · 이동은 안 적어도 저장돼요' });
  openForm({
    title: (p.name || p.nameLocal || '일정'),
    values: it,
    fields,
    more: [{ key: 'memo', label: '메모', type: 'textarea' }],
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
let sheetCtx = null;
function addItemSheet(t, day) {
  sheetCtx = { t, day };
  const used = new Set(Object.values(t.days).flat().filter(it => it.kind === 'place').map(it => it.refId));
  const list = q => {
    const ql = (q || '').toLowerCase();
    const places = t.places.filter(p => !ql || [p.name, p.nameLocal, p.area, p.memo].join(' ').toLowerCase().includes(ql))
      .sort((a, b) => (used.has(a.id) - used.has(b.id)) || ((b.must ? 1 : 0) - (a.must ? 1 : 0)));
    return places.map(p => `<button class="pick" data-act="pickPlace" data-id="${p.id}"><span class="tl-ic" data-i="${catIcon(p.cat)}">${tic(catIcon(p.cat))}</span>
      <span><b>${esc(p.name || p.nameLocal)}</b>${p.must ? ' ♥' : ''}<small>${esc(p.nameLocal && p.name ? p.nameLocal : '')} ${used.has(p.id) ? '· ' + esc(placeDays(t, p.id).join(', ')) + '에 있음' : ''}</small></span></button>`).join('')
      || '<p class="hint">장소 목록이 비어 있어요. 위의 "새 장소"로 넣어 주세요.</p>';
  };
  openSheet(`<h2 class="cute">${fmtD(day)} 일정 추가</h2>
    <div class="dbtns" style="margin-top:0">
      <button class="dbtn pinkb" data-act="newPlaceToDay">${ic('pin')}새 장소</button>
      <button class="dbtn map" data-act="rideToDay">${ic('train')}교통편</button>
      ${t.stays.length ? `<button class="dbtn" data-act="stayToDay">${ic('bed')}숙소</button>` : ''}
      <button class="dbtn ${t.stays.length ? '' : 'wide'}" data-act="noteToDay">${ic('note')}메모</button></div>
    <div class="set-label">장소 목록에서 고르기</div>
    <input class="search" id="pick-q" placeholder="이름으로 찾기">
    <div id="pick-list">${list('')}</div>`);
  $('#pick-q').oninput = e => { $('#pick-list').innerHTML = list(e.target.value); };
}
function tlRow({ icon, title, sub, tag, cls, act, id, day, extra, chip }) {
  return `<div class="tl-row"><span class="tl-dot"></span>
    <div class="tl-card ${cls || ''}" data-act="${act}" data-id="${id}"${day ? ` data-day="${day}"` : ''}>
      <div class="tl-ic" data-i="${icon}">${tic(icon)}</div>
      <div class="tl-body"><div class="tl-title"><span class="n">${title}</span>${tag ? `<span class="badge ${tag[1] || ''}">${esc(tag[0])}</span>` : ''}</div>
        ${sub ? `<div class="tl-sub">${sub}</div>` : ''}${extra || ''}</div>
      ${chip || ''}<span class="chev">${ic('right')}</span></div></div>`;
}
function autoRows(t, day) {
  let h = '';
  t.flights.forEach(f => {
    const dep = (f.depTime || '').slice(0, 10) === day, arr = (f.arrTime || '').slice(0, 10) === day;
    if (!dep && !arr) return;
    h += tlRow({ icon: 'plane', cls: 'auto', act: 'flightDetail', id: f.id, tag: ['항공권', 'sky'], chip: attChip(f.att, 'flight', f.id),
      title: esc((f.depAirport || '?') + ' → ' + (f.arrAirport || '?')), sub: esc(hm(f.depTime) + ' – ' + hm(f.arrTime) + (f.flightNo ? ' · ' + f.flightNo : '')) });
  });
  t.stays.forEach(s => {
    if (!s.checkIn) return;
    let label = '';
    if (s.checkIn === day) label = '체크인';
    else if (s.checkOut === day) label = '체크아웃';
    else if (s.checkIn < day && (!s.checkOut || day < s.checkOut)) label = '오늘 밤';
    if (label) h += tlRow({ icon: 'bed', cls: 'auto', act: 'stayDetail', id: s.id, tag: [label, 'sky'], chip: attChip(s.att, 'stay', s.id), title: esc(s.name || s.nameLocal), sub: esc(s.nameLocal && s.name ? s.nameLocal : '') });
  });
  return h;
}
/* ---------- 날씨 (Open-Meteo — 무료 · 가입 · 키 없음) ----------
   그날 밤 숙소 좌표 → 없으면 일정 속 장소 좌표 → 없으면 여행 도시 이름으로 위치를 찾는다.
   받은 값은 여행 자료와 따로(WX_KEY) 저장해서, 인터넷이 끊겨도 마지막 값을 보여준다. */
const WX_KEY = 'yjd-travel-wx';
const WX_CODE = [[0, '☀️', '맑음'], [1, '🌤️', '대체로 맑음'], [2, '⛅', '구름 조금'], [3, '☁️', '흐림'], [48, '🌫️', '안개'],
  [57, '🌦️', '이슬비'], [67, '🌧️', '비'], [77, '🌨️', '눈'], [82, '🌧️', '소나기'], [86, '🌨️', '눈 소나기'], [99, '⛈️', '천둥번개']];
const wxName = c => WX_CODE.find(w => c <= w[0]) || WX_CODE[WX_CODE.length - 1];
function wxStore() { try { return JSON.parse(localStorage.getItem(WX_KEY)) || {}; } catch (e) { return {}; } }
function wxKeep(k, v) {
  const st = wxStore(); st[k] = v;
  const keys = Object.keys(st); if (keys.length > 300) keys.slice(0, keys.length - 300).forEach(x => delete st[x]); // 너무 쌓이지 않게
  try { localStorage.setItem(WX_KEY, JSON.stringify(st)); } catch (e) { /* 저장 공간이 꽉 차도 앱은 그대로 */ }
}
function wxSpot(t, day) {
  const st = t.stays.find(s => ll(s) && s.checkIn && s.checkIn <= day && (!s.checkOut || day < s.checkOut))
    || t.stays.find(s => ll(s) && s.checkOut === day);
  if (st) return { c: ll(st), name: st.name || st.nameLocal };
  for (const it of dayList(t, day)) { const p = resolveItem(t, it); if (p && ll(p)) return { c: ll(p), name: p.name || p.nameLocal }; }
  return t.dest ? { city: t.dest, name: t.dest } : null;
}
async function wxJson(u) {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 8000);
  try { const r = await fetch(u, { signal: ctl.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); }
  finally { clearTimeout(tm); }
}
async function wxCoord(spot) {
  if (spot.c) return spot.c;
  const k = 'geo:' + spot.city, hit = wxStore()[k];
  if (hit) return hit.v;
  const j = await wxJson(`https://geocoding-api.open-meteo.com/v1/search?name=${enc(spot.city)}&count=1&language=ko&format=json`);
  const r = j.results && j.results[0]; if (!r) return null;
  const v = { lat: r.latitude, lng: r.longitude }; wxKeep(k, { at: Date.now(), v }); return v;
}
const addDays = (s, n) => { const d = parseD(s); return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
// day → { kind:'fc'(예보)|'past'(그날 실제)|'last'(작년 같은 날), d: 받을 날짜 }
function wxPlan(day) {
  const today = todayIso();
  if (day >= addDays(today, -60) && day <= addDays(today, 15)) return { kind: day < today ? 'past' : 'fc', d: day };
  if (day < today) return { kind: 'past', d: day };
  let d = day; while (d > addDays(today, -6)) d = (Number(d.slice(0, 4)) - 1) + d.slice(4); // 작년(필요하면 재작년) 같은 날
  if (d.endsWith('02-29')) d = d.slice(0, 5) + '02-28';
  return { kind: 'last', d };
}
async function wxGet(t, day) {
  const spot = wxSpot(t, day); if (!spot) return { none: true };
  const plan = wxPlan(day);
  const sk = spot.c ? spot.c.lat.toFixed(2) + ',' + spot.c.lng.toFixed(2) : spot.city;
  const k = 'wx:' + sk + ':' + plan.d, hit = wxStore()[k];
  const fresh = hit && (plan.kind !== 'fc' || Date.now() - hit.at < 3 * 3600e3);
  if (fresh) return Object.assign({ spot, plan }, hit);
  try {
    const c = await wxCoord(spot); if (!c) return { spot, plan, err: '위치를 못 찾았어요' };
    const old = plan.kind !== 'fc' && plan.d < addDays(todayIso(), -60);
    const u = old
      ? `https://archive-api.open-meteo.com/v1/archive?latitude=${c.lat}&longitude=${c.lng}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&start_date=${plan.d}&end_date=${plan.d}`
      : `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lng}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum&timezone=auto&start_date=${plan.d}&end_date=${plan.d}`;
    const dl = (await wxJson(u)).daily || {};
    if (dl.temperature_2m_max == null || dl.temperature_2m_max[0] == null) throw new Error('값 없음');
    const v = { code: dl.weather_code[0], hi: dl.temperature_2m_max[0], lo: dl.temperature_2m_min[0],
      pop: dl.precipitation_probability_max ? dl.precipitation_probability_max[0] : null, rain: dl.precipitation_sum ? dl.precipitation_sum[0] : null };
    const rec = { at: Date.now(), v }; wxKeep(k, rec);
    return Object.assign({ spot, plan }, rec);
  } catch (e) {
    if (hit) return Object.assign({ spot, plan, stale: true }, hit); // 인터넷이 안 되면 예전 값이라도
    return { spot, plan, err: '날씨를 못 불러왔어요 (인터넷 확인)' };
  }
}
function wxAgo(at) {
  const m = Math.round((Date.now() - at) / 60000);
  return m < 60 ? m + '분 전' : m < 1440 ? Math.round(m / 60) + '시간 전' : Math.round(m / 1440) + '일 전';
}
function wxCard(w) {
  if (w.none) return '<span class="wx-sub">여행 도시나 숙소 지도 링크를 넣으면 날씨가 나와요</span>';
  if (w.err) return `<span class="wx-ic">🌡️</span><div><b>${esc(w.err)}</b><span class="wx-sub">${esc(w.spot.name)} 기준</span></div>`;
  const v = w.v, n = wxName(v.code), r = Math.round;
  const rain = v.pop != null && w.plan.kind === 'fc' ? ' · 비 ' + v.pop + '%' : (v.rain ? ' · 강수 ' + (Math.round(v.rain * 10) / 10) + 'mm' : '');
  const what = w.plan.kind === 'fc' ? '예보' : w.plan.kind === 'past' ? '그날 실제 날씨' : `${w.plan.d.slice(0, 4)}년 같은 날 기록 · 예보는 16일 전부터`;
  return `<span class="wx-ic">${n[1]}</span><div><b>${n[2]} · ${r(v.hi)}° / ${r(v.lo)}°${rain}</b>
    <span class="wx-sub">${esc(w.spot.name)} · ${esc(what)}${w.stale ? ' · ' + wxAgo(w.at) + ' 정보' : ''}</span></div>`;
}
let wxSeq = 0;
async function fillWeather(t, day) {
  const el = $('#wx'); if (!el) return;
  const my = ++wxSeq;
  const w = await wxGet(t, day);
  if (my !== wxSeq || !el.isConnected) return; // 그사이 다른 날을 눌렀으면 버림
  el.innerHTML = wxCard(w); el.classList.toggle('dim', !!(w.none || w.err));
}
let curDay = null;
function renderPlan(t, day) {
  const days = tripDays(t);
  if (!days.length) return `<div class="empty">여행 날짜를 넣으면 날짜별 일정을 짤 수 있어요.<br><br><button class="btn primary" data-act="editTrip">날짜 넣기</button></div>`;
  if (!day || !days.includes(day)) day = days.includes(todayIso()) ? todayIso() : days[0];
  curDay = day;
  const chips = days.map(d => `<a class="dchip ${d === day ? 'on' : ''}" href="#/trip/${t.id}/plan/${d}"><b>${md(d)}</b><span>(${wk(d)})</span></a>`).join('');
  const items = dayList(t, day);
  let moveSum = 0, rows = '';
  items.forEach(it => {
    if (it.kind === 'ride') {
      moveSum += Number(it.rideMin) || 0;
      const [r, f, to] = rideRoute(t, it);
      rows += tlRow({ icon: rideIcon(it.mode), cls: 'ride', act: 'itemDetail', id: it.id, chip: attChip(it.att, 'item', it.id, day), title: esc(r[2] + ' · ' + locName(f) + ' → ' + locName(to)),
        sub: esc([it.time, it.rideMin && minText(it.rideMin), it.cost && money(it.cost, it.cur)].filter(Boolean).join(' · ')) });
      return;
    }
    if (it.moveMin) moveSum += Number(it.moveMin) || 0;
    if (it.move || it.moveMin) { const mv = MOVE[it.move]; rows += `<div class="tl-move">${mv ? mv[1] + ' ' + mv[2] : '이동'} ${it.moveMin ? minText(it.moveMin) : ''}</div>`; }
    const p = resolveItem(t, it);
    const owner = (it.kind === 'place' || it.kind === 'stay') && p.id ? p : it;
    rows += tlRow({ icon: itemIcon(it, p), act: 'itemDetail', id: it.id, chip: owner === it ? attChip(it.att, 'item', it.id, day) : attChip(p.att, it.kind, p.id), title: esc(p.name || p.nameLocal) + (p.must ? ' <span style="color:var(--heart)">♥</span>' : ''),
      sub: esc([it.time, !p.note && p.name && p.nameLocal].filter(Boolean).join(' · ')) });
  });
  const spent = allCosts(t).filter(c => (c.src === 'exp' || c.src === 'ride') && c.date === day).reduce((s, c) => s + (toKRW(t, c.amount, c.cur) || 0), 0);
  const auto = autoRows(t, day);
  return `<div class="scroll-x" id="days">${chips}</div>
    <div class="wx" id="wx" data-day="${day}"><span class="wx-ic">⛅</span><div><b>날씨 불러오는 중…</b></div></div>
    <div class="daysum">${days.indexOf(day) + 1}일차 · 이동 ${minText(moveSum)}${spent ? ' · 오늘 ' + won(spent) : ''}</div>
    ${auto || rows ? `<div class="tl">${auto}${rows}</div>` : '<div class="empty">아직 일정이 없어요</div>'}
    <button class="addpill" data-act="addItem">＋ 일정 추가하기</button>`;
}
function itemDetail(t, day, id) {
  const list = dayList(t, day), i = list.findIndex(x => x.id === id), it = list[i];
  if (!it) return;
  const order = `<button class="dbtn" data-act="up" data-id="${it.id}" data-day="${day}">${ic('up')}위로</button><button class="dbtn" data-act="down" data-id="${it.id}" data-day="${day}">${ic('down')}아래로</button>`;
  if (it.kind === 'ride') {
    const [r, f, to] = rideRoute(t, it);
    openSheet(`<h2 class="cute">${r[1]} ${esc(r[2])}</h2>
      <div class="meta">${fmtD(day)} ${esc(it.time || '')} · ${esc(locName(f))} → ${esc(locName(to))}</div>
      <div class="meta">${[it.rideMin && '⏱ ' + minText(it.rideMin), it.cost && '💳 ' + money(it.cost, it.cur)].filter(Boolean).join(' · ')}</div>
      ${it.route ? `<div class="memo">🧭 ${esc(it.route)}</div>` : ''}${it.memo ? `<div class="memo">${esc(it.memo)}</div>` : ''}
      <div class="dbtns">
        <button class="dbtn wide" data-act="editRide" data-day="${day}" data-id="${it.id}">${ic('edit')}교통편 수정</button></div>
      <div class="dbtns" style="margin-top:0">${order}</div>
      ${attBlock(it, '티켓 · 예약 확인서')}`);
    return;
  }
  const p = resolveItem(t, it);
  const mv = MOVE[it.move];
  const isPlace = it.kind === 'place' && p.id, isStay = it.kind === 'stay' && p.id;
  openSheet(`<h2 class="cute">${esc(p.name || p.nameLocal)}</h2>
    ${p.nameLocal && p.name && !p.note ? `<div class="meta">${esc(p.nameLocal)}</div>` : ''}
    ${awardBadges(p)}
    <div class="meta">${[it.time && '🕘 ' + it.time, (mv || it.moveMin) && (mv ? mv[1] + ' ' + mv[2] : '이동') + ' ' + (it.moveMin ? minText(it.moveMin) : '')].filter(Boolean).join(' · ')}</div>
    ${it.memo ? `<div class="memo">${esc(it.memo)}</div>` : ''}${p.memo && !p.note ? `<div class="memo muted">${esc(p.memo)}</div>` : ''}
    <div class="dbtns">${p.note ? '' : isDeliv(p) ? meituanBtn(p) : viewBtns(t, p)}
      ${!p.note && !isDeliv(p) && (p.nameLocal || p.addressLocal) ? bigBtn(it.kind, it.refId).replace('dbtn pinkb', 'dbtn pinkb wide') : ''}
      ${(it.kind === 'place' || it.kind === 'stay') && p.id && !isDeliv(p) ? foodBtn(it.kind, p.id) : ''}
      ${isPlace ? `<button class="dbtn wide" data-act="editPlace" data-id="${p.id}">${ic('edit')}장소 정보 수정</button>` : ''}
      ${isStay ? `<button class="dbtn wide" data-act="editStay" data-id="${p.id}">${ic('edit')}숙소 정보 수정</button>` : ''}
      ${isPlace || isStay ? '' : `<button class="dbtn wide" data-act="editItem" data-id="${it.id}">${ic('edit')}메모 수정</button>`}</div>
    <div class="dbtns" style="margin-top:0${isPlace || isStay ? ';grid-template-columns:1fr 1fr 1fr' : ''}">${isPlace || isStay ? `<button class="dbtn" data-act="editItem" data-id="${it.id}">🕘 시간 · 메모</button>` : ''}${order}</div>
    ${isPlace || isStay ? attBlock(p, isStay ? '예약 확인서' : '사진 · 메뉴판 · 예약 확인서') : p.note ? attBlock(it, '사진') : ''}`);
}

/* ---------- 준비물 (4차) ---------- */
const PACK_GROUPS = [['doc', '📄', '서류 · 돈'], ['tech', '🔌', '휴대폰 · 전자'], ['wear', '👕', '옷'], ['care', '🧴', '세면 · 약'], ['etc', '🎒', '기타']];
const PACK_PRESET = {
  doc: ['여권', '여권 사본 (사진)', '무비자 조건 확인', '항공권 · 숙소 확인서', '현금 (위안화 조금)', '해외 결제 카드'],
  tech: ['알리페이 · 위챗페이 연결', '메이퇀 가입', '유심 / eSIM', '보조배터리 (기내 반입)', '충전기 · 케이블', '멀티 어댑터'],
  wear: ['겉옷 (1월 상하이 쌀쌀)', '속옷 · 양말', '잠옷', '편한 신발'],
  care: ['세면도구', '화장품', '상비약 (소화제 · 진통제 · 감기약)', '마스크'],
  etc: ['휴지 · 물티슈', '숙소 현지어 주소 저장', '우산'],
};
function renderPack(t) {
  const all = t.packing, done = all.filter(x => x.done).length;
  const pct = all.length ? Math.round(done / all.length * 100) : 0;
  const groups = PACK_GROUPS.map(g => {
    const list = all.filter(x => (PACK_GROUPS.some(p => p[0] === x.g) ? x.g : 'etc') === g[0]).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0));
    if (!list.length) return '';
    return `<div class="section-title">${g[1]} ${g[2]} <small>${list.filter(x => x.done).length} / ${list.length}</small></div>
      <div class="card pack-card">${list.map(x => `<div class="pack-row ${x.done ? 'done' : ''}">
        <button class="pack-ck" data-act="packToggle" data-id="${x.id}" aria-label="${x.done ? '챙김 풀기' : '챙김'}">${x.done ? '✓' : ''}</button>
        <span class="pack-n" data-act="packToggle" data-id="${x.id}">${esc(x.name)}</span>
        <button class="pack-ed" data-act="packEdit" data-id="${x.id}" aria-label="고치기">${ic('edit')}</button></div>`).join('')}</div>`;
  }).join('');
  const missing = Object.values(PACK_PRESET).flat().filter(n => !all.some(x => x.name === n)).length;
  return `<a class="back-link" href="#/trip/${t.id}/book">${ic('back')}예약으로</a>
    <div class="card pack-top"><div class="row"><b class="cute">${all.length ? (done === all.length ? '다 챙겼어요! 🎉' : `${done} / ${all.length} 챙김`) : '준비물'}</b><span class="spacer"></span><span class="meta">${pct}%</span></div>
      <div class="pack-bar"><i style="width:${pct}%"></i></div></div>
    ${all.length ? groups : `<div class="empty">챙길 것을 모아 두는 곳이에요.<br>추천 목록으로 시작하거나 아래 ＋ 로 하나씩 넣어요.</div>`}
    ${missing ? `<button class="btn block ${all.length ? 'ghost' : 'primary'}" data-act="packPreset">🧳 중국 여행 추천 목록 넣기${all.length ? ` (없는 것 ${missing}개만)` : ''}</button>` : ''}
    ${done ? '<button class="linkbtn" data-act="packReset">체크 모두 풀기</button>' : ''}
    <div class="section-title">📝 메모</div>
    <textarea class="pack-memo" id="pack-memo" rows="4" placeholder="살 것, 미리 할 일 등 자유롭게 (여권 · 카드 번호는 적지 마세요)">${esc(t.packMemo || '')}</textarea>`;
}
function packForm(t, x) {
  const isNew = !x;
  x = x || {};
  openForm({
    title: isNew ? '준비물 추가' : '준비물 고치기',
    values: Object.assign({ g: 'etc' }, x),
    fields: [
      { key: 'name', label: '무엇을 챙길까요?', ph: '예: 선크림', help: isNew ? '여러 개는 쉼표(,)로 나눠 한 번에 넣을 수 있어요' : '' },
      { key: 'g', label: '묶음', type: 'chips', options: PACK_GROUPS.map(g => [g[0], g[1] + ' ' + g[2]]) },
    ],
    onSave: v => {
      if (!v.name) return '챙길 것을 적어 주세요';
      if (!isNew) { Object.assign(x, v); return; }
      v.name.split(',').map(s => s.trim()).filter(Boolean).forEach(n => t.packing.push({ id: uid(), g: v.g || 'etc', name: n, done: false }));
    },
    onDelete: isNew ? null : () => { t.packing = t.packing.filter(y => y !== x); },
  });
}

/* ---------- 장소 목록 ---------- */
let placeFilter = 'all', placeSort = '';
function renderPlaces(t) {
  const filters = [['all', '전체']].concat(CATS.filter(c => c[0] !== 'etc').map(c => [c[0], c[1] + ' ' + c[2]]), [['must', '♥ 꼭']]);
  const match = p => placeFilter === 'all' || p.cat === placeFilter || (placeFilter === 'must' && p.must);
  const stayLL = t.stays.filter(s => ll(s));
  const base = placeSort && stayLL.find(s => s.id === placeSort);
  const far = p => { const c = base && ll(p); return c ? distM(ll(base), c) : Infinity; };
  const list = t.places.filter(match).sort((a, b) => (base ? far(a) - far(b) : 0) || ((b.must ? 1 : 0) - (a.must ? 1 : 0)));
  const sortRow = stayLL.length && t.places.some(p => ll(p)) ? `<div class="scroll-x">${stayLL.map(s => `<button class="chip ${placeSort === s.id ? 'on' : ''}" data-act="placeSort" data-id="${s.id}">🏨 ${esc(s.name || s.nameLocal)}에서 가까운 순</button>`).join('')}</div>` : '';
  const cards = list.map(p => {
    const inDays = placeDays(t, p.id);
    const dist = base ? (far(p) < Infinity ? distText(far(p)) : '거리 모름 (좌표 없음)') : '';
    return `<div class="tl-card" style="margin-bottom:10px" data-act="placeDetail" data-id="${p.id}">
      <div class="tl-ic" data-i="${catIcon(p.cat)}">${tic(catIcon(p.cat))}</div>
      <div class="tl-body"><div class="tl-title"><span class="n">${esc(p.name || p.nameLocal)}</span>${inDays.length ? `<span class="badge sky">${esc(inDays[0])}</span>` : ''}</div>
        <div class="tl-sub">${esc([p.nameLocal && p.name ? p.nameLocal : '', p.area].filter(Boolean).join(' · '))}</div>${dist ? `<div class="tl-sub dist">📍 ${esc(dist)}</div>` : ''}${awardBadges(p)}</div>
      <button class="heart-btn ${p.must ? 'on' : ''}" data-act="heart" data-id="${p.id}" aria-label="꼭 가기">${ic('heart', p.must ? 'fill' : '')}</button></div>`;
  }).join('');
  return `<div class="scroll-x">${filters.map(f => `<button class="chip ${placeFilter === f[0] ? 'on' : ''}" data-act="filter" data-f="${f[0]}">${f[1]}</button>`).join('')}</div>
    ${sortRow}
    ${cards || '<div class="empty">가고 싶은 곳을 모아 두는 곳이에요.<br>아래 ＋ 로 넣어 보세요.</div>'}
    <div class="hint" style="text-align:center;margin-top:14px">맛집 찾아보기 ·
      <a href="https://guide.michelin.com/kr/ko/restaurants" target="_blank" rel="noopener" style="text-decoration:underline">미슐랭 가이드</a> ·
      <a href="https://www.bluer.co.kr/" target="_blank" rel="noopener" style="text-decoration:underline">블루리본</a></div>`;
}

/* ---------- 예약 (항공 · 교통편 · 숙소) ---------- */
function renderBook(t) {
  const rows = [];
  t.flights.forEach(f => rows.push({ k: (f.depTime || '9999').replace('T', ' '), h: tlRow({ icon: 'plane', act: 'flightDetail', id: f.id, tag: [flightKind(t, f), 'sky'], chip: attChip(f.att, 'flight', f.id),
    title: esc((f.depAirport || '?') + ' → ' + (f.arrAirport || '?')), sub: esc(fmtD((f.depTime || '').slice(0, 10)) + ' ' + hm(f.depTime) + ' – ' + hm(f.arrTime) + (f.flightNo ? ' · ' + f.flightNo : '')) }) }));
  allRides(t).forEach(({ day, it }) => {
    const [r, f, to] = rideRoute(t, it);
    rows.push({ k: day + ' ' + (it.time || '99:99'), h: tlRow({ icon: rideIcon(it.mode), cls: 'ride', act: 'rideDetail', id: it.id, day, chip: attChip(it.att, 'item', it.id, day),
      title: esc(r[2] + ' · ' + locName(f) + ' → ' + locName(to)), sub: esc([fmtD(day) + ' ' + (it.time || ''), it.rideMin && minText(it.rideMin)].filter(Boolean).join(' · ')) }) });
  });
  t.stays.forEach(s => {
    const n = nights(s.checkIn, s.checkOut);
    rows.push({ k: (s.checkIn || '9999') + ' 15:00', h: tlRow({ icon: 'bed', act: 'stayDetail', id: s.id, tag: n > 0 ? [n + '박', ''] : null, chip: attChip(s.att, 'stay', s.id),
      title: esc(s.name || s.nameLocal), sub: esc(fmtD(s.checkIn) + ' – ' + fmtD(s.checkOut)) }) });
  });
  rows.sort((a, b) => a.k.localeCompare(b.k));
  // 맨 위 준비물 카드 (진행 막대) → 누르면 준비물 화면
  const pk = t.packing, pd = pk.filter(x => x.done).length, pp = pk.length ? Math.round(pd / pk.length * 100) : 0;
  const pack = `<a class="card pack-link" href="#/trip/${t.id}/pack"><span class="qi" data-q="pack">${tic('suitcase')}</span>
    <span class="pack-link-b"><b>준비물</b><span class="meta">${pk.length ? (pd === pk.length ? '다 챙겼어요! 🎉' : `${pd} / ${pk.length} 챙김`) : '챙길 것을 적어 두세요'}</span>
      ${pk.length ? `<span class="pack-bar"><i style="width:${pp}%"></i></span>` : ''}</span><span class="chev">${ic('right')}</span></a>`;
  return pack + (rows.length ? `<div class="tl">${rows.map(r => r.h).join('')}</div>`
    : '<div class="empty">항공권 · 교통편(공항 ↔ 호텔, 기차 등) · 숙소를 넣는 곳이에요.<br>아래 ＋ 로 넣어 보세요.</div>');
}

/* ---------- 경비 ---------- */
function toKRW(t, amount, cur) {
  amount = Number(amount) || 0;
  if (!cur || cur === 'KRW') return amount;
  const r = Number(t.rates[cur]);
  return r > 0 ? amount * r : null;
}
function allCosts(t) {
  const list = t.expenses.map(e => Object.assign({ src: 'exp' }, e));
  t.flights.forEach(f => { if (f.cost) list.push({ id: f.id, src: 'flight', cat: 'air', date: (f.depTime || '').slice(0, 10), title: [f.airline, f.flightNo].filter(Boolean).join(' ') || '항공권', amount: f.cost, cur: f.cur || 'KRW' }); });
  t.stays.forEach(s => { if (s.cost) list.push({ id: s.id, src: 'stay', cat: 'stay', date: s.checkIn || '', title: s.name || s.nameLocal || '숙소', amount: s.cost, cur: s.cur || 'KRW' }); });
  allRides(t).forEach(({ day, it }) => {
    if (!it.cost) return;
    const [r, f, to] = rideRoute(t, it);
    list.push({ id: it.id, src: 'ride', cat: 'trans', date: day, title: r[2] + ' ' + locName(f) + ' → ' + locName(to), amount: it.cost, cur: it.cur || 'KRW' });
  });
  return list;
}
function expenseForm(t, e) {
  const isNew = !e;
  e = e || {};
  const days = tripDays(t);
  const defDay = curDay && days.includes(curDay) ? curDay : (days.includes(todayIso()) ? todayIso() : (t.start || todayIso()));
  openForm({
    title: isNew ? '경비 적기' : '경비 수정',
    top: isNew ? '' : attBlock(e, '영수증'),
    values: Object.assign({ date: defDay, cat: 'food', cur: t.lastCur || 'KRW' }, e),
    fields: [
      { row: [{ key: 'amount', label: '금액', type: 'number', ph: '0' }, { key: 'cur', label: '통화', type: 'select', options: curOptions() }] },
      { key: 'title', label: '내용', ph: '예: 샤오롱바오 점심' },
      { key: 'cat', type: 'chips', options: EXP_CATS.map(c => [c[0], c[1] + ' ' + c[2]]) },
    ],
    more: [{ key: 'date', label: '날짜', type: 'date' }, { key: 'memo', label: '메모', type: 'textarea' }],
    onSave: v => {
      if (!v.amount || v.amount <= 0) return '금액을 적어 주세요';
      if (!v.title) v.title = EXP_CAT[v.cat] ? EXP_CAT[v.cat][2] : '경비';
      t.lastCur = v.cur;
      if (v.cur !== 'KRW' && !(Number(t.rates[v.cur]) > 0)) setTimeout(() => toast(v.cur + ' 환율을 넣으면 원화 합계에 들어가요'), 300);
      if (isNew) t.expenses.push(Object.assign({ id: uid() }, v)); else Object.assign(e, v);
    },
    onDelete: isNew ? null : () => { t.expenses = t.expenses.filter(x => x !== e); },
  });
}
function renderMoney(t) {
  const costs = allCosts(t);
  if (!costs.length) return `<div class="empty">여행에서 쓴 돈을 적는 곳이에요.<br>항공 · 숙소 · 교통편에 금액을 넣으면 여기 같이 모여요.</div>`;
  let total = 0; const missing = new Set(); const byCat = {};
  costs.forEach(c => {
    const k = toKRW(t, c.amount, c.cur);
    if (k == null) { missing.add(c.cur); return; }
    total += k;
    byCat[c.cat] = (byCat[c.cat] || 0) + k;
  });
  const maxCat = Math.max(1, ...Object.values(byCat));
  const catRows = EXP_CATS.filter(c => byCat[c[0]]).map(c => `<div class="line"><span>${c[1]} ${c[2]}</span><span class="amt">${won(byCat[c[0]])}</span></div>
    <div class="bar"><i style="width:${(byCat[c[0]] / maxCat * 100).toFixed(1)}%"></i></div>`).join('');
  const usedCurs = [...new Set(costs.map(c => c.cur || 'KRW'))].filter(c => c !== 'KRW');
  const rateRows = usedCurs.map(c => `<div class="rate">1 ${c} =<input type="number" inputmode="decimal" step="any" value="${esc(t.rates[c] || '')}" data-rate="${c}" placeholder="환율">원</div>`).join('');
  const sorted = costs.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  let last = null, listHtml = '';
  sorted.forEach(c => {
    if (c.date !== last) { if (last !== null) listHtml += '</div>'; last = c.date; listHtml += `<div class="dhead">${c.date ? fmtD(c.date) : '날짜 없음'}</div><div class="card" style="padding:2px 16px">`; }
    const k = toKRW(t, c.amount, c.cur);
    const cat = EXP_CAT[c.cat] || EXP_CATS[EXP_CATS.length - 1];
    const act = { exp: 'editExpense', flight: 'editFlight', stay: 'editStay', ride: 'editRide' }[c.src];
    const srcLabel = { flight: ' · 예약', stay: ' · 예약', ride: ' · 교통편' }[c.src] || '';
    listHtml += `<div class="exp" data-act="${act}" data-id="${c.id}" data-day="${esc(c.date || '')}"><span class="e">${cat[1]}</span>
      <span class="t">${esc(c.title)}<small>${cat[2]}${srcLabel}</small></span>
      <span class="a">${money(c.amount, c.cur)}${c.cur && c.cur !== 'KRW' ? `<small>${k == null ? '환율 없음' : '≈ ' + won(k)}</small>` : ''}</span></div>`;
  });
  if (last !== null) listHtml += '</div>';
  return `<div class="card" style="text-align:center;padding:18px">
      <div class="hint">총 비용 (원화로)</div>
      <div class="big-money cute">${won(total)}</div>
      <div class="meta">한 사람당 ${won(total / 2)}</div>
      ${missing.size ? `<div class="warn" style="margin-top:6px">${[...missing].join(', ')} 환율이 없어 합계에서 빠졌어요</div>` : ''}
    </div>
    ${usedCurs.length ? `<div class="card"><h3 style="margin-bottom:8px">환율</h3>${rateRows}<div class="hint">직접 넣어요. 카드 청구 금액과는 조금 다를 수 있어요.</div></div>` : ''}
    ${catRows ? `<div class="card"><h3 style="margin-bottom:8px">어디에 썼나</h3>${catRows}</div>` : ''}
    ${listHtml}`;
}

/* ---------- 설정 · 보내기 ---------- */
function settingsSheet() {
  const s = db.settings;
  openSheet(`<h2 class="cute">설정</h2>
    <div class="set-label">지도 여는 방식</div>
    <div class="chips"><button class="chip ${s.openMode !== 'app' ? 'on' : ''}" data-act="openMode" data-v="web">웹 링크 (기본)</button>
      <button class="chip ${s.openMode === 'app' ? 'on' : ''}" data-act="openMode" data-v="app">지도 앱 바로 열기</button></div>
    <div class="hint" style="margin-top:4px">지도 앱으로 안 넘어가면 "지도 앱 바로 열기"로 바꿔 보세요.</div>
    <div class="set-label">받기 · 백업</div>
    <button class="pick" data-act="pasteLink"><span class="tl-ic" data-i="${'share'}">${tic('share')}</span><span><b>받은 링크 붙여넣기</b><small>카톡으로 받은 여행 링크</small></span></button>
    <button class="pick" data-act="importFile"><span class="tl-ic" data-i="${'note'}">${tic('note')}</span><span><b>파일에서 불러오기</b><small>받은 여행 파일 · 백업 파일</small></span></button>
    ${db.trips.length ? `<button class="pick" data-act="backup"><span class="tl-ic" data-i="${'wallet'}">${tic('wallet')}</span><span><b>전체 백업 파일 만들기</b><small>기록 · 사진은 이 휴대폰에만 있어요. 가끔 백업해 두세요</small></span></button>` : ''}
    <div class="hint" id="ph-usage"></div>
    ${curTrip ? `<div class="set-label">이 여행</div>
      <div class="dbtns" style="margin-top:0"><button class="dbtn" data-act="setCover">${ic('camera')}${curTrip.cover ? '표지 사진 바꾸기' : '표지 사진 넣기'}</button>
        ${curTrip.cover ? `<button class="dbtn" data-act="removeCover">표지 사진 빼기</button>` : '<span></span>'}
        <button class="dbtn" data-act="editTrip">${ic('edit')}여행 정보 수정</button><button class="dbtn" data-act="deleteTrip" style="color:#C63A3A">여행 지우기</button></div>` : ''}`);
  backupPrep = null;
  photoAll().then(list => {
    const el = $('#ph-usage');
    if (el && list.length) el.textContent = `저장된 사진 ${list.length}장 · 약 ${mb(list.reduce((n, r) => n + ((r.blob && r.blob.size) || 0), 0))}`;
    // 백업 버튼을 누르면 바로 공유 창이 뜨도록 미리 준비 (아이폰은 누른 직후에만 공유 창을 허락함)
    backupPrep = list.length ? exportPhotos(list.map(r => r.id)) : Promise.resolve([]);
  }).catch(() => { backupPrep = Promise.resolve([]); });
}
let backupPrep = null, sharePrep = null;
function shareSheet() {
  const ids = tripPhotoIds(curTrip);
  sharePrep = ids.length ? exportPhotos(ids) : Promise.resolve([]);
  openSheet(`<h2 class="cute">남편에게 보내기 💌</h2>
    <p class="hint">일정을 다 짠 뒤 보내 주세요. 고친 뒤 다시 보내면 받은 쪽도 새 내용으로 바뀌어요.</p>
    <button class="btn primary block" data-act="shareLink">${isPhone() ? '링크로 보내기 (카톡 등)' : '링크 복사하기 (PC 카톡에 붙여넣기)'}</button>
    ${ids.length ? `<label class="check"><input type="checkbox" id="share-ph"> 사진 · 티켓도 같이 보내기 (${ids.length}장<span id="ph-size"></span>)</label>
      <p class="hint" style="margin-top:0">사진은 "파일로 보내기"에만 담겨요. 티켓에 이름 · 예약번호가 보일 수 있으니 남편에게만 보내 주세요.</p>` : ''}
    <button class="btn block" data-act="shareFile">${isPhone() ? '파일로 보내기' : '파일로 저장하기 (PC 카톡에 끌어다 보내기)'}</button>
    <p class="hint">받는 쪽: 링크를 복사 → ODI 앱 ⚙ → "받은 링크 붙여넣기"</p>`);
  sharePrep.then(list => { const el = $('#ph-size'); if (el && list.length) el.textContent = ', 약 ' + mb(list.reduce((n, x) => n + x.data.length * 0.75, 0)); }).catch(() => {});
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
    const tab = { flights: 'book', stays: 'book', more: 'plan' }[m[2]] || m[2] || 'plan';
    renderTrip(t, tab, m[3]);
  } else renderHome();
}
function isStandalone() { return navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches; }
// 기본 표지: 노을 바다 위 비행기 (표지 사진을 넣지 않은 모든 여행에 나옴)
const COVER = `<svg class="deco" viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="cv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CC3E6"/><stop offset=".55" stop-color="#F6D3B8"/><stop offset="1" stop-color="#F9B98F"/></linearGradient>
    <linearGradient id="cv-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FA9CF"/><stop offset="1" stop-color="#5E8AB5"/></linearGradient></defs>
  <rect width="360" height="150" fill="url(#cv-sky)"/>
  <circle cx="250" cy="104" r="26" fill="#FFE3B3" opacity=".95"/>
  <g fill="#fff" opacity=".85"><ellipse cx="70" cy="40" rx="34" ry="9"/><ellipse cx="95" cy="34" rx="22" ry="9"/><ellipse cx="300" cy="52" rx="30" ry="7"/><ellipse cx="180" cy="26" rx="20" ry="5"/></g>
  <rect y="104" width="360" height="46" fill="url(#cv-sea)"/>
  <g stroke="#FFE9C9" stroke-linecap="round" opacity=".8"><line x1="225" y1="112" x2="275" y2="112" stroke-width="2"/><line x1="233" y1="120" x2="267" y2="120" stroke-width="1.6"/><line x1="241" y1="128" x2="259" y2="128" stroke-width="1.3"/></g>
  <path d="M20 92 C 80 80, 120 70, 165 52" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" opacity=".9"/>
  <g transform="translate(172 47) rotate(-22)" fill="#fff"><path d="M-14 -2 L12 -2 Q18 0 12 2 L-14 2 Z"/><path d="M-2 -2 L-8 -12 L-4 -12 L5 -2 Z"/><path d="M-2 2 L-8 12 L-4 12 L5 2 Z"/><path d="M-14 -2 L-17 -7 L-14 -7 L-10 -2 Z"/></g>
  <path d="M0 150 V128 q40 -14 80 0 V150z" fill="#3F6A8F" opacity=".5"/></svg>`;
function renderHome() {
  curTrip = null;
  document.title = 'ODI · 우리 오디 갈까?';
  const upcoming = db.trips.filter(t => !isPast(t)).sort((a, b) => (a.start || '9').localeCompare(b.start || '9'));
  const past = db.trips.filter(isPast).sort((a, b) => (b.start || '').localeCompare(a.start || ''));
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const install = ios && !isStandalone() && !db.settings.hideInstall
    ? `<div class="card"><b>홈 화면에 앱으로 깔기</b><div class="memo">사파리 아래 공유 버튼(□↑) → "홈 화면에 추가". 깔고 나면 인터넷이 없어도 열려요.</div>
       <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-act="hideInstall">닫기</button></div></div>` : '';
  const next = upcoming[0];
  const go = `<span class="home-go">${ic('right')}</span>`;
  // 5차: 큰 여행 카드(표지 위로 흰 정보판이 겹침) → 바로가기 4칸 → 지난 여행 1개
  const hero = next ? `<div class="home-card" data-act="openTrip" data-id="${next.id}">
      <div class="home-cover">${next.cover ? `<span class="cover-img" data-thumb="${next.cover}"></span>` : COVER}</div>
      <div class="home-info"><div class="home-title cute"><span>${esc(next.title)}</span>${go}</div>
        <div class="home-date">${homeRange(next)}</div>
        <div class="home-row">${homeDday(next) ? `<span class="dday">${homeDday(next)}</span>` : ''}${next.dest ? `<span class="home-dest">📍 ${esc(next.dest)}</span>` : ''}</div></div></div>
    <div class="quick">
      <button data-act="homeGo" data-id="${next.id}" data-to="plan"><span class="qi" data-q="plan">${tic('calendar')}</span>일정</button>
      <button data-act="homeGo" data-id="${next.id}" data-to="book"><span class="qi" data-q="stay">${tic('bed')}</span>숙소</button>
      <button data-act="homeGo" data-id="${next.id}" data-to="food"><span class="qi" data-q="food">${tic('fork')}</span>맛집</button>
      <button data-act="homeGo" data-id="${next.id}" data-to="pack"><span class="qi" data-q="pack">${tic('suitcase')}</span>준비물</button></div>`
    : `<div class="home-card" data-act="newTrip"><div class="home-cover">${COVER}</div>
      <div class="home-info"><div class="home-title cute"><span>${past.length ? '다음 여행을 만들어 볼까요?' : '첫 여행을 만들어 볼까요?'}</span></div><div class="home-date">아래 ＋ 를 눌러 시작해요</div></div></div>
    ${past.length ? '' : '<button class="linkbtn" data-act="sample">예시 여행 구경하기</button>'}`;
  const card = t => `<div class="past" data-act="openTrip" data-id="${t.id}"><div class="thumb"${t.cover ? ` data-thumb="${t.cover}"` : ''}>${esc(t.emoji || '✈️')}</div>
    <div class="b"><b>${esc(t.title)}</b><span>${homeRange(t, true)}</span></div>${go}</div>`;
  const pastList = homePastAll ? past : past.slice(0, 1);
  $('#app').className = 'home';
  $('#app').innerHTML = `<header class="top"><div class="brand-wrap"><div class="brand"><span class="logo cute">ODI</span><span class="logo-emo">✈️💕</span></div><div class="tagline">우리 오디 갈까?</div></div><span class="spacer"></span>
      <button class="icbtn" data-act="calendar" aria-label="달력">${ic('calendar')}</button>
      <button class="icbtn" data-act="settings" aria-label="설정">${ic('sliders')}</button></header>
    <main>
      <div class="hello"><div class="hello-t cute">전윤정덕 쀼의 여행 👩‍❤️‍👨</div></div>
      ${install}${hero}
      ${upcoming.length > 1 ? `<div class="home-sec"><b>다가오는 여행</b></div>${upcoming.slice(1).map(card).join('')}` : ''}
      ${past.length ? `<div class="home-sec"><b>지난 여행</b>${past.length > 1 ? `<button data-act="homePastAll">${homePastAll ? '접기' : `전체보기 ${past.length}`} ${ic(homePastAll ? 'up' : 'right')}</button>` : ''}</div>${pastList.map(card).join('')}` : ''}
      <button class="linkbtn" data-act="pasteLink">💌 받은 여행 넣기</button>
    </main>
    <button class="fab" data-act="newTrip" aria-label="새 여행">${ic('plus')}</button>`;
  fillThumbs($('#app'));
}
let homePastAll = false;
// 2027.01.20 (수) – 01.23 (토) · 3박 4일   (short: 요일 없이)
function homeRange(t, short) {
  if (!t.start) return '날짜 미정';
  const d = s => s.replace(/-/g, '.'), w = s => short ? '' : ' (' + wk(s) + ')';
  if (!t.end) return d(t.start) + w(t.start);
  const n = nights(t.start, t.end);
  const e = t.end.slice(0, 4) === t.start.slice(0, 4) ? d(t.end.slice(5)) : d(t.end);
  return `${d(t.start)}${w(t.start)} – ${e}${w(t.end)} · ${n}박 ${n + 1}일`;
}
// D-32 / D-DAY / 여행 중 2일차
function homeDday(t) {
  const st = tripStatus(t);
  if (!st) return '';
  if (st[0] === '여행 중') return '여행 중 ' + (tripDays(t).indexOf(todayIso()) + 1) + '일차';
  return st[0];
}
/* ---------- 달력 (5차) ---------- */
let calYM = null;
function calendarSheet() {
  if (!calYM) { const n = db.trips.filter(t => t.start && !isPast(t)).sort((a, b) => a.start.localeCompare(b.start))[0]; calYM = (n ? n.start : todayIso()).slice(0, 7); }
  const [y, m] = calYM.split('-').map(Number);
  const first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate(), today = todayIso();
  let h = [...WEEK].map((w, i) => `<div class="wd ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</div>`).join('');
  for (let i = 0; i < first; i++) h += '<div></div>';
  for (let d = 1; d <= days; d++) {
    const s = `${calYM}-${String(d).padStart(2, '0')}`, wd = (first + d - 1) % 7;
    const t = db.trips.find(x => x.start && x.start <= s && s <= (x.end || x.start));
    const cls = ['d', wd === 0 ? 'sun' : wd === 6 ? 'sat' : '', t ? 'trip' : '', t && (s === t.start || wd === 0 || d === 1) ? 's' : '', t && (s === (t.end || t.start) || wd === 6 || d === days) ? 'e' : '', s === today ? 'today' : ''].join(' ');
    h += t ? `<button class="${cls}" data-act="calGo" data-id="${t.id}" data-day="${s}">${d}</button>` : `<div class="${cls}">${d}</div>`;
  }
  const ymS = calYM;
  const inMonth = db.trips.filter(t => t.start && t.start.slice(0, 7) <= ymS && ymS <= (t.end || t.start).slice(0, 7));
  openSheet(`<div class="cal-head"><button class="icbtn" data-act="calMove" data-n="-1" aria-label="이전 달">${ic('back')}</button>
      <b class="cute">${y}년 ${m}월</b><button class="icbtn" data-act="calMove" data-n="1" aria-label="다음 달">${ic('right')}</button></div>
    <div class="cal-grid">${h}</div>
    <div class="cal-list">${inMonth.length ? inMonth.map(t => `<div class="mini" data-act="calGo" data-id="${t.id}" data-day="${t.start}"><span class="cal-dot"></span><div class="b"><b>${esc(t.emoji || '✈️')} ${esc(t.title)}</b><span>${homeRange(t, true)}</span></div><span class="chev">${ic('right')}</span></div>`).join('')
      : '<p class="hint" style="text-align:center">이 달에는 여행이 없어요</p>'}</div>`);
}
let curTrip = null;
function renderTrip(t, tab, day) {
  curTrip = t;
  document.title = t.title + ' · ODI';
  let content;
  if (tab === 'places') content = renderPlaces(t);
  else if (tab === 'book') content = renderBook(t);
  else if (tab === 'money') content = renderMoney(t);
  else if (tab === 'pack') content = renderPack(t);
  else { tab = 'plan'; content = renderPlan(t, day); }
  const plusAct = { plan: 'addItem', places: 'newPlace', book: 'newBooking', money: 'newExpense', pack: 'newPack' }[tab];
  // 준비물 화면은 예약 탭 안에 있으므로 아래 탭은 '예약'을 켜 둠
  const tabA = (k, icon, label) => `<a href="#/trip/${t.id}/${k}" class="${tab === k || (tab === 'pack' && k === 'book') ? 'on' : ''}">${ic(icon)}<span>${label}</span></a>`;
  $('#app').className = '';
  $('#app').innerHTML = `<header class="top"><button class="icbtn" data-act="home" aria-label="처음으로">${ic('back')}</button>
      <button class="top-title" data-act="editTrip"><span class="cute">${esc(t.title)}</span> <small>▾</small><span class="sub">${tripRange(t)}</span></button>
      <button class="icbtn" data-act="shareSheet" aria-label="보내기">${ic('share')}</button>
      <button class="icbtn" data-act="settings" aria-label="설정">${ic('sliders')}</button></header>
    <main>${content}</main>
    <nav class="tabs">${tabA('plan', 'calendar', '일정')}${tabA('places', 'pin', '장소')}
      <button class="tab-plus" data-act="${plusAct}" aria-label="추가">${ic('plus')}</button>
      ${tabA('book', 'ticket', '예약')}${tabA('money', 'wallet', '경비')}</nav>`;
  fillThumbs($('#app'));
  if (tab === 'plan') { const on = document.querySelector('#days .dchip.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' }); if ($('#wx')) fillWeather(t, $('#wx').dataset.day); }
  if (tab === 'pack' && $('#pack-memo')) {
    // 메모는 쓰는 대로 저장 (화면은 다시 그리지 않아 커서가 그대로)
    let tm = null;
    $('#pack-memo').addEventListener('input', e => { t.packMemo = e.target.value; clearTimeout(tm); tm = setTimeout(save, 400); });
    $('#pack-memo').addEventListener('blur', () => { clearTimeout(tm); save(); });
  }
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
// 공유 창(navigator.share)은 휴대폰에서만. 윈도우 PC 공유 창은 카톡 등을 못 찾고 "다시 시도하세요"로 끝나서
// PC에서는 링크는 복사, 파일은 바로 저장
const isPhone = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
async function shareFile(name, text, title) {
  try {
    const file = new File([text], name, { type: 'application/json' });
    if (isPhone() && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  download(name, text);
}
async function shareLink(t) {
  if (location.protocol === 'file:') { toast('링크 보내기는 앱을 인터넷에 올린 뒤에 쓸 수 있어요'); return; }
  const url = location.origin + location.pathname + '#import=' + await encodeTrip(t);
  if (url.length > 60000) toast('일정이 많아 링크가 길어요. 안 열리면 파일로 보내 주세요.');
  if (isPhone() && navigator.share) {
    try { await navigator.share({ title: t.title, text: t.title + ' 여행 일정이에요 ✈ ♥', url }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); toast(isPhone() ? '링크를 복사했어요. 카톡에 붙여넣어 보내세요.' : '링크를 복사했어요. PC 카톡 대화창에 Ctrl+V로 붙여넣어 보내세요.'); }
  catch (e) { window.prompt('이 링크를 복사해서 보내세요', url); }
}
async function handleImportLink(code) {
  const link = location.href;
  history.replaceState(null, '', location.pathname + location.search);
  renderHome();
  try { askImport(await decodeTrip(code), link); } catch (e) { toast('링크를 읽지 못했어요. 파일로 다시 받아 주세요.'); }
}
function pasteLinkSheet() {
  openSheet(`<h2 class="cute">받은 링크 붙여넣기</h2>
    <p class="hint">카톡으로 받은 여행 링크를 길게 눌러 복사한 뒤 여기에 붙여넣어 주세요.</p>
    <textarea class="search" id="paste-in" rows="4" placeholder="https://…#import=…"></textarea>
    <div class="row"><button class="btn primary" id="paste-ok">받기</button><button class="btn ghost" data-act="closeSheet">취소</button></div>`);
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
  const photos = Array.isArray(obj.photos) ? obj.photos.filter(x => x && /^p[\w-]+$/.test(x.id) && typeof x.data === 'string') : [];
  openSheet(`<h2 class="cute">여행 받기 💌</h2>
    ${trips.map(x => `<div class="mini"><div class="thumb">${esc(x.emoji || '✈️')}</div><div class="b"><b>${esc(x.title || '여행')}</b><span>${tripRange(x)}</span></div></div>`).join('')}
    ${same ? `<p class="warn">이미 있는 여행 ${same}개는 받은 내용으로 바뀌어요.</p>` : ''}
    ${photos.length ? `<p class="hint">사진 · 티켓 ${photos.length}장도 함께 들어 있어요.</p>` : ''}
    ${link && /iPhone|iPad|iPod/.test(navigator.userAgent) && !isStandalone() ? `<div class="card"><b>홈 화면 앱에 넣으려면</b>
      <div class="memo">여기서 저장하면 이 브라우저에만 저장돼요. "링크 복사"를 누른 뒤 홈 화면의 ODI 앱 ⚙ → "받은 링크 붙여넣기"에 붙여넣어 주세요.</div>
      <div class="row" style="justify-content:flex-end"><button class="btn" id="imp-copy">링크 복사</button></div></div>` : ''}
    <div class="row"><button class="btn primary" id="imp-ok">이 앱에 저장</button><button class="btn ghost" data-act="closeSheet">취소</button></div>`);
  if ($('#imp-copy')) {
    $('#imp-copy').onclick = async () => {
      try { await navigator.clipboard.writeText(link); toast('복사했어요. 홈 화면 앱에서 붙여넣어 주세요.'); }
      catch (e) { window.prompt('이 링크를 복사하세요', link); }
    };
  }
  $('#imp-ok').onclick = async () => {
    $('#imp-ok').disabled = true;
    let failed = 0;
    for (const x of photos) {
      try { await photoPut({ id: x.id, tripId: x.tripId || '', type: x.type || 'image/jpeg', name: x.name || '', blob: b64Blob(x.data, x.type), created: Date.now() }); dropUrl(x.id); }
      catch (e) { failed++; }
    }
    if (failed) toast('사진 ' + failed + '장을 저장하지 못했어요. 휴대폰 저장 공간을 확인해 주세요.');
    trips.forEach(x => {
      normTrip(x);
      const i = db.trips.findIndex(y => y.id === x.id);
      if (i >= 0) db.trips[i] = x; else db.trips.push(x);
    });
    save(); closeSheet();
    toast('저장했어요 ♥');
    location.hash = trips.length === 1 ? '#/trip/' + trips[0].id + '/plan' : '#/';
    render();
  };
}

/* ---------- 예시 여행 ---------- */
function sampleTrip() {
  const y = new Date().getFullYear() + 1;
  const d = n => `${y}-01-${String(20 + n).padStart(2, '0')}`;
  const P = (name, nameLocal, cat, coords, extra) => Object.assign({ id: uid(), name, nameLocal, cat, coords }, extra || {});
  const bund = P('와이탄 야경', '外滩', 'sight', '31.2400, 121.4906', { must: true, memo: '해 진 뒤 가기' });
  const yu = P('예원', '豫园', 'sight', '31.2272, 121.4921');
  const dumpling = P('샤오롱바오 맛집 (예시)', '小笼包店', 'food', '31.2268, 121.4913', { mich: 'bib' });
  const fancy = P('파인다이닝 (예시)', '餐厅', 'food', '31.2333, 121.4810', { mich: 'm1', blue: 'b2', must: true });
  const xtd = P('신천지', '新天地', 'shop', '31.2195, 121.4755');
  const stay = { id: uid(), name: '예시 호텔', nameLocal: '示例酒店', addressLocal: '上海市黄浦区示例路1号', checkIn: d(0), checkOut: d(3), coords: '31.2350, 121.4800', cost: 600000, cur: 'KRW' };
  const t = normTrip({
    id: uid(), title: '상하이 여행 (예시)', dest: '상하이', emoji: '🥟', start: d(0), end: d(3), mapPref: 'amap',
    flights: [
      { id: uid(), airline: '예시항공', flightNo: 'XX101', depAirport: '인천', depTerminal: 'T1', depTime: d(0) + 'T09:00', arrAirport: '상하이 푸둥', arrTerminal: 'T2', arrTime: d(0) + 'T10:10', cost: 700000, cur: 'KRW' },
      { id: uid(), airline: '예시항공', flightNo: 'XX102', depAirport: '상하이 푸둥', depTerminal: 'T2', depTime: d(3) + 'T12:00', arrAirport: '인천', arrTerminal: 'T1', arrTime: d(3) + 'T15:05' },
    ],
    stays: [stay],
    places: [bund, yu, dumpling, fancy, xtd],
    expenses: [
      { id: uid(), date: d(1), cat: 'food', title: '샤오롱바오 점심', amount: 128, cur: 'CNY' },
      { id: uid(), date: d(1), cat: 'trans', title: '지하철', amount: 12, cur: 'CNY' },
    ],
    rates: { CNY: 190 },
  });
  t.days[d(0)] = [
    { id: uid(), kind: 'ride', mode: 'taxi', from: 'arr:' + t.flights[0].id, fromName: '', fromLocal: '浦东机场', to: 'stay:' + stay.id, time: '11:00', rideMin: 60, cost: 200, cur: 'CNY', route: 'T2 도착층 택시 승강장', memo: '' },
  ];
  t.days[d(1)] = [
    { id: uid(), kind: 'stay', refId: stay.id, time: '09:30', move: '', moveMin: '', memo: '호텔 출발' },
    { id: uid(), kind: 'place', refId: yu.id, time: '10:00', move: 'transit', moveMin: 20, memo: '' },
    { id: uid(), kind: 'place', refId: dumpling.id, time: '12:00', move: 'walk', moveMin: 5, memo: '줄 서면 30분' },
    { id: uid(), kind: 'note', title: '호텔에서 쉬기', time: '15:00', move: 'taxi', moveMin: 15, memo: '' },
    { id: uid(), kind: 'place', refId: bund.id, time: '18:30', move: 'walk', moveMin: 15, memo: '' },
  ];
  return t;
}

/* ---------- 누르기 처리 ---------- */
const findIn = (list, id) => list.find(x => x.id === id);
const actions = {
  closeSheet, home: () => { location.hash = '#/'; },
  closeBig: () => { $('#bigtext').hidden = true; },
  settings: () => settingsSheet(),
  shareSheet: () => shareSheet(),
  newTrip: () => tripForm(null),
  editTrip: () => tripForm(curTrip),
  openTrip: d => { location.hash = '#/trip/' + d.id + '/plan'; },
  deleteTrip: () => {
    if (!confirm(`"${curTrip.title}" 여행을 지울까요? 되돌릴 수 없어요.`)) return;
    const ids = tripPhotoIds(curTrip);
    db.trips = db.trips.filter(x => x !== curTrip); save(); closeSheet(); location.hash = '#/';
    ids.forEach(id => { photoDel(id).catch(() => {}); dropUrl(id); });
  },
  sample: () => { const t = sampleTrip(); db.trips.push(t); save(); location.hash = '#/trip/' + t.id + '/plan/' + t.start.slice(0, 8) + '21'; },
  hideInstall: () => { db.settings.hideInstall = true; save(); render(); },
  // 장소 탭에서 고른 칩(관광 · 카페 등)으로 종류를 미리 골라 둠 ('전체' · '♥ 꼭'이면 맛집)
  newPlace: () => placeForm(curTrip, null, null, placeFilter),
  placeDetail: d => { const p = findIn(curTrip.places, d.id); if (p) placeDetail(curTrip, p); },
  editPlace: d => placeForm(curTrip, findIn(curTrip.places, d.id)),
  heart: (d, el) => {
    const p = findIn(curTrip.places, d.id); if (!p) return;
    p.must = !p.must; save(); render();
    if (!$('#sheet-wrap').hidden) placeDetail(curTrip, p);
  },
  newBooking: () => openSheet(`<h2 class="cute">무엇을 넣을까요?</h2>
      <button class="pick" data-act="newFlightGo"><span class="tl-ic" data-i="${'plane'}">${tic('plane')}</span><span><b>항공권</b><small>편명 · 공항 · 시간</small></span></button>
      <button class="pick" data-act="newRide"><span class="tl-ic" data-i="${'train'}">${tic('train')}</span><span><b>교통편</b><small>공항 ↔ 호텔, 기차, 지하철, 택시</small></span></button>
      <button class="pick" data-act="newStayGo"><span class="tl-ic" data-i="${'bed'}">${tic('bed')}</span><span><b>숙소</b><small>호텔 · 체크인 · 주소</small></span></button>`),
  newFlightGo: () => flightForm(curTrip, null),
  newStayGo: () => stayForm(curTrip, null),
  newRide: () => rideForm(curTrip, curDay, null, true),
  flightDetail: d => { const f = findIn(curTrip.flights, d.id); if (f) flightDetail(curTrip, f); },
  editFlight: d => flightForm(curTrip, findIn(curTrip.flights, d.id)),
  stayDetail: d => { const s = findIn(curTrip.stays, d.id); if (s) stayDetail(curTrip, s); },
  editStay: d => stayForm(curTrip, findIn(curTrip.stays, d.id)),
  newExpense: () => expenseForm(curTrip, null),
  editExpense: d => expenseForm(curTrip, findIn(curTrip.expenses, d.id)),
  addItem: () => addItemSheet(curTrip, curDay),
  itemDetail: d => itemDetail(curTrip, curDay, d.id),
  rideDetail: d => itemDetail(curTrip, d.day, d.id),
  // 일정에 넣을 때 시간 창을 바로 띄우지 않음 (시간 · 이동은 나중에 "🕘 시간 · 메모"로, 안 적어도 됨)
  pickPlace: d => { addItem(sheetCtx.t, sheetCtx.day, 'place', d.id); closeSheet(); toast('일정에 넣었어요'); },
  stayToDay: () => openSheet(`<h2 class="cute">어느 숙소?</h2>` + sheetCtx.t.stays.map(s => `<button class="pick" data-act="pickStay" data-id="${s.id}"><span class="tl-ic" data-i="${'bed'}">${tic('bed')}</span><span><b>${esc(s.name || s.nameLocal)}</b><small>${fmtD(s.checkIn)} – ${fmtD(s.checkOut)}</small></span></button>`).join('')),
  pickStay: d => { addItem(sheetCtx.t, sheetCtx.day, 'stay', d.id); closeSheet(); toast('일정에 넣었어요'); },
  noteToDay: () => { const it = addItem(sheetCtx.t, sheetCtx.day, 'note', '', ''); itemForm(sheetCtx.t, sheetCtx.day, it); },
  rideToDay: () => rideForm(sheetCtx.t, sheetCtx.day, null, false),
  newPlaceToDay: () => { const { t, day } = sheetCtx; placeForm(t, null, np => { setTimeout(() => { addItem(t, day, 'place', np.id); toast('일정에도 넣었어요'); }, 50); }); },
  editItem: d => {
    const it = findIn(dayList(curTrip, curDay), d.id);
    if (!it) return;
    if (it.kind === 'ride') rideForm(curTrip, curDay, it, false); else itemForm(curTrip, curDay, it);
  },
  editRide: d => { const it = findIn(dayList(curTrip, d.day), d.id); if (it) rideForm(curTrip, d.day, it, true); },
  up: d => moveItem(d.id, -1, d.day), down: d => moveItem(d.id, 1, d.day),
  placeToDay: d => {
    const t = curTrip, days = tripDays(t);
    if (!days.length) { toast('먼저 여행 날짜를 넣어 주세요'); return; }
    // 이미 들어 있는 날은 표시하고, 다시 누르면 그날에서 뺌 (2일차 → 3일차로 옮길 때: 2일차 눌러 빼고 3일차 누르기)
    openSheet(`<h2 class="cute">며칠째에 넣을까요?</h2><p class="hint">들어 있는 날을 다시 누르면 그날에서 빠져요.</p>${days.map((x, i) => {
      const has = dayList(t, x).some(it => it.kind === 'place' && it.refId === d.id);
      return `<button class="pick ${has ? 'in-day' : ''}" data-act="placeToDayGo" data-id="${d.id}" data-day="${x}"><span class="tl-ic" data-i="${'calendar'}">${tic('calendar')}</span><span style="flex:1"><b>${i + 1}일차</b><small>${fmtD(x)} · 일정 ${dayList(t, x).length}개</small></span>${has ? '<span class="in-day-tag">✓ 들어 있음 · 빼기</span>' : ''}</button>`;
    }).join('')}`);
  },
  placeToDayGo: d => {
    const t = curTrip, list = dayList(t, d.day), mine = list.filter(it => it.kind === 'place' && it.refId === d.id);
    if (mine.length) {
      if (mine.some(it => it.time || it.memo || (it.att && it.att.length)) && !confirm('이날 적어 둔 시간 · 메모도 같이 지워져요. 뺄까요?')) return;
      t.days[d.day] = list.filter(it => !mine.includes(it));
      save(); render(); cleanupPhotos();
      toast(fmtD(d.day) + ' 일정에서 뺐어요');
      actions.placeToDay(d); // 고르기 창은 그대로 열어 둠 → 바로 다른 날 고르기
      return;
    }
    closeSheet(); addItem(t, d.day, 'place', d.id); toast(fmtD(d.day) + ' 일정에 넣었어요');
  },
  filter: d => { placeFilter = d.f; render(); },
  placeSort: d => { placeSort = placeSort === d.id ? '' : d.id; render(); },
  nearFood: d => {
    const p = d.kind === 'stay' ? findIn(curTrip.stays, d.id) : findIn(curTrip.places, d.id);
    if (p) nearFoodSheet(curTrip, p);
  },
  // 5차 첫 화면 · 달력
  homeGo: d => {
    if (d.to === 'food') { placeFilter = 'food'; placeSort = ''; location.hash = '#/trip/' + d.id + '/places'; return; }
    location.hash = '#/trip/' + d.id + '/' + d.to;
  },
  homePastAll: () => { homePastAll = !homePastAll; render(); },
  calendar: () => { calYM = null; calendarSheet(); },
  calMove: d => { const [y, m] = calYM.split('-').map(Number); calYM = iso(new Date(y, m - 1 + Number(d.n), 1)).slice(0, 7); calendarSheet(); },
  calGo: d => { closeSheet(); location.hash = '#/trip/' + d.id + '/plan/' + d.day; },
  newPack: () => packForm(curTrip, null),
  packEdit: d => { const x = findIn(curTrip.packing, d.id); if (x) packForm(curTrip, x); },
  packToggle: d => { const x = findIn(curTrip.packing, d.id); if (!x) return; x.done = !x.done; save(); render(); },
  packPreset: () => {
    const t = curTrip; let n = 0;
    Object.entries(PACK_PRESET).forEach(([g, names]) => names.forEach(name => { if (!t.packing.some(x => x.name === name)) { t.packing.push({ id: uid(), g, name, done: false }); n++; } }));
    save(); render(); toast(n ? `${n}개를 넣었어요. 필요 없는 건 ✎로 지워요` : '이미 다 들어 있어요');
  },
  packReset: () => { if (!confirm('체크를 모두 풀까요? (항목은 그대로예요)')) return; curTrip.packing.forEach(x => { x.done = false; }); save(); render(); },
  meituan: d => {
    // 이름 복사를 기다리지 않고 바로 앱을 엶 (아이폰은 누른 순간에만 앱 열기를 허락함). imeituan:// 은 메이퇀 앱 주소(추정)
    if (navigator.clipboard && d.name) navigator.clipboard.writeText(d.name).then(() => toast('이름을 복사했어요. 메이퇀 검색창에 붙여넣으세요')).catch(() => {});
    if (/iPhone|iPad|iPod|Android/.test(navigator.userAgent)) location.href = 'imeituan://';
    else toast('이름을 복사했어요. 휴대폰 메이퇀에서 붙여넣으세요');
  },
  dianping: d => {
    // 아이폰은 누른 바로 그 순간에만 새 창을 허락해서, 복사를 기다리지 않고 바로 엶
    if (navigator.clipboard) navigator.clipboard.writeText(d.name).then(() => toast('이름을 복사했어요. 디엔핑 검색창에 붙여넣으세요')).catch(() => {});
    window.open(DIANPING(), '_blank', 'noopener');
  },
  big: d => {
    const t = curTrip;
    const p = d.kind === 'stay' ? findIn(t.stays, d.id) : findIn(t.places, d.id);
    if (p) showBig(p);
  },
  openMode: d => { db.settings.openMode = d.v; save(); render(); settingsSheet(); },
  shareLink: () => shareLink(curTrip),
  shareFile: async () => {
    const obj = { app: 'yjd-travel', type: 'trip', v: 1, trip: curTrip };
    if ($('#share-ph') && $('#share-ph').checked && sharePrep) obj.photos = await sharePrep.catch(() => []);
    shareFile(safeName(curTrip.title) + '.json', JSON.stringify(obj), curTrip.title);
  },
  backup: async () => {
    const photos = await (backupPrep || Promise.resolve([])).catch(() => []);
    shareFile('ODI_백업_' + todayIso() + '.json', JSON.stringify({ app: 'yjd-travel', type: 'backup', v: 1, trips: db.trips, photos }), 'ODI 백업');
  },
  // 사진 첨부
  addAtt: () => {
    const ctx = attCtx, t = curTrip;
    if (!ctx || !t) return;
    pickPhotos(async files => {
      const ids = await savePhotos(files, t.id);
      if (!ids.length) return;
      ctx.owner.att = (ctx.owner.att || []).concat(ids);
      save();
      if (attCtx === ctx) refreshAtts();
      render();
      toast(ids.length + '장 넣었어요');
    });
  },
  viewAtt: d => { if (attCtx) openViewer(attCtx.owner, Number(d.i)); },
  quickAtt: d => {
    const t = curTrip;
    const o = d.k === 'flight' ? findIn(t.flights, d.id) : d.k === 'stay' ? findIn(t.stays, d.id) : d.k === 'place' ? findIn(t.places, d.id) : findIn(dayList(t, d.day), d.id);
    if (o) openViewer(o, 0);
  },
  closeViewer: () => closeViewer(),
  prevAtt: () => { if (!view) return; const n = (view.owner.att || []).length; view.i = (view.i - 1 + n) % n; drawViewer(); },
  nextAtt: () => { if (!view) return; const n = (view.owner.att || []).length; view.i = (view.i + 1) % n; drawViewer(); },
  delAtt: () => {
    if (!view) return;
    if (!confirm('이 사진을 앱에서 지울까요? 사진보관함의 원본은 그대로예요.')) return;
    const o = view.owner, id = o.att[view.i];
    o.att = o.att.filter(x => x !== id);
    if (!o.att.length) delete o.att;
    save();
    photoDel(id).catch(() => {}); dropUrl(id);
    if (attCtx && attCtx.owner === o) refreshAtts();
    render();
    if (!o.att) closeViewer(); else drawViewer();
  },
  setCover: () => {
    const t = curTrip;
    pickPhotos(async files => {
      const ids = await savePhotos(files.slice(0, 1), t.id);
      if (!ids.length) return;
      const old = t.cover;
      t.cover = ids[0]; save();
      if (old) { photoDel(old).catch(() => {}); dropUrl(old); }
      closeSheet(); render(); toast('표지 사진을 넣었어요');
    }, false);
  },
  removeCover: () => {
    const t = curTrip, old = t.cover;
    delete t.cover; save();
    if (old) { photoDel(old).catch(() => {}); dropUrl(old); }
    closeSheet(); render(); toast('표지 사진을 뺐어요');
  },
  importFile: () => $('#file-in').click(),
  pasteLink: () => pasteLinkSheet(),
};
function moveItem(id, dir, day) {
  const l = dayList(curTrip, day || curDay);
  const i = l.findIndex(x => x.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= l.length) { toast(dir < 0 ? '맨 위예요' : '맨 아래예요'); return; }
  [l[i], l[j]] = [l[j], l[i]];
  save(); render(); toast(dir < 0 ? '위로 옮겼어요' : '아래로 옮겼어요');
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  if (el.tagName === 'A') return;
  const fn = actions[el.dataset.act];
  if (fn) { e.preventDefault(); e.stopPropagation(); fn(el.dataset, el); }
});
// 입력 칸 ✕: 누르면 그 칸만 비우고 계속 쓸 수 있게 커서를 둠
document.addEventListener('click', e => {
  const b = e.target.closest('.clr');
  if (!b) return;
  e.preventDefault();
  const w = b.parentElement, inp = w.querySelector('input, textarea');
  inp.value = '';
  w.classList.add('empty');
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  inp.dispatchEvent(new Event('change', { bubbles: true }));
  inp.focus();
});
document.addEventListener('input', e => {
  const w = e.target.parentElement;
  if (w && w.classList.contains('clr-wrap')) w.classList.toggle('empty', e.target.value === '');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (view) { closeViewer(); return; } closeSheet(); $('#bigtext').hidden = true; }
  if (view && e.key === 'ArrowLeft') actions.prevAtt();
  if (view && e.key === 'ArrowRight') actions.nextAtt();
});
// 크게 보기에서 옆으로 밀어 넘기기
let swipeX = null;
$('#pview').addEventListener('touchstart', e => { swipeX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
$('#pview').addEventListener('touchend', e => {
  if (swipeX == null || !view) return;
  const dx = e.changedTouches[0].clientX - swipeX; swipeX = null;
  if (Math.abs(dx) > 50) actions[dx < 0 ? 'nextAtt' : 'prevAtt']();
});
$('#photo-in').addEventListener('change', async e => {
  const files = [...e.target.files];
  e.target.value = '';
  const fn = photoPick; photoPick = null;
  if (files.length && fn) { toast('사진 넣는 중…'); await fn(files); }
});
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
setTimeout(() => cleanupPhotos(), 4000);
