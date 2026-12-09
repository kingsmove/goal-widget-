'use strict';
/* ============ utils ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => dstr(new Date());
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const diffDays = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
const WD = '일월화수목금토';
const fmtD = s => { if (!s) return '날짜 미정'; const d = parseD(s); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WD[d.getDay()]})`; };
const fmtDs = s => { if (!s) return ''; const d = parseD(s); return `${d.getMonth() + 1}.${d.getDate()}`; };
const ico = (n, cls = 'i') => `<svg class="${cls}"><use href="#i-${n}"/></svg>`;
const num = v => { const n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : 0; };

const CURDB = {
  USD: ['$', '미국 달러'], CAD: ['C$', '캐나다 달러'], EUR: ['€', '유로'], JPY: ['¥', '일본 엔'], CNY: ['CN¥', '중국 위안'],
  TRY: ['₺', '튀르키예 리라'], GBP: ['£', '영국 파운드'], CHF: ['CHF ', '스위스 프랑'], HKD: ['HK$', '홍콩 달러'], TWD: ['NT$', '대만 달러'],
  SGD: ['S$', '싱가포르 달러'], THB: ['฿', '태국 바트'], VND: ['₫', '베트남 동'], PHP: ['₱', '필리핀 페소'], AUD: ['A$', '호주 달러'],
  NZD: ['NZ$', '뉴질랜드 달러'], MXN: ['MX$', '멕시코 페소'], CZK: ['Kč ', '체코 코루나'], HUF: ['Ft ', '헝가리 포린트'], AED: ['AED ', 'UAE 디르함'],
  KRW: ['₩', '원'],
};
const curInfo = c => CURDB[c] || (S.settings.customCur || {})[c] || [c + ' ', c];
const curSym = c => curInfo(c)[0];
const curName = c => curInfo(c)[1];
const NODEC = ['KRW', 'JPY', 'VND', 'HUF', 'TWD'];
const activeCurs = (extra) => { const l = [...(S.settings.curs || []), 'KRW']; if (extra && !l.includes(extra)) l.splice(l.length - 1, 0, extra); return l; };
const curPick = extra => Object.fromEntries(activeCurs(extra).map(c => [c, { n: `${curSym(c).trim()} ${curName(c)}` }]));
const tipCur = () => (S.settings.cur && S.settings.cur !== 'KRW') ? S.settings.cur : (S.settings.curs || [])[0] || 'USD';
const fmtKRW = n => Math.round(n).toLocaleString('ko-KR') + '원';
const fmtShortKRW = n => n >= 1e4 ? (Math.round(n / 1e3) / 10).toLocaleString('ko-KR') + '만원' : fmtKRW(n);
const fmtCur = (a, c) => c === 'KRW' ? fmtKRW(a) : curSym(c) + Number(a).toLocaleString('en-US', { minimumFractionDigits: a % 1 && !NODEC.includes(c) ? 2 : 0, maximumFractionDigits: NODEC.includes(c) ? 0 : 2 });
const toKRW = (a, c) => c === 'KRW' ? a : a * (num(S.settings.rates[c]) || 0);

/* ============ constants ============ */
const CATS = {
  flight: { n: '항공', c: '#0BA5EC', i: 'plane' },
  food: { n: '맛집', c: '#FF6B4A', i: 'food' },
  cafe: { n: '카페', c: '#C0874F', i: 'cup' },
  stay: { n: '숙소', c: '#7B61FF', i: 'bed' },
  see: { n: '관광', c: '#00B386', i: 'star' },
  shop: { n: '쇼핑', c: '#FF4FA3', i: 'bag' },
  move: { n: '교통', c: '#3182F6', i: 'bus' },
  airport: { n: '공항', c: '#5B6BFF', i: 'plane' },
  work: { n: '일', c: '#F5A623', i: 'work' },
  etc: { n: '기타', c: '#8B95A1', i: 'dots' },
};
const PCATS = Object.fromEntries(Object.entries(CATS).filter(([k]) => k !== 'flight'));
const PLCATS = Object.fromEntries(Object.entries(CATS).filter(([k]) => k !== 'airport'));
const MODES = { flight: { n: '비행기', i: 'plane' }, bus: { n: '버스', i: 'bus' }, train: { n: '기차', i: 'bus' }, car: { n: '렌터카', i: 'car' }, taxi: { n: '우버·택시', i: 'car' }, metro: { n: '지하철', i: 'bus' }, ferry: { n: '배', i: 'bus' }, walk: { n: '도보', i: 'nav' } };
const isTrip = p => p && (p.cat === 'move' || p.cat === 'flight') && p.mv && (p.mv.from || p.mv.to);
const ECATS = { flight: '항공권', food: '식비', cafe: '카페·간식', move: '교통', stay: '숙소', see: '관광', shop: '쇼핑', etc: '기타' };
const PSTATUS = () => ({ none: { n: '상태 없음', c: '#8B95A1' }, ...STATUS });
const stOf = p => STATUS[p.status] || null;
const STATUS = {
  want: { n: '가고 싶음', c: '#3182F6' },
  booked: { n: '예약함', c: '#7B61FF' },
  visited: { n: '다녀옴', c: '#00B386' },
};
const BTYPES = {
  flight: { n: '항공', c: '#3182F6', i: 'plane' },
  bus: { n: '버스', c: '#00B386', i: 'bus' },
  stay: { n: '숙소', c: '#7B61FF', i: 'bed' },
  car: { n: '렌터카', c: '#F5A623', i: 'car' },
  ticket: { n: '티켓', c: '#FF4FA3', i: 'ticket' },
  etc: { n: '기타', c: '#8B95A1', i: 'dots' },
};
const MODS = {
  plan: { n: '일정', i: 'cal', c: '#3182F6' },
  map: { n: '지도', i: 'globe', c: '#0BA5EC' },
  place: { n: '장소', i: 'pin', c: '#FF6B4A' },
  money: { n: '경비', i: 'wallet', c: '#00B386' },
  photo: { n: '사진', i: 'image', c: '#FF4FA3' },
  book: { n: '예약', i: 'ticket', c: '#7B61FF' },
  diary: { n: '일기', i: 'edit', c: '#F5A623' },
  check: { n: '준비', i: 'check', c: '#00B386' },
};

/* ============ time zones ============ */
const TZS = {
  'Asia/Seoul': { n: '한국', s: 'KST' },
  'Pacific/Honolulu': { n: '호놀룰루', s: 'HST' },
  'America/Los_Angeles': { n: 'LA·SF·베가스', s: 'PT' },
  'America/Vancouver': { n: '밴쿠버', s: 'UTC-7' }, // BC: permanent -07 since 2026 (an hour ahead of LA in winter)
  'America/Edmonton': { n: '옐로나이프', s: 'MT' },
  'America/Chicago': { n: '시카고', s: 'CT' },
  'America/New_York': { n: '뉴욕', s: 'ET' },
  'America/Toronto': { n: '토론토', s: 'ET' },
  'Europe/London': { n: '런던', s: 'GMT' },
  'Europe/Paris': { n: '파리', s: 'CET' },
  'Europe/Madrid': { n: '마드리드', s: 'CET' },
  'Europe/Rome': { n: '로마', s: 'CET' },
  'Europe/Istanbul': { n: '이스탄불', s: 'TRT' },
  'Asia/Shanghai': { n: '베이징·상하이', s: 'CST' },
  'Asia/Tokyo': { n: '도쿄', s: 'JST' },
};
const tzOf = p => (p && p.tz && TZS[p.tz]) ? p.tz : (S.settings.tz || 'America/Los_Angeles');
function tzParts(ms, tz) {
  const o = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(ms)).forEach(x => o[x.type] = x.value);
  return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute };
}
function tzOffset(ms, tz) { const q = tzParts(ms, tz); return Date.UTC(q.y, q.m - 1, q.d, q.h, q.mi) - Math.floor(ms / 6e4) * 6e4; }
function localToUTC(date, time, tz) {
  const [y, m, d] = date.split('-').map(Number), [h, mi] = time.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  let u = guess - tzOffset(guess, tz); u = guess - tzOffset(u, tz); return u;
}
function inSeoul(p) {
  if (!p.date || !p.time || tzOf(p) === 'Asia/Seoul') return '';
  try {
    const q = tzParts(localToUTC(p.date, p.time, tzOf(p)), 'Asia/Seoul');
    const sameDay = `${q.y}-${pad(q.m)}-${pad(q.d)}` === p.date;
    return `한국 ${sameDay ? '' : `${q.m}/${q.d} `}${pad(q.h)}:${pad(q.mi)}`;
  } catch (e) { return ''; }
}
function nowIn(tz) { const q = tzParts(Date.now(), tz); return `${pad(q.h)}:${pad(q.mi)}`; }
function tzFromText(v) {
  const t = String(v || '').trim(); if (!t) return '';
  if (TZS[t]) return t;
  const rules = [[/한국|서울|KST|인천/i, 'Asia/Seoul'], [/로마|이탈리아|밀라노/i, 'Europe/Rome'], [/마드리드|스페인|바르셀로나/i, 'Europe/Madrid'], [/파리|프랑스/i, 'Europe/Paris'], [/런던|영국|GMT/i, 'Europe/London'],
    [/이스탄불|튀르키예|터키|TRT/i, 'Europe/Istanbul'], [/베이징|상하이|중국|북경/i, 'Asia/Shanghai'], [/도쿄|일본|오사카|JST/i, 'Asia/Tokyo'], [/호놀|하와이|HST/i, 'Pacific/Honolulu'], [/밴쿠버/i, 'America/Vancouver'], [/옐로|에드먼턴|캘거리|MT|덴버/i, 'America/Edmonton'],
    [/시카고|CT/i, 'America/Chicago'], [/토론토/i, 'America/Toronto'], [/뉴욕|ET/i, 'America/New_York'], [/LA|로스|베가스|라스|PT|태평양|샌프|SF|SFO/i, 'America/Los_Angeles']];
  for (const [re, z] of rules) if (re.test(t)) return z;
  return '';
}

/* ============ regions (timetable colors by where I am) ============ */
const RCOLORS = ['#F2668B', '#E8930C', '#0B8FD0', '#7B61FF', '#2E3A87', '#00876F', '#D93838', '#C0874F', '#00A3A3', '#8E44AD', '#4E5968', '#E84393'];
function defaultRegions() {
  const L = 'America/Los_Angeles';
  return [
    { id: 'rg-kr', name: '한국', tz: 'Asia/Seoul', color: '#F2668B', from: '', to: '' },
    { id: 'rg-sf', name: '샌프란시스코', tz: L, color: '#E8930C', from: '2026-12-26', to: '' },
    { id: 'rg-la', name: 'LA', tz: L, color: '#0B8FD0', from: '', to: '' },
    { id: 'rg-lv', name: '라스베이거스', tz: L, color: '#7B61FF', from: '2027-01-06', to: '2027-01-10' },
    { id: 'rg-ny', name: '뉴욕', tz: 'America/New_York', color: '#2E3A87', from: '', to: '' },
    { id: 'rg-ro', name: '로마', tz: 'Europe/Rome', color: '#00876F', from: '', to: '' },
    { id: 'rg-sh', name: '상하이', tz: 'Asia/Shanghai', color: '#D93838', from: '', to: '' },
  ];
}
// which region(s) I'm in on a date — set by me per day; two on a travel day (e.g. 뉴욕 / 로마)
const rgById = id => (S.regions || []).find(r => r.id === id);
const dayRegs = date => ((S.dayRegions || {})[date] || []).map(rgById).filter(Boolean);
function regionsAt(date, tz) {
  const l = date ? dayRegs(date) : [];
  if (l.length) return l;
  const same = (S.regions || []).filter(r => r.tz === tz);
  return same.length === 1 ? same : [];
}
const GRAY = '#8B95A1';
const rgFill = l => l.length > 1 ? `linear-gradient(90deg, ${l[0].color} 0%, ${l[0].color} 30%, ${l[1].color} 70%, ${l[1].color} 100%)` : (l[0] ? l[0].color : GRAY);
const rgName = l => l.length ? l.map(r => r.name).join(' / ') : '지역 미지정';
const rgColorFor = (l, tz) => (l.find(r => r.tz === tz) || l[0] || { color: GRAY }).color;
const rgPill = l => l.length ? `<span class="rpill" style="background:${rgFill(l)}">${esc(rgName(l))}</span>` : '<span class="rpill none">미지정</span>';
// why does a date show up as two columns? explain, and offer to move stray plans to the region's time zone
function tzNote(date, tz) {
  const zones = [...new Set(expandPlans().filter(p => p.date === date || (isTrip(p) && p.mv.arrDate === date)).flatMap(p => p.date === date ? [tzOf(p)] : []).concat(expandPlans().filter(p => isTrip(p) && p.mv.arrDate === date).map(p => p.mv.arrTz || tzOf(p))))];
  const offOf = z => { try { return Math.round(tzOffset(localToUTC(date, '12:00', z), z) / 6e4); } catch (e) { return z; } };
  const nCols = new Set(zones.map(offOf)).size;
  if (nCols < 2) return '';
  const regs = dayRegs(date), rtz = [...new Set(regs.map(r => r.tz))];
  const rows = zones.map(z => {
    const ps = S.plans.filter(p => p.date === date && tzOf(p) === z);
    const arr = S.plans.filter(p => isTrip(p) && p.mv.arrDate === date && (p.mv.arrTz || tzOf(p)) === z);
    const what = [...ps.map(p => p.title), ...arr.map(p => `${p.title} 도착`)].slice(0, 3).map(esc).join(', ');
    const fix = rtz.length && !rtz.includes(z) && ps.some(p => !isTrip(p)) ? rtz.map(t => `<button class="btn" style="height:38px;font-size:13px;margin-top:6px" data-a="tz-fix" data-d="${date}" data-from="${z}" data-to="${t}">이 칸 일정 ${TZS[t].n} 시간으로</button>`).join('') : '';
    return `<div style="margin-top:8px"><b>${TZS[z].n} ${TZS[z].s}</b> <span class="sub">— ${what || '일정 없음'}</span>${fix}</div>`;
  }).join('');
  return `<div class="ttnote" style="margin:0 0 14px;line-height:1.55">같은 날짜가 시간대마다 따로 칸이 생겨서 이 날은 <b>${nCols}칸</b>이에요. 비행기로 날짜를 넘거나, 일정이 다른 시간대로 저장되면 이렇게 돼요.${rows}</div>`;
}
function tripDates() {
  const set = new Set(S.plans.flatMap(p => [p.date, p.mv && p.mv.arrDate]).filter(Boolean));
  const { start, end } = tripRange();
  if (start && end && diffDays(start, end) <= 120) for (let i = 0; i <= diffDays(start, end); i++) set.add(addDays(start, i));
  return [...set].sort();
}
function regionRows() {
  return `<div class="list" style="background:var(--card2)">${(S.regions || []).map((r, i) => `<div class="li" data-a="rg-edit" data-i="${i}" style="padding:11px 14px">
    <span style="width:22px;height:22px;border-radius:7px;background:${r.color};flex:none"></span>
    <div class="m"><div class="t" style="font-size:15px">${esc(r.name)}</div><div class="d">${TZS[r.tz] ? TZS[r.tz].n + ' ' + TZS[r.tz].s : '시간대 무관'} · ${Object.values(S.dayRegions || {}).filter(l => l.includes(r.id)).length}일</div></div>
    <span class="chev">${ico('chev', 'i s')}</span></div>`).join('') || '<div class="empty" style="padding:18px">지역이 없어요</div>'}</div>`;
}
function dayRows() {
  const ds = tripDates();
  if (!ds.length) return '<div class="empty" style="padding:18px">날짜가 있는 일정이 없어요</div>';
  return `<div class="list" style="background:var(--card2)">${ds.map(d => { const dt = parseD(d); return `<div class="li" data-a="dr-edit" data-d="${d}" style="padding:10px 14px">
    <div class="m"><div class="t" style="font-size:14.5px">${dt.getMonth() + 1}월 ${dt.getDate()}일 (${WD[dt.getDay()]})${dayNum(d) > 0 ? ` <span class="sub" style="font-weight:400">D${dayNum(d)}</span>` : ''}</div></div>${rgPill(dayRegs(d))}</div>`; }).join('')}</div>`;
}
function refreshRegionSheet() { const a = $('#drList'), b = $('#rgList'); if (a) a.innerHTML = dayRows(); if (b) b.innerHTML = regionRows(); }
function regionsSheet() {
  sheet({
    title: '지역 · 일정표 색',
    body: `<div class="sub" style="line-height:1.55;margin-bottom:12px">날짜마다 내가 있는 지역을 직접 정해요. 이동하는 날은 두 지역을 고르면 '뉴욕 / 로마'처럼 두 색이 이어져요.</div>
      <div class="row" style="margin-bottom:8px"><b style="flex:1">날짜별 지역</b><button class="chip" data-a="dr-range" style="padding:7px 12px">기간으로 한 번에</button></div>
      <div id="drList">${dayRows()}</div>
      <div class="row" style="margin:22px 0 8px"><b style="flex:1">지역 목록 · 색</b><button class="chip" data-a="rg-add" style="padding:7px 12px">${ico('plus', 'i s')}추가</button></div>
      <div id="rgList">${regionRows()}</div>`,
  });
}
function dayRegionSheet(date, tz) {
  let sel = [...((S.dayRegions || {})[date] || [])].filter(rgById);
  const dt = parseD(date), prev = dayRegs(addDays(date, -1));
  const draw = () => {
    $('#drPick').innerHTML = (S.regions || []).map(r => { const k = sel.indexOf(r.id); return `<button data-a="dr-tog" data-id="${r.id}" class="${k >= 0 ? 'on' : ''}"><span class="dot" style="background:${r.color}"></span>${esc(r.name)}${k >= 0 && sel.length > 1 ? ` <b style="font-size:11px">${k === 0 ? '출발' : '도착'}</b>` : ''}</button>`; }).join('');
    const l = sel.map(rgById); $('#drPrev').innerHTML = `<div class="thead" style="position:static;border-radius:14px;background:${rgFill(l)}"><b>${dt.getMonth() + 1}월 ${dt.getDate()}일 (${WD[dt.getDay()]})</b><span>${esc(rgName(l))}</span></div>`;
  };
  ui.drTog = id => { const k = sel.indexOf(id); if (k >= 0) sel.splice(k, 1); else if (sel.length < 2) sel.push(id); else sel[1] = id; draw(); };
  ui.drPrev = () => { if (prev.length) { sel = [prev[prev.length - 1].id]; draw(); } };
  sheet({
    title: `${dt.getMonth() + 1}월 ${dt.getDate()}일 어디에 있나요?`,
    body: `${tzNote(date, tz)}<div id="drPrev"></div><div class="f"><label>지역 고르기 (최대 2개 — 이동하는 날은 출발 → 도착 순서로)</label><div class="pick" id="drPick"></div></div>
      ${prev.length ? `<button class="btn" style="width:100%;margin-top:14px" data-a="dr-prev">전날처럼 ${esc(prev[prev.length - 1].name)}</button>` : ''}`,
    foot: `<button class="btn big" data-a="dr-clear" data-d="${date}" style="flex:0 0 100px">비우기</button><button class="btn big pri" data-a="sheet-ok">저장</button>`,
    mount: draw,
    ok: () => { pushUndo(); S.dayRegions = S.dayRegions || {}; if (sel.length) S.dayRegions[date] = sel; else delete S.dayRegions[date]; save(); render(); setTimeout(refreshRegionSheet); },
  });
}
function rangeSheet() {
  const ds = tripDates();
  sheet({
    title: '기간으로 한 번에',
    body: `<div class="f"><label>지역</label>${pick('rrRg', Object.fromEntries((S.regions || []).map(r => [r.id, { n: r.name, c: r.color }])), (S.regions[0] || {}).id)}</div>
      <div class="f two"><div><label>첫날</label><input class="in" type="date" id="rrFrom" value="${ds[0] || ''}"></div><div><label>마지막 날</label><input class="in" type="date" id="rrTo" value="${ds[0] || ''}"></div></div>
      <div class="coord" style="line-height:1.5">그 기간 날짜가 모두 이 지역으로 바뀌어요. 이동하는 날은 날짜를 눌러 두 지역을 골라주세요</div>`,
    foot: `<button class="btn big pri" data-a="sheet-ok">적용</button>`,
    ok: () => {
      const f = $('#rrFrom').value, t = $('#rrTo').value, id = pickVal('rrRg');
      if (!f || !t || t < f || !id) { toast('날짜를 확인해주세요'); return false; }
      pushUndo(); S.dayRegions = S.dayRegions || {};
      for (let i = 0; i <= Math.min(diffDays(f, t), 120); i++) S.dayRegions[addDays(f, i)] = [id];
      save(); render(); setTimeout(refreshRegionSheet); toast(`${diffDays(f, t) + 1}일을 ${rgById(id).name}(으)로`);
    },
  });
}
function regionForm(i) {
  const isNew = i == null;
  const r = isNew ? { id: uid(), name: '', tz: S.settings.tz, color: RCOLORS[(S.regions || []).length % RCOLORS.length] } : { ...S.regions[i] };
  const TZP = Object.fromEntries(Object.entries(TZS).map(([k, v]) => [k, { n: `${v.n} ${v.s}` }]));
  sheet({
    title: isNew ? '지역 추가' : '지역 수정',
    body: `<div class="f"><label>이름</label><input class="in" id="rName" value="${esc(r.name)}" placeholder="예: 샌프란시스코"></div>
      <div class="f"><label>색</label><div class="pick" id="rColor">${RCOLORS.map(c => `<button data-a="pick" data-k="${c}" class="${c === r.color ? 'on' : ''}" style="width:40px;height:40px;padding:0;justify-content:center"><span style="width:24px;height:24px;border-radius:8px;background:${c}"></span></button>`).join('')}</div>
        <div class="row" style="margin-top:8px"><span class="sub">직접 입력</span><input class="in" id="rHex" value="${RCOLORS.includes(r.color) ? '' : esc(r.color)}" placeholder="#FF8800" style="height:42px;flex:1"></div></div>
      <div class="f"><label>시간대</label>${pick('rTz', TZP, r.tz)}</div>`,
    foot: `${isNew ? '' : `<button class="btn big red" data-a="rg-del" data-i="${i}" style="flex:0 0 90px">삭제</button>`}<button class="btn big pri" data-a="sheet-ok">저장</button>`,
    ok: () => {
      const name = $('#rName').value.trim(); if (!name) { toast('이름을 입력해주세요'); return false; }
      const hex = $('#rHex').value.trim();
      Object.assign(r, { name, color: /^#[0-9a-f]{6}$/i.test(hex) ? hex : pickVal('rColor') || r.color, tz: pickVal('rTz') });
      if (isNew) S.regions.push(r); else S.regions[i] = r;
      save(); render(); setTimeout(refreshRegionSheet);
    },
  });
}

/* ============ undo / redo ============ */
function pushUndo() { ui.undo.push(JSON.stringify(S)); if (ui.undo.length > 40) ui.undo.shift(); ui.redo = []; }
function restore(json) { S = JSON.parse(json); save(); closeSheet(true); render(); if (map) { drawMarkers(); updateRoute(); } }
function undo() { if (!ui.undo.length) return; ui.redo.push(JSON.stringify(S)); restore(ui.undo.pop()); toast('되돌렸어요'); }
function redo() { if (!ui.redo.length) return; ui.undo.push(JSON.stringify(S)); restore(ui.redo.pop()); toast('다시 했어요'); }

/* ============ repeating plans ============ */
const addDays = (d, n) => dstr(new Date(parseD(d).getTime() + n * 864e5));
// expand daily-repeating plans into one entry per day (entries keep the series id)
function expandPlans() {
  const out = [];
  for (const p of S.plans) {
    if (p.rep && p.rep.until && p.date && p.rep.until > p.date && !isTrip(p)) {
      const n = Math.min(diffDays(p.date, p.rep.until), 120);
      for (let i = 0; i <= n; i++) { const d = addDays(p.date, i); out.push({ ...p, date: d, done: !!(p.doneOn || {})[d], _src: p, _i: i }); }
    } else out.push(p);
  }
  return out;
}

/* ============ state ============ */
const KEY = 'trip.v1';
let S;
function seed() {
  const lvcc = uid(), union = uid();
  return {
    v: 1,
    settings: { title: '미국 여행', route: 'SF · LA · 라스베이거스 · 뉴욕 · 로마 · 상하이', start: '', end: '', rates: { USD: 1340, CAD: 970 }, curs: ['USD', 'EUR', 'CNY'], customCur: {}, ratesAt: '', budget: 0, theme: 'auto', cur: 'USD', tz: 'America/Los_Angeles', showRoute: true },
    modules: ['plan', 'map', 'place', 'money', 'photo', 'book'].map(k => ({ k, on: true })),
    places: [
      { id: union, name: 'LA 유니언역 (플릭스버스)', cat: 'move', status: 'want', lat: 34.0562, lng: -118.2365, address: '800 N Alameda St, Los Angeles, CA', memo: '라스베이거스행 플릭스버스 출발지', date: '', url: '', rating: 0 },
      { id: lvcc, name: '라스베이거스 컨벤션 센터', cat: 'work', status: 'booked', lat: 36.1318, lng: -115.1513, address: '3150 Paradise Rd, Las Vegas, NV', memo: 'CES 2027', date: '2027-01-06', url: '', rating: 0 },
    ],
    plans: [
      { id: uid(), date: '', time: '', title: 'LA → 라스베이거스 플릭스버스', cat: 'move', placeId: union, memo: '약 5시간 반. 날짜 정해지면 수정', done: false },
      ...[6, 7, 8, 9].map((d, i) => ({ id: uid(), date: `2027-01-${pad(d)}`, time: '', title: `CES 근무 ${i + 1}일차`, cat: 'work', placeId: lvcc, memo: '', done: false })),
      { id: uid(), date: '2027-01-10', time: '', title: '체크아웃 → 캐나다 이동', cat: 'move', placeId: '', memo: '', done: false },
    ],
    bookings: [], expenses: [], photos: [], budget: [], maps: [], regions: defaultRegions(), dayRegions: { '2026-12-26': ['rg-kr', 'rg-sf'], '2027-01-06': ['rg-lv'], '2027-01-07': ['rg-lv'], '2027-01-08': ['rg-lv'], '2027-01-09': ['rg-lv'] },
  };
}
function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || !S.settings) S = seed();
  const d = seed();
  S.settings = Object.assign({}, d.settings, S.settings);
  S.settings.rates = Object.assign({}, d.settings.rates, S.settings.rates);
  if (!Array.isArray(S.settings.curs)) S.settings.curs = ['USD', 'CAD'];
  if (!Array.isArray(S.regions)) S.regions = defaultRegions();
  if (!S.dayRegions) {
    S.dayRegions = {};
    const has = id => S.regions.some(r => r.id === id);
    if (has('rg-kr') && has('rg-sf')) S.dayRegions['2026-12-26'] = ['rg-kr', 'rg-sf'];
    if (has('rg-lv')) for (const d of ['2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09']) S.dayRegions[d] = ['rg-lv'];
  }
  if (!S.settings.m3) { // money: KRW · USD · EUR(이탈리아) · CNY(중국)
    const used = c => S.expenses.some(e => e.cur === c) || S.budget.some(b => b.cur === c);
    S.settings.curs = ['USD', 'EUR', 'CNY', ...(S.settings.curs || []).filter(c => !['USD', 'EUR', 'CNY'].includes(c) && used(c))];
    S.settings.m3 = true;
  }
  if (!S.settings.m2) { // route & currencies for SF·LA·Vegas·NYC·Rome·Shanghai
    if (S.settings.route === 'LA · 라스베이거스 · 캐나다') S.settings.route = d.settings.route;
    for (const c of ['EUR', 'CNY']) if (!S.settings.curs.includes(c)) S.settings.curs.push(c);
    S.settings.m2 = true;
  }
  for (const k of ['places', 'plans', 'bookings', 'expenses', 'photos', 'budget', 'maps']) if (!Array.isArray(S[k])) S[k] = [];
  if (!Array.isArray(S.modules)) S.modules = d.modules;
  for (const k of Object.keys(MODS)) if (!S.modules.find(m => m.k === k)) S.modules.push({ k, on: true });
  S.modules = S.modules.filter(m => MODS[m.k]);
}
let saveT;
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('저장 공간이 부족해요'); } }, 120); }
const byId = (arr, id) => S[arr].find(x => x.id === id);

