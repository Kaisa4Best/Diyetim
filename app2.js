'use strict';
/* ---------- grafikler ---------- */
function barsSvg(days, goal){
  const W = 320, H = 150, pd = 22, mx = Math.max(goal || 0, ...days.map(x => x.v), 1) * 1.1, bw = (W - 2*pd) / days.length;
  const Y = v => H - pd - v / mx * (H - 2*pd), many = days.length > 10;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%">${goal ? `<line x1="${pd}" x2="${W-pd}" y1="${Y(goal)}" y2="${Y(goal)}" stroke="var(--am)" stroke-dasharray="4 4"/>` : ''}
  ${days.map((x, i) => { const h = H - pd - Y(x.v); const lab = many ? ((i % 5 === 4 || i === 0) ? parseInt(x.d.slice(8)) : '') : dayShort(x.d);
    return `<rect x="${pd + i*bw + (many ? 1 : 6)}" y="${Y(x.v)}" width="${Math.max(bw - (many ? 2 : 12), 2)}" height="${Math.max(h,2)}" rx="${many ? 2 : 5}" fill="${goal && x.v >= goal ? 'var(--ac)' : '#86d4a3'}"/><text x="${pd + i*bw + bw/2}" y="${H-6}" text-anchor="middle" font-size="11" fill="var(--mut)">${lab}</text>`; }).join('')}</svg>`;
}
function lineSvg(pts, goal){
  if(!pts.length) return `<p class="mut">${t('no_records')}</p>`;
  const W = 320, H = 160, pd = 26, ys = pts.map(a => a.v).concat(goal != null ? [goal] : []);
  const mn = Math.min(...ys) - 1, mx = Math.max(...ys) + 1;
  const X = i => pts.length === 1 ? W / 2 : pd + i * (W - 2*pd) / (pts.length - 1);
  const Y = v => H - pd - (v - mn) / (mx - mn) * (H - 2*pd);
  const path = pts.map((a, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(a.v).toFixed(1)).join(' ');
  const last = pts[pts.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" width="100%">${goal != null ? `<line x1="${pd}" x2="${W-pd}" y1="${Y(goal)}" y2="${Y(goal)}" stroke="var(--am)" stroke-dasharray="4 4"/><text x="${W-pd}" y="${Y(goal)-5}" text-anchor="end" font-size="11" fill="var(--am)">${t('goal_s')} ${goal}</text>` : ''}
  <path d="${path}" fill="none" stroke="var(--ac)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  ${pts.map((a, i) => `<circle cx="${X(i)}" cy="${Y(a.v)}" r="3.5" fill="var(--ac)"/>`).join('')}
  <text x="${X(pts.length-1)}" y="${Y(last.v)-9}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tx)">${last.v}</text>
  <text x="${pd}" y="${H-6}" font-size="11" fill="var(--mut)">${pts[0].day.slice(5).replace('-','/')}</text><text x="${W-pd}" y="${H-6}" text-anchor="end" font-size="11" fill="var(--mut)">${last.day.slice(5).replace('-','/')}</text></svg>`;
}

