'use strict';
/* ============ 준비 체크리스트: 할 일(tasks) + 짐(pack), each split into sections I control ============ */
const CHK_SEED = {
  tasks: [
    ['서류·입국', ['여권 유효기간 확인 (귀국일 기준 6개월 이상)', '미국 ESTA 승인', '중국 입국 조건 확인 (무비자 여부·기간)', '유럽 입국 조건 확인 (ETIAS 시행 여부)', '여행자보험 가입']],
    ['돈', ['트래블카드·해외결제 카드 준비', '소액 현금 달러 환전 (팁)', '유로·위안 쓸 방법 정하기']],
    ['통신', ['eSIM·유심 구매 (미국·유럽·중국)', '중국에서 쓸 앱·결제 준비']],
    ['예약', ['항공권 예약 확인서 저장', '숙소 예약 확인서 저장', '플릭스버스 예매']],
    ['CES', ['근무 일정·집합 장소 확인', '출입증 수령 방법 확인']],
  ],
  pack: [
    ['서류', ['여권', '예약 확인서 (항공·숙소) 출력본', '여권 사본']],
    ['전자기기', ['휴대폰 충전기', '돼지코 어댑터 (미국 A타입·유럽 C타입·중국)', '보조배터리 (기내 반입)', '카메라·메모리카드']],
    ['옷', ['겨울 외투', '내복', '장갑·목도리', '편한 신발']],
    ['세면·위생', ['칫솔·치약', '스킨·로션', '선크림']],
    ['상비약', ['두통약', '소화제', '밴드']],
    ['CES 근무', ['근무 복장', '편한 구두']],
  ],
};
function chkSeed() {
  const mk = list => { const sections = [], items = []; list.forEach(([name, its]) => { const id = uid(); sections.push({ id, name }); its.forEach(t => items.push({ id: uid(), sec: id, text: t, done: false, due: '', memo: '' })); }); return { sections, items }; };
  return { tasks: mk(CHK_SEED.tasks), pack: mk(CHK_SEED.pack) };
}
const chkList = () => { if (!S.check) S.check = chkSeed(); return S.check[ui.chkTab || 'tasks']; };
const chkProg = l => { const d = l.items.filter(i => i.done).length; return [d, l.items.length]; };
function vCheck() {
  if (!S.check) { S.check = chkSeed(); save(); }
  const tab = ui.chkTab || 'tasks', l = S.check[tab], t = todayStr();
  const [d, n] = chkProg(l);
  let h = hd('여행 준비', `${undoBtns()}<button class="chip ${ui.chkHide ? 'on' : ''}" data-a="chk-hide" style="padding:8px 13px">다 한 것 숨기기</button>`);
  h += `<div class="sec" style="margin-top:0"><div class="seg">${[['tasks', '할 일'], ['pack', '짐']].map(([k, nm]) => { const [a, b] = chkProg(S.check[k]); return `<button class="${tab === k ? 'on' : ''}" data-a="chk-tab" data-k="${k}">${nm} ${a}/${b}</button>`; }).join('')}</div></div>`;
  h += `<div class="sec"><div class="card" style="padding:16px 18px"><div class="row"><div style="flex:1"><div class="sub">${tab === 'tasks' ? '출발 전 할 일' : '챙길 짐'}</div><div style="font-size:22px;font-weight:700;margin-top:2px">${n ? Math.round(d / n * 100) : 0}% <span class="sub" style="font-size:14px;font-weight:600">${d}/${n}</span></div></div>
    ${tab === 'tasks' ? (() => { const late = l.items.filter(i => !i.done && i.due && i.due < t).length; return late ? `<span class="tag" style="color:var(--red);background:#F044521F">기한 지남 ${late}</span>` : ''; })() : ''}</div>
    <div class="bar"><i style="width:${n ? d / n * 100 : 0}%;background:var(--green)"></i></div></div></div>`;
  for (const s of l.sections) {
    const its = l.items.filter(i => i.sec === s.id), shown = its.filter(i => !(ui.chkHide && i.done));
    const sd = its.filter(i => i.done).length, closed = (ui.chkClosed || {})[s.id];
    h += `<div class="sec"><div class="card chk-sec">
      <div class="row chk-sh" data-a="chk-fold" data-id="${s.id}"><span class="chev" style="transform:rotate(${closed ? 0 : 90}deg);transition:.2s">${ico('chev', 'i s')}</span>
        <b style="flex:1;font-size:16px">${esc(s.name)}</b><span class="sub">${sd}/${its.length}</span>
        <button class="mv" data-a="chk-sec-edit" data-id="${s.id}" style="margin-left:4px">${ico('dots', 'i s')}</button></div>
      <div class="bar" style="height:5px;margin-top:10px"><i style="width:${its.length ? sd / its.length * 100 : 0}%;background:${sd === its.length && its.length ? 'var(--green)' : 'var(--blue)'}"></i></div>
      ${closed ? '' : `<div class="chk-items">${shown.map(i => `<div class="chk-it ${i.done ? 'done' : ''}">
        <button class="chk ${i.done ? 'on' : ''}" data-a="chk-tog" data-id="${i.id}">${i.done ? ico('check', 'i s') : ''}</button>
        <div class="m" data-a="chk-edit" data-id="${i.id}"><div class="t">${esc(i.text)}</div>${i.due || i.memo ? `<div class="d">${i.due ? `<span style="${!i.done && i.due < t ? 'color:var(--red);font-weight:700' : ''}">~${fmtDs(i.due)}</span>` : ''}${i.due && i.memo ? ' · ' : ''}${esc(i.memo || '')}</div>` : ''}</div></div>`).join('')}
        ${ui.chkHide && shown.length < its.length ? `<div class="sub" style="padding:6px 0 0 36px">다 한 것 ${its.length - shown.length}개 숨김</div>` : ''}
        <div class="chk-add">${ico('plus', 'i s')}<input class="addin" data-sec="${s.id}" placeholder="${tab === 'tasks' ? '할 일 추가' : '챙길 것 추가'}" enterkeyhint="done"></div></div>`}
    </div></div>`;
  }
  h += `<div class="sec"><button class="btn" style="width:100%" data-a="chk-sec-add">${ico('plus', 'i s')}섹션 추가</button>
    <div class="coord" style="justify-content:center;margin-top:10px">섹션 이름 옆 ⋯ 에서 이름 바꾸기·순서·삭제 · 항목을 누르면 수정</div></div>`;
  return h;
}
function chkAdd(sec, text) {
  text = text.trim(); if (!text) return;
  pushUndo(); chkList().items.push({ id: uid(), sec, text, done: false, due: '', memo: '' }); save();
  render(); setTimeout(() => { const el = $(`.addin[data-sec="${sec}"]`); if (el) el.focus(); }, 30);
}
function chkItemForm(id) {
  const l = chkList(), it = l.items.find(i => i.id === id); if (!it) return;
  const tasks = (ui.chkTab || 'tasks') === 'tasks';
  sheet({
    title: tasks ? '할 일' : '챙길 것',
    body: `<div class="f"><label>내용</label><input class="in" id="ciText" value="${esc(it.text)}"></div>
      <div class="f"><label>섹션</label>${pick('ciSec', Object.fromEntries(l.sections.map(s => [s.id, { n: s.name }])), it.sec)}</div>
      ${tasks ? `<div class="f"><label>언제까지 (선택)</label><input class="in" type="date" id="ciDue" value="${esc(it.due || '')}"></div>` : ''}
      <div class="f"><label>메모</label><input class="in" id="ciMemo" value="${esc(it.memo || '')}" placeholder="${tasks ? '사이트, 비용 등' : '개수, 어디에 넣을지 등'}"></div>`,
    foot: `<button class="btn big red" data-a="chk-del" data-id="${id}" style="flex:0 0 90px">삭제</button><button class="btn big pri" data-a="sheet-ok">저장</button>`,
    ok: () => { const t = $('#ciText').value.trim(); if (!t) { toast('내용을 입력해주세요'); return false; } pushUndo(); Object.assign(it, { text: t, sec: pickVal('ciSec'), due: tasks ? $('#ciDue').value : '', memo: $('#ciMemo').value.trim() }); save(); render(); },
  });
}
function chkSecForm(id) {
  const l = chkList(), isNew = !id, s = isNew ? { id: uid(), name: '' } : l.sections.find(x => x.id === id);
  const i = l.sections.indexOf(s), n = l.items.filter(x => x.sec === id).length;
  sheet({
    title: isNew ? '섹션 추가' : '섹션',
    body: `<div class="f"><label>이름</label><input class="in" id="csName" value="${esc(s.name)}" placeholder="예: 로마에서 할 일, 기내 가방"></div>
      ${isNew ? '' : `<div class="btns"><button class="btn" data-a="chk-sec-mv" data-id="${id}" data-d="-1" ${i === 0 ? 'disabled' : ''}>${ico('up', 'i s')}위로</button><button class="btn" data-a="chk-sec-mv" data-id="${id}" data-d="1" ${i === l.sections.length - 1 ? 'disabled' : ''}>${ico('down', 'i s')}아래로</button></div>`}`,
    foot: `${isNew ? '' : `<button class="btn big red" data-a="chk-sec-del" data-id="${id}" data-n="${n}" style="flex:0 0 90px">삭제</button>`}<button class="btn big pri" data-a="sheet-ok">저장</button>`,
    mount: () => setTimeout(() => $('#csName').focus(), 250),
    ok: () => { const nm = $('#csName').value.trim(); if (!nm) { toast('이름을 입력해주세요'); return false; } pushUndo(); s.name = nm; if (isNew) l.sections.push(s); save(); render(); },
  });
}
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('addin')) { e.preventDefault(); const v = e.target.value; e.target.value = ''; chkAdd(e.target.dataset.sec, v); }
});
document.addEventListener('focusout', e => {
  // keep what was typed if the field loses focus without Enter
  if (e.target.classList && e.target.classList.contains('addin') && e.target.value.trim()) { const v = e.target.value; e.target.value = ''; chkAdd(e.target.dataset.sec, v); }
});
Object.assign(A, {
  'chk-tab': el => { ui.chkTab = el.dataset.k; render(); },
  'chk-hide': () => { ui.chkHide = !ui.chkHide; render(); },
  'chk-tog': el => { const it = chkList().items.find(i => i.id === el.dataset.id); if (!it) return; pushUndo(); it.done = !it.done; save(); render(); },
  'chk-edit': el => chkItemForm(el.dataset.id),
  'chk-del': el => { pushUndo(); const l = chkList(); l.items = l.items.filter(i => i.id !== el.dataset.id); save(); closeSheet(); render(); },
  'chk-fold': (el, e) => { if (e && e.target.closest('[data-a="chk-sec-edit"]')) return; ui.chkClosed = ui.chkClosed || {}; ui.chkClosed[el.dataset.id] = !ui.chkClosed[el.dataset.id]; render(); },
  'chk-sec-add': () => chkSecForm(),
  'chk-sec-edit': el => chkSecForm(el.dataset.id),
  'chk-sec-mv': el => { const l = chkList(), i = l.sections.findIndex(s => s.id === el.dataset.id), j = i + +el.dataset.d; if (j < 0 || j >= l.sections.length) return; pushUndo(); [l.sections[i], l.sections[j]] = [l.sections[j], l.sections[i]]; save(); closeSheet(); render(); },
  'chk-sec-del': el => confirmSheet('섹션을 삭제할까요?', +el.dataset.n ? `안에 있는 ${el.dataset.n}개도 같이 지워져요 · 되돌리기로 살릴 수 있어요` : '되돌리기로 살릴 수 있어요', '삭제', () => { pushUndo(); const l = chkList(); l.sections = l.sections.filter(s => s.id !== el.dataset.id); l.items = l.items.filter(i => i.sec !== el.dataset.id); save(); closeSheet(true); render(); }),
});