const ui = { undo: [], redo: [], tab: 'home', placeCat: 'all', placeStatus: 'all', mapCat: 'all', tipOpen: false };

/* ============ storage for images ============ */
const idb = (() => {
  let dbp;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('trip-img', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('img'); r.result.createObjectStore('thumb'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const op = async (st, mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(st, mode); const q = fn(t.objectStore(st)); t.oncomplete = () => res(q.result); t.onerror = () => rej(t.error); }); };
  return {
    put: (st, k, v) => op(st, 'readwrite', s => s.put(v, k)),
    get: (st, k) => op(st, 'readonly', s => s.get(k)),
    del: async k => { await op('img', 'readwrite', s => s.delete(k)); await op('thumb', 'readwrite', s => s.delete(k)); },
  };
})();
const urlCache = {};
async function imgURL(id, full) {
  const key = (full ? 'f:' : 't:') + id;
  if (urlCache[key]) return urlCache[key];
  const b = await idb.get(full ? 'img' : 'thumb', id).catch(() => null);
  if (!b) return '';
  return (urlCache[key] = URL.createObjectURL(b));
}
function hydrate(root = document) {
  $$('img[data-thumb]', root).forEach(async el => { const u = await imgURL(el.dataset.thumb); if (u) el.src = u; });
}
function scaleTo(img, max, q) {
  const r = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * r); c.height = Math.round(img.naturalHeight * r);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(res, 'image/jpeg', q));
}
async function storeImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const id = uid();
    await idb.put('img', id, await scaleTo(img, 2048, 0.86));
    await idb.put('thumb', id, await scaleTo(img, 480, 0.8));
    return id;
  } finally { URL.revokeObjectURL(url); }
}
async function removeImage(id) { await idb.del(id).catch(() => { }); for (const p of ['f:', 't:']) if (urlCache[p + id]) { URL.revokeObjectURL(urlCache[p + id]); delete urlCache[p + id]; } }

/* ============ native bridge ============ */
const NA = window.Android;
function copyText(t) {
  if (NA && NA.copy) NA.copy(String(t));
  else if (navigator.clipboard) navigator.clipboard.writeText(String(t)).catch(() => { });
  toast('복사했어요');
}
function openURL(u) { if (NA && NA.open) NA.open(u); else window.open(u, '_blank'); }
const gmaps = p => p.lat != null && p.lat !== '' ? `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((p.name || '') + ' ' + (p.address || ''))}`;
const gdir = p => p.lat != null && p.lat !== '' ? `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.address || p.name)}`;

let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1900); }

/* ============ theme ============ */
function applyTheme() {
  const t = S.settings.theme;
  const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  if (NA && NA.setBars) NA.setBars(dark ? '#101013' : '#F2F4F6', !dark);
  if (map) setMapStyle();
}

/* ============ trip range ============ */
function tripRange() {
  const ds = S.plans.map(p => p.date).filter(Boolean).sort();
  return { start: S.settings.start || ds[0] || '', end: S.settings.end || ds[ds.length - 1] || '' };
}
function dayNum(date) { const { start } = tripRange(); return start && date ? diffDays(start, date) + 1 : null; }

/* ============ navigation ============ */
const enabled = () => S.modules.filter(m => m.on).map(m => m.k);
function go(tab) {
  if (tab !== 'home' && !enabled().includes(tab)) tab = 'home';
  ui.tab = tab;
  if (tab !== 'map') setPinMode(false);
  render();
  $('#screen').scrollTop = 0;
}
function renderTabs() {
  const tabs = ['home', ...enabled().slice(0, 4)];
  $('#tabs').innerHTML = tabs.map(k => {
    const m = k === 'home' ? { n: '홈', i: 'home' } : MODS[k];
    return `<button data-a="tab" data-k="${k}" class="${ui.tab === k ? 'on' : ''}">${ico(m.i)}${m.n}</button>`;
  }).join('');
}
function render() {
  renderTabs();
  const isMap = ui.tab === 'map';
  $('#mapScreen').classList.toggle('on', isMap);
  $('#screen').style.display = isMap ? 'none' : '';
  if (isMap) { ensureMap(); return; }
  const fn = { home: vHome, plan: vPlan, place: vPlace, money: vMoney, photo: vPhoto, book: vBook, diary: () => vDiary(), check: () => vCheck() }[ui.tab] || vHome;
  $('#screen').innerHTML = fn();
  hydrate($('#screen'));
  if (ui.tab === 'money') tipCalc();
  if (ui.tab === 'plan' && ui.planView === 'table') {
    bindTable();
    const sl = $('#ttAlpha');
    if (sl) {
      sl.addEventListener('input', () => {
        const a = sl.value / 100; $('#ttAlphaV').textContent = sl.value + '%';
        $$('#tt .blk:not([data-own])').forEach(b => { b.style.background = b.dataset.c + alphaHex(a); b.classList.toggle('solid', a >= 0.6); });
      });
      sl.addEventListener('change', () => { S.settings.ttAlpha = sl.value / 100; save(); });
    }
  }
}
const fab = a => `<button class="fab" data-a="${a}">${ico('plus')}</button>`;
const hd = (t, extra = '') => `<div class="hd"><h1>${esc(t)}</h1>${extra}</div>`;
const empty = (b, s) => `<div class="empty"><b>${b}</b>${s}</div>`;
const catIco = (cat, set = CATS) => { const c = set[cat] || set.etc; return `<div class="ico" style="background:${c.c}">${ico(c.i)}</div>`; };
const tag = (txt, color) => `<span class="tag" style="color:${color};background:${color}1F">${esc(txt)}</span>`;

/* ============ HOME ============ */
function vHome() {
  const st = S.settings, { start, end } = tripRange(), t = todayStr();
  let k = '여행까지', big = '—';
  if (start) {
    const d = diffDays(t, start);
    if (d > 0) { k = st.start ? '출발까지' : '첫 일정까지'; big = `D-${d}`; }
    else if (!end || diffDays(t, end) >= 0) { k = '여행 중'; big = `Day ${1 - d}`; }
    else { k = '여행 끝'; big = '수고했어요'; }
  }
  const rng = start ? `${start.replace(/-/g, '.')}${end && end !== start ? ' – ' + fmtDs(end) : ''}` : '날짜는 설정에서 정할 수 있어요';
  const route = (st.route || '').split(/[·,>\/]/).map(s => s.trim()).filter(Boolean);
  const en = enabled();
  let h = hd(st.title || '여행', `<button class="ib" data-a="settings">${ico('set')}</button>`);
  h += `<div class="hero"><svg class="globe" viewBox="0 0 24 24"><use href="#i-globe"/></svg>
    <div class="k">${k}</div><div class="big">${big}</div><div class="rng">${esc(rng)}</div>
    ${route.length ? `<div class="route">${route.map(r => `<span>${esc(r)}</span>`).join('')}</div>` : ''}
    <div class="clock">${[...new Set([tzOf(null), 'Asia/Seoul'])].map(z => `<div><span>${TZS[z].n}</span><b>${nowIn(z)}</b></div>`).join('')}</div></div>`;

  const total = S.expenses.reduce((a, e) => a + toKRW(num(e.amount), e.cur), 0);
  const stats = [];
  if (en.includes('money')) stats.push(['money', '쓴 돈', fmtShortKRW(total)]);
  if (en.includes('place')) stats.push(['place', '저장한 장소', S.places.length + '곳']);
  if (en.includes('photo')) stats.push(['photo', '사진', S.photos.length + '장']);
  if (en.includes('check') && S.check) { const all = [...S.check.tasks.items, ...S.check.pack.items]; stats.push(['check', '준비', `${all.filter(i => i.done).length}/${all.length}`]); }
  if (en.includes('book') && stats.length < 3) stats.push(['book', '예약', S.bookings.length + '건']);
  if (stats.length) h += `<div class="stats" style="grid-template-columns:repeat(${stats.length},1fr)">${stats.map(s => `<button class="stat" data-a="tab" data-k="${s[0]}" style="text-align:left"><div class="sub">${s[1]}</div><div class="v">${s[2]}</div></button>`).join('')}</div>`;

  if (en.includes('plan')) {
    const up = expandPlans().filter(p => p.date && p.date >= t && !p.done).sort(planSort).slice(0, 3);
    const und = S.plans.filter(p => !p.date && !p.done);
    const list = up.length ? up : und.slice(0, 3);
    h += `<div class="lbl">${up.length ? '다가오는 일정' : '아직 날짜 없는 일정'}</div>`;
    h += list.length ? `<div class="sec" style="margin-top:0"><div class="list">${list.map(p => planLi(p, true)).join('')}</div></div>`
      : `<div class="sec" style="margin-top:0"><div class="list">${empty('일정이 없어요', '일정 탭에서 추가해보세요')}</div></div>`;
  }
  if (en.includes('photo') && S.photos.length) {
    const ph = [...S.photos].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id)).slice(0, 12);
    h += `<div class="lbl">최근 사진</div><div class="strip">${ph.map(p => `<img data-thumb="${p.id}" data-a="photo-open" data-id="${p.id}">`).join('')}</div>`;
  }
  h += `<div class="lbl">기능</div><div class="grid">${en.map(k => `<button class="tile" data-a="tab" data-k="${k}"><div class="ico" style="background:${MODS[k].c}">${ico(MODS[k].i)}</div>${MODS[k].n}</button>`).join('')}
    <button class="tile" data-a="settings"><div class="ico" style="background:var(--t4)">${ico('set')}</div>편집</button></div>`;
  return h;
}

