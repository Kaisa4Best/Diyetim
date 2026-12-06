'use strict';
/* ====== AYARLAR ====== */
const SUPABASE_URL = 'https://tbidigupcvkvzxygbzex.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Z_vNX-F_g1NDCBSON3MaTg_XPx7n8Am';
const WEB_URL = 'https://kaisa4best.github.io/Diyetim/';
const NATIVE_REDIRECT = 'com.kaisa4best.diyetim://auth';
/* ===================== */

const sb = (typeof supabase !== 'undefined') ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const lsGet = (k, d) => { try{ const v = localStorage.getItem(k); return v === null ? d : v; }catch(e){ return d; } };
const lsSet = (k, v) => { try{ localStorage.setItem(k, v); }catch(e){} };

/* ---- dil ve tema ---- */
let LANG = lsGet('diyet_lang', (navigator.language || 'tr').toLowerCase().startsWith('en') ? 'en' : 'tr');
const loc = () => LANG === 'en' ? 'en-US' : 'tr-TR';
function t(k, ...a){
  let s = (I18N[LANG] && I18N[LANG][k]) || I18N.tr[k] || k;
  a.forEach((v, i) => { s = s.split('{' + i + '}').join(v); });
  return s;
}
const fmtDate = s => new Date(s + 'T12:00:00').toLocaleDateString(loc(), {day:'numeric', month:'long', weekday:'short'});
const dayShort = s => new Date(s + 'T12:00:00').toLocaleDateString(loc(), {weekday:'short'});
const nf = v => Number(v || 0).toLocaleString(loc());
function applyTheme(th){
  th = th || 'auto'; lsSet('diyet_theme', th);
  const h = document.documentElement;
  if(th === 'auto') h.removeAttribute('data-theme'); else h.setAttribute('data-theme', th);
}
applyTheme(lsGet('diyet_theme', 'auto'));
document.documentElement.lang = LANG;

/* ---- veriler ---- */
const SLOTS = [['kah','🍳'],['ogl','🥗'],['aks','🍲'],['ata','🍎']];
const slotName = id => t('slot_' + id);
/* [ad, kcal, protein, karb, yag, ingilizce ad] - bir porsiyon, yaklasik */
const FOODS = [
 ['Haşlanmış yumurta',78,6,1,5,'Boiled egg'],['Menemen (1 porsiyon)',260,13,8,20,'Menemen (1 serving)'],['Beyaz peynir (30 g)',80,5,1,6,'White cheese (30 g)'],['Zeytin (5 adet)',40,0,1,4,'Olives (5)'],
 ['Ekmek (1 dilim)',70,2,13,1,'Bread (1 slice)'],['Simit',330,10,60,6,'Simit'],['Yulaf ezmesi (40 g)',150,5,27,3,'Oatmeal (40 g)'],['Süt (1 bardak)',120,6,9,6,'Milk (1 glass)'],
 ['Yoğurt (1 kase)',120,6,9,6,'Yogurt (1 bowl)'],['Ayran (1 bardak)',70,3,5,4,'Ayran (1 glass)'],['Mercimek çorbası',180,9,28,4,'Lentil soup'],['Tavuk göğsü (100 g)',165,31,0,4,'Chicken breast (100 g)'],
 ['Izgara köfte (4 adet)',280,24,4,19,'Grilled meatballs (4)'],['Pilav (1 porsiyon)',210,4,42,3,'Rice (1 serving)'],['Bulgur pilavı',180,5,35,3,'Bulgur pilaf'],['Makarna (1 porsiyon)',300,10,58,3,'Pasta (1 serving)'],
 ['Kuru fasulye',230,12,35,5,'White bean stew'],['Karnıyarık',320,10,18,24,'Karniyarik'],['Tavuk döner dürüm',480,28,45,20,'Chicken doner wrap'],['Lahmacun',280,13,35,10,'Lahmacun'],
 ['Pide (karışık)',650,28,70,28,'Pide (mixed)'],['Çoban salata',90,2,10,5,'Shepherd salad'],['Mevsim salata',70,2,8,4,'Green salad'],['Elma',80,0,21,0,'Apple'],['Muz',105,1,27,0,'Banana'],
 ['Portakal',65,1,16,0,'Orange'],['Badem (10 adet)',70,3,3,6,'Almonds (10)'],['Fındık (1 avuç)',180,4,5,17,'Hazelnuts (handful)'],['Bisküvi (2 adet)',110,2,16,4,'Biscuits (2)'],
 ['Çikolata (20 g)',110,1,12,6,'Chocolate (20 g)'],['Türk kahvesi (şekersiz)',5,0,1,0,'Turkish coffee (no sugar)'],['Çay (şekersiz)',2,0,0,0,'Tea (no sugar)'],['Baklava (1 dilim)',230,3,26,13,'Baklava (1 piece)'],['Kola (330 ml)',140,0,35,0,'Cola (330 ml)'],
 ['Ton balığı (1 kutu)',130,28,0,2,'Tuna (1 can)'],['Somon (150 g)',300,33,0,18,'Salmon (150 g)'],['Haşlanmış patates',130,3,30,0,'Boiled potato'],['Mantı (1 porsiyon)',420,14,55,15,'Manti (1 serving)']
];
const foodItem = f => ({name: LANG === 'en' ? f[5] : f[0], kcal: f[1], protein: f[2], carb: f[3], fat: f[4]});
/* [id, MET] */
const WORKOUTS = [['run',9.8],['walk',3.5],['bike',7.5],['swim',8],['weights',5],['yoga',3],['hiit',9],['football',8],['dance',5.5],['other',4]];
const WICON = {run:'🏃',walk:'🚶',bike:'🚴',swim:'🏊',weights:'🏋️',yoga:'🧘',hiit:'⚡',football:'⚽',dance:'💃',other:'🎯'};

const S = {user:null, profile:null, tab:'today', date:today(), meals:[], daily:null, workouts:[], weights:[], week:[],
  meals90:[], daily90:[], workouts90:[], measures:[], favs:[], recent:[], streakDays:new Set(),
  authMode:'login', pendingEmail:'', recovery:false, editProfile:false, chat:[], range:7};