/* ---------- AKTIVITE ---------- */
function vAct(){
  const d = S.daily, p = S.profile;
  const srcName = {health_connect:'Health Connect', apple_import:t('src_apple'), manual:t('src_manual')}[d.source] || '—';
  $('#app').innerHTML = dateNav() + `
  <div class="card"><div class="g g3 c"><div><div class="big">${nf(d.steps)}</div><div class="mut">${t('steps_l')}</div></div><div><div class="big">${d.active_min||0}</div><div class="mut">${t('active_min')}</div></div><div><div class="big">${burned()}</div><div class="mut">${t('kcal_burned')}</div></div></div>
   <div class="mut c" style="margin-top:10px">${t('source')}: ${srcName}</div>
   <div class="c" style="margin-top:8px"><span class="pill">🔥 ${t('step_burn', nf(stepKcal(d.steps)))}</span></div></div>
  <div class="card"><h3>🏋️ ${t('workouts')}</h3>
   ${S.workouts.length ? S.workouts.map(w => `<div class="item"><div>${WICON[w.kind] || '🎯'} ${t('w_' + w.kind)}<div class="mut">${w.minutes} ${t('min')} · ${w.kcal} kcal</div></div><button class="x" onclick="delWorkout('${w.id}')">✕</button></div>`).join('') : `<p class="mut">${t('no_workouts')}</p>`}
   <form onsubmit="saveWorkout(event)" style="margin-top:8px"><div class="g g2">
    <div><label>${t('w_type')}</label><select id="wk" onchange="wkCalc()">${WORKOUTS.map(([id]) => `<option value="${id}">${WICON[id]} ${t('w_' + id)}</option>`).join('')}</select></div>
    <div><label>${t('minutes')}</label><input id="wm" type="number" inputmode="numeric" min="1" max="600" oninput="wkCalc()" required></div></div>
    <label>${t('kcal_est')}</label><input id="wc" type="number" inputmode="numeric" required>
    <div style="margin-top:12px"><button class="btn o">${t('add_workout')}</button></div></form></div>
  <div class="card"><h3>${t('last7')}</h3>${barsSvg(S.week, p.step_goal)}</div>
  <div class="card"><h3>${t('connect_health')}</h3>
   <p class="mut">${t('health_info')}</p>
   <button class="btn" onclick="syncHealth(false)">🔄 ${t('sync_hc')}</button>
   <label style="margin-top:14px">${t('apple_export')}</label>
   <input type="file" id="axml" accept=".xml,text/xml" onchange="importApple(this.files[0])">
   <p class="mut">${t('apple_help')}</p></div>
  <div class="card"><h3>${t('manual_entry')}</h3><form onsubmit="saveAct(event)"><div class="g g3">
   <div><label>${t('steps_l')}</label><input id="as" type="number" inputmode="numeric" value="${d.steps||''}"></div>
   <div><label>${t('active_min')}</label><input id="am" type="number" inputmode="numeric" value="${d.active_min||''}"></div>
   <div><label>${t('kcal_burned')}</label><input id="ak" type="number" inputmode="numeric" value="${d.burned_kcal||''}"></div></div>
   <div style="margin-top:12px"><button class="btn o">${t('save')}</button></div></form></div>`;
}
function wkCalc(){
  const met = (WORKOUTS.find(w => w[0] === $('#wk').value) || [0, 4])[1], m = num($('#wm').value);
  $('#wc').value = m ? Math.round(met * curKg() * m / 60) : '';
}
async function saveWorkout(e){
  e.preventDefault();
  const row = {user_id: S.user.id, day: S.date, kind: $('#wk').value, minutes: Math.round(num($('#wm').value)), kcal: Math.round(num($('#wc').value))};
  if(row.minutes < 1) return;
  const {error} = await sb.from('diyet_workouts').insert(row);
  if(error) return toast(t('save_fail') + error.message);
  S.workouts90.push({day: row.day, kind: row.kind, minutes: row.minutes, kcal: row.kcal});
  await loadDay(); render(); toast(t('saved'));
}
async function delWorkout(id){
  await sb.from('diyet_workouts').delete().eq('id', id).eq('user_id', S.user.id);
  await loadDay(); render();
}
function saveAct(e){ e.preventDefault(); saveDaily({steps: parseInt($('#as').value)||0, active_min: parseInt($('#am').value)||0, burned_kcal: parseInt($('#ak').value)||0, source:'manual'}); toast(t('saved')); }
async function syncHealth(silent){
  if(!isNative() || !window.HealthBridge){ if(!silent) toast(t('sync_native')); return; }
  try{
    const days = await window.HealthBridge.days(7), ds = Object.keys(days);
    if(!ds.length){ if(!silent) toast(t('hc_nodata')); return; }
    const old = await sb.from('diyet_daily').select('*').eq('user_id', S.user.id).in('day', ds);
    const om = {}; (old.data || []).forEach(r => om[r.day] = r);
    const rw = ds.map(d => ({user_id:S.user.id, day:d, water_ml:om[d]?.water_ml||0, active_min:om[d]?.active_min||0, tasks:om[d]?.tasks||{},
      steps:days[d].steps, burned_kcal:days[d].kcal, source:'health_connect'}));
    const {error} = await sb.from('diyet_daily').upsert(rw);
    if(error) throw error;
    rw.forEach(r => { const i = S.daily90.findIndex(x => x.day === r.day); const slim = {day:r.day, steps:r.steps, water_ml:r.water_ml, burned_kcal:r.burned_kcal}; if(i >= 0) S.daily90[i] = slim; else S.daily90.push(slim); });
    computeWeek(); await loadDay(); render();
    if(!silent) toast(t('synced'));
  }catch(err){ if(!silent) toast(t('sync_fail') + (err.message || err)); }
}
async function importApple(file){
  if(!file) return;
  toast(t('reading_file'));
  const since = addDays(today(), -30);
  const re = /<Record type="HKQuantityTypeIdentifier(StepCount|ActiveEnergyBurned)" sourceName="([^"]*)"[^>]*?startDate="(\d{4}-\d{2}-\d{2})[^"]*"[^>]*?value="([\d.]+)"/g;
  const acc = {};
  const eat = txt => { let m; re.lastIndex = 0; while((m = re.exec(txt))){ if(m[3] < since) continue; const k = m[1] + '|' + m[3] + '|' + m[2]; acc[k] = (acc[k] || 0) + parseFloat(m[4]); } };
  try{
    const rd = file.stream().getReader(), dec = new TextDecoder(); let buf = '';
    for(;;){
      const {done, value} = await rd.read();
      if(done) break;
      buf += dec.decode(value, {stream:true});
      const i = buf.lastIndexOf('<Record');
      if(i > 0){ eat(buf.slice(0, i)); buf = buf.slice(i); }
    }
    eat(buf);
    const days = {};
    Object.keys(acc).forEach(k => { const [ty, d] = k.split('|'); days[d] = days[d] || {StepCount:0, ActiveEnergyBurned:0}; days[d][ty] = Math.max(days[d][ty], acc[k]); });
    const ds = Object.keys(days);
    if(!ds.length) return toast(t('apple_nodata'));
    const old = await sb.from('diyet_daily').select('*').eq('user_id', S.user.id).in('day', ds);
    const om = {}; (old.data || []).forEach(r => om[r.day] = r);
    const rw = ds.map(d => ({user_id: S.user.id, day: d, water_ml: om[d]?.water_ml||0, active_min: om[d]?.active_min||0, tasks: om[d]?.tasks||{},
      steps: Math.round(days[d].StepCount), burned_kcal: Math.round(days[d].ActiveEnergyBurned), source:'apple_import'}));
    const {error} = await sb.from('diyet_daily').upsert(rw);
    if(error) return toast(t('err') + error.message);
    toast(t('apple_done', ds.length)); await loadMeta(); await loadDay(); render();
  }catch(err){ toast(t('file_fail') + (err.message || err)); }
}