/* ============ PLAN ============ */
const planKey = p => { if (!p.date || !p.time) return null; try { return localToUTC(p.date, p.time, tzOf(p)); } catch (e) { return null; } };
const planSort = (a, b) => {
  const d = (a.date || '9999').localeCompare(b.date || '9999'); if (d) return d;
  const ka = planKey(a), kb = planKey(b);
  if (ka != null && kb != null) return ka - kb;
  if (ka == null && kb == null) return 0;
  return ka == null ? 1 : -1;
};
function fixArrDate(date, time, tz, arrDate, arrTime, arrTz) {
  if (!date || !time || !arrTime) return arrDate || date;
  let ad = arrDate || date;
  try {
    const dep = localToUTC(date, time, tz);
    for (let i = 0; i < 3 && localToUTC(ad, arrTime, arrTz) <= dep; i++) ad = dstr(new Date(parseD(ad).getTime() + 864e5));
  } catch (e) { }
  return ad;
}
const fmtDur = m => m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ' ' + (m % 60) + '분' : ''}` : `${m}분`;
function tripInfo(p) {
  const mv = p.mv || {}, from = mv.from ? byId('places', mv.from) : null, to = mv.to ? byId('places', mv.to) : null;
  const arrTz = mv.arrTz || tzOf(p);
  let dur = '';
  if (p.date && p.time && mv.arrDate && mv.arrTime) { try { const m = Math.round((localToUTC(mv.arrDate, mv.arrTime, arrTz) - localToUTC(p.date, p.time, tzOf(p))) / 6e4); if (m > 0) dur = fmtDur(m); } catch (e) { } }
  const plus = mv.arrDate && p.date && mv.arrDate !== p.date ? diffDays(p.date, mv.arrDate) : 0;
  const arr = mv.arrTime ? `도착 ${mv.arrTime} ${TZS[arrTz].s}${plus ? ` (${plus > 0 ? '+' : ''}${plus}일)` : ''}` : '';
  return { from, to, arrTz, dur, arr, mode: MODES[mv.mode] || null };
}
function planLi(p, withDate) {
  const pl = p.placeId ? byId('places', p.placeId) : null;
  const c = CATS[p.cat] || CATS.etc;
  let sub = [withDate && p.date ? fmtD(p.date) : '', pl ? pl.name : '', p.memo].filter(Boolean).join(' · ');
  if (isTrip(p)) {
    const t = tripInfo(p);
    const rt = `${t.from ? t.from.name : '?'} → ${t.to ? t.to.name : '?'}`;
    sub = [withDate && p.date ? fmtD(p.date) : '', p.mv.no, p.title === rt ? '' : rt, t.arr, t.dur, p.memo].filter(Boolean).join(' · ');
  }
  const ks = inSeoul(p);
  if (p._src) sub = [`매일 ${p._i + 1}/${diffDays(p._src.date, p._src.rep.until) + 1}일차`, sub].filter(Boolean).join(' · ');
  return `<div class="li ${p.done ? 'done' : ''}" data-a="plan-edit" data-id="${p.id}">
    <button class="chk ${p.done ? 'on' : ''}" data-a="plan-done" data-id="${p.id}" data-d="${p._src ? p.date : ''}">${p.done ? ico('check', 'i s') : ''}</button>
    ${p.time ? `<div class="time">${esc(p.time)}<span class="tz">${TZS[tzOf(p)].s}</span></div>` : ''}
    <div class="m"><div class="t">${esc(p.title)}</div>${sub ? `<div class="d">${esc(sub)}</div>` : ''}${ks ? `<div class="d kst">${ks}</div>` : ''}</div>
    ${isTrip(p) && p.mv.mode ? tag(MODES[p.mv.mode].n, c.c) : tag(c.n, c.c)}</div>`;
}
const undoBtns = () => `<button class="ib ur" data-a="undo" ${ui.undo.length ? '' : 'disabled'} title="되돌리기">${ico('undo')}</button><button class="ib ur" data-a="redo" ${ui.redo.length ? '' : 'disabled'} title="다시 하기" style="margin-right:4px">${ico('redo')}</button>`;
const planSeg = () => `<div class="sec" style="margin-top:0"><div class="seg">${[['list', '목록'], ['table', '일정표']].map(([k, n]) => `<button class="${(ui.planView || 'list') === k ? 'on' : ''}" data-a="pview2" data-k="${k}">${n}</button>`).join('')}</div></div>`;
function vPlan() {
  if (ui.planView === 'table') return vTable();
  let h = hd('일정', `${undoBtns()}<button class="ib" data-a="xl-import" title="엑셀로 가져오기">${ico('import')}</button>`) + planSeg();
  if (!S.plans.length) return h + `<div class="sec">${empty('일정이 비어 있어요', '+ 버튼으로 첫 일정을 넣어보세요')}</div>` + fab('plan-add');
  const groups = {};
  expandPlans().sort(planSort).forEach(p => (groups[p.date || ''] ||= []).push(p));
  const t = todayStr();
  for (const [d, arr] of Object.entries(groups)) {
    const dn = d ? dayNum(d) : null;
    const dr = d ? dayRegs(d) : [];
    const zs = dr.length ? dr.map(r => `<i style="background:${r.color}"></i>${esc(r.name)}`).join(' → ')
      : [...new Set(arr.flatMap(p => isTrip(p) && p.mv.arrTz ? [tzOf(p), p.mv.arrTz] : [tzOf(p)]))].map(z => `${TZS[z].n} 시간`).join(' → ');
    h += `<div class="day"><span class="n">${d ? fmtD(d) : '날짜 미정'}</span>${dn && dn > 0 ? `<span class="s">Day ${dn}</span>` : ''}${d === t ? '<span class="today">오늘</span>' : ''}${d ? `<span class="zone">${zs}</span>` : ''}</div>${d && nightStays(d).length ? `<div class="night" data-a="stay-edit" data-id="${nightStays(d)[0].id}">🛏 ${esc(nightStays(d)[0].name)}${nightStays(d)[0].inDate === d && nightStays(d)[0].inTime ? ` · 체크인 ${nightStays(d)[0].inTime}` : ''}</div>` : ''}
      <div class="sec" style="margin-top:0"><div class="list">${arr.map(p => planLi(p)).join('')}</div></div>`;
  }
  return h + fab('plan-add');
}
function planForm(p, preset) {
  if (p && p._src) p = p._src;
  const isNew = !p;
  p = p ? { ...p } : Object.assign({ id: uid(), date: ui.lastPlanDate || '', time: '', end: '', title: '', cat: 'see', placeId: '', memo: '', done: false, tz: ui.lastTz || S.settings.tz }, preset || {});
  const TZP = Object.fromEntries(Object.entries(TZS).map(([k, v]) => [k, { n: `${v.n} ${v.s}` }]));
  const mv = p.mv || {};
  const opts = `<option value="">연결 안 함</option>` + S.places.map(x => `<option value="${x.id}" ${x.id === p.placeId ? 'selected' : ''}>${esc(x.name)}</option>`).join('');
  sheet({
    title: isNew ? '일정 추가' : '일정 수정',
    body: `<div class="f"><label>무엇을 하나요</label><input class="in" id="fTitle" value="${esc(p.title)}" placeholder="예: 인앤아웃 점심"></div>
      <div class="f"><label>종류</label>${pick('fCat', PLCATS, p.cat)}</div>
      <div class="f"><label id="fDateLbl">날짜</label><input class="in" type="date" id="fDate" value="${esc(p.date)}"></div>
      <div class="f two"><div><label id="fTimeLbl">시작</label><input class="in" type="time" id="fTime" value="${esc(p.time)}"></div><div id="endBox"><label>끝 (선택)</label><input class="in" type="time" id="fEnd" value="${esc(p.end || '')}"></div></div>
      <div class="f"><label id="fTzLbl">어디 시간 기준?</label>${pick('fTz', TZP, tzOf(p))}<div class="coord" id="fKst"></div></div>
      <div id="mvBox" style="display:none">
        <div class="f"><label>타는 것</label>${pick('fMode', MODES, mv.mode || (p.cat === 'flight' ? 'flight' : 'bus'))}</div>
        <div class="f"><label>편명·노선 (선택)</label><input class="in" id="fNo" value="${esc(mv.no || '')}" placeholder="예: YP111, FlixBus 2690"></div>
        <div class="f two"><div><label>출발지</label><select class="in" id="fFrom">${hubOpts(mv.from)}</select></div><div><label>도착지</label><select class="in" id="fTo">${hubOpts(mv.to)}</select></div></div>
        <div class="f two"><div><label>도착 날짜</label><input class="in" type="date" id="fArrDate" value="${esc(mv.arrDate || '')}"></div><div><label>도착 시간</label><input class="in" type="time" id="fArrTime" value="${esc(mv.arrTime || '')}"></div></div>
        <div class="f"><label>도착 시간은 어디 기준?</label>${pick('fArrTz', TZP, mv.arrTz || tzOf(p))}<div class="coord" id="fDur"></div></div>
        <div class="coord" style="line-height:1.5">공항·정류장은 장소 탭 → '공항·정류장'에서 관리해요. 고르면 그곳 시간대가 자동으로 맞춰지고, 지도에 화살표로 이어져요</div>
      </div>
      <div class="f" id="plBox"><label>장소 연결</label><select class="in" id="fPlace">${opts}</select></div>
      <div class="f" id="repBox"><label>반복</label>${pick('fRep', { no: { n: '안 함' }, daily: { n: '매일 반복' } }, p.rep ? 'daily' : 'no')}
        <div id="repUntil" style="margin-top:8px;display:${p.rep ? '' : 'none'}"><div class="two"><div class="sub" style="align-self:center">언제까지</div><input class="in" type="date" id="fUntil" value="${esc(p.rep ? p.rep.until : '')}"></div>
        <div class="coord" style="line-height:1.5">CES 근무, 숙소처럼 매일 같은 시간에 하는 것. 하루씩 따로 체크할 수 있고, 수정하면 전체가 바뀌어요. 숙소는 시간을 비우면 '시간 미정' 줄에 매일 떠요</div></div></div>
      <div class="f"><label>메모</label><textarea class="in" id="fMemo" placeholder="예약 시간, 준비물 등">${esc(p.memo)}</textarea></div>
      <div class="f"><label>일정표에서 이 블록 진하기</label><div class="row"><input type="range" id="fAlpha" min="0" max="100" step="5" value="${p.alpha != null ? Math.round(p.alpha * 100) : 0}" style="flex:1;accent-color:var(--blue)"><span class="sub" id="fAlphaV" style="width:64px;text-align:right"></span></div></div>`,
    foot: `${isNew ? '' : `<button class="btn big red" data-a="plan-del" data-id="${p.id}" style="flex:0 0 90px">삭제</button>`}<button class="btn big pri" data-a="sheet-ok">저장</button>`,
    mount: () => {
      const upd = () => {
        const tr = ['move', 'flight'].includes(pickVal('fCat'));
        $('#mvBox').style.display = tr ? '' : 'none'; $('#plBox').style.display = tr ? 'none' : '';
        $('#fTzLbl').textContent = tr ? '출발 시간은 어디 기준?' : '어디 시간 기준?';
        $('#endBox').style.visibility = tr ? 'hidden' : ''; $('#repBox').style.display = tr ? 'none' : '';
        $('#repUntil').style.display = pickVal('fRep') === 'daily' ? '' : 'none'; $('#fTimeLbl').textContent = tr ? '출발 시간' : '시작'; $('#fDateLbl').textContent = tr ? '출발 날짜' : '날짜';
        $('#fTitle').placeholder = tr ? '비우면 "출발지 → 도착지"로 들어가요' : '예: 인앤아웃 점심';
        const k = inSeoul({ date: $('#fDate').value, time: $('#fTime').value, tz: pickVal('fTz') }); $('#fKst').textContent = k ? `→ ${k.replace('한국', '한국 시간')}` : '';
        const ad = fixArrDate($('#fDate').value, $('#fTime').value, pickVal('fTz'), $('#fArrDate').value, $('#fArrTime').value, pickVal('fArrTz'));
        if ($('#fArrTime').value && ad && ad !== $('#fArrDate').value) $('#fArrDate').value = ad;
        const t = tripInfo({ date: $('#fDate').value, time: $('#fTime').value, tz: pickVal('fTz'), mv: { arrDate: ad, arrTime: $('#fArrTime').value, arrTz: pickVal('fArrTz') } });
        const ak = $('#fArrTime').value ? inSeoul({ date: ad, time: $('#fArrTime').value, tz: pickVal('fArrTz') }) : '';
        $('#fDur').textContent = [t.dur ? `걸리는 시간 ${t.dur}` : '', ak ? `도착 ${ak.replace('한국', '한국 시간')}` : ''].filter(Boolean).join(' · ');
      };
      ['fDate', 'fTime', 'fArrDate', 'fArrTime'].forEach(i => $('#' + i).addEventListener('input', upd));
      const av = () => { const v = +$('#fAlpha').value; $('#fAlphaV').textContent = v ? v + '%' : `기본 ${Math.round(ttAlpha() * 100)}%`; };
      $('#fAlpha').addEventListener('input', av); av();
      ['fTz', 'fArrTz', 'fCat', 'fRep'].forEach(i => $('#' + i).addEventListener('click', () => setTimeout(upd)));
      const setMode = k => $$('#fMode button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
      $('#fCat').addEventListener('click', () => setTimeout(() => { const c = pickVal('fCat'), m = pickVal('fMode'); if (c === 'flight' && m !== 'flight') setMode('flight'); if (c === 'move' && m === 'flight') setMode('bus'); }));
      $('#fMode').addEventListener('click', () => setTimeout(() => { const m = pickVal('fMode'); if (m === 'flight' && pickVal('fCat') === 'move') $$('#fCat button').forEach(b => b.classList.toggle('on', b.dataset.k === 'flight')); }));
      $('#fDate').addEventListener('change', () => { if (!$('#fArrDate').value) $('#fArrDate').value = $('#fDate').value; upd(); });
      const hubSel = (sel, tzPick) => {
        let prev = sel.value;
        sel.addEventListener('change', () => {
          if (sel.value === '__new') {
            sel.value = prev;
            hubForm(null, id => { ['fFrom', 'fTo'].forEach(i => { const v = $('#' + i).value; $('#' + i).innerHTML = hubOpts(v); $('#' + i).value = v; }); sel.value = id; prev = id; const h = byId('places', id); if (h && h.tz) setPick(tzPick, h.tz); upd(); });
            return;
          }
          prev = sel.value; const h = byId('places', sel.value); if (h && h.tz) setPick(tzPick, h.tz); upd();
        });
      };
      hubSel($('#fFrom'), 'fTz'); hubSel($('#fTo'), 'fArrTz');
      upd();
    },
    ok: () => {
      const tr = ['move', 'flight'].includes(pickVal('fCat'));
      let title = $('#fTitle').value.trim();
      if (tr) {
        const fi = $('#fFrom').value.replace('__new', ''), ti = $('#fTo').value.replace('__new', ''), mode = pickVal('fMode');
        if (!title && !(fi && ti)) { toast('출발지·도착지를 고르거나 제목을 입력해주세요'); return false; }
        if (!title) title = `${hubLabel(fi)} → ${hubLabel(ti)}`;
        p.mv = { mode, no: $('#fNo').value.trim(), from: fi, to: ti, arrDate: fixArrDate($('#fDate').value, $('#fTime').value, pickVal('fTz'), $('#fArrDate').value, $('#fArrTime').value, pickVal('fArrTz')), arrTime: $('#fArrTime').value, arrTz: pickVal('fArrTz') };
        p.placeId = p.mv.from || p.mv.to || '';
      } else { delete p.mv; }
      if (!title) { toast('내용을 입력해주세요'); return false; }
      if (!tr && pickVal('fRep') === 'daily') {
        const u = $('#fUntil').value;
        if (!$('#fDate').value || !u || u <= $('#fDate').value) { toast('날짜와 반복 마지막 날을 확인해주세요'); return false; }
        p.rep = { until: u };
      } else delete p.rep;
      const av = +$('#fAlpha').value; if (av) p.alpha = av / 100; else delete p.alpha;
      Object.assign(p, { title, cat: pickVal('fCat'), date: $('#fDate').value, time: $('#fTime').value, tz: pickVal('fTz'), placeId: tr ? p.placeId : $('#fPlace').value, end: tr ? '' : $('#fEnd').value, memo: $('#fMemo').value.trim() });
      ui.lastPlanDate = p.date; ui.lastTz = p.tz;
      if (map) updateRoute();
      upsert('plans', p); toast(isNew ? '일정을 추가했어요' : '저장했어요');
    },
  });
}

const HUBK = { airport: { n: '공항', i: 'plane' }, bus: { n: '버스 정류장', i: 'bus' }, train: { n: '기차역', i: 'bus' }, port: { n: '항구', i: 'bus' }, etc: { n: '기타', i: 'pin' } };
const isHub = x => x && (x.cat === 'airport' || x.cat === 'move');
const hubKind = x => (x.hubType && HUBK[x.hubType]) ? x.hubType : (x.cat === 'airport' ? 'airport' : 'bus');
const withCode = x => x.code && !x.name.toUpperCase().includes(x.code) ? `${x.code} · ${x.name}` : x.name;
const hubLabel = id => { const x = byId('places', id); return x ? (x.code || x.name) : '?'; };
const setPick = (id, k) => $$('#' + id + ' button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
function hubOpts(sel) {
  const hubs = S.places.filter(isHub).sort((a, b) => a.name.localeCompare(b.name));
  const groups = Object.keys(HUBK).map(k => [k, hubs.filter(h => hubKind(h) === k)]).filter(g => g[1].length);
  const cur = sel && !hubs.find(h => h.id === sel) ? byId('places', sel) : null;
  return `<option value="">선택</option>${cur ? `<option value="${cur.id}" selected>${esc(cur.name)}</option>` : ''}`
    + groups.map(([k, l]) => `<optgroup label="${HUBK[k].n}">${l.map(h => `<option value="${h.id}" ${h.id === sel ? 'selected' : ''}>${esc(withCode(h))}</option>`).join('')}</optgroup>`).join('')
    + `<option value="__new">+ 새 공항·정류장 추가</option>`;
}
let hubRes = [];
function hubForm(h, onSave) {
  const isNew = !h;
  h = h ? { ...h } : { id: uid(), name: '', code: '', cat: 'airport', hubType: 'airport', tz: S.settings.tz, status: 'none', lat: '', lng: '', address: '', memo: '', date: '', url: '', rating: 0 };
  const TZP = Object.fromEntries(Object.entries(TZS).map(([k, v]) => [k, { n: `${v.n} ${v.s}` }]));
  const coord = () => h.lat !== '' && h.lat != null ? `${ico('pin', 'i s')} 위치 저장됨 (${(+h.lat).toFixed(4)}, ${(+h.lng).toFixed(4)})` : '위치가 없으면 지도 화살표에서 빠져요';
  sheet({
    title: isNew ? '공항·정류장 추가' : '공항·정류장',
    body: `<div class="f"><label>종류</label>${pick('hKind', HUBK, hubKind(h))}</div>
      <div class="f two"><div style="flex:2"><label>이름</label><input class="in" id="hName" value="${esc(h.name)}" placeholder="예: 인천공항 T1"></div><div><label>코드 (선택)</label><input class="in" id="hCode" value="${esc(h.code || '')}" placeholder="ICN" autocapitalize="characters"></div></div>
      <div class="f"><label>현지 시간대 (일정에서 고르면 자동으로 맞춰져요)</label>${pick('hTz', TZP, h.tz || S.settings.tz)}</div>
      <div class="f"><label>위치 찾기</label><div class="row"><input class="in" id="hLoc" placeholder="이름·코드로 검색 (예: SFO airport)" enterkeyhint="search" style="flex:1"><button class="btn" style="flex:0 0 52px;height:52px" data-a="hub-search">${ico('search', 'i s')}</button></div>
        <div id="hLocRes"></div><div class="coord" id="hCoord">${coord()}</div></div>
      <div class="f"><label>주소·터미널</label><input class="in" id="hAddr" value="${esc(h.address || '')}" placeholder="예: 터미널 1, 3층 출국장"></div>
      <div class="f"><label>메모</label><textarea class="in" id="hMemo" placeholder="체크인 카운터, 탑승 위치 등">${esc(h.memo || '')}</textarea></div>`,
    foot: `${isNew ? '' : `<button class="btn big red" data-a="hub-del" data-id="${h.id}" style="flex:0 0 90px">삭제</button>`}<button class="btn big pri" data-a="sheet-ok">저장</button>`,
    mount: () => { ui.hubDraft = h; ui.hubCoord = coord; $('#hLoc').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); A['hub-search'](); } }); },
    ok: () => {
      const name = $('#hName').value.trim(); if (!name) { toast('이름을 입력해주세요'); return false; }
      const k = pickVal('hKind');
      Object.assign(h, { name, code: $('#hCode').value.trim().toUpperCase(), hubType: k, cat: k === 'airport' ? 'airport' : 'move', tz: pickVal('hTz'), address: $('#hAddr').value.trim(), memo: $('#hMemo').value.trim(), status: 'none' });
      const i = S.places.findIndex(x => x.id === h.id); if (i >= 0) S.places[i] = h; else S.places.push(h);
      save(); toast(isNew ? '추가했어요' : '저장했어요');
      if (h.lat === '' && navigator.onLine) geocodeLater(h, (h.code && k === 'airport' ? h.code + ' airport' : h.name));
      if (onSave) setTimeout(() => onSave(h.id)); else render();
      if (map) drawMarkers();
    },
  });
}
const nameOf = id => { const x = id && byId('places', id); return x ? x.name : ''; };
// find a place by name or create a transport stop (and look up its location in the background)
function ensurePlace(name, cat, mode, tz) {
  name = (name || '').trim(); if (!name) return '';
  let pl = S.places.find(x => x.name.trim().toLowerCase() === name.toLowerCase() || (x.code && x.code === name.toUpperCase()));
  if (pl) return pl.id;
  const code = (name.match(/\b([A-Z]{3})\b/) || [])[1] || '';
  pl = { id: uid(), name, code, cat, hubType: mode === 'flight' ? 'airport' : mode === 'train' ? 'train' : 'bus', tz: tz || S.settings.tz, status: 'none', lat: '', lng: '', address: '', memo: '', date: '', url: '', rating: 0 };
  S.places.push(pl);
  geocodeLater(pl, mode === 'flight' && !/공항|airport/i.test(name) ? name + ' airport' : name);
  return pl.id;
}
async function geocodeLater(pl, q) {
  try {
    const r = (await photon(q.replace(/[()]/g, ' '), null))[0]; if (!r) return;
    pl.lat = +r.lat.toFixed(6); pl.lng = +r.lng.toFixed(6); if (!pl.address) pl.address = r.addr;
    save(); if (map) drawMarkers(); if (ui.tab === 'place') render();
  } catch (e) { }
}

/* ============ EXCEL IMPORT ============ */
const KIND_ALIAS = { 식사: 'food', 밥: 'food', 음식: 'food', 숙박: 'stay', 호텔: 'stay', 교통: 'move', 버스: 'move', 근무: 'work', 업무: 'work', 비행기: 'flight', 항공권: 'flight', 구경: 'see', 카페: 'cafe' };
function kindKey(v) {
  v = String(v || '').trim(); if (!v) return 'etc';
  const k = Object.keys(CATS).find(k => CATS[k].n === v || k === v.toLowerCase());
  return k || KIND_ALIAS[v] || 'etc';
}
function yearGuess() { const { start } = tripRange(); return start ? +start.slice(0, 4) : new Date().getFullYear(); }
function xlDate(v) {
  if (v === '' || v == null) return '';
  if (typeof v === 'number') { const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; }
  const t = String(v).trim();
  let m = t.match(/(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/);
  if (m) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
  m = t.match(/(\d{1,2})\s*[-./월]\s*(\d{1,2})/);
  if (m) return `${yearGuess()}-${pad(m[1])}-${pad(m[2])}`;
  return '';
}
function xlTime(v) {
  if (v === '' || v == null) return '';
  if (typeof v === 'number') { const mins = Math.round((v % 1) * 1440); return `${pad(Math.floor(mins / 60) % 24)}:${pad(mins % 60)}`; }
  const t = String(v).trim(); const pm = /오후|pm/i.test(t), am = /오전|am/i.test(t);
  let m = t.match(/(\d{1,2})\s*[:시]\s*(\d{1,2})?/);
  if (!m) return '';
  let h = +m[1]; if (pm && h < 12) h += 12; if (am && h === 12) h = 0;
  return `${pad(h % 24)}:${pad(+(m[2] || 0))}`;
}
async function importExcel(file) {
  if (!window.XLSX) { toast('엑셀 기능을 불러오지 못했어요'); return; }
  let rows;
  try {
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const ws = wb.Sheets['일정'] || wb.Sheets[wb.SheetNames[0]];
    rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
  } catch (e) { toast('엑셀 파일을 읽지 못했어요'); return; }
  const norm = v => String(v).replace(/\s/g, '');
  const hi = rows.findIndex(r => r.some(c => ['할일', '일정', '제목'].includes(norm(c))));
  if (hi < 0) { toast('"할 일" 칸이 있는 양식이 아니에요'); return; }
  const H = rows[hi].map(norm);
  const col = (...names) => H.findIndex(h => names.includes(h));
  const C = { arrTz: col('도착기준시간', '도착시간대'), tz: col('기준시간', '출발기준시간', '시간대', '기준'), date: col('날짜'), time: col('시간', '시작', '시작시간'), end: col('끝', '종료', '끝시간', '종료시간'), title: col('할일', '일정', '제목'), kind: col('종류'), place: col('장소'), memo: col('메모'), cost: col('비용'), cur: col('통화') };
  let added = 0, dup = 0, newPlaces = 0, filled = 0;
  for (const r of rows.slice(hi + 1)) {
    const get = i => (i >= 0 ? r[i] : '');
    const title = String(get(C.title)).trim();
    if (!title || /\(예시\)/.test(title)) continue;
    const end = xlTime(get(C.end)), cost = num(get(C.cost)), cc = String(get(C.cur)).trim().toUpperCase(), cur = /^[A-Z]{3}$/.test(cc) ? cc : tipCur();
    const memo = [cost ? fmtCur(cost, cur) : '', String(get(C.memo)).trim()].filter(Boolean).join(' · ');
    const p = { id: uid(), end, date: xlDate(get(C.date)), time: xlTime(get(C.time)), title, cat: kindKey(get(C.kind)), placeId: '', memo, done: false, tz: tzFromText(get(C.tz)) || S.settings.tz };
    if (S.plans.some(x => x.title === p.title && (x.date || '') === p.date && (x.time || '') === p.time)) { dup++; continue; }
    const pn = String(get(C.place)).trim();
    const legs = pn.split(/\s*(?:→|->|>|➡)\s*/).filter(Boolean);
    if ((p.cat === 'move' || p.cat === 'flight') && legs.length === 2) {
      const mode = p.cat === 'flight' ? 'flight' : (/flix|버스|bus/i.test(title + pn) ? 'bus' : /기차|amtrak|train/i.test(title + pn) ? 'train' : 'bus');
      const pc = mode === 'flight' ? 'airport' : 'move';
      const nb = S.places.length;
      const atz = tzFromText(get(C.arrTz)) || p.tz;
      p.mv = { mode, no: '', from: ensurePlace(legs[0], pc, mode, p.tz), to: ensurePlace(legs[1], pc, mode, atz), arrDate: p.date, arrTime: end, arrTz: atz };
      p.end = '';
      p.mv.arrDate = fixArrDate(p.date, p.time, p.tz, p.date, end, p.mv.arrTz);
      p.placeId = p.mv.from;
      newPlaces += S.places.length - nb;
    } else if (pn) {
      let pl = S.places.find(x => x.name.trim().toLowerCase() === pn.toLowerCase());
      if (!pl) { pl = { id: uid(), name: pn, cat: PCATS[p.cat] ? p.cat : 'etc', status: 'want', lat: '', lng: '', address: '', memo: '', date: p.date, url: '', rating: 0 }; S.places.push(pl); newPlaces++; }
      p.placeId = pl.id;
    }
    const und = p.date && S.plans.find(x => !x.date && x.title === p.title);
    if (und) { Object.assign(und, { date: p.date, time: p.time || und.time, memo: p.memo || und.memo, placeId: p.placeId || und.placeId }); filled++; continue; }
    S.plans.push(p); added++;
  }
  save(); go('plan'); if (map) drawMarkers();
  sheet({
    title: added ? `일정 ${added}개를 넣었어요` : filled ? `일정 ${filled}개에 날짜를 채웠어요` : '새로 넣은 일정이 없어요',
    body: `<div class="sub" style="font-size:15px;line-height:1.7">${[
      added && filled ? `날짜 미정이던 일정 ${filled}개에 날짜를 채웠어요` : '',
      dup ? `이미 있는 일정 ${dup}개는 건너뛰었어요` : '',
      newPlaces ? `새 장소 ${newPlaces}곳이 생겼어요. 장소 탭에서 위치를 넣으면 지도에 보여요` : '',
      !added && !dup && !filled ? '"할 일" 칸이 비어 있지 않은지 확인해주세요' : '',
    ].filter(Boolean).join('<br>') || '일정 탭에서 확인해보세요'}</div>`,
    foot: `<button class="btn big pri" data-a="sheet-close">확인</button>`,
  });
}

/* ============ TIMETABLE (06:00–24:00, 30-min slots) ============ */
const TT_H = 26, TT_S = 360, TT_E = 1440, TT_N = (TT_E - TT_S) / 30;
const toMin = t => { const [h, m] = (t || '0:0').split(':').map(Number); return h * 60 + m; };
const fmtM = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
const DAYC = ['#F2668B', '#2E3A87', '#00876F', '#E8930C', '#7B61FF', '#0B8FD0'];
function ttColumns() {
  const cols = new Map(), rides = [];
  const off = (date, tz) => { try { const u = localToUTC(date, '12:00', tz); return Math.round(tzOffset(u, tz) / 6e4); } catch (e) { return tz; } };
  const add = (date, tz) => {
    const k = date + '|' + off(date, tz);
    if (!cols.has(k)) cols.set(k, { date, tz, tzs: [], items: [], allday: [], rides: [], carry: [] });
    const c = cols.get(k); if (!c.tzs.includes(tz)) c.tzs.push(tz); return c;
  };
  for (const p of expandPlans()) {
    if (!p.date) continue;
    if (isTrip(p) && p.time && p.mv.arrTime) { add(p.date, tzOf(p)); add(p.mv.arrDate || p.date, p.mv.arrTz || tzOf(p)); rides.push(p); continue; }
    const c = add(p.date, tzOf(p));
    (p.time ? c.items : c.allday).push(p);
    if (p.time && p.end && !isTrip(p) && toMin(p.end) < toMin(p.time) && toMin(p.end) > TT_S) add(addDays(p.date, 1), tzOf(p)).carry.push(p);
  }
  const { start, end } = tripRange();
  if (start && end && diffDays(start, end) <= 60) for (let i = 0; i <= diffDays(start, end); i++) {
    const d = addDays(start, i);
    if (![...cols.values()].some(c => c.date === d)) add(d, (dayRegs(d)[0] || {}).tz || S.settings.tz);
  }
  // rides: draw one continuous bar from departure to arrival, across every column (local day) they pass through
  for (const p of rides) {
    let dep, arr;
    try { dep = planKey(p); arr = localToUTC(p.mv.arrDate || p.date, p.mv.arrTime, p.mv.arrTz || tzOf(p)); } catch (e) { continue; }
    if (!(arr > dep)) arr = dep + 30 * 6e4;
    for (const c of cols.values()) {
      let ds, de; try { ds = localToUTC(c.date, '00:00', c.tz); de = localToUTC(addDays(c.date, 1), '00:00', c.tz); } catch (e) { continue; }
      const a = Math.max(dep, ds), b = Math.min(arr, de); if (b <= a) continue;
      c.rides.push({ p, s: Math.round((a - ds) / 6e4), e: Math.round((b - ds) / 6e4), first: dep >= ds && dep < de, last: arr > ds && arr <= de });
    }
  }
  const key = c => { try { return localToUTC(c.date, '12:00', c.tz); } catch (e) { return 0; } };
  return [...cols.values()].sort((a, b) => a.date.localeCompare(b.date) || key(a) - key(b));
}
function layoutLanes(blocks) {
  blocks.sort((a, b) => a.s - b.s || b.e - a.e);
  let group = [], gEnd = -1, lanes = [];
  const flush = () => { const n = lanes.length || 1; group.forEach(b => b.n = n); group = []; lanes = []; };
  for (const b of blocks) {
    if (b.s >= gEnd && group.length) flush();
    let li = lanes.findIndex(e => e <= b.s); if (li < 0) { li = lanes.length; lanes.push(0); }
    lanes[li] = b.e; b.lane = li; group.push(b); gEnd = Math.max(gEnd, b.e);
  }
  flush(); return blocks;
}
const alphaHex = a => Math.round(Math.min(1, Math.max(0.05, a)) * 255).toString(16).padStart(2, '0');
const ttAlpha = () => S.settings.ttAlpha != null ? S.settings.ttAlpha : 0.2;
function vTable() {
  const cols = ttColumns(), ed = !!ui.ttEdit;
  const byRegion = S.settings.ttColor !== 'cat', al = ttAlpha();
  let h = hd('일정', `${undoBtns()}<button class="chip" data-a="regions" style="padding:9px 13px;margin-right:6px">지역</button><button class="chip ${ed ? 'on' : ''}" data-a="tt-edit" style="padding:9px 15px">${ed ? '완료' : '편집'}</button>`) + planSeg();
  h += `<div class="ttbar"><span class="sub">블록 색</span><div class="seg" style="flex:0 0 120px">${[['region', '지역'], ['cat', '종류']].map(([k, n]) => `<button class="${(byRegion ? 'region' : 'cat') === k ? 'on' : ''}" data-a="tt-color" data-k="${k}" style="padding:6px 0">${n}</button>`).join('')}</div>
    <span class="sub" style="margin-left:6px">전체 진하기</span><input type="range" id="ttAlpha" min="5" max="100" step="5" value="${Math.round(al * 100)}"><span class="sub" id="ttAlphaV" style="width:34px">${Math.round(al * 100)}%</span></div>`;
  if (!cols.length) return h + `<div class="sec">${empty('날짜가 있는 일정이 없어요', '일정에 날짜를 넣으면 일정표로 보여요')}</div>` + fab('plan-add');
  if (ed) h += `<div class="ttnote">블록을 끌어 시간·날짜를 옮기고, 아래 손잡이로 길이를 바꿔요 · 30분 단위 · 빈 칸을 누르면 새 일정</div>`;
  const dupe = d => cols.filter(c => c.date === d).length > 1;
  // a column whose time zone matches none of that day's regions — usually a plan saved with the wrong time zone
  const odd = c => { const l = dayRegs(c.date); return l.length > 0 && !l.some(r => c.tzs.includes(r.tz)) && c.items.concat(c.allday).length > 0; };
  const colRegs = c => { const l = regionsAt(c.date, c.tz); if (l.length < 2 || !dupe(c.date)) return l; const m = l.filter(r => c.tzs.includes(r.tz)); return m.length ? m : l; };
  let axis = '';
  for (let m = TT_S; m <= TT_E; m += 60) axis += `<div class="lab" style="top:${(m - TT_S) / 30 * TT_H}px">${m === TT_E ? '24:00' : fmtM(m)}</div>`;
  const axisCol = r => `<div class="taxis ${r ? 'r' : ''}"><div class="thead"></div><div class="tallrow"><small>시간 미정</small></div><div class="tbody" style="height:${TT_N * TT_H}px">${axis}</div><div class="tstay ax"><b>오늘 밤</b><small>숙소</small></div></div>`;
  let body = '';
  cols.forEach((c, ci) => {
    const rl = colRegs(c), d = parseD(c.date), dn = dayNum(c.date);
    const blocks = layoutLanes([
      ...c.items.map(p => {
        const s = toMin(p.time); let e = isTrip(p) ? s + 30 : (p.end ? toMin(p.end) : s + 60);
        if (e <= s) e = p.end && !isTrip(p) ? TT_E : Math.min(TT_E, s + 30);
        return { p, s, e, kind: 'item' };
      }),
      ...c.rides.map(r => ({ ...r, kind: 'ride' })),
      ...c.carry.map(p => ({ p, s: TT_S, e: toMin(p.end), kind: 'carry' })),
      ...stayBlocks(c).map(b => ({ ...b, p: { id: b.st.id, title: b.st.name, cat: 'stay', done: false } })),
    ]);
    const items = blocks.map(b => {
      if (b.kind === 'stay') {
        const sc = CATS.stay.c, top = (Math.max(b.s, TT_S) - TT_S) / 30 * TT_H, w = 100 / b.n;
        if (b.e <= TT_S) return '';
        return `<div class="blk stay" data-stay="${b.st.id}" style="top:${top}px;height:${TT_H - 2}px;left:calc(${b.lane * w}% + 2px);width:calc(${w}% - 4px);--c:${sc};background:${sc}26"><b>${b.io === 'in' ? '🛏 체크인' : '🧳 체크아웃'} ${b.io === 'in' ? b.st.inTime : b.st.outTime}</b></div>`;
      }
      const c2 = byRegion ? rgColorFor(rl, tzOf(b.p)) : (CATS[b.p.cat] || CATS.etc).c;
      if (b.e <= TT_S) return '';
      const s = Math.max(b.s, TT_S), e = Math.max(Math.min(b.e, TT_E), s + (b.kind === 'ride' ? 15 : 30));
      const top = (s - TT_S) / 30 * TT_H, hgt = (e - s) / 30 * TT_H - (b.kind === 'ride' && !b.last ? 0 : 2), w = 100 / b.n;
      const tr = isTrip(b.p), ti = tr ? tripInfo(b.p) : null;
      let label = esc(b.p.title), sub = '';
      if (b.kind === 'carry') { label = `↓ ${label}`; sub = `~${b.p.end}`; }
      else if (b.kind === 'ride') {
        label = `${b.p.mv.mode === 'flight' ? '✈' : '›'} ${label}`;
        const dz = TZS[tzOf(b.p)].s, az = TZS[b.p.mv.arrTz || tzOf(b.p)].s;
        sub = b.first && b.last ? (dz === az ? `${b.p.time} → ${b.p.mv.arrTime}` : `${b.p.time} ${dz} → ${b.p.mv.arrTime} ${az}`) : b.first ? `${b.p.time} 출발${b.p.mv.no ? ' · ' + esc(b.p.mv.no) : ''}${ti.dur ? ' · ' + ti.dur : ''}` : b.last ? `${esc(hubLabel(b.p.mv.to))} ${b.p.mv.arrTime} 도착` : '이동 중';
      } else sub = `${b.s < TT_S ? '↑' : ''}${b.p.time}${b.p.end && !tr ? '–' + b.p.end : ''}${tr && b.p.mv.no ? ' · ' + esc(b.p.mv.no) : ''}`;
      const canDrag = ed && (b.kind === 'item' || (b.kind === 'ride' && b.first));
      const own = b.p.alpha != null, ba = own ? b.p.alpha : al;
      const cls = b.kind === 'ride' ? `ride ${b.first ? '' : 'ct'} ${b.last ? '' : 'cb'}` : b.kind;
      return `<div class="blk ${b.p.done ? 'dn' : ''} ${canDrag ? 'drag' : ''} ${cls} ${ba >= 0.6 ? 'solid' : ''}" data-id="${b.p.id}" data-k="${b.kind}" data-c="${c2}" ${own ? 'data-own="1"' : ''} data-d="${b.p._src ? b.p.date : ''}" style="top:${top}px;height:${hgt}px;left:calc(${b.lane * w}% + 2px);width:calc(${w}% - 4px);--c:${c2};background:${c2}${alphaHex(ba)}">
        <b>${b.p._src ? '↻ ' : ''}${label}</b>${hgt > 30 || b.kind !== 'ride' ? `<span>${sub}</span>` : ''}${canDrag && !tr ? '<i class="rz"></i>' : ''}</div>`;
    }).join('');
    let now = '';
    try { const q = tzParts(Date.now(), c.tz); const m = q.h * 60 + q.mi; if (`${q.y}-${pad(q.m)}-${pad(q.d)}` === c.date && m >= TT_S) now = `<div class="nowline" style="top:${(m - TT_S) / 30 * TT_H}px"></div>`; } catch (e) { }
    const ac = rgColorFor(rl, c.tz);
    const all = c.allday.length ? `<button class="tall" data-a="plan-edit" data-id="${c.allday[0].id}" style="background:${ac}1F;color:${ac}">${c.allday[0]._src ? '↻ ' : ''}${esc(c.allday[0].title)}${c.allday.length > 1 ? ` +${c.allday.length - 1}` : ''}</button>` : '';
    body += `<div class="tcol">
      <div class="thead" data-a="dr-edit" data-d="${c.date}" data-tz="${c.tz}" style="background:${rgFill(rl)}"><b>${d.getMonth() + 1}월 ${d.getDate()}일 (${WD[d.getDay()]})</b><span class="${dupe(c.date) ? 'dup' : ''}">${odd(c) ? '⚠ ' : ''}${esc(rgName(rl))} · ${[...new Set(c.tzs.map(z => TZS[z].s))].join('·')}${dn && dn > 0 ? ` · D${dn}` : ''}</span></div>
      <div class="tallrow">${all}</div>
      <div class="tbody" data-ci="${ci}" style="height:${TT_N * TT_H}px">${items}${now}</div>${stayCell(c)}</div>`;
  });
  ui.ttCols = cols;
  return h + `<div class="tt" id="tt"><div class="tgrid">${axisCol(false)}${body}${axisCol(true)}</div></div>` + fab('plan-add');
}
function shiftPlan(p, date, tz, start) {
  const oldUTC = planKey(p), dur = p.end ? toMin(p.end) - toMin(p.time) : null;
  p.date = date; p.tz = tz; p.time = fmtM(start);
  if (dur != null && dur > 0) p.end = start + dur >= TT_E ? '23:59' : fmtM(start + dur);
  if (isTrip(p) && p.mv.arrTime && oldUTC != null) {
    const d = planKey(p) - oldUTC, az = p.mv.arrTz || tz;
    const a = tzParts(localToUTC(p.mv.arrDate || date, p.mv.arrTime, az) + d, az);
    p.mv.arrDate = `${a.y}-${pad(a.m)}-${pad(a.d)}`; p.mv.arrTime = `${pad(a.h)}:${pad(a.mi)}`;
  }
}
function bindTable() {
  const tt = $('#tt'); if (!tt) return;
  tt.style.height = `calc(100vh - ${tt.getBoundingClientRect().top + 72}px - env(safe-area-inset-bottom, 0px))`;
  if (ui.ttScroll) { tt.scrollLeft = ui.ttScroll[0]; tt.scrollTop = ui.ttScroll[1]; }
  else { tt.scrollTop = (9 * 60 - TT_S) / 30 * TT_H - 10; const ci = ui.ttCols.findIndex(c => c.date >= todayStr()); if (ci > 0) tt.scrollLeft = ci * 132; }
  tt.addEventListener('scroll', () => ui.ttScroll = [tt.scrollLeft, tt.scrollTop], { passive: true });
  // tap: block → edit, empty slot → new plan there
  tt.addEventListener('click', e => {
    if (ui.ttDragged) { ui.ttDragged = false; return; }
    const blk = e.target.closest('.blk');
    if (blk) { e.stopPropagation(); if (blk.dataset.stay) stayForm(byId('places', blk.dataset.stay)); else planForm(byId('plans', blk.dataset.id)); return; }
    const tb = e.target.closest('.tbody[data-ci]'); if (!tb) return;
    const c = ui.ttCols[+tb.dataset.ci], y = e.clientY - tb.getBoundingClientRect().top;
    planForm(null, { date: c.date, tz: c.tz, time: fmtM(TT_S + Math.max(0, Math.floor(y / TT_H)) * 30) });
  });
  if (!ui.ttEdit) return;
  $$('.blk.drag', tt).forEach(blk => blk.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    const p = byId('plans', blk.dataset.id); if (!p) return;
    const resize = e.target.classList.contains('rz');
    const y0 = e.clientY, top0 = parseFloat(blk.style.top), h0 = parseFloat(blk.style.height) + 2;
    let moved = false, auto = null;
    blk.setPointerCapture(e.pointerId); blk.classList.add('dragging');
    const onMove = ev => {
      const dy = ev.clientY - y0;
      if (Math.abs(dy) > 5 || Math.abs(ev.clientX - e.clientX) > 5) moved = true;
      if (resize) { blk.style.height = Math.max(TT_H, Math.round((h0 + dy) / TT_H) * TT_H) - 2 + 'px'; return; }
      blk.style.top = Math.min(Math.max(0, top0 + Math.round(dy / TT_H) * TT_H), (TT_N - 1) * TT_H) + 'px';
      const tb = document.elementsFromPoint(ev.clientX, ev.clientY).find(x => x.classList && x.classList.contains('tbody') && x.dataset.ci);
      if (tb && tb !== blk.parentElement) { tb.appendChild(blk); blk.style.left = '2px'; blk.style.width = 'calc(100% - 4px)'; }
      const r = tt.getBoundingClientRect(); clearInterval(auto);
      const sx = ev.clientX > r.right - 30 ? 10 : ev.clientX < r.left + 80 ? -10 : 0, sy = ev.clientY > r.bottom - 30 ? 10 : ev.clientY < r.top + 90 ? -10 : 0;
      if (sx || sy) auto = setInterval(() => { tt.scrollLeft += sx; tt.scrollTop += sy; }, 30);
    };
    const onUp = () => {
      clearInterval(auto); blk.removeEventListener('pointermove', onMove); blk.removeEventListener('pointerup', onUp); blk.removeEventListener('pointercancel', onUp);
      blk.classList.remove('dragging');
      ui.ttDragged = true; setTimeout(() => ui.ttDragged = false, 80);
      if (!moved) { planForm(p); return; }
      pushUndo();
      const start = TT_S + Math.round(parseFloat(blk.style.top) / TT_H) * 30;
      if (resize) { const e2 = toMin(p.time) + Math.round((parseFloat(blk.style.height) + 2) / TT_H) * 30; p.end = e2 >= TT_E ? '23:59' : fmtM(e2); }
      else {
        const c = ui.ttCols[+blk.parentElement.dataset.ci], od = blk.dataset.d;
        if (od && p.rep) { const dd = diffDays(od, c.date); p.rep.until = addDays(p.rep.until, dd); shiftPlan(p, addDays(p.date, dd), c.tz, start); }
        else shiftPlan(p, c.date, c.tz, start);
      }
      save(); render(); if (map) updateRoute();
      toast(resize ? `${p.time}–${p.end}` : `${fmtD(p.date)} ${p.time} ${TZS[tzOf(p)].s}로 옮겼어요`);
    };
    blk.addEventListener('pointermove', onMove); blk.addEventListener('pointerup', onUp); blk.addEventListener('pointercancel', onUp);
  }));
}

/* ============ PLACES ============ */
function vPlace() {
  const spots = S.places.filter(x => !isHub(x) && !isStay(x)), hubs = S.places.filter(isHub), nStay = S.places.filter(isStay).length;
  let h = hd('장소', `<button class="ib" data-a="tab" data-k="map">${ico('globe')}</button>`);
  h += `<div class="sec" style="margin-top:0"><div class="seg">${[['spot', `가볼 곳 ${spots.length}`], ['stay', `숙소 ${nStay}`], ['hub', `공항·정류장 ${hubs.length}`]].map(([k, n]) => `<button class="${(ui.placeView || 'spot') === k ? 'on' : ''}" data-a="pview" data-k="${k}">${n}</button>`).join('')}</div></div>`;
  if (ui.placeView === 'stay') return h + vStays();
  if (ui.placeView === 'hub') {
    const groups = Object.keys(HUBK).map(k => [k, hubs.filter(x => hubKind(x) === k).sort((a, b) => a.name.localeCompare(b.name))]).filter(g => g[1].length);
    if (!hubs.length) return h + `<div class="sec"><div class="list">${empty('공항·정류장이 없어요', '인천공항, SFO, 플릭스버스 정류장처럼<br>타고 내리는 곳을 모아두면 일정에서 골라 쓸 수 있어요')}</div></div>` + fab('hub-add');
    for (const [k, l] of groups) {
      h += `<div class="lbl">${HUBK[k].n}</div><div class="sec" style="margin-top:0"><div class="list">${l.map(x => {
        const n = S.plans.filter(p => p.mv && (p.mv.from === x.id || p.mv.to === x.id)).length;
        return `<div class="li" data-a="hub-edit" data-id="${x.id}"><div class="ico" style="background:${CATS[x.cat].c}">${ico(HUBK[k].i)}</div>
        <div class="m"><div class="t">${x.code && !x.name.toUpperCase().includes(x.code) ? `<span style="font-family:ui-monospace,monospace;margin-right:6px">${esc(x.code)}</span>` : ''}${esc(x.name)}</div><div class="d">${[TZS[x.tz] ? TZS[x.tz].n + ' ' + TZS[x.tz].s : '', x.lat === '' || x.lat == null ? '위치 없음' : '', n ? `교통편 ${n}개` : '', x.address].filter(Boolean).map(esc).join(' · ')}</div></div><span class="chev">${ico('chev', 'i s')}</span></div>`;
      }).join('')}</div></div>`;
    }
    return h + fab('hub-add');
  }
  const cats = Object.keys(CATS).filter(k => spots.some(p => p.cat === k));
  if (ui.placeCat !== 'all' && !cats.includes(ui.placeCat)) ui.placeCat = 'all';
  h += `<div class="chips"><button class="chip ${ui.placeCat === 'all' ? 'on' : ''}" data-a="pcat" data-k="all">전체 ${spots.length}</button>${cats.map(k => `<button class="chip ${ui.placeCat === k ? 'on' : ''}" data-a="pcat" data-k="${k}"><span class="dot" style="background:${CATS[k].c}"></span>${CATS[k].n} ${spots.filter(p => p.cat === k).length}</button>`).join('')}</div>`;
  h += `<div class="sec"><div class="seg">${[['all', '전체'], ...Object.entries(STATUS).map(([k, v]) => [k, v.n])].map(([k, n]) => `<button class="${ui.placeStatus === k ? 'on' : ''}" data-a="pstat" data-k="${k}">${n}</button>`).join('')}</div></div>`;
  const list = spots.filter(p => (ui.placeCat === 'all' || p.cat === ui.placeCat) && (ui.placeStatus === 'all' || p.status === ui.placeStatus))
    .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || a.name.localeCompare(b.name));
  h += `<div class="sec">${list.length ? `<div class="list">${list.map(placeLi).join('')}</div>` : `<div class="list">${empty('저장한 장소가 없어요', '가고 싶은 식당, 묵을 숙소를 모아두면<br>지도에서 한눈에 볼 수 있어요')}</div>`}</div>`;
  return h + fab('place-add');
}
function placeLi(p) {
  const st = stOf(p);
  const sub = [p.date ? fmtD(p.date) : '', p.address || p.city || '', p.memo].filter(Boolean).join(' · ');
  const nph = S.photos.filter(x => x.placeId === p.id).length;
  return `<div class="li" data-a="place-open" data-id="${p.id}">${catIco(p.cat)}
    <div class="m"><div class="t">${esc(p.name)}</div><div class="d">${st ? tag(st.n, st.c) + ' ' : ''}${esc(sub)}</div></div>
    ${nph ? `<span class="sub">${ico('image', 'i s')}</span>` : ''}<span class="chev">${ico('chev', 'i s')}</span></div>`;
}
function placeDetail(id) {
  if (isStay(byId('places', id))) return stayForm(byId('places', id));
  const p = byId('places', id); if (!p) return;
  const st = stOf(p), c = CATS[p.cat] || CATS.etc;
  const phs = S.photos.filter(x => x.placeId === p.id);
  const plans = S.plans.filter(x => x.placeId === p.id).sort(planSort);
  const exps = S.expenses.filter(x => x.placeId === p.id);
  const spent = exps.reduce((a, e) => a + toKRW(num(e.amount), e.cur), 0);
  sheet({
    title: p.name,
    body: `<div class="row" style="gap:6px;margin-top:2px">${tag(c.n, c.c)}${st ? tag(st.n, st.c) : ''}${p.rating ? tag('★'.repeat(p.rating), '#F5A623') : ''}</div>
      ${p.address ? `<div class="f"><label>주소</label><div class="row"><div style="flex:1;line-height:1.45">${esc(p.address)}</div><button class="ib" style="color:var(--t3)" data-a="copy" data-t="${esc(p.address)}">${ico('copy', 'i s')}</button></div></div>` : ''}
      ${p.date ? `<div class="f"><label>날짜</label>${fmtD(p.date)}</div>` : ''}
      ${p.memo ? `<div class="f"><label>메모</label><div style="white-space:pre-wrap;line-height:1.5">${esc(p.memo)}</div></div>` : ''}
      ${p.url ? `<div class="f"><label>링크</label><button style="color:var(--blue);text-align:left;word-break:break-all" data-a="url" data-u="${esc(p.url)}">${esc(p.url)}</button></div>` : ''}
      <div class="f"><label>상태</label><div class="seg">${Object.entries(PSTATUS()).map(([k, v]) => `<button class="${(STATUS[p.status] ? p.status : 'none') === k ? 'on' : ''}" data-a="place-status" data-id="${p.id}" data-k="${k}">${v.n}</button>`).join('')}</div></div>
      ${plans.length ? `<div class="f"><label>연결된 일정</label>${plans.map(x => `<div style="padding:4px 0">${x.date ? fmtDs(x.date) + ' ' : ''}${esc(x.title)}</div>`).join('')}</div>` : ''}
      ${exps.length ? `<div class="f"><label>여기서 쓴 돈</label>${fmtKRW(spent)}</div>` : ''}
      ${phs.length ? `<div class="f"><label>사진 ${phs.length}</label><div class="thumbs">${phs.map(x => `<img data-thumb="${x.id}" data-a="photo-open" data-id="${x.id}" data-place="${p.id}">`).join('')}</div></div>` : ''}
      <div class="btns">${p.lat !== '' && p.lat != null ? `<button class="btn" data-a="place-onmap" data-id="${p.id}">${ico('globe', 'i s')}지도</button>` : ''}<button class="btn" data-a="url" data-u="${esc(gdir(p))}">${ico('nav', 'i s')}길찾기</button><button class="btn" data-a="url" data-u="${esc(gmaps(p))}">구글맵</button></div>`,
    foot: `<button class="btn big red" data-a="place-del" data-id="${p.id}" style="flex:0 0 90px">삭제</button><button class="btn big pri" data-a="place-edit" data-id="${p.id}">수정</button>`,
  });
}
let pending = null; // place draft waiting for a map tap
function placeForm(draft, isNew) {
  const p = draft ? { ...draft } : { id: uid(), name: '', cat: 'food', status: 'want', lat: '', lng: '', address: '', memo: '', date: '', url: '', rating: 0 };
  if (isNew === undefined) isNew = !S.places.find(x => x.id === p.id);
  const hasLoc = p.lat !== '' && p.lat != null;
  sheet({
    title: isNew ? '장소 추가' : '장소 수정',
    body: `<div class="f"><label>이름</label><input class="in" id="fName" value="${esc(p.name)}" placeholder="예: In-N-Out Burger"></div>
      <div class="f"><label>위치 찾기</label><div class="row"><input class="in" id="fLoc" placeholder="이름이나 주소로 검색" enterkeyhint="search" style="flex:1"><button class="btn" style="flex:0 0 52px;height:52px" data-a="loc-search">${ico('search', 'i s')}</button></div>
        <div id="fLocRes"></div>
        <div class="coord" id="fCoord">${hasLoc ? `${ico('pin', 'i s')} 위치 저장됨 (${(+p.lat).toFixed(4)}, ${(+p.lng).toFixed(4)})` : '위치가 없으면 지도에 안 보여요'}</div>
        <div class="btns" style="margin-top:8px"><button class="btn" data-a="loc-pin">${ico('globe', 'i s')}지도에서 찍기</button><button class="btn" data-a="loc-me">${ico('nav', 'i s')}현재 위치</button></div></div>
      <div class="f"><label>종류</label>${pick('fCat', Object.fromEntries(Object.entries(PCATS).filter(([k]) => !['airport', 'move'].includes(k) || k === p.cat)), p.cat)}</div>
      <div class="f"><label>상태 (선택)</label>${pick('fStat', PSTATUS(), STATUS[p.status] ? p.status : 'none')}</div>
      <div class="f"><label>주소</label><input class="in" id="fAddr" value="${esc(p.address)}"></div>
      <div class="f"><label>갈 날짜</label><input class="in" type="date" id="fDate" value="${esc(p.date)}"></div>
      <div class="f"><label>별점 (다녀온 뒤)</label><div class="pick" id="fRate">${[1, 2, 3, 4, 5].map(n => `<button data-a="rate" data-n="${n}" class="${p.rating >= n ? 'on' : ''}">★</button>`).join('')}</div></div>
      <div class="f"><label>링크</label><input class="in" id="fUrl" value="${esc(p.url)}" placeholder="구글맵, 예약 페이지 등" inputmode="url"></div>
      <div class="f"><label>메모</label><textarea class="in" id="fMemo" placeholder="추천 메뉴, 가격대, 체크인 시간 등">${esc(p.memo)}</textarea></div>`,
    foot: `<button class="btn big pri" data-a="sheet-ok">저장</button>`,
    mount: () => {
      $('#fLoc').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); locSearch(); } });
      ui.draft = p;
    },
    ok: () => {
      const name = $('#fName').value.trim(); if (!name) { toast('이름을 입력해주세요'); return false; }
      Object.assign(p, collectPlace());
      p.name = name;
      upsert('places', p); toast(isNew ? '장소를 저장했어요' : '저장했어요');
      if (map) drawMarkers();
    },
  });
}
function collectPlace() {
  const p = ui.draft;
  return Object.assign(p, {
    name: $('#fName').value.trim(), cat: pickVal('fCat'), status: pickVal('fStat'), address: $('#fAddr').value.trim(),
    date: $('#fDate').value, url: $('#fUrl').value.trim(), memo: $('#fMemo').value.trim(),
    rating: $$('#fRate button.on').length,
  });
}
function setDraftLoc(lat, lng, addr, name) {
  const p = ui.draft; if (!p) return;
  p.lat = +(+lat).toFixed(6); p.lng = +(+lng).toFixed(6);
  $('#fCoord').innerHTML = `${ico('pin', 'i s')} 위치 저장됨 (${p.lat.toFixed(4)}, ${p.lng.toFixed(4)})`;
  if (addr && !$('#fAddr').value) $('#fAddr').value = addr;
  if (name && !$('#fName').value) $('#fName').value = name;
}
/* geocoding via Photon (OpenStreetMap) */
function photonLabel(pr) { return [pr.housenumber && pr.street ? pr.housenumber + ' ' + pr.street : pr.street, pr.city || pr.county, pr.state, pr.country].filter(Boolean).join(', '); }
async function photon(q, near) {
  let u = `https://photon.komoot.io/api/?limit=7&q=${encodeURIComponent(q)}`;
  if (near) u += `&lat=${near.lat}&lon=${near.lng}`;
  const r = await fetch(u); if (!r.ok) throw new Error('geo');
  const j = await r.json();
  return j.features.map(f => ({ name: f.properties.name || photonLabel(f.properties), addr: photonLabel(f.properties), lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] }));
}
async function reverseGeo(lat, lng) {
  try { const r = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}`); const j = await r.json(); const f = j.features[0]; return f ? photonLabel(f.properties) : ''; } catch (e) { return ''; }
}
const searchNear = () => { const t = S.places.find(p => p.lat !== '' && p.lat != null); return map ? { lat: map.getCenter().lat, lng: map.getCenter().lng } : t ? { lat: t.lat, lng: t.lng } : { lat: 36.1, lng: -115.2 }; };
let locRes = [];
async function locSearch() {
  const q = $('#fLoc').value.trim() || $('#fName').value.trim(); if (!q) return;
  const box = $('#fLocRes'); box.innerHTML = '<div class="coord">찾는 중…</div>';
  try {
    locRes = await photon(q, searchNear());
    box.innerHTML = locRes.length ? `<div class="sres">${locRes.map((r, i) => `<div class="li" data-a="loc-pick" data-i="${i}"><div class="m"><div class="t" style="font-size:15px">${esc(r.name)}</div><div class="d">${esc(r.addr)}</div></div></div>`).join('')}</div>` : '<div class="coord">결과가 없어요. 영어로 검색해보세요</div>';
  } catch (e) { box.innerHTML = '<div class="coord">인터넷 연결이 필요해요</div>'; }
}

/* ============ MONEY ============ */
const ECO = Object.fromEntries(Object.entries(ECATS).map(([k, n]) => [k, { n, c: CATS[k].c, i: CATS[k].i }]));
const budgetTotal = () => S.budget.length ? S.budget.reduce((a, b) => a + toKRW(num(b.amount), b.cur), 0) : num(S.settings.budget);
const BUD_TEMPLATE = [
  ['flight', '왕복 항공권'], ['flight', '캐나다 이동 항공권'], ['etc', 'ESTA·여행자보험'],
  ['stay', 'LA 숙소'], ['stay', '라스베이거스 숙소'], ['move', 'LA → 라스베이거스 버스'],
  ['move', '현지 교통 (우버·버스)'], ['food', '식비'], ['see', '관광·입장료'], ['shop', '쇼핑·기념품'], ['etc', '예비비'],
];
function vBudget() {
  const B = budgetTotal();
  const spent = S.expenses.reduce((a, e) => a + toKRW(num(e.amount), e.cur), 0);
  let h = `<div class="sec"><div class="card"><div class="sub">총 예산</div><div class="money-big">${fmtKRW(B)}</div>
    <div class="sub" style="margin-top:4px">${S.budget.length ? `${S.budget.length}개 항목 합계 · 결제 완료 ${S.budget.filter(b => b.paid).length}개` : '항목을 넣으면 자동으로 합산돼요'}</div>
    ${B > 0 ? `<div class="bar"><i style="width:${Math.min(100, spent / B * 100)}%;background:${spent > B ? 'var(--red)' : 'var(--blue)'}"></i></div>
    <div class="row" style="justify-content:space-between;margin-top:10px;font-size:14px"><span class="sub">지금까지 쓴 돈 ${fmtKRW(spent)}</span><b style="color:${spent > B ? 'var(--red)' : 'var(--t1)'}">${spent > B ? fmtKRW(spent - B) + ' 초과' : fmtKRW(B - spent) + ' 남음'}</b></div>` : ''}
  </div></div>`;
  if (!S.budget.length) return h + `<div class="sec"><div class="list">${empty('예산 항목이 없어요', '항공권, 숙소, 식비처럼 항목별로 금액을 넣으면<br>실제 지출과 비교해줘요')}<div style="padding:0 18px 18px"><button class="btn pri" style="width:100%" data-a="bud-template">자주 쓰는 항목으로 시작하기</button></div></div></div>` + fab('bud-add');
  // per category: planned vs spent
  const plan = {}, act = {};
  S.budget.forEach(b => plan[b.cat] = (plan[b.cat] || 0) + toKRW(num(b.amount), b.cur));
  S.expenses.forEach(e => act[e.cat] = (act[e.cat] || 0) + toKRW(num(e.amount), e.cur));
  const keys = Object.keys(ECATS).filter(k => plan[k] || act[k]);
  h += `<div class="lbl">분류별 예산 vs 실제</div><div class="sec" style="margin-top:0"><div class="card" style="padding:18px">${keys.map(k => {
    const pl = plan[k] || 0, ac = act[k] || 0, over = ac > pl;
    return `<div style="margin-bottom:14px"><div class="row" style="font-size:14px"><span class="dot" style="background:${CATS[k].c}"></span><span style="flex:1;font-weight:600">${ECATS[k]}</span><span class="sub" style="color:${over ? 'var(--red)' : ''}">${fmtShortKRW(ac)}</span><span class="sub">&nbsp;/ ${fmtShortKRW(pl)}</span></div>
      <div class="bar" style="height:6px;margin-top:7px"><i style="width:${pl ? Math.min(100, ac / pl * 100) : (ac ? 100 : 0)}%;background:${over ? 'var(--red)' : CATS[k].c}"></i></div></div>`;
  }).join('')}<div class="sub" style="margin-top:-2px">쓴 돈 / 예산 · 빨간색은 예산 초과</div></div></div>`;
  const groups = {};
  S.budget.forEach(b => (groups[b.cat] ||= []).push(b));
  for (const k of Object.keys(ECATS).filter(k => groups[k])) {
    const sum = groups[k].reduce((a, b) => a + toKRW(num(b.amount), b.cur), 0);
    h += `<div class="day"><span class="n">${ECATS[k]}</span><span class="s" style="margin-left:auto">${fmtKRW(sum)}</span></div>
      <div class="sec" style="margin-top:0"><div class="list">${groups[k].map(b => `<div class="li" data-a="bud-edit" data-id="${b.id}">${catIco(b.cat)}
        <div class="m"><div class="t">${esc(b.title)}</div><div class="d">${b.paid ? tag('결제 완료', '#00B386') + ' ' : ''}${esc(b.memo || '')}</div></div>
        <div>${num(b.amount) ? `<div class="r">${fmtCur(num(b.amount), b.cur)}</div>${b.cur !== 'KRW' ? `<div class="d" style="text-align:right;font-size:12px;color:var(--t3);margin-top:2px">${fmtKRW(toKRW(num(b.amount), b.cur))}</div>` : ''}` : '<div class="r" style="color:var(--blue)">금액 입력</div>'}</div></div>`).join('')}</div></div>`;
  }
  return h + fab('bud-add');
}
function budForm(b) {
  const isNew = !b;
  b = b ? { ...b } : { id: uid(), title: '', cat: 'food', amount: '', cur: 'KRW', memo: '', paid: false };
  sheet({
    title: isNew ? '예산 항목 추가' : '예산 항목',
    body: `<div class="f"><label>항목</label><input class="in" id="fTitle" value="${esc(b.title)}" placeholder="예: 라스베이거스 숙소 5박"></div>
      <div class="f"><label>예상 금액</label><input class="in amt" id="fAmt" inputmode="decimal" placeholder="0" value="${esc(b.amount)}"><div class="coord" id="fKRW"></div></div>
      <div class="f">${pick('fCur', curPick(b.cur), b.cur)}</div>
      <div class="f"><label>분류</label>${pick('fCat', ECO, b.cat)}</div>
      <div class="f"><label>결제</label>${pick('fPaid', { no: { n: '아직' }, yes: { n: '결제 완료' } }, b.paid ? 'yes' : 'no')}</div>
      <div class="f"><label>메모</label><input class="in" id="fMemo" value="${esc(b.memo)}" placeholder="예: 1박 $90 × 5박"></div>
      ${isNew ? '' : `<button class="btn" style="width:100%;margin-top:18px" data-a="bud-toexp" data-id="${b.id}">${ico('wallet', 'i s')}결제했으면 지출로 기록</button>`}`,
    foot: `${isNew ? '' : `<button class="btn big red" data-a="bud-del" data-id="${b.id}" style="flex:0 0 90px">삭제</button>`}<button class="btn big pri" data-a="sheet-ok">저장</button>`,
    mount: () => {
      const upd = () => { const a = num($('#fAmt').value), c = pickVal('fCur'); $('#fKRW').textContent = a && c !== 'KRW' ? '≈ ' + fmtKRW(toKRW(a, c)) : ''; };
      $('#fAmt').addEventListener('input', upd); $('#fCur').addEventListener('click', () => setTimeout(upd)); upd();
    },
    ok: () => {
      const title = $('#fTitle').value.trim(); if (!title) { toast('항목 이름을 입력해주세요'); return false; }
      Object.assign(b, { title, amount: num($('#fAmt').value), cur: pickVal('fCur'), cat: pickVal('fCat'), paid: pickVal('fPaid') === 'yes', memo: $('#fMemo').value.trim() });
      upsert('budget', b); toast('저장했어요');
    },
  });
}
function vMoney() {
  const st = S.settings;
  let h = hd('경비') + `<div class="sec" style="margin-top:0"><div class="seg">${[['spent', '쓴 돈'], ['plan', '예산 짜기']].map(([k, n]) => `<button class="${(ui.moneyView || 'spent') === k ? 'on' : ''}" data-a="mview" data-k="${k}">${n}</button>`).join('')}</div></div>`;
  if (ui.moneyView === 'plan') return h + vBudget();
  const BT = budgetTotal();
  const total = S.expenses.reduce((a, e) => a + toKRW(num(e.amount), e.cur), 0);
  const byCur = {}; S.expenses.forEach(e => byCur[e.cur] = (byCur[e.cur] || 0) + num(e.amount));
  const byCat = {}; S.expenses.forEach(e => byCat[e.cat] = (byCat[e.cat] || 0) + toKRW(num(e.amount), e.cur));
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const card = S.expenses.filter(e => e.pay !== 'cash').reduce((a, e) => a + toKRW(num(e.amount), e.cur), 0);
  h += `<div class="sec"><div class="card"><div class="sub">총 지출</div><div class="money-big">${fmtKRW(total)}</div>
    <div class="sub" style="margin-top:4px">${Object.entries(byCur).map(([c, v]) => fmtCur(Math.round(v * 100) / 100, c)).join(' + ') || '아직 기록이 없어요'}</div>
    ${BT > 0 ? `<div class="bar"><i style="width:${Math.min(100, total / BT * 100)}%;background:${total > BT ? 'var(--red)' : 'var(--blue)'}"></i></div><div class="sub" style="margin-top:8px">예산 ${fmtKRW(BT)} 중 ${Math.round(total / BT * 100)}% · ${total > BT ? fmtKRW(total - BT) + ' 초과' : fmtKRW(BT - total) + ' 남음'}</div>` : ''}
    ${cats.length ? `<div class="bar">${cats.map(([k, v]) => `<i style="width:${v / total * 100}%;background:${(CATS[k] || CATS.etc).c}"></i>`).join('')}</div>
    <div class="legend">${cats.map(([k, v]) => `<div class="row"><span class="dot" style="background:${(CATS[k] || CATS.etc).c}"></span><span class="x">${ECATS[k] || '기타'}</span><b>${fmtKRW(v)}</b><span class="p">${Math.round(v / total * 100)}%</span></div>`).join('')}</div>
    <div class="sub" style="margin-top:14px">카드 ${fmtKRW(card)} · 현금 ${fmtKRW(total - card)} <br>환율 ${(st.curs || []).map(c => `${curSym(c).trim()}1=${num(st.rates[c]).toLocaleString()}원`).join(' · ')}</div>` : ''}
  </div></div>`;
  // tip calculator
  h += `<div class="sec"><div class="card" style="padding:16px 18px">
    <button class="row" data-a="tip-toggle" style="width:100%"><div class="ico" style="background:#F5A623;width:36px;height:36px;border-radius:11px">${ico('tip')}</div><div style="flex:1;text-align:left;font-weight:600">팁 계산기</div><span class="chev">${ico(ui.tipOpen ? 'up' : 'down', 'i s')}</span></button>
    ${ui.tipOpen ? `<div class="f"><input class="in amt" id="tipBill" inputmode="decimal" placeholder="${curSym(tipCur()).trim()} 계산서 금액" value="${esc(ui.tipBill || '')}"></div>
      <div class="f"><div class="seg" id="tipPct">${[15, 18, 20, 22].map(p => `<button class="${(ui.tipPct || 18) === p ? 'on' : ''}" data-a="tip-pct" data-p="${p}">${p}%</button>`).join('')}</div></div>
      <div id="tipOut"></div>` : ''}
  </div></div>`;
  if (!S.expenses.length) return h + `<div class="sec"><div class="list">${empty('지출 기록이 없어요', '+ 버튼으로 쓴 돈을 기록하면<br>원화로 자동 환산돼요')}</div></div>` + fab('exp-add');
  const groups = {};
  [...S.expenses].sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.id.localeCompare(a.id)).forEach(e => (groups[e.date || ''] ||= []).push(e));
  for (const [d, arr] of Object.entries(groups)) {
    const sum = arr.reduce((a, e) => a + toKRW(num(e.amount), e.cur), 0);
    h += `<div class="day"><span class="n">${fmtD(d)}</span><span class="s" style="margin-left:auto">${fmtKRW(sum)}</span></div>
      <div class="sec" style="margin-top:0"><div class="list">${arr.map(e => {
      const pl = e.placeId ? byId('places', e.placeId) : null;
      return `<div class="li" data-a="exp-edit" data-id="${e.id}">${catIco(e.cat)}<div class="m"><div class="t">${esc(e.memo || ECATS[e.cat] || '지출')}</div><div class="d">${[ECATS[e.cat], e.pay === 'cash' ? '현금' : '카드', pl ? pl.name : ''].filter(Boolean).map(esc).join(' · ')}</div></div>
      <div><div class="r">${fmtCur(num(e.amount), e.cur)}</div>${e.cur !== 'KRW' ? `<div class="d" style="text-align:right;font-size:12px;color:var(--t3);margin-top:2px">${fmtKRW(toKRW(num(e.amount), e.cur))}</div>` : ''}</div></div>`;
    }).join('')}</div></div>`;
  }
  return h + fab('exp-add');
}
function tipCalc() {
  const el = $('#tipOut'); if (!el) return;
  const b = num($('#tipBill').value); ui.tipBill = $('#tipBill').value;
  const p = ui.tipPct || 18, tip = Math.round(b * p) / 100, tot = Math.round((b + tip) * 100) / 100;
  el.innerHTML = b ? `<div class="f"><div class="row" style="justify-content:space-between"><span class="sub">팁 ${p}%</span><b>${fmtCur(tip, tipCur())}</b></div>
    <div class="row" style="justify-content:space-between;margin-top:8px"><span class="sub">합계</span><b style="font-size:20px">${fmtCur(tot, tipCur())}</b></div>
    <div class="row" style="justify-content:space-between;margin-top:4px"><span class="sub"></span><span class="sub">${fmtKRW(toKRW(tot, tipCur()))}</span></div>
    <button class="btn pri" style="width:100%;margin-top:14px" data-a="tip-add" data-v="${tot}">이 금액 경비로 기록</button></div>` : '';
}
function expForm(e, preset) {
  const isNew = !e;
  e = e ? { ...e } : Object.assign({ id: uid(), date: todayStr(), amount: '', cur: S.settings.cur || 'USD', cat: 'food', pay: 'card', memo: '', placeId: '' }, preset || {});
  sheet({
    title: isNew ? '지출 기록' : '지출 수정',
    body: `<div class="f"><input class="in amt" id="fAmt" inputmode="decimal" placeholder="0" value="${esc(e.amount)}"><div class="coord" id="fKRW"></div></div>
      <div class="f">${pick('fCur', curPick(e.cur), e.cur)}</div>
      <div class="f"><label>분류</label>${pick('fCat', ECO, e.cat)}</div>
      <div class="f"><label>결제</label>${pick('fPay', { card: { n: '카드' }, cash: { n: '현금' } }, e.pay)}</div>
      <div class="f"><label>내용</label><input class="in" id="fMemo" value="${esc(e.memo)}" placeholder="예: 인앤아웃 더블더블"></div>
      <div class="f two"><div><label>날짜</label><input class="in" type="date" id="fDate" value="${esc(e.date)}"></div>
      <div><label>장소</label><select class="in" id="fPlace"><option value="">없음</option>${S.places.map(x => `<option value="${x.id}" ${x.id === e.placeId ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div></div>`,
    foot: `${isNew ? '' : `<button class="btn big red" data-a="exp-del" data-id="${e.id}" style="flex:0 0 90px">삭제</button>`}<button class="btn big pri" data-a="sheet-ok">저장</button>`,
    mount: () => {
      const upd = () => { const a = num($('#fAmt').value), c = pickVal('fCur'); $('#fKRW').textContent = a && c !== 'KRW' ? '≈ ' + fmtKRW(toKRW(a, c)) : ''; };
      $('#fAmt').addEventListener('input', upd); $('#fCur').addEventListener('click', () => setTimeout(upd)); upd();
      if (isNew && !preset) setTimeout(() => $('#fAmt').focus(), 300);
    },
    ok: () => {
      const a = num($('#fAmt').value); if (!a) { toast('금액을 입력해주세요'); return false; }
      Object.assign(e, { amount: a, cur: pickVal('fCur'), cat: pickVal('fCat'), pay: pickVal('fPay'), memo: $('#fMemo').value.trim(), date: $('#fDate').value, placeId: $('#fPlace').value });
      S.settings.cur = e.cur;
      upsert('expenses', e); toast(isNew ? '기록했어요' : '저장했어요');
    },
  });
}