/* ---- yardimcilar ---- */
let tt, bcStream = null, bcTimer = null;
function toast(m){ const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 3000); }
function openModal(h){ $('#sheet').innerHTML = h; $('#modal').classList.add('on'); }
function stopBarcode(){ clearInterval(bcTimer); bcTimer = null; if(bcStream){ bcStream.getTracks().forEach(tr => tr.stop()); bcStream = null; } }
function closeModal(){ stopBarcode(); $('#modal').classList.remove('on'); }
const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const redirectUrl = () => isNative() ? WEB_URL : location.origin + location.pathname;
function plug(n){
  const C = window.Capacitor; if(!C) return null;
  if(C.Plugins && C.Plugins[n]) return C.Plugins[n];
  if(typeof C.registerPlugin === 'function'){ try{ return C.registerPlugin(n); }catch(e){} }
  return null;
}

/* Android APK: Health Connect koprusu */
if(isNative()){
  window.HealthBridge = {
    async days(n){
      const H = plug('Health');
      if(!H) throw new Error(t('hc_missing'));
      const av = await H.isAvailable();
      if(!av.available) throw new Error(t('hc_na'));
      const st = await H.requestAuthorization({read:['steps','calories']});
      if(!(st.readAuthorized || []).includes('steps')) throw new Error(t('hc_perm'));
      const start = new Date(); start.setHours(0,0,0,0); start.setDate(start.getDate() - (n - 1));
      const q = async ty => {
        const r = await H.queryAggregated({dataType:ty, startDate:start.toISOString(), endDate:new Date().toISOString(), bucket:'day', aggregation:'sum'});
        const m = {}; (r.samples || []).forEach(x => { const k = ymd(new Date(x.startDate)); m[k] = (m[k] || 0) + (x.value || 0); }); return m;
      };
      const stp = await q('steps'); let kc = {}; try{ kc = await q('calories'); }catch(e){}
      const out = {};
      Object.keys(stp).forEach(k => out[k] = {steps: Math.round(stp[k]), kcal: Math.round(kc[k] || 0)});
      return out;
    }
  };
}

/* ---- hesaplar ---- */
function calc(p, w){
  const age = new Date().getFullYear() - p.birth_year;
  const bmr = 10 * w + 6.25 * p.height_cm - 5 * age + (p.sex === 'm' ? 5 : -161);
  const tdee = bmr * p.activity;
  const diff = p.goal_kg < w ? -1 : p.goal_kg > w ? 1 : 0;
  const delta = diff * (p.pace || 0) * 7700 / 7;
  const floor = p.sex === 'm' ? 1500 : 1200;
  return {bmr: Math.round(bmr), tdee: Math.round(tdee), target: Math.max(floor, Math.round(tdee + delta))};
}
const curKg = () => S.weights.length ? S.weights[S.weights.length - 1].kg : (S.profile ? +S.profile.start_kg : 0);
const stepKcal = steps => Math.round((steps || 0) * curKg() * 0.0005);
const workKcal = () => S.workouts.reduce((a, w) => a + (w.kcal || 0), 0);
function burned(){ const d = S.daily; return d.source === 'health_connect' ? (d.burned_kcal || 0) : (d.burned_kcal || 0) + workKcal(); }
function macroGoals(){
  const k = S.profile.kcal_goal, w = curKg();
  const P = Math.round(w * 1.6), F = Math.round(k * 0.25 / 9), C = Math.max(0, Math.round((k - 4 * P - 9 * F) / 4));
  return {P, F, C};
}
function sums(){
  return S.meals.reduce((a, m) => ({k: a.k + (m.kcal||0), p: a.p + +(m.protein||0), c: a.c + +(m.carb||0), f: a.f + +(m.fat||0)}), {k:0, p:0, c:0, f:0});
}

/* ---- veri yukleme ---- */
const rows = async p => { const r = await p; return r.data || []; };
async function loadDay(){
  const u = S.user.id, d = S.date;
  const [m, dl, wk] = await Promise.all([
    sb.from('diyet_meals').select('*').eq('user_id', u).eq('day', d).order('created_at'),
    sb.from('diyet_daily').select('*').eq('user_id', u).eq('day', d).maybeSingle(),
    sb.from('diyet_workouts').select('*').eq('user_id', u).eq('day', d).order('created_at')
  ]);
  S.meals = m.data || [];
  S.workouts = wk.data || [];
  S.daily = dl.data || {day:d, water_ml:0, steps:0, active_min:0, burned_kcal:0, source:null, tasks:{}};
  S.daily.tasks = S.daily.tasks || {};
}
function computeWeek(){
  const from = addDays(today(), -6), map = {};
  S.daily90.forEach(x => { map[x.day] = x.steps || 0; });
  S.week = Array.from({length: 7}, (_, i) => { const d = addDays(from, i); return {d, v: map[d] || 0}; });
}
function computeDerived(){
  S.streakDays = new Set(S.meals90.map(r => r.day));
  const seen = new Set(); S.recent = [];
  for(const m of S.meals90){ if(seen.has(m.name)) continue; seen.add(m.name); S.recent.push(m); if(S.recent.length >= 10) break; }
  computeWeek();
}
async function loadMeta(){
  const u = S.user.id, since = addDays(today(), -90);
  const [w, m9, d9, w9, ms, fv] = await Promise.all([
    rows(sb.from('diyet_weights').select('day,kg').eq('user_id', u).order('day')),
    rows(sb.from('diyet_meals').select('day,name,kcal,protein,carb,fat').eq('user_id', u).gte('day', since).order('created_at', {ascending:false}).limit(3000)),
    rows(sb.from('diyet_daily').select('day,steps,water_ml,burned_kcal').eq('user_id', u).gte('day', since)),
    rows(sb.from('diyet_workouts').select('day,kind,minutes,kcal').eq('user_id', u).gte('day', since)),
    rows(sb.from('diyet_measures').select('*').eq('user_id', u).order('day')),
    rows(sb.from('diyet_favs').select('*').eq('user_id', u).order('uses', {ascending:false}).limit(40))
  ]);
  S.weights = w.map(r => ({day: r.day, kg: +r.kg}));
  S.meals90 = m9; S.daily90 = d9; S.workouts90 = w9; S.measures = ms; S.favs = fv;
  computeDerived();
}
async function saveDaily(p){
  S.daily = {...S.daily, ...p};
  const x = S.daily;
  const row = {user_id: S.user.id, day: S.date, water_ml: x.water_ml||0, steps: x.steps||0, active_min: x.active_min||0,
               burned_kcal: x.burned_kcal||0, source: x.source||null, tasks: x.tasks||{}};
  const {error} = await sb.from('diyet_daily').upsert(row);
  if(error) toast(t('save_fail') + error.message);
  const i = S.daily90.findIndex(r => r.day === S.date);
  const slim = {day: S.date, steps: row.steps, water_ml: row.water_ml, burned_kcal: row.burned_kcal};
  if(i >= 0) S.daily90[i] = slim; else S.daily90.push(slim);
  computeWeek(); render();
}
function streak(){
  let d = today(), n = 0;
  if(!S.streakDays.has(d)) d = addDays(d, -1);
  while(S.streakDays.has(d)){ n++; d = addDays(d, -1); }
  return n;
}
function bestStreak(){
  const ds = [...S.streakDays].sort(); let best = 0, cur = 0, prev = null;
  ds.forEach(d => { cur = (prev && addDays(prev, 1) === d) ? cur + 1 : 1; best = Math.max(best, cur); prev = d; });
  return best;
}
async function upsertFav(r){
  if(!r.name) return;
  const ex = S.favs.find(f => f.name === r.name);
  const row = {user_id: S.user.id, name: r.name, kcal: r.kcal, protein: r.protein, carb: r.carb, fat: r.fat, uses: (ex ? ex.uses : 0) + 1};
  if(ex) Object.assign(ex, row); else S.favs.push(row);
  S.favs.sort((a, b) => b.uses - a.uses);
  sb.from('diyet_favs').upsert(row, {onConflict: 'user_id,name'}).then(() => {}, () => {});
}

