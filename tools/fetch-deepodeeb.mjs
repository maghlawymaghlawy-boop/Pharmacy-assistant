import fs from 'node:fs';

const ORIGIN = 'https://deebodeep.ai.studio';
const BRANCH = 'DOMMD';
const SESSION_FILE = '.deepodeeb-session.json';
const SESSION_TTL_MS = 6 * 24 * 3600 * 1000;
const PW = process.env.DOMMD_PASSWORD;
if (!PW) { console.error('missing DOMMD_PASSWORD'); process.exit(1); }

const H = {
  'X-Requested-With': 'XMLHttpRequest',
  'Origin': ORIGIN,
  'Referer': ORIGIN + '/',
  'Accept': 'application/json, text/plain, */*'
};

function readSession() {
  try {
    const s = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
    if (s && s.token && s.at && (Date.now() - s.at) < SESSION_TTL_MS) return s;
  } catch (e) {}
  return null;
}
function writeSession(s) {
  try { fs.writeFileSync(SESSION_FILE, JSON.stringify(s)); } catch (e) {}
}

async function login() {
  const r = await fetch(ORIGIN + '/api/auth/login', {
    method: 'POST',
    headers: { ...H, 'Content-Type': 'application/json' },
    body: JSON.stringify({ branchName: BRANCH, password: PW, rememberMe: false, deviceId: 'deepodeeb-gh-sync' })
  });
  const j = await r.json().catch(() => null);
  if (!j || !j.success || !j.token) throw new Error('login failed: ' + (j && j.msg ? j.msg : r.status));
  console.log('logged in (new session)');
  const s = { token: j.token, at: Date.now() };
  writeSession(s);
  return s;
}

async function get(path, session) {
  const r = await fetch(ORIGIN + path, { headers: { ...H, Authorization: 'Bearer ' + session.token } });
  if (r.status === 401) return { unauthorized: true };
  return { body: await r.json().catch(() => null) };
}

const PATHS = {
  report: '/api/reports/branch?branch=' + BRANCH,
  transfers: '/api/transfers',
  permits: '/api/permits',
  notices: '/api/notices',
  weekly: '/api/weekly-redistribution',
  wh: '/api/warehouse?summaryOnly=1',
  notes: '/api/branch-notes?summaryOnly=1',
  em: '/api/emergency/orders?summaryOnly=1',
  inbox: '/api/inbox?summaryOnly=1'
};

let session = readSession();
if (session) console.log('reusing cached session from', new Date(session.at).toISOString());
else session = await login();

const out = { meta: { branch: BRANCH } };
let relogged = false;
for (const k of Object.keys(PATHS)) {
  let res = await get(PATHS[k], session);
  if (res.unauthorized && !relogged) {
    session = await login();
    relogged = true;
    res = await get(PATHS[k], session);
  }
  out[k] = res.body || null;
}

const file = 'deepodeeb-data.json';
const strip = (o) => { if (o && o.meta) { const c = { ...o, meta: { ...o.meta } }; delete c.meta.at; return c; } return o; };
const nextBody = JSON.stringify(strip(out));

let prev = null;
try { prev = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {}

if (prev && JSON.stringify(strip(prev)) === nextBody) {
  console.log('no change - data file left untouched');
  process.exit(0);
}

// الداتا اتغيرت فعلاً: الملف بيتستبدل بالكامل (مش بيتضاف عليه)
out.meta.at = new Date().toISOString();
const next = JSON.stringify(out);
fs.writeFileSync(file, next);
console.log('written', next.length, 'bytes (replaced, not appended)');