/* ============ PHOTOS ============ */
function photoSorted() { return [...S.photos].sort((a, b) => (a.date || '').localeCompare(b.date || '') || a.id.localeCompare(b.id)); }
function vPhoto() {
  let h = hd('사진', `<span class="sub" style="margin-right:6px">${S.photos.length}장</span>`);
  if (!S.photos.length) return h + `<div class="sec"><div class="list">${empty('사진이 없어요', '+ 버튼으로 갤러리에서 여러 장 한 번에 올릴 수 있어요.<br>장소와 연결하면 지도에서도 볼 수 있어요')}</div></div>` + fab('photo-add');
  const groups = {};
  photoSorted().reverse().forEach(p => (groups[p.date || ''] ||= []).push(p));
  for (const [d, arr] of Object.entries(groups)) {
    const dn = d ? dayNum(d) : null;
    h += `<div class="day"><span class="n">${fmtD(d)}</span>${dn && dn > 0 ? `<span class="s">Day ${dn}</span>` : ''}<span class="s" style="margin-left:auto">${arr.length}</span></div>
      <div class="pgrid">${arr.map(p => `<div><img data-thumb="${p.id}" data-a="photo-open" data-id="${p.id}"></div>`).join('')}</div>`;
  }
  return h + fab('photo-add');
}
let fileTarget = null;
function pickFiles(target) { fileTarget = target; const f = $('#fileIn'); f.value = ''; f.click(); }
async function onFiles(files) {
  files = [...files]; if (!files.length) return;
  const tgt = fileTarget; fileTarget = null;
  toast(`${files.length}장 올리는 중…`);
  let ok = 0;
  for (const f of files) {
    try {
      const id = await storeImage(f);
      if (tgt && tgt.kind === 'book') { tgt.draft.imgs.push(id); tgt.fresh.push(id); }
      else if (tgt && tgt.kind === 'map') S.maps.push({ id, title: (f.name || '').replace(/\.[^.]+$/, '').slice(0, 30) || `지도 ${S.maps.length + 1}`, memo: '' });
      else S.photos.push({ id, date: (tgt && tgt.date) || (f.lastModified ? dstr(new Date(f.lastModified)) : todayStr()), caption: '', placeId: (tgt && tgt.placeId) || '' });
      ok++;
    } catch (e) { }
  }
  save();
  if (tgt && tgt.kind === 'book') { renderBookImgs(tgt.draft); }
  else if (tgt && tgt.kind === 'map') refreshMapImgs();
  else render();
  toast(ok === files.length ? `${ok}장 추가했어요` : `${ok}장 추가 · ${files.length - ok}장은 열 수 없는 형식이에요`);
}
function mapImgsHTML() {
  if (!S.maps.length) return empty('넣은 지도가 없어요', '구글맵 캡처, CES 부스 배치도, 지하철 노선도처럼<br>인터넷 없이도 볼 지도를 넣어두세요');
  return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${S.maps.map(m => `<button data-a="mapimg-open" data-id="${m.id}" style="text-align:left"><img data-thumb="${m.id}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:16px;background:var(--line);display:block"><div style="font-size:14px;font-weight:600;margin-top:7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.title)}</div></button>`).join('')}</div>`;
}
function mapImgsSheet() {
  sheet({
    title: '내 지도',
    body: `<div class="sub" style="margin-bottom:14px">오프라인에서도 볼 수 있어요. 두 손가락으로 확대돼요</div><div id="mapImgs">${mapImgsHTML()}</div>`,
    foot: `<button class="btn big pri" data-a="mapimg-add">${ico('plus', 'i s')}지도 사진 넣기</button>`,
  });
}
function refreshMapImgs() { const el = $('#mapImgs'); if (el) { el.innerHTML = mapImgsHTML(); hydrate(el); } }
function mapImgEdit(id) {
  const m = byId('maps', id); if (!m) return;
  sheet({
    title: '지도 이름',
    body: `<div class="f"><input class="in" id="fTitle" value="${esc(m.title)}"></div><div class="f"><label>메모</label><textarea class="in" id="fMemo">${esc(m.memo || '')}</textarea></div>`,
    foot: `<button class="btn big pri" data-a="sheet-ok">저장</button>`,
    ok: () => { m.title = $('#fTitle').value.trim() || m.title; m.memo = $('#fMemo').value.trim(); save(); viewerShow(); refreshMapImgs(); },
  });
}
function photoEdit(id) {
  const p = byId('photos', id); if (!p) return;
  sheet({
    title: '사진 정보',
    body: `<div class="f"><label>설명</label><textarea class="in" id="fCap" placeholder="이 순간에 대해 한 줄">${esc(p.caption)}</textarea></div>
      <div class="f"><label>날짜</label><input class="in" type="date" id="fDate" value="${esc(p.date)}"></div>
      <div class="f"><label>장소 연결</label><select class="in" id="fPlace"><option value="">없음</option>${S.places.map(x => `<option value="${x.id}" ${x.id === p.placeId ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>`,
    foot: `<button class="btn big pri" data-a="sheet-ok">저장</button>`,
    ok: () => { Object.assign(p, { caption: $('#fCap').value.trim(), date: $('#fDate').value, placeId: $('#fPlace').value }); save(); viewerShow(); },
  });
}