/* ---- yapay zeka / sunucu fonksiyonu ---- */
async function aiCall(payload){
  const {data} = await sb.auth.getSession();
  if(!data.session) throw new Error(t('session_exp'));
  const r = await fetch(SUPABASE_URL + '/functions/v1/super-function', {method:'POST', signal: AbortSignal.timeout(65000),
    headers:{'Content-Type':'application/json','Authorization':'Bearer ' + data.session.access_token,'apikey':SUPABASE_KEY},
    body: JSON.stringify({...payload, lang: LANG})});
  let j = {}; try{ j = await r.json(); }catch(e){}
  if(r.status === 429) throw new Error(t('ai_limit'));
  if(r.status === 401) throw new Error(t('session_exp'));
  if(!r.ok) throw new Error(payload.action === 'delete' ? t('del_fail') : t('ai_fail') + (j.detail ? ' (' + j.detail + ')' : ''));
  return j;
}

/* ---------- acilis / oturum ---------- */
async function afterLogin(){
  const r = await sb.from('diyet_profiles').select('*').eq('id', S.user.id).maybeSingle();
  if(r.error) toast(t('err') + r.error.message + t('sql_hint'));
  S.profile = r.data || null;
  if(S.profile){
    if(S.profile.lang && !lsGet('diyet_lang_set', '') && S.profile.lang !== LANG){ LANG = S.profile.lang; lsSet('diyet_lang', LANG); document.documentElement.lang = LANG; }
    if(S.profile.theme && !lsGet('diyet_theme_set', '')) applyTheme(S.profile.theme);
    S.date = today(); S.tab = 'today';
    await Promise.all([loadMeta(), loadDay()]);
  }
  render();
  if(S.profile && isNative()){ setTimeout(() => syncHealth(true), 1200); setTimeout(() => applyReminders(false), 2500); }
}
function setupDeepLinks(){
  const A = plug('App');
  if(!A || !A.addListener) return;
  const scheme = NATIVE_REDIRECT.split('://')[0] + '://';
  A.addListener('appUrlOpen', async ev => {
    const url = (ev && ev.url) || '';
    if(!url.startsWith(scheme)) return;
    try{ const B = plug('Browser'); if(B && B.close) B.close(); }catch(e){}
    try{
      const hash = url.split('#')[1] || '', qs = (url.split('?')[1] || '').split('#')[0];
      const p = new URLSearchParams(hash || qs);
      if(p.get('access_token')) await sb.auth.setSession({access_token: p.get('access_token'), refresh_token: p.get('refresh_token')});
      else if(p.get('code')) await sb.auth.exchangeCodeForSession(p.get('code'));
      else if(p.get('error_description')) toast(p.get('error_description'));
    }catch(e){ toast(t('err') + (e.message || e)); }
  });
}
async function boot(){
  const hideSplash = () => { const sp = $('#splash'); if(sp){ sp.classList.add('out'); setTimeout(() => sp.remove(), 600); } };
  setTimeout(hideSplash, 2100);
  try{
    if(sb){
      if(isNative()) setupDeepLinks();
      sb.auth.onAuthStateChange((ev, session) => {
        if(ev === 'PASSWORD_RECOVERY'){ S.recovery = true; S.user = session?.user || null; render(); return; }
        if(ev === 'SIGNED_OUT'){ S.user = null; S.profile = null; render(); return; }
        if((ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION') && session && S.user?.id !== session.user.id){
          S.user = session.user;
          if(ev === 'SIGNED_IN' && location.hash.includes('type=signup')) toast(t('email_verified'));
          setTimeout(afterLogin, 0);
        }
      });
      const r = await Promise.race([sb.auth.getSession(), new Promise(res => setTimeout(() => res({data:{session:null}}), 4000))]);
      if(!r.data.session) render();
    } else { render(); showBootErr(t('lib_fail')); }
  }catch(e){ render(); toast(t('err') + (e.message || e)); }
  setInterval(() => { if(S.user && S.profile && S.tab === 'today' && S.date !== today()){ S.date = today(); loadDay().then(() => loadMeta().then(render)); } }, 60000);
}

function renderNav(){
  const tabs = [['today','🏠'],['food','🍽️'],['coach','🤖'],['act','👟'],['prog','📈'],['me','👤']];
  $('#nav').innerHTML = tabs.map(([id, ic]) => `<button class="${S.tab === id ? 'on' : ''}" onclick="setTab('${id}')"><span>${ic}</span>${t('tab_' + id)}</button>`).join('');
}
function render(){
  const show = !!(S.user && S.profile && !S.recovery);
  $('#nav').hidden = !show; if(show) renderNav();
  if(!sb) return $('#app').innerHTML = `<div class="card"><h2>${t('lib_fail_t')}</h2><p class="mut">${t('lib_fail')}</p></div>`;
  if(S.recovery) return viewRecovery();
  if(!S.user) return viewAuth();
  if(!S.profile || S.editProfile) return viewProfileForm();
  ({today: vToday, food: vFood, coach: vCoach, act: vAct, prog: vProg, me: vMe})[S.tab]();
}
async function setTab(tb){
  S.tab = tb; S.editProfile = false;
  if(tb === 'today' || tb === 'coach') S.date = today();
  if(tb === 'prog' || tb === 'me') await loadMeta();
  await loadDay(); render(); scrollTo(0, 0);
}
async function setDate(d){ S.date = d; await loadDay(); render(); }
function setLang(l){
  LANG = l; lsSet('diyet_lang', l); lsSet('diyet_lang_set', '1'); document.documentElement.lang = l;
  if(S.user && S.profile){ S.profile.lang = l; sb.from('diyet_profiles').update({lang: l}).eq('id', S.user.id).then(() => {}, () => {}); }
  render();
}
function setThemePref(th){
  applyTheme(th); lsSet('diyet_theme_set', '1');
  if(S.user && S.profile){ S.profile.theme = th; sb.from('diyet_profiles').update({theme: th}).eq('id', S.user.id).then(() => {}, () => {}); }
  render();
}
async function saveSetting(patch){
  const {error} = await sb.from('diyet_profiles').update(patch).eq('id', S.user.id);
  if(error) return toast(t('save_fail') + error.message);
  Object.assign(S.profile, patch);
}

/* ---------- giris / kayit / e-posta dogrulama / Google ---------- */
function logoMini(){ return `<svg width="64" height="64" viewBox="0 0 120 120"><rect x="6" y="6" width="108" height="108" rx="30" fill="#16a34a"/><circle cx="60" cy="64" r="34" fill="none" stroke="#7bd89e" stroke-width="9"/><path d="M60 30 A34 34 0 1 1 28 76" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M60 78 C44 72 42 52 62 42 C64 58 74 64 60 78 Z" fill="#fff"/></svg>`; }
const langToggle = () => `<div class="c" style="margin-top:6px"><button class="link" onclick="setLang('tr')">Türkçe</button> · <button class="link" onclick="setLang('en')">English</button></div>`;
function viewAuth(){
  const m = S.authMode;
  if(m === 'verify'){
    return $('#app').innerHTML = `<div class="hero">${logoMini()}<h2 style="margin-top:14px">${t('verify_t')}</h2></div>
    <div class="card c"><p style="margin:0 0 6px">${t('verify_sent')}</p><b>${esc(S.pendingEmail)}</b>
    <p class="mut">${t('verify_hint')}</p>
    <button class="btn" onclick="resendMail()">${t('resend')}</button>
    <button class="link" onclick="S.authMode='login';render()">${t('back_login')}</button></div>`;
  }
  const title = m === 'signup' ? t('signup_t') : m === 'reset' ? t('reset_t') : t('login_t');
  $('#app').innerHTML = `<div class="hero">${logoMini()}<h2 style="margin-top:14px">Diyetim</h2><div class="mut">${title}</div></div>
  <form class="card" onsubmit="doAuth(event)">
    <label>${t('email')}</label><input id="em" type="email" autocomplete="email" required>
    ${m !== 'reset' ? `<label>${t('password')} ${m==='signup'?t('pw_hint'):''}</label><input id="pw" type="password" autocomplete="${m==='signup'?'new-password':'current-password'}" minlength="8" required>` : ''}
    <div id="aerr" class="err"></div>
    <div style="margin-top:14px"><button class="btn">${m==='signup'?t('signup'):m==='reset'?t('send_reset'):t('login')}</button></div>
    ${m !== 'reset' ? `<div class="mut c" style="margin:12px 0 8px">${t('or')}</div><button type="button" class="btn d" onclick="googleLogin()"><b style="color:#4285F4">G</b> ${t('google')}</button>` : ''}
    <div class="c" style="margin-top:8px">
      ${m==='login' ? `<button type="button" class="link" onclick="S.authMode='signup';render()">${t('no_account')}</button><br><button type="button" class="link" onclick="S.authMode='reset';render()">${t('forgot')}</button>` : `<button type="button" class="link" onclick="S.authMode='login';render()">${t('back_login')}</button>`}
    </div></form>${langToggle()}`;
}
async function googleLogin(){
  const err = $('#aerr');
  try{
    if(isNative()){
      const {data, error} = await sb.auth.signInWithOAuth({provider:'google', options:{redirectTo: NATIVE_REDIRECT, skipBrowserRedirect: true}});
      if(error) throw error;
      const B = plug('Browser');
      if(!B) throw new Error(t('browser_missing'));
      await B.open({url: data.url});
    } else {
      const {error} = await sb.auth.signInWithOAuth({provider:'google', options:{redirectTo: redirectUrl()}});
      if(error) throw error;
    }
  }catch(e){ if(err) err.textContent = e.message || String(e); else toast(e.message || String(e)); }
}
async function doAuth(e){
  e.preventDefault();
  const email = $('#em').value.trim(), pw = $('#pw') ? $('#pw').value : '', m = S.authMode, err = $('#aerr');
  err.textContent = '';
  const redirect = redirectUrl();
  if(m === 'signup'){
    const {data, error} = await sb.auth.signUp({email, password: pw, options: {emailRedirectTo: redirect}});
    if(error) return err.textContent = trErr(error.message);
    S.pendingEmail = email;
    if(data.session) return;
    if(data.user && data.user.identities && data.user.identities.length === 0) return err.textContent = t('already_reg');
    S.authMode = 'verify'; render();
  } else if(m === 'reset'){
    const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo: redirect});
    if(error) return err.textContent = trErr(error.message);
    toast(t('reset_sent')); S.authMode = 'login'; render();
  } else {
    const {error} = await sb.auth.signInWithPassword({email, password: pw});
    if(error){
      if(/not confirmed/i.test(error.message)){ S.pendingEmail = email; S.authMode = 'verify'; return render(); }
      err.textContent = trErr(error.message);
    }
  }
}
function trErr(m){
  if(/invalid login/i.test(m)) return t('e_invalid');
  if(/already registered/i.test(m)) return t('already_reg');
  if(/rate limit|too many/i.test(m)) return t('e_rate');
  if(/password/i.test(m)) return t('e_pw');
  return m;
}
async function resendMail(){
  const {error} = await sb.auth.resend({type: 'signup', email: S.pendingEmail, options: {emailRedirectTo: redirectUrl()}});
  toast(error ? trErr(error.message) : t('resent'));
}
function viewRecovery(){
  $('#nav').hidden = true;
  $('#app').innerHTML = `<div class="hero">${logoMini()}<h2 style="margin-top:14px">${t('new_pw')}</h2></div>
  <form class="card" onsubmit="doRecover(event)"><label>${t('new_pw_l')}</label><input id="np" type="password" minlength="8" required autocomplete="new-password">
  <div id="aerr" class="err"></div><div style="margin-top:14px"><button class="btn">${t('save')}</button></div></form>`;
}
async function doRecover(e){
  e.preventDefault();
  const {error} = await sb.auth.updateUser({password: $('#np').value});
  if(error) return $('#aerr').textContent = trErr(error.message);
  S.recovery = false; toast(t('pw_updated')); history.replaceState(null, '', location.pathname);
  if(S.user) afterLogin(); else render();
}
async function logout(){ await sb.auth.signOut(); S.user = null; S.profile = null; S.authMode = 'login'; render(); }

