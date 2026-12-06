'use strict';
/* ============ STAYS (숙소): where I sleep each night ============ */
// a stay is a place with cat 'stay' plus check-in/out, price and booking info
const isStay = x => x && x.cat === 'stay';
const stays = () => S.places.filter(isStay).sort((a, b) => (a.inDate || '9999').localeCompare(b.inDate || '9999'));
// the night of `date` = from that evening to the next morning
const nightStays = date => stays().filter(s => s.inDate && s.outDate && s.inDate <= date && date < s.outDate);
const nightsOf = s => s.inDate && s.outDate ? Math.max(0, diffDays(s.inDate, s.outDate)) : 0;
function stayPrice(s) {
  const a = num(s.price); if (!a) return '';
  const n = nightsOf(s), cur = s.cur || 'KRW';
  const total = s.priceType === 'night' ? a * (n || 1) : a, per = n ? total / n : a;
  return `${fmtCur(Math.round(total * 100) / 100, cur)}${n > 1 ? ` · 1박 ${fmtCur(Math.round(per * 100) / 100, cur)}` : ''}${cur !== 'KRW' ? ` (≈ ${fmtKRW(toKRW(total, cur))})` : ''}`;
}
const stayWhen = s => `${s.inDate ? fmtD(s.inDate) : '?'} ${s.inTime || ''} → ${s.outDate ? fmtD(s.outDate) : '?'} ${s.outTime || ''}`.replace(/\s+/g, ' ');
function uncoveredNights() {
  const ds = tripDates(); if (ds.length < 2) return [];
  return ds.slice(0, -1).filter(d => !nightStays(d).length); // the last day is usually the flight home
}
function vStays() {
  const l = stays(), miss = uncoveredNights();
  let h = '';
  if (miss.length) h += `<div class="sec"><div class="card" style="padding:14px 16px;background:var(--blue-bg)"><div style="font-weight:700;color:var(--blue)">아직 숙소가 없는 밤 ${miss.length}일</div>
    <div class="chips" style="padding:8px 0 0">${miss.slice(0, 40).map(d => `<button class="chip" data-a="stay-new" data-d="${d}" style="padding:6px 11px">${fmtDs(d)} (${WD[parseD(d).getDay()]})</button>`).join('')}</div>
    <div class="sub" style="margin-top:6px">날짜를 누르면 그날부터 묵는 숙소를 바로 넣을 수 있어요</div></div></div>`;
  if (!l.length) return h + `<div class="sec"><div class="list">${empty('숙소가 없어요', '묵을 곳의 위치·가격·체크인/체크아웃을 넣으면<br>일정표 맨 아래에 그날 밤 잘 곳이 떠요')}</div></div>` + fab('stay-new');
  h += l.map(s => {
    const n = nightsOf(s), clash = l.some(o => o !== s && o.inDate && s.inDate && o.inDate < s.outDate && s.inDate < o.outDate);
    return `<div class="sec"><div class="card stay" data-a="stay-edit" data-id="${s.id}">
      <div class="row"><div class="ico" style="background:${CATS.stay.c}">${ico('bed')}</div><div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:700">${esc(s.name)}</div>
        <div class="sub" style="margin-top:2px">${n ? `${n}박` : '날짜 미정'}${clash ? ' · <span style="color:var(--red);font-weight:700">⚠ 다른 숙소와 날짜가 겹쳐요</span>' : ''}</div></div></div>
      <div class="stayio"><div><span>체크인</span><b>${s.inDate ? fmtD(s.inDate) : '-'}</b><em>${s.inTime || '시간 미정'}</em></div><i>→</i><div><span>체크아웃</span><b>${s.outDate ? fmtD(s.outDate) : '-'}</b><em>${s.outTime || '시간 미정'}</em></div></div>
      ${stayPrice(s) ? `<div class="row" style="margin-top:12px;font-size:14.5px"><span class="sub" style="width:44px">가격</span><b>${stayPrice(s)}</b></div>` : ''}
      ${s.address ? `<div class="row" style="margin-top:6px;font-size:14px"><span class="sub" style="width:44px">주소</span><span style="flex:1">${esc(s.address)}</span></div>` : ''}
      ${s.code ? `<div class="row" style="margin-top:6px;font-size:14px"><span class="sub" style="width:44px">예약</span><span class="code" style="font-size:15px;flex:1">${esc(s.code)}</span><button class="chip" data-a="copy" data-t="${esc(s.code)}" style="padding:5px 10px">복사</button></div>` : ''}
      <div class="btns">${s.lat !== '' && s.lat != null ? `<button class="btn" data-a="place-onmap" data-id="${s.id}">${ico('globe', 'i s')}지도</button>` : ''}<button class="btn" data-a="url" data-u="${esc(gdir(s))}">${ico('nav', 'i s')}길찾기</button>${s.url ? `<button class="btn" data-a="url" data-u="${esc(s.url)}">예약 페이지</button>` : ''}</div>
    </div></div>`;
  }).join('');
  return h + fab('stay-new');
}
let stayRes = [];
function stayForm(s, preset) {
  const isNew = !s;
  s = s ? { ...s } : Object.assign({ id: uid(), name: '', cat: 'stay', status: 'booked', lat: '', lng: '', address: '', memo: '', date: '', url: '', rating: 0, inDate: '', inTime: '15:00', outDate: '', outTime: '11:00', price: '', cur: S.settings.cur || 'USD', priceType: 'total', code: '' }, preset || {});
  if (preset && preset.inDate && !s.outDate) s.outDate = addDays(preset.inDate, 1);
  if (!s.tz) { const r = s.inDate && dayRegs(s.inDate).slice(-1)[0]; s.tz = (r && r.tz) || S.settings.tz; } // travel day: where I arrive
  const coord = () => s.lat !== '' && s.lat != null ? `${ico('pin', 'i s')} 위치 저장됨 (${(+s.lat).toFixed(4)}, ${(+s.lng).toFixed(4)})` : '위치를 넣으면 지도와 길찾기에 쓰여요';
  sheet({
    title: isNew ? '숙소 추가' : '숙소',
    body: `<div class="f"><label>숙소 이름</label><input class="in" id="sName" value="${esc(s.name)}" placeholder="예: 베가스 에어비앤비, Hotel Nikko SF"></div>
      <div class="f"><label>위치 찾기</label><div class="row"><input class="in" id="sLoc" placeholder="호텔 이름이나 주소 (영어)" enterkeyhint="search" style="flex:1"><button class="btn" style="flex:0 0 52px;height:52px" data-a="stay-search">${ico('search', 'i s')}</button></div>
        <div id="sLocRes"></div><div class="coord" id="sCoord">${coord()}</div></div>
      <div class="f"><label>주소</label><input class="in" id="sAddr" value="${esc(s.address)}"></div>
      <div class="f"><label>체크인</label><div class="two"><input class="in" type="date" id="sInD" value="${esc(s.inDate)}"><input class="in" type="time" id="sInT" value="${esc(s.inTime || '')}"></div></div>
      <div class="f"><label>체크아웃</label><div class="two"><input class="in" type="date" id="sOutD" value="${esc(s.outDate)}"><input class="in" type="time" id="sOutT" value="${esc(s.outTime || '')}"></div><div class="coord" id="sNights"></div></div>
      <div class="f"><label>시간 기준</label>${pick('sTz', Object.fromEntries(Object.entries(TZS).map(([k, v]) => [k, { n: `${v.n} ${v.s}` }])), s.tz)}</div>
      <div class="f"><label>가격</label><input class="in" id="sPrice" inputmode="decimal" value="${esc(s.price)}" placeholder="0"></div>
      <div class="f two"><div>${pick('sCur', curPick(s.cur), s.cur)}</div></div>
      <div class="f">${pick('sPType', { total: { n: '총액' }, night: { n: '1박 가격' } }, s.priceType || 'total')}<div class="coord" id="sPriceV"></div></div>
      <div class="f"><label>예약번호</label><input class="in" id="sCode" value="${esc(s.code || '')}" style="font-family:ui-monospace,monospace" autocapitalize="characters"></div>
      <div class="f"><label>예약 페이지 링크</label><input class="in" id="sUrl" value="${esc(s.url || '')}" inputmode="url" placeholder="에어비앤비·부킹닷컴 예약 화면 주소"></div>
      <div class="f"><label>메모</label><textarea class="in" id="sMemo" placeholder="출입 비밀번호, 호스트 연락처, 주차 등">${esc(s.memo || '')}</textarea></div>
      ${isNew ? '' : `<button class="btn" style="width:100%;margin-top:16px" data-a="stay-exp" data-id="${s.id}">${ico('wallet', 'i s')}이 금액을 경비에 기록</button>`}`,
    foot: `${isNew ? '' : `<button class="btn big red" data-a="stay-del" data-id="${s.id}" style="flex:0 0 90px">삭제</button>`}<button class="btn big pri" data-a="sheet-ok">저장</button>`,
    mount: () => {
      ui.stayDraft = s; ui.stayCoord = coord;
      const upd = () => {
        const a = $('#sInD').value, b = $('#sOutD').value, n = a && b ? diffDays(a, b) : 0;
        $('#sNights').textContent = a && b ? (n > 0 ? `${n}박 · ${fmtD(a)} 밤 ~ ${fmtD(addDays(b, -1))} 밤` : '체크아웃이 체크인보다 늦어야 해요') : '';
        const tmp = { price: $('#sPrice').value, cur: pickVal('sCur'), priceType: pickVal('sPType'), inDate: a, outDate: b };
        $('#sPriceV').textContent = stayPrice(tmp) ? '= ' + stayPrice(tmp) : '';
      };
      ['sInD', 'sOutD', 'sPrice'].forEach(i => $('#' + i).addEventListener('input', upd));
      ['sCur', 'sPType'].forEach(i => $('#' + i).addEventListener('click', () => setTimeout(upd)));
      $('#sInD').addEventListener('change', () => { const a = $('#sInD').value; if (a && (!$('#sOutD').value || $('#sOutD').value <= a)) $('#sOutD').value = addDays(a, 1); const r = dayRegs(a).slice(-1)[0]; if (r && r.tz) setPick('sTz', r.tz); upd(); });
      $('#sLoc').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); A['stay-search'](); } });
      upd();
    },
    ok: () => {
      const name = $('#sName').value.trim(); if (!name) { toast('숙소 이름을 입력해주세요'); return false; }
      const a = $('#sInD').value, b = $('#sOutD').value;
      if (a && b && b <= a) { toast('체크아웃 날짜를 확인해주세요'); return false; }
      pushUndo();
      Object.assign(s, { name, address: $('#sAddr').value.trim(), inDate: a, inTime: $('#sInT').value, outDate: b, outTime: $('#sOutT').value, tz: pickVal('sTz'),
        price: num($('#sPrice').value) || '', cur: pickVal('sCur'), priceType: pickVal('sPType'), code: $('#sCode').value.trim(), url: $('#sUrl').value.trim(), memo: $('#sMemo').value.trim(), date: a, cat: 'stay', status: 'booked' });
      const i = S.places.findIndex(x => x.id === s.id); if (i >= 0) S.places[i] = s; else S.places.push(s);
      save(); render(); if (map) drawMarkers(); toast(isNew ? '숙소를 추가했어요' : '저장했어요');
      if (s.lat === '' && navigator.onLine && (s.address || s.name)) geocodeLater(s, s.address || s.name);
    },
  });
}
// stay blocks for a timetable column: check-in / check-out markers (30 min)
function stayBlocks(c) {
  const out = [];
  const here = s => (s.tz || S.settings.tz) === c.tz || (c.tzs || []).includes(s.tz) || !ui.ttCols || ui.ttCols.filter(x => x.date === c.date).length === 1;
  for (const s of stays()) {
    if (s.inDate === c.date && s.inTime && here(s)) out.push({ st: s, s: toMin(s.inTime), e: toMin(s.inTime) + 30, kind: 'stay', io: 'in' });
    if (s.outDate === c.date && s.outTime && here(s)) out.push({ st: s, s: toMin(s.outTime), e: toMin(s.outTime) + 30, kind: 'stay', io: 'out' });
  }
  return out;
}
// bottom row of a timetable column: tonight's bed
function stayCell(c) {
  const l = nightStays(c.date), outs = stays().filter(s => s.outDate === c.date);
  if (!l.length) {
    const inTrip = tripDates().slice(0, -1).includes(c.date);
    return `<div class="tstay ${inTrip ? 'miss' : 'none'}" data-a="stay-new" data-d="${c.date}">${outs.length ? `<small>↑ ${esc(outs[0].name)} 체크아웃</small>` : ''}<b>${inTrip ? '+ 숙소 정하기' : '—'}</b></div>`;
  }
  const s = l[0], first = s.inDate === c.date;
  return `<div class="tstay" data-a="stay-edit" data-id="${s.id}" style="--c:${CATS.stay.c}">
    <small>${first ? `체크인${s.inTime ? ' ' + s.inTime : ''}` : `${diffDays(s.inDate, c.date) + 1}/${nightsOf(s)}박`}${l.length > 1 ? ' · ⚠ 겹침' : ''}</small><b>🛏 ${esc(s.name)}</b></div>`;
}