/* ============ BOOKINGS ============ */
function vBook() {
  let h = hd('예약');
  if (!S.bookings.length) return h + `<div class="sec"><div class="list">${empty('예약이 없어요', '항공권, 플릭스버스, 숙소 확인번호와<br>캡처 화면을 한곳에 모아두세요')}</div></div>` + fab('book-add');
  const list = [...S.bookings].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || (a.time || '').localeCompare(b.time || ''));
  h += list.map(b => {
    const t = BTYPES[b.type] || BTYPES.etc;
    return `<div class="sec"><div class="card">
      <div class="row">${catIco(b.type, BTYPES)}<div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:700">${esc(b.title || t.n)}</div><div class="sub" style="margin-top:2px">${[t.n, b.date ? fmtD(b.date) : '', b.time].filter(Boolean).join(' · ')}</div></div>
      <button class="ib" style="color:var(--t3);width:36px;height:36px;display:grid;place-items:center" data-a="book-edit" data-id="${b.id}">${ico('edit', 'i s')}</button></div>
      ${b.code ? `<div class="row" style="margin-top:16px;background:var(--card2);border-radius:14px;padding:12px 14px"><div style="flex:1"><div class="sub">확인번호</div><div class="code">${esc(b.code)}</div></div><button class="btn" style="flex:0 0 auto;padding:0 14px;height:40px" data-a="copy" data-t="${esc(b.code)}">${ico('copy', 'i s')}복사</button></div>` : ''}
      ${b.address ? `<button class="row" style="margin-top:12px;width:100%;text-align:left;color:var(--t2);font-size:14px" data-a="url" data-u="${esc(gmaps({ name: b.title, address: b.address }))}">${ico('pin', 'i s')}<span style="flex:1">${esc(b.address)}</span></button>` : ''}
      ${b.memo ? `<div style="margin-top:10px;font-size:14px;color:var(--t2);white-space:pre-wrap;line-height:1.5">${esc(b.memo)}</div>` : ''}
      ${b.imgs && b.imgs.length ? `<div class="thumbs">${b.imgs.map(i => `<img data-thumb="${i}" data-a="book-img" data-id="${b.id}" data-img="${i}">`).join('')}</div>` : ''}
    </div></div>`;
  }).join('');
  return h + fab('book-add');
}
function renderBookImgs(d) {
  const el = $('#fImgs'); if (!el) return;
  el.innerHTML = d.imgs.map(i => `<div style="position:relative"><img data-thumb="${i}"><button data-a="bimg-rm" data-img="${i}" style="position:absolute;top:-6px;right:-6px;width:24px;height:24px;border-radius:50%;background:var(--t1);color:var(--bg);display:grid;place-items:center">${ico('x', 'i s')}</button></div>`).join('')
    + `<button data-a="bimg-add" style="width:64px;height:64px;border-radius:12px;background:var(--card2);display:grid;place-items:center;color:var(--t3)">${ico('cam')}</button>`;
  hydrate(el);
}
function bookForm(b) {
  const isNew = !b;
  const d = b ? { ...b, imgs: [...(b.imgs || [])] } : { id: uid(), type: 'flight', title: '', date: '', time: '', code: '', address: '', memo: '', imgs: [] };
  const ctx = { kind: 'book', draft: d, fresh: [], removed: [] };
  ui.bookCtx = ctx;
  sheet({
    title: isNew ? '예약 추가' : '예약 수정',
    body: `<div class="f"><label>종류</label>${pick('fType', BTYPES, d.type)}</div>
      <div class="f"><label>이름</label><input class="in" id="fTitle" value="${esc(d.title)}" placeholder="예: 대한항공 KE017 인천→LA"></div>
      <div class="f two"><div><label>날짜</label><input class="in" type="date" id="fDate" value="${esc(d.date)}"></div><div><label>시간</label><input class="in" type="time" id="fTime" value="${esc(d.time)}"></div></div>
      <div class="f"><label>확인번호</label><input class="in" id="fCode" value="${esc(d.code)}" placeholder="예약번호, PNR" autocapitalize="characters" style="font-family:ui-monospace,monospace;letter-spacing:1px"></div>
      <div class="f"><label>주소</label><input class="in" id="fAddr" value="${esc(d.address)}"></div>
      <div class="f"><label>메모</label><textarea class="in" id="fMemo" placeholder="체크인 시간, 좌석, 수하물 등">${esc(d.memo)}</textarea></div>
      <div class="f"><label>티켓·캡처 사진</label><div class="thumbs" id="fImgs" style="margin-top:0"></div></div>`,
    foot: `${isNew ? '' : `<button class="btn big red" data-a="book-del" data-id="${d.id}" style="flex:0 0 90px">삭제</button>`}<button class="btn big pri" data-a="sheet-ok">저장</button>`,
    mount: () => renderBookImgs(d),
    ok: () => {
      Object.assign(d, { type: pickVal('fType'), title: $('#fTitle').value.trim(), date: $('#fDate').value, time: $('#fTime').value, code: $('#fCode').value.trim(), address: $('#fAddr').value.trim(), memo: $('#fMemo').value.trim() });
      if (!d.title && !d.code) { toast('이름이나 확인번호를 입력해주세요'); return false; }
      ctx.removed.forEach(removeImage); ctx.saved = true;
      upsert('bookings', d); toast('저장했어요');
    },
    close: () => { if (!ctx.saved) ctx.fresh.forEach(removeImage); },
  });
}