/* ---------- profil / hedef formu ---------- */
function viewProfileForm(){
  const p = S.profile || {}, edit = !!S.profile;
  const w = edit ? curKg() : '';
  const um = (S.user && S.user.user_metadata) || {};
  const nm = p.display_name || um.full_name || um.name || '';
  $('#app').innerHTML = `<div class="hero" style="padding-top:8px"><h2>${edit ? t('edit_goals') : t('know_you')}</h2><div class="mut c">${t('know_sub')}</div></div>
  <form class="card" onsubmit="saveProfile(event)">
   <label>${t('your_name')}</label><input id="pf_name" maxlength="30" value="${esc(nm)}" autocomplete="given-name">
   <div class="g g2"><div><label>${t('sex')}</label><select id="pf_sex"><option value="f" ${p.sex==='f'?'selected':''}>${t('female')}</option><option value="m" ${p.sex==='m'?'selected':''}>${t('male')}</option></select></div>
   <div><label>${t('birth_year')}</label><input id="pf_by" type="number" inputmode="numeric" min="1930" max="${new Date().getFullYear()-14}" value="${p.birth_year||''}" required></div></div>
   <div class="g g2"><div><label>${t('height')}</label><input id="pf_h" type="number" inputmode="decimal" value="${p.height_cm||''}" required></div>
   <div><label>${t('weight_now')}</label><input id="pf_w" type="number" step="0.1" inputmode="decimal" value="${w}" required></div></div>
   <div class="g g2"><div><label>${t('goal_kg')}</label><input id="pf_g" type="number" step="0.1" inputmode="decimal" value="${p.goal_kg||''}" required></div>
   <div><label>${t('pace')}</label><select id="pf_pace">${[[0.25,'pace1'],[0.5,'pace2'],[0.75,'pace3']].map(a=>`<option value="${a[0]}" ${(p.pace||0.5)==a[0]?'selected':''}>${t(a[1])}</option>`).join('')}</select></div></div>
   <label>${t('activity')}</label><select id="pf_act">${[[1.2,'act1'],[1.375,'act2'],[1.55,'act3'],[1.725,'act4']].map(a=>`<option value="${a[0]}" ${(p.activity||1.375)==a[0]?'selected':''}>${t(a[1])}</option>`).join('')}</select>
   <div class="g g2"><div><label>${t('step_goal')}</label><input id="pf_st" type="number" inputmode="numeric" value="${p.step_goal||8000}"></div>
   <div><label>${t('water_goal')}</label><input id="pf_wa" type="number" inputmode="numeric" value="${p.water_goal||2500}"></div></div>
   ${edit ? `<label>${t('kcal_goal_l')}</label><input id="pf_k" type="number" inputmode="numeric" placeholder="${p.kcal_goal}">` : ''}
   <div id="aerr" class="err"></div>
   <div style="margin-top:14px"><button class="btn">${edit ? t('save') : t('start')}</button></div>
   ${edit ? `<button type="button" class="link" style="width:100%" onclick="S.editProfile=false;render()">${t('cancel')}</button>` : ''}
  </form>
  <p class="mut c">${t('disclaimer')}</p>${edit ? '' : langToggle()}`;
}
async function saveProfile(e){
  e.preventDefault();
  const first = !S.profile, err = $('#aerr');
  const p = {id: S.user.id, display_name: $('#pf_name').value.trim().slice(0, 30) || null, sex: $('#pf_sex').value, birth_year: parseInt($('#pf_by').value), height_cm: num($('#pf_h').value),
    goal_kg: num($('#pf_g').value), pace: num($('#pf_pace').value), activity: num($('#pf_act').value),
    step_goal: parseInt($('#pf_st').value) || 8000, water_goal: parseInt($('#pf_wa').value) || 2500};
  if(first){ p.lang = LANG; p.theme = lsGet('diyet_theme', 'auto'); }
  const w = num($('#pf_w').value);
  if(w < 30 || w > 300 || p.height_cm < 120 || p.height_cm > 230) return err.textContent = t('check_hw');
  const gbmi = p.goal_kg / Math.pow(p.height_cm / 100, 2);
  if(gbmi < 18.5) return err.textContent = t('bmi_low');
  p.start_kg = first ? w : S.profile.start_kg;
  const auto = calc(p, w).target;
  const custom = $('#pf_k') ? parseInt($('#pf_k').value) : 0;
  const floor = p.sex === 'm' ? 1500 : 1200;
  p.kcal_goal = custom ? Math.max(floor, custom) : auto;
  if(custom && custom < floor) toast(t('floor_note', floor));
  const {error} = await sb.from('diyet_profiles').upsert(p);
  if(error) return err.textContent = error.message;
  if(first || w !== curKg()) await sb.from('diyet_weights').upsert({user_id: S.user.id, day: today(), kg: w});
  S.profile = {...(S.profile || {}), ...p}; S.editProfile = false;
  await loadMeta(); await loadDay(); S.tab = 'today'; S.date = today(); render();
}