Object.assign(A, {
  'stay-new': el => stayForm(null, el.dataset.d ? { inDate: el.dataset.d } : null),
  'stay-edit': el => stayForm(byId('places', el.dataset.id)),
  'stay-del': el => confirmSheet('숙소를 삭제할까요?', '되돌리기로 살릴 수 있어요', '삭제', () => { pushUndo(); S.places = S.places.filter(x => x.id !== el.dataset.id); save(); closeSheet(true); render(); if (map) drawMarkers(); }),
  'stay-search': async () => {
    const q = $('#sLoc').value.trim() || $('#sName').value.trim(); if (!q) return;
    const box = $('#sLocRes'); box.innerHTML = '<div class="coord">찾는 중…</div>';
    try { stayRes = await photon(q, searchNear()); box.innerHTML = stayRes.length ? `<div class="sres">${stayRes.map((r, i) => `<div class="li" data-a="stay-pick" data-i="${i}"><div class="m"><div class="t" style="font-size:15px">${esc(r.name)}</div><div class="d">${esc(r.addr)}</div></div></div>`).join('')}</div>` : '<div class="coord">결과가 없어요. 영어로 검색해보세요</div>'; }
    catch (e) { box.innerHTML = '<div class="coord">인터넷 연결이 필요해요</div>'; }
  },
  'stay-pick': el => { const r = stayRes[+el.dataset.i], s = ui.stayDraft; s.lat = +r.lat.toFixed(6); s.lng = +r.lng.toFixed(6); if (!$('#sAddr').value) $('#sAddr').value = r.addr; if (!$('#sName').value) $('#sName').value = r.name; $('#sLocRes').innerHTML = ''; $('#sCoord').innerHTML = ui.stayCoord(); },
  'stay-exp': el => {
    const s = byId('places', el.dataset.id); if (!s || !num(s.price)) { toast('가격을 먼저 넣고 저장해주세요'); return; }
    const total = s.priceType === 'night' ? num(s.price) * (nightsOf(s) || 1) : num(s.price);
    closeSheet(); expForm(null, { amount: Math.round(total * 100) / 100, cur: s.cur || 'KRW', cat: 'stay', memo: `${s.name} ${nightsOf(s)}박`, date: s.inDate || todayStr(), placeId: s.id });
  },
});