/* ============ generic helpers ============ */
function pick(id, set, val) {
  return `<div class="pick" id="${id}">${Object.entries(set).map(([k, v]) => `<button data-a="pick" data-k="${k}" class="${k === val ? 'on' : ''}">${v.c ? `<span class="dot" style="background:${v.c}"></span>` : ''}${esc(v.n)}</button>`).join('')}</div>`;
}
const pickVal = id => { const b = $(`#${id} button.on`); return b ? b.dataset.k : ''; };
function upsert(arr, obj) { pushUndo(); const i = S[arr].findIndex(x => x.id === obj.id); if (i >= 0) S[arr][i] = obj; else S[arr].push(obj); save(); render(); }
function confirmSheet(msg, sub, yes, onYes) {
  sheet({ title: msg, body: `<div class="sub" style="font-size:15px;line-height:1.5;margin-top:4px">${sub}</div>`, foot: `<button class="btn big" data-a="sheet-close">취소</button><button class="btn big pri" style="background:var(--red)" data-a="sheet-ok">${yes}</button>`, ok: onYes });
}

/* ============ sheet ============ */
const sheets = [];
let zTop = 100;
function sheet(o) {
  const lay = document.createElement('div'); lay.className = 'lay';
  lay.innerHTML = `<div class="dim" data-a="sheet-close"></div><div class="sheet"><div class="grab"></div><div class="sh-h"><h2>${esc(o.title)}</h2><button class="ib" style="color:var(--t3);width:36px;height:36px;display:grid;place-items:center" data-a="sheet-close">${ico('x')}</button></div><div class="sh-b">${o.body}</div>${o.foot ? `<div class="sh-f">${o.foot}</div>` : ''}</div>`;
  lay.style.zIndex = ++zTop;
  $('#ov').appendChild(lay);
  o.el = lay; sheets.push(o);
  requestAnimationFrame(() => requestAnimationFrame(() => lay.classList.add('on')));
  hydrate(lay);
  if (o.mount) o.mount(lay);
  // swipe down to close
  const sh = $('.sheet', lay), body = $('.sh-b', lay); let y0 = null, dy = 0;
  sh.addEventListener('touchstart', e => { if (body.scrollTop <= 0 && !e.target.closest('input,textarea,select')) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
  sh.addEventListener('touchmove', e => { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 0) { sh.style.transition = 'none'; sh.style.transform = `translateY(${dy}px)`; } }, { passive: true });
  sh.addEventListener('touchend', () => { if (y0 == null) return; sh.style.transition = ''; sh.style.transform = ''; if (dy > 110) closeSheet(); y0 = null; });
}
function closeSheet(all) {
  do {
    const o = sheets.pop(); if (!o) return;
    if (o.close) o.close();
    o.el.classList.remove('on');
    setTimeout(() => o.el.remove(), 300);
  } while (all && sheets.length);
}

/* ============ settings ============ */
function settingsSheet() {
  const st = S.settings;
  const modRows = () => S.modules.map((m, i) => `<div class="li" style="padding:10px 14px"><div class="ico" style="background:${MODS[m.k].c};width:34px;height:34px;border-radius:11px">${ico(MODS[m.k].i, 'i s')}</div><div class="m"><div class="t" style="font-size:15px">${MODS[m.k].n}</div></div>
    <button class="mv" data-a="mod-mv" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''}>${ico('up', 'i s')}</button><button class="mv" data-a="mod-mv" data-i="${i}" data-d="1" ${i === S.modules.length - 1 ? 'disabled' : ''}>${ico('down', 'i s')}</button>
    <button class="sw ${m.on ? 'on' : ''}" data-a="mod-sw" data-i="${i}"></button></div>`).join('');
  sheet({
    title: '설정',
    body: `<div class="f"><label>여행 이름</label><input class="in" data-set="title" value="${esc(st.title)}"></div>
      <div class="f"><label>경로 (· 로 구분)</label><input class="in" data-set="route" value="${esc(st.route)}"></div>
      <div class="f two"><div><label>시작일</label><input class="in" type="date" data-set="start" value="${esc(st.start)}"></div><div><label>종료일</label><input class="in" type="date" data-set="end" value="${esc(st.end)}"></div></div>
      <div class="f"><label>통화·환율 (1단위 = 원)</label><div id="curList">${curRows()}</div>
        <div class="btns" style="margin-top:8px"><button class="btn" data-a="cur-addsheet">${ico('plus', 'i s')}통화 추가</button><button class="btn" data-a="cur-fetch">최신 환율 불러오기</button></div>
        <div class="coord" id="ratesAt">${st.ratesAt ? `마지막 자동 갱신 ${esc(st.ratesAt)}` : '인터넷 연결 시 버튼 한 번으로 오늘 환율이 들어가요'}</div></div>
      ${S.budget.length ? '' : `<div class="f"><label>총 예산 (원) · 경비 → 예산 짜기에서 항목별로도 짤 수 있어요</label><input class="in" inputmode="numeric" data-set="budget" value="${st.budget || ''}" placeholder="예: 2000000"></div>`}
      <div class="f"><label>기능 켜기·끄기·순서 <span style="font-weight:400">(앞의 4개가 아래 탭에 나와요)</span></label><div class="list" id="modList" style="background:var(--card2)">${modRows()}</div></div>
      <div class="f"><label>지역 · 일정표 색</label><button class="btn" style="width:100%" data-a="regions">${(S.regions || []).map(r => `<span class="dot" style="background:${r.color}"></span>`).join('')}&nbsp;지역 ${(S.regions || []).length}개 관리</button></div>
      <div class="f"><label>여행지 기본 시간대 (새 일정에 쓰여요)</label>${pick('setTz', Object.fromEntries(Object.entries(TZS).map(([k, v]) => [k, { n: `${v.n} ${v.s}` }])), st.tz)}</div>
      <div class="f"><label>화면</label><div class="seg">${[['auto', '자동'], ['light', '라이트'], ['dark', '다크']].map(([k, n]) => `<button class="${st.theme === k ? 'on' : ''}" data-a="theme" data-k="${k}">${n}</button>`).join('')}</div></div>
      <div class="f"><label>데이터</label><div class="btns" style="margin-top:0"><button class="btn" data-a="export">백업 내보내기</button><button class="btn" data-a="import">백업 불러오기</button></div>
        <div class="coord">백업 파일엔 사진이 빠져요. 사진은 폰 갤러리에 원본이 남아 있어요.</div>
        <button class="btn" style="width:100%;margin-top:10px" data-a="book-make">${ico('import', 'i s')}여행 기록 만들기 (일기·일정·사진 → 파일 하나)</button>
        <button class="btn" style="width:100%;margin-top:10px" data-a="xl-import">${ico('import', 'i s')}엑셀로 일정 가져오기</button>
        <button class="btn red" style="width:100%;margin-top:10px" data-a="reset">전체 초기화</button></div>
      <div class="coord" style="justify-content:center;margin-top:22px">지도 © OpenStreetMap · OpenFreeMap · 장소 검색 Photon</div>`,
    mount: lay => {
      lay.addEventListener('input', e => {
        const t = e.target;
        if (t.dataset.set) { S.settings[t.dataset.set] = t.dataset.set === 'budget' ? num(t.value) : t.value; save(); render(); }
        if (t.dataset.rate) { S.settings.rates[t.dataset.rate] = num(t.value); save(); render(); }
      });
      ui.modRows = modRows;
    },
  });
}
function curRows() {
  const st = S.settings;
  return `<div class="list" style="background:var(--card2)">${(st.curs || []).map(c => `<div class="li" style="padding:8px 8px 8px 14px">
    <div class="m"><div class="t" style="font-size:15px">${esc(c)} <span class="sub" style="font-weight:400">${esc(curName(c))}</span></div></div>
    <input class="in" inputmode="decimal" data-rate="${esc(c)}" value="${esc(st.rates[c] ?? '')}" placeholder="환율" style="width:110px;height:42px;text-align:right">
    <span class="sub">원</span><button class="mv" data-a="cur-rm" data-k="${esc(c)}">${ico('x', 'i s')}</button></div>`).join('') || '<div class="empty" style="padding:18px">추가한 외화가 없어요</div>'}</div>`;
}
function refreshCur() { const el = $('#curList'); if (el) el.innerHTML = curRows(); const a = $('#ratesAt'); if (a && S.settings.ratesAt) a.textContent = `마지막 자동 갱신 ${S.settings.ratesAt}`; }
async function fetchRates(quiet) {
  const codes = (S.settings.curs || []).filter(c => c !== 'KRW');
  if (!codes.length) return;
  if (!quiet) toast('환율 불러오는 중…');
  const tries = [
    async () => { const j = await (await fetch('https://open.er-api.com/v6/latest/KRW')).json(); if (j.result !== 'success') throw 0; return j.rates; },
    async () => { const j = await (await fetch('https://api.frankfurter.app/latest?from=KRW')).json(); if (!j.rates) throw 0; return j.rates; },
  ];
  for (const t of tries) {
    try {
      const r = await t(); let n = 0;
      for (const c of codes) if (r[c] > 0) { S.settings.rates[c] = +(1 / r[c]).toFixed(c === 'VND' || c === 'HUF' ? 4 : 2); n++; }
      if (!n) throw 0;
      const d = new Date(); S.settings.ratesAt = `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      save(); refreshCur(); render();
      const miss = codes.filter(c => !(r[c] > 0)), noRate = miss.filter(c => !num(S.settings.rates[c]));
      if (!quiet) toast(!miss.length ? '오늘 환율로 바꿨어요' : noRate.length ? `${noRate.join(', ')} 환율은 직접 입력해주세요` : `오늘 환율로 바꿨어요 · ${miss.join(', ')}은 입력값 유지`);
      return true;
    } catch (e) { }
  }
  if (!quiet) toast('환율을 못 불러왔어요 · 인터넷 연결을 확인해주세요');
  return false;
}
function curAddSheet() {
  const left = Object.keys(CURDB).filter(c => c !== 'KRW' && !(S.settings.curs || []).includes(c));
  sheet({
    title: '통화 추가',
    body: `<div class="pick">${left.map(c => `<button data-a="cur-add" data-k="${c}">${esc(curSym(c).trim())} ${esc(curName(c))}</button>`).join('')}</div>
      <div class="f"><label>목록에 없으면 직접</label><div class="two"><input class="in" id="cCode" placeholder="코드 (예: MYR)" maxlength="3" autocapitalize="characters"><input class="in" id="cSym" placeholder="기호 (예: RM)"></div>
      <div class="two" style="margin-top:8px"><input class="in" id="cName" placeholder="이름 (예: 말레이시아 링깃)"><input class="in" id="cRate" inputmode="decimal" placeholder="1단위 = 원"></div></div>`,
    foot: `<button class="btn big pri" data-a="cur-custom">직접 추가</button>`,
  });
}
function addCur(c) {
  S.settings.curs = S.settings.curs || [];
  if (!S.settings.curs.includes(c)) S.settings.curs.push(c);
  save(); refreshCur(); render();
}
function exportData() {
  const name = `trip-backup-${todayStr()}.json`, txt = JSON.stringify(S, null, 1);
  if (NA && NA.save) NA.save(name, txt);
  else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; a.click(); }
}
window.onLoadFile = txt => {
  try {
    const d = JSON.parse(txt); if (!d || !d.settings || !Array.isArray(d.plans)) throw 0;
    const keepPhotos = S.photos;
    S = d; load2(); if (!S.photos.length) S.photos = keepPhotos;
    save(); closeSheet(true); applyTheme(); render(); if (map) drawMarkers(); toast('불러왔어요');
  } catch (e) { toast('백업 파일이 아니에요'); }
};
function load2() { localStorage.setItem(KEY, JSON.stringify(S)); load(); }
function importData() {
  if (NA && NA.load) return NA.load();
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
  i.onchange = () => { const f = i.files[0]; if (f) f.text().then(window.onLoadFile); }; i.click();
}

/* ============ MAP ============ */
let map = null, markers = [], meMarker = null, tmpMarker = null, pinMode = false, mapStyleKind = '';
const ONLINE_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
let onlineStyleCache = null;
function localStyle() {
  const dark = document.documentElement.dataset.theme === 'dark';
  return {
    version: 8, projection: { type: 'globe' },
    sources: { w: { type: 'geojson', data: window.WORLD } },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': dark ? '#132235' : '#BFDCF5' } },
      { id: 'land', type: 'fill', source: 'w', paint: { 'fill-color': dark ? '#2A2F38' : '#F5F2EA' } },
      { id: 'bd', type: 'line', source: 'w', paint: { 'line-color': dark ? '#4A505C' : '#CFC6B5', 'line-width': 0.7 } },
    ],
    sky: { 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0] },
  };
}
async function getOnlineStyle() {
  if (onlineStyleCache) return onlineStyleCache;
  if (!navigator.onLine) throw new Error('offline');
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 7000);
  try {
    const r = await fetch(ONLINE_STYLE, { signal: ctl.signal }); if (!r.ok) throw new Error('style');
    const s = await r.json();
    s.projection = { type: 'globe' };
    s.sky = { 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0] };
    // prefer Korean labels where OSM has them
    s.layers.forEach(l => { if (l.layout && l.layout['text-field'] && l.type === 'symbol' && /place|country|state|city|town/.test(l.id)) l.layout['text-field'] = ['coalesce', ['get', 'name:ko'], ['get', 'name:latin'], ['get', 'name']]; });
    return (onlineStyleCache = s);
  } finally { clearTimeout(to); }
}
async function setMapStyle() {
  let st, kind;
  try { st = await getOnlineStyle(); kind = 'online'; } catch (e) { st = localStyle(); kind = 'local'; }
  if (kind === 'online' && mapStyleKind === 'online') return;
  mapStyleKind = kind;
  map.setStyle(st, { diff: false });
  if (kind === 'local') toast('오프라인 지구본으로 보여요');
}
async function ensureMap() {
  renderMapChips();
  if (map) { map.resize(); drawMarkers(); return; }
  if (!window.maplibregl) { $('#mapEl').innerHTML = '<div class="empty" style="color:#fff">지도를 불러올 수 없어요</div>'; return; }
  let st;
  try { st = await getOnlineStyle(); mapStyleKind = 'online'; } catch (e) { st = localStyle(); mapStyleKind = 'local'; }
  map = new maplibregl.Map({ container: 'mapEl', style: st, center: [-112, 37], zoom: 1.7, attributionControl: { compact: true }, maxPitch: 60 });
  map.on('load', () => { drawMarkers(); const pts = placesWithLoc(); if (pts.length) setTimeout(() => fitAll(), 600); });
  map.on('style.load', () => { addRouteLayers(); updateRoute(); });
  map.on('click', async e => {
    if (!pinMode) {
      const hit = map.getLayer('route-hit') && S.settings.showRoute ? map.queryRenderedFeatures(e.point, { layers: ['route-hit'] }) : [];
      if (hit.length) { routeSheet(hit[0].properties.pid, hit[0].properties.ride, hit[0].properties.i); return; }
      hideMcard(); return;
    }
    const { lat, lng } = e.lngLat;
    setPinMode(false);
    const d = pending || { id: uid(), name: '', cat: 'food', status: 'want', lat: '', lng: '', address: '', memo: '', date: '', url: '', rating: 0 };
    const isNew = !S.places.find(x => x.id === d.id);
    pending = null;
    d.lat = +lat.toFixed(6); d.lng = +lng.toFixed(6);
    if (!d.address) d.address = await reverseGeo(lat, lng);
    placeForm(d, isNew);
  });
  map.on('error', e => {
    if (mapStyleKind === 'online' && !map.isStyleLoaded() && !map.__fell) { map.__fell = true; mapStyleKind = 'local'; map.setStyle(localStyle()); toast('오프라인 지구본으로 보여요'); }
  });
  if (mapStyleKind === 'local') toast('오프라인 지구본으로 보여요 (인터넷 연결 시 상세 지도)');
}
/* route arrows: places linked to dated plans, in time order */
function routeSegments() {
  const hasLoc = pl => pl && pl.lat !== '' && pl.lat != null && isFinite(pl.lat);
  const steps = [];
  expandPlans().filter(p => p.date).sort(planSort).forEach(p => {
    if (isTrip(p)) {
      const f = byId('places', p.mv.from), t = byId('places', p.mv.to);
      if (hasLoc(f)) steps.push({ pl: f, plan: p });
      if (hasLoc(t)) steps.push({ pl: t, plan: p, arr: true });
    } else if (p.placeId && hasLoc(byId('places', p.placeId))) steps.push({ pl: byId('places', p.placeId), plan: p });
  });
  const segs = [];
  for (let i = 1; i < steps.length; i++) {
    const A = steps[i - 1], B = steps[i];
    if (A.pl.id === B.pl.id) continue;
    if (B.arr && A.plan === B.plan) { // a ride: its own check decides
      const p = B.plan; segs.push({ from: A.pl, to: B.pl, plan: p, prev: p, ride: true, done: typeof p.moved === 'boolean' ? p.moved : !!p.done });
    } else {
      const key = A.plan.id + '>' + B.plan.id, ov = (S.legDone || {})[key];
      segs.push({ from: A.pl, to: B.pl, plan: B.plan, prev: A.plan, done: typeof ov === 'boolean' ? ov : !!A.plan.done, key });
    }
  }
  return segs;
}
function routeGeo() {
  return {
    type: 'FeatureCollection', features: routeSegments().map((g, i) => {
      // slight arc so back-and-forth trips don't overlap
      let [x1, y1, x2, y2] = [+g.from.lng, +g.from.lat, +g.to.lng, +g.to.lat];
      if (x2 - x1 > 180) x2 -= 360; else if (x1 - x2 > 180) x2 += 360; // cross the Pacific, not the whole world
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, k = Math.min(0.12, 4 / (Math.hypot(dx, dy) || 1));
      const cx = mx - dy * k, cy = my + dx * k, pts = [];
      for (let t = 0; t <= 1.0001; t += 1 / 24) pts.push([(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2]);
      return { type: 'Feature', properties: { i, done: g.done ? 1 : 0, pid: g.plan.id, ride: g.ride ? 1 : 0 }, geometry: { type: 'LineString', coordinates: pts } };
    }),
  };
}
function arrowImage() {
  const n = 48, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.beginPath(); x.moveTo(n * 0.78, n / 2); x.lineTo(n * 0.28, n * 0.2); x.lineTo(n * 0.4, n / 2); x.lineTo(n * 0.28, n * 0.8); x.closePath(); x.fill();
  return x.getImageData(0, 0, n, n);
}
function addRouteLayers() {
  if (!map || map.getSource('route')) return;
  if (!map.hasImage('arrow')) map.addImage('arrow', arrowImage(), { sdf: true, pixelRatio: 2 });
  const vis = S.settings.showRoute ? 'visible' : 'none';
  map.addSource('route', { type: 'geojson', data: routeGeo() });
  map.addLayer({ id: 'route-todo', type: 'line', source: 'route', filter: ['==', ['get', 'done'], 0], layout: { 'line-cap': 'round', visibility: vis }, paint: { 'line-color': '#3182F6', 'line-opacity': 0.45, 'line-width': 2.5, 'line-dasharray': [2, 2] } });
  map.addLayer({ id: 'route-done', type: 'line', source: 'route', filter: ['==', ['get', 'done'], 1], layout: { 'line-cap': 'round', 'line-join': 'round', visibility: vis }, paint: { 'line-color': '#1B64DA', 'line-width': 4.5 } });
  map.addLayer({ id: 'route-arrow', type: 'symbol', source: 'route', layout: { visibility: vis, 'symbol-placement': 'line', 'symbol-spacing': 90, 'icon-image': 'arrow', 'icon-size': ['case', ['==', ['get', 'done'], 1], 1, 0.8], 'icon-allow-overlap': true, 'icon-rotation-alignment': 'map' }, paint: { 'icon-color': ['case', ['==', ['get', 'done'], 1], '#1B64DA', '#7FB0F8'] } });
  map.addLayer({ id: 'route-hit', type: 'line', source: 'route', layout: { visibility: vis }, paint: { 'line-color': '#000', 'line-opacity': 0.001, 'line-width': 22 } });
}
function updateRoute() {
  if (!map) return;
  const src = map.getSource('route');
  if (src) src.setData(routeGeo()); else if (map.isStyleLoaded()) addRouteLayers();
  const b = $('#routeBtn'); if (b) b.classList.toggle('on', !!S.settings.showRoute);
}
function routeSheet(pid, ride, idx) {
  const all = routeSegments(); const seg = all[idx] && all[idx].plan.id === pid ? all[idx] : all.find(g => g.plan.id === pid); if (!seg) return;
  const p = seg.plan, q = seg.prev, ks = inSeoul(p);
  if (seg.ride) {
    const t = tripInfo(p);
    sheet({
      title: `${seg.from.name} → ${seg.to.name}`,
      body: `<div class="row" style="gap:6px">${tag(seg.done ? '이동 완료' : '아직', seg.done ? '#1B64DA' : '#8B95A1')}${t.mode ? tag(t.mode.n + (p.mv.no ? ' ' + p.mv.no : ''), '#3182F6') : ''}</div>
        <div class="f"><label>출발</label><div style="font-weight:600">${fmtD(p.date)}${p.time ? ` · ${p.time} ${TZS[tzOf(p)].n} 시간` : ''}</div>${ks ? `<div class="sub" style="margin-top:4px">${ks}</div>` : ''}</div>
        ${p.mv.arrTime ? `<div class="f"><label>도착</label><div style="font-weight:600">${fmtD(p.mv.arrDate || p.date)} · ${p.mv.arrTime} ${TZS[t.arrTz].n} 시간</div>${t.dur ? `<div class="sub" style="margin-top:4px">걸리는 시간 ${t.dur}</div>` : ''}</div>` : ''}`,
      foot: `<button class="btn big" data-a="route-plan" data-id="${p.id}">일정 보기</button><button class="btn big pri" data-a="route-done" data-id="${p.id}" data-v="${seg.done ? 0 : 1}">${seg.done ? '완료 취소' : '탔어요'}</button>`,
    });
    return;
  }
  sheet({
    title: `${seg.from.name} → ${seg.to.name}`,
    body: `<div class="row" style="gap:6px">${tag(seg.done ? '이동 완료' : '아직', seg.done ? '#1B64DA' : '#8B95A1')}</div>
      <div class="f"><label>출발 일정</label><div style="font-weight:600">${esc(q.title)}</div><div class="sub" style="margin-top:4px">${fmtD(q.date)}${q.time ? ` · ${q.time} ${TZS[tzOf(q)].n} 시간` : ''}</div></div>
      <div class="f"><label>도착 일정</label><div style="font-weight:600">${esc(p.title)}</div><div class="sub" style="margin-top:4px">${fmtD(p.date)}${p.time ? ` · ${p.time} ${TZS[tzOf(p)].n} 시간` : ''}${ks ? ` (${ks})` : ''}</div></div>
      <div class="coord" style="margin-top:14px;line-height:1.5">출발 일정을 체크하면 자동으로 진해져요. 교통편으로 넣으면 그 교통편 체크로 바뀌어요</div>`,
    foot: `<button class="btn big" data-a="route-plan" data-id="${p.id}">일정 보기</button><button class="btn big pri" data-a="route-done" data-id="${p.id}" data-key="${esc(seg.key)}" data-v="${seg.done ? 0 : 1}">${seg.done ? '완료 취소' : '이동 완료로 표시'}</button>`,
  });
}

const placesWithLoc = () => S.places.filter(p => p.lat !== '' && p.lat != null && isFinite(p.lat));
function renderMapChips() {
  const cats = Object.keys(CATS).filter(k => S.places.some(p => p.cat === k));
  if (ui.mapCat !== 'all' && !cats.includes(ui.mapCat)) ui.mapCat = 'all';
  $('#mchips').innerHTML = `<button class="chip ${ui.mapCat === 'all' ? 'on' : ''}" data-a="mcat" data-k="all">전체</button>` + cats.map(k => `<button class="chip ${ui.mapCat === k ? 'on' : ''}" data-a="mcat" data-k="${k}"><span class="dot" style="background:${CATS[k].c}"></span>${CATS[k].n}</button>`).join('');
}
function drawMarkers() {
  if (!map) return;
  updateRoute();
  markers.forEach(m => m.remove()); markers = [];
  placesWithLoc().filter(p => ui.mapCat === 'all' || p.cat === ui.mapCat).forEach(p => {
    const c = CATS[p.cat] || CATS.etc;
    const el = document.createElement('div');
    el.innerHTML = `<div class="pin${p.status === 'visited' ? ' v' : ''}" style="background:${c.c}"><svg><use href="#i-${c.i}"/></svg></div>`;
    el.addEventListener('click', ev => { ev.stopPropagation(); showMcard(p.id); });
    markers.push(new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -4] }).setLngLat([p.lng, p.lat]).addTo(map));
  });
}
function fitAll() {
  const pts = placesWithLoc().filter(p => ui.mapCat === 'all' || p.cat === ui.mapCat);
  if (!map) return;
  if (!pts.length) { map.flyTo({ center: [-112, 37], zoom: 3 }); return; }
  if (pts.length === 1) { map.flyTo({ center: [pts[0].lng, pts[0].lat], zoom: 13 }); return; }
  const b = new maplibregl.LngLatBounds(); pts.forEach(p => b.extend([p.lng, p.lat]));
  map.fitBounds(b, { padding: { top: 150, bottom: 90, left: 50, right: 70 }, maxZoom: mapStyleKind === 'local' ? 5 : 14, duration: 1400 });
}
function showMcard(id) {
  const p = byId('places', id); if (!p) return;
  const c = CATS[p.cat] || CATS.etc, st = stOf(p);
  const ph = S.photos.filter(x => x.placeId === p.id).slice(0, 6);
  const el = $('#mcard');
  el.innerHTML = `<div class="row">${catIco(p.cat)}<div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</div><div style="margin-top:4px">${tag(c.n, c.c)} ${st ? tag(st.n, st.c) : ''} ${p.date ? `<span class="sub">${fmtD(p.date)}</span>` : ''}</div></div><button style="color:var(--t3)" data-a="mcard-x">${ico('x')}</button></div>
    ${p.address ? `<div class="sub" style="margin-top:10px">${esc(p.address)}</div>` : ''}
    ${ph.length ? `<div class="thumbs">${ph.map(x => `<img data-thumb="${x.id}" data-a="photo-open" data-id="${x.id}" data-place="${p.id}">`).join('')}</div>` : ''}
    <div class="btns"><button class="btn" data-a="place-open" data-id="${p.id}">상세</button><button class="btn pri" data-a="url" data-u="${esc(gdir(p))}">${ico('nav', 'i s')}길찾기</button></div>`;
  el.classList.add('on'); $('#mbtns').style.display = 'none';
  hydrate(el);
  map.flyTo({ center: [p.lng, p.lat], zoom: Math.max(map.getZoom(), 14), offset: [0, -60] });
}
function hideMcard() { $('#mcard').classList.remove('on'); $('#mbtns').style.display = ''; if (tmpMarker) { tmpMarker.remove(); tmpMarker = null; } }
function setPinMode(on) {
  pinMode = on;
  $('#pinBtn').classList.toggle('on', on);
  $('#mhint').classList.toggle('on', on);
  if (map) map.getCanvas().style.cursor = on ? 'crosshair' : '';
  if (on) hideMcard();
}
let mres = [];
async function mapSearch() {
  const q = $('#mq').value.trim(); if (!q) return;
  const box = $('#mres'); box.style.display = ''; box.innerHTML = '<div class="li"><div class="d">찾는 중…</div></div>';
  try {
    mres = await photon(q, searchNear());
    box.innerHTML = mres.length ? mres.map((r, i) => `<div class="li" data-a="mres-pick" data-i="${i}">${ico('pin', 'i s')}<div class="m"><div class="t" style="font-size:15px">${esc(r.name)}</div><div class="d">${esc(r.addr)}</div></div></div>`).join('') : '<div class="li"><div class="d">결과가 없어요. 영어로 검색해보세요</div></div>';
  } catch (e) { box.innerHTML = '<div class="li"><div class="d">인터넷 연결이 필요해요</div></div>'; }
}
function mresPick(i) {
  const r = mres[i]; if (!r) return;
  $('#mres').style.display = 'none'; $('#mq').blur();
  if (tmpMarker) tmpMarker.remove();
  tmpMarker = new maplibregl.Marker({ color: '#191F28' }).setLngLat([r.lng, r.lat]).addTo(map);
  map.flyTo({ center: [r.lng, r.lat], zoom: 15, offset: [0, -60] });
  const el = $('#mcard');
  el.innerHTML = `<div class="row"><div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:700">${esc(r.name)}</div><div class="sub" style="margin-top:4px">${esc(r.addr)}</div></div><button style="color:var(--t3)" data-a="mcard-x">${ico('x')}</button></div>
    <div class="btns"><button class="btn" data-a="url" data-u="${esc(gmaps(r))}">구글맵</button><button class="btn pri" data-a="mres-save" data-i="${i}">${ico('plus', 'i s')}장소로 저장</button></div>`;
  el.classList.add('on'); $('#mbtns').style.display = 'none';
}
function locateMe(cb) {
  if (!navigator.geolocation) { toast('위치를 쓸 수 없어요'); return; }
  toast('현재 위치 찾는 중…');
  navigator.geolocation.getCurrentPosition(pos => cb(pos.coords.latitude, pos.coords.longitude), () => toast('위치 권한을 확인해주세요'), { enableHighAccuracy: true, timeout: 12000 });
}

/* ============ viewer ============ */
const V = { list: [], i: 0, ctx: null, s: 1, x: 0, y: 0 };
function openViewer(list, i, ctx) { V.list = list; V.i = i; V.ctx = ctx; $('#viewer').style.zIndex = ++zTop; $('#viewer').classList.add('on'); viewerShow(); }
function closeViewer() { $('#viewer').classList.remove('on'); $('#vImg').src = ''; }
async function viewerShow() {
  if (!V.list.length) { closeViewer(); return; }
  V.i = Math.max(0, Math.min(V.i, V.list.length - 1));
  const id = V.list[V.i]; V.s = 1; V.x = 0; V.y = 0; vApply();
  const img = $('#vImg'); img.src = await imgURL(id, true) || await imgURL(id);
  const p = V.ctx === 'photo' ? byId('photos', id) : null;
  const mp = V.ctx === 'map' ? byId('maps', id) : null;
  $('#vEdit').style.display = p || mp ? '' : 'none';
  const pl = p && p.placeId ? byId('places', p.placeId) : null;
  $('#vTitle').textContent = mp ? mp.title : p ? (p.date ? fmtD(p.date) : '날짜 없음') : '티켓·캡처';
  $('#vSub').textContent = `${V.i + 1} / ${V.list.length}${pl ? ' · ' + pl.name : ''}`;
  const cap = p ? p.caption : mp ? mp.memo : '';
  $('#vCap').textContent = cap || ''; $('#vCap').style.display = cap ? '' : 'none';
}
function vApply() { $('#vImg').style.transform = `translate(${V.x}px,${V.y}px) scale(${V.s})`; }
(function viewerGestures() {
  const st = document.getElementById('vStage');
  let t0 = null, d0 = 0, s0 = 1, x0 = 0, y0 = 0, moved = false, lastTap = 0;
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  st.addEventListener('touchstart', e => {
    moved = false;
    if (e.touches.length === 2) { d0 = dist(e.touches); s0 = V.s; }
    else { t0 = { x: e.touches[0].clientX, y: e.touches[0].clientY }; x0 = V.x; y0 = V.y; }
  }, { passive: true });
  st.addEventListener('touchmove', e => {
    moved = true;
    if (e.touches.length === 2 && d0) { V.s = Math.max(1, Math.min(5, s0 * dist(e.touches) / d0)); vApply(); }
    else if (t0 && e.touches.length === 1) {
      const dx = e.touches[0].clientX - t0.x, dy = e.touches[0].clientY - t0.y;
      if (V.s > 1) { V.x = x0 + dx; V.y = y0 + dy; } else { V.x = dx; }
      vApply();
    }
  }, { passive: true });
  st.addEventListener('touchend', e => {
    if (e.touches.length) return;
    if (V.s <= 1.02 && t0) {
      const dx = V.x;
      if (dx < -70 && V.i < V.list.length - 1) { V.i++; viewerShow(); }
      else if (dx > 70 && V.i > 0) { V.i--; viewerShow(); }
      else { V.s = 1; V.x = 0; V.y = 0; vApply(); }
    }
    if (!moved) { const n = Date.now(); if (n - lastTap < 280) { V.s = V.s > 1 ? 1 : 2.5; V.x = 0; V.y = 0; vApply(); } lastTap = n; }
    if (V.s <= 1) { V.s = 1; V.x = 0; V.y = 0; vApply(); }
    t0 = null; d0 = 0;
  });
})();

/* ============ actions ============ */
const A = {
  tab: el => go(el.dataset.k),
  settings: () => settingsSheet(),
  'sheet-close': () => closeSheet(),
  'sheet-ok': () => { const o = sheets[sheets.length - 1]; if (o && o.ok && o.ok() === false) return; closeSheet(); },
  pick: el => { $$('button', el.parentNode).forEach(b => b.classList.toggle('on', b === el)); if (el.parentNode.id === 'setTz') { S.settings.tz = el.dataset.k; save(); render(); } },
  rate: el => { const n = +el.dataset.n, cur = $$('#fRate button.on').length; $$('#fRate button').forEach((b, i) => b.classList.toggle('on', cur !== n && i < n)); },
  copy: el => copyText(el.dataset.t),
  url: el => openURL(el.dataset.u),
  // plans
  'plan-add': () => planForm(),
  'plan-edit': el => planForm(byId('plans', el.dataset.id)),
  'plan-done': el => {
    pushUndo();
    const p = byId('plans', el.dataset.id), d = el.dataset.d;
    if (d) { p.doneOn = p.doneOn || {}; p.doneOn[d] = !p.doneOn[d]; } else p.done = !p.done;
    save(); render(); if (map) updateRoute();
  },
  'route-done': el => {
    const v = el.dataset.v === '1';
    if (el.dataset.key) { S.legDone = S.legDone || {}; S.legDone[el.dataset.key] = v; } else byId('plans', el.dataset.id).moved = v;
    save(); closeSheet(); updateRoute(); toast(v ? '이 구간을 완료했어요' : '완료를 취소했어요');
  },
  'route-plan': el => { closeSheet(); planForm(byId('plans', el.dataset.id)); },
  'map-route': () => { S.settings.showRoute = !S.settings.showRoute; save(); if (map) ['route-todo', 'route-done', 'route-arrow', 'route-hit'].forEach(l => map.getLayer(l) && map.setLayoutProperty(l, 'visibility', S.settings.showRoute ? 'visible' : 'none')); updateRoute(); toast(S.settings.showRoute ? '이동 경로 표시' : '이동 경로 숨김'); },
  'plan-del': el => confirmSheet('일정을 삭제할까요?', '일정표·목록 위의 되돌리기로 살릴 수 있어요', '삭제', () => { pushUndo(); S.plans = S.plans.filter(x => x.id !== el.dataset.id); save(); closeSheet(); render(); }),
  // places
  pcat: el => { ui.placeCat = el.dataset.k; render(); },
  pstat: el => { ui.placeStatus = el.dataset.k; render(); },
  'place-add': () => placeForm(),
  'place-open': el => placeDetail(el.dataset.id),
  'place-edit': el => { closeSheet(); placeForm(byId('places', el.dataset.id)); },
  'place-status': el => { const p = byId('places', el.dataset.id); p.status = el.dataset.k; save(); closeSheet(); render(); placeDetail(p.id); if (map) drawMarkers(); },
  'place-del': el => confirmSheet('장소를 삭제할까요?', '연결된 일정·사진·지출은 남고 연결만 풀려요', '삭제', () => {
    const id = el.dataset.id; S.places = S.places.filter(x => x.id !== id);
    ['plans', 'photos', 'expenses'].forEach(k => S[k].forEach(x => { if (x.placeId === id) x.placeId = ''; }));
    save(); closeSheet(true); render(); if (map) { drawMarkers(); hideMcard(); }
  }),
  'place-onmap': el => { const id = el.dataset.id; closeSheet(true); go('map'); setTimeout(() => showMcard(id), map ? 50 : 1500); },
  'loc-search': () => locSearch(),
  'loc-pick': el => { const r = locRes[+el.dataset.i]; setDraftLoc(r.lat, r.lng, r.addr, r.name); $('#fLocRes').innerHTML = ''; toast('위치를 넣었어요'); },
  'loc-pin': () => { if (!enabled().includes('map')) { toast('지도 기능을 켜주세요'); return; } pending = collectPlace(); const o = sheets[sheets.length - 1]; o.close = null; closeSheet(true); go('map'); setPinMode(true); },
  'loc-me': () => locateMe(async (la, ln) => { setDraftLoc(la, ln, await reverseGeo(la, ln)); toast('현재 위치를 넣었어요'); }),
  // map
  mcat: el => { ui.mapCat = el.dataset.k; renderMapChips(); drawMarkers(); },
  'map-fit': () => fitAll(),
  'map-globe': () => map && map.flyTo({ center: map.getCenter(), zoom: 1.6, pitch: 0, bearing: 0, duration: 1600 }),
  'map-me': () => locateMe((la, ln) => {
    if (!map) return; if (meMarker) meMarker.remove();
    const el = document.createElement('div'); el.style.cssText = 'width:18px;height:18px;border-radius:50%;background:#3182F6;border:3px solid #fff;box-shadow:0 0 0 6px rgba(49,130,246,.25)';
    meMarker = new maplibregl.Marker({ element: el }).setLngLat([ln, la]).addTo(map); map.flyTo({ center: [ln, la], zoom: 15 });
  }),
  'map-imgs': () => mapImgsSheet(),
  'cur-addsheet': () => curAddSheet(),
  pview2: el => { ui.planView = el.dataset.k; ui.ttEdit = false; render(); },
  undo: () => undo(),
  redo: () => redo(),
  'tz-fix': el => {
    const { d, from, to } = el.dataset; pushUndo(); let n = 0;
    for (const p of S.plans) if (p.date === d && tzOf(p) === from && !isTrip(p)) { p.tz = to; n++; }
    save(); closeSheet(); render(); toast(`${n}개를 ${TZS[to].n} 시간으로 바꿨어요`);
  },
  'tt-edit': () => { ui.ttEdit = !ui.ttEdit; render(); },
  'tt-color': el => { S.settings.ttColor = el.dataset.k; save(); render(); },
  regions: () => regionsSheet(),
  'dr-edit': el => dayRegionSheet(el.dataset.d, el.dataset.tz),
  'dr-tog': el => ui.drTog(el.dataset.id),
  'dr-prev': () => ui.drPrev(),
  'dr-clear': el => { pushUndo(); if (S.dayRegions) delete S.dayRegions[el.dataset.d]; save(); closeSheet(); render(); setTimeout(refreshRegionSheet); },
  'dr-range': () => rangeSheet(),
  'rg-add': () => regionForm(),
  'rg-edit': el => regionForm(+el.dataset.i),
  'rg-del': el => confirmSheet('지역을 삭제할까요?', '그 지역으로 정한 날짜는 미지정이 돼요', '삭제', () => { const r = S.regions.splice(+el.dataset.i, 1)[0]; for (const d in (S.dayRegions || {})) { S.dayRegions[d] = S.dayRegions[d].filter(x => x !== r.id); if (!S.dayRegions[d].length) delete S.dayRegions[d]; } save(); closeSheet(); render(); setTimeout(refreshRegionSheet); }),
  pview: el => { ui.placeView = el.dataset.k; render(); },
  'hub-add': () => hubForm(),
  'hub-edit': el => hubForm(byId('places', el.dataset.id)),
  'hub-del': el => { const id = el.dataset.id, n = S.plans.filter(p => p.mv && (p.mv.from === id || p.mv.to === id)).length; confirmSheet('삭제할까요?', n ? `교통편 ${n}개에서 이 곳이 빠져요` : '되돌릴 수 없어요', '삭제', () => { S.places = S.places.filter(x => x.id !== id); S.plans.forEach(p => { if (p.mv) { if (p.mv.from === id) p.mv.from = ''; if (p.mv.to === id) p.mv.to = ''; } if (p.placeId === id) p.placeId = ''; }); save(); closeSheet(true); render(); if (map) drawMarkers(); }); },
  'hub-search': async () => {
    const q = $('#hLoc').value.trim() || $('#hCode').value.trim() || $('#hName').value.trim(); if (!q) return;
    const box = $('#hLocRes'); box.innerHTML = '<div class="coord">찾는 중…</div>';
    try { hubRes = await photon(q, null); box.innerHTML = hubRes.length ? `<div class="sres">${hubRes.map((r, i) => `<div class="li" data-a="hub-pick" data-i="${i}"><div class="m"><div class="t" style="font-size:15px">${esc(r.name)}</div><div class="d">${esc(r.addr)}</div></div></div>`).join('')}</div>` : '<div class="coord">결과가 없어요. 영어로 검색해보세요</div>'; }
    catch (e) { box.innerHTML = '<div class="coord">인터넷 연결이 필요해요</div>'; }
  },
  'hub-pick': el => { const r = hubRes[+el.dataset.i], h = ui.hubDraft; h.lat = +r.lat.toFixed(6); h.lng = +r.lng.toFixed(6); if (!$('#hName').value) $('#hName').value = r.name; if (!$('#hAddr').value) $('#hAddr').value = r.addr; $('#hLocRes').innerHTML = ''; $('#hCoord').innerHTML = ui.hubCoord(); },
  'cur-add': el => { addCur(el.dataset.k); closeSheet(); toast(`${curName(el.dataset.k)} 추가`); fetchRates(true).then(ok => { if (!ok && !S.settings.rates[el.dataset.k]) toast('환율을 직접 입력해주세요'); }); },
  'cur-custom': () => {
    const c = $('#cCode').value.trim().toUpperCase(); if (!/^[A-Z]{3}$/.test(c)) { toast('영문 3글자 코드를 넣어주세요'); return; }
    S.settings.customCur = S.settings.customCur || {};
    if (!CURDB[c]) S.settings.customCur[c] = [($('#cSym').value.trim() || c) + ' ', $('#cName').value.trim() || c];
    if (num($('#cRate').value)) S.settings.rates[c] = num($('#cRate').value);
    addCur(c); closeSheet(); if (!S.settings.rates[c]) fetchRates(true);
  },
  'cur-rm': el => { const c = el.dataset.k; if (S.expenses.some(e => e.cur === c) || S.budget.some(b => b.cur === c)) { toast('이 통화로 적은 기록이 있어서 환율은 남겨둘게요'); } S.settings.curs = S.settings.curs.filter(x => x !== c); if (S.settings.cur === c) S.settings.cur = 'KRW'; save(); refreshCur(); render(); },
  'cur-fetch': () => fetchRates(false),
  'xl-import': () => { const i = $('#xlIn'); i.value = ''; i.click(); },
  'mapimg-add': () => pickFiles({ kind: 'map' }),
  'mapimg-open': el => { const ids = S.maps.map(m => m.id); openViewer(ids, ids.indexOf(el.dataset.id), 'map'); },
  mview: el => { ui.moneyView = el.dataset.k; render(); },
  'bud-add': () => budForm(),
  'bud-edit': el => budForm(byId('budget', el.dataset.id)),
  'bud-del': el => confirmSheet('예산 항목을 삭제할까요?', '되돌릴 수 없어요', '삭제', () => { S.budget = S.budget.filter(x => x.id !== el.dataset.id); save(); closeSheet(true); render(); }),
  'bud-template': () => { S.budget = BUD_TEMPLATE.map(([cat, title]) => ({ id: uid(), title, cat, amount: 0, cur: 'KRW', memo: '', paid: false })); save(); render(); toast('항목을 눌러 금액을 넣어주세요'); },
  'bud-toexp': el => {
    const b = byId('budget', el.dataset.id); const a = num($('#fAmt').value) || num(b.amount);
    if (!a) { toast('금액을 먼저 넣어주세요'); return; }
    b.paid = true; b.amount = a; b.cur = pickVal('fCur') || b.cur;
    S.expenses.push({ id: uid(), date: todayStr(), amount: a, cur: b.cur, cat: b.cat, pay: 'card', memo: b.title, placeId: '' });
    save(); closeSheet(); render(); toast('지출로 기록했어요');
  },
  'map-pinmode': () => { pending = null; setPinMode(!pinMode); },
  'mcard-x': () => hideMcard(),
  'mres-pick': el => mresPick(+el.dataset.i),
  'mres-save': el => { const r = mres[+el.dataset.i]; hideMcard(); placeForm({ id: uid(), name: r.name, cat: 'food', status: 'want', lat: +r.lat.toFixed(6), lng: +r.lng.toFixed(6), address: r.addr, memo: '', date: '', url: '', rating: 0 }, true); },
  // money
  'exp-add': () => expForm(),
  'exp-edit': el => expForm(byId('expenses', el.dataset.id)),
  'exp-del': el => confirmSheet('지출을 삭제할까요?', '되돌릴 수 없어요', '삭제', () => { S.expenses = S.expenses.filter(x => x.id !== el.dataset.id); save(); closeSheet(true); render(); }),
  'tip-toggle': () => { ui.tipOpen = !ui.tipOpen; render(); if (ui.tipOpen) tipCalc(); },
  'tip-pct': el => { ui.tipPct = +el.dataset.p; $$('#tipPct button').forEach(b => b.classList.toggle('on', b === el)); tipCalc(); },
  'tip-add': el => expForm(null, { amount: +el.dataset.v, cur: tipCur(), cat: 'food', memo: '' }),
  // photos
  'photo-add': () => pickFiles({ kind: 'photo' }),
  'photo-open': el => {
    let list = photoSorted();
    if (el.dataset.place) list = list.filter(p => p.placeId === el.dataset.place);
    const ids = list.map(p => p.id); openViewer(ids, ids.indexOf(el.dataset.id), 'photo');
  },
  'v-close': () => closeViewer(),
  'v-edit': () => V.ctx === 'map' ? mapImgEdit(V.list[V.i]) : photoEdit(V.list[V.i]),
  'v-del': () => {
    const id = V.list[V.i];
    confirmSheet('사진을 삭제할까요?', '앱에서만 지워지고 갤러리 원본은 그대로예요', '삭제', () => {
      if (V.ctx === 'photo') S.photos = S.photos.filter(p => p.id !== id);
      else if (V.ctx === 'map') { S.maps = S.maps.filter(m => m.id !== id); setTimeout(refreshMapImgs); }
      else { const b = byId('bookings', V.ctx); if (b) b.imgs = b.imgs.filter(i => i !== id); }
      removeImage(id); save(); V.list.splice(V.i, 1); render(); viewerShow();
    });
  },
  // bookings
  'book-add': () => bookForm(),
  'book-edit': el => bookForm(byId('bookings', el.dataset.id)),
  'book-del': el => confirmSheet('예약을 삭제할까요?', '첨부한 사진도 함께 지워져요', '삭제', () => { const b = byId('bookings', el.dataset.id); (b.imgs || []).forEach(removeImage); S.bookings = S.bookings.filter(x => x.id !== b.id); if (ui.bookCtx) ui.bookCtx.saved = true; save(); closeSheet(true); render(); }),
  'book-img': el => { const b = byId('bookings', el.dataset.id); openViewer([...b.imgs], b.imgs.indexOf(el.dataset.img), b.id); },
  'bimg-add': () => pickFiles(ui.bookCtx),
  'bimg-rm': el => { const c = ui.bookCtx, i = el.dataset.img; c.draft.imgs = c.draft.imgs.filter(x => x !== i); if (c.fresh.includes(i)) { c.fresh = c.fresh.filter(x => x !== i); removeImage(i); } else c.removed.push(i); renderBookImgs(c.draft); },
  // settings
  'mod-sw': el => { const m = S.modules[+el.dataset.i]; if (m.on && enabled().length <= 1) { toast('최소 1개는 켜두어야 해요'); return; } m.on = !m.on; save(); $('#modList').innerHTML = ui.modRows(); render(); },
  'mod-mv': el => { const i = +el.dataset.i, j = i + +el.dataset.d; [S.modules[i], S.modules[j]] = [S.modules[j], S.modules[i]]; save(); $('#modList').innerHTML = ui.modRows(); render(); },
  theme: el => { S.settings.theme = el.dataset.k; $$('button', el.parentNode).forEach(b => b.classList.toggle('on', b === el)); save(); applyTheme(); render(); },
  export: () => exportData(),
  import: () => importData(),
  reset: () => confirmSheet('전체 초기화할까요?', '일정, 장소, 경비, 예약, 사진이 모두 지워져요', '초기화', async () => {
    for (const p of S.photos) await removeImage(p.id);
    for (const b of S.bookings) for (const i of b.imgs || []) await removeImage(i);
    S = seed(); save(); closeSheet(true); applyTheme(); render(); if (map) drawMarkers(); toast('초기화했어요');
  }),
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const f = A[el.dataset.a]; if (!f) return;
  e.stopPropagation(); f(el, e);
});
document.addEventListener('input', e => { if (e.target.id === 'tipBill') tipCalc(); });
$('#fileIn').addEventListener('change', e => onFiles(e.target.files));
$('#xlIn').addEventListener('change', e => { const f = e.target.files[0]; if (f) importExcel(f); });
$('#mq').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); mapSearch(); } });
$('#mq').addEventListener('input', e => { $('#mqx').style.display = e.target.value ? '' : 'none'; if (!e.target.value) $('#mres').style.display = 'none'; });
$('#mqx').addEventListener('click', () => { $('#mq').value = ''; $('#mqx').style.display = 'none'; $('#mres').style.display = 'none'; hideMcard(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.settings.theme === 'auto') { applyTheme(); render(); } });

/* back button (called from Android) */
window.onBack = () => {
  if ($('#viewer').classList.contains('on')) { closeViewer(); return true; }
  if (sheets.length) { closeSheet(); return true; }
  if (ui.tab === 'map') {
    if ($('#mres').style.display !== 'none') { $('#mres').style.display = 'none'; return true; }
    if ($('#mcard').classList.contains('on')) { hideMcard(); return true; }
    if (pinMode) { setPinMode(false); pending = null; return true; }
  }
  if (ui.tab !== 'home') { go('home'); return true; }
  return false;
};

load(); applyTheme(); render();