/* ---------- BUGUN ---------- */
function avatarHtml(cls){
  const p = S.profile || {};
  if(p.avatar) return `<img class="avatar ${cls||''}" src="${esc(p.avatar)}" alt="">`;
  const ch = (p.display_name || (S.user && S.user.email) || '').trim().charAt(0).toUpperCase();
  return `<div class="avatar ${cls||''}">${ch ? esc(ch) : '👤'}</div>`;
}
function ringSvg(frac, color){
  const r = 70, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
  return `<svg width="170" height="170" viewBox="0 0 170 170"><circle cx="85" cy="85" r="${r}" fill="none" stroke="rgba(127,127,127,.2)" stroke-width="14"/><circle cx="85" cy="85" r="${r}" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-f)}"/></svg>`;
}
function missions(){
  const d = S.daily, s = sums(), p = S.profile, budget = p.kcal_goal + burned();
  const slots = new Set(S.meals.map(m => m.slot)).size;
  const wToday = S.weights.some(w => w.day === S.date);
  return [
    {id:'water', n:t('m_water', (p.water_goal/1000).toFixed(1).replace('.', LANG === 'en' ? '.' : ',')), ok: d.water_ml >= p.water_goal, auto:true},
    {id:'steps', n:t('m_steps', nf(p.step_goal)), ok: d.steps >= p.step_goal, auto:true},
    {id:'meals', n:t('m_meals'), ok: slots >= 3, auto:true},
    {id:'kcal', n:t('m_kcal'), ok: s.k > 0 && s.k <= budget, auto:true},
    {id:'weigh', n:t('m_weigh'), ok: wToday, auto:true},
    {id:'sugar', n:t('m_sugar'), ok: !!d.tasks.sugar, auto:false},
    {id:'walk', n:t('m_walk'), ok: !!d.tasks.walk, auto:false}
  ];
}
function toggleTask(id){ const tk = {...S.daily.tasks, [id]: !S.daily.tasks[id]}; saveDaily({tasks: tk}); }
function vToday(){
  const p = S.profile, d = S.daily, s = sums(), mg = macroGoals();
  const budget = p.kcal_goal + burned(), left = Math.round(budget - s.k), over = left < 0;
  const ms = missions(), done = ms.filter(x => x.ok).length, st = streak();
  const sk = stepKcal(d.steps), wk = workKcal();
  const bar = (n, v, g, c) => `<div><div class="row sp mut"><span>${n}</span><span>${Math.round(v)} / ${g} g</span></div><div class="bar"><i style="width:${Math.min(100, v/g*100)}%;background:${c}"></i></div></div>`;
  const nm = p.display_name ? ', ' + esc(p.display_name) : '';
  $('#app').innerHTML = `
  <div class="row sp" style="margin-bottom:12px"><div class="row">${avatarHtml()}<div><h2>${t('hello')}${nm} 👋</h2><div class="mut">${fmtDate(S.date)}</div></div></div><span class="chip">🔥 ${t('streak_days', st)}</span></div>
  <div class="card c"><div class="ring">${ringSvg(s.k / budget, over ? 'var(--wr)' : 'var(--ac)')}<div class="t"><b style="color:${over?'var(--wr)':'inherit'}">${nf(Math.abs(left))}</b><span class="mut">${over ? t('kcal_over') : t('kcal_left')}</span></div></div>
   <div class="row sp mut" style="margin-top:12px"><span>${t('eaten')}<br><b style="color:var(--tx)">${s.k}</b></span><span>${t('target')}<br><b style="color:var(--tx)">${p.kcal_goal}</b></span><span>${t('burned')}<br><b style="color:var(--tx)">${burned()}</b></span></div></div>
  <div class="card g">${bar(t('protein'), s.p, mg.P, 'var(--wa)')}${bar(t('carb'), s.c, mg.C, 'var(--am)')}${bar(t('fat'), s.f, mg.F, 'var(--wr)')}</div>
  <div class="card"><div class="row sp"><h3>💧 ${t('water')}</h3><span class="mut">${d.water_ml} / ${p.water_goal} ml</span></div><div class="bar"><i style="width:${Math.min(100,d.water_ml/p.water_goal*100)}%;background:var(--wa)"></i></div>
   <div class="row" style="margin-top:12px"><button class="btn o s" onclick="addWater(200)">+200</button><button class="btn o s" onclick="addWater(330)">+330</button><button class="btn o s" onclick="addWater(500)">+500</button><button class="btn d s" onclick="addWater(-200)">−</button></div></div>
  <div class="card"><div class="row sp"><h3>👟 ${t('steps')}</h3><span class="mut">${nf(d.steps)} / ${nf(p.step_goal)}</span></div><div class="bar"><i style="width:${Math.min(100,(d.steps||0)/p.step_goal*100)}%"></i></div>
   <div class="mut" style="margin-top:8px">🔥 ${t('step_burn', nf(sk))}${wk ? ' · 🏋️ ' + t('work_burn', nf(wk)) : ''}</div></div>
  <div class="card"><div class="row sp"><h3>${t('daily_tasks')}</h3><span class="chip">${done}/${ms.length}</span></div><div class="mut" style="margin-bottom:4px">${t('renews')}</div>
   ${ms.map(x => `<div class="task ${x.ok?'ok':''}" ${x.auto?'':`onclick="toggleTask('${x.id}')" style="cursor:pointer"`}><div class="ck">${x.ok?'✓':''}</div><div class="nm">${x.n}</div></div>`).join('')}</div>`;
}
function addWater(ml){ saveDaily({water_ml: Math.max(0, (S.daily.water_ml || 0) + ml)}); }

