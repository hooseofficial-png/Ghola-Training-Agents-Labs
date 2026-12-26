/* สร้าง agent ใหม่ทีละขั้น: พิมพ์ช่องเดียว → ถามตอบ → ข้อมูล → เทรนจนผ่านเกณฑ์ → เปิดตัว → ส่งออกเป็น API
   agent ที่ยังไม่เสร็จ (raw) เป็นตัวสีเทา · เปิดกลับมาทำต่อได้เพราะสิ่งที่ตอบและข้อมูลเก็บกับ agent */
import { AG } from './engine.js';
import { COLORS, HATS, OUTFITS, INTAKE, PASS, norm, newId } from './data.js';

export function newAgentFlow(d) {
  const { S, $, $$, esc, api, askAi, aiErr, toast, party, calm, cur, save, add, train } = d;
  const F = () => S.nf ||= { step: 'idea', idea: '', ans: {}, log: [] };
  const STEPS = { ask: 'ถามตอบ', data: 'ข้อมูล', train: 'เทรน', show: 'เปิดตัว', api: 'ส่งออก' }, ORDER = Object.keys(STEPS);
  const RAW = { body: '#a7acb8', suit: '#a7acb8', trim: '#a7acb8', hat: 'none', outfit: 'plain', tool: 'none', extra: 'none' };
  const here = () => S.open && S.view === 'labs';
  const stepOf = a => {
    const f = F();
    if (a.draft) return f.step === 'ask' ? 'ask' : 'idea';
    if (a.raw) return f.id === a.id && ['ask', 'data', 'train'].includes(f.step) ? f.step : a.running || a.train.runs.length || S.train?.id === a.id ? 'train' : 'data';
    return f.id === a.id && ['api', 'train'].includes(f.step) ? f.step : 'show';
  };
  const active = a => a.draft || a.raw || (S.nf?.id === a.id && ['show', 'api', 'train'].includes(S.nf.step));
  const go = step => { const a = cur(), f = F(); f.step = step; f.id = a.draft ? null : a.id; d.render(); scrollTo(0, 0); };

  /* ---------- ตัวละคร: สีเทาและมีเครื่องหมาย ? จนกว่าจะเสร็จ ---------- */
  function ghost(c) {
    const x = c.getContext('2d'), dark = document.body.dataset.bg === 'black';
    AG.draw(x, RAW, { pose: c.dataset.pose || 'idle', face: 'sleep', t: 2 });
    x.globalCompositeOperation = 'source-in'; x.fillStyle = dark ? '#5a5a63' : '#c6c6cd'; x.fillRect(0, 0, 34, 36); x.globalCompositeOperation = 'source-over';
    x.fillStyle = dark ? '#121214' : '#ffffff';
    for (const [px, py, w, h] of [[14, 9, 6, 2], [13, 10, 2, 2], [19, 10, 2, 3], [17, 13, 2, 2], [16, 14, 2, 2], [16, 18, 2, 2]]) x.fillRect(px, py, w, h);
  }
  const ghostTag = cls => `<canvas class="nf-ghost ${cls}" width="34" height="36" data-ghost aria-label="ยังไม่เปิดเผยหน้าตา" role="img"></canvas>`;
  const body = (look, pose = 'cheer', cls = '') => `<canvas class="${cls}" width="34" height="36" data-body="${pose}" data-face="smile" data-look='${JSON.stringify(look)}'></canvas>`;

  /* ---------- หัวของทุกขั้น ---------- */
  const head = step => {
    const n = ORDER.indexOf(step) + 1;
    return `<div class="nf-top">${step === 'idea' ? `<select id="pickA" aria-label="agent ที่กำลังทำ"><option value="">สร้างตัวใหม่</option>${S.agents.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><span class="grow"></span><button data-a="pickImport">นำเข้าไฟล์</button><input type="file" id="imp" accept=".json" hidden>`
      : `<button class="nf-ic" data-a="nfBack" aria-label="ย้อนกลับ">←</button><div class="nf-segs" role="img" aria-label="ขั้นที่ ${n} จาก 5">${ORDER.map((_, i) => `<span class="${i < n ? 'on' : ''} ${i === n - 1 ? 'now' : ''}"></span>`).join('')}</div><span class="nf-t">${STEPS[step]}</span>`}</div>`;
  };

  /* ---------- ขั้นที่ 0: ช่องเดียว ---------- */
  const idea = () => `<div class="nf-hero">
    <div class="nf-h"><h1>อยากให้ agent ทำอะไร</h1>${ghostTag('peek')}</div>
    <form id="nfStart" class="nf-box"><textarea id="nfIdea" aria-label="อยากให้ agent ทำหน้าที่อะไร" maxlength="500" placeholder="เช่น สรุปงานทีมและเตือนกำหนดส่ง">${esc(F().idea)}</textarea><button class="go nf-ic" aria-label="เริ่ม" ${F().idea.trim() ? '' : 'disabled'}>↑</button></form>
    <div class="nf-chips" role="group" aria-label="ตัวอย่างหน้าที่">${['สรุปงานทีม', 'ตอบลูกค้า', 'ตรวจเอกสาร'].map(t => `<button data-a="nfEg" data-v="${t}">${t}</button>`).join('')}</div></div>`;

  /* ---------- ขั้นที่ 1: ถามทีละข้อ ---------- */
  const need = () => Object.keys(INTAKE).find(k => !F().ans[k]);
  const asking = () => F().redo || need();
  const question = k => F().qs?.[k] || INTAKE[k];
  function push(msg) { F().log.push(msg); F().fresh = true; }
  function ask() {
    const f = F(), k = asking(); f.typing = true; show();
    clearTimeout(f.timer); f.timer = setTimeout(() => { f.typing = false; push({ t: k ? question(k).q : 'สรุปให้แล้ว ตรงไหม' }); show(); }, calm() ? 0 : 450);
  }
  async function start() {
    const f = F(), t = f.idea.trim(); if (!t || f.busy) return;
    if (S.guest) return d.signIn();
    f.busy = true; f.step = 'ask'; f.ans = {}; f.redo = null; f.qs = null; f.log = []; f.note = ''; push({ me: 1, t }); f.typing = true; show();
    if (S.sample) try { const r = await askAi('intake', { idea: t }); f.qs = r.questions; if (r.sum) push({ t: r.sum, small: 1 }); } catch (e) { f.note = aiErr(e) + ' ใช้คำถามมาตรฐานแทน'; }
    else f.note = S.aiWhy + ' ใช้คำถามมาตรฐานแทน';
    f.busy = false; ask();
  }
  function reply(t) {
    const f = F(), k = asking(); t = t.trim(); if (!t || !k || f.typing) return;
    f.ans[k] = t.slice(0, k === 'name' ? 40 : 300); f.redo = null; push({ me: 1, t }); $('#nfMsg') && ($('#nfMsg').value = ''); ask();
  }
  const rows = a => {
    const x = a.draft || F().id !== a.id && !a.intake ? { idea: F().idea, ...F().ans } : { ...a.intake, name: a.name };
    return [['idea', 'หน้าที่'], ...Object.entries(INTAKE).map(([k, v]) => [k, v.label])].map(([k, label]) => ({ k, label, v: x[k] || '' }));
  };
  const rowList = a => `<dl class="nf-rows">${rows(a).map(r => `<div class="${r.v ? 'on' : ''}"><dt>${r.label}</dt><dd>${esc(r.v || '—')}</dd>${r.v && r.k !== 'idea' ? `<button class="link" data-a="nfEdit" data-v="${r.k}" aria-label="แก้${r.label}">แก้</button>` : '<span></span>'}</div>`).join('')}</dl>`;
  const side = a => `<aside class="nf-side" aria-label="สรุป agent">${ghostTag('')}${rowList(a)}</aside>`;
  const chat = a => {
    const f = F(), k = asking(), done = !k && !f.typing;
    return `<div class="nf-split"><section class="nf-chat"><div class="nf-log" id="nfLog" aria-live="polite">
      ${f.log.map((m, i) => `<p class="${m.me ? 'me' : 'ai'} ${m.small ? 'small' : ''} ${f.fresh && i === f.log.length - 1 ? 'pop' : ''}">${esc(m.t)}</p>`).join('')}
      ${f.typing ? '<span class="nf-typing" role="status" aria-label="กำลังพิมพ์"><i></i><i></i><i></i></span>' : ''}
      ${k && !f.typing ? `<div class="nf-chips stagger">${question(k).opts.map(o => `<button data-a="nfOpt" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : ''}
      ${done ? `<button class="go nf-next pop" data-a="nfConfirm" ${f.making ? 'disabled' : ''}>${f.making ? 'กำลังเขียนหน้าที่…' : 'ตรงแล้ว ไปต่อ'}</button>` : ''}</div>
      ${f.note ? `<p class="mut">${esc(f.note)}</p>` : ''}
      <form id="nfReply" class="nf-input"><input id="nfMsg" aria-label="คำตอบของคุณ" maxlength="300" autocomplete="off" placeholder="${k ? 'พิมพ์คำตอบเอง' : 'กด แก้ ในสรุปเพื่อเปลี่ยนคำตอบ'}" ${k ? '' : 'disabled'}><button class="go nf-ic" aria-label="ส่ง" ${k ? '' : 'disabled'}>↑</button></form></section>${side(a)}</div>`;
  };

  /* สรุปคำตอบเป็น agent · ใช้ AI เขียนหน้าที่ถ้าใช้ได้ ไม่ได้ก็ใช้คำตอบของผู้ใช้ตรง ๆ */
  async function confirmAnswers() {
    const f = F(), a = cur(); if (f.making || need()) return; f.making = true; show();
    const x = f.ans, intake = { idea: f.idea.trim(), who: x.who, out: x.out, tone: x.tone, ban: x.ban };
    let v = { role: `${intake.idea}\nทำงานให้: ${x.who}\nผลลัพธ์ที่ต้องการ: ${x.out}`, rules: x.ban, voice: x.tone, tag: intake.idea.slice(0, 90) };
    if (S.sample) try {
      const r = (await askAi('design', { idea: `${intake.idea}\nทำงานให้: ${x.who}\nผลลัพธ์: ${x.out}\nน้ำเสียง: ${x.tone}\nข้อห้าม: ${x.ban}\nชื่อ: ${x.name}`, draft: true, agent: d.wire(a) })).d;
      v = { ...v, role: r.role || v.role, rules: r.rules || v.rules, voice: r.voice || v.voice, tag: r.tag || v.tag, group: r.group, skills: r.skills, axes: r.axes };
    } catch (e) { toast(aiErr(e) + ' ใช้คำตอบของคุณเป็นหน้าที่แทน'); }
    const next = norm({ ...a, ...Object.fromEntries(Object.entries(v).filter(([, y]) => y != null)), name: x.name, kind: 'agent' });
    Object.assign(a, next, { intake, raw: true, look: RAW });
    let ok;
    if (a.draft) { f.step = 'data'; f.id = a.id; ok = await add(a); if (ok) { S.draft = d.fresh(); S.know[S.draft.id] = []; } else { f.step = 'ask'; f.id = null; } }
    else { ok = await save(a, true) !== false; if (ok) f.step = 'data'; }
    f.making = false; if (ok) go('data'); else show();
  }

  /* ---------- ขั้นที่ 2: ข้อมูล 3 กลุ่ม ---------- */
  const GROUPS = { gdoc: ['เอกสารที่เกี่ยวข้อง', 'คู่มือ แผนงาน ระเบียบ'], gown: ['ข้อมูลเฉพาะตัว', 'เรื่องของคุณหรือทีม ที่คนนอกไม่รู้'], gtrn: ['ข้อมูลสำหรับเทรน', 'ตัวอย่างงานที่ดี หรือบรรทัดละข้อ "คำถาม => คำตอบ"'] };
  const groupOf = f => GROUPS[f.id.slice(0, 4)] ? f.id.slice(0, 4) : 'gdoc';
  const filesIn = (a, g) => [...d.files(S.know[a.id] || []).filter(f => groupOf(f) === g).map(f => ({ n: f.name, del: 'nfDel', v: f.id })),
    ...(g === 'gtrn' ? a.sets.map(id => ({ n: `${d.setBy(id)?.name || 'ชุดข้อมูล'} · ${(d.setBy(id)?.n || 0).toLocaleString()} ข้อ`, del: 'nfUnset', v: id })) : [])];
  const data = a => {
    const R = S.reading, n = d.files(S.know[a.id] || []).length + a.sets.length;
    return `<div class="nf-split"><section class="nf-main"><h1>ให้ agent รู้อะไรบ้าง</h1>${Object.entries(GROUPS).map(([g, [t, hint]]) => `<section class="nf-group" data-g="${g}"><div class="nf-gh"><div><h2>${t}</h2><p class="mut">${esc(hint)}</p></div><label class="nf-add">+ เพิ่ม<input type="file" multiple data-group="${g}" aria-label="เพิ่ม${t}" accept=".pdf,.docx,.txt,.md,.csv,.tsv,.json,.jsonl,.srt" ${R ? 'disabled' : ''}></label></div>
      ${filesIn(a, g).map(f => `<div class="nf-file"><span>${esc(f.n)}</span><button class="link" data-a="${f.del}" data-v="${esc(f.v)}" aria-label="ลบ ${esc(f.n)}">×</button></div>`).join('')}
      ${R?.group === g ? `<div class="nf-file busy"><span>กำลังอ่าน ${esc(R.name)} <b id="pct">${R.pct}%</b></span><button class="link" data-a="stopRead">หยุด</button></div>` : ''}</section>`).join('')}
      ${!S.know[a.id] ? '<p class="mut">กำลังโหลดไฟล์…</p>' : ''}<div class="nf-end"><button class="go big" data-a="nfToTrain" ${R ? 'disabled' : ''}>${n ? 'ไปเทรน' : 'ไปเทรนโดยไม่มีไฟล์'}</button></div></section>${side(a)}</div>`;
  };
  async function upload(list, g) {
    if (S.reading) return toast('รอไฟล์ก่อนหน้าให้เสร็จก่อน'); const a = cur(), err = [];
    for (const file of list) {
      const R = S.reading = { name: file.name, group: g, pct: 0, at(v) { this.pct = Math.min(99, Math.round(v * 100)); const p = $('#pct'); if (p) p.textContent = this.pct + '%'; } }; if (cur() !== a) break; show();
      try {
        // ไฟล์คู่คำถาม-คำตอบในกลุ่มเทรนกลายเป็นชุดข้อมูล: 70% ใช้สอน 30% กันไว้เป็นข้อสอบ
        const made = g === 'gtrn' && await asSet(a, file);
        if (!made) await d.addKnow(file.name, d.pieces(file, R), file.size, R, g);
      } catch (e) { console.warn(e); err.push(`${file.name}: ${/[ก-๙]/.test(e.message) ? e.message : 'อ่านไฟล์ไม่ได้'}`); if (R.stop) break; }
    }
    S.reading = null; if (cur() === a) show(); toast(err.length ? err.join(' · ') : 'เพิ่มข้อมูลแล้ว');
  }
  async function asSet(a, file) {
    const x = file.name.split('.').pop().toLowerCase(); if (!['txt', 'md', 'csv', 'tsv', 'json', 'jsonl'].includes(x) || file.size > 20e6) return false;
    const text = await file.text(); if ((x === 'txt' || x === 'md') && !text.includes('=>')) return false;
    let raw; try { raw = d.parseSet(file.name, text); } catch { return false; }
    const pairs = d.cleanRows(raw).rows.filter(r => r[1]); if (!pairs.length) return false;
    if (a.sets.length >= 6) throw Error('ใช้ชุดข้อมูลได้สูงสุด 6 ชุดต่อ agent');
    const s = { id: newId(), name: file.name.replace(/\.[^.]+$/, '').slice(0, 80), desc: '', from: null };
    await api('PUT', 'sets/' + s.id, { name: s.name, desc: '', rows: pairs });
    S.rows[s.id] = pairs; S.sets.unshift({ ...s, ...d.meta(pairs), at: Date.now() }); a.sets = [...a.sets, s.id]; await save(a, true); return true;
  }

  /* ---------- ขั้นที่ 3: วงเทรน Objective → Plan → Execute → Evaluate → ผ่านเกณฑ์? ---------- */
  const NODES = [['Objective', 50, 18], ['Plan', 50, 86], ['Execute', 79.3, 150], ['Evaluate', 76.5, 259], ['ผ่านเกณฑ์?', 50, 306], ['Save Result', 50, 374]];
  const AT = { exam: 0, answer: 0, judge: 0, learn: 1, try: 2, duel: 3, tryTest: 4, duelTest: 4 }, ARC = [0, 0, 125, 240, 346, 346], POSE = ['look', 'write', 'walk', 'scan', 'look', 'idle'];
  const trainView = () => `<div class="nf-train"><section class="nf-left" aria-label="วงเทรน"><h1 id="nfTH"></h1>
    <div class="nf-loop" id="nfLoop"><svg viewBox="0 0 340 392" aria-hidden="true"><g fill="none" stroke="var(--line)" stroke-width="6"><path d="M170 30V80"/><circle cx="170" cy="196" r="110"/></g><circle id="nfArc" cx="170" cy="196" r="110" fill="none" stroke="var(--ink)" stroke-width="6" stroke-dasharray="0 700" transform="rotate(-90 170 196)"/><rect id="nfDot" x="165" y="81" width="10" height="10" fill="var(--vio)"/><path id="nfSaveLine" d="M170 312V362" fill="none" stroke="var(--line)" stroke-width="6"/></svg>
      ${ghostTag('mid')}<ol>${NODES.map(([t, x, y], i) => `<li data-n="${i}" style="left:${x}%;top:${y}px" class="${i === 4 ? 'gate' : ''}">${t}</li>`).join('')}</ol><span class="nf-no">ยังไม่ผ่าน</span><span class="nf-yes">ผ่าน</span></div>
    <p class="mut" id="nfMsg3"></p><div class="nf-rounds" id="nfRounds"></div><div class="nf-actions" id="nfActs"></div></section>
    <section class="nf-right" aria-label="กิจกรรมและทดสอบ"><div class="nf-tabs" role="group" aria-label="มุมมอง"><button data-a="nfTab" data-v="feed" id="nfTabFeed">กิจกรรม</button><button data-a="nfTab" data-v="try" id="nfTabTry">ลองใช้</button></div>
      <div class="nf-pane" id="nfFeedPane"><ol class="nf-feed" id="nfFeed" aria-label="กิจกรรมการเทรน"></ol><p class="nf-now" id="nfNow" role="status"></p></div>
      <div class="nf-pane" id="nfTryPane"><div class="nf-log nf-sand" id="nfSand" aria-live="polite"></div>
        <form id="nfSay" class="nf-input"><textarea id="nfQ" rows="1" aria-label="ข้อความถึง agent" maxlength="4000" placeholder="ถาม หรือสั่งงาน"></textarea><button class="go nf-ic" aria-label="ส่ง">↑</button></form></div></section></div>`;

  /* ---------- กิจกรรมสด: มาจากขั้นที่ server ทำเสร็จจริง ---------- */
  const clock = t => new Date(t).toLocaleTimeString('th-TH', { hour12: false });
  const row = e => `<li class="pop"><div><b>${esc(e.tag)}</b>${e.at ? `<time>${clock(e.at)}</time>` : ''}${e.score ? `<strong>${esc(e.score)}</strong>` : ''}</div><p>${esc(e.text)}</p>${e.sub ? `<p class="mut">${esc(e.sub)}</p>` : ''}</li>`;
  const past = a => a.train.exam.filter(x => x.score != null).map(x => ({ tag: x.set === 'test' ? 'ข้อสอบจริง' : 'ข้อฝึก', text: x.q, sub: x.ans, score: `${x.score}/10` }));
  function paintFeed(a, T) {
    const list = T?.feed.length ? T.feed : T?.on ? [] : past(a), box = $('#nfFeed'), sig = `${a.id}:${T?.feed.length ? T.run : 'past'}`;
    if (box.dataset.sig !== sig || box.childElementCount > list.length) { box.dataset.sig = sig; box.innerHTML = ''; }
    const fresh = list.slice(box.childElementCount); if (fresh.length) { const stick = box.scrollHeight - box.scrollTop - box.clientHeight < 80; box.insertAdjacentHTML('beforeend', fresh.map(row).join('')); if (stick) box.scrollTop = 1e7; }
    now(a);
  }
  function now(a) {
    const e = $('#nfNow'), T = S.train?.id === a.id ? S.train : null; if (!e) return false;
    if (!T?.on) { e.textContent = $('#nfFeed').childElementCount ? '' : 'กดเริ่มเทรน แล้วสิ่งที่ agent ทำจะขึ้นตรงนี้'; return false; }
    if (!e.firstElementChild) e.innerHTML = '<span class="nf-typing" aria-hidden="true"><i></i><i></i><i></i></span><span></span><time aria-hidden="true"></time>';
    if (e.children[1].textContent !== T.msg) e.children[1].textContent = T.msg;
    e.children[2].textContent = Math.round((Date.now() - T.since) / 1000) + ' วิ';
    return true;
  }
  let timer; // นับวินาทีของขั้นที่กำลังรอ
  function tick(a) { clearInterval(timer); timer = setInterval(() => { if (!here() || cur() !== a || !now(a)) clearInterval(timer); }, 1000); }

  /* ---------- ลองใช้: คุยกับ agent ตัวจริงผ่าน server ---------- */
  const TRIES = ['แนะนำตัวหน่อย', 'ตอนนี้คุณช่วยอะไรได้บ้าง', 'ร่างข้อความแจ้งทีมให้หน่อย'];
  const talk = a => (S.talk[a.id] ||= []);
  function paintSand(a) {
    const box = $('#nfSand'); if (!box) return; const T = talk(a), busy = F().saying === a.id;
    box.innerHTML = (T.length ? '' : S.sample ? `<p class="mut">ลองถามหรือสั่งงาน ${esc(a.name)} ได้เลย ใช้เครดิตเหมือนใช้งานจริง</p><div class="nf-chips stagger">${TRIES.map(t => `<button data-a="nfTry" data-v="${t}">${t}</button>`).join('')}</div>` : `<p class="mut">${esc(S.aiWhy)}</p>`)
      + T.map((m, i) => `<p class="${m.me ? 'me' : 'ai'} ${m.bad ? 'bad' : ''} ${i >= T.length - 1 && F().said ? 'pop' : ''}">${esc(m.t)}</p>`).join('') + (busy ? '<span class="nf-typing" role="status" aria-label="กำลังตอบ"><i></i><i></i><i></i></span>' : '');
    box.scrollTop = 1e7; F().said = false;
    $('#nfQ').disabled = !S.sample; $('#nfSay button').disabled = !S.sample || !!F().saying;
  }
  async function say(q) {
    const a = cur(), f = F(); q = q.trim(); if (!q || f.saying || !S.sample) return;
    const T = talk(a), old = T.filter(m => !m.bad).slice(-8).map(({ me, t }) => ({ me, t }));
    T.push({ me: 1, t: q }); f.saying = a.id; f.said = true; if ($('#nfQ')) $('#nfQ').value = ''; paintSand(a);
    try { T.push({ t: (await askAi('chat', { agent: a.id, q, old })).text }); } catch (e) { T.push({ t: aiErr(e), bad: 1 }); }
    F().saying = null; F().said = true; if (here() && cur() === a) paintSand(a);
  }

  function paintTrain(a) {
    if (!$('#nfLoop')) return;
    const T = S.train?.id === a.id ? S.train : null, run = a.train.runs[0], on = !!T?.on, passed = !on && !!run && run.after >= PASS;
    const at = on ? AT[T.phase] ?? 0 : passed ? 5 : run ? 4 : 0, ep = (on ? T.epochs : run?.epochs || T?.epochs || []).filter(e => e.n > 0);
    $('#nfTH').textContent = on ? (T.round && T.phase && AT[T.phase] ? `เทรนรอบ ${T.round}` : 'กำลังเตรียมข้อสอบ') : passed ? 'ผ่านเกณฑ์แล้ว' : run ? 'ยังไม่ผ่านเกณฑ์' : 'เทรนจนกว่าจะผ่าน';
    $('#nfLoop').classList.toggle('run', on); $('#nfLoop').classList.toggle('back', on && at === 1 && T.round > 1);
    $('#nfArc').setAttribute('stroke-dasharray', `${ARC[at]} 700`); $('#nfSaveLine').setAttribute('stroke', passed ? 'var(--ink)' : 'var(--line)');
    $$('#nfLoop li').forEach(li => { const cur_ = +li.dataset.n === at && (on || passed); li.classList.toggle('on', cur_); cur_ ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); });
    const g = $('#nfLoop canvas'), pose = passed ? 'cheer' : on ? POSE[at] : 'idle'; if (g.dataset.pose !== pose) { g.dataset.pose = pose; ghost(g); }
    $('#nfMsg3').textContent = T?.msg && (on || T.err) ? T.msg : run ? `สอบ ${run.test} ข้อที่ไม่เคยใช้ตอนเรียน ได้ ${run.after}/100 (ก่อนเทรน ${run.before}) · เกณฑ์ ${PASS}` : S.sample ? `เกณฑ์ผ่าน ${PASS}/100 ลองสูงสุด 5 รอบ` : S.aiWhy;
    const have = $$('#nfRounds>div').length;
    $('#nfRounds').innerHTML = ep.map((e, i) => `<div class="${e.keep === false ? 'no' : ''} ${i >= have ? 'pop' : ''}"><span>รอบ ${Number(e.n)}<br>${e.score >= PASS ? 'ผ่านชุดฝึก' : e.keep === false ? 'ไม่ใช้' : 'ยังไม่ผ่าน'}</span><strong>${Number(e.score) || 0}</strong></div>`).join('');
    const why = on ? '' : !a.raw ? `<button class="go big" data-a="nfShow">กลับไปหน้าเปิดตัว</button>${S.sample ? '<button data-a="nfTrain">เทรนอีกรอบ</button>' : ''}` : passed ? '<button class="go big pop" data-a="nfFinish">เสร็จสิ้น</button>'
      : !S.sample ? '<button class="go big" data-a="nfFinish">เปิดตัวโดยยังไม่เทรน</button>'
        : run ? `<button class="go big" data-a="nfTrain">เทรนอีกรอบ</button><button data-a="nfMore">เพิ่มข้อมูล</button><button class="link" data-a="nfFinish">เสร็จสิ้นทั้งที่ยังไม่ผ่าน</button>`
          : `<button class="go big" data-a="nfTrain">${a.running ? 'ทำต่อ' : 'เริ่มเทรน'}</button><button class="link" data-a="nfFinish">ข้ามการเทรน</button>`;
    $('#nfActs').innerHTML = on ? '<button data-a="stop">หยุดเทรน</button><button class="go big" disabled>เสร็จสิ้น</button>' : why;
    // เทรนจบแล้วสลับไปช่องลองใช้ให้เอง · ระหว่างเทรนดูได้แค่กิจกรรม
    const f = F(), canTry = !on && (!!run || !a.raw);
    if (f.wasOn && !on && !T?.err) f.tab = 'try';
    if (on && !f.wasOn) { f.tab = 'feed'; tick(a); }
    f.wasOn = on; if (!canTry) f.tab = 'feed'; else f.tab ||= 'try';
    for (const [k, id] of [['feed', 'Feed'], ['try', 'Try']]) { $(`#nfTab${id}`).setAttribute('aria-pressed', f.tab === k); $(`#nf${id}Pane`).hidden = f.tab !== k; }
    $('#nfTabTry').disabled = !canTry;
    paintFeed(a, T); if (f.tab === 'try') paintSand(a);
  }

  /* ---------- ขั้นที่ 4: หน้าตาจริงและคะแนน ---------- */
  const randomLook = () => { const one = l => l[Math.floor(Math.random() * l.length)], c = COLORS.filter(x => x !== RAW.body && x !== '#ffffff').sort(() => Math.random() - .5); return { body: c[0], suit: c[1], trim: c[2], hat: one(Object.keys(HATS)), outfit: one(Object.keys(OUTFITS)), tool: 'none', extra: 'none' }; };
  async function finish() {
    const a = cur(), f = F(); if (f.making) return; f.making = true;
    Object.assign(a, { raw: false, look: randomLook() });
    const ok = await save(a, true) !== false; f.making = false;
    if (!ok) { Object.assign(a, { raw: true, look: RAW }); return show(); }
    f.spin = true; go('show'); spin(a);
  }
  function spin(a) {
    const c = () => $('#nfFace'); let i = 0;
    const end = () => { F().spin = false; const x = c(); if (x && cur() === a) { x.dataset.look = JSON.stringify(a.look); d.paint($('#main')); $('.nf-stage')?.classList.remove('spin'); party(); } };
    if (calm()) return end();
    const t = setInterval(() => { const x = c(); if (!x || ++i > 9) { clearInterval(t); return end(); } x.dataset.look = JSON.stringify(randomLook()); d.paint(x.parentNode); }, 120);
  }
  function scores(a) {
    const run = a.train.runs[0], density = Math.min(100, d.power(a).know), acc = run ? run.after : null;
    const mean = kind => { const l = a.train.exam.filter(x => x.kind === kind && x.score != null); return l.length ? Math.round(l.reduce((s, x) => s + x.score, 0) / l.length * 10) : null; };
    return { density, acc, total: acc == null ? null : Math.round((density + acc) / 2), traits: [['ความรู้', density], ['ตอบจากข้อมูล', mean('knowledge')], ['ตัดสินใจ', mean('behavior')], ['ทำตามกติกา', mean('safety')], ['ตรงตัวอย่างคุณ', mean('owner')]] };
  }
  const reveal = a => {
    const s = scores(a), sw = COLORS.map(c => `<button data-a="nfLook" data-k="body" data-v="${c}" aria-pressed="${a.look.body === c}" aria-label="สี ${c}" style="--c:${c}"></button>`).join('');
    const opts = (k, o) => `<div class="nf-chips">${Object.entries(o).map(([v, n]) => `<button data-a="nfLook" data-k="${k}" data-v="${v}" aria-pressed="${a.look[k] === v}">${n}</button>`).join('')}</div>`;
    return `<div class="nf-show"><section aria-label="หน้าตา"><div class="nf-stage ${F().spin ? 'spin' : ''}" style="--tint:${a.look.body}"><canvas id="nfFace" width="34" height="36" data-body="cheer" data-face="smile" data-look='${JSON.stringify(F().spin ? RAW : a.look)}'></canvas><button data-a="nfDice">สุ่มใหม่</button></div>
      <div class="sw">${sw}</div>${opts('hat', HATS)}${opts('outfit', OUTFITS)}</section>
      <section aria-label="คะแนน"><div><input id="nfName" class="nf-name" aria-label="ชื่อ agent" maxlength="40" value="${esc(a.name)}"><p class="mut">${esc(a.tag)}</p></div>
      <div class="nf-score"><div><strong data-to="${s.total ?? ''}">${s.total ?? '–'}</strong><span>คะแนน Agentics</span></div><div>${[['ความแน่นของข้อมูล', s.density], ['ความแม่นยำ', s.acc]].map(([t, v]) => `<div><p><span>${t}</span><b>${v == null ? 'ยังไม่ได้สอบ' : v + '%'}</b></p><i><i style="width:${v ?? 0}%"></i></i></div>`).join('')}</div></div>
      <h2>คุณสมบัติ</h2><div class="nf-traits">${s.traits.map(([t, v], row) => `<div role="img" aria-label="${t} ${v == null ? 'ยังไม่ได้วัด' : v + ' จาก 100'}"><span>${t}</span><span>${v == null ? '<em class="mut">ยังไม่ได้วัด</em>' : Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(v / 10) ? 'on' : ''}" style="--c:${a.look.body};--d:${(row * 2 + i) * 30}ms"></i>`).join('')}</span></div>`).join('')}</div>
      <div class="nf-actions start"><button class="go big" data-a="nfApi">ส่งออกเป็น API</button><button data-a="nfToTrain">ลองคุย</button><button data-a="nfMore">เพิ่มข้อมูล</button><button class="link" data-a="nfEditor">ตั้งค่าเพิ่มเติม</button></div></section></div>`;
  };
  function countScore() { const e = $('.nf-score strong'); const to = +e?.dataset.to; if (!e?.dataset.to || calm()) return; const t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / 900); e.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && e.isConnected) requestAnimationFrame(f); }; e.textContent = '0'; requestAnimationFrame(f); }

  /* ---------- ขั้นที่ 5: ส่งออกเป็น API อย่างเดียว ---------- */
  const places = a => d.placesOf(a).filter(x => x.on);
  const apiView = a => {
    const f = F(), mine = f.secretFor === a.id ? f.secret : '', linked = places(a);
    return `<div class="nf-api"><div class="nf-link ${linked.length ? 'done' : mine ? 'wait' : ''}" role="img" aria-label="${esc(a.name)} เชื่อมกับแอปอื่นผ่าน API"><div class="nf-badge" style="--tint:${a.look.body}">${body(a.look, 'idle')}</div><div class="nf-dots">${'<i></i>'.repeat(6)}</div><div class="nf-badge to">QUARK</div></div>
      <h1>ใช้ ${esc(a.name)} ใน QUARK</h1>
      <section class="nf-key" aria-label="API key"><div><span class="mut">API key</span><code>${mine ? 'hoose_ag_••••••••' + esc(mine.slice(-4)) : 'hoose_ag_••••••••••••'}</code></div>${mine ? '<button class="go" data-a="nfCopy">คัดลอก</button>' : `<button class="go" data-a="nfKey" ${f.keying ? 'disabled' : ''}>สร้าง key</button>`}</section>
      ${f.showKey && mine ? `<input id="secret" readonly aria-label="API key เต็ม" value="${esc(mine)}">` : ''}
      <ol>${['สร้างและคัดลอก API key', 'ใน QUARK เปิด Agents › Import › API key', 'วาง แล้วเรียกใช้ได้เลย'].map((t, i) => `<li class="${linked.length || mine && !i ? 'on' : ''}">${t}</li>`).join('')}</ol>
      <p role="status" class="mut">${linked.length ? 'เชื่อมแล้ว: ' + linked.map(x => esc(x.p)).join(', ') : mine ? 'key เต็มแสดงครั้งเดียว ออกจากหน้านี้แล้วจะดูอีกไม่ได้ · รอแอปมาเรียกใช้' : 'แอปที่ได้ key นี้เรียก agent ตัวนี้ได้ ยกเลิกได้ทุกเมื่อ'}</p>
      <div class="nf-actions"><button class="link" data-a="nfEditor">จัดการ key และตั้งค่า</button><button class="link" data-a="nfNew">สร้างตัวใหม่</button></div></div>`;
  };
  async function makeKey() {
    const a = cur(), f = F(); if (f.keying) return; f.keying = true; show();
    try { const r = await api('POST', `agents/${a.id}/keys`, { name: 'QUARK', scopes: ['*'] }); a.keys = r.keys; f.secret = r.secret; f.secretFor = a.id; f.showKey = false; } catch (e) { toast(aiErr(e)); }
    f.keying = false; show(); watch(a);
  }
  function watch(a) { // รอดูว่ามีแอปเรียกใช้จริงหรือยัง
    const f = F(); clearTimeout(f.poll); let n = 0;
    const tick = async () => {
      if (!here() || cur() !== a || f.step !== 'api' || ++n > 100) return;
      try { const x = (await api('GET', 'boot')).agents.find(y => y.id === a.id); if (x) { const was = places(a).length; a.keys = d.load(x).keys; if (places(a).length !== was && cur() === a && f.step === 'api') { show(); party(); return; } } } catch { return; }
      f.poll = setTimeout(tick, 6000);
    };
    f.poll = setTimeout(tick, 6000);
  }

  /* ---------- แสดงผล ---------- */
  function show() {
    if (!here()) return; const a = cur(); if (!a || !active(a)) return d.render();
    const step = stepOf(a), M = $('#main'), f = F(), key = a.id + step;
    if (step === 'train' && f.shown === key && $('#nfLoop')) return paintTrain(a);
    const typed = $('#nfMsg')?.value, focus = ['nfMsg', 'nfIdea', 'nfName'].includes(document.activeElement?.id) ? document.activeElement.id : f.focus;
    const view = step === 'idea' ? idea() : step === 'ask' ? chat(a) : step === 'data' ? data(a) : step === 'train' ? trainView() : step === 'show' ? reveal(a) : apiView(a);
    M.innerHTML = `<div class="nf ${f.shown === key ? '' : 'nf-in'}" data-step="${step}">${head(step)}${view}</div>`;
    $$('canvas[data-ghost]', M).forEach(ghost); d.paint(M);
    if (step === 'train') { if (f.tabFor !== a.id) { f.tabFor = a.id; f.tab = null; f.wasOn = false; } if (S.train?.id === a.id && S.train.on) f.wasOn = false; paintTrain(a); }
    if (step === 'show' && f.shown !== key) countScore();
    const log = $('#nfLog'); if (log) log.scrollTop = 1e6;
    if ($('#nfMsg') && typed) $('#nfMsg').value = typed;
    if (focus) $('#' + focus)?.focus({ preventScroll: true });
    f.shown = key; f.fresh = false; f.focus = null;
  }
  const load = a => { if (!a.draft && !S.know[a.id]) d.know(a.id).then(() => cur() === a && here() && show()).catch(e => toast(aiErr(e))); if (a.sets.length) Promise.all(a.sets.map(d.rowsOf)).catch(() => toast('โหลดชุดข้อมูลไม่สำเร็จ')); };

  const actions = {
    nfEg: v => { F().idea = v; show(); $('#nfIdea').focus(); },
    nfOpt: v => reply(v),
    nfEdit: k => { const a = cur(), f = F(); if (f.typing || f.making) return; if (!a.draft && f.loaded !== a.id) { f.loaded = a.id; f.idea = a.intake?.idea || a.role; f.ans = { ...a.intake, name: a.name }; delete f.ans.idea; f.log = []; f.qs = null; } f.step = 'ask'; f.id = a.draft ? null : a.id; f.redo = k; push({ t: question(k).q }); d.render(); $('#nfMsg')?.focus(); },
    nfConfirm: () => confirmAnswers(),
    nfBack: () => { const a = cur(), f = F(), s = stepOf(a); clearTimeout(f.timer); f.typing = false; f.busy = false; if (s === 'ask') { if (a.draft) go('idea'); else go('data'); } else if (s === 'data') actions.nfEdit('name'); else if (s === 'train') go(a.raw ? 'data' : 'show'); else if (s === 'show') { d.leave(); } else go('show'); },
    nfToTrain: () => { if (!cur().raw) F().tab = 'try'; go('train'); },
    nfMore: () => { const a = cur(); if (!a.raw) return actions.nfEditor(); go('data'); },
    nfTrain: () => { S.depth = 'deep'; train(cur().running); },
    nfFinish: () => finish(),
    nfTab: v => { F().tab = v; paintTrain(cur()); if (v === 'try') $('#nfQ')?.focus(); },
    nfTry: v => say(v),
    nfShow: () => go('show'),
    nfDice: () => { const a = cur(); a.look = randomLook(); save(a); F().spin = true; show(); spin(a); },
    nfLook: (v, b) => { const a = cur(), k = b.dataset.k; a.look = { ...a.look, [k]: v }; save(a); show(); },
    nfApi: () => { go('api'); if (F().secretFor === cur().id) watch(cur()); },
    nfKey: () => makeKey(),
    nfCopy: async () => { const f = F(); try { await navigator.clipboard.writeText(f.secret); toast('คัดลอก key แล้ว'); party($('[data-a=nfCopy]')); } catch { f.showKey = true; show(); $('#secret')?.select(); toast('เลือกไว้ให้แล้ว กดคัดลอกจากแป้นพิมพ์'); } },
    nfEditor: () => { S.nf = null; d.render(); scrollTo(0, 0); },
    nfNew: () => { S.nf = null; S.cur = null; d.render(); scrollTo(0, 0); },
    nfDel: async v => { const a = cur(); try { await api('DELETE', `agents/${a.id}/knowledge?file=${encodeURIComponent(v)}`); S.know[a.id] = S.know[a.id].filter(k => (k.file || k.id) !== v); show(); } catch (e) { toast(aiErr(e)); } },
    nfUnset: async v => { const a = cur(); a.sets = a.sets.filter(x => x !== v); await save(a, true); show(); },
  };
  document.addEventListener('submit', e => { if (e.target.id === 'nfStart') start(); else if (e.target.id === 'nfReply') reply($('#nfMsg').value); else if (e.target.id === 'nfSay') say($('#nfQ').value); });
  document.addEventListener('input', e => { if (e.target.id === 'nfIdea') { F().idea = e.target.value; $('#nfStart button').disabled = !e.target.value.trim(); } });
  document.addEventListener('keydown', e => { if (e.target.id === 'nfIdea' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); start(); } });
  document.addEventListener('keydown', e => { if (e.target.id === 'nfQ' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); say(e.target.value); } });
  document.addEventListener('change', e => {
    const t = e.target; if (t.dataset.group && t.files.length) { upload([...t.files], t.dataset.group); t.value = ''; }
    if (t.id === 'nfName') { const a = cur(), v = t.value.trim().slice(0, 40); if (v) { a.name = v; save(a); } else t.value = a.name; }
  });
  ['dragover', 'drop'].forEach(n => document.addEventListener(n, e => { const g = e.target.closest?.('[data-g]'); if (!g) return; e.preventDefault(); if (n === 'drop' && e.dataTransfer.files.length) upload([...e.dataTransfer.files], g.dataset.g); }));

  return { active, actions, ghostTag, render: () => { const a = cur(); if (a.draft && S.nf?.id) S.nf = null; F().shown = null; load(a); show(); }, update: () => { const a = cur(); if (here() && a && active(a) && stepOf(a) === 'train') show(); } };
}
