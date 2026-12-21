dsLoadData();
let t = 0;
while ((typeof DG_ROWS === 'undefined' || !DG_ROWS.length) && t < 40) { await new Promise(r => setTimeout(r, 250)); t++; }
DS.mode = 'adult';
try { DS.srcOpen = false; } catch (e) {}
const s = Number(new URLSearchParams(location.search).get('r') || 0);
const e = Math.min(DG_ROWS.length, s + 4000);
let codes = '';
let multi = 0;
for (let i = s; i < e; i++) {
  const r = DG_ROWS[i];
  const act = String(r[3] || '');
  if (act.indexOf('+') >= 0 || act.indexOf(',') >= 0) multi++;
  const o = { i: i, en: r[0], ar: r[1], active: r[3], form: r[4], st: r[5], strength: r[5] };
  let b = '';
  try { b = String(dsResultHtml(dsNormRow(o), 'adult') || ''); } catch (err) { codes += 'O'; continue; }
  const t2 = b.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  let cat;
  if (!t2) { cat = 'E'; } else {
    const hasSrc = b.indexOf('ds-src') >= 0;
    const hasDose = /[0-9]+(?:[.,][0-9]+)?\s*(mg|mcg|g|ml|iu|مجم|ميكروجرام|جم|مل|وحدة)/i.test(t2);
    const hasUse = /مرة|يومي|قبل|بعد|daily|twice|once|every/i.test(t2);
    const combo = t2.indexOf('من نشرة نفس التركيب') >= 0 || t2.indexOf('منتج مركّب') >= 0;
    if (t2.indexOf('مش مستحضر دوائي') >= 0) cat = 'G';
    else if (t2.indexOf('مفيش مادة فعالة') >= 0) cat = 'A';
    else if (t2.indexOf('تحت المراجعة') >= 0) cat = 'R';
    else if (t2.indexOf('الشكل مش مسجل') >= 0 || t2.indexOf('الشكل الصيدلي مش مسجل') >= 0) cat = 'F';
    else if (combo) cat = 'C';
    else if (hasDose && hasSrc) cat = 'D';
    else if (hasUse && hasSrc) cat = 'U';
    else if (!hasSrc) cat = 'N';
    else cat = 'O';
  }
  codes += cat;
}
return { s: s, multi: multi, codes: codes };