/* ---------- YEMEK ---------- */
function dateNav(){
  const isT = S.date === today();
  return `<div class="dn"><button onclick="setDate('${addDays(S.date,-1)}')">‹</button><div class="c"><b>${isT?t('today'):fmtDate(S.date)}</b>${isT?`<div class="mut">${fmtDate(S.date)}</div>`:''}</div><button onclick="setDate('${addDays(S.date,1)}')" ${isT?'disabled style="opacity:.3"':''}>›</button></div>`;
}
function vFood(){
  const s = sums(), p = S.profile;
  $('#app').innerHTML = dateNav() + `<div class="card row sp"><div><div class="mut">${t('total')}</div><div class="big">${s.k} <span class="mut" style="font-size:14px">/ ${p.kcal_goal + burned()} kcal</span></div></div><div class="mut" style="text-align:right">${t('p_s')} ${Math.round(s.p)} · ${t('c_s')} ${Math.round(s.c)} · ${t('f_s')} ${Math.round(s.f)}</div></div>` +
  SLOTS.map(([id, ic]) => {
    const items = S.meals.filter(m => m.slot === id), k = items.reduce((a, m) => a + (m.kcal||0), 0);
    return `<div class="card"><div class="row sp"><h3>${ic} ${slotName(id)}</h3><span class="mut">${k} kcal</span></div>
    ${items.map(m => `<div class="item"><div><div>${esc(m.name)}</div><div class="mut">${m.kcal} kcal · ${t('p_s')}${Math.round(m.protein)} ${t('c_s')}${Math.round(m.carb)} ${t('f_s')}${Math.round(m.fat)}</div></div><button class="x" onclick="delMeal('${m.id}')">✕</button></div>`).join('')}
    <button class="btn o s" style="margin-top:10px" onclick="mealForm('${id}')">${t('add')}</button></div>`;
  }).join('');
}
function mealForm(slot){
  window._slot = slot; window._base = null; window._mode = 'x';
  openModal(`<h3>${t('add_to', slotName(slot))}</h3>
  <div class="g g2" style="margin-top:10px"><label class="pbtn" style="margin:0">📷 ${t('take_photo')}<input type="file" accept="image/*" capture="environment" hidden onchange="photoMeal(this.files[0],'${slot}')"></label>
  <label class="pbtn" style="margin:0">🖼️ ${t('from_gallery')}<input type="file" accept="image/*" hidden onchange="photoMeal(this.files[0],'${slot}')"></label></div>
  <div class="g g2" style="margin-top:10px"><button type="button" class="btn o s" onclick="barcodeUI()">▦ ${t('barcode')}</button><button type="button" class="btn o s" onclick="onlineSearch()">🌐 ${t('search_web')}</button></div>
  <label>${t('search_food')}</label><input id="mq" placeholder="${t('search_ph')}" oninput="foodSug()" autocomplete="off">
  <div class="sug" id="msug"></div><div class="sug" id="ores"></div>
  <form onsubmit="saveMeal(event,'${slot}')">
   <label>${t('name')}</label><input id="mn" required>
   <div class="g g2"><div><label>${t('kcal')}</label><input id="mk" type="number" inputmode="decimal" required></div><div><label id="mxl">${t('portion_x')}</label><input id="mx" type="number" step="0.25" value="1" inputmode="decimal" oninput="foodScale()"></div></div>
   <div class="g g3"><div><label>${t('protein_g')}</label><input id="mp" type="number" step="0.1" inputmode="decimal"></div><div><label>${t('carb_g')}</label><input id="mc" type="number" step="0.1" inputmode="decimal"></div><div><label>${t('fat_g')}</label><input id="mf" type="number" step="0.1" inputmode="decimal"></div></div>
   <div style="margin-top:14px"><button class="btn">${t('save')}</button></div></form>`);
  foodSug();
}
function foodSug(){
  const q = ($('#mq').value || '').toLowerCase().trim();
  let chips;
  if(q) chips = FOODS.filter(f => f[0].toLowerCase().includes(q) || f[5].toLowerCase().includes(q)).slice(0, 8).map(foodItem);
  else {
    const fv = S.favs.slice(0, 6).map(f => ({...f, _i:'⭐'}));
    const rc = S.recent.filter(r => !fv.some(f => f.name === r.name)).slice(0, 6).map(r => ({...r, _i:'🕘'}));
    chips = [...fv, ...rc, ...FOODS.slice(0, 6).map(foodItem)];
  }
  window._chips = chips;
  $('#msug').innerHTML = chips.length ? chips.map((c, i) => `<button type="button" onclick="pickChip(${i})">${c._i || ''} ${esc(c.name)}</button>`).join('') : `<span class="mut">${t('not_found')}</span>`;
}
function pickChip(i){ pickItem(window._chips[i], 'x'); }
function pickItem(it, mode){
  window._base = it; window._mode = mode || 'x';
  $('#mn').value = it.name;
  $('#mxl').textContent = window._mode === 'g' ? t('grams') : t('portion_x');
  $('#mx').step = window._mode === 'g' ? '1' : '0.25';
  $('#mx').value = window._mode === 'g' ? (it.defg || 100) : 1;
  foodScale();
}
function foodScale(){
  const b = window._base; if(!b) return;
  const v = num($('#mx').value), f = window._mode === 'g' ? (v || 100) / 100 : (v || 1);
  $('#mk').value = Math.round(num(b.kcal) * f); $('#mp').value = +(num(b.protein) * f).toFixed(1); $('#mc').value = +(num(b.carb) * f).toFixed(1); $('#mf').value = +(num(b.fat) * f).toFixed(1);
}
function offItem(p){
  const n = p.nutriments || {};
  let kcal = n['energy-kcal_100g'];
  if(kcal == null && n.energy_100g != null) kcal = n.energy_100g / 4.184;
  if(!p.product_name || kcal == null) return null;
  const br = p.brands ? ' (' + String(p.brands).split(',')[0].trim() + ')' : '';
  return {name:(p.product_name + br).slice(0, 60), kcal: Math.round(kcal), protein:+(n.proteins_100g || 0).toFixed(1), carb:+(n.carbohydrates_100g || 0).toFixed(1), fat:+(n.fat_100g || 0).toFixed(1), defg: Math.round(num(p.serving_quantity)) || 100};
}
async function onlineSearch(){
  const q = ($('#mq').value || '').trim();
  if(q.length < 2) return toast(t('type_more'));
  const box = $('#ores'); box.innerHTML = `<span class="mut">${t('searching')}</span>`;
  let items = [];
  try{
    const url = 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=' + encodeURIComponent(q) + '&search_simple=1&action=process&json=1&page_size=10&sort_by=unique_scans_n&fields=code,product_name,brands,nutriments,serving_quantity';
    const r = await fetch(url, {signal: AbortSignal.timeout(12000)});
    const j = await r.json();
    items = (j.products || []).map(offItem).filter(Boolean);
  }catch(e){}
  window._online = items;
  box.innerHTML = items.map((it, i) => `<button type="button" onclick="pickOnline(${i})">${esc(it.name)} <span class="mut">· ${it.kcal} kcal/100g</span></button>`).join('') +
    `<div style="width:100%">${items.length ? '' : `<div class="mut" style="margin:6px 0">${t('no_online')}</div>`}<button type="button" class="btn o s" onclick="aiFood()">🤖 ${t('ai_guess')}</button></div>`;
}
function pickOnline(i){ pickItem(window._online[i], 'g'); }
async function aiFood(){
  const q = ($('#mq').value || '').trim();
  if(q.length < 2) return toast(t('type_more'));
  const box = $('#ores'); box.innerHTML = `<span class="mut">${t('ai_thinking')}</span>`;
  try{
    const r = await aiCall({action:'food', q});
    if(!r.found){ box.innerHTML = `<span class="mut">${t('ai_not_food')}</span>`; return; }
    const it = r.item;
    pickItem({name: it.name + (it.grams ? ' (~' + it.grams + ' g)' : ''), kcal: it.kcal, protein: it.protein, carb: it.carb, fat: it.fat}, 'x');
    box.innerHTML = `<span class="mut">${t('ai_filled', r.left)}${it.note ? ' · ' + esc(it.note) : ''}</span>`;
  }catch(e){ box.innerHTML = `<span class="err">${esc(e.message || e)}</span>`; }
}

