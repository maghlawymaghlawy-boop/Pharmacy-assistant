import fs from 'node:fs';

const ORIGIN = 'https://deebodeep.ai.studio';
const BRANCH = 'DOMMD';
const PW = process.env.DOMMD_PASSWORD;
if (!PW) { console.error('missing DOMMD_PASSWORD'); process.exit(1); }

const H = {
  'X-Requested-With': 'XMLHttpRequest',
  'Origin': ORIGIN,
  'Referer': ORIGIN + '/',
  'Accept': 'application/json, text/plain, */*'
};

const login = async () => {
  const r = await fetch(ORIGIN + '/api/auth/login', {
    method: 'POST',
    headers: { ...H, 'Content-Type': 'application/json' },
    body: JSON.stringify({ branchName: BRANCH, password: PW, rememberMe: false, deviceId: 'deepodeeb-gh-sync' })
  });
  const j = await r.json().catch(() => null);
  if (!j || !j.success || !j.token) throw new Error('login failed: ' + (j && j.msg ? j.msg : r.status));
  return j.token;
};

const get = async (path, token) => {
  const r = await fetch(ORIGIN + path, { headers: { ...H, Authorization: 'Bearer ' + token } });
  return r.json().catch(() => null);
};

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

const token = await login();
const out = { meta: { at: new Date().toISOString(), branch: BRANCH } };
for (const k of Object.keys(PATHS)) out[k] = await get(PATHS[k], token);

const file = 'deepodeeb-data.json';
const next = JSON.stringify(out);
let prev = '';
try { prev = fs.readFileSync(file, 'utf8'); } catch (e) {}
if (prev.trim() === next.trim()) { console.log('no change'); process.exit(0); }
fs.writeFileSync(file, next);
console.log('written', next.length, 'bytes');