/* ---------- GELISIM: hedef, kilo, olculer, rapor, rozetler ---------- */
function reportDays(n){
  const kc = {}, st = {}, wt = {};
  S.meals90.forEach(m => { kc[m.day] = (kc[m.day] || 0) + (m.kcal || 0); });
  S.daily90.forEach(d => { st[d.day] = d.steps || 0; wt[d.day] = d.water_ml || 0; });
  const out = [];
  for(let i = n - 1; i >= 0; i--){ const d = addDays(today(), -i); out.push({d, k: kc[d] || 0, s: st[d] || 0, w: wt[d] || 0}); }
  return out;
}
function reportHtml(){
  const n = S.range, ds = reportDays(n), p = S.profile;
  const logged = ds.filter(x => x.k > 0), avgK = logged.length ? Math.round(logged.reduce((a, x) => a + x.k, 0) / logged.length) : 0;
  const onT = logged.filter(x => x.k <= p.kcal_goal * 1.05).length;
  const avgS = Math.round(ds.reduce((a, x) => a + x.s, 0) / n), avgW = Math.round(ds.reduce((a, x) => a + x.w, 0) / n);
  const wr = S.weights.filter(w => w.day >= addDays(today(), -(n - 1)));
  const wch = wr.length >= 2 ? +(wr[wr.length - 1].kg - wr[0].kg).toFixed(1) : null;
  return `<div class="seg" style="margin:10px 0"><button class="${n===7?'on':''}" onclick="S.range=7;render()">${t('weekly')}</button><button class="${n===30?'on':''}" onclick="S.range=30;render()">${t('monthly')}</button></div>
  <div class="g g2"><div class="stat"><b>${avgK}</b><span class="mut">${t('avg_kcal')}</span></div><div class="stat"><b>${onT}/${logged.length}</b><span class="mut">${t('days_on_target')}</span></div>
  <div class="stat"><b>${nf(avgS)}</b><span class="mut">${t('avg_steps')}</span></div><div class="stat"><b>${nf(avgW)}</b><span class="mut">${t('avg_water')}</span></div></div>
  ${wch !== null ? `<div class="mut c" style="margin-top:8px">${t('weight_change')}: <b style="color:var(--tx)">${wch > 0 ? '+' : ''}${wch} kg</b></div>` : ''}
  <h3 style="margin-top:14px">${t('kcal_chart')}</h3>${barsSvg(ds.map(x => ({d:x.d, v:x.k})), p.kcal_goal)}
  <h3 style="margin-top:8px">${t('steps_chart')}</h3>${barsSvg(ds.map(x => ({d:x.d, v:x.s})), p.step_goal)}`;
}
function badgeList(){
  const p = S.profile, w = curKg(), start = +p.start_kg, goal = +p.goal_kg;
  const prog = (start - goal) !== 0 ? (start - w) * Math.sign(start - goal) : 0, best = bestStreak();
  const waterDays = S.daily90.filter(d => (d.water_ml || 0) >= p.water_goal).length;
  return [
    ['🍽️','b_first', S.meals90.length >= 1], ['🔥','b_s3', best >= 3], ['🔥','b_s7', best >= 7], ['🏆','b_s30', best >= 30],
    ['👟','b_10k', S.daily90.some(d => (d.steps || 0) >= 10000)], ['💧','b_water7', waterDays >= 7],
    ['⚖️','b_w5', S.weights.length >= 5], ['📉','b_l1', prog >= 1], ['🌟','b_l5', prog >= 5], ['🎯','b_goal', S.weights.length > 1 && Math.abs(w - goal) <= 0.2],
    ['🏋️','b_work5', S.workouts90.length >= 5], ['📏','b_meas', S.measures.length >= 1]
  ];
}
function vProg(){
  const p = S.profile, w = curKg(), start = +p.start_kg, goal = +p.goal_kg, total = Math.abs(start - goal) || 1;
  const prog = Math.max(0, Math.min(100, Math.abs(start - w) / total * 100 * ((start - w) * (start - goal) >= 0 ? 1 : 0)));
  const bmi = w / Math.pow(p.height_cm / 100, 2), rem = Math.abs(w - goal);
  const weeks = rem / (p.pace || 0.5), eta = new Date(); eta.setDate(eta.getDate() + Math.ceil(weeks * 7));
  const c = calc(p, w), ms = S.measures, lm = ms[ms.length - 1] || {}, fm = ms[0] || {};
  const dl = k => (ms.length > 1 && lm[k] != null && fm[k] != null) ? ` <span class="mut">(${(lm[k] - fm[k] > 0 ? '+' : '') + (lm[k] - fm[k]).toFixed(1)})</span>` : '';
  const bl = badgeList(), got = bl.filter(b => b[2]).length;
  $('#app').innerHTML = `<h2 style="margin-bottom:12px">${t('my_goal')}</h2>
  <div class="card"><div class="row sp"><div><div class="mut">${t('now')}</div><div class="big">${w} kg</div></div><div style="text-align:right"><div class="mut">${t('target')}</div><div class="big">${goal} kg</div></div></div>
   <div class="bar" style="height:12px"><i style="width:${prog}%"></i></div><div class="mut c" style="margin-top:8px">${t('pct_done', Math.round(prog), rem.toFixed(1))}</div>
   ${rem > 0.2 ? `<div class="mut c">${t('eta')}: <b style="color:var(--tx)">${eta.toLocaleDateString(loc(),{day:'numeric',month:'long',year:'numeric'})}</b></div>` : `<div class="c" style="margin-top:8px">${t('goal_reached')}</div>`}</div>
  <div class="card"><h3>${t('weight_chart')}</h3>${lineSvg(S.weights.slice(-30).map(x => ({day:x.day, v:x.kg})), goal)}
   <form class="row" style="margin-top:12px" onsubmit="logWeight(event)"><input id="lw" type="number" step="0.1" inputmode="decimal" placeholder="${t('today_weight')}" required><button class="btn s">${t('save')}</button></form></div>
  <div class="card"><h3>📊 ${t('report')}</h3>${reportHtml()}</div>
  <div class="card"><h3>📏 ${t('measures')}</h3>
   <div class="mut" style="margin:4px 0 8px">${ms.length ? t('last_meas', lm.day) : t('no_meas')}</div>
   ${ms.length ? `<div class="g g3 c"><div class="stat"><b>${lm.waist ?? '—'}</b><span class="mut">${t('waist')}</span>${dl('waist')}</div><div class="stat"><b>${lm.hip ?? '—'}</b><span class="mut">${t('hip')}</span>${dl('hip')}</div><div class="stat"><b>${lm.chest ?? '—'}</b><span class="mut">${t('chest')}</span>${dl('chest')}</div></div>` : ''}
   ${ms.filter(x => x.waist != null).length > 1 ? `<div style="margin-top:8px">${lineSvg(ms.filter(x => x.waist != null).slice(-20).map(x => ({day:x.day, v:+x.waist})), null)}<div class="mut c">${t('waist')} (cm)</div></div>` : ''}
   <form onsubmit="saveMeasures(event)" style="margin-top:8px"><div class="g g3">
    <div><label>${t('waist')}</label><input id="ms_w" type="number" step="0.1" inputmode="decimal" value="${lm.waist ?? ''}"></div>
    <div><label>${t('hip')}</label><input id="ms_h" type="number" step="0.1" inputmode="decimal" value="${lm.hip ?? ''}"></div>
    <div><label>${t('chest')}</label><input id="ms_c" type="number" step="0.1" inputmode="decimal" value="${lm.chest ?? ''}"></div></div>
    <div style="margin-top:12px"><button class="btn o">${t('save_today')}</button></div></form></div>
  <div class="card"><div class="row sp"><h3>🏅 ${t('badges')}</h3><span class="chip">${got}/${bl.length}</span></div>
   <div class="badges" style="margin-top:10px">${bl.map(b => `<div class="bdg ${b[2] ? '' : 'off'}"><b>${b[0]}</b>${t(b[1])}</div>`).join('')}</div></div>
  <div class="card g g2 c"><div><div class="mut">${t('bmi')}</div><div class="big">${bmi.toFixed(1)}</div></div><div><div class="mut">${t('daily_goal')}</div><div class="big">${p.kcal_goal}</div><div class="mut">kcal</div></div>
   <div><div class="mut">${t('bmr')}</div><div class="big">${c.bmr}</div></div><div><div class="mut">${t('tdee')}</div><div class="big">${c.tdee}</div></div></div>
  <button class="btn o" onclick="S.editProfile=true;render()">${t('edit_goals_btn')}</button>`;
}
async function logWeight(e){
  e.preventDefault(); const kg = num($('#lw').value);
  if(kg < 30 || kg > 300) return toast(t('check_kg'));
  const {error} = await sb.from('diyet_weights').upsert({user_id: S.user.id, day: today(), kg});
  if(error) return toast(t('err') + error.message);
  await loadMeta(); render(); toast(t('saved'));
}
async function saveMeasures(e){
  e.preventDefault();
  const v = id => { const x = num($(id).value); return x > 0 ? x : null; };
  const row = {user_id: S.user.id, day: today(), waist: v('#ms_w'), hip: v('#ms_h'), chest: v('#ms_c')};
  if(row.waist == null && row.hip == null && row.chest == null) return;
  const {error} = await sb.from('diyet_measures').upsert(row);
  if(error) return toast(t('save_fail') + error.message);
  await loadMeta(); render(); toast(t('saved'));
}