/* barkod */
async function barcodeUI(){
  openModal(`<h3>▦ ${t('barcode')}</h3>
  <video id="bcv" playsinline muted style="width:100%;border-radius:18px;background:#000;max-height:260px;margin-top:10px"></video>
  <div class="mut" id="bcm" style="margin-top:6px"></div>
  <label>${t('barcode_manual')}</label><div class="row"><input id="bcn" inputmode="numeric" placeholder="869..."><button class="btn s" onclick="barcodeLookup($('#bcn').value)">${t('search')}</button></div>`);
  const m = $('#bcm');
  if(!('BarcodeDetector' in window) || !navigator.mediaDevices){ m.textContent = t('no_barcode_api'); return; }
  try{
    const det = new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});
    bcStream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    const v = $('#bcv'); v.srcObject = bcStream; await v.play();
    m.textContent = t('scan_hint');
    bcTimer = setInterval(async () => {
      try{ const r = await det.detect(v); if(r.length){ const code = r[0].rawValue; stopBarcode(); barcodeLookup(code); } }catch(e){}
    }, 350);
  }catch(e){ m.textContent = t('cam_fail'); }
}
async function barcodeLookup(code){
  code = String(code || '').replace(/\D/g, '');
  if(code.length < 6) return toast(t('bad_code'));
  stopBarcode(); toast(t('searching'));
  let it = null;
  try{
    const r = await fetch('https://world.openfoodfacts.org/api/v2/product/' + code + '.json?fields=code,product_name,brands,nutriments,serving_quantity', {signal: AbortSignal.timeout(12000)});
    const j = await r.json();
    if(j.status === 1) it = offItem(j.product);
  }catch(e){}
  const slot = window._slot || 'ata';
  mealForm(slot);
  if(it){ pickItem(it, 'g'); toast(t('code_found')); }
  else { toast(t('code_nf')); $('#mq').focus(); }
}
async function saveMeal(e, slot){
  e.preventDefault();
  const row = {user_id: S.user.id, day: S.date, slot, name: $('#mn').value.trim(), kcal: Math.round(num($('#mk').value)),
    protein: num($('#mp').value), carb: num($('#mc').value), fat: num($('#mf').value)};
  const {error} = await sb.from('diyet_meals').insert(row);
  if(error) return toast(t('save_fail') + error.message);
  S.meals90.unshift({day: row.day, name: row.name, kcal: row.kcal, protein: row.protein, carb: row.carb, fat: row.fat});
  upsertFav(row); computeDerived();
  closeModal(); await loadDay(); render();
}
async function delMeal(id){
  await sb.from('diyet_meals').delete().eq('id', id).eq('user_id', S.user.id);
  await loadDay(); render();
}

/* foto ile yemek */
function resizeImg(file, max, q){
  max = max || 1024;
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      res(c.toDataURL('image/jpeg', q || 0.8));
    };
    img.onerror = () => rej(new Error(t('photo_fail')));
    img.src = u;
  });
}
async function photoMeal(file, slot){
  if(!file) return;
  openModal(`<div class="c" style="padding:30px 0"><div class="big">🔍</div><p>${t('analyzing')}</p></div>`);
  try{
    const b64 = (await resizeImg(file, 1024, 0.8)).split(',')[1];
    const r = await aiCall({action:'photo', image:b64});
    if(!(r.foods || []).length){ closeModal(); return toast(t('no_food_photo')); }
    window._ph = {slot, foods:r.foods, left:r.left};
    renderPhoto();
  }catch(e){ closeModal(); toast(e.message || t('err')); }
}
function renderPhoto(){
  const f = window._ph.foods;
  openModal(`<h3>${t('est_result')}</h3><p class="mut">${t('est_note')}</p>
  ${f.map((x, i) => `<div class="item"><label style="margin:0;display:flex;gap:10px;align-items:center;flex:1;color:var(--tx);font-size:15px"><input type="checkbox" style="width:auto" id="pc${i}" checked><span>${esc(x.name)}<div class="mut">~${x.grams} g · ${t('p_s')}${x.protein} ${t('c_s')}${x.carb} ${t('f_s')}${x.fat}</div></span></label><input id="pk${i}" type="number" inputmode="numeric" value="${x.kcal}" style="width:84px"></div>`).join('')}
  <button class="btn" style="margin-top:14px" onclick="savePhoto()">${t('add_selected')}</button><p class="mut c">${t('photo_left', window._ph.left)}</p>`);
}
async function savePhoto(){
  const {slot, foods} = window._ph, out = [];
  foods.forEach((x, i) => {
    if(!$('#pc' + i).checked) return;
    const k = Math.round(num($('#pk' + i).value)), r = x.kcal > 0 ? k / x.kcal : 1;
    out.push({user_id:S.user.id, day:S.date, slot, name:x.name, kcal:k, protein:+(x.protein*r).toFixed(1), carb:+(x.carb*r).toFixed(1), fat:+(x.fat*r).toFixed(1)});
  });
  if(!out.length) return closeModal();
  const {error} = await sb.from('diyet_meals').insert(out);
  if(error) return toast(t('save_fail') + error.message);
  out.forEach(o => { S.meals90.unshift({day:o.day, name:o.name, kcal:o.kcal, protein:o.protein, carb:o.carb, fat:o.fat}); upsertFav(o); });
  computeDerived();
  closeModal(); await loadDay(); render(); toast(t('foods_added', out.length));
}