/* ---------- KOC: sohbet, haftalik ozet, menu ---------- */
try{ S.chat = JSON.parse(lsGet('diyet_chat', '[]')); }catch(e){ S.chat = []; }
const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
function vCoach(){
  const hint = `<div class="card mut">${t('coach_hint')}</div>`;
  $('#app').innerHTML = `<h2 style="margin-bottom:12px">${t('coach_t')} 🤖</h2>
  <div class="row" style="margin-bottom:12px"><button class="btn o s" onclick="weeklySummary()">📊 ${t('weekly_sum')}</button><button class="btn o s" onclick="menuModal()">🗓️ ${t('menu_plan')}</button></div>
  <div id="chat">${S.chat.length ? S.chat.map(m => `<div class="bub ${m.role === 'user' ? 'me' : 'ai'}">${fmt(m.text)}</div>`).join('') : hint}</div>
  <form class="cbar row" onsubmit="sendChat(event)"><input id="cq" placeholder="${t('ask_ph')}" autocomplete="off" maxlength="500"><button class="btn s">${t('send')}</button></form>`;
  window.scrollTo(0, document.body.scrollHeight);
}
async function sendChat(e){
  e.preventDefault();
  const inp = $('#cq'), tx = inp.value.trim(); if(!tx) return;
  S.chat.push({role:'user', text:tx}); S.chat = S.chat.slice(-30); vCoach();
  const box = $('#chat'); box.insertAdjacentHTML('beforeend', `<div class="bub ai mut" id="typing">${t('typing')}</div>`); window.scrollTo(0, document.body.scrollHeight);
  const s = sums(), ctx = {sex:S.profile.sex, weight:curKg(), goal:+S.profile.goal_kg, kcal_goal:S.profile.kcal_goal, eaten:s.k, steps:S.daily.steps || 0};
  try{
    const r = await aiCall({action:'chat', ctx, messages: S.chat.slice(-10).map(m => ({role:m.role, text:m.text}))});
    S.chat.push({role:'model', text:r.reply || '...'});
  }catch(err){ S.chat.push({role:'model', text:'⚠️ ' + (err.message || t('err'))}); }
  S.chat = S.chat.slice(-30);
  lsSet('diyet_chat', JSON.stringify(S.chat));
  if(S.tab === 'coach') vCoach();
}
async function weeklySummary(){
  openModal(`<div class="c" style="padding:30px 0"><div class="big">📊</div><p>${t('preparing')}</p></div>`);
  const ds = reportDays(7), wr = S.weights.filter(w => w.day >= addDays(today(), -6));
  const data = {kcal_goal:S.profile.kcal_goal, step_goal:S.profile.step_goal, water_goal:S.profile.water_goal, weight_now:curKg(), weight_goal:+S.profile.goal_kg,
    weight_week_start: wr.length ? wr[0].kg : null, days: ds.map(x => ({day:x.d, kcal:x.k, steps:x.s, water_ml:x.w}))};
  try{
    const r = await aiCall({action:'summary', data});
    openModal(`<h3>📊 ${t('weekly_sum')}</h3><div style="margin-top:10px">${fmt(r.reply)}</div><p class="mut c" style="margin-top:12px">${t('ai_left', r.left)}</p>`);
  }catch(e){ closeModal(); toast(e.message || t('err')); }
}
function renderMenu(days){
  return days.map(d => `<details><summary>${esc(d.day)} · ${d.total} kcal</summary>${d.meals.map(m => `<div class="item"><div><b>${esc(m.slot)}</b><div class="mut">${esc(m.name)}</div></div><span class="mut">${m.kcal} kcal</span></div>`).join('')}</details>`).join('');
}
function menuModal(){
  let saved = null; try{ saved = JSON.parse(lsGet('diyet_menu', 'null')); }catch(e){}
  openModal(`<h3>🗓️ ${t('menu_plan')}</h3><p class="mut">${t('menu_note', S.profile.kcal_goal)}</p>
  <label>${t('menu_prefs')}</label><input id="mpref" maxlength="200" placeholder="${t('menu_prefs_ph')}" value="${esc(lsGet('diyet_menu_pref', ''))}">
  <button class="btn" style="margin-top:10px" onclick="makeMenu()">${saved ? t('menu_new') : t('menu_make')}</button>
  <div id="menuout" style="margin-top:10px">${saved ? renderMenu(saved) : ''}</div>`);
}
async function makeMenu(){
  const prefs = ($('#mpref').value || '').trim(); lsSet('diyet_menu_pref', prefs);
  const out = $('#menuout'); out.innerHTML = `<div class="mut c" style="padding:16px">${t('preparing')}</div>`;
  try{
    const r = await aiCall({action:'menu', ctx:{sex:S.profile.sex, kcal_goal:S.profile.kcal_goal, prefs}});
    lsSet('diyet_menu', JSON.stringify(r.days));
    out.innerHTML = renderMenu(r.days) + `<p class="mut c">${t('ai_left', r.left)}</p>`;
  }catch(e){ out.innerHTML = `<div class="err">${esc(e.message || e)}</div>`; }
}

/* ---------- PROFIL / AYARLAR ---------- */
const REM_KEY = 'diyet_rem';
const remDefaults = () => ({meals:false, mt:['08:30','13:00','19:30'], water:false, every:2});
function remCfg(){ try{ return Object.assign(remDefaults(), JSON.parse(lsGet(REM_KEY, '{}'))); }catch(e){ return remDefaults(); } }
async function applyReminders(ask){
  const LN = plug('LocalNotifications'), c = remCfg();
  if(!isNative() || !LN) return false;
  try{
    const perm = ask ? await LN.requestPermissions() : await LN.checkPermissions();
    if(perm.display !== 'granted'){ if(ask) toast(t('notif_denied')); return false; }
    try{ await LN.createChannel({id:'diyet', name:t('rem_channel'), importance:4}); }catch(e){}
    const pend = await LN.getPending();
    if(pend.notifications && pend.notifications.length) await LN.cancel({notifications: pend.notifications.map(n => ({id:n.id}))});
    const list = [];
    if(c.meals) c.mt.forEach((tm, i) => { const [h, m] = tm.split(':').map(Number); list.push({id:101 + i, title:'Diyetim', body:t('rem_meal_' + i), channelId:'diyet', schedule:{on:{hour:h, minute:m}, allowWhileIdle:true}}); });
    if(c.water){ let id = 201; for(let h = 9; h <= 21; h += c.every) list.push({id:id++, title:'Diyetim', body:t('rem_water'), channelId:'diyet', schedule:{on:{hour:h, minute:0}, allowWhileIdle:true}}); }
    if(list.length) await LN.schedule({notifications: list});
    return true;
  }catch(e){ if(ask) toast(t('err') + (e.message || e)); return false; }
}
async function remSave(){
  const c = {meals: $('#rm_on').checked, mt: [0,1,2].map(i => $('#rm_' + i).value || remDefaults().mt[i]), water: $('#rw_on').checked, every: parseInt($('#rw_e').value) || 2};
  lsSet(REM_KEY, JSON.stringify(c));
  if(!isNative()) return toast(t('rem_native'));
  const ok = await applyReminders(true);
  if(ok) toast(c.meals || c.water ? t('rem_saved') : t('rem_off'));
}
async function changeAvatar(file){
  if(!file) return;
  try{ const url = await resizeImg(file, 160, 0.8); await saveSetting({avatar: url}); render(); toast(t('saved')); }
  catch(e){ toast(e.message || t('err')); }
}
async function saveName(e){
  e.preventDefault();
  await saveSetting({display_name: $('#nm').value.trim().slice(0, 30) || null}); render(); toast(t('saved'));
}
function vMe(){
  const p = S.profile, rc = remCfg(), th = lsGet('diyet_theme', 'auto');
  $('#app').innerHTML = `<h2 style="margin-bottom:12px">${t('tab_me')}</h2>
  <div class="card c"><label style="display:inline-block;cursor:pointer;margin:0">${avatarHtml('l')}<input type="file" accept="image/*" hidden onchange="changeAvatar(this.files[0])"></label>
   <div class="mut" style="margin-top:6px">${t('change_photo')}</div>
   <form class="row" style="margin-top:10px" onsubmit="saveName(event)"><input id="nm" maxlength="30" placeholder="${t('your_name')}" value="${esc(p.display_name || '')}"><button class="btn s">${t('save')}</button></form>
   <div class="mut" style="margin-top:10px">${esc(S.user.email || '')}</div></div>
  <div class="card"><button class="btn o" onclick="S.editProfile=true;render()">${t('edit_info')}</button></div>
  <div class="card"><h3>🎨 ${t('appearance')}</h3>
   <div class="seg" style="margin-top:8px"><button class="${th==='auto'?'on':''}" onclick="setThemePref('auto')">${t('th_auto')}</button><button class="${th==='light'?'on':''}" onclick="setThemePref('light')">${t('th_light')}</button><button class="${th==='dark'?'on':''}" onclick="setThemePref('dark')">${t('th_dark')}</button></div>
   <h3 style="margin-top:14px">🌐 ${t('language')}</h3>
   <div class="seg" style="margin-top:8px"><button class="${LANG==='tr'?'on':''}" onclick="setLang('tr')">Türkçe</button><button class="${LANG==='en'?'on':''}" onclick="setLang('en')">English</button></div></div>
  <div class="card"><h3>🔔 ${t('reminders')}</h3>
   <label class="row" style="color:var(--tx);font-size:15px"><input type="checkbox" id="rm_on" style="width:auto" ${rc.meals ? 'checked' : ''}> ${t('meal_rem')}</label>
   <div class="g g3"><div><label>${slotName('kah')}</label><input type="time" id="rm_0" value="${rc.mt[0]}"></div><div><label>${slotName('ogl')}</label><input type="time" id="rm_1" value="${rc.mt[1]}"></div><div><label>${slotName('aks')}</label><input type="time" id="rm_2" value="${rc.mt[2]}"></div></div>
   <label class="row" style="color:var(--tx);font-size:15px;margin-top:14px"><input type="checkbox" id="rw_on" style="width:auto" ${rc.water ? 'checked' : ''}> ${t('water_rem')}</label>
   <label>${t('every_h')}</label><select id="rw_e">${[1,2,3,4].map(n => `<option value="${n}" ${rc.every === n ? 'selected' : ''}>${t('n_hours', n)}</option>`).join('')}</select>
   <div style="margin-top:12px"><button class="btn o" onclick="remSave()">${t('save')}</button></div>
   ${isNative() ? '' : `<p class="mut">${t('rem_native')}</p>`}</div>
  <div class="card"><h3>📦 ${t('your_data')}</h3><p class="mut">${t('data_info')}</p>
   <button class="btn o" onclick="exportCsv()">⬇️ ${t('export_csv')}</button>
   <button class="btn d" style="margin-top:10px" onclick="delModal()">🗑️ ${t('delete_acc')}</button></div>
  <div class="card"><button class="btn d" onclick="logout()">${t('logout')}</button></div>
  <p class="mut c">${t('footer_note')}</p><p class="mut c">Powered by Kaisa4Best</p>`;
}
async function exportCsv(){
  toast(t('preparing'));
  try{
    const u = S.user.id, get = (tb, ord) => rows(sb.from(tb).select('*').eq('user_id', u).order(ord).limit(20000));
    const [m, d, w, ms, wk] = await Promise.all([get('diyet_meals', 'day'), get('diyet_daily', 'day'), get('diyet_weights', 'day'), get('diyet_measures', 'day'), get('diyet_workouts', 'day')]);
    const cell = v => { const s = String(v ?? ''); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const sec = (title, cols, data) => '# ' + title + '\n' + cols.join(',') + '\n' + data.map(r => cols.map(c => cell(r[c])).join(',')).join('\n') + '\n\n';
    const csv = sec('meals', ['day','slot','name','kcal','protein','carb','fat'], m) + sec('daily', ['day','steps','active_min','burned_kcal','water_ml','source'], d) +
      sec('weights', ['day','kg'], w) + sec('measures', ['day','waist','hip','chest'], ms) + sec('workouts', ['day','kind','minutes','kcal'], wk);
    window._csv = csv;
    openModal(`<h3>⬇️ ${t('export_csv')}</h3><p class="mut">${t('csv_info')}</p><textarea id="csvbox" readonly>${esc(csv)}</textarea>
    <div class="row" style="margin-top:10px"><button class="btn s" onclick="copyCsv()">${t('copy')}</button>${isNative() ? '' : `<button class="btn o s" onclick="downloadCsv()">${t('download')}</button>`}</div>`);
  }catch(e){ toast(t('err') + (e.message || e)); }
}
function copyCsv(){
  const done = () => toast(t('copied'));
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(window._csv).then(done, () => { const b = $('#csvbox'); b.select(); document.execCommand('copy'); done(); });
  else { const b = $('#csvbox'); b.select(); document.execCommand('copy'); done(); }
}
function downloadCsv(){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + window._csv], {type:'text/csv;charset=utf-8'}));
  a.download = 'diyetim-' + today() + '.csv'; document.body.appendChild(a); a.click(); a.remove();
}
function delModal(){
  openModal(`<h3>🗑️ ${t('delete_acc')}</h3><p>${t('del_warn')}</p>
  <label>${t('del_type')}</label><input id="delc" autocomplete="off" autocapitalize="characters" placeholder="SIL">
  <div id="aerr" class="err"></div>
  <button class="btn r" style="margin-top:14px" onclick="doDelete()">${t('del_confirm')}</button>
  <button class="link" style="width:100%" onclick="closeModal()">${t('cancel')}</button>`);
}
async function doDelete(){
  if($('#delc').value.trim().toUpperCase() !== 'SIL') return $('#aerr').textContent = t('del_type');
  try{
    await aiCall({action:'delete', confirm:'SIL'});
    ['diyet_chat','diyet_menu','diyet_menu_pref',REM_KEY].forEach(k => { try{ localStorage.removeItem(k); }catch(e){} });
    const LN = plug('LocalNotifications');
    if(LN){ try{ const pend = await LN.getPending(); if(pend.notifications.length) await LN.cancel({notifications: pend.notifications}); }catch(e){} }
    closeModal(); try{ await sb.auth.signOut(); }catch(e){}
    S.user = null; S.profile = null; S.authMode = 'login'; render(); toast(t('del_done'));
  }catch(e){ $('#aerr').textContent = e.message || t('del_fail'); }
}

boot();
