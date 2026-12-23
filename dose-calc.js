/* حاسبة الجرعات — وحدة مستقلة */

const WHO_PDF = 'https://iris.who.int/bitstream/handle/10665/44309/9789241599320_eng.pdf';
if(!window.WHO_ADULT_SRC) window.WHO_ADULT_SRC={url:'https://iris.who.int/bitstream/handle/10665/44053/9789241547659_eng.pdf'};

const DS_ELEM_F={
 'calcium carbonate':0.40,'calcium citrate':0.21,'calcium gluconate':0.09,'calcium lactate':0.13,'calcium phosphate':0.38,'calcium chloride':0.27,
 'magnesium carbonate':0.29,'magnesium oxide':0.60,'magnesium citrate':0.16,'magnesium sulfate':0.10,'magnesium lactate':0.12,'magnesium chloride':0.12,
 'zinc sulfate':0.23,'zinc gluconate':0.13,'zinc oxide':0.80,'zinc citrate':0.31,'zinc acetate':0.30,
 'ferrous sulfate':0.20,'ferrous fumarate':0.33,'ferrous gluconate':0.12,'iron bisglycinate':0.20,
 'sodium chloride':0.39,'potassium chloride':0.52,'potassium citrate':0.36,'cupric oxide':0.80,'manganese sulfate':0.33
};
const DS_SALT = new Set('sodium potassium calcium magnesium hydrochloride hcl dihydrate monohydrate sulfate sulphate succinate fumarate tartrate citrate maleate mesylate besylate phosphate nitrate acetate propionate dipropionate valerate benzoate carbonate bicarbonate gluconate lactate oxalate palmitate stearate chloride bromide iodide hydrate anhydrous'.split());
const DS_CHILD_BLOCK = {
 levofloxacin:{
  text:"ممنوع في الأطفال والمراهقين أقل من 18 سنة (SmPC 4.3) — مفيش جرعة أطفال للمستحضر ده.",
  quote:"Levofloxacin is contraindicated in children and growing adolescents (less than 18 years of age) (see section 4.3).",
  src:"SmPC — Levofloxacin 500mg tablets (emc, UK)",
  url:"https://www.medicines.org.uk/emc/product/12153/smpc",
  iv:{
   text:"ممنوع في الأطفال والمراهقين في سن النمو (SmPC 4.3) — مفيش جرعة أطفال للمستحضر ده.",
   quote:"Paediatric population — Levofloxacin 5 mg/ml Solution for Infusion is contraindicated in children and growing adolescents (see section 4.3).",
   src:"SmPC — Levofloxacin 500mg/100ml solution for infusion (emc, UK)",
   url:"https://www.medicines.org.uk/emc/product/14270/smpc"
  }
 },
 domperidone:{
  text:"الفاعلية في الأطفال أقل من 12 سنة مش متثبتة — ومفيش جرعة للفئة 12 سنة وفوق اللي وزنها أقل من 35 كجم.",
  quote:"The efficacy of Epzit in children less than 12 years of age has not been established (see section 5.1). The efficacy of Epzit in adolescents 12 years of age and older and weighing less than 35 kg has not been established.",
  src:"SmPC — Domperidone 10 mg orodispersible tablets (Epzit, emc UK)",
  url:"https://www.medicines.org.uk/emc/product/101741/smpc"
 },
 mebeverine:{
  text:"مش موصى به في الأطفال والمراهقين أقل من 18 سنة — بيانات السلامة والفاعلية غير كافية.",
  quote:"Mebeverine 135 mg film-coated tablets are not recommended for use in children and adolescents below 18 years, due to insufficient data on safety and efficacy.",
  src:"SmPC — Mebeverine 135mg film-coated tablets (emc, UK)",
  url:"https://www.medicines.org.uk/emc/product/2315/smpc"
 },
 gliclazide:{
  text:"السلامة والفاعلية في الأطفال والمراهقين مش متأسسة — مفيش بيانات في الأطفال.",
  quote:"The safety and efficacy of Gliclazide Krka in children and adolescents have not been established. No data are available in children.",
  src:"SmPC — Gliclazide 60 mg modified-release tablets (Krka, emc UK)",
  url:"https://www.medicines.org.uk/emc/product/14497/smpc"
 },
 tolterodine:{
  text:"مش موصى به للأطفال — الفاعلية مش متثبتة في الأطفال.",
  quote:"Efficacy of Tolterodine tartrate has not been demonstrated in children (see section 5.1). Therefore, Tolterodine tartrate is not recommended for children.",
  src:"SmPC — Tolterodine Tartrate 2mg film-coated tablets (emc, UK)",
  url:"https://www.medicines.org.uk/emc/product/3046/smpc"
 },
 'isosorbide dinitrate':{
  text:"السلامة والفاعلية في الأطفال مش متأسسة — مفيش جرعة أطفال.",
  quote:"The safety and efficacy of Isosorbide Dinitrate Tablets 10 mg has not yet been established in children.",
  src:"SmPC — Isosorbide Dinitrate Tablets 10 mg (emc, UK)",
  url:"https://www.medicines.org.uk/emc/product/12899/smpc"
 }
};
window.DS_CHILD_BLOCK=Object.assign(window.DS_CHILD_BLOCK||{},DS_CHILD_BLOCK);
const DS_SYN = {acetaminophen:'paracetamol', albuterol:'salbutamol', acyclovir:'aciclovir', cephalexin:'cefalexin',
  adrenaline:'epinephrine (adrenaline)', epinephrine:'epinephrine (adrenaline)', 
  phytonadione:'phytomenadione', 'vitamin k1':'phytomenadione', cotrimoxazole:'sulfamethoxazole + trimethoprim',
  'co-trimoxazole':'sulfamethoxazole + trimethoprim',  cholecalciferol:'colecalciferol',
  'vitamin d3':'colecalciferol', 'vitamin a':'retinol', 'vitamin c':'ascorbic acid', 'vitamin b6':'pyridoxine',
  'vitamin b1':'thiamin','b1':'thiamin','thiamine':'thiamin','thiamin':'thiamin', 'vitamin b2':'riboflavin','b2':'riboflavin','riboflavin':'riboflavin', 'b3':'niacin', 'vitamin b5':'pantothenic acid','b5':'pantothenic acid','pantothenic':'pantothenic acid', 'vitamin b7':'biotin','b7':'biotin', 'vitamin k':'vitamin k','phylloquinone':'vitamin k', 'choline':'choline','manganese':'manganese','chromium':'chromium','molybdenum':'molybdenum', 'potassium':'potassium','phosphorus':'phosphorus','fluoride':'fluoride', chlorpheniramine:'chlorphenamine', chlorphenamine:'chlorphenamine', phenobarbitone:'phenobarbital', phenobarbitol:'phenobarbital', 'phenobarbitone sodium':'phenobarbital', frusemide:'furosemide', frusemide:'furosemide', lignocaine:'lidocaine', pethidine:'meperidine', rifampicin:'rifampicin', salbutamol:'salbutamol', beclomethasone:'beclometasone', oestradiol:'estradiol', amoxycillin:'amoxicillin', ampicilline:'ampicillin', erythromycine:'erythromycin',
  'melatonin 1 mg':'melatonin','melatonin 1mg':'melatonin','melatonin 2 mg':'melatonin','melatonin 2mg':'melatonin','melatonin 3 mg':'melatonin','melatonin 3mg':'melatonin','melatonin 5 mg':'melatonin','melatonin 5mg':'melatonin', melatonine:'melatonin',
  'tolterodine l tartarate':'tolterodine','tolterodine tartrate':'tolterodine','tolterodine l-tartrate':'tolterodine',
  'hyoscine-n-butyl':'hyoscine butylbromide','hyoscine n-butylbromide':'hyoscine butylbromide','hyoscine-n-butylbromide':'hyoscine butylbromide','hyoscine butylbromide':'hyoscine butylbromide',
  'olmesartan medoxomil':'olmesartan medoxomil'};
function dsBaseActives(a){
  const out=[];
  for(const part of String(a||'').toLowerCase().split(/[+\/]/)){
    for(const seg of part.split(/[()\[\]]/)){
      const w=seg.replace(/[^a-z0-9\- ]/g,' ').split(/\s+/).filter(x=>x && !DS_SALT.has(x) && !/^(hydrochloride|hcl|sodium|potassium|calcium|magnesium|sulphate|sulfate|phosphate|succinate|fumarate|tartrate|citrate|maleate|besylate|mesylate|acetate|propionate|dipropionate|valerate|hydrate|anhydrous|gluconate|nitrate|carbonate|bicarbonate|lactate|oxide|chloride|bromide|iodide|picolinate|orotate|bisglycinate|glycinate|ascorbate|pantothenate|malate|sebacate|undecylenate|edetate|dipropionate|hemihydrate|mononitrate|dinitrate)$/.test(x));
      if(w.length){ const nm=w.join(' '); if(!out.includes(nm)) out.push(nm); }
      else { const raw=seg.trim().split(/\s+/).filter(x=>x); if(raw.length){ const nm=raw[0]; if(!out.includes(nm)) out.push(nm); } }
    }
  }
  return out;
}
function dsWhoFor(active){
  const D = window.WHO_DOSE || {};
  for(const b of dsBaseActives(active)){
    const key = DS_SYN[b] || b;
    if(D[key]) return D[key];
    if(D[b]) return D[b];
  }
  return null;
}
function dsSegment(text, ageMonths){
  const t = String(text||'');
  const marks = [
    {k:'neonate', re:/\bneonate|\bnewborn/i, max:1},
    {k:'infant', re:/\binfant|\bchild|\bchildren/i, max:144},
    {k:'over10', re:/\bover 10 years|\bover 12 years|\badolescent/i, max:216},
    {k:'adult', re:/\badult/i, max:1200}
  ];
  const found = [];
  const re = /\b(neonate|newborn|infant or child|infant|child|children|over 10 years|over 12 years|adolescent|adult)\b/ig;
  let m;
  while((m = re.exec(t))){
    found.push({pos:m.index, label:m[0].toLowerCase()});
  }
  if(!found.length) return t;
  const segs = found.map((f,i)=>({label:f.label, text:t.slice(f.pos, i+1<found.length? found[i+1].pos : t.length)}));
  const has=(lbl)=>segs.find(s=>s.label===lbl);
  const pick = ()=>{
    if(ageMonths===null || ageMonths===undefined){
      return has('infant or child') || has('child') || has('children') || segs[0];
    }
    if(ageMonths < 1) return has('neonate') || has('newborn') || has('infant') || segs[0];
    if(ageMonths < 12) return has('infant or child') || has('infant') || has('child') || segs[0];
    if(ageMonths <= 144) return has('infant or child') || has('child') || has('children') || has('infant') || segs[0];
    return has('over 12 years') || has('over 10 years') || has('adolescent') || has('adult') || segs[segs.length-1];
  };
  return pick().text;
}
const DS_SUPP_ALIAS={'vitamin b12':'vitamin b12','b12':'vitamin b12','cyanocobalamin':'vitamin b12',
 'vitamin e':'vitamin e','vit e':'vitamin e','tocopherol':'vitamin e',
 'folic acid':'folic acid','folate':'folic acid','vitamin b9':'folic acid',
 'iron':'iron','ferrous fumarate':'iron','ferrous sulfate':'iron','ferrous gluconate':'iron',
 'vitamin c':'vitamin c','vit c':'vitamin c','ascorbic acid':'vitamin c',
 'vitamin d':'vitamin d','vitamin d3':'vitamin d','cholecalciferol':'vitamin d','vit d':'vitamin d',
 'vitamin b6':'vitamin b6','b6':'vitamin b6','pyridoxine':'vitamin b6',
 'vitamin a':'vitamin a','retinol':'vitamin a',
 'calcium':'calcium','magnesium':'magnesium','zinc':'zinc','biotin':'biotin','niacin':'niacin',
 'selenium':'selenium','copper':'copper',
 'vitamin k':'vitamin k','phylloquinone':'vitamin k','menaquinone':'vitamin k',
 'vitamin b1':'thiamin','b1':'thiamin','thiamine':'thiamin','thiamin':'thiamin',
 'vitamin b2':'riboflavin','b2':'riboflavin','riboflavin':'riboflavin',
 'b3':'niacin','nicotinamide':'niacin',
 'vitamin b5':'pantothenic acid','b5':'pantothenic acid','pantothenic acid':'pantothenic acid','pantothenate':'pantothenic acid',
 'vitamin b7':'biotin','b7':'biotin',
 'choline':'choline','manganese':'manganese','chromium':'chromium','molybdenum':'molybdenum',
 'potassium':'potassium','phosphorus':'phosphorus','fluoride':'fluoride'};
function dsIngredientList(active){
  const out=[];
  for(const part of String(active||'').toLowerCase().replace(/sulph/g,'sulf').split(/[+/]/)){
    const seg=part.split('(')[0].trim();
    if(!seg) continue;
    const w=seg.replace(/[^a-z0-9\- ]/g,' ').split(/\s+/).filter(x=>x && !DS_SALT.has(x));
    const nm=w.length? w.join(' ') : seg.split(/\s+/)[0];
    if(nm && !out.includes(nm)) out.push(nm);
  }
  return out;
}
function dsAdultTrimKid(text){
  try{
    let t=String(text||'');
    const KID=/\b(children|infants?|neonates?|pediatric|paediatric)\b[^.]{0,60}?(\d+\s*(to|[-–])\s*(under\s*)?\d+|under\s*\d+|less than\s*\d+)/i;
    const m=t.match(KID);
    if(m && m.index>0) t=t.slice(0,m.index).replace(/[\s،,;:.]+$/,'')+'…';
    return t;
  }catch(e){ return String(text||''); }
}
function dsKidLabel(e){
  try{
    if(!e) return false;
    const s=String(e.ind||'')+' '+String(e.brand||'')+' '+String(e.en||'');
    if(/جرعة أطفال|أطفال من الملصق/.test(String(e.ind||''))) return true;
    if(/children|infant|pediatric|paediatric|\bkids\b/i.test(s)) return true;
    if(/\(\s*\d+\s*[–-]\s*\d+\s*(سنين|years)\s*\)/.test(String(e.max||''))) return true;
    return false;
  }catch(_){ return false; }
}
function dsAdultFor(active){
  const D=window.WHO_ADULT||{};
  const F=window.FDA_DOSE||{};
  const A=window.ADULT_DOSE||{};
  const L=window.ADULT_LABELS||{};
  for(const b of dsBaseActives(active)){
    const k=DS_SYN[b]||b;
    if(D[k] && !dsKidLabel(D[k])) return D[k];
    if(D[b] && !dsKidLabel(D[b])) return D[b];
    if(F[k] && F[k].adult && !dsKidLabel(F[k].adult)) return F[k].adult;
    if(F[b] && F[b].adult && !dsKidLabel(F[b].adult)) return F[b].adult;
    if(A[k] && A[k].adult && !dsKidLabel(A[k].adult)) return A[k].adult;
    if(A[b] && A[b].adult && !dsKidLabel(A[b].adult)) return A[b].adult;
    if(L[k] && L[k].adult) return L[k].adult;
    if(L[b] && L[b].adult) return L[b].adult;
    const RV=window.__DS_RV||(window.__DS_RV=(function(){const m={};Object.keys(DS_SYN).forEach(function(k){if(DS_SYN[k]&&!m[DS_SYN[k]])m[DS_SYN[k]]=k;});return m;})());
    const rb=RV[b];
    if(rb && L[rb] && L[rb].adult) return L[rb].adult;
    if(rb && D[rb]) return D[rb];
    if(rb && F[rb] && F[rb].adult) return F[rb].adult;
  }
  return null;
}


// كارت الكبار مايعرضش أرقام أقسام الأطفال من ملصق مشترك (قاعدة 21 ديسمبر)
(function(){
  try{
    if(window.__dsAdultTrimWrapped) return; window.__dsAdultTrimWrapped=true;
    const _prev=dsAdultFor;
    window.dsAdultFor=dsAdultFor=function(active){
      const e=_prev(active);
      try{ if(e && typeof e==='object' && e.dose){ const c={}; for(const k in e) c[k]=e[k]; c.dose=dsAdultTrimKid(e.dose); return c; } }catch(_){}
      return e;
    };
  }catch(e){}
})();

// مقتطف قصير من نص النشرة: أول جملتين (أو جملة الجرعة المعتادة لو موجودة) + «…» — من غير أي إعادة صياغة.
function dsAdultShort(text){
  let t=String(text||'').replace(/\s+/g,' ').trim();
  // قاعدة (21 ديسمبر): كارت الكبار مايعرضش أي رقم من أقسام الأطفال في ملصق مشترك
  try{
    const KID=/\b(children|infants?|neonates?|pediatric|paediatric)\b[^.]{0,40}?(2\s*to\s*under\s*6|6\s*to\s*under\s*12|under\s*6|under\s*2|2\s*[–-]\s*6\s*years|6\s*[–-]\s*11\s*years)/i;
    const m=t.match(KID);
    if(m && m.index>0){ t=t.slice(0,m.index).trim().replace(/[،,;:]$/,'')+'…'; }
  }catch(e){}
  t=t.replace(/^\d*\.?\s*DOSAGE\s*(AND|&)?\s*ADM[A-Za-z]*\s*/i,'').trim();
  // (v380) لو الملصق فيه قسم ADULT صريح، كارت الكبار يبدأ منه
  try{ const ai=t.search(/\bADULTS?\b/); if(ai>40 && /\d/.test(t.slice(ai))) t=t.slice(ai); }catch(e){}
  if(!t) return '';
  const all=t.split(/(?<=[.;:])\s+/).filter(x=>x.trim());
  // جرعة الكبار: نستبعد جمل الأطفال (mg/kg أو فئات سنية) إلا لو مفيش غيرها
  const adultish=all.filter(x=>!/\bmg\s*\/\s*kg\b/i.test(x) && !/(years? of age|pediatric|paediatric|infants?|children|neonates?|adolescents?)/i.test(x));
  let pool=adultish.length? adultish : all;
  // نفضّل الجمل اللي فيها رقم جرعة فعلي (مجم/ميكروجرام/وحدة) — bullets العناوين من غير أرقام مش جرعة
  const NUMRE=/\d[\d,.]*\s*-?\s*(mg|mcg|g\b|units?|mL|tablet|capsule)/i;
  const FREQRE=/every\s+\d+|once daily|twice daily|\d\s*times?\s*(daily|a day)|daily|at bedtime|q\s*\d+\s*h/i;
  const withBoth=pool.filter(x=>NUMRE.test(x)&&FREQRE.test(x));
  const withNum=pool.filter(x=>NUMRE.test(x));
  if(withBoth.length) pool=withBoth; else if(withNum.length) pool=withNum;
  // (v380) جمل توصية المسار من غير رقم مش جرعة — مانبدأش بيها كارت مفتوح
  const routeOnly=x=>/^\W*(intravenous|intramuscular|subcutaneous)\b/i.test(x) || /recommended for patients who cannot tolerate/i.test(x);
  const noRoute=pool.filter(x=>!routeOnly(x));
  if(noRoute.length) pool=noRoute;
  // لو مفيش جملة فيها رقم بالوحدات، نقبل أي جملة فيها رقم (زي mg/kg للكبار)
  if(!pool.some(x=>NUMRE.test(x))){ const anyNum=pool.filter(x=>/\d/.test(x)); if(anyNum.length) pool=anyNum; }
  const keyIdx=pool.findIndex(x=>/recommended (dose|dosage)|usual (adult )?dose|the dose|starting dose|initial dose/i.test(x));
  let pick=(keyIdx>=0? pool.slice(keyIdx,keyIdx+2) : pool.slice(0,2)).join(' ');
  if(pick.length>260) pick=pick.slice(0,257).replace(/[ ,;:.]+$/,'')+'…';
  else if(pick.length<t.length) pick=pick.replace(/[ ,;:.]+$/,'')+'…';
  return pick;
}
function dsDoseSrcHtml(d){
  const link='https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid='+encodeURIComponent(d.setid||'');
  if(d.src==='openFDA') return `الجرعة منقولة من ملصق الدواء على DailyMed/openFDA (مقتطف من النشرة)${d.brand? ' — '+esc(d.brand):''}${d.effective? ' (تحديث '+esc(d.effective)+')':''} · <a href="${link}" target="_blank" rel="noopener">افتح الملصق</a>`;
  return `الجرعة منقولة من WHO Model Formulary 2008 — ${dsPageTxt(d.page)} · <a href="${(window.WHO_ADULT_SRC||{}).url||''}" target="_blank" rel="noopener">افتح المرجع (PDF)</a>`;
}
function dsBandHtml(row, fdc){
  const w=dsWeight();
  const ageY = DS.ageUnit==='month' ? (parseFloat(DS.age)||0)/12 : (parseFloat(DS.age)||0);
  const head=`<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال حسب الوزن</div>`;
  if(fdc.minAgeYears && !(ageY>0)) return head+`<div class="ds-hint">الملصق بيحدد الجرعة من سن ${fdc.minAgeYears} سنة وفوق — اكتب السن الأول.</div>`;
  if(ageY>0 && ageY<fdc.minAgeYears) return head+`<div class="empty-state">الملصق بيقول إن الجرعة مش معتمدة تحت ${fdc.minAgeYears} سنة للمادة دي.</div>`;
  const src=`<button type="button" class="ds-srcbtn" id="dsSrcBtn">${DS.srcOpen?'▾':'▸'} المرجع والنص الأصلي</button>
    <div class="ds-srcblock" id="dsSrcBlock" style="${DS.srcOpen?'':'display:none'}">
      <div class="ds-src">${dsDoseSrcHtml(fdc)}</div>
      <div class="ds-quote">${esc(fdc.text||'')}</div>
      <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">حساب آلي — راجع النشرة</span></div>
    </div>`;
  if(!w.kg) return head+`<div class="empty-state">اكتب الوزن عشان نختار نطاق الوزن الصح من جدول الملصق.</div>${src}`;
  const kg=w.kg;
  let band=null;
  for(const b of fdc.bands){ if(kg>=b.min && (b.max===null||kg<=b.max)){ band=b; break; } }
  if(!band) return head+`<div class="empty-state">الوزن ${kg} كجم برّه نطاقات جدول الملصق (${fdc.bands[0].min} كجم وأكثر).</div>${src}`;
  const range = band.max===null? `أكثر من ${band.min} كجم` : `${band.min}–${band.max} كجم`;
  return `${head}
    <div class="dg-kv"><span>الوزن المستخدم</span><b>${kg} كجم ${w.est?'<span class="dg-diff">تقديري من السن</span>':''}</b></div>
    <div class="dg-kv"><span>نطاق الوزن في الملصق</span><b dir="ltr" style="unicode-bidi:isolate;">${range}</b></div>
    <div class="ds-dose-big" style="margin-top:6px;">${band.start} <span>جرعة البداية مرة يوميًا</span></div>
    <div class="dg-kv"><span>أقصى جرعة</span><b dir="ltr" style="unicode-bidi:isolate;">${band.maxd}</b></div>
    ${fdc.conc? `<div class="ds-hint">تركيز الشراب ${esc(fdc.conc)} — الجرعة بالمل من جدول الملصق حسب الوزن (مش حساب مجم/كجم).</div>`:''}
    ${src}`;
}
function dsSuppFor(active){
  const D=window.ODS_DOSE||{};
  const bases=dsBaseActives(active);
  if(bases.length!==1) return null;   // المركبات مش مكمل واحد
  for(const b of bases){
    const k=DS_SUPP_ALIAS[b]||DS_SUPP_ALIAS[b.replace(/\s+/g,' ')]||b;
    if(k && D[k]) return D[k];
  }
  return null;
}
function dsSegCap(seg){
  const t=String(seg||'');
  const m1=t.match(/\(\s*(?:usual\s+)?maximum\s+(?:dose\s+)?([\d.]+)\s*(mg|g|microgram|micrograms|mcg)\s*(?:\/\s*day|daily|per day)?\s*\)/i);
  const m2=t.match(/maximum\s+(?:daily\s+)?(?:dose\s+)?([\d.]+)\s*(mg|g)\s*(?:\/\s*day|daily|per day)?/i);
  const mm=m1||m2;
  if(!mm) return null;
  let v=parseFloat(mm[1]); const u=mm[2].toLowerCase();
  if(u==='g') v*=1000;
  if(u==='microgram'||u==='micrograms'||u==='mcg') v/=1000;
  const perDay=/\/\s*day|daily|per day/i.test(mm[0]);
  return {v, perDay};
}
function dsParseDose(text, ageMonths){
  const t = dsSegment(text, ageMonths);
  const m = t.match(/(\d+(?:\.\d+)?)(?:\s*[–\-]\s*(\d+(?:\.\d+)?))?\s*mg\/kg/i);
  if(!m) return null;
  const low = parseFloat(m[1]), high = m[2]? parseFloat(m[2]) : low;
  let times = null;
  const ev = t.match(/every\s+(\d+)(?:\s*[–\-]\s*(\d+))?\s*(hours|h)\b/i);
  let intervalNote='';
  if(ev){ const a=parseInt(ev[1],10); const b=ev[2]?parseInt(ev[2],10):a;
    const lo=Math.min(a,b), hi=Math.max(a,b);
    times = Math.max(1, Math.round(24/lo));
    if(lo!==hi) intervalNote=`المرجع: كل ${lo}–${hi} ساعة — حسبنا على ${lo} ساعة (${times} جرعات).`;
  }
  if(!times){
    const wd = t.match(/\b(once|twice|thrice|three\s+times|four\s+times)\s+(?:a\s+)?daily\b/i);
    if(wd){ const wm={'once':1,'twice':2,'thrice':3,'three times':3,'four times':4}; times=wm[wd[1].toLowerCase().replace(/\s+/g,' ')]||null; }
  }
  if(!times){
    const td = t.match(/(one|two|three|four|five|\d+)\s*(?:or\s*(one|two|three|four|five|\d+))?\s*times\s+daily/i);
    if(td){ const map={one:1,two:2,three:3,four:4,five:5}; const a=map[td[1]]||parseInt(td[1],10); const b=td[2]?(map[td[2]]||parseInt(td[2],10)):a; times=Math.max(a,b); }
  }
  const maxM = t.match(/maximum daily dose is (\d+(?:\.\d+)?)\s*mg\/kg/i);
  const tail = t.slice(m.index, m.index+80);
  const perDay = /mg\/kg\s*\/\s*(?:day|24\s*hours)/i.test(tail) || /mg\/kg\/day/i.test(tail) || /mg\/kg\s+per day/i.test(tail) || /mg\/kg\s+daily\b/i.test(tail) || /mg\/kg\s+once\s+(?:a\s+)?day\b/i.test(tail);
  return {low, high, times, perDay, intervalNote, maxPerKgDay: maxM? parseFloat(maxM[1]) : null, seg:t};
}
let DS = {q:'', row:null, mode:'child', weight:'', age:'', ageUnit:'year', prod:null, srcOpen:false};
function dsNorm(t){ return String(t||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\w\u0600-\u06ff]+/g,' ').trim(); }
function dsApls(ageYears){ return Math.round(2*(ageYears+4)*10)/10; }
function dsAgeMonths(){
  const a=parseFloat(DS.age);
  if(!(a>0)) return null;
  return DS.ageUnit==='month'? a : a*12;
}
function dsWeight(){
  const w=parseFloat(DS.weight);
  if(w>0) return {kg:w, est:false};
  const a=parseFloat(DS.age);
  if(a>0){
    const years = DS.ageUnit==='month'? a/12 : a;
    if(years>=1 && years<=10) return {kg:dsApls(years), est:true};
    return {kg:null, est:true, outOfRange:true};
  }
  return {kg:null};
}
function dsSearch(q){
  if(typeof DG_ROWS==='undefined' || !DG_ROWS.length) return [];
  const n=dsNorm(q); if(!n) return [];
  const qw=n.split(' ').filter(Boolean);
  const out=[];
  for(let i=0;i<DG_ROWS.length;i++){
    const r=DG_ROWS[i];
    const en=dsNorm(r[0]), ar=dsNorm(r[1]), ac=dsNorm(r[3]);
    const nameAll=(en+' '+ar).trim();
    const nameWords=nameAll.split(' ').filter(Boolean);
    const actWords=ac.split(' ').filter(Boolean);
    let score=-1;
    if(nameAll.startsWith(n)) score=0;
    else if(nameWords.includes(n) || (' '+nameAll+' ').includes(' '+n+' ')) score=1;
    else if(qw.every(w=>nameWords.some(x=>x.startsWith(w)))) score=2;
    else if(qw.every(w=>actWords.some(x=>x.startsWith(w)))) score=4;
    if(score<0) continue;
    let prim=0;
    const ing=String(r[3]||'').toLowerCase().split('+').map(x=>x.trim()).filter(Boolean);
    if(score>=4 && ing.length){
      const first=dsNorm(ing[0]);
      const anyIn=ing.some(x=>qw.every(w=>dsNorm(x).split(' ').some(y=>y.startsWith(w))));
      if(qw.every(w=>first.split(' ').some(y=>y.startsWith(w)))) prim=0;
      else if(anyIn) prim=1; else prim=2;
    }
    out.push({i, en:r[0], ar:r[1], active:r[3], form:r[4], st:r[5], score, prim});
  }
  out.sort((a,b)=> a.score-b.score || a.prim-b.prim || String(a.en).length-String(b.en).length || String(a.en).localeCompare(String(b.en)));
  // لو فيه نتايج بالاسم، منخلطش نتايج المادة الفعالة
  const byName = out.filter(x=>x.score<=2);
  const list = byName.length ? byName : out;
  const seen=new Set(); const final=[];
  for(const x of list){
    const k=dsNorm(x.en)+'|'+dsNorm(x.active);
    if(seen.has(k)) continue;
    seen.add(k); final.push(x);
    if(final.length>=40) break;
  }
  return final;
}
function dsLoadData(){
  if(typeof DG_ROWS!=='undefined' && DG_ROWS.length) return;
  if(window.__dsLoading) return;
  window.__dsLoading=true;
  const files=['drugs-data.js','drugs-extra.js'];
  const next=(k)=>{
    if(k>=files.length){ window.__dsLoading=false;
      DG_ROWS=(window.DRUGS_DATA&&window.DRUGS_DATA.rows)?window.DRUGS_DATA.rows.concat(window.DRUGS_EXTRA||[]):DG_ROWS;
      DG_IDX=null;
      if(window.DG_DOSE_VIEW||window.DS_PREVIEW){ dsRender(); return; }
      try{ const f=document.querySelector('.dg-foot'); if(f&&typeof dgFoot==='function') f.outerHTML=dgFoot(); }catch(e){}
      try{ if(typeof dgState!=='undefined'&&dgState.q&&typeof dgRenderResults==='function') dgRenderResults(document); }catch(e){}
      return; }
    const sc=document.createElement('script'); sc.src=files[k]; sc.onload=()=>next(k+1); sc.onerror=()=>{window.__dsLoading=false;};
    document.body.appendChild(sc);
  };
  next(0);
}
function dsVolume(mg, strength){
  const m=String(strength||'').match(/(\d+(?:\.\d+)?)\s*mg\s*(?:\/\s*(\d+(?:\.\d+)?)\s*ml|\/\s*ml)/i);
  if(!m) return null;
  const mgAmt=parseFloat(m[1]), mlAmt=m[2]?parseFloat(m[2]):1;
  if(!(mgAmt>0)||!(mlAmt>0)) return null;
  return Math.round((mg/(mgAmt/mlAmt))*10)/10;
}
function dsLiquids(active){
  if(typeof DG_ROWS==='undefined' || !DG_ROWS.length) return [];
  const bases=dsBaseActives(active); if(!bases.length) return [];
  const out=[];
  for(let i=0;i<DG_ROWS.length && out.length<30;i++){
    const r=DG_ROWS[i];
    const rb=dsBaseActives(r[3]);
    if(!rb.length || !bases.some(b=>rb.includes(b))) continue;
    const _form=String(r[4]||'');
    if(!/شراب|معلق|نقط|قطرة|محلول/.test(_form)) continue;
    if(/قطرة|نقط/.test(_form) && /(عين|أذن|اذن|أنف|انف|ocular|otic|nasal)/i.test(_form)) continue;
    if(/قطرة|نقط/.test(_form) && /(عين|أذن|اذن|أنف|انف|ophthal|otic|nasal|eye|ear)/i.test(String(r[0]||'')+' '+String(r[1]||''))) continue;
    if(/(عين|أذن|اذن|أنف|انف|ophthalmic|otic|nasal|eye drop|ear drop)/i.test(String(r[0]||'')+' '+String(r[1]||''))) continue;
    if(/كريم|مرهم|جل|لوشن|شامبو|غسول|صابون|مرطب|لبوس|تحاميل|بخاخ|سبراي/.test(_form)) continue;
    if(/قطرة|نقط/.test(_form) && !/فموي|عن طريق الفم|oral/i.test(_form)) continue;
    let st=String(r[5]||'');
    if(!/mg/i.test(st)||!/ml/i.test(st)){
      const m2=String(r[0]||'').match(/(\d+(?:\.\d+)?)\s*mg\s*(?:\/\s*\d+(?:\.\d+)?\s*ml|\/\s*ml)/i);
      if(m2) st=m2[0];
    }
    if(!/mg/i.test(st)||!/ml/i.test(st)) continue;
    if(dsVolume(1,st)===null) continue;
    out.push({i, en:r[0], ar:r[1], st});
  }
  return out;
}
// ===== بعد رسم الكارت: نزّل الصفحة ليه (قرار سعيد 06:33 — الموبايل الكارت تحت النتائج) =====
function dsScrollToCard(){
  try{
    setTimeout(function(){
      try{
        const el=document.getElementById('dsResult');
        if(!el) return;
        let off=10;
        document.querySelectorAll('header.top, header, .dg-seg').forEach(function(e){
          try{ const cs=getComputedStyle(e); if(cs.position==='sticky'||cs.position==='fixed') off+=e.offsetHeight; }catch(x){}
        });
        const top=el.getBoundingClientRect().top+(window.pageYOffset||document.documentElement.scrollTop||0)-off;
        window.scrollTo({top:(top>0?top:0), behavior:'smooth'});
      }catch(e){}
    }, 80);
  }catch(e){}
}
function dsRender(){
  const root=document.getElementById('tabContent'); if(!root) return;
  const row=DS.row;
  const who=row? dsWhoFor(row.active) : null;
  const list=DS.q? dsSearch(DS.q) : [];
  root.innerHTML = `
    ${window.DS_PREVIEW? '<div style="position:sticky;top:0;z-index:40;background:#FBEAE8;color:#B8443A;font-size:12px;font-weight:800;text-align:center;padding:8px 10px;border-bottom:1px solid #f0cfcb;margin:-2px 0 8px;">نسخة معاينة للتجربة فقط — مش للاستخدام في شغل الصيدلية لحد ما المراجعة تخلص</div>' : (window.DG_DOSE_VIEW? ((typeof dgSegHtml==='function')? dgSegHtml() : '<div class="dg-screen-title" style="margin:0 0 8px;">حاسبة الجرعات</div>') : '')}
    ${window.DG_DOSE_VIEW? '':'<div class="dg-screen-title">حاسبة الجرعات</div>'}
    <div class="card" style="margin-bottom:12px;">
      <input id="dsSearch" type="search" placeholder="اكتب اسم الدواء أو المادة الفعالة..." value="${esc(DS.q)}" autocomplete="off">
      <div class="ds-list" id="dsList">
        ${list.slice(0,10).map(x=>`<button type="button" class="ds-chip${row&&row.i===x.i?' on':''}" data-i="${x.i}">${esc(x.en)}<span>${esc(x.active||'')}</span></button>`).join('') || (DS.q? '<div class="empty-state">مفيش نتيجة</div>':'')}
      </div>
      ${(typeof DG_ROWS==='undefined'||!DG_ROWS.length)? '<div class="ds-hint">بيتحمل كتالوج الأصناف…</div>':''}
    </div>
    ${row? `
    <div class="card" style="margin-bottom:12px;">
      <p class="section-title" style="margin-bottom:6px;">${esc(row.en)} <span class="dg-sub">${esc(dsActiveDisplay(row)||'المادة الفعالة غير محددة')}</span></p>
      <div class="ds-seg">
        <button type="button" data-mode="child" class="${DS.mode==='child'?'on':''}">طفل</button>
        <button type="button" data-mode="adult" class="${DS.mode==='adult'?'on':''}">كبير</button>
      </div>
      ${(DS.mode==='child' && dsChildInputs(row)!=='none')? `
      <div class="ds-inputs">
        ${dsChildInputs(row)==='both'?`<label>الوزن (كجم)<input id="dsWeight" type="number" inputmode="decimal" min="0" step="0.1" value="${esc(DS.weight)}" placeholder="مثال 14"></label>`:''}
        <label>${dsChildInputs(row)==='age'?'السن (لاختيار الفئة من الجدول)':'أو السن'}<input id="dsAge" type="number" inputmode="decimal" min="0" step="0.1" value="${esc(DS.age)}" placeholder="مثال 4"></label>
        <label>وحدة السن<select id="dsAgeUnit"><option value="year"${DS.ageUnit==='year'?' selected':''}>سنة</option><option value="month"${DS.ageUnit==='month'?' selected':''}>شهر</option></select></label>
      </div>
      <div class="ds-hint">${dsChildInputs(row)==='age'?'الفئة العمرية بتتحدد بالسن بس — الوزن مش مستخدم في الكارت ده.':'الوزن المكتوب يدويًا هو الأساس. لو كتبت السن بس: الوزن = 2 × (السن + 4) — تقديري (APLS) للأعمار 1–10 سنة.'}</div>`:''}
      ${(DS.mode!=='child' && dsAgeNeeded(row))? `
      <div class="ds-inputs">
        <label>السن (لتحديد الاحتياج اليومي)<input id="dsAge" type="number" inputmode="decimal" min="0" step="1" value="${esc(DS.age)}" placeholder="مثال 30"></label>
        <label>وحدة السن<select id="dsAgeUnit"><option value="year"${DS.ageUnit==='year'?' selected':''}>سنة</option><option value="month"${DS.ageUnit==='month'?' selected':''}>شهر</option></select></label>
      </div>`:''}
    </div>
    <div class="card" id="dsResult">${dsResultHtml(row, who)}</div>`:''}
    ${dgFoot()}
  `;
  const inp=root.querySelector('#dsSearch');
  if(inp){
    inp.addEventListener('input', ()=>{ DS.q=inp.value; clearTimeout(window.__dsT); window.__dsT=setTimeout(dsRenderList,120); });
    inp.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ e.preventDefault(); } });
  }
  root.querySelectorAll('.ds-chip').forEach(b=> b.onclick=async ()=>{ const i=Number(b.dataset.i); const r=DG_ROWS[i]; DS.row={i, en:r[0], ar:r[1], active:r[3], form:r[4], st:r[5]}; DS.prod=null; dsRender(); try{ await dsAmtSyncDown(DS.row); }catch(e){} dsUpdate(); });
  root.querySelectorAll('.ds-seg button').forEach(b=> b.onclick=()=>{ DS.mode=b.dataset.mode; dsRender(); });
  const w=root.querySelector('#dsWeight'); if(w) w.oninput=()=>{ DS.weight=w.value; dsUpdate(); };
  const a=root.querySelector('#dsAge'); if(a) a.oninput=()=>{ DS.age=a.value; dsUpdate(); };
  const au=root.querySelector('#dsAgeUnit'); if(au) au.onchange=()=>{ DS.ageUnit=au.value; dsUpdate(); };
  dsWireProd();
  if(DS.row) dsScrollToCard();
}
function dsRenderList(){
  const box=document.getElementById('dsList'); if(!box) return;
  const list=DS.q? dsSearch(DS.q):[];
  box.innerHTML = list.slice(0,10).map(x=>`<button type="button" class="ds-chip${DS.row&&DS.row.i===x.i?' on':''}" data-i="${x.i}">${esc(x.en)}<span>${esc(x.active||'')}</span></button>`).join('')
    || (DS.q? '<div class="empty-state">مفيش نتيجة</div>':'');
  box.querySelectorAll('.ds-chip').forEach(b=> b.onclick=async ()=>{
    const i=Number(b.dataset.i); const r=DG_ROWS[i];
    DS.row={i, en:r[0], ar:r[1], active:r[3], form:r[4], st:r[5]}; DS.prod=null; dsRender();
    try{ await dsAmtSyncDown(DS.row); }catch(e){}
    dsUpdate();
  });
}
function dsUpdate(){
  const box=document.getElementById('dsResult'); if(!box||!DS.row) return;
  box.innerHTML=dsResultHtml(DS.row, dsWhoFor(DS.row.active));
  dsWireProd(); dsWireSrc(); dsWireAmt();
}
function dsAgePick(rows){
  if(!rows||!rows.length) return null;
  const ageM=dsAgeMonths(); if(ageM===null) return null;
  const y=ageM/12;
  let idx=0;
  if(y<0.5) idx=0; else if(y<1) idx=1; else if(y<4) idx=2; else if(y<9) idx=3; else if(y<14) idx=4; else if(y<19) idx=5; else idx=6;
  return rows[Math.min(idx, rows.length-1)];
}
const DS_AMT_KEY='ds_comp_amounts_v1';
const DS_AMT_URL='https://bgcttovuwvmrjfufqinv.supabase.co/rest/v1/';
const DS_AMT_PK='sb_publishable_yy0_ZA7bnwENS6BHO6oaIQ_CMVriKnb';
function dsAmtHeaders(prefer){ return {'apikey':DS_AMT_PK,'Authorization':'Bearer '+DS_AMT_PK,'Content-Type':'application/json','Prefer':prefer||'return=representation'}; }
const DS_AMT_MEM={};
function dsAmtAll(){ try{ return JSON.parse(localStorage.getItem(DS_AMT_KEY)||'{}')||{}; }catch(e){ return {}; } }
function dsAmtKeyOf(row){ return String(row.en||'').trim().toLowerCase()+'#'+String(row.st||'').trim().toLowerCase(); }
function dsAmtGet(row){ const k=dsAmtKeyOf(row); if(DS_AMT_MEM[k]) return DS_AMT_MEM[k]; const a=dsAmtAll(); return a[k]||null; }
function dsAmtSet(row,obj){ const k=dsAmtKeyOf(row); DS_AMT_MEM[k]=obj; const a=dsAmtAll(); a[k]=obj; try{ localStorage.setItem(DS_AMT_KEY,JSON.stringify(a)); }catch(e){} }
function dsAmtConfirmed(row){ try{ return sessionStorage.getItem('ds_conf_'+dsAmtKeyOf(row))==='1'; }catch(e){ return false; } }
function dsAmtConfirm(row){ try{ sessionStorage.setItem('ds_conf_'+dsAmtKeyOf(row),'1'); }catch(e){} }
function dsUnitOf(v){ const m=String(v||'').match(/(mcg|µg|mg|g|iu)\b/i); return m? m[1].toLowerCase().replace('µg','mcg') : ''; }
function dsNumOf(v){ const m=String(v||'').replace(/,/g,'').match(/([\d.]+)/); return m? parseFloat(m[1]) : null; }
function dsMass(v,u){ if(u==='g') return v*1000; if(u==='mg') return v; if(u==='mcg') return v/1000; return null; }
function dsCompAmountsHtml(row, items){
  const saved=dsAmtGet(row)||{};
  const editing=DS.amtEdit===true;
  const confirmed=dsAmtConfirmed(row);
  const has=Object.keys(saved).length>0;
  if(!has || editing){
    const fields=items.map(x=>{
      const cur=saved[x.b]||{};
      return `<div class="ds-amt-row" style="display:flex;gap:6px;align-items:center;margin:6px 0;">
        <span dir="ltr" style="flex:1;font-size:12.5px;">${esc(x.b)}</span>
        <input class="ds-amt-in" data-b="${esc(x.b)}" type="number" inputmode="decimal" min="0" step="0.01" value="${cur.v!==undefined?esc(String(cur.v)):''}" placeholder="0" style="width:80px;">
        <select class="ds-amt-un" data-b="${esc(x.b)}" style="width:70px;">
          ${['mg','mcg','IU','g'].map(u=>`<option value="${u}"${((cur.u||'mg')===u)?' selected':''}>${u}</option>`).join('')}
        </select>
      </div>`;
    }).join('');
    return `<div class="ds-dose-big" style="font-size:15px;">تركيزات المواد الفعالة</div>
      <div class="ds-hint">اكتب كمية كل مادة في الصنف (من النشرة أو العلبة). بتتحفظ على السيرفر وتظهر على كل الأجهزة.</div>
      <div style="margin-top:6px;">${fields}</div>
      <button type="button" class="btn small" id="dsAmtSave" style="margin-top:6px;">حفظ التركيزات</button>
      <div class="ds-hint" style="margin-top:6px;">مفيش حساب جرعة قبل ما التركيزات تتحفظ وتتراجع.</div>`;
  }
  if(!confirmed){
    return `<div class="ds-dose-big" style="font-size:15px;">راجع تركيزات المواد الفعالة قبل حساب الجرعة</div>
      <div class="ds-hint">التركيزات دي محفوظة على السيرفر، ومتاحة على كل الأجهزة.</div>
      <div style="margin-top:6px;">${items.map(x=>{const c=saved[x.b]; return c? `<div class="dg-kv"><span dir="ltr">${esc(x.b)}</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(String(c.v))} ${esc(c.u||'mg')}</b></div>`:'';}).join('')}</div>
      <div style="display:flex;gap:8px;margin-top:8px;">
        <button type="button" class="btn small" id="dsAmtOk">تمام</button>
        <button type="button" class="btn secondary small" id="dsAmtEdit">تعديل التركيزات</button>
      </div>`;
  }
  // الأرقام المعروضة: الكميات كما هي — مفيش نسب مئوية
  const lines=[];
  for(const x of items){
    const c=saved[x.b]; if(!c) continue;
    const uRaw=c.u||'mg';
    const nm=x.el||x.b;
    const nmAr=({calcium:'كالسيوم',magnesium:'ماغنيسيوم',zinc:'زنك',iron:'حديد',potassium:'بوتاسيوم',sodium:'صوديوم','vitamin d':'فيتامين د','vitamin c':'فيتامين ج','vitamin b12':'فيتامين ب12','folic acid':'فوليك أسيد'})[nm]||nm;
    lines.push(`<div class="dg-kv"><span dir="ltr">${esc(nmAr)}</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(String(c.v))} ${esc(uRaw)}${x.f? ` <span style="font-size:11px;color:#888;">(${esc(x.b)})</span>`:''}</b></div>`);
  }
  return `<div class="ds-dose-big" style="font-size:15px;">تركيزات المواد الفعالة</div>
    <div style="margin-top:6px;">${lines.join('')}</div>
    <div class="ds-hint">الكميات دي تركيب الصنف من النشرة — مش جرعة.</div>
    <button type="button" class="btn secondary small" id="dsAmtEdit" style="margin-top:6px;">تعديل التركيزات</button>`;
}
function dsComboKeyOf(active){
  const list=dsIngredientList(active).slice().sort();
  return list.join('|');
}
function dsComboFor(active){
  const C=window.COMBO_DOSE||{}; const k=dsComboKeyOf(active);
  if(C[k]) return dsComboGate(k, C[k]);
  // tolerant: try matching on the two main ingredients in any order
  const list=dsIngredientList(active);
  for(const key in C){
    const parts=key.split('|');
    if(parts.length===list.length && parts.every(x=>list.indexOf(x)>=0)) return dsComboGate(key, C[key]);
  }
  return null;
}
function dsComboStrengthBase(combo, row){
  const st=(String(row.st||'')+' '+String(row.en||'')).toLowerCase().replace(/\s+/g,'');
  const isLiq=/شراب|معلق|نقط|قطرة|محلول|سائل/.test(String(row.form||''));
  const table=isLiq? (combo.liquid||[]) : (combo.solid||[]);
  for(const pair of table){
    const total=pair[0], base=pair[1];
    if(st.indexOf(String(total))>=0) return {total:total, base:base, liquid:isLiq};
  }
  // fallback: زوج «a/b» زي 1gm/125mg أو 400/80mg — الأساسي حسب ترتيبه
  const pm=st.match(/(\d+(?:\.\d+)?)\s*(gm|g|mg)?\s*\/\s*(\d+(?:\.\d+)?)\s*(mg|g|gm)?/);
  if(pm){
    const conv=(v,u)=>{ const n=parseFloat(v); return (u==='g'||u==='gm')? n*1000 : n; };
    const a=conv(pm[1], pm[2]), b=conv(pm[3], pm[4]);
    const base = combo.basePos==='second'? b : a;
    if(base>0) return {total:a+b, base:base, liquid:isLiq};
  }
  return null;
}
window.COMBO_CONC={"glucose|sodium chloride|0.18%+4.3%": {"label": "Glucose 4.3% w/v and Sodium Chloride 0.18% w/v Solution for Intravenous Infusion", "comp": "كلوريد صوديوم 0.18% + جلوكوز 4.3%", "src": "SmPC 4.2 (HPRA, IE)", "url": "https://assets.hpra.ie/products/Human/21312/LicenseSPC_PA0751-002-002_21102005121818.pdf", "forms": ["محلول"], "concOk": ["0.18%", "4.3%"], "adult": {"quote": "Intravenous infusion according to the clinical situation and the intake output balance. 500 ml to 3000 ml per 24 hours.", "lines": ["الحجم بيتحدد حسب الحالة السريرية وميزان الداخل والخارج — من 500 مل لـ3000 مل في 24 ساعة.", "محسوب: الجلوكوز 4.3% = 43 مجم/مل · كلوريد الصوديوم 0.18% = 1.8 مجم/مل.", "راجع الصوديوم والسكر وأملاح الدم قبل وأثناء الإعطاء.", "ممنوع في هبوط الحجم أو ارتفاع الصوديوم أو ارتفاع السكر غير المتحكم فيه.", "قصور القلب وفرط البوتاسيوم والتليف الكبدي المصحوب باستسقاء: ممنوع."]}, "child": {"quote": "", "lines": ["النشرة مافيهاش جرعة أطفال محددة — الحجم بيتحدد حسب الحالة وميزان السوائل، وقرار الطبيب."]}, "replace": true}, "glucose|sodium chloride|0.3%+3.3%": {"label": "Sodium Chloride 0.3% w/v and Glucose 3.3% w/v Solution for Infusion BP", "comp": "كلوريد صوديوم 0.3% + جلوكوز 3.3%", "src": "SmPC 4.2 (HPRA, IE)", "url": "https://assets.hpra.ie/products/Human/30687/Licence_PA2299-008-004_17062024131522.pdf", "forms": ["محلول"], "concOk": ["0.3%", "3.3%"], "adult": {"quote": "The recommended dosage is 500 ml to 3 L/24h. The infusion rate is usually 40 ml/kg/24h and should not exceed the patient's glucose oxidation capacities in order to avoid hyperglycaemia. Therefore the maximum acute administration rate is 5 mg/kg/min.", "lines": ["الكبار وأكبر من 12 سنة: من 500 مل لـ3 لتر في 24 ساعة.", "معدل التنقيط عادةً 40 مل/كجم/24 ساعة.", "أقصى معدل إعطاء حاد 5 مجم/كجم/دقيقة — عشان مايحصلش ارتفاع في السكر.", "محسوب: الجلوكوز 3.3% = 33 مجم/مل · كلوريد الصوديوم 0.3% = 3 مجم/مل.", "التركيز والكمية والسرعة بيتحددوا حسب السن والوزن والحالة — قرار الطبيب.", "راجع الصوديوم والسكر وأملاح الدم قبل وأثناء الإعطاء."]}, "child": {"quote": "The dosage varies with weight. The infusion rate should not exceed the patient's glucose oxidation capacities in order to avoid hyperglycaemia. Therefore the maximum acute administration rate is 10-18 mg/kg/min depending on the total body mass.", "lines": ["0–10 كجم: 100 مل/كجم/24 ساعة · بمعدل 6–8 مل/كجم/ساعة.", "10–20 كجم: 1000 مل + (50 مل/كجم لكل كجم فوق 10)/24 ساعة · بمعدل 4–6 مل/كجم/ساعة.", "أكبر من 20 كجم: 1500 مل + (20 مل/كجم لكل كجم فوق 20)/24 ساعة · بمعدل 2–4 مل/كجم/ساعة.", "أقصى معدل إعطاء حاد 10–18 مجم/كجم/دقيقة حسب وزن الجسم."]}, "replace": true}, "glucose|sodium chloride|0.45%+5%": {"label": "Sodium Chloride 0.45% w/v and Glucose 5.0% w/v Solution for Infusion BP", "comp": "كلوريد صوديوم 0.45% + جلوكوز 5%", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/1794/smpc", "forms": ["محلول"], "concOk": ["0.45%", "5%"], "adult": {"quote": "The recommended dosage is 500 ml to 3 L/24h. The infusion rate is usually 40 ml/kg/24h and should not exceed the patient's glucose oxidation capacities in order to avoid hyperglycaemia. Therefore the maximum acute administration rate is 5 mg/kg/min.", "lines": ["الكبار وأكبر من 12 سنة: من 500 مل لـ3 لتر في 24 ساعة.", "معدل التنقيط عادةً 40 مل/كجم/24 ساعة.", "أقصى معدل إعطاء حاد 5 مجم/كجم/دقيقة — عشان مايحصلش ارتفاع في السكر.", "محسوب: الجلوكوز 5% = 50 مجم/مل · كلوريد الصوديوم 0.45% = 4.5 مجم/مل.", "التركيز والكمية والسرعة بيتحددوا حسب السن والوزن والحالة والإعطاء المصاحب — قرار الطبيب.", "المحلول ده شبه منخفض الأسمولية بعد ما الجلوكوز يت metabolize — راجع الصوديوم قبل وأثناء الإعطاء."]}, "child": {"quote": "The dosage varies with weight. The infusion rate should not exceed the patient's glucose oxidation capacities in order to avoid hyperglycaemia. Therefore the maximum acute administration rate is 10-18 mg/kg/min depending on the total body mass.", "lines": ["0–10 كجم: 100 مل/كجم/24 ساعة · بمعدل 6–8 مل/كجم/ساعة.", "10–20 كجم: 1000 مل + (50 مل/كجم لكل كجم فوق 10)/24 ساعة · بمعدل 4–6 مل/كجم/ساعة.", "أكبر من 20 كجم: 1500 مل + (20 مل/كجم لكل كجم فوق 20)/24 ساعة · بمعدل 2–4 مل/كجم/ساعة.", "أقصى معدل إعطاء حاد 10–18 مجم/كجم/دقيقة حسب وزن الجسم.", "ابدأ بمعدل بطيء وزوّده بالتدريج."]}, "replace": true}, "glucose|sodium chloride|0.9%+5%": {"label": "Sodium Chloride 0.9% w/v and Glucose 5% w/v Solution for Infusion BP", "comp": "كلوريد صوديوم 0.9% + جلوكوز 5%", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/1870/smpc", "forms": ["محلول"], "concOk": ["0.9%", "5%"], "adult": {"quote": "The recommended dosage is: 500 ml to 3 L/24h. The infusion rate is usually 40 ml/kg/24h and should not exceed the patient's glucose oxidation capacities in order to avoid hyperglycaemia. Therefore the maximum acute administration rate is 5 mg/kg/min.", "lines": ["الكبار وأكبر من 12 سنة: من 500 مل لـ3 لتر في 24 ساعة.", "معدل التنقيط عادةً 40 مل/كجم/24 ساعة.", "أقصى معدل إعطاء حاد 5 مجم/كجم/دقيقة — عشان مايحصلش ارتفاع في السكر.", "محسوب: الجلوكوز 5% = 50 مجم/مل · كلوريد الصوديوم 0.9% = 9 مجم/مل.", "التركيز والكمية والسرعة بيتحددوا حسب السن والوزن والحالة والإعطاء المصاحب — قرار الطبيب.", "راجع الصوديوم والسكر وأملاح الدم قبل وأثناء الإعطاء."]}, "child": {"quote": "The dosage varies with weight. The infusion rate should not exceed the patient's glucose oxidation capacities in order to avoid hyperglycaemia. Therefore the maximum acute administration rate is 10-18 mg/kg/min depending on the total body mass.", "lines": ["0–10 كجم: 100 مل/كجم/24 ساعة · بمعدل 6–8 مل/كجم/ساعة.", "10–20 كجم: 1000 مل + (50 مل/كجم لكل كجم فوق 10)/24 ساعة · بمعدل 4–6 مل/كجم/ساعة.", "أكبر من 20 كجم: 1500 مل + (20 مل/كجم لكل كجم فوق 20)/24 ساعة · بمعدل 2–4 مل/كجم/ساعة.", "أقصى معدل إعطاء حاد 10–18 مجم/كجم/دقيقة حسب وزن الجسم.", "ابدأ بمعدل بطيء وزوّده بالتدريج."]}, "replace": true}, "betamethasone|calcipotriol|*": {"byForm": {"جل": {"label": "Dovobet gel", "comp": "كالسيبوتريول + بيتاميثازون", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/5690/smpc", "forms": ["جل"], "concOk": ["50mcg/g", "0.5mg/g", "0.005%", "0.05%"], "adult": {"quote": "Dovobet gel should be applied to affected areas once daily. The recommended treatment period is 4 weeks for scalp areas and 8 weeks for “non-scalp” areas. If it is necessary to continue or restart treatment after this period, treatment should be continued after medical review and under regular medical supervision.", "lines": ["مرة واحدة يوميًا على المناطق المصابة.", "فروة الرأس: 4 أسابيع · باقي الجسم: 8 أسابيع — وبعد كده لازم مراجعة طبية.", "أقصى كمية يومية 15 جم، والمساحة المعالجة ماتزيدش عن 30% من مساحة الجسم.", "لفروة الرأس عادةً 1–4 جم في اليوم (4 جم = ملعقة صغيرة).", "الجل للجلد بس — مش للعين ولا للأغشية المخاطية.", "كلى أو كبد شديد التأثر: مفيش بيانات — راجع الطبيب."]}, "child": {"quote": "The safety and efficacy of Dovobet gel in children below 18 years have not been established. Currently available data in children aged 12 to 17 years are described in section 4.8 and 5.1, but no recommendation on a posology can be made.", "lines": ["أقل من 18 سنة: مفيش توصية بجرعة — السلامة والفاعلية لسه مش متأسسة."]}, "replace": true}, "مرهم": {"label": "Dovobet ointment", "comp": "كالسيبوتريول + بيتاميثازون", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/1609/smpc", "forms": ["مرهم"], "concOk": ["50mcg/g", "0.5mg/g", "0.005%", "0.05%"], "adult": {"quote": "Dovobet ointment should be applied to the affected area once daily. The recommended treatment period is 4 weeks. There is experience with repeated courses of Dovobet up to 52 weeks. If it is necessary to continue or restart treatment after 4 weeks, treatment should be continued after medical review and under regular medical supervision.", "lines": ["مرة واحدة يوميًا على المنطقة المصابة.", "مدة العلاج 4 أسابيع — وفيه خبرة بجلسات متكررة لحد 52 أسبوع، وبعد 4 أسابيع لازم مراجعة طبية.", "أقصى كمية يومية 15 جم، والمساحة المعالجة ماتزيدش عن 30% من مساحة الجسم.", "ما تستحماش ولا تغسل المكان فورًا بعد الدهان.", "المرهم للجلد بس — مش للعين ولا للأغشية المخاطية.", "كلى أو كبد شديد التأثر: مفيش بيانات — راجع الطبيب."]}, "child": {"quote": "The safety and efficacy of Dovobet ointment in children below 18 years have not been established. Currently available data in children aged 12 to 17 years are described in section 4.8 and 5.1 but no recommendation on a posology can be made.", "lines": ["أقل من 18 سنة: مفيش توصية بجرعة — السلامة والفاعلية لسه مش متأسسة."]}, "replace": true}}}, "brimonidine|timolol|5": {"label": "Combigan 2 mg/ml + 5 mg/ml eye drops, solution", "comp": "2 مجم/مل بريمونيدين + 5 مجم/مل تيمولول", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/3909/smpc", "adult": {"quote": "The recommended dose is one drop of Combigan in the affected eye(s) twice daily, approximately 12 hours apart.", "lines": ["نقطة واحدة في العين المصابة مرتين يوميًا، بينهم حوالي 12 ساعة.", "لو فيه قطرة عين تانية: بينهم 5 دقايق على الأقل.", "ممنوع في الأطفال حديثي الولادة وأقل من سنتين.", "ممنوع في المرضى اللي بيتاخدوا مثبطات MAO.", "القطرة للعين بس — ما تتلمسش فتحة القارورة ولا العين."]}, "child": {"quote": "Combigan is contraindicated in neonates and infants aged less than 2 years.", "lines": ["ممنوع في حديثي الولادة وأقل من سنتين.", "من سنتين وأكبر: البيانات محدودة — راجع طبيب العيون."]}, "replace": true}, "brimonidine|timolol|2+5": {"label": "Combigan 2 mg/ml + 5 mg/ml eye drops, solution", "comp": "2 مجم/مل بريمونيدين + 5 مجم/مل تيمولول", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/3909/smpc", "adult": {"quote": "The recommended dose is one drop of Combigan in the affected eye(s) twice daily, approximately 12 hours apart.", "lines": ["نقطة واحدة في العين المصابة مرتين يوميًا، بينهم حوالي 12 ساعة.", "لو فيه قطرة عين تانية: بينهم 5 دقايق على الأقل.", "ممنوع في الأطفال حديثي الولادة وأقل من سنتين.", "ممنوع في المرضى اللي بيتاخدوا مثبطات MAO.", "القطرة للعين بس — ما تتلمسش فتحة القارورة ولا العين."]}, "child": {"quote": "Combigan is contraindicated in neonates and infants aged less than 2 years.", "lines": ["ممنوع في حديثي الولادة وأقل من سنتين.", "من سنتين وأكبر: البيانات محدودة — راجع طبيب العيون."]}, "replace": true}, "brimonidine|timolol|0.2%/0.5%": {"label": "Combigan 2 mg/ml + 5 mg/ml eye drops, solution", "comp": "2 مجم/مل بريمونيدين + 5 مجم/مل تيمولول", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/3909/smpc", "adult": {"quote": "The recommended dose is one drop of Combigan in the affected eye(s) twice daily, approximately 12 hours apart.", "lines": ["نقطة واحدة في العين المصابة مرتين يوميًا، بينهم حوالي 12 ساعة.", "لو فيه قطرة عين تانية: بينهم 5 دقايق على الأقل.", "ممنوع في الأطفال حديثي الولادة وأقل من سنتين.", "ممنوع في المرضى اللي بيتاخدوا مثبطات MAO.", "القطرة للعين بس — ما تتلمسش فتحة القارورة ولا العين."]}, "child": {"quote": "Combigan is contraindicated in neonates and infants aged less than 2 years.", "lines": ["ممنوع في حديثي الولادة وأقل من سنتين.", "من سنتين وأكبر: البيانات محدودة — راجع طبيب العيون."]}, "replace": true}, "dexamethasone|tobramycin|5": {"label": "Tobrasone/Tobradex 3 mg/ml + 1 mg/ml eye drops, suspension", "comp": "3 مجم/مل توبراميسين + 1 مجم/مل ديكساميثازون", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/1324/smpc", "adult": {"quote": "One drop instilled into the conjunctival sac(s) every 4 to 6 hours while the patient is awake. During the initial 24 to 48 hours, the dosage may be increased to one drop every two hours while the patient is awake.", "lines": ["نقطة في العين كل 4–6 ساعات وقت ما المريض صاحي.", "أول 24–48 ساعة ممكن نقطة كل ساعتين.", "مدة العلاج 14 يوم، وبحد أقصى 24 يوم — والتقليل بالتدريج مع التحسن.", "كبار السن: مفيش تعديل في الجرعة.", "ممنوع في العدوى الفيروسية أو الفطرية أو البكتيرية غير المعالجة بالعين."]}, "child": {"quote": "Tobrasone/Tobradex may be used in children 2 years of age and older at the same dose as in adults.", "lines": ["من عمر سنتين وأكبر: نفس جرعة الكبار.", "أقل من سنتين: مش متأسسة — مفيش بيانات."]}, "replace": true}, "dexamethasone|tobramycin|10": {"label": "Tobrasone/Tobradex 3 mg/ml + 1 mg/ml eye drops, suspension", "comp": "3 مجم/مل توبراميسين + 1 مجم/مل ديكساميثازون", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/1324/smpc", "adult": {"quote": "One drop instilled into the conjunctival sac(s) every 4 to 6 hours while the patient is awake. During the initial 24 to 48 hours, the dosage may be increased to one drop every two hours while the patient is awake.", "lines": ["نقطة في العين كل 4–6 ساعات وقت ما المريض صاحي.", "أول 24–48 ساعة ممكن نقطة كل ساعتين.", "مدة العلاج 14 يوم، وبحد أقصى 24 يوم — والتقليل بالتدريج مع التحسن.", "كبار السن: مفيش تعديل في الجرعة.", "ممنوع في العدوى الفيروسية أو الفطرية أو البكتيرية غير المعالجة بالعين."]}, "child": {"quote": "Tobrasone/Tobradex may be used in children 2 years of age and older at the same dose as in adults.", "lines": ["من عمر سنتين وأكبر: نفس جرعة الكبار.", "أقل من سنتين: مش متأسسة — مفيش بيانات."]}, "replace": true}, "dorzolamide|timolol|5": {"label": "COSOPT 20 mg/ml + 5 mg/ml eye drops, solution", "comp": "20 مجم/مل دورزولاميد + 5 مجم/مل تيمولول", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/5113/smpc", "adult": {"quote": "The dose is one drop of COSOPT in the (conjunctival sac of the) affected eye(s) two times daily.", "lines": ["نقطة واحدة في العين المصابة مرتين يوميًا.", "لو بيستخدم قطرة عين تانية: بينهم 10 دقايق على الأقل.", "القطرة للعين بس — ما تتلمسش فتحة القارورة ولا العين.", "ممنوع في الربو أو مشاكل القلب اللي بيمنع فيها بيتا بلوكر.", "كلى أو كبد ضعيفين: راجع النشرة قبل الاستخدام."]}, "child": {"quote": "", "lines": ["أقل من 18 سنة: مش موصى به في الجلوكوما عند الأطفال — البيانات مش كافية."]}, "replace": true}, "ezetimibe|rosuvastatin|10/20": {"label": "Suvezen 20 mg/10 mg film-coated tablets", "comp": "20 مجم روسوفاستاتين + 10 مجم إيزيتيميب", "src": "SmPC 4.2 (HPRA / medicines.ie)", "url": "https://medicines.ie/medicines/suvezen-20-mg-10-mg-film-coated-tablets~A0003039/document/spc/027240/file", "adult": {"quote": "Patient should use the strength corresponding to their previous treatment. The recommended dose is one Suvezen tablet daily.", "lines": ["قرص واحد يوميًا — بنفس تركيز العلاج اللي المريض كان متحكم عليه (rosuvastatin + ezetimibe منفصلين).", "مش للبداية كعلاج أول — البدء أو تعديل الجرعة يتم بالمكونات المنفصلة.", "مع موانع امتصاص أحماض الصفراء: خد الدواء قبلها بساعتين على الأقل أو بعدها بـ4 ساعات.", "كبار السن فوق 70 سنة: بداية rosuvastatin 5 مجم.", "كلى: بداية rosuvastatin 5 مجم في القصور المتوسط (تصفية الكرياتينين أقل من 60 مل/دقيقة).", "كبد: مش موصى به في القصور المتوسط أو الشديد — ممنوع في مرض كبد نشط."]}, "child": {"quote": "The safety and efficacy of Suvezen in children below the age of 18 years have not yet been established. Currently available data are described in section 4.8, 5.1 and 5.2 but no recommendation on a posology can be made.", "lines": ["أقل من 18 سنة: مفيش توصية بجرعة — السلامة والفاعلية لسه مش متأسسة."]}, "replace": true}, "rosuvastatin|ezetimibe|10/20": {"label": "Suvezen 20 mg/10 mg film-coated tablets", "comp": "20 مجم روسوفاستاتين + 10 مجم إيزيتيميب", "src": "SmPC 4.2 (HPRA / medicines.ie)", "url": "https://medicines.ie/medicines/suvezen-20-mg-10-mg-film-coated-tablets~A0003039/document/spc/027240/file", "adult": {"quote": "Patient should use the strength corresponding to their previous treatment. The recommended dose is one Suvezen tablet daily.", "lines": ["قرص واحد يوميًا — بنفس تركيز العلاج اللي المريض كان متحكم عليه (rosuvastatin + ezetimibe منفصلين).", "مش للبداية كعلاج أول — البدء أو تعديل الجرعة يتم بالمكونات المنفصلة.", "مع موانع امتصاص أحماض الصفراء: خد الدواء قبلها بساعتين على الأقل أو بعدها بـ4 ساعات.", "كبار السن فوق 70 سنة: بداية rosuvastatin 5 مجم.", "كلى: بداية rosuvastatin 5 مجم في القصور المتوسط (تصفية الكرياتينين أقل من 60 مل/دقيقة).", "كبد: مش موصى به في القصور المتوسط أو الشديد — ممنوع في مرض كبد نشط."]}, "child": {"quote": "The safety and efficacy of Suvezen in children below the age of 18 years have not yet been established. Currently available data are described in section 4.8, 5.1 and 5.2 but no recommendation on a posology can be made.", "lines": ["أقل من 18 سنة: مفيش توصية بجرعة — السلامة والفاعلية لسه مش متأسسة."]}, "replace": true}, "ezetimibe|rosuvastatin|10/40": {"label": "Suvezen 40 mg/10 mg film-coated tablets", "comp": "40 مجم روسوفاستاتين + 10 مجم إيزيتيميب", "src": "SmPC 4.2 (HPRA / medicines.ie)", "url": "https://medicines.ie/medicines/suvezen-40-mg-10-mg-film-coated-tablets~A0003040/document/spc/027241/file", "adult": {"quote": "Patient should use the strength corresponding to their previous treatment. The recommended dose is one Suvezen tablet daily.", "lines": ["قرص واحد يوميًا — بنفس تركيز العلاج اللي المريض كان متحكم عليه (rosuvastatin + ezetimibe منفصلين).", "مش للبداية كعلاج أول — البدء أو تعديل الجرعة يتم بالمكونات المنفصلة.", "مع موانع امتصاص أحماض الصفراء: خد الدواء قبلها بساعتين على الأقل أو بعدها بـ4 ساعات.", "كبار السن فوق 70 سنة: بداية rosuvastatin 5 مجم.", "كلى: بداية rosuvastatin 5 مجم في القصور المتوسط (تصفية الكرياتينين أقل من 60 مل/دقيقة).", "كبد: مش موصى به في القصور المتوسط أو الشديد — ممنوع في مرض كبد نشط.", "تركيز 40/10 ممنوع في القصور الكلوي المتوسط.", "القصور الكلوي الشديد: ممنوع لكل التركيزات.", "40/10 ممنوع في المرضى اللي عندهم عوامل خطر للـmyopathy (شوف البند 4.3)."]}, "child": {"quote": "The safety and efficacy of Suvezen in children below the age of 18 years have not yet been established. Currently available data are described in section 4.8, 5.1 and 5.2 but no recommendation on a posology can be made.", "lines": ["أقل من 18 سنة: مفيش توصية بجرعة — السلامة والفاعلية لسه مش متأسسة."]}, "replace": true}, "rosuvastatin|ezetimibe|10/40": {"label": "Suvezen 40 mg/10 mg film-coated tablets", "comp": "40 مجم روسوفاستاتين + 10 مجم إيزيتيميب", "src": "SmPC 4.2 (HPRA / medicines.ie)", "url": "https://medicines.ie/medicines/suvezen-40-mg-10-mg-film-coated-tablets~A0003040/document/spc/027241/file", "adult": {"quote": "Patient should use the strength corresponding to their previous treatment. The recommended dose is one Suvezen tablet daily.", "lines": ["قرص واحد يوميًا — بنفس تركيز العلاج اللي المريض كان متحكم عليه (rosuvastatin + ezetimibe منفصلين).", "مش للبداية كعلاج أول — البدء أو تعديل الجرعة يتم بالمكونات المنفصلة.", "مع موانع امتصاص أحماض الصفراء: خد الدواء قبلها بساعتين على الأقل أو بعدها بـ4 ساعات.", "كبار السن فوق 70 سنة: بداية rosuvastatin 5 مجم.", "كلى: بداية rosuvastatin 5 مجم في القصور المتوسط (تصفية الكرياتينين أقل من 60 مل/دقيقة).", "كبد: مش موصى به في القصور المتوسط أو الشديد — ممنوع في مرض كبد نشط.", "تركيز 40/10 ممنوع في القصور الكلوي المتوسط.", "القصور الكلوي الشديد: ممنوع لكل التركيزات.", "40/10 ممنوع في المرضى اللي عندهم عوامل خطر للـmyopathy (شوف البند 4.3)."]}, "child": {"quote": "The safety and efficacy of Suvezen in children below the age of 18 years have not yet been established. Currently available data are described in section 4.8, 5.1 and 5.2 but no recommendation on a posology can be made.", "lines": ["أقل من 18 سنة: مفيش توصية بجرعة — السلامة والفاعلية لسه مش متأسسة."]}, "replace": true}, "amoxicillin|clavulanic acid|457/5": {"label": "Augmentin Duo 400 mg/57 mg/5 ml powder for oral suspension", "comp": "400 مجم أموكسيسيلين + 57 مجم كلافولانيك لكل 5 مل", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/10038/smpc", "bands": ["25 مجم/3.6 مجم/كجم/يوم — جرعتين كل 12 ساعة", "45 مجم/6.4 مجم/كجم/يوم — جرعتين كل 12 ساعة", "70 مجم/10 مجم/كجم/يوم — جرعتين كل 12 ساعة"], "w": ["4.0", "5.0", "6.0", "7.0", "8.0", "9.0", "10.0", "11.0", "12.0", "13.0", "14.0", "15.0", "16.0", "17.0", "18.0", "19.0", "20.0", "21.0", "22.0", "23.0", "24.0", "25.0", "26.0", "27.0", "28.0", "29.0", "30.0", "31.0", "32.0", "33.0", "34.0", "35.0", "36.0", "37.0", "38.0", "39.0"], "c1": ["0.6", "0.8", "1.0", "1.2", "1.4", "1.4", "1.6", "1.8", "2.0", "2.0", "2.2", "2.4", "2.6", "2.8", "2.8", "3.0", "3.2", "3.4", "3.4", "3.6", "3.8", "4.0", "4.2", "4.2", "4.4", "4.6", "4.8", "4.8", "5.0", "5.2", "5.4", "5.6", "5.6", "5.8", "6.0", "6.2"], "c2": ["1.2", "1.4", "1.8", "2.0", "2.4", "2.6", "2.8", "3.2", "3.4", "3.8", "4.0", "4.2", "4.6", "4.8", "5.2", "5.4", "5.6", "6.0", "6.2", "6.6", "6.8", "7.0", "7.4", "7.6", "8.0", "8.2", "8.4", "8.8", "9.0", "9.4", "9.6", "9.8", "10.2", "10.4", "10.8", "11.0"], "c3": ["NR", "NR", "NR", "NR", "NR", "NR", "NR", "NR", "5.4", "5.8", "6.2", "6.6", "7.0", "7.4", "8.0", "8.4", "8.8", "9.2", "9.6", "10.2", "10.6", "11.0", "11.4", "11.8", "12.4", "12.8", "13.2", "13.6", "14.0", "14.4", "15.0", "15.4", "15.8", "16.2", "16.6", "17.2"], "max": "للأطفال أقل من 40 كجم: أقصى جرعة يومية من النشرة 1000–2800 مجم أموكسيسيلين / 143–400 مجم كلافولانيك."}, "ezetimibe|simvastatin|10/20": {"label": "INEGY 10 mg/20 mg Tablets", "comp": "10 مجم + 20 مجم (إيزيتيميب/سيمفاستاتين)", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/3872/smpc", "adult": {"quote": "The typical dose is 10/20 mg/day or 10/40 mg/day given as a single dose in the evening.", "lines": ["الجرعة المعتادة 10/20 أو 10/40 مجم مرة واحدة يوميًا في المساء.", "المدى من 10/10 لحد 10/80 مجم/يوم — و10/80 للحالات الشديدة عالية الخطورة بس.", "مرضى الشرايين التاجية أو بعد متلازمة تاجية حادة: البداية 10/40 مجم مساءً.", "فرط الكوليسترول الوراثي المتماثل (HoFH): البداية 10/40 مجم مساءً.", "مع amiodarone أو amlodipine أو verapamil أو diltiazem أو elbasvir/grazoprevir أو نياسين ≥1 جم/يوم: أقصى 10/20 مجم/يوم.", "مع lomitapide: أقصى 10/40 مجم/يوم.", "كبار السن: مفيش تعديل في الجرعة.", "الأقراص ماتتقسمش، وتتاخد مع الأكل أو من غيره."]}, "child": {"quote": "The recommended usual starting dose is 10/10 mg once a day in the evening. The recommended dosing range is 10/10 to a maximum of 10/40 mg/day.", "lines": ["المراهقين من 10 سنين: البداية 10/10 مجم مرة واحدة يوميًا في المساء.", "المدى للمراهقين لحد 10/40 مجم/يوم كحد أقصى.", "أقل من 10 سنين: ممنوع/مش موصى به لعدم كفاية البيانات."]}, "replace": true}, "ezetimibe|simvastatin|10/40": {"label": "INEGY 10 mg/40 mg Tablets", "comp": "10 مجم + 40 مجم (إيزيتيميب/سيمفاستاتين)", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/10732/smpc", "adult": {"quote": "The typical dose is 10/20 mg/day or 10/40 mg/day given as a single dose in the evening.", "lines": ["الجرعة المعتادة 10/20 أو 10/40 مجم مرة واحدة يوميًا في المساء.", "المدى من 10/10 لحد 10/80 مجم/يوم — و10/80 للحالات الشديدة عالية الخطورة بس.", "مرضى الشرايين التاجية أو بعد متلازمة تاجية حادة: البداية 10/40 مجم مساءً.", "فرط الكوليسترول الوراثي المتماثل (HoFH): البداية 10/40 مجم مساءً.", "مع amiodarone أو amlodipine أو verapamil أو diltiazem أو elbasvir/grazoprevir أو نياسين ≥1 جم/يوم: أقصى 10/20 مجم/يوم.", "مع lomitapide: أقصى 10/40 مجم/يوم.", "كبار السن: مفيش تعديل في الجرعة.", "الأقراص ماتتقسمش، وتتاخد مع الأكل أو من غيره."]}, "child": {"quote": "The recommended usual starting dose is 10/10 mg once a day in the evening. The recommended dosing range is 10/10 to a maximum of 10/40 mg/day.", "lines": ["المراهقين من 10 سنين: البداية 10/10 مجم مرة واحدة يوميًا في المساء.", "المدى للمراهقين لحد 10/40 مجم/يوم كحد أقصى.", "أقل من 10 سنين: ممنوع/مش موصى به لعدم كفاية البيانات."]}, "replace": true}, "metformin hydrochloride|vildagliptin|50/1000": {"label": "Eucreas 50 mg/1000 mg film-coated tablets", "comp": "50 مجم فيلداجليبتين + 1000 مجم ميتفورمين هيدروكلوريد", "src": "SmPC 4.2 (emc, UK)", "url": "https://www.medicines.org.uk/emc/product/11521/smpc", "adult": {"quote": "Eucreas may be initiated at either the 50 mg/850 mg or 50 mg/1000 mg tablet strength twice daily, one tablet in the morning and the other in the evening.", "lines": ["الجرعة المعتادة: قرص 50/1000 مجم مرتين يوميًا (قرص صباحًا وقرص مساءً) — أقصى فيلداجليبتين 100 مجم/يوم.", "لو المريض مش متحكم على الميتفورمين لوحده: فيلداجليبتين 50 مجم مرتين يوميًا + نفس جرعة الميتفورمين اللي بياخدها.", "لو جاي من فيلداجليبتين وميتفورمين أقراص منفصلة: نفس الجرعة اللي كان عليها.", "مع سلفونيل يوريا: ممكن يُحتاج جرعة أقل من السلفونيل يوريا لتقليل خطر نقص السكر.", "مع إنسولين وأقصى جرعة ميتفورمين: فيلداجليبتين 50 مجم مرتين يوميًا + ميتفورمين زي ما هو.", "كبار السن (65 سنة وأكتر): متابعة وظائف الكلى بانتظام.", "الكلى — GFR 60–89: أقصى ميتفورمين 3000 مجم/يوم، ومفيش تعديل للفيلداجليبتين.", "الكلى — GFR 45–59: أقصى ميتفورمين 2000 مجم/يوم، والبداية مش أكتر من نص الجرعة القصوى، وأقصى فيلداجليبتين 50 مجم/يوم.", "الكلى — GFR 30–44: أقصى ميتفورمين 1000 مجم/يوم، والبداية مش أكتر من نص الجرعة القصوى.", "GFR أقل من 30: الميتفورمين ممنوع.", "القصور الكبدي: ممنوع الاستخدام.", "أقل من 18 سنة: مش موصى به."]}, "child": {"quote": "", "lines": ["Eucreas is not recommended for use in children and adolescents (< 18 years).", "أقل من 18 سنة: مش موصى به."]}, "replace": true}, };
// ===== أوميبرازول + بيكربونات صوديوم (كبسولات 20/1100 و40/1100 · أكياس 20/1680 و40/1680) — ZEGERID PI (DailyMed) =====
(function(){try{
 var C=window.COMBO_CONC||{};
 C['omeprazole|sodium|*']={
  label:'ZEGERID (omeprazole and sodium bicarbonate) capsules and powder for oral suspension',
  comp:'أوميبرازول + بيكربونات صوديوم',
  src:'Prescribing Information 2.1/2.2/8.4 (DailyMed, US FDA)',
  url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=cd6868b9-5824-442b-8d65-4db29ecb70a4',
  forms:['كبسولات','أكياس'],
  adult:{
   quote:'Active Duodenal Ulcer (2) | 20 mg once daily for 4 weeks; some patients may require an additional 4 weeks (2) | Active Benign Gastric Ulcer (2) | 40 mg once daily for 4 to 8 weeks (2) | Treatment of Symptomatic GERD (2) | 20 mg once daily for up to 4 weeks (2)',
   lines:[
    'كبسولة أو كيس واحد مرة واحدة يوميًا — وكل الجرعات محسوبة على محتوى الأوميبرازول.',
    'قرحة الاثني عشر النشطة: 20 مجم مرة يوميًا لمدة 4 أسابيع، وممكن 4 أسابيع إضافية لو محتاج.',
    'قرحة المعدة الحميدة: 40 مجم مرة يوميًا من 4 لـ8 أسابيع.',
    'ارتجاع المرئ (GERD): 20 مجم مرة يوميًا لحد 4 أسابيع · التهاب المرئ التآكلي: 20 مجم من 4 لـ8 أسابيع.',
    'خد الدواء على معدة فاضية قبل الأكل بساعة على الأقل، وابلع الكبسولة كاملة بمية بس.',
    'ممنوع تبديل كبسولتين 20 مجم بكبسولة 40 مجم، ولا كيسين 20 مجم بكيس 40 مجم.',
    'الصوديوم: كل كبسولة 1100 مجم بيكربونات فيها 304 مجم صوديوم · كل كيس 1680 مجم فيه 460 مجم صوديوم — خد بالك في قصور القلب أو ارتفاع الضغط أو حمية قليلة الملح.'
   ]
  },
  child:{quote:'Safety and effectiveness of ZEGERID have not been established in pediatric patients.',lines:['الأطفال: مفيش جرعة مسجلة — السلامة والفاعلية مش متأسسة في النشرة.']},
  replace:true
 };
}catch(e){}})();
// ===== أتورفاستاتين + إيزيتيميب — Ezetimibe/Atorvastatin 10/10 tablets SmPC 4.2 (emc، ديسمبر 2026) =====
(function(){try{
 var C=window.COMBO_CONC||{};
 C['atorvastatin|ezetimibe|*']={
  label:'Ezetimibe/Atorvastatin 10 mg/10 mg film-coated tablets',
  comp:'أتورفاستاتين + إيزيتيميب',
  src:'SmPC 4.2 (emc, UK)',
  url:'https://www.medicines.org.uk/emc/product/101938/smpc',
  forms:['أقراص'],
  adult:{
   quote:'The dose range of Ezetimibe/Atorvastatin Tablets is 10/10 mg/day through 10/80 mg/day. Ezetimibe/Atorvastatin Tablets is not suitable for initial therapy. Treatment initiation or dose adjustment if necessary should only be done with the mono-components and after setting the appropriate doses the switch to the fixed dose combination of the appropriate strength is possible.',
   lines:[
    'قرص واحد مرة واحدة يوميًا — التركيز اللي على العلبة، والمدى من 10/10 لحد 10/80 مجم في اليوم.',
    'مش للبداية كعلاج أول: البدء أو تعديل الجرعة بيتم بأتورفاستاتين وإيزيتيميب منفصلين، وبعد ما الجرعات تتظبط ينفع التحويل للقرص المركب.',
    'ينفع يتاخد في أي وقت من اليوم، مع الأكل أو من غيره.',
    'مع إلبيزفير/جرازوبريفير أو ليترموفير: أقصى جرعة 10/20 مجم في اليوم.',
    'مع موانع امتصاص أحماض الصفراء: خده قبلها بساعتين على الأقل أو بعدها بـ4 ساعات.',
    'كبار السن والكلى: مفيش تعديل في الجرعة · كبد: بحذر، وممنوع في مرض كبد نشط.',
    'معايرة الدهون لازم تكون مع حمية قليلة الدهون مستمرة.'
   ]
  },
  child:{quote:'The safety and efficacy of Ezetimibe/Atorvastatin Tablets in children has not been established (see section 5.2). No data are available.',lines:['أقل من 18 سنة: مفيش بيانات — مفيش توصية بجرعة.']},
  replace:true
 };
}catch(e){}})();
// ===== إمباجليفلوزين + ميتفورمين (Synjardy / Synjardy XR) — PI 2.2/2.3/2.4 (DailyMed، ديسمبر 2026) =====
window.DS_EMPA_MET={
 src:'SYNJARDY and SYNJARDY XR Prescribing Information 2.2-2.4 (DailyMed, US FDA)',
 url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8006ba29-ee3a-f852-a9bb-c8ec9b41cf66',
 quote:'The recommended total daily dosage of empagliflozin is 10 mg. For additional glycemic control, empagliflozin may be increased to a maximum total daily dosage of 25 mg in patients tolerating 10 mg daily and metformin HCl may be increased to a maximum total daily dosage of 2,000 mg, with gradual escalation to reduce gastrointestinal adverse reactions with metformin HCl. Take SYNJARDY orally twice daily with meals. Take SYNJARDY XR orally once daily with a meal in the morning. Swallow each tablet whole. Do not split, crush, dissolve, or chew.',
 kidQuote:'Take SYNJARDY orally twice daily with meals; with gradual dose escalation to reduce gastrointestinal adverse reactions with metformin HCl',
 irQuote:'The recommended total daily dosage of empagliflozin is 10 mg. For additional glycemic control, empagliflozin may be increased to a maximum total daily dosage of 25 mg in patients tolerating 10 mg daily and metformin HCl may be increased to a maximum total daily dosage of 2,000 mg, with gradual escalation to reduce gastrointestinal adverse reactions with metformin HCl. Take SYNJARDY orally twice daily with meals.',
 lines:[
  'الهدف اليومي من إمباجليفلوزين 10 مجم، وممكن يتزود لحد 25 مجم لو السكر مش متحكم والمريض بيتحمل.',
  'أقصى ميتفورمين في اليوم 2000 مجم — والتزويد بالتدريج عشان أعراض المعدة.',
  'الكلى: مش موصى بالبدء لو eGFR أقل من 45 · وممنوع لو أقل من 30.',
  'قبل صبغة باليود: وقف الدواء، وارجع تاخده بعد 48 ساعة لو الكلى مستقرة.',
  'قبل أي عملية أو صيام طويل: وقف الدواء 3 أيام على الأقل لو ينفع.',
  'لو فاتتك جرعة: خدها أول ما تفتكر، وماتضاعفش الجرعة اللي بعدها.'
 ]
};
function dsEmpaMetIsXR(row){
  const t=(String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.st||row&&row.strength||'')).toLowerCase();
  return /(?:^|[^a-z])(x\.?r|e\.?r|s\.?r|c\.?r)\b|ext\.?\s*rel|extended[\s-]*release|prolonged[\s-]*release|modified[\s-]*release|12\s*h|24\s*h/.test(t);
}
function dsEmpaMetHtml(row){
  const d=window.DS_EMPA_MET; if(!d) return null;
  const a=String(row&&row.active||'').toLowerCase();
  if(a.indexOf('empagliflozin')<0 || a.indexOf('metformin')<0) return null;
  if(a.indexOf('linagliptin')>=0) return null;            // التريبل له كارت تاني
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'');
  if(!/أقراص|اقراص|tab/i.test(f)) return null;
  const xr=dsEmpaMetIsXR(row);
  const am=(DS.mode!=='adult' && typeof dsAgeMonths==='function')?dsAgeMonths():null;
  const srcLabel = xr ? d.src : 'SYNJARDY Prescribing Information 2.2/2.4 (DailyMed, US FDA)';
  const src='<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(srcLabel)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>';
  if(DS.mode==='child'){
    if(xr) return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div><div class="empty-state">مفيش جرعة أطفال</div>'+
      '<div class="ds-ref">أقراص إمباجليفلوزين + ميتفورمين ممتدة المفعول (XR) مسجلة للكبار بس — مفيش بيانات أطفال في النشرة.</div>'+src+
      '<div class="ds-quote">'+esc(d.quote)+'</div>';
    if(am!=null && am<120) return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div><div class="empty-state">غير مناسب لهذا السن</div>'+
      '<div class="ds-ref">القرص المركب مسجل من 10 سنين وأكثر — أقل من كده راجع الطبيب.</div>'+src+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>';
    return '<div class="ds-dose-big" style="font-size:19px;">قرص مرتين يوميًا مع الأكل (من 10 سنين وأكثر)</div>'+
      '<div class="ds-hint">أقصى جرعة يومية: إمباجليفلوزين 25 مجم + ميتفورمين 2000 مجم — والتزويد بالتدريج.</div>'+
      '<div class="ds-ref">إمباجليفلوزين + ميتفورمين — جرعة أطفال من النشرة (10 سنين وأكثر).</div>'+src+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>'+
      '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  }
  const big = xr ? 'قرص واحد مرة واحدة يوميًا مع الأكل في الصباح' : 'قرص واحد مرتين يوميًا مع الأكل';
  const extra = xr ? 'القرص ممتد المفعول: ابلعه كامل — ممنوع يتقسم أو يتكسر أو يتدغدغ.' : 'القرص فوري المفعول — خده مع الأكل عشان المعدة.';
  const q=(xr? d.quote : d.irQuote);
  const li=d.lines.map(function(x){return '<li style="margin-bottom:3px;">'+esc(x)+'</li>';}).join('');
  return '<div class="ds-rule" data-dev="tab"></div><div class="ds-dose-big" style="font-size:19px;">'+esc(big)+'</div>'+
    '<div class="ds-hint">'+esc(extra)+'</div>'+
    '<ul style="margin:6px 18px 0 0;padding:0;font-size:13px;line-height:1.7;">'+li+'</ul>'+
    '<div class="ds-ref">إمباجليفلوزين + ميتفورمين — جرعة كبار من نشرة الشركة المصنعة.</div>'+src+
    '<div class="ds-quote">'+esc(q)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}
// ===== هيدروكلوروثيازيد + فالسارتان (Co-Diovan) — SmPC 4.2 (emc، ديسمبر 2026) =====
(function(){try{
 var C=window.COMBO_CONC||{};
 C['hydrochlorothiazide|valsartan|*']={
  label:'Co-Diovan 160/12.5 mg Tablets',
  comp:'هيدروكلوروثيازيد + فالسارتان',
  src:'SmPC 4.2 (emc, UK)',
  url:'https://www.medicines.org.uk/emc/product/7746/smpc',
  forms:['أقراص'],
  adult:{
   quote:'The recommended dose of Co-Diovan 80/12.5mg is one film-coated tablet once daily. Dose titration with the individual components is recommended. The clinical response to Co-Diovan should be evaluated after initiating therapy and if blood pressure remains uncontrolled, the dose may be increased by increasing either one of the components to a maximum dose of Co-Diovan 320 mg/25 mg. Co-Diovan can be taken with or without food and should be administered with water.',
   lines:[
    'قرص واحد مرة واحدة يوميًا — بالتركيز اللي على العلبة (80/12.5 أو 160/12.5 أو 160/25 أو 320/12.5 أو 320/25).',
    'لو الضغط مش متحكم: الزيادة بمكوّن واحد، والحد الأقصى 320 مجم فالسارتان / 25 مجم هيدروكلوروثيازيد.',
    'الأفضل المعايرة بالمكونات المنفصلة عشان نقلل هبوط الضغط — التبديل المباشر ممكن لو الضغط مش متحكم على مكوّن واحد وبنفس ترتيب المعايرة.',
    'الأثر بيبان في أسبوعين، وأقصى تأثير عادةً في 4 أسابيع — وممكن يحتاج 4–8 أسابيع.',
    'ينفع مع الأكل أو من غيره، مع كوباية مية.',
    'الكلى: ممنوع لو GFR أقل من 30 أو انقطاع بول · الكبد: فالسارتان مايزيدش عن 80 مجم في القصور المتوسط، وممنوع في القصور الشديد أو تليف القنوات المرارية.'
   ]
  },
  child:{quote:'Co-Diovan is not recommended for use in children below the age of 18 years due to a lack of data on safety and efficacy.',lines:['أقل من 18 سنة: مش موصى به — مفيش بيانات سلامة وفاعلية.']},
  replace:true
 };
}catch(e){}})();
// ===== أملوديبين + هيدروكلوروثيازيد + فالسارتان (Exforge HCT) — PI 2.1/8.4 (DailyMed، ديسمبر 2026) =====
(function(){try{
 var C=window.COMBO_CONC||{};
 C['amlodipine|hydrochlorothiazide|valsartan|*']={
  label:'Exforge HCT (amlodipine/valsartan/hydrochlorothiazide) tablets',
  comp:'أملوديبين + فالسارتان + هيدروكلوروثيازيد',
  src:'Prescribing Information 2.1/8.4 (DailyMed, US FDA)',
  url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=18d7820d-471f-4ee2-9ec6-25d8d27c77de',
  forms:['أقراص'],
  adult:{
   quote:'Dose once-daily. The dosage may be increased after 2 weeks of therapy. The full blood pressure lowering effect was achieved 2 weeks after being on the maximal dose of Exforge HCT. The maximum recommended dose of Exforge HCT is 10/320/25 mg.',
   lines:[
    'قرص واحد مرة واحدة يوميًا — بالتركيز اللي على العلبة (5/160/12.5 أو 10/160/12.5 أو 5/160/25 أو 10/160/25 أو 10/320/25).',
    'الزيادة بعد أسبوعين من العلاج، وأقصى جرعة 10/320/25 مجم.',
    'للمرضى اللي ضغطهم مش متحكم على اتنين من التلات كلاسات: حاصرات الكالسيوم، حاصرات مستقبلات الأنجيوتنسين، والمدرات.',
    'التأثير الكامل بيبان بعد أسبوعين على الجرعة القصوى.',
    'الأقراص بتتبلع كاملة مع مية — ينفع مع الأكل أو من غيره.'
   ]
  },
  child:{quote:'The safety and effectiveness of Exforge HCT in pediatric patients have not been established.',lines:['الأطفال: مفيش بيانات سلامة وفاعلية — مفيش توصية بجرعة.']},
  replace:true
 };
}catch(e){}})();
// ===== كو-تريموكسازول (سلفاميثوكسازول + تريميثوبريم) أقراص — SmPC 4.2 (emc، ديسمبر 2026) =====
(function(){try{
 var C=window.COMBO_CONC||{};
 C['sulfamethoxazole|trimethoprim|*']={
  label:'Co-Trimoxazole 80/400 mg Tablets',
  comp:'سلفاميثوكسازول + تريميثوبريم',
  src:'SmPC 4.2 (emc, UK)',
  url:'https://www.medicines.org.uk/emc/product/11465/smpc',
  forms:['أقراص'],
  adult:{
   quote:'>18 years old: 2 tablets every 12 hours. Treatment should be continued until the patient has been symptom free for two days; the majority will require treatment for at least 5 days. If clinical improvement is not evident after 7 days of therapy, the patient should be reassessed.',
   lines:[
    'الكبار (أكبر من 18 سنة): قرصين (80/400 مجم لكل قرص) كل 12 ساعة — يعني 960 مجم مرتين يوميًا.',
    'من 12 لـ18 سنة: نفس الجرعة — قرصين كل 12 ساعة.',
    'كمّل لحد يومين بعد ما الأعراض تختفي، والأغلب محتاج 5 أيام على الأقل · لو مفيش تحسن بعد 7 أيام راجع الطبيب.',
    'الكلى: تصفية الكرياتينين أكبر من 30: قرصين كل 12 ساعة · من 15 لـ30: قرص كل 12 ساعة · أقل من 15: مش موصى به.',
    'ممنوع في الأطفال أول 6 أسابيع من العمر.',
    'شرب مية كتير أثناء العلاج لتقليل خطر الحصوات الكلوية.'
   ]
  },
  child:{quote:'Co-trimoxazole should not be given to infants during the first 6 weeks of life.',lines:['ممنوع في أول 6 أسابيع من العمر.','من 12 لـ18 سنة: قرصين كل 12 ساعة (جرعة الكبار).','أقل من 12 سنة: الجرعة بالوزن — 6 مجم تريميثوبريم + 30 مجم سلفاميثوكسازول لكل كجم في اليوم على جرعتين (محسوبة من النشرة).']},
  replace:true
 };
}catch(e){}})();
// ===== كو-تريموكسازول شراب 240 مجم/5 مل — SmPC 4.2 (emc، ديسمبر 2026) =====
(function(){try{
 var C=window.COMBO_CONC||{};
 var tab=C['sulfamethoxazole|trimethoprim|*'];
 if(!tab||tab.byForm) return;
 var _ctSusp={
  label:'Co-Trimoxazole 40 mg/200 mg per 5 ml Paediatric Suspension',
  comp:'سلفاميثوكسازول + تريميثوبريم (شراب 240 مجم/5 مل)',
  src:'SmPC 4.2 (emc, UK)',
  url:'https://www.medicines.org.uk/emc/product/6994/smpc',
  forms:['معلق'],
  adult:{
   quote:'Adults and children over 12 years: >30 | 10 ml every 12 hours | 15 to 30 | 5 ml every 12 hours. Treatment should be continued until the patient has been symptom free for two days; the majority will require treatment for at least 5 days.',
   lines:[
    'كبار وأكبر من 12 سنة: 10 مل كل 12 ساعة (تصفية كرياتينين أكبر من 30).',
    'تصفية الكرياتينين من 15 لـ30: 5 مل كل 12 ساعة · أقل من 15: مش موصى به.',
    'كمّل لحد يومين بعد اختفاء الأعراض، والأغلب 5 أيام على الأقل · راجع الطبيب لو مفيش تحسن بعد 7 أيام.',
    'شرب مية كتير أثناء العلاج.'
   ]
  },
  child:{
   quote:'6 to 12 years | 10 ml every 12 hours | 6 months to 5 years | 5 ml every 12 hours | 6 weeks to 5 months | 2.5 ml every 12 hours',
   lines:[
    'من 6 لـ12 سنة: 10 مل كل 12 ساعة.',
    'من 6 شهور لـ5 سنين: 5 مل كل 12 ساعة.',
    'من 6 أسابيع لـ5 شهور: 2.5 مل كل 12 ساعة.',
    'ممنوع أقل من 6 أسابيع من العمر.',
    'الجرعة الأساسية بالوزن: 6 مجم تريميثوبريم + 30 مجم سلفاميثوكسازول لكل كجم في اليوم على جرعتين (محسوبة من النشرة).'
   ]
  },
  replace:true
 };
 C['sulfamethoxazole|trimethoprim|*']={byForm:{'أقراص':tab,'معلق':_ctSusp}};
}catch(e){}})();
// ===== مستحضر تجميلي — اللفظ المعتمد من سعيد (19 ديسمبر) =====
window.DS_COSM_WL=(function(){
 var WL=['glycerin','glycerol','propylene glycol','butylene glycol','pentylene glycol','sorbitol','betaine','trehalose','sodium pca','petrolatum','paraffin','mineral oil','isopropyl myristate','caprylic/capric triglyceride','squalane','dimethicone','cyclopentasiloxane','dimethiconol','lanolin','beeswax','candelilla wax','carnauba wax','shea butter','cocoa butter','coconut oil','olive oil','argan oil','jojoba oil','sweet almond oil','almond oil','sunflower oil','sesame oil','castor oil','avocado oil','wheat germ oil','rosehip oil','evening primrose oil','macadamia oil','grapeseed oil','hemp oil','corn oil','soya oil','soybean oil','cetyl alcohol','stearyl alcohol','cetearyl alcohol','cetostearyl alcohol','stearic acid','palmitic acid','lauric acid','myristic acid','glyceryl stearate','peg-100 stearate','polysorbate 20','polysorbate 60','polysorbate 80','sorbitan stearate','ceteareth-20','aloe vera','aloe barbadensis','chamomile','chamomilla recutita','green tea','camellia sinensis','cucumber','cucumis sativus','witch hazel','hamamelis','calendula','lavender oil','lavandula','rose water','rosa damascena','orange blossom','citrus aurantium','dead sea salt','phenoxyethanol','methylparaben','propylparaben','ethylparaben','butylparaben','imidazolidinyl urea','diazolidinyl urea','sodium benzoate','potassium sorbate','fragrance','perfume','parfum','benzyl alcohol','citric acid','sodium citrate','mica','talc','iron oxide','titanium dioxide','kaolin','bentonite','collagen','elastin','silk protein','keratin'];
 var S={}; for(var i=0;i<WL.length;i++) S[WL[i]]=1; return S;
})();
function dsCosmNorm(x){ return String(x||'').toLowerCase().replace(/\(.*?\)/g,' ').replace(/[^a-z0-9\/\- ]/g,' ').replace(/\s+/g,' ').trim(); }
function dsCosmIs(name){
 try{
  var S=window.DS_COSM_WL||{}; var n=dsCosmNorm(name); if(!n) return false;
  if(S[n]) return true;
  var m=n.replace(/\s+(extract|oil|water|leaf|leaves|seed|seeds|butter|wax|juice|powder|root|flower|flowers|bark|fruit|peel|gel|cream|lotion)$/,'').trim();
  return !!S[m];
 }catch(e){ return false; }
}
function dsCosmeticCard(row){
 try{
  var fm=String(row&&row.form||'');
  if(!/كريم|لوشن|جل|سيروم|شامبو|غسول|ماسك|زيت|بلسم|تونر|فوم|وايب|مناديل|بودرة|صابون|مرطب/i.test(fm)) return null;
  if(/كبسولات|أقراص|اقراص|أمبول|فيال|capsul|tablet|ampoule|vial/i.test(String(row&&row.form||''))) return null;
  var acts=[]; try{ acts=dsIngredientList(row&&row.active); }catch(e){ return null; }
  if(!acts.length) return null;
  for(var i=0;i<acts.length;i++){ if(!dsCosmIs(acts[i])) return null; }
  return '<div class="ds-rule" data-dev="cosmetic"></div>'+
    '<div class="ds-dose-big" style="font-size:19px;">مستحضر تجميلي</div>'+
    '<div class="ds-hint">مالوش جرعة دوائية — راجع النشرة.</div>'+
    '<div class="ds-ref">ده مستحضر تجميلي/عناية، مش دواء: مفيش جرعة بالمجم أو المللي للعلاج، والاستخدام حسب تعليمات العلبة.</div>';
 }catch(e){ return null; }
}
// ===== طريقة استخدام موضعية بمصدر — جدول مواد (كل مصدر بيسمّي الشكل والتركيز) =====
window.DS_TOP_USE={
 'zinc oxide':{
  src:'Sudocrem Antiseptic Healing Cream — SmPC 4.2 (emc, UK)',
  url:'https://www.medicines.org.uk/emc/product/8860/smpc',
  conc:'المصدر: كريم زينك أوكسيد 15.29% وزنا', concNum:'15.29%',
  quote:'Apply a thin layer with suitable covering where necessary. Renew application as required. No distinction is required between indications or between adults, children and the elderly.',
  lines:['ادهن طبقة رقيقة على المنطقة المصابة، وغطيها لو محتاج.','جدّد الدهان حسب الحاجة — مفيش فرق في الطريقة بين الكبار والأطفال وكبار السن.','ده مستحضر موضعي — للاستخدام الخارجي بس.']
 },
 'panthenol':{
  src:'Bepanthen 50 mg/g krem — Charakterystyka Produktu Leczniczego 4.2 (rejestr.ezdrowie.gov.pl، بولندا)',
  url:'https://rejestry.ezdrowie.gov.pl/api/rpl/medicinal-products/950/characteristic',
  conc:'المصدر: كريم دكسبانثينول 50 مجم/جم (5%)', concNum:'50mg/g',
  quote:'Do stosowania miejscowego na skórę. Nakładać na powierzchnię skóry raz lub kilka razy na dobę w zależności od potrzeb.',
  lines:['دهان موضعي على الجلد — مرة أو كذا مرة في اليوم حسب الحاجة.','تجنّب ملامسة العين.','متحطّهوش على جروح كبيرة أو عميقة أو ملتهبة بوضوح — راجع الطبيب.','ممكن يسبب حساسية تلامس بسبب الكحول السيتيلي/الستيريلي أو اللانولين أو البروبيلين جليكول.']
 },
 'dexpanthenol':{
  src:'Bepanthen 50 mg/g krem — Charakterystyka Produktu Leczniczego 4.2 (rejestr.ezdrowie.gov.pl، بولندا)',
  url:'https://rejestry.ezdrowie.gov.pl/api/rpl/medicinal-products/950/characteristic',
  conc:'المصدر: كريم دكسبانثينول 50 مجم/جم (5%)', concNum:'50mg/g',
  quote:'Do stosowania miejscowego na skórę. Nakładać na powierzchnię skóry raz lub kilka razy na dobę w zależności od potrzeb.',
  lines:['دهان موضعي على الجلد — مرة أو كذا مرة في اليوم حسب الحاجة.','تجنّب ملامسة العين.','متحطّهوش على جروح كبيرة أو عميقة أو ملتهبة بوضوح — راجع الطبيب.','ممكن يسبب حساسية تلامس بسبب الكحول السيتيلي/الستيريلي أو اللانولين أو البروبيلين جليكول.']
 },
 'salicylic acid':{
  src:'Salicylic Acid 6% Cream / 6% Lotion — Dosage and Administration (DailyMed، FDA)',
  url:'https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=129ccc6e-4eb2-495d-8583-427cb223b783',
  conc:'المصدر: لوشن ساليسيليك أسيد 6%',
  concNum:'6%',
  quote:'The preferable method of use is to apply SA 6% thoroughly to the affected area and to cover the treated area at night after washing and before retiring.',
  lines:['ادهن المستحضر على المنطقة المصابة كويس، وغطّيها بالليل بعد الغسل وقبل النوم.','بلّل الجلد ٥ دقايق على الأقل قبل الدهان — البلل بيزوّد الفاعلية.','اغسل المنطقة في الصبح. لو حصل جفاف أو تهيّج شديد، حط كريم أو لوشن بسيط.','اغسل إيديك كويس بعد الدهان إلا لو بتعالج إيديك.','متحطّش ضمادة مغلقة أو ملابس ضاغطة أو مرهم بترولاتوم على المنطقة — بيزوّد الامتصاص.']
 }
};
function dsTopUseCard(row){
 try{
  var T=window.DS_TOP_USE||{}; if(!T) return null;
  var fm=String(row&&row.form||'');
  if(!/كريم|مرهم|لوشن|معجون|دهان|paste|ointment|cream|lotion/i.test(fm)) return null;
  var acts=[]; try{ acts=dsIngredientList(row&&row.active); }catch(e){ acts=[]; }
  if(!acts.length) return null;
  // مادة واحدة بس: اسم المادة الفعالة لازم يطابق الاسم بالكامل (مش جزء من تركيبة مكتوبة بشرطة أو مسافة)
  var _tk=function(x){ return String(x||'').toLowerCase().replace(/\([^)]*\)/g,' ')
     .replace(/[0-9]+([.,][0-9]+)?\s*(mg|mcg|g|ml|iu|%|مجم|جم|مل)?/g,' ')
     .split(/[^a-z\u0600-\u06ff]+/).filter(function(w){ return w && w.length>1; }).sort().join(' '); };
  var _at=_tk(row&&row.active); if(!_at) return null;
  for(var i=0;i<acts.length;i++){
   var a=acts[i]; var d=T[a]; if(!d) continue;
   if(_tk(a)!==_at) continue;
   return '<div class="ds-rule" data-dev="topuse"></div>'+
    '<div class="ds-dose-big" style="font-size:19px;">طريقة استخدام موضعية</div>'+
    ((function(){ var _st=String(row&&(row.strength||row.st)||'').toLowerCase().replace(/\s+/g,'');
      var _m=!!(d.concNum && _st.indexOf(String(d.concNum).toLowerCase())>=0);
      if(_m) return '<div style="margin:8px 0 6px;padding:8px 10px;background:#EAF7EA;border:1px solid #9CCF9C;border-radius:8px;font-size:13px;font-weight:700;color:#1E5B1E;">التركيز مطابق للمصدر — '+esc(d.conc)+'</div>';
      return '<div style="margin:8px 0 6px;padding:8px 10px;background:#FFF7E6;border:1px solid #F0C36D;border-radius:8px;font-size:13px;font-weight:700;color:#7A4E00;">التركيز بيختلف من منتج لمنتج — '+esc(d.conc)+' — راجع علبتك.</div>'; })())+
    '<div class="ds-hint">'+esc(d.lines[0])+'</div>'+
    '<ul style="margin:6px 18px 0 0;padding:0;font-size:13px;line-height:1.7;">'+d.lines.slice(1).map(function(x){return '<li style="margin-bottom:3px;">'+esc(x)+'</li>';}).join('')+'</ul>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  }
  return null;
 }catch(e){ return null; }
}
// كارت تركيز محدد: جدول بالمللي مرتبط بتركيبة واحدة بس (قرار سعيد 21 ديسمبر 01:13)
function dsConcKey(row){
  // توحيد صيغة التركيز لمجم/مل: «50mg/100ml» و«0.5 mg/ml» نفس التركيز
  try{
    const raw=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
    const mm=raw.match(/(\d+(?:[.,]\d+)?)mg\/(\d+(?:[.,]\d+)?)(ml|g)\b/);
    if(mm){
      const a=parseFloat(mm[1].replace(',','.')), b=parseFloat(mm[2].replace(',','.'));
      if(b>0){ const per=(mm[3]==='g')? a/(b*1000) : a/b; return 'mgml:'+(Math.round(per*10000)/10000); }
    }
  }catch(e){}
  const st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/mg/g,'').replace(/ml/g,'').replace(/\s+/g,'');
  if(st.indexOf('/')>=0) return st;
  // خانة التركيز فيها الرقم بس — نقرا التركيب من اسم الصنف
  const nm=String((row&&row.en)||'').toLowerCase();
  const pair=nm.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*mg/);
  if(pair) return pair[1]+'/'+pair[2];
  const m=nm.match(/(\d+(?:\.\d+)?)\s*mg\s*\/\s*5\s*ml/);
  if(m) return m[1]+'/5';
  return st;
}
// ===== فحص أسماء المواد: كل مدخل لازم يسجّل المواد اللي في نشرة المصدر =====
// VERIFIED_COMBO_ACTIVES: مفاتيح اتأكدنا إن نشرة المصدر بتسمّي كل موادها بالحرف.
window.VERIFIED_COMBO_ACTIVES = window.VERIFIED_COMBO_ACTIVES || {
  "amoxicillin|clavulanic acid": 1,
  "ezetimibe|simvastatin": 1,
  "metformin hydrochloride|vildagliptin": 1,
  "metformin|vildagliptin": 1,
  "ezetimibe|rosuvastatin": 1,
  "atorvastatin|ezetimibe": 1,
  "amlodipine|valsartan": 1,
  "omeprazole|sodium bicarbonate": 1,
  "omeprazole|sodium": 1,
  "bisoprolol fumarate|hydrochlorothiazide": 1,
  "empagliflozin|linagliptin": 1,
  "candesartan cilexetil|hydrochlorothiazide": 1,
  "glibenclamide|metformin": 1,
  "dorzolamide|timolol": 1,
  "dexamethasone|tobramycin": 1,
  "brimonidine|timolol": 1,
  "betamethasone|calcipotriol": 1,
  "glucose|sodium chloride": 1,
  "hydrochlorothiazide|valsartan": 1,
  "amlodipine|hydrochlorothiazide|valsartan": 1,
  "sulfamethoxazole|trimethoprim": 1
};
// مرادفات أسماء المواد: الاسم الأمريكي (USAN) ≡ الدولي (INN) — نفس المادة.
// المصدر الموثّق: DailyMed setid 2239742b-74e1-4bc2-b5a8-15c4758d6f7b — العنوان «GLYBURIDE AND METFORMIN HYDROCHLORIDE tablet»
// وأي مرادف جديد لازم يتسجّل هنا بمصدره (مرجع رسمي بيسمّي المادة بالاسمين).
window.COMBO_ACTIVE_SYNONYMS = window.COMBO_ACTIVE_SYNONYMS || {
  "glyburide": "glibenclamide"
};
function dsActiveNorm(name){
  const n=String(name||'').toLowerCase().trim();
  const S=window.COMBO_ACTIVE_SYNONYMS||{};
  return S[n]||n;
}
function dsActivesOfKey(key){
  const _norm=x=>dsActiveNorm(x);
  const parts=String(key||'').split('|');
  if(parts.length<2) return [];
  // صيغة مجموعات: "مادة1+مادة2|تركيز|شكل"
  if(parts[0].indexOf('+')>=0) return parts[0].split('+').map(x=>_norm(x.trim())).filter(Boolean);
  // صيغة COMBO_CONC: "مادة1|مادة2|تركيز"
  return parts.slice(0,-1).map(x=>_norm(x.trim())).filter(Boolean);
}
function dsActivesKey(list){ return (list||[]).slice().sort().join('|'); }
window.DS_COMBO_GROUPS=window.DS_COMBO_GROUPS||{};
function dsComboGroupKeyOf(obj){
  for(const k in window.DS_COMBO_GROUPS){ if(window.DS_COMBO_GROUPS[k]===obj) return k; }
  return '';
}
function dsComboGate(key, obj){
  try{
    if(!obj) return obj;
    const gk=dsComboGroupKeyOf(obj)||key;
    const acts=dsActivesOfKey(gk);
    if(!acts.length || !dsComboVerified(gk, obj)){
      return {__blocked:true, why:'المصدر مش مسجّل أسماء المواد الفعالة بالحرف — مفيش كارت لحد ما نراجع النشرة.'};
    }
    return obj;
  }catch(e){ return obj; }
}
function dsComboTextOf(obj){
  if(!obj||typeof obj!=='object') return '';
  const f=['label','comp','ref','src','url','title','extra','cap','quote','quote2','quote3','kidQuote','note'];
  let t='';
  for(const k of f){ if(typeof obj[k]==='string') t+=' '+obj[k]; }
  if(Array.isArray(obj.lines)) t+=' '+obj.lines.map(x=>String(x)).join(' ');
  if(obj.adult){ t+=' '+String(obj.adult.quote||'')+' '+(obj.adult.lines||[]).join(' '); }
  if(obj.child){ t+=' '+String(obj.child.quote||'')+' '+(obj.child.lines||[]).join(' '); }
  return t.toLowerCase();
}
function dsBaseWord(w){
  return String(w||'').toLowerCase()
    .replace(/\b(hydrochloride|fumarate|cilexetil|calcium|sodium|potassium|maleate|tartrate|succinate|dihydrate|monohydrate|besylate|mesylate)\b/g,'')
    .replace(/\s+/g,' ').trim();
}
function dsComboVerified(key, obj){
  const acts=dsActivesOfKey(key);
  if(!acts.length) return false;
  const k=dsActivesKey(acts);
  const V=window.VERIFIED_COMBO_ACTIVES||{};
  if(V[k]||V[key]) return true;
  // فحص آلي: نص المدخل نفسه لازم يسمّي كل مادة بالحرف
  const t=dsComboTextOf(obj);
  if(!t) return false;
  return acts.every(a=>{
    const full=String(a).toLowerCase(), base=dsBaseWord(a);
    return t.indexOf(full)>=0 || (base && t.indexOf(base)>=0);
  });
}
// ===== إيزيتيميب + روسوفاستاتين: الأقراص من Suvezen، الكبسولات من Lipocomb =====
(function(){try{
 var C=window.COMBO_CONC||{};
 ['ezetimibe|rosuvastatin|10/20','ezetimibe|rosuvastatin|10/40'].forEach(function(k){
   var e=C[k]; if(!e||e.byForm) return; C[k]={byForm:{'أقراص':e}};
 });
 var lip={label:'Lipocomb 20 mg/10 mg hard capsules',comp:'20 مجم روسوفاستاتين + 10 مجم إيزيتيميب',src:'SmPC 4.2 (HPRA / medicines.ie)',url:'https://medicines.ie/medicines/lipocomb-10-mg-10-mg-hard-capsules~A0000661/document/spc/025495/file?download=1',
  adult:{quote:'The recommended daily dose is one capsule of the given strength with or without food.',lines:['كبسولة واحدة يوميًا — بنفس تركيز العلاج اللي المريض كان متحكم عليه (rosuvastatin + ezetimibe منفصلين).','مش للبداية كعلاج أول — البدء أو تعديل الجرعة يتم بالمكونات المنفصلة.','مع موانع امتصاص أحماض الصفراء: خد الدواء قبلها بساعتين على الأقل أو بعدها بـ4 ساعات.','كبار السن فوق 70 سنة: بداية rosuvastatin 5 مجم.','كلى: بداية rosuvastatin 5 مجم في القصور المتوسط (تصفية الكرياتينين أقل من 60 مل/دقيقة).','كبد: مش موصى به في القصور المتوسط أو الشديد — ممنوع في مرض كبد نشط.']},
  child:{quote:'The safety and efficacy of Lipocomb in children below the age of 18 years have not yet been established.',lines:['أقل من 18 سنة: مفيش توصية بجرعة — السلامة والفاعلية لسه مش متأسسة.']},
  replace:true};
 var e2=C['ezetimibe|rosuvastatin|10/20'];
 if(e2&&e2.byForm){ e2.byForm['كبسولات']=lip; }
}catch(e){}})();
function dsComboConcFor(row){
  const C=window.COMBO_CONC||{};
  const k=dsComboKeyOf(row&&row.active);
  if(!k) return null;
  const st=dsConcKey(row);
  for(const key in C){
    const parts=key.split('|'); const s2=parts.pop();
    if(parts.join('|')!==k || (s2!=='*' && s2!==st)) continue;
    // كل المواد لازم تكون مسجّلة ومتأكد إن نشرة المصدر بتسمّيها — مش التركيز لوحده
    const acts=dsActivesOfKey(key);
    const itemActs=dsIngredientList(row&&row.active).slice().sort();
    const same=acts.length===itemActs.length && acts.slice().sort().every((x,idx)=>x===itemActs[idx]);
    const Vv=window.VERIFIED_COMBO_ACTIVES||{};
    if(!acts.length || !same || !(Vv[dsActivesKey(acts)]||Vv[key])){
      return {__blocked:true, why:'المصدر مش مسجّل أسماء المواد الفعالة بالحرف — مفيش كارت لحد ما نراجع النشرة.', acts:acts, itemActs:itemActs};
    }
    let dent=C[key];
    if(dent && dent.byForm){
      const fmb=String((row&&row.form)||'');
      let pickb=null;
      for(const fbk in dent.byForm){ if(fbk && fmb.indexOf(fbk)>=0){ pickb=dent.byForm[fbk]; break; } }
      if(!pickb) continue;
      dent=pickb;
    }
    if(dent && dent.concOk && dent.concOk.length){
      const nmc=(String((row&&row.en)||'')+' '+String((row&&(row.strength||row.st))||'')).toLowerCase();
      const rec=/([0-9]+(?:\.[0-9]+)?)\s*(%|mcg\/g|mg\/g|mg\/ml|mcg\/ml)/g;
      let mmc=null, badc=false;
      while((mmc=rec.exec(nmc))!==null){
        const tokc=(mmc[1]+mmc[2]).replace(/\s+/g,'');
        if(dent.concOk.indexOf(tokc)<0){ badc=true; break; }
      }
      if(badc) return {__blocked:true, why:'اسم الصنف فيه تركيز مختلف عن تركيز النشرة — راجع العلبة والنشرة قبل أي جرعة.', acts:acts, itemActs:itemActs};
    }
    if(dent && dent.forms && dent.forms.length){
      const fm=String((row&&row.form)||'');
      let okForm=false;
      for(const fx of dent.forms){ if(fx && fm.indexOf(fx)>=0){ okForm=true; break; } }
      if(!okForm) continue;
    }
    return dent;
  }
  return null;
}
function dsComboConcHtml(row){
  try{
    const d=dsComboConcFor(row);
    if(!d) return '';
    if(d.__blocked) return dsUnderReviewCard(row, d.why, null);
    if(d.table && DS.mode!=='child') return '';   // جدول الوزن←مل جدول أطفال — مكانه تاب الطفل

    const blk=(DS.mode==='child'? d.child : d.adult) || (d.lines? {quote:d.quote, lines:d.lines} : null);
    if(blk && blk.lines && blk.lines.length){
      const li=blk.lines.map(x=>'<li style="margin-bottom:3px;">'+esc(x)+'</li>').join('');
      return '<div style="margin-top:10px;padding-top:8px;border-top:1px dashed #ddd;">'+
        '<div style="font-size:13px;font-weight:800;color:var(--primary-dark);">'+(DS.mode==='child'?'التركيب ':'جرعة ')+esc(d.comp)+' — من نشرة نفس التركيب</div>'+
        (blk.quote? '<div class="ds-quote" style="margin-top:6px;">'+esc(blk.quote)+'</div>':'')+
        '<ul style="margin:6px 18px 0 0;padding:0;font-size:13px;line-height:1.7;">'+li+'</ul>'+
        '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(d.label)+' — '+esc(d.src)+' · <a href="'+esc(d.url)+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
        '</div>';
    }
    const n=d.w.length;
    let rowsHtml='';
    for(let i=0;i<n;i++){
      rowsHtml+='<tr><td style="padding:2px 6px;border-bottom:1px solid #eee;">'+esc(d.w[i])+'</td>'+
        '<td style="padding:2px 6px;border-bottom:1px solid #eee;text-align:center;">'+esc(d.c1[i])+'</td>'+
        '<td style="padding:2px 6px;border-bottom:1px solid #eee;text-align:center;">'+esc(d.c2[i])+'</td>'+
        '<td style="padding:2px 6px;border-bottom:1px solid #eee;text-align:center;">'+esc(d.c3[i])+'</td></tr>';
    }
    return '<div style="margin-top:10px;padding-top:8px;border-top:1px dashed #ddd;">'+
      '<div style="font-size:13px;font-weight:800;color:var(--primary-dark);">جدول الجرعة بالمللي حسب الوزن — تركيب '+esc(d.comp)+'</div>'+
      '<div class="ds-hint" style="margin-top:4px;">الجدول ده من نشرة '+esc(d.label)+' — نفس تركيب الصنف ده بالظبط، فمايتحطش على تركيب تاني.</div>'+
      '<div class="ds-ref" style="margin-top:6px;">'+d.bands.map(b=>'• '+esc(b)).join('<br>')+'</div>'+
      '<details style="margin-top:6px;"><summary style="cursor:pointer;font-size:12px;color:#1a6b4f;">افتح جدول الأوزان (كجم ← مل كل 12 ساعة)</summary>'+
      '<table style="margin-top:6px;font-size:12px;border-collapse:collapse;"><thead><tr>'+
      '<th style="padding:2px 6px;text-align:right;">الوزن</th><th style="padding:2px 6px;">25</th><th style="padding:2px 6px;">45</th><th style="padding:2px 6px;">70</th>'+
      '</tr></thead><tbody>'+rowsHtml+'</tbody></table></details>'+
      '<div class="ds-ref" style="margin-top:6px;">'+esc(d.max)+'</div>'+
      '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(d.label)+' — '+esc(d.src)+' · <a href="'+esc(d.url)+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '</div>';
  }catch(e){ return ''; }
}
const DS_VERIFIED_COMBO = new Set((()=>{ const C=window.COMBO_DOSE||{}; return Object.keys(C).filter(k=>C[k] && (C[k].adult||C[k].child)); })());
function dsComboHtml(row){
  const combo=dsComboFor(row.active);
  if(!combo) return null;
  if(combo.__blocked) return dsUnderReviewCard(row, combo.why, null);
  if(!DS_VERIFIED_COMBO.has(dsComboKeyOf(row.active))){
    return `<div class="ds-dose-big" style="font-size:15px;">منتج مركّب — نص المرجع</div>
      <div class="ds-quote" style="margin-top:6px;">${esc(String(combo.child&&combo.child.dose||'').slice(0,500))}</div>
      <div class="ds-ref">التركيبة دي لسه تحت المراجعة — مفيش حساب آلي. راجع النشرة.</div>`;
  }
  const note=`<div class="ds-hint" style="margin-top:6px;">الجرعة محسوبة على ${esc(combo.baseAr)} (${esc(combo.base)}) — مش على مجموع المادتين.</div>`;
  const srcBtn=(d)=>{
    let line;
    if(d.src==='openFDA'){
      const u=d.setid? 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid='+encodeURIComponent(d.setid) : '';
      line=`الجرعة منقولة من ملصق ${esc(d.brand||'المنتج المركّب')} على DailyMed/openFDA`+(u?` · <a href="${u}" target="_blank" rel="noopener">افتح الملصق</a>`:'');
    } else if(d.src==='WHO2010'){
      line=`الجرعة منقولة من WHO Model Formulary for Children 2010${dsPageTxt(d.page)} · <a href="${WHO_PDF}" target="_blank" rel="noopener">افتح المرجع (PDF)</a>`;
    } else {
      line=`الجرعة منقولة من WHO Model Formulary 2008${dsPageTxt(d.page)} · <a href="${(window.WHO_ADULT_SRC||{}).url||''}" target="_blank" rel="noopener">افتح المرجع (PDF)</a>`;
    }
    return `<div class="ds-src" style="margin-top:6px;">${line}</div>
    <button type="button" class="ds-srcbtn" id="dsSrcBtn">${DS.srcOpen?'▾':'▸'} عرض النص الكامل</button>
    <div class="ds-srcblock" id="dsSrcBlock" style="${DS.srcOpen?'':'display:none'}">
      <div class="ds-quote">${esc(d.full||d.dose)}</div>
      ${combo.setid? `<div class="ds-src" style="margin-top:6px;">تركيب الشراب من ملصق DailyMed/openFDA · <a href="https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${encodeURIComponent(combo.setid)}" target="_blank" rel="noopener">افتح الملصق</a></div>`:''}
      <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">حساب آلي — راجع النشرة</span></div>
    </div>`;
  };
  if(DS.mode==='adult'){
    const ad=combo.adult;
    if(ad.src==='openFDA'){
      return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار — مركب</div>
        <div class="ds-quote" style="margin-top:6px;">${esc(ad.dose)}</div>
        <div class="ds-hint" style="margin-top:6px;">الجرعة دي من نشرة المنتج المركّب نفسه (${esc(combo.label||'')}) — مش مجموع جرعات المكوّنات.</div>
        ${srcBtn(ad)}`;
    }
    const seg=String(ad.dose).match(/(ADULT[^;]*?(?:;|$))/i);
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار — ${esc(combo.baseAr)}</div>
      <div class="ds-quote" style="margin-top:6px;">${esc(seg? seg[1] : String(ad.dose).replace(/^\(?\s*\d+(\.\d+)*\s*(,\s*\d+(\.\d+)*\s*)*\)?\s*/,'').replace(/^\d+\.\d+\s+/,'').replace(/^[•·]\s*/,'').slice(0,320))}</div>
      ${note}${srcBtn(ad)}`;
  }
  if(!combo.child){
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — مركب</div>
      <div class="empty-state">جرعة الأطفال للمركّب ده مش متوفرة في المصادر الرسمية — راجع النشرة.</div>
      <div class="ds-ref">ممنوع نعرض جرعة الكبار على الأطفال${combo.adult? ' — جرعة الكبار موجودة في تبويب «كبير»':''}.</div>`;
  }
  const w=dsWeight();
  const ageM=dsAgeMonths();
  if(!w.kg) return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(combo.baseAr)}</div>
    <div class="empty-state">اكتب الوزن (أو السن) عشان نحسب الجرعة.</div>${note}${srcBtn(combo.child)}`;
  const ageY = ageM!==null? ageM/12 : null;
  const comp=dsComboStrengthBase(combo, row);
  const labelSrc=(d)=>`<button type="button" class="ds-srcbtn" id="dsSrcBtn">${DS.srcOpen?'▾':'▸'} المرجع والنص الأصلي</button>
    <div class="ds-srcblock" id="dsSrcBlock" style="${DS.srcOpen?'':'display:none'}">
      <div class="ds-src">الجرعة منقولة من ملصق الصنف على DailyMed/openFDA${d.brand? ' — '+esc(d.brand):''} · <a href="https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${encodeURIComponent(d.setid||'')}" target="_blank" rel="noopener">افتح الملصق</a></div>
      <div class="ds-quote">${esc(d.dose)}</div>
      <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">حساب آلي — راجع النشرة</span></div>
    </div>`;
  // 1) جرعة الوزن من ملصق الصنف (الأولوية الأولى)
  if(combo.childLabel && (ageY===null || ageY>=0.25) && w.kg>=4){
    const L=combo.childLabel;
    const lo=L.mgPerKgPerDay[0]*w.kg, hi=L.mgPerKgPerDay[1]*w.kg;
    const t=L.times||2;
    const loD=lo/t, hiD=hi/t;
    let volHtml='';
    if(comp && comp.liquid){
      const perMl=comp.base/5;
      const mlo=Math.round((loD/perMl)*10)/10, mhi=Math.round((hiD/perMl)*10)/10;
      volHtml=`<div class="ds-ml">${mlo===mhi? mlo : mlo+' – '+mhi} مل · ${t} مرات يوميًا </div><div class="ds-hint">الإجمالي: ${Math.round(lo*5/comp.base*10)/10}–${Math.round(hi*5/comp.base*10)/10} مل في اليوم</div>`;
    } else if(comp){
      volHtml=`<div class="ds-hint">الجرعة بالوحدة: ${Math.round(loD)}–${Math.round(hiD)} مجم ${esc(combo.base)} — قارنها بتركيز العلبة.</div>`;
    } else {
      const savedC=dsAmtGet(row)||{}; const cObj=savedC['__baseconc']||null; const conc=cObj? parseFloat(cObj.v):null;
      if(conc){
        const mlo=Math.round((loD*5/conc)*10)/10, mhi=Math.round((hiD*5/conc)*10)/10;
        volHtml=`<div class="ds-ml">${mlo===mhi? mlo : mlo+' – '+mhi} مل · ${t} مرات يوميًا </div>`;
      } else {
        volHtml=`<div class="ds-hint">تركيز ${esc(combo.baseAr)} مش مسجل في الكارت — اكتبه من العلبة:</div>
          <div style="display:flex;gap:6px;align-items:center;margin-top:6px;">
            <input class="ds-baseconc-in" type="number" inputmode="decimal" min="0" step="0.01" placeholder="مثال 400" style="width:110px;">
            <span style="font-size:12.5px;">مجم ${esc(combo.base)} في 5 مل</span>
            <button type="button" class="btn small" id="dsBaseConcSave">حفظ التركيز</button>
          </div>`;
      }
    }
    const alt = L.altMgPerKgPerDay? (()=>{
      const at=L.altTimes||3;
      const alo=L.altMgPerKgPerDay[0]*w.kg, ahi=L.altMgPerKgPerDay[1]*w.kg;
      const aloD=alo/at, ahiD=ahi/at;
      let mlTxt='';
      if(comp && comp.liquid){ const perMl=comp.base/5; const m1=Math.round((aloD/perMl)*10)/10, m2=Math.round((ahiD/perMl)*10)/10; mlTxt=` = ${m1}–${m2} مل كل جرعة`; }
      return `<div class="ds-hint" style="margin-top:6px;">بديل من نفس الملصق (كل 8 ساعات): ${L.altMgPerKgPerDay[0]}–${L.altMgPerKgPerDay[1]} مجم/كجم/يوم × ${w.kg} كجم = ${Math.round(alo)}–${Math.round(ahi)} مجم/يوم ÷ ${at} جرعات = ${Math.round(aloD)}–${Math.round(ahiD)} مجم كل 8 ساعات${mlTxt}.</div>`;
    })() : '';
    const perDayMl = (comp && comp.liquid)? (()=>{ const perMl=comp.base/5; const m1=Math.round((lo/perMl)*10)/10, m2=Math.round((hi/perMl)*10)/10; return ` = ${m1}–${m2} مل في اليوم`; })() : '';
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(combo.baseAr)}</div>
      <div class="dg-kv"><span>الوزن المستخدم</span><b>${w.kg} كجم ${w.est?'<span class="dg-diff">تقديري من السن</span>':''}</b></div>
      <div class="ds-hint" style="margin-top:8px;font-size:13px;"><b>1)</b> الأساس بالوزن: ${esc(L.mgPerKgPerDay[0]===L.mgPerKgPerDay[1]? String(L.mgPerKgPerDay[0]) : L.mgPerKgPerDay[0]+'–'+L.mgPerKgPerDay[1])} مجم/كجم/يوم × ${w.kg} كجم = <b>${Math.round(lo)}–${Math.round(hi)} مجم/يوم</b>${perDayMl}</div>
      <div class="ds-hint" style="font-size:13px;"><b>2)</b> التقسيم: ÷ ${t} جرعات = <b>${Math.round(loD)}–${Math.round(hiD)} مجم كل ${t===2?'12':'8'} ساعة</b></div>
      <div class="ds-hint" style="font-size:13px;"><b>3)</b> بالميللي: <b>${(function(){ if(!(comp&&comp.liquid)) return '—'; const perMl=comp.base/5; const m1=Math.round((loD/perMl)*10)/10, m2=Math.round((hiD/perMl)*10)/10; return m1===m2? m1+' مل كل جرعة' : m1+'–'+m2+' مل كل جرعة'; })()}</b> (تركيز ${comp&&comp.liquid? comp.base+' مجم في 5 مل':'غير معروف'})</div>
      <div class="ds-hint" style="margin-top:6px;">المصدر: <b>ملصق الصنف</b> — الأولوية على المرجع العام.</div>
      ${ageY===null? `<div class="ds-hint" style="color:#B8443A;">السن مش مدخل — حسبنا بجرعة الوزن من الملصق (تنطبق من 3 شهور وأكثر). لو المولود أقل من 3 شهور راجع المرجع العام.</div>`:''}
      ${alt}
      ${volHtml}
      ${note}
      <div class="dg-kv" style="margin-top:8px;"><span>جرعة المرجع العام (بالسن)</span><b style="font-weight:600;font-size:11.5px;">${esc(combo.child.dose.slice(0,80))}…</b></div>
      <div class="ds-ref">جرعة بالسن من المرجع العام — راجع نشرة الصنف قبل الاستخدام.</div>
      ${labelSrc(L)}`;
  }
  // 2) المرجع العام بالسن/الوزن
  let mgPerDose=null, times=null, basis='';
  if(combo.base==='amoxicillin'){
    if(ageY!==null && ageY<1){ mgPerDose=w.kg*20/3; times=3; basis='20 مجم/كجم/يوم ÷ 3 جرعات (تحت سنة)'; }
    else if(ageY!==null && ageY<6){ mgPerDose=125; times=3; basis='125 مجم كل 8 ساعات (1–6 سنين)'; }
    else if(ageY!==null){ mgPerDose=250; times=3; basis='250 مجم كل 8 ساعات (6–12 سنة وأكثر)'; }
  } else if(combo.base==='trimethoprim'){
    mgPerDose=w.kg*4; times=2; basis='4 مجم/كجم/جرعة مرتين يوميًا (أقصى 160 مجم)';
    if(mgPerDose>160) mgPerDose=160;
  }
  if(mgPerDose===null) return `<div class="empty-state">التركيبة دي محتاجة وزن أو سن — اكتبهم.</div>${note}${srcBtn(combo.child)}`;
  let volHtml='';
  if(comp && comp.liquid){
    const mgPerMl = comp.base/5;
    const ml = Math.round((mgPerDose/mgPerMl)*10)/10;
    volHtml=`<div class="ds-ml">${ml} مل · ${times} مرات يوميًا </div>`;
  } else if(comp && !comp.liquid){
    volHtml=`<div class="ds-hint">الجرعة بالقرص/الكيس: ${comp.base} مجم ${esc(combo.base)} في الوحدة — قارنها بالتركيز المكتوب على العلبة.</div>`;
  } else {
    const savedC=dsAmtGet(row)||{};
    const cObj=savedC['__baseconc']||null;
    const conc=cObj? parseFloat(cObj.v):null;
    if(conc){
      const ml=Math.round((mgPerDose*5/conc)*10)/10;
      volHtml=`<div class="ds-ml">${ml} مل · ${times} مرات يوميًا </div>`;
    } else {
      volHtml=`<div class="ds-hint">تركيز ${esc(combo.baseAr)} مش مسجل في الكارت — اكتبه من العلبة:</div>
        <div style="display:flex;gap:6px;align-items:center;margin-top:6px;">
          <input class="ds-baseconc-in" type="number" inputmode="decimal" min="0" step="0.01" placeholder="مثال 400" style="width:110px;">
          <span style="font-size:12.5px;">مجم ${esc(combo.base)} في 5 مل</span>
          <button type="button" class="btn small" id="dsBaseConcSave">حفظ التركيز</button>
        </div>`;
    }
  }
  return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(combo.baseAr)}</div>
    <div class="ds-dose-big">${Math.round(mgPerDose*10)/10} مجم <span>للجرعة</span></div>
    <div class="dg-kv"><span>الوزن المستخدم</span><b>${w.kg} كجم ${w.est?'<span class="dg-diff">تقديري من السن</span>':''}</b></div>
    <div class="dg-kv"><span>عدد المرات</span><b>${times} مرة يوميًا</b></div>
    <div class="ds-hint">${esc(basis)}</div>
    ${volHtml}
    ${note}
    <div class="ds-ref">جرعة بالسن من المرجع العام — راجع نشرة الصنف قبل الاستخدام.</div>
    ${srcBtn(combo.child)}`;
}
const DS_COMBO_LABEL_HOLD={'candesartan cilexetil+hydrochlorothiazide':1};
const DS_COMBO_LABEL_NAME_OK={'empagliflozin+linagliptin':/glyxambi\s*\(?\s*(10|25)\s*(?:mg)?\s*\/\s*5\s*(?:mg)?/i};
function dsComboLabelKeyOf(active){return String(active||'').toLowerCase().split('+').map(x=>x.trim()).sort().join('+');}
function dsComboLabelOk(row,cl){
  const k=dsComboLabelKeyOf(row.active);
  if(DS_COMBO_LABEL_HOLD[k]) return false;
  const re=DS_COMBO_LABEL_NAME_OK[k];
  if(re){ const nm=(String(row.en||'')+' '+String(row.strength||row.st||'')).replace(/\s+/g,' '); return re.test(nm); }
  return true;
}
function dsComboLabelFor(active){
  const L=window.COMBO_LABEL||{};
  const parts=String(active||'').toLowerCase().split('+').map(x=>x.trim()).sort();
  for(const k in L){
    const kp=k.toLowerCase().split('+').map(x=>x.trim()).sort();
    if(kp.length===parts.length && kp.every((x,i)=>x===parts[i])) return L[k];
  }
  return null;
}
function dsCompoundHtml(row){
  try{ const _ri=dsRefIngHtml(row); if(_ri) return _ri; }catch(e){}
  const D=window.ODS_DOSE||{};
  const raw=String(row.active||'').split('+').map(x=>x.trim()).filter(Boolean);
  const items=raw.map(name=>{
    const low=name.toLowerCase().replace(/\s+/g,' ').trim();
    let f=null;
    if(DS_ELEM_F[low]!==undefined) f=DS_ELEM_F[low];
    else { for(const k in DS_ELEM_F){ if(low.indexOf(k)===0){ f=DS_ELEM_F[k]; break; } } }
    let elBase;
    if(f!==null) elBase=low.replace(/\s+(carbonate|citrate|gluconate|lactate|oxide|sulfate|sulphate|phosphate|chloride|fumarate|bisglycinate|acetate|hydrochloride)$/,'').trim();
    else elBase=dsIngredientList(name)[0]||low;
    const k=DS_SUPP_ALIAS[elBase]||DS_SUPP_ALIAS[low]||elBase;
    return {b:name, el:elBase, f:f, s:(k&&D[k])?D[k]:null};
  });
  const suppN=items.filter(x=>x.s).length;
  const SD=(window.SUPP_DOSE||{});
  const _key=String(row.en||'').toLowerCase().replace(/\s+/g,' ').trim();
  const sd=SD[_key]||null;
  let cl=dsComboLabelFor(row.active);
  if(cl && !dsComboLabelOk(row,cl)) cl=null;
  const clBlock = cl? `<div class="ds-dose-big" style="font-size:17px;">الجرعة المعتادة (كبار)</div>
       <div class="ds-quote" style="margin-top:6px;">${esc(cl.dose)}</div>
       <div class="ds-src">النص منقول من ملصق الصنف على DailyMed/openFDA · <a href="https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${encodeURIComponent(cl.setid||'')}" target="_blank" rel="noopener">افتح الملصق</a></div>
       <div style="border-top:1px dashed var(--border);margin:10px 0 6px;"></div>` : '';
  const doseBlock = sd
    ? `<div class="ds-dose-big" style="font-size:17px;">الجرعة المعتادة</div>
       <div class="ds-dose-big">${esc(sd.dose)}</div>
       ${sd.conc? `<div class="ds-hint">التركيز: ${esc(sd.conc)}</div>`:''}
       <div class="ds-src">النص منقول من ${esc(sd.src||'نشرة المنتج')}${sd.link? ` · <a href="${esc(sd.link)}" target="_blank" rel="noopener">افتح المصدر</a>`:''}</div>`
    : `<div class="ds-dose-big" style="font-size:17px;">الجرعة</div>
       <div class="empty-state">الجرعة: راجع النشرة — مفيش جرعة معتادة مسجلة للصنف ده من مصدر رسمي.</div>`;
  const head=`${clBlock}${doseBlock}<div class="ds-dose-big" style="font-size:15px;margin-top:10px;">منتج مركّب — الجرعات دي لكل مكوّن على حدة، مش جرعة المنتج.</div>`;
  if(suppN>=2){
    const _am=dsAgeMonths();
    const saved=dsAmtGet(row);
    const amountsBlock=dsCompAmountsHtml(row, items);
    const lines=items.map(x=>{
      if(!x.s) return `<div class="dg-kv"><span dir="ltr">${esc(x.b)}</span><b style="color:#8a6d3b;">مش في المرجع</b></div>`;
      const rec=(x.s&&x.s.url)?dsAgePick(x.s.rec):null;
      return `<div class="dg-kv"><span dir="ltr">${esc(x.s.name||x.b)}</span><b dir="ltr" style="unicode-bidi:isolate;">${rec? esc(rec[1]) : 'حدد السن'}</b></div>`;
    }).join('');
    const links=items.filter(x=>x.s).map(x=>`<a href="${esc(x.s.url)}" target="_blank" rel="noopener">${esc(x.s.name||x.b)}</a>`).join(' · ');
    return head + `<div style="margin-top:8px;">${lines}</div>
      <div class="ds-hint">${_am===null? '<b>اختار السن عشان تشوف الاحتياجات اليومية من المصدر.</b> ':''}الاحتياجات اليومية الموصى بها (RDA) لكل مادة — دي مش جرعة المنتج ومش جرعة علاج، والمنتج نفسه مفيش له جرعة في المصادر. المصدر: NIH Office of Dietary Supplements.</div>
      <div style="margin-top:10px;border-top:1px dashed var(--border);padding-top:8px;">${(items.some(x=>!x.s)||saved) ? (saved? amountsBlock : `<div class="ds-ref">التركيب مش مسجل — أدخل تركيزات المواد الفعالة.</div>`+amountsBlock) : ''}</div>
      <button type="button" class="ds-srcbtn" id="dsSrcBtn">${DS.srcOpen?'▾':'▸'} المرجع والنص الأصلي</button>
      <div class="ds-srcblock" id="dsSrcBlock" style="${DS.srcOpen?'':'display:none'}">
        <div class="ds-src">المصدر: NIH Office of Dietary Supplements · ${links}</div>
        <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">حساب آلي — راجع النشرة</span></div>
      </div>`;
  }
  return head + `<div class="ds-ref">منتج مركّب — راجع النشرة.</div>
    <div class="ds-hint">المراجع اللي عندنا بتدي جرعة لكل مادة لوحدها؛ ممنوع نجمّع جرعات مكوّنات منتج مركّب أو نحسبها من دواء مشابه.</div>`;
}
function dsWireAmt(){
  const box=document.getElementById('dsResult'); if(!box) return;
  const sv=box.querySelector('#dsAmtSave');
  if(sv) sv.onclick=()=>{
    const obj={};
    box.querySelectorAll('.ds-amt-in').forEach(inp=>{
      const b=inp.dataset.b; const v=parseFloat(inp.value);
      if(!(v>0)) return;
      const sel=box.querySelector('.ds-amt-un[data-b="'+b.replace(/"/g,'\\"')+'"]');
      obj[b]={v:v, u:(sel? sel.value : 'mg')};
    });
    if(!Object.keys(obj).length) return;
    dsAmtSet(DS.row, obj); DS.amtEdit=false; dsAmtConfirm(DS.row); dsUpdate();
    dsAmtPush(DS.row, obj).then(ok=>{ if(!ok){ const b=document.getElementById('dsResult'); if(b){ const n=document.createElement('div'); n.className='ds-ref'; n.style.marginTop='6px'; n.textContent='مش اتحفظت على السيرفر — جرّب تاني.'; b.appendChild(n);} } });
  };
  const ok=box.querySelector('#dsAmtOk');
  if(ok) ok.onclick=()=>{ dsAmtConfirm(DS.row); DS.amtEdit=false; dsUpdate(); };
  const ed=box.querySelector('#dsAmtEdit');
  if(ed) ed.onclick=()=>{ DS.amtEdit=true; dsUpdate(); };
  const bs=box.querySelector('#dsBaseConcSave');
  if(bs) bs.onclick=()=>{
    const inp=box.querySelector('.ds-baseconc-in'); const v=parseFloat(inp?inp.value:0);
    if(!(v>0)) return;
    const cur=dsAmtGet(DS.row)||{}; cur['__baseconc']={v:v,u:'mg/5ml'};
    dsAmtSet(DS.row, cur); dsAmtConfirm(DS.row); dsUpdate();
    dsAmtPush(DS.row, cur).then(ok=>{ if(!ok){ const b2=document.getElementById('dsResult'); if(b2){ const n=document.createElement('div'); n.className='ds-ref'; n.style.marginTop='6px'; n.textContent='مش اتحفظ على السيرفر — جرّب تاني.'; b2.appendChild(n);} } });
  };
  const cs=box.querySelector('#dsConcSave');
  if(cs) cs.onclick=()=>{
    const inp=box.querySelector('.ds-conc-in'); const v=parseFloat(inp?inp.value:0);
    if(!(v>0)) return;
    const cur=dsAmtGet(DS.row)||{}; cur['__conc']={v:v,u:'mg/ml'};
    dsAmtSet(DS.row, cur); dsAmtConfirm(DS.row); dsUpdate();
    dsAmtPush(DS.row, cur).then(ok=>{ if(!ok){ const b=document.getElementById('dsResult'); if(b){ const n=document.createElement('div'); n.className='ds-ref'; n.style.marginTop='6px'; n.textContent='مش اتحفظ على السيرفر — جرّب تاني.'; b.appendChild(n);} } });
  };
}

// تسجيل أي بحث مطلعش جرعة — صامت تمامًا على الشاشة، وبيتحفظ في drug_amounts بمفتاح __miss__
function dsLogMiss(row, mode, kind){
  if(window.__DS_NOLOG) return;
  try{
    const q=String((typeof DS!=='undefined'&&DS.q)||'').trim().slice(0,80);
    const act=String((row&&row.active)||'').trim().slice(0,120);
    const name=String((row&&row.en)||q||'غير محدد').slice(0,80);
    const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50)||'unknown';
    const key='__'+(kind||'miss')+'__'+(mode||'child')+'__'+slug;
    let store={};
    try{ store=JSON.parse(localStorage.getItem('ds_miss')||'{}')||{}; }catch(e){ store={}; }
    const cur=store[key]||{q:q,active:act,mode:(mode||'child'),kind:(kind||'miss'),hits:0};
    cur.q=q; cur.active=act; cur.hits=(cur.hits||0)+1; cur.last=new Date().toISOString().slice(0,19);
    store[key]=cur;
    try{ localStorage.setItem('ds_miss',JSON.stringify(store)); }catch(e){}
    const _push=()=>fetch(DS_AMT_URL+'drug_amounts?on_conflict=drug_key',{
      method:'POST',
      headers:Object.assign(dsAmtHeaders('resolution=merge-duplicates,return=minimal'),{}),
      body:JSON.stringify([{drug_key:key,amounts:cur}])
    }).catch(()=>{});
    fetch(DS_AMT_URL+'drug_amounts?drug_key=eq.'+encodeURIComponent(key)+'&select=amounts',{headers:dsAmtHeaders()})
      .then(r=>r.ok?r.json():[])
      .then(rows=>{ try{ const prev=(rows&&rows[0]&&rows[0].amounts)||{};
        if(prev.status){ cur.status=prev.status; if(prev.note) cur.note=prev.note; if(prev.at) cur.at=prev.at; } }catch(e){} _push(); })
      .catch(()=>{ _push(); });
  }catch(e){}
}

// فتح حاسبة الجرعات على صنف محدد من كارت نتيجة البحث
window.dsOpenRow=function(i){
  try{
    const rows=(typeof DG_ROWS!=='undefined'&&DG_ROWS)?DG_ROWS:[];
    const r=rows[i]; if(!r) return false;
    const obj=(typeof r==='object' && !Array.isArray(r))? r : {i:i, en:r[0], ar:r[1], active:r[3], form:r[4], st:r[5]};
    DS.row=obj; DS.q=''; DS.prod=null; DS.srcOpen=false;
    try{ if(dsIsTopicalForm(obj)) DS.mode='adult'; else if(!DS.mode) DS.mode='child'; }catch(e){ if(!DS.mode) DS.mode='child'; }
    window.DG_DOSE_VIEW=true;
    if(typeof renderActiveTab==='function') renderActiveTab();
    // قاعدة (الأب 21 ديسمبر): أي صنف ملوش جرعة أطفال مسجّلة يفتح على تاب الكبار
    try{
      if(DS.mode==='child'){
        const el=document.getElementById('dsResult');
        const txt=el? String(el.innerText||'') : '';
        if(/لسه مش متحققين من جرعة أطفال|مالوش جرعة أطفال موثقة|مش متوفرة في المرجع/.test(txt)){
          DS.mode='adult';
          if(typeof renderActiveTab==='function') renderActiveTab();
        }
      }
    }catch(e){}
    dsScrollToCard();
    return true;
  }catch(e){ return false; }
};
function dsDoseAmbiguous(dose){
  const txt=String(dose||'').replace(/(?:maximum|max\.?|usual maximum|up to a maximum)[^.;]{0,90}/gi,' ');
  const re=/(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s*(mg|microgram|mcg|micrograms)\s*\/\s*kg/gi;
  const vals=new Set(); let m;
  while((m=re.exec(txt))){ vals.add(m[1]+'-'+(m[2]||'')); }
  return vals.size>1;
}
function dsPageTxt(p){
  const v=String(p==null?'':p).trim();
  if(!v || /^(undefined|null|NaN)$/i.test(v)) return '';
  return ' — صفحة '+v;
}
const DS_VERIFIED_CHILD = new Set(Object.keys(window.DS_CHILD_QA||{}));
function dsChildCfg(active){
  const C=window.DS_CHILD_QA||{};
  for(const b of dsIngredientList(active)){ const k=DS_SYN[b]||b; if(C[k]) return C[k]; if(C[b]) return C[b]; }
  return null;
}
const DS_VERIFIED_ADULT = new Set(['metformin','chlorphenamine','amlodipine','paracetamol','solifenacin','rosuvastatin','atorvastatin','pregabalin','empagliflozin'].concat(Object.keys(window.FDA_DOSE||{})).concat(Object.keys(window.ADULT_DOSE||{})).concat(Object.keys(window.ADULT_LABELS||{})));
function dsVerifiedChild(row){
  if(!dsChildCfg(row.active)) return false;
  const who=dsWhoFor(row.active);
  if(!who) return false;
  if(who.src==='openFDA' && !who.setid) return false;   // بلا setid/لينك = مش متحقق
  return true;
}
function dsVerifiedAdult(row){ return dsIngredientList(row.active).some(b=>DS_VERIFIED_ADULT.has(b)); }
function dsTextOnly(who, label){
  const src = who.src==='openFDA'
    ? `الجرعة منقولة من ملصق الدواء على DailyMed/openFDA · <a href="${esc(who.link||'')}" target="_blank" rel="noopener">افتح الملصق</a>`
    : `النص من WHO Model Formulary — ${dsPageTxt(who.page)} · <a href="${WHO_PDF}" target="_blank" rel="noopener">افتح المرجع (PDF)</a>`;
  return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
      <span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">تحت المراجعة</span>
      <span style="font-size:13px;font-weight:800;color:var(--primary-dark);">${esc(label)} — نص المرجع</span>
    </div>
    <div class="ds-quote" style="margin-top:6px;">${esc(String(who.dose||'').slice(0,600))}</div>
    <div class="ds-ref">المادة دي لسه تحت المراجعة — مفيش حساب آلي. راجع النشرة.</div>
    <div class="ds-src" style="margin-top:6px;">${src}</div>`;
}
function dsMatAgeIssue(row, ageMonths){
  if(ageMonths==null) return null;
  const c=dsChildCfg(row.active)||{};
  if(c.minAgeMonths==null && c.minAgeYears==null) return null;
  const min=c.minAgeMonths!=null? c.minAgeMonths : c.minAgeYears*12;
  if(ageMonths<min) return `المرجع بيحدد المادة دي من سن ${min>=12? (min/12)+' سنة' : min+' شهر'} وفوق — مفيش حساب آلي تحت السن ده. ${c.warn||''}`.trim();
  return null;
}
function dsFormAgeIssue(row, ageMonths){
  if(ageMonths==null) return null;
  const f=String(row.form||''), nm=String(row.en||'');
  const liquid=/شراب|معلق|نقط|محلول|قطرة فموية/i.test(f);
  const tablet=/أقراص|اقراص|قرص|كبسول/i.test(f+nm) || /(^|[^a-z])(tab|tabs|tablet|tablets|cap|caps|capsule|capsules)([^a-z]|$)/i.test(f+' '+nm);
  const supp=/لبوس|تحاميل/i.test(f);
  const er=/(مديد|retard|\bsr\b|\bs\.r\b|\bxr\b|\bx\.r\b|\ber\b|\be\.r\b|\bcr\b|\bc\.r\b|\bod\b|\bmr\b|\bxl\b|prolonged|l\.a\.|\bla\b|24\s*h|sustained|extended)/i.test(f+' '+nm);
  if(liquid) return null;
  if(supp) return null;
  if(tablet && ageMonths < 72) return er? 'الشكل ده أقراص مديدة الإفراج/مغلفة — مش مناسب للأطفال (راجع النشرة).' : 'أقراص/كبسولات مش مناسبة تحت 6 سنين — استخدم الشكل المناسب لنفس المادة لو متوفر (راجع النشرة).';
  if(er && ageMonths < 144) return 'الشكل مديد الإفراج/مغلف — مش مناسب للأطفال تحت 12 سنة (راجع النشرة).';
  return null;
}
// شكل مش فموي بشكل قاطع (لبوس/تحاميل/موضعي) — يمنع عرض جرعة فموية ثابتة
function dsFormNotOral(row){
  const f=String(row&&row.form||'').trim();
  const n=(String(row&&row.en||'')+' '+String(row&&row.ar||'')).toLowerCase();
  if(/فموي|oral/i.test(f)) return null;
  // نقط/قطرة فموية = شكل فموي مش موضعي
  if(/^(نقط|قطرة|قطرات)$/.test(f) && !/عين|اذن|أذن|أنف|انف|eye|ear|nasal|ophthalmic|\botic\b/i.test(f+' '+n)) return null;
  if(/oral (drops?|solution|suspension)/i.test(n) && !/eye|ear|ophthalmic|\botic\b|nasal/i.test(n)) return null;
  const L='\\u0621-\\u064A\\u0640\\u0660-\\u0669';
  const supp=new RegExp('(^|[^'+L+'])(لبوس|تحاميل|تحميلة|أقماع|اقماع)([^'+L+']|$)');
  if(supp.test(f+' '+n)||/suppositor/i.test(f+' '+n)) return f||'لبوس/تحاميل';
  if(/(^|[^a-z])(supp|supps)([^a-z]|$)/i.test(n)) return f||'لبوس/تحاميل';
  try{ const no=dsNonOralForm(row); if(no) return no; }catch(e){}
  return null;
}
// جهاز الشكل الصيدلي — أي كارت لازم يطابق جهاز الصنف (بخاخ ≠ نقط ≠ جهاز استنشاق ≠ نبولايزر)
function dsDeviceOf(row){
  const f=String(row&&row.form||'').toLowerCase();
  const n=String(row&&row.en||'').toLowerCase();
  const t=f+' '+n;
  if(/nebuli|nebulis|نبولايزر|أمبول|امبول|vial|ampoule|respirator solution|unit dose/i.test(t)) return 'nebuliser';
  if(/diskus|accuhaler|turbuhaler|ellipta|handihaler|rotacaps|inh\.?\s*caps|inhalation capsules/i.test(t)) return 'drypowder';
  if(/بخاخ أنف|بخاخ للأنف|nasal spray|nasal spray\/|nose spray/i.test(t)) return 'nasal-spray';
  if(/نقط أنف|نقط للأنف|nasal drop|nose drop|nasal drops/i.test(t)) return 'nasal-drops';
  if(/بخاخ|inhaler|aerosol|evohaler|mdi/i.test(t)) return 'inhaler';
  if(/أكياس|اكياس|sachet|sach\.|powder for oral solution/i.test(t)) return 'sachet';
  if(/لبوس|تحاميل|suppositor/i.test(t)) return 'suppository';
  if(/كريم|مرهم|جل|لوشن|دهان|cream|ointment|gel|lotion/i.test(t)) return 'topical';
  if(/نقط|قطرة|drops/i.test(t)) return 'drops';
  return 'other';
}
// نقط/قطرة/مرهم عين أو أنف أو أذن — ممنوع تعرض جرعة فموية مهما كان المصدر
function dsEyeMats(){
  if(window.__DS_EYE_MATS) return window.__DS_EYE_MATS;
  const s=new Set();
  try{
    const N=(typeof DG_ROWS!=='undefined'&&DG_ROWS)?DG_ROWS.length:0;
    for(let i=0;i<N;i++){
      let r; try{ r=dgRow(i); }catch(e){ continue; }
      const f=String(r.form||''), nm=(String(r.en||'')+' '+String(r.ar||'')).toLowerCase();
      const hit=/عين|أنف|انف|أذن|اذن|ophth|\botic\b|\beye\b|\bear\b|nasal/.test(f)
        || /(^|[^a-z])(ocu[a-z]*|opth[a-z]*|ophth[a-z]*|optic[a-z]*|ophthalm[a-z]*|eye|ear|otic|nasal|econopred|optipred|orchapred|salcodin|optiflox|ofloswix)([^a-z]|$)|pred forte|قطرة عين|قطرة للعين|نقط عين|قطرة أنف|قطرة أذن/.test(nm);
      if(!hit) continue;
      try{ for(const b of dsBaseActives(r.active)) s.add(DS_SYN[b]||b); }catch(e){}
    }
  }catch(e){}
  window.__DS_EYE_MATS=s; return s;
}
function dsEyeEarNoseForm(row){
  const f=String(row&&row.form||'').trim();
  const n=(String(row&&row.en||'')+' '+String(row&&row.ar||'')).toLowerCase();
  if(/فموي|oral (drops?|solution|suspension)|by mouth|عن طريق الفم/i.test(f+' '+n)) return null;
  const nameEye=/(^|[^a-z])(ocu[a-z]*|opth[a-z]*|ophth[a-z]*|optic[a-z]*|ophthalm[a-z]*|eye|ear|otic|nasal|econopred|optipred|orchapred|salcodin|optiflox|ofloswix)([^a-z]|$)|pred forte|قطرة عين|قطرة للعين|نقط عين|قطرة أنف|قطرة أذن|نقط أنف|نقط أذن/.test(n);
  const formEye=/عين|أنف|انف|أذن|اذن|ophth|\botic\b|\beye\b|\bear\b|nasal/.test(f);
  if(formEye||nameEye) return f||'قطرة عين/أنف/أذن';
  if(/^(نقط|قطرة|قطرات)$/.test(f)){
    let mats=[]; try{ mats=dsBaseActives(row.active).map(b=>DS_SYN[b]||b); }catch(e){}
    if(mats.length!==1) return null;   // مركب مجهول الشكل = مش هنفترض عين
    const S=dsEyeMats();
    if(S.has(mats[0])) return f;
  }
  return null;
}
function dsNonOralForm(row){
  const f=String(row.form||''), n=String(row.en||'')+' '+String(row.ar||'');
  if(/فموي|oral|عن طريق الفم/i.test(f)) return null;
  if(/محلول|لوشن|سبراي|سبراى|دهان|صبغة|جيل|ايمولجيل|إيمولجيل|topical|lotion|spray|solution|emulgel|gel/i.test(f)) return f;
  if(!f.trim()){
    if(/(gel|cream|ointment|eye|ear|ophthal|otic|nasal|suppositor|drop|شامبو|غسول|قطرة|كريم|مرهم|لبوس|تحاميل|جل)/i.test(n)) return 'شكل مش مسجل (الاسم موضعي)';
    return null;
  }
  if(/قطرة|نقط|لبوس|تحاميل|تحميلة|كريم|مرهم|جل|لوشن|شامبو|غسول|صابون|مرطب|بخاخ|سبراي/.test(f)) return f;
  if(/(eye|ear|ophthal|otic|nasal|rectal|vaginal|drop|ointment|cream|gel|lotion|shampoo)/i.test(f)) return f;
  if(/(قطرة|نقط|مرهم|كريم|لبوس)/.test(n) && /(عين|أذن|اذن|أنف|انف|شرجي)/.test(n)) return f||n;
  return null;
}
// إحصاء تغطية حقيقي على كل أصناف الكتالوج — بدون أي تسجيل misses (قراءة فقط).
// فحص ما-قبل-النشر: بيرجع {ok, counts, samples}. ok=false يعني ممنوع النشر.
// القاعدة: مادة مغطاة في وضع (كبار/أطفال) لازم ترجع كارت مش فاضي في نفس الوضع.
window.dsPrePublish=function(){
  const N=(typeof DG_ROWS!=='undefined'&&DG_ROWS)?DG_ROWS.length:0;
  if(!N) return {ok:false, error:'catalogue-not-loaded', counts:{}, samples:{}};
  const prevNoLog=window.__DS_NOLOG; window.__DS_NOLOG=true; const prevMode=DS.mode;
  const EMPTY=/مش متوفرة في المرجع|مفيش جرعة للكبار في المصادر|لسه مش متحققين من جرعة أطفال|مالوش جرعة أطفال موثقة|الشكل الصيدلي \([^)]*\) مش فموي/;
  const REVIEW=/تحت المراجعة/;
  const childMiss=[], adultMiss=[], ivOral=[], formM=[], review=[], eyeOral=[], devMis=[];
  for(let i=0;i<N;i++){
    let row; try{ row=dgRow(i); }catch(e){ continue; }
    const act=String(row.active||'').trim(); const parts=dsIngredientList(act); if(!parts.length) continue;
    let childCov=false, adultCov=false;
    try{
      if(parts.length>1){ const c=dsComboFor(act); if(c){ childCov=!!c.child; adultCov=!!c.adult; } }
      if(!childCov&&window.AWARE_RENDER){ try{ if(window.AWARE_RENDER.for(act,row.form)) childCov=true; }catch(e){} }
      if(!childCov&&dsWhoFor(act)) childCov=true;
      if(!childCov&&dsSuppFor(act)) childCov=true;
      if(!childCov){ const F=window.FDA_DOSE||{}; for(const bb of dsBaseActives(act)){ const k=DS_SYN[bb]||bb; if((F[k]&&F[k].child)||(F[bb]&&F[bb].child)){ childCov=true; break; } } }
      if(!childCov){ const BL=window.DS_CHILD_BLOCK||{}; for(const bb of dsBaseActives(act)){ if(BL[DS_SYN[bb]||bb]) childCov=true; } }
      if(!childCov){ const B=window.BNF_DOSE||{}; const raw=String(act||'').toLowerCase().trim(); if(B[raw]&&((B[raw].unit&&B[raw].unit.child)||B[raw].child||B[raw].ageDose)) childCov=true; }
      if(!childCov){ const B=window.BNF_DOSE||{}; for(const bb of dsBaseActives(act)){ const e=B[DS_SYN[bb]||bb]; if(e&&((e.unit&&e.unit.child)||e.child||e.ageDose)) childCov=true; } }
      if(!adultCov){ const ad=dsAdultFor(act); if(ad) adultCov=true; }
      if(!adultCov){ const B=window.BNF_DOSE||{}; const raw=String(act||'').toLowerCase().trim(); if(B[raw]&&B[raw].unit&&B[raw].unit.adult) adultCov=true; }
      if(!adultCov){ const B=window.BNF_DOSE||{}; for(const bb of dsBaseActives(act)){ const e=B[DS_SYN[bb]||bb]; if(e&&e.unit&&e.unit.adult) adultCov=true; } }
    }catch(e){}
    if(!childCov && !adultCov) continue;
    let hc='', ha='';
    if(childCov){ DS.mode='child'; try{ hc=dsResultHtml(row,dsWhoFor(act)); }catch(e){ hc='ERR'; } }
    if(adultCov){ DS.mode='adult'; try{ ha=dsResultHtml(row,null); }catch(e){ ha='ERR'; } }
    const nonOral=(()=>{ try{ return !!dsFormNotOral(row) || !!dsEyeEarNoseForm(row); }catch(e){ return false; } })();
    const routeNote=/مفيش جرعة حقن\/وريد/.test(hc);
    if(!nonOral){
      if(childCov && EMPTY.test(hc) && !routeNote) childMiss.push({i:i,en:row.en,active:act});
      if(adultCov && EMPTY.test(ha)) adultMiss.push({i:i,en:row.en,active:act});
    }
    if((REVIEW.test(hc)||REVIEW.test(ha))) review.push({i:i,en:row.en,active:act});
    if(dsIsInjectForm(row) && (EMPTY.test(hc)||EMPTY.test(ha)) && !routeNote) formM.push({i:i,en:row.en,active:act});
    try{
      const _dm=String(hc||'').match(/data-dev="([^"]+)"/) || String(ha||'').match(/data-dev="([^"]+)"/);
      if(_dm){ const _want=_dm[1]; let _got=''; try{ _got=dsDeviceOf(row); }catch(e){}
        if(_got!==_want) devMis.push({i:i,en:row.en,active:act,src:_want,item:_got}); }
    }catch(e){}
    try{
      if(dsEyeEarNoseForm(row)){
        const _strip=(h)=>{ let hh=String(h||''); let g=0;
          while(hh.indexOf('<div class="ds-quote"')>=0 && g++<50){ const a=hh.indexOf('<div class="ds-quote"'); const b=hh.indexOf('</div>',a); if(b<0) break; hh=hh.slice(0,a)+hh.slice(b+6); }
          return hh.replace(/<[^>]+>/g,' '); };
        const _t=_strip(hc)+' '+_strip(ha);
        if(/\d\s*(مجم|ميكروجرام|mg\b|مل\b|ml\b)/i.test(_t) || /عن طريق الفم|by mouth/i.test(_t)) eyeOral.push({i:i,en:row.en,active:act});
      }
    }catch(e){}
    if(dsIsInjectForm(row)){
      const aw=(()=>{ try{ return window.AWARE_RENDER&&window.AWARE_RENDER.for(act,row.form); }catch(e){ return null; } })();
      if(aw && !/iv|im/i.test(String(aw.form||'')) && !/مفيش جرعة حقن\/وريد/.test(hc)) ivOral.push({i:i,en:row.en,active:act});
    }
  }
  DS.mode=prevMode||'child'; window.__DS_NOLOG=prevNoLog;
  const loading=!window.DRUG_DESC_EXTRA;
  const counts={childEmpty:childMiss.length, adultEmpty:adultMiss.length, ivOral:ivOral.length, injectNoDose:formM.length, eyeOral:eyeOral.length, deviceMismatch:devMis.length, review:review.length, loading:loading?1:0};
  return {ok:!(counts.childEmpty||counts.adultEmpty||counts.ivOral||counts.injectNoDose||counts.eyeOral||counts.deviceMismatch||counts.loading), counts:counts,
    samples:{childEmpty:childMiss.slice(0,12), adultEmpty:adultMiss.slice(0,12), ivOral:ivOral.slice(0,12), injectNoDose:formM.slice(0,12), eyeOral:eyeOral.slice(0,12), deviceMismatch:devMis.slice(0,12)}};
};
window.dsCoverage=function(){
  const N=(typeof DG_ROWS!=='undefined')?DG_ROWS.length:0;
  const st={total:N, child:0, adult:0, both:0, nonDrug:0, textOnly:0, none:0, noActive:0, noForm:0};
  const NONDRUG=/كريم|مرهم|جل|لوشن|شامبو|غسول|صابون|مرطب|محلول ملح|قطن|شاش|رباط|سرنج|محقن|كمامة|كحول|مطهر|معطر|مكمل|فيتامين|drops|syringe|gauze|cotton|bandage|mask|soap|shampoo|lotion|cream|ointment|gel|spray/i;
  for(let i=0;i<N;i++){
    let row; try{ row=dgRow(i); }catch(e){ continue; }
    const act=String(row.active||'').trim();
    const parts=dsIngredientList(act);
    if(!parts.length){
      st.noActive++;
      const txt=(String(row.form||'')+' '+String(row.en||'')).toLowerCase();
      let _nd=false; try{ _nd=dsIsNonDrug(row); }catch(e){ _nd=NONDRUG.test(txt); }
      if(_nd) st.nonDrug++;
      continue;
    }
    if(!String(row.form||'').trim()) st.noForm++;
    let child=false, adult=false, textOnly=false;
    try{
      if(parts.length>1){ const c=dsComboFor(act); if(c){ child=!!c.child; adult=!!c.adult; } }
      if(!child && window.AWARE_RENDER){ try{ if(window.AWARE_RENDER.for(act, row.form)) child=true; }catch(e){} }
      const who=dsWhoFor(act);
      if(!child && who) child=true;
      if(!child && dsSuppFor(act)) child=true;
      if(!child){ const F=window.FDA_DOSE||{}; for(const b of dsBaseActives(act)){ const k=DS_SYN[b]||b; if((F[k]&&F[k].child)||(F[b]&&F[b].child)){ child=true; break; } } }
      if(!child){ const B=window.BNF_DOSE||{}; const raw=String(act||'').toLowerCase().trim(); const e0=B[raw]; if(e0&&((e0.unit&&e0.unit.child)||e0.child||e0.ageDose)) child=true; }
      if(!child){ const B=window.BNF_DOSE||{}; for(const b of dsBaseActives(act)){ const k=DS_SYN[b]||b; const e=B[k]; if(e&&((e.unit&&e.unit.child)||e.child||e.ageDose)){ child=true; break; } } }
      if(!child){ const BL=window.DS_CHILD_BLOCK||{}; for(const b of dsBaseActives(act)){ if(BL[DS_SYN[b]||b]){ child=true; break; } } }
      if(!adult && parts.length>1){ const c=dsComboFor(act); adult=!!(c&&c.adult); }
      if(!adult){ const ad=dsAdultFor(act); if(ad) adult=true; }
      if(!adult){ const B=window.BNF_DOSE||{}; const raw=String(act||'').toLowerCase().trim(); if(B[raw]&&B[raw].unit&&B[raw].unit.adult) adult=true; }
      if(!adult){ const B=window.BNF_DOSE||{}; for(const b of dsBaseActives(act)){ const e=B[DS_SYN[b]||b]; if(e&&e.unit&&e.unit.adult){ adult=true; break; } } }
      if(!adult){ const IV=window.IV_DOSE||{}; for(const b of dsBaseActives(act)){ if(IV[DS_SYN[b]||b]){ adult=true; break; } } }
      if(!child && !adult) textOnly=true;
    }catch(e){}
    if(child) st.child++;
    if(adult) st.adult++;
    if(child&&adult) st.both++;
    if(!child && !adult) st.none++;
    if(textOnly) st.textOnly++;
  }
  st.coveredAny = st.child + st.adult - st.both;
  st.coveredWithNonDrug = st.coveredAny + st.nonDrug;
  st.pctCovered = N? Math.round(st.coveredAny*1000/N)/10 : 0;
  st.pctWithNonDrug = N? Math.round(st.coveredWithNonDrug*1000/N)/10 : 0;
  return st;
};
function dsBnfHtml(row, B){
  const c=B.child||{};
  const kg=dsWeight().kg;
  const pct=(st)=>{ const m=String(st||'').match(/(\d+(?:\.\d+)?)\s*%/); return m? parseFloat(m[1])*10 : null; };
  let concs=[];
  try{ for(const pr of dsLiquids(row.active)){ const v=pct(pr.st); if(v) concs.push({st:pr.st, mgPerMl:v, en:pr.en}); } }catch(e){}
  if(!concs.length){ concs=[{st:'5 %',mgPerMl:50,en:''},{st:'7.5 %',mgPerMl:75,en:''},{st:'10 %',mgPerMl:100,en:''}]; }
  const seen={}; concs=concs.filter(x=>{ const k=Math.round(x.mgPerMl*100)/100; if(seen[k]) return false; seen[k]=1; return true; }).sort((a,b)=>a.mgPerMl-b.mgPerMl);
  const capMg=(()=>{ const m=String(c.maxPerDose||'').match(/(\d+(?:\.\d+)?)\s*(g|mg)/i); if(!m) return null; return /g/i.test(m[2])? parseFloat(m[1])*1000 : parseFloat(m[1]); })();
  const src=`<div class="ds-src" style="margin-top:8px;">الجرعة والسقف منقولين حرفيًا من ${esc(c.src||'')} — ${esc(c.ind||'')} · <a href="${c.url||'#'}" target="_blank" rel="noopener">افتح الصفحة</a></div>
    <div class="ds-quote">${esc(c.quote||'')}</div>${c.note? `<div class="ds-ref">${esc(c.note)}</div>`:''}
    <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">حساب آلي — راجع النشرة</span></div>`;
  const head=`<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(B.en||row.active||'')}</div>
    <div class="dg-kv"><span>الفئة العمرية</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(c.ageRange||'')}</b></div>
    <div class="dg-kv"><span>الجرعة في المرجع</span><b dir="ltr" style="unicode-bidi:isolate;">${c.mgKgDose[0]}–${c.mgKgDose[1]} mg/kg</b></div>
    ${capMg? `<div class="dg-kv"><span>أقصى جرعة للجرعة الواحدة</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(c.maxPerDose)}</b></div>`:''}
    <div class="dg-kv"><span>التكرار</span><b>${esc(c.freq||'')}</b></div>`;
  const ageM=(typeof dsAgeMonths==='function')? dsAgeMonths() : null;
  const ageY=(ageM!==null)? ageM/12 : null;
  // بوابة سن: أقل من 12 سنة = حساب بالوزن · 12–17 = جرعة ثابتة من نفس المرجع · فوق 17 = تحت المراجعة
  if(ageY!==null && ageY>=17.5){
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة — ${esc(B.en||row.active||'')}</div>
      <div style="display:flex;align-items:center;gap:8px;margin:6px 0 8px;">
        <span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">تحت المراجعة</span>
      </div>
      <div class="empty-state">المرجع اللي عندنا (${esc(c.src||'')}) بيغطي الأطفال لحد 17 سنة بس — مفيش جرعة مسجلة فوق كده.</div>`+src;
  }
  const teen=(ageY!==null && ageY>=12 && c.teen);
  if(teen){
    const f=c.teen.fixed, mid=Math.round((f[0]+f[1])/2);
    const rows=concs.map(x=>{
      const ml1=Math.round((f[0]/x.mgPerMl)*10)/10, ml2=Math.round((f[1]/x.mgPerMl)*10)/10, mlm=Math.round((mid/x.mgPerMl)*10)/10;
      return `<div style="border:1px solid var(--border);border-radius:10px;padding:8px 10px;margin:8px 0;">
        <div class="dg-kv" style="margin:0;"><span>تركيز ${esc(x.st)}</span><b dir="ltr" style="unicode-bidi:isolate;">${x.mgPerMl} مجم/مل</b></div>
        <div class="ds-ml" style="margin-top:4px;"><span dir="ltr" style="unicode-bidi:isolate;">${mlm}</span> مل · مرة واحدة</div>
        <div class="ds-ml-sub" style="font-size:12px;color:var(--muted);font-weight:700;margin-top:2px;">متوسط المدى (${f[0]/1000}–${f[1]/1000} جم) — المرجع أعطى جرعة ثابتة ${f[0]/1000}–${f[1]/1000} جم للفئة ${esc(c.teen.ageRange||'12–17 سنة')} · الجرعة ${mid} مجم</div>
      </div>`;
    }).join('');
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(B.en||row.active||'')}</div>
      <div class="dg-kv"><span>الفئة العمرية</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(c.teen.ageRange||'Child 12–17 years')}</b></div>
      <div class="dg-kv"><span>الجرعة في المرجع</span><b dir="ltr" style="unicode-bidi:isolate;">${c.teen.fixed[0]/1000}–${c.teen.fixed[1]/1000} g</b></div>
      <div class="dg-kv"><span>التكرار</span><b>${esc(c.freq||'')}</b></div>
      <div class="ds-hint" style="margin-top:6px;">الجرعة في الفئة دي ثابتة (مش بالوزن) — نفس الجرعة بالمجم بتطلع مللي مختلف حسب التركيز:</div>
      ${rows}
      <div class="ds-src" style="margin-top:8px;">الجرعة منقولة حرفيًا من ${esc(c.src||'')} · <a href="${c.url||'#'}" target="_blank" rel="noopener">افتح الصفحة</a></div>
      <div class="ds-quote">${esc(c.teen.quote||'')}</div>
      <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">حساب آلي — راجع النشرة</span></div>`;
  }
  if(!kg) return head+`<div class="empty-state">اكتب الوزن (أو السن) عشان نحسب الجرعة.</div>`+src;
  let lo=c.mgKgDose[0]*kg, hi=c.mgKgDose[1]*kg;
  let cappedByCap=false;
  if(capMg){ if(hi>capMg) cappedByCap=true; lo=Math.min(lo,capMg); hi=Math.min(hi,capMg); }
  const rows=concs.map(x=>{
    const mlo=Math.round((lo/x.mgPerMl)*10)/10, mhi=Math.round((hi/x.mgPerMl)*10)/10;
    const midMg=Math.round((lo+hi)/2), midMl=Math.round((midMg/x.mgPerMl)*10)/10;
    const big=c.midpoint? `<span dir="ltr" style="unicode-bidi:isolate;">${midMl}</span> مل`
      : (mlo===mhi? `<span dir="ltr" style="unicode-bidi:isolate;">${mlo}</span> مل` : `من <span dir="ltr" style="unicode-bidi:isolate;">${mlo}</span> إلى <span dir="ltr" style="unicode-bidi:isolate;">${mhi}</span> مل`);
    return `<div style="border:1px solid var(--border);border-radius:10px;padding:8px 10px;margin:8px 0;">
      <div class="dg-kv" style="margin:0;"><span>تركيز ${esc(x.st)}</span><b dir="ltr" style="unicode-bidi:isolate;">${x.mgPerMl} مجم/مل</b></div>
      <div class="ds-ml" style="margin-top:4px;">${big} · مرة واحدة</div>
      <div class="ds-ml-sub" style="font-size:12px;color:var(--muted);font-weight:700;margin-top:2px;">${c.midpoint? (cappedByCap? `السقف ${Math.round(capMg)} مجم — المدى المحسوب من الوزن اتقص عند السقف (المرجع ${c.mgKgDose[0]}–${c.mgKgDose[1]} مجم/كجم)` : `متوسط المدى (${Math.round(lo)}–${Math.round(hi)} مجم) — المرجع أعطى مدى ${c.mgKgDose[0]}–${c.mgKgDose[1]} مجم/كجم · الجرعة ${midMg} مجم`) : esc((x.en||'')+' — '+Math.round(lo)+'–'+Math.round(hi)+' مجم')}</div>
    </div>`;
  }).join('');
  return head+`<div class="ds-hint" style="margin-top:6px;">الوزن ${kg} كجم — نفس الجرعة بالمجم بتطلع مللي مختلف حسب التركيز:</div>`+rows+src;
}
const DS_NONDRUG_RE=/كريم|مرهم|جل|لوشن|شامبو|غسول|صابون|مرطب|محلول ملح|قطن|شاش|رباط|سرنج|محقن|كمامة|كحول|مطهر|معطر|واقي شمس|sun protection|syringe|gauze|cotton|bandage|mask|soap|shampoo|lotion|cream|ointment|gel\b|spray|moistur/i;
// كلمات تجميلية/مستلزمات — كلمات كاملة بس (مش جوه اسم دواء) + منع أي إشارة دوائية في الاسم
const DS_COS_FORM_EN=new Set('serum cream creme shampoo conditioner lotion cleanser toner balm mist mask soap foam deodorant sunscreen spf wipes wipe diaper diapers brush toothpaste'.split(' '));
const DS_COS_FORM_AR=new Set('سيرم سيروم كريم شامبو بلسم لوشن غسول تونر ماسك صابون رغوة مزيل واقي مناديل منديل حفاض حفاضات فرشاة معجون'.split(' '));
const DS_DRUGFORMS=new Set('tablet tablets tab tabs capsule capsules cap caps syrup syr suspension susp ampoule ampoules amp amps vial vials suppository suppositories supp supps sachet sachets sach injection infusion inhaler nebule أقراص اقراص كبسولات كبسولة شراب معلق أمبول امبول فيال لبوس تحاميل أكياس اكياس حقن استنشاق'.split(' '));
function dsCosmeticHit(row){
  const en=String(row&&row.en||'').toLowerCase(), ar=String(row&&row.ar||'');
  const lw=en.replace(/[^a-z0-9]+/g,' ').split(' ').filter(Boolean);
  const at=ar.replace(/[^\u0621-\u064A\u0640]+/g,' ').split(' ').filter(Boolean);
  const hits=lw.filter(t=>DS_COS_FORM_EN.has(t)).concat(at.filter(t=>DS_COS_FORM_AR.has(t)));
  return hits;
}
function dsIsCosmeticOnly(row){
  const hits=dsCosmeticHit(row);
  if(!hits.length) return false;
  const en=String(row&&row.en||'').toLowerCase();
  const lw=en.replace(/[^a-z0-9]+/g,' ').split(' ').filter(Boolean);
  const at=String(row&&row.ar||'').replace(/[^\u0621-\u064A\u0640]+/g,' ').split(' ').filter(Boolean);
  if(lw.some(t=>DS_DRUGFORMS.has(t)) || at.some(t=>DS_DRUGFORMS.has(t))) return false;
  if(/\d+([.,]\d+)?\s*(mg|mcg|gm|iu|units?)\b/i.test(en)) return false;
  if(/\d+\s*mg\s*\//i.test(en)) return false;
  return true;
}
function dsIsNonDrug(row){
  if(dsIngredientList(row&&row.active).length) return false;
  const txt=(String(row&&row.form||'')+' '+String(row&&row.en||'')+' '+String(row&&row.ar||'')).toLowerCase();
  if(DS_NONDRUG_RE.test(txt)) return true;
  try{ if(dsIsCosmeticOnly(row)) return true; }catch(e){}
  return false;
}
const DS_QUASI_RE=/urea|يوريا|salicylic|ساليسيل|retinol|ريتينول|collagen|كولاجين|ascorbic|vitamin\s?c\b|فيتامين\s?سي|arbutin|niacinamide|nicotinamide|hyaluronic|هيالورون|glycolic|lactic\s?acid|a\.h\.a\b/i;
function dsQuasiHit(row){
  const t=String(row&&row.en||'')+' '+String(row&&row.ar||'')+' '+String(row&&row.active||'');
  return DS_QUASI_RE.test(t);
}
function dsCosmeticOnlyHtml(row){
  const _f=String(row&&row.form||'').trim();
  return `<div class="ds-dose-big" style="font-size:17px;">مستحضر تجميلي — مالوش جرعة دوائية</div>
    <div style="display:flex;align-items:center;gap:8px;margin:6px 0 8px;">
      <span style="background:#EEF3F1;color:#1f6b57;font-size:11.5px;font-weight:800;border-radius:12px;padding:3px 10px;">مالوش جرعة دوائية</span>
    </div>
    <div class="empty-state">الصنف ده مستحضر تجميلي${_f? ' ('+esc(_f)+')':''} — مالوش جرعة دوائية نحسبها.</div>
    <div class="ds-ref">مستحضر تجميلي — مالوش جرعة دوائية، راجع النشرة. الكارت ده مش جرعة.</div>`;
}
function dsNonDrugHtml(row){
  if(dsQuasiHit(row)) return dsCosmeticOnlyHtml(row);
  return `<div class="ds-dose-big" style="font-size:17px;">مش مستحضر دوائي</div>
    <div style="display:flex;align-items:center;gap:8px;margin:6px 0 8px;">
      <span style="background:#EEF3F1;color:#1f6b57;font-size:11.5px;font-weight:800;border-radius:12px;padding:3px 10px;">مفيش مادة فعالة مسجلة</span>
    </div>
    <div class="empty-state">الصنف ده مستلزم/مستحضر تجميلي (${esc(row.form||'شكل غير محدد')}) — مفيش جرعة دوائية ليه.</div>
    <div class="ds-ref">الشكل المسجل: ${esc(row.form||'غير محدد')} · المادة الفعالة غير محددة في الكتالوج.</div>`;
}
function dsNoActiveHtml(row){
  if(dsQuasiHit(row)) return dsCosmeticOnlyHtml(row);
  const _f=String(row&&row.form||'').trim();
  const _en=String(row&&row.en||'');
  const _sup=/vitamin|فيتامين|omega|أوميجا|اوميجا|iron|حديد|zinc|زنك|calcium|كالسيوم|magnesium|ماغنسيوم|collagen|كولاجين|probiotic|lacto|بروبيوتيك|amino|أمينو|امينو|protein|بروتين|arginine|citrulline|coenzyme|coq\s?10|multivitamin|mineral|معادن|folic|فوليك|biotin|silymarin|glucosamine|chondroitin|spirulina|bee|pollen|antioxidant|lycopene|resveratrol|glutathione|taurine|carnitine|creatine|prebiotic|yeast|خميرة|lutein|inositol|choline|berberine|ashwagandha|maca|garlic|ثوم|honey|عسل|herbs|أعشاب|اعشاب|nad\+|vita\s?d|ginkgo/i;
  const _drug=/\d+(?:[.,]\d+)?\s*(mg|mcg|µg|iu)\b/i.test(_en) && !_sup.test(_en);
  if(_drug){
    return `<div class="ds-dose-big" style="font-size:17px;">المادة الفعالة مش مسجّلة</div>
    <div style="display:flex;align-items:center;gap:8px;margin:6px 0 8px;">
      <span style="background:#FDF0E6;color:#8A4B12;font-size:11.5px;font-weight:800;border-radius:12px;padding:3px 10px;">دواء — المادة الفعالة مش مسجّلة في الكتالوج</span>
    </div>
    <div class="empty-state">اسم الصنف فيه تركيز${_f? ' ('+esc(_f)+')' : ''}، والكتالوج مسجّل الشكل بس مش المادة الفعالة — فمفيش جرعة نقدر نحسبها. المادة الفعالة محتاجة تتسجّل الأول. لو الصنف مكمّل مش دواء، فمفيش جرعة مرجعية أصلًا والقرار للصيدلي.</div>
    <div class="ds-ref">راجع النشرة — الكارت ده مش جرعة.</div>`;
  }
  return `<div class="ds-dose-big" style="font-size:17px;">مفيش مادة فعالة مسجّلة</div>
    <div style="display:flex;align-items:center;gap:8px;margin:6px 0 8px;">
      <span style="background:#EEF3F1;color:#1f6b57;font-size:11.5px;font-weight:800;border-radius:12px;padding:3px 10px;">مكمّل غذائي/مستحضر</span>
    </div>
    <div class="empty-state">الكتالوج مش مسجّل مادة فعالة للصنف ده${_f? ' ('+esc(_f)+')' : ''}، فمفيش جرعة مرجعية نقدر نحسبها — القرار للصيدلي. لو الصنف دواء فعلًا، المادة الفعالة محتاجة تتسجّل الأول.</div>
    <div class="ds-ref">راجع النشرة أو العلبة — الكارت ده مش جرعة.</div>`;
}
function dsUnitHtml(row, B){
  // حارس العلامة: مرجع بيخص براند معيّن مينفعش يظهر على مستحضر تاني من نفس المادة (Luivac على مرجع Broncho-Vaxom)
  try{
    if(B && /bacterial lysate/i.test(String(B.en||'')) && !/broncho/i.test(String(row.en||'')+' '+String(row.ar||''))){
      return `<div class="ds-dose-big" style="font-size:17px;">الجرعة — ${esc(row.activeRaw||row.active||'')}</div>
        <div class="empty-state">المرجع المتاح عندنا بيخص Broncho-Vaxom — مش الصنف ده (المستحضر/التركيز مختلف).</div>
        <div class="ds-ref">مفيش جرعة معروضة للصنف ده — راجع النشرة.</div>`;
    }
  }catch(e){}
  const c=(DS.mode==='adult')? B.unit.adult : B.unit.child;
  if(!c) return null;
  const other=(DS.mode==='adult')? B.unit.child : B.unit.adult;
  return `<div class="ds-dose-big" style="font-size:17px;">الجرعة — ${esc(B.en||row.active||'')}</div>
    <div class="dg-kv"><span>الفئة</span><b>${esc(c.age||'')}</b></div>
    <div class="ds-hint" style="margin-top:8px;font-weight:700;">ملخص عربي: ${esc(c.text)}</div>
    ${other? `<div class="ds-ref">الفئة التانية (${esc(other.age)}): ${esc(other.text)} — بدّل التبويب فوق.</div>`:''}
    <div class="ds-src" style="margin-top:8px;">الجرعة منقولة حرفيًا من ${esc(c.src||'')} · <a href="${c.url||'#'}" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>
    <div class="ds-quote">${esc(c.quote||'')}</div>
    <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">${esc(c.foot||'جرعة ثابتة (مش بالوزن) — راجع النشرة')}</span></div>`;
}
function dsAgeDoseHtml(row, B){
  const c=B.ageDose||{};
  const ageM=(typeof dsAgeMonths==='function')? dsAgeMonths() : null;
  const ageY=(ageM!==null)? ageM/12 : null;
  const link=c.setid? ('https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid='+encodeURIComponent(c.setid)) : (c.url||'');
  const src=`<div class="ds-src" style="margin-top:8px;">الجرعة منقولة حرفيًا من ${esc(c.src||'')}${link? ' · <a href="'+link+'" target="_blank" rel="noopener">افتح الملصق</a>':''}</div>
    <div class="ds-quote">${esc(c.quote||'')}</div><div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>`;
  if(ageY===null) return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(B.en||'')}</div>
    <div class="empty-state">اكتب السن عشان نختار الجرعة الصح من جدول الملصق.</div>`+src;
  if(ageY < (c.minAge||0)) return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(B.en||'')}</div>
    <div class="empty-state">الملصق مش معتمد للسن ده (أقل من ${c.minAge} سنة).</div>`+src;
  const band=(c.bands||[]).find(b=>ageY>=b.minY && ageY<=b.maxY);
  if(!band) return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(B.en||'')}</div><div class="empty-state">السن خارج الفئات المسجلة في الملصق.</div>`+src;
  const st=String(row.st||row.strength||'');
  const m=st.match(/(\d+(?:\.\d+)?)\s*mg/i);
  const have=m? parseFloat(m[1]) : null;
  const mismatch=(have!==null && have>band.mg);
  if(mismatch){
    return `<div class="ds-dose-big" style="font-size:17px;">الشكل مش مناسب للسن</div>
      <div class="dg-kv"><span>السن</span><b>${Math.round(ageY*10)/10} سنة</b></div>
      <div class="dg-kv"><span>الجرعة في الملصق للسن ده</span><b dir="ltr" style="unicode-bidi:isolate;">${band.formEn} (${band.mg} mg)</b></div>
      <div class="dg-kv"><span>التركيز المتاح في الصنف ده</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(st)}</b></div>
      <div class="empty-state" style="margin-top:6px;">التركيز اللي في الصنف ده (${have} مجم) أعلى من جرعة السن ده — استخدم ${esc(band.formAr)}.</div>`+src;
  }
  return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(B.en||'')}</div>
    <div class="dg-kv"><span>السن</span><b>${Math.round(ageY*10)/10} سنة</b></div>
    <div class="dg-kv"><span>الجرعة في الملصق</span><b dir="ltr" style="unicode-bidi:isolate;">${band.formEn} (${band.mg} mg)</b></div>
    <div class="ds-ml" style="margin-top:4px;"><span dir="ltr" style="unicode-bidi:isolate;">1</span> قرص · مرة يوميًا</div>
    <div class="ds-hint">الجرعة يومية ثابتة حسب السن (مش بالوزن).</div>`+src;
}

function dsMontelukastLeaflet(row){
  const st=String(row.st||row.strength||'');
  const m=st.match(/(\d+(?:\.\d+)?)\s*mg/i);
  const have=m?parseFloat(m[1]):null;
  if(have===null) return null;
  const txt=[row.form,row.en,row.ar,row.name,row.trade].filter(Boolean).join(' ');
  if(/نقط|قطرة|شراب|suspension|syrup|oral solution|لبوس/i.test(txt)) return null;
  const isChew=/مضغ|chewable/i.test(txt);
  const isGran=/جرانول|granul|sachet|أكياس|اكياس/i.test(txt);
  if(!isChew && !isGran && Math.abs(have-10)>0.01) return null;
  const ageM=(typeof dsAgeMonths==='function')?dsAgeMonths():null;
  const L1="Adults 15 years of age and older : 10 mg (one Asmakast 10 tablet) daily to be taken at bedtime.";
  const L2="Pediatric patients 6 to 14 years of age: 5 mg (one Asmakast 5 chewable tablet or half Asmakast 10 tablet) daily to be taken at bedtime. No dosage adjustment within this age group is necessary.";
  const L3="Pediatric patients 2 to 5 years of age: 5 mg (one Asmakast 5 chewable tablet) daily to be taken at bedtime.";
  const src=`<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من نشرة الصنف المصرية (Asmakast) · <a href="https://www.pharmatop1.com/asmakast-montelukast-to-control-the-symptoms-of-seasonal-allergic-rhinitis/" target="_blank" rel="noopener">افتح النشرة</a> · و BNFc <a href="https://bnfc.nice.org.uk/drugs/montelukast/" target="_blank" rel="noopener">BNFc</a></div>`;
  const head=`<div class="ds-dose-big" style="font-size:17px;">جرعة Montelukast — ${esc(st||'')}</div>`;
  if(ageM===null) return head+`<div class="empty-state">اكتب السن عشان نختار الجرعة الصح.</div>`+src;
  const ageY=ageM/12;
  let body='', quote='', note='';
  const unit=(have===10)? '10 مجم':'5 مجم';
  if(ageY>=15){
    if(Math.abs(have-10)<0.01){ body=`<div class="ds-ml" style="margin-top:4px;"><span dir="ltr" style="unicode-bidi:isolate;">1</span> قرص 10 مجم · مرة يوميًا مساءً</div>`; }
    else { body=`<div class="ds-dose-big" style="font-size:16px;">استخدم قرص 10 مجم مرة يوميًا مساءً</div><div class="ds-hint">الجرعة للسن ده 10 مجم — الشكل اللي في إيدك مش 10 مجم.</div>`; }
    quote=L1;
  } else if(isGran && ageM<6){
    body=`<div class="ds-dose-big" style="font-size:16px;">تحت المراجعة</div><div class="ds-hint">مفيش جرعة معتمدة تحت 6 شهور.</div>`;
    quote="Child 6 months\u20135 years: 4 mg once daily, dose to be taken in the evening.";
  } else if(isGran && ageY<6){
    body=`<div class="ds-ml" style="margin-top:4px;"><span dir="ltr" style="unicode-bidi:isolate;">1</span> كيس ${esc(String(have))} مجم · مرة يوميًا مساءً</div>`;
    quote="Child 6 months\u20135 years: 4 mg once daily, dose to be taken in the evening.";
    note=`<div class="ds-hint">نشرة الصنف المصرية بتقول 5 مجم لأقراص المضغ لـ2–5 سنين؛ BNFc بيقول 4 مجم للجرانول — فرق بين المرجعين.</div>`;
  } else if(ageY>=2){
    if(Math.abs(have-10)<0.01 && ageY>=6){ body=`<div class="ds-ml" style="margin-top:4px;">نصف قرص 10 مجم (= 5 مجم) · مرة يوميًا مساءً</div>`; }
    else if(Math.abs(have-10)<0.01){ body=`<div class="ds-dose-big" style="font-size:16px;">استخدم قرص مضغ 5 مجم مرة يوميًا مساءً</div><div class="ds-hint">نصف قرص 10 مجم مش مذكور في النشرة للفئة دي.</div>`; }
    else if(Math.abs(have-5)<0.01){ body=`<div class="ds-ml" style="margin-top:4px;"><span dir="ltr" style="unicode-bidi:isolate;">1</span> قرص مضغ 5 مجم · مرة يوميًا مساءً</div>`; }
    else { body=`<div class="ds-ml" style="margin-top:4px;"><span dir="ltr" style="unicode-bidi:isolate;">1</span> كيس ${esc(String(have))} مجم · مرة يوميًا مساءً</div>`; }
    quote=(ageY>=6)? L2 : L3;
    note=`<div class="ds-hint">BNFc بيقول ${(ageY>=6)?'5':'4'} مجم — فرق بين المرجعين (النشرة المصرية الأساس).</div>`;
  } else {
    body=`<div class="ds-dose-big" style="font-size:16px;">تحت المراجعة</div><div class="ds-hint">مفيش جرعة معتمدة تحت سنتين — راجع الطبيب.</div>`;
    quote=L3;
  }
  return head+`<div class="dg-kv"><span>السن</span><b>${Math.round(ageY*10)/10} سنة</b></div>${body}${note}${src}
    <div class="ds-quote">${esc(quote)}</div>
    <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>`;
}
function dsIsInjectForm(row){
  const form=String(row&&row.form||'').trim();
  const en=String(row&&row.en||'').toLowerCase().replace(/i\.\s?v\.?/g,' iv ').replace(/i\.\s?m\.?/g,' im ').replace(/[.()\/]/g,' ');
  const ar=String(row&&row.ar||'').toLowerCase();
  const nm=en+' '+ar;
  // 1) الشكل نفسه مكتوب فيه حقن/وريد/تسريب
  if(/حقن|وريد|تسريب|infusion|injection|injectable|intravenous|intramuscular/i.test(form)) return true;
  // 2) أشكال مش قابلة للحقن (الاسم ممكن يذكر أمبولات/حقن كعبوة — زي لوشن الشعر)
  const NONINJ=/^(جل|إيمولجيل|ايمولجيل|كريم|مرهم|لوشن|بخاخ|سبراي|سبراى|شامبو|غسول|صابون|مرطب|لبوس|تحاميل|تحميلة|أقراص|اقراص|قرص|كبسولات|كبسولة|أكياس|اكياس|كيس|معلق|شراب|نقط|قطرة|قطرات|بودرة|ماسك|تونيك|محلول فموي|فموي)/i;
  if(NONINJ.test(form)) return false;
  // 3) نقط عين/أنف/أذن أو موضعي بالاسم = مش حقن
  if(/نقط للعين|قطرة عين|قطرة للعين|نقط للأنف|قطرة أنف|نقط للأذن|قطرة أذن|eye drop|ear drop|nasal spray|nasal drop|ophthalmic|\botic\b|topical|lotion|shampoo|mouthwash|مضمضة/i.test(nm)) return false;
  // 4) كلمات إنجليزي كاملة (مش substring — "iv" جوّه كلمة مش حقن)
  if(/(^|\s)(iv|im|inj|injection|inf|infusion|vial|vials|ampoule|ampoules|amp|intravitreal|intravenous|intramuscular)(\s|$)/.test(en)) return true;
  // 5) عربي بكلمات كاملة (عشان "هيدروكلوريد" و"أوريدال" و"فلوريد" مش "وريد")
  if(/للحقن|الوريدي|وريدي|تسريب/.test(ar)) return true;
  const toks=ar.replace(/[^\p{L}\p{N}]+/gu,' ').split(/\s+/).filter(Boolean);
  const AR_INJ=new Set(['حقن','أمبول','امبول','أمبولات','امبولات','أمبولة','امبولة','فيال','فيالات']);
  if(toks.some(t=>AR_INJ.has(t))) return true;
  if(/^(أمبولات|امبولات|فيال|فيالات)$/.test(form)) return true;
  return false;
}
// تركيز أي شكل سائل: من خانة التركيز أو من اسم الصنف (مجم/مل · مجم/5مل …) — بيرجع مجم لكل مل
function dsConcOf(row){
  const txt=(String(row&&row.strength||'')+' '+String(row&&row.en||'')+' '+String(row&&row.ar||'')).toLowerCase();
  let m=txt.match(/([\d.]+)\s*mg\s*\/\s*([\d.]+)\s*ml/);
  if(m){ const a=parseFloat(m[1]),b=parseFloat(m[2]); if(a>0&&b>0) return Math.round(a/b*1000)/1000; }
  m=txt.match(/([\d.]+)\s*mg\s*\/\s*ml/);
  if(m){ const a=parseFloat(m[1]); if(a>0) return a; }
  m=txt.match(/([\d.]+)\s*(?:mg|مجم)\s*(?:in|per|\/)\s*([\d.]+)\s*ml/);
  if(m){ const a=parseFloat(m[1]),b=parseFloat(m[2]); if(a>0&&b>0) return Math.round(a/b*1000)/1000; }
  return null;
}
function dsLevoCetHtml(row){
  const st=String(row.st||row.strength||'');
  const mPerMl=dsConcOf(row);
  const txt=[row.form,row.en,row.ar].filter(Boolean).join(' ');
  const liquid=/شراب|معلق|نقط|syrup|susp|drops|solution/i.test(txt);
  const ageM=(typeof dsAgeMonths==='function')?dsAgeMonths():null;
  const head=`<div class="ds-dose-big" style="font-size:17px;">جرعة Levocetirizine — ${esc(st||'')}</div>`;
  const src=`<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من ملصق levocetirizine · <a href="https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=0216f644-767c-ae88-f48f-cd29ac1547ed" target="_blank" rel="noopener">افتح الملصق</a></div>`;
  if(ageM===null) return head+`<div class="empty-state">اكتب السن عشان نختار الجرعة الصح.</div>`+src;
  const ageY=ageM/12;
  if(ageY<6){
    return head+`<div class="ds-dose-big" style="font-size:16px;color:#B8443A;">ممنوع تحت 6 سنين</div>
      <div class="empty-state">الملصق بيقول صريح: children under 6 years of age do not use.</div>
      <div class="dg-kv"><span>السن</span><b>${Math.round(ageY*10)/10} سنة</b></div>`+src+
      `<div class="ds-quote">children under 6 years of age do not use</div>`;
  }
  const mg=(ageY>=12)?5:2.5;
  let body='';
  if(liquid && mPerMl){ const ml=Math.round((mg/mPerMl)*10)/10;
    body=`<div class="ds-ml" style="margin-top:4px;"><span dir="ltr" style="unicode-bidi:isolate;">${ml}</span> مل · مرة يوميًا مساءً</div>
      <div class="ds-ml-sub" style="font-size:12px;color:var(--muted);font-weight:700;">${mg} مجم — التركيز ${Math.round(mPerMl*100)/100} مجم/مل</div>`;
  } else if(liquid){
    body=`<div class="ds-dose-big" style="font-size:16px;">${mg} مجم · مرة يوميًا مساءً</div><div class="ds-hint">التركيز مش مسجل للصنف ده — راجع العلبة.</div>`;
  } else {
    body=(mg===5)? `<div class="ds-ml" style="margin-top:4px;"><span dir="ltr" style="unicode-bidi:isolate;">1</span> قرص 5 مجم · مرة يوميًا مساءً</div>`
                  : `<div class="ds-ml" style="margin-top:4px;">نصف قرص 5 مجم (= 2.5 مجم) · مرة يوميًا مساءً</div>`;
  }
  const quote=(ageY>=12)? "Directions adults and children 12-64 years of age take 1 tablet (5 mg) once daily in the evening do not take more than 1 tablet (5 mg) in 24 hours."
                       : "children 6-11 years of age take 1/2 tablet (2.5 mg) once daily in the evening do not take more than 1/2 tablet (2.5 mg) in 24 hours.";
  return head+`<div class="dg-kv"><span>السن</span><b>${Math.round(ageY*10)/10} سنة</b></div>${body}${src}
    <div class="ds-quote">${esc(quote)}</div>
    <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>`;
}
const DS_AH={
 desloratadine:{
  liquid:{conc:0.5,bands:[{minY:12,ml:10,mg:5},{minY:6,ml:5,mg:2.5},{minY:1,ml:2.5,mg:1.25}],minY:1},
  solid:{bands:[{minY:12,mg:5,label:'1 قرص 5 مجم'}],minY:12},
  q:{adult:"Adults and adolescents (12 years of age and over) — The recommended dose of Neoclarityn is 10 ml (5 mg) oral solution once a day. The recommended dose of Neoclarityn is one tablet once a day.",
     c6:"Children 6 through 11 years of age: 5 ml (2.5 mg) Neoclarityn oral solution once a day.",
     c1:"Children 1 through 5 years of age: 2.5 ml (1.25 mg) Neoclarityn oral solution once a day.",
     no:"The safety and efficacy of Neoclarityn 5 mg film-coated tablets in children below the age of 12 years have not been established."},
  src:"SmPC — Neoclarityn (desloratadine) 5 mg tablets / Oral Solution (emc, UK)",
  url:"https://www.medicines.org.uk/emc/product/6510/smpc"
 },
 ebastine:{
  liquid:null,
  solid:{bands:[{minY:12,mg:10,label:'1 قرص 10 مجم · مرة يوميًا (20 مجم في الحالات الشديدة)'}],minY:12},
  q:{adult:"Allergic rhinitis with or without allergic conjunctivitis — For adolescents aged 12 years and older and adults: 10 mg ebastine once daily. In cases of severe symptoms the dose may be increased to 20 mg ebastine once daily.",
     no:"The safety and efficacy of ebastine in children aged 12 years and younger have not been established."},
  src:"SmPC — Ebastine 10 mg orodispersible tablets (English SmPC, NL Geneesmiddeleninformatiebank)",
  url:"https://www.geneesmiddeleninformatiebank.nl/smpc/h115463_smpc_en.pdf"
 },
 hydroxyzine:{
  liquid:null,
  solid:{bands:[{minY:12,mg:25,label:'25 مجم ليلًا · أقصى 100 مجم/يوم (للأوزان فوق 40 كجم)'}],minY:12},
  q:{adult:"In adults and children over 40 kg in weight, the maximum daily dose is 100mg per day. Pruritis — Adults Starting dose of 25mg at night increasing as necessary to 25mg three or four times daily.",
     no:"Hydroxyzine tablets are not recommended for children under 12 years or under 40 kg body weight without specialist advice."},
  src:"SmPC — Hydroxyzine hydrochloride 25 mg film-coated tablets (emc, UK)",
  url:"https://www.medicines.org.uk/emc/product/101785/smpc"
 },
 bilastine:{
  liquid:null,
  solid:{bands:[{minY:12,mg:20,label:'1 قرص 20 مجم · مرة يوميًا (قبل الأكل بساعة أو بعده بساعتين)'}],minY:12},
  q:{adult:"Adults and adolescents (12 years of age and over) — 20 mg bilastine (1 tablet) once daily for the relief of symptoms of allergic rhinoconjunctivitis (SAR and PAR) and urticaria. The tablet should be taken one hour before or two hours after intake of food or fruit juice.",
     no:"Bilastine 20 mg tablets are not recommended for children below 12 years of age."},
  src:"SmPC — Bilastine 20 mg Tablets (emc, UK)",
  url:"https://www.medicines.org.uk/emc/product/101237/smpc"
 },
 rupatadine:{
  liquid:{conc:1,byKg:[{minKg:25,ml:5,mg:5},{minKg:10,ml:2.5,mg:2.5}],minY:2},
  solid:{bands:[{minY:12,mg:10,label:'1 قرص 10 مجم · مرة يوميًا'}],minY:12},
  q:{adult:"Adults and adolescents (over 12 years of age) — The recommended dose is 10 mg (one tablet) once a day, with or without food.",
     c6:"Dosage in children weighing equal or more than 25 kg: 5 ml (5 mg of rupatadine) of oral solution once a day. Dosage in children weighing equal or more than 10 kg up to less than 25 kg: 2.5 ml (2.5 mg of rupatadine) of oral solution once a day.",
     no:"Rupatadine 10 mg Tablets are not recommended for use in children below age 12. The administration of the oral solution to children aged under 2 years is not recommended due to the lack of data in this population."},
  src:"SmPC — Rupatadine 10 mg Tablets / 1 mg/ml oral solution (emc, UK)",
  url:"https://www.medicines.org.uk/emc/product/9888/smpc"
 },
 fexofenadine:{
  liquid:null,
  solid:{bands:[{minY:12,mg:120,label:'1 قرص 120 مجم · مرة يوميًا قبل الأكل'},{minY:6,mg:30,label:'1 قرص 30 مجم · مرتين يوميًا'}],minY:6},
  q:{adult:"The recommended dose of fexofenadine hydrochloride for adults is 120 mg once daily taken before a meal.",
     c6:"The recommended dose of Fexofenadine hydrochloride in children aged 6 to 11 years is 30 mg twice daily.",
     no:"The efficacy of Fexofenadine hydrochloride has not been established in children under 6 years of age."},
  src:"SmPC — Telfast 120 mg / 30 mg film-coated tablets (fexofenadine, emc UK)",
  url:"https://www.medicines.org.uk/emc/product/1433/smpc"
 }
};
function dsAhHtml(row){
  const act=(()=>{ for(const b of dsBaseActives(row.active)){ const k=DS_SYN[b]||b; if(DS_AH[k]) return k; } return null; })();
  if(!act) return null;
  const cfg=DS_AH[act];
  const txt=[row.form,row.en,row.ar].filter(Boolean).join(' ');
  const liquid=/شراب|معلق|نقط|syrup|susp|drops|solution|oral sol/i.test(txt);
  const st=String(row.st||row.strength||'');
  const stMg=(()=>{ const m=st.match(/(\d+(?:\.\d+)?)\s*mg/i); return m?parseFloat(m[1]):null; })();
  const form=(liquid&&cfg.liquid)?cfg.liquid:cfg.solid;
  const head=`<div class="ds-dose-big" style="font-size:17px;">جرعة ${act.charAt(0).toUpperCase()+act.slice(1)} — ${esc(st||'')}</div>`;
  const src=`<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من ${esc(cfg.src)} · <a href="${cfg.url}" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>`;
  const ageM=(typeof dsAgeMonths==='function')?dsAgeMonths():null;
  if(ageM===null) return head+`<div class="empty-state">اكتب السن عشان نختار الجرعة الصح.</div>`+src;
  const ageY=ageM/12;
  if(!form || ageY<form.minY){
    return head+`<div class="ds-dose-big" style="font-size:16px;color:#B8443A;">مش معتمد للسن ده</div>
      <div class="empty-state">${ageY<cfg.solid.minY?'الملصق مش معتمد تحت '+cfg.solid.minY+' سنة للشكل ده.':'مفيش شكل مناسب للسن ده.'}</div>
      <div class="dg-kv"><span>السن</span><b>${Math.round(ageY*10)/10} سنة</b></div>`+src+
      `<div class="ds-quote">${esc(cfg.q.no)}</div>`;
  }
  let band=null;
  if(liquid && form.byKg){
    const kg=(typeof dsWeight==='function'&&dsWeight().kg)||null;
    if(kg!==null){ band=form.byKg.find(b=>kg>=b.minKg)||form.byKg[form.byKg.length-1]; }
    else { return head+`<div class="empty-state">الشكل ده بيتحسب بالوزن — اكتب الوزن (كجم) عشان نختار الجرعة.</div>`+src; }
  }
  if(!band) band=(form.bands||[]).find(b=>ageY>=b.minY)||((form.bands||[])[form.bands.length-1]||null);
  if(!band) return null;
  let body='', quote=cfg.q.adult;
  if(liquid && form.conc){
    body=`<div class="ds-ml" style="margin-top:4px;"><span dir="ltr" style="unicode-bidi:isolate;">${band.ml}</span> مل · مرة يوميًا</div>
      <div class="ds-ml-sub" style="font-size:12px;color:var(--muted);font-weight:700;">${band.mg} مجم — التركيز ${form.conc} مجم/مل</div>`;
    quote=(ageY>=12)?cfg.q.adult:((ageY>=6)?cfg.q.c6:cfg.q.c1);
  } else {
    body=`<div class="ds-ml" style="margin-top:4px;">${esc(band.label)}</div>`;
    if(stMg && band.mg && stMg!==band.mg){ body+=`<div class="ds-hint">الجرعة ${band.mg} مجم — التركيز اللي في الصنف ده ${stMg} مجم، راجع العلبة.</div>`; }
    quote=(ageY>=12)?cfg.q.adult:cfg.q.c6;
  }
  return head+`<div class="dg-kv"><span>السن</span><b>${Math.round(ageY*10)/10} سنة</b></div>${body}${src}
    <div class="ds-quote">${esc(quote)}</div>
    <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>`;
}
// ===== بخاخ سالبيوتامول 100 ميكروجرام/بخة — Ventolin Evohaler SmPC 4.2 (emc، آخر تحديث 16 سبتمبر 2026) =====
window.DS_SALB_INHALER={
  src:'Ventolin Evohaler 100 micrograms — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/850/smpc',
  adult:{
    big:'1–2 بخة (100–200 ميكروجرام) عند اللزوم',
    cap:'الحد الأقصى 8 بخات في 24 ساعة',
    extra:'لعلاج الربو المزمن: بختين لحد 4 مرات يوميًا · وللوقاية قبل المجهود: بختين قبل التعرض بـ10–15 دقيقة.',
    quote:'For the relief of acute asthma symptoms including bronchospasm, one inhalation (100 micrograms) may be administered as a single minimum starting dose. This may be increased to two inhalations if necessary. To prevent allergen- or exercise-induced symptoms, two inhalations should be taken 10-15 minutes before challenge. For chronic therapy, two inhalations up to four times a day. On-demand use of Ventolin Evohaler should not exceed 8 inhalations in any 24 hours.'
  },
  child:{
    big:'بخة واحدة (100 ميكروجرام)، وتزيد لبختين لو لزم',
    cap:'الحد الأقصى 8 بخات في 24 ساعة',
    extra:'تحت 5 سنين ممكن يُستخدم مع سبيسر (Babyhaler) لتسهيل الاستنشاق.',
    quote:'The usual dosage for children under the age of 12 years: one inhalation (100 micrograms). The dose may be increased to two inhalations if required. The usual dosage for children under the age of 12 years: up to two inhalations 4 times daily. On-demand use of Ventolin Evohaler should not exceed 8 inhalations in any 24 hours.'
  }
};
function dsIsMeteredSalbutamol100(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/salbutamol|albuterol/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }   // مركّب = له نشرة تانية
  const f=String(row&&row.form||'');
  const n=String(row&&row.en||'').toLowerCase();
  if(!/بخاخ|inhal|aerosol|evohaler/i.test(f+' '+n)) return false;
  if(/nebuli|سائل|محلول|أمبول|امبول|vial|ampoule|nebuliser|nebulizer|diskus|accuhaler|turbuhaler|spray.*nasal|nasal/i.test(f+' '+n)) return false;
  const st=String(row&&row.strength||'').toLowerCase();
  if(!st.trim()) return true;                                  // مفيش تركيز مسجل — نفترض 100 ميكروجرام (الأشهر)
  if(/100\s*(mcg|microgram|micrograms|µg|ug)/.test(st)) return true;
  if(/0[.,]1\s*mg/.test(st)) return true;                      // 0.1 مجم = 100 ميكروجرام
  return false;
}
function dsSalbInhalerHtml(row){
  const d=window.DS_SALB_INHALER; if(!d) return null;
  const m=(DS.mode==='adult')?'adult':'child';
  const e=d[m];
  const lab=(m==='adult')?'جرعة الكبار':'جرعة الأطفال';
  return `<div class="ds-rule" data-dev="inhaler"></div><div class="ds-dose-big" style="font-size:19px;">${esc(e.big)}</div>
    <div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">${esc(e.cap)}</b></div>
    <div class="ds-hint">${esc(e.extra)}</div>
    <div class="ds-ref">بخاخ استنشاق بالجرعة المحددة (100 ميكروجرام/بخة) — يُستنشق عن طريق الفم فقط، ومش بديل عن كورتيزون الاستنشاق في الربو.</div>
    <div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من ${esc(d.src)} — ${lab} · <a href="${d.url}" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>
    <div class="ds-quote">${esc(e.quote)}</div>
    <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>`;
}
// ===== أسيتيل سيستايين 200 مجم أكياس — Acetylcysteine 200 mg Powder for Oral Solution SmPC 4.2 (emc، 15 أبريل 2025) =====
window.DS_ACETYLCYS200={
  src:'Acetylcysteine 200 mg Powder for Oral Solution — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/2488/smpc',
  adult:{ big:'كيس واحد (200 مجم) 3 مرات يوميًا', cap:'الحد الأقصى 600 مجم/يوم',
    extra:'يُذاب الكيس في شوية ماء قبل الاستخدام مباشرة · شرب ماء كتير بيساعد مفعول الدواء.',
    quote:'Adults and adolescents over the age of 12 years: 200 mg (1 sachet) 3 times a day. Maximum recommended daily dose 600 mg/day. Dissolve the contents of one sachet completely in a glass containing a little water just before use, stirring as needed with a teaspoon.' }
};
function dsIsAcetylcys200Sachet(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/acetylcysteine/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  const f=String(row&&row.form||''), n=String(row&&row.en||'').toLowerCase();
  if(/nebuli|inhal|بخاخ|فيال|أمبول|امبول|vial|ampoule|i\.v\.?|\biv\b|i\.m\.?|\bim\b|inject|infusion|\binf\b|inf\.|وريد|حقن/i.test(f+' '+n)) return false;
  try{ if(dsDeviceOf(row)!=='sachet') return false; }catch(e){ return false; }
  // التركيز ممكن يكون في الاسم بس (خانة التركيز فاضية على اللايف لبعض الأصناف)
  let st=String(row&&row.strength||'').toLowerCase();
  if(!/\d/.test(st)) st=n.toLowerCase();
  if(!st.trim()) return false;
  if(/200\s*mg/.test(st) && !/\d+\s*mg\s*\/\s*\d/.test(st)) return true;
  return false;
}
function dsAcetylcys200Html(row){
  const d=window.DS_ACETYLCYS200; if(!d) return null;
  if(DS.mode==='adult') return dsAcetylcysCard(d.adult,'جرعة الكبار',d);
  const am=(typeof dsAgeMonths==='function')?dsAgeMonths():null;
  if(am!=null && am<144){
    return `<div class="ds-dose-big" style="font-size:17px;">الجرعة</div>
      <div class="empty-state">غير مناسب لهذا السن</div>
      <div class="ds-ref">المنتج ده (كيس 200 مجم) مسجل من 12 سنة وفوق — مفيش جرعة أطفال في المرجع للشكل ده. راجع النشرة أو استخدم الشكل المناسب للسن.</div>
      <div class="ds-src" style="margin-top:8px;">منقولة من ${esc(d.src)} · <a href="${d.url}" target="_blank" rel="noopener">افتح الصفحة</a></div>
      <div class="ds-quote">${esc('Adults and adolescents over the age of 12 years: 200 mg (1 sachet) 3 times a day. Maximum recommended daily dose 600 mg/day.')}</div>`;
  }
  return dsAcetylcysCard(d.adult,'جرعة الأطفال (12 سنة وأكثر)',d);
}
function dsAcetylcysCard(e,lab,d){
  return `<div class="ds-rule" data-dev="sachet"></div><div class="ds-dose-big" style="font-size:19px;">${esc(e.big)}</div>
    <div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">${esc(e.cap)}</b></div>
    <div class="ds-hint">${esc(e.extra)}</div>
    <div class="ds-ref">مذيب للبلغم (موكوليتيك) — للاستخدام بالفم فقط.</div>
    <div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من ${esc(d.src)} — ${lab} · <a href="${d.url}" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>
    <div class="ds-quote">${esc(e.quote)}</div>
    <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>`;
}
// ===== زايلوميتازولين 0.1% بخاخ أنف — Otrivine SmPC 4.2 (emc، 13 نوفمبر 2026) =====
window.DS_XYLO_NASAL01={
  src:'Otrivine Congestion Relief 0.1% Nasal Spray — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/3314/smpc',
  big:'بخة واحدة في كل فتحة أنف 1–3 مرات يوميًا عند اللزوم',
  cap:'ممنوع أكتر من 3 جرعات في 24 ساعة · وبحد أقصى 5 أيام',
  extra:'سيب 8 ساعات على الأقل بين الجرعات · ممنوع للأطفال أقل من 12 سنة · رشّه في الأنف بس، متبلعوش.',
  quote:'Adults and children 12 years and above: 1 spray into each nostril 1-3 times a day as required, for a maximum of 5 days. Maximum daily use: no more than 3 doses should be given in any 24 hours. Otrivine Congestion Relief 0.1% Nasal Spray should not be used in children aged less than 12 years old. Leave at least 8 hours between doses.'
};
function dsIsXyloNasal01(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/xylometazoline/.test(a)) return false;
  const f=String(row&&row.form||''), n=String(row&&row.en||'').toLowerCase();
  if(!/أنف|انف|nasal|nose/i.test(f+' '+n)) return false;
  // المصدر ده بخاخ — النقط شكل تاني (بيعد بالقطرات) وله نشرة مختلفة
  if(dsDeviceOf(row)!=='nasal-spray') return false;
  const st=String(row&&row.strength||'').toLowerCase();
  if(/0[.,]05/.test(st)) return false;                 // تركيز الأطفال — له نشرة تانية
  return /0[.,]0?1\s*%/.test(st) || /1\s*mg\s*\/\s*ml/.test(st);
}
function dsXyloNasalHtml(row){
  const d=window.DS_XYLO_NASAL01; if(!d) return null;
  const lab=DS.mode==='adult'?'جرعة الكبار':'جرعة الأطفال (12 سنة وأكثر)';
  if(DS.mode!=='adult'){
    const am=(typeof dsAgeMonths==='function')?dsAgeMonths():null;
    if(am!=null && am<144){
      return `<div class="ds-dose-big" style="font-size:17px;">الجرعة</div>
        <div class="empty-state">غير مناسب لهذا السن</div>
        <div class="ds-ref">بخاخ الأنف تركيز 0.1% ممنوع للأطفال أقل من 12 سنة — استخدم تركيز الأطفال 0.05% أو راجع الطبيب.</div>
        <div class="ds-src" style="margin-top:8px;">منقولة من ${esc(d.src)} · <a href="${d.url}" target="_blank" rel="noopener">افتح الصفحة</a></div>
        <div class="ds-quote">${esc('Otrivine Congestion Relief 0.1% Nasal Spray should not be used in children aged less than 12 years old.')}</div>`;
    }
  }
  return `<div class="ds-rule" data-dev="nasal-spray"></div><div class="ds-dose-big" style="font-size:19px;">${esc(d.big)}</div>
    <div class="dg-kv"><span>أقصى استخدام</span><b dir="auto">${esc(d.cap)}</b></div>
    <div class="ds-hint">${esc(d.extra)}</div>
    <div class="ds-ref">بخاخ أنف — تعليمات استخدام موضعي (مش جرعة فموية).</div>
    <div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من ${esc(d.src)} — ${esc(lab)} · <a href="${d.url}" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>
    <div class="ds-quote">${esc(d.quote)}</div>
    <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>`;
}
// ===== زايلوميتازولين نقط أنف — Otrivine Adult / Child Nasal Drops (emc، نوفمبر 2026) =====
window.DS_XYLO_DROPS01={
  src:'Otrivine Adult Nasal Drops 0.1% — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/1412/smpc',
  big:'2–3 قطرات في كل فتحة أنف 1–3 مرات يوميًا عند اللزوم',
  cap:'ممنوع أكتر من 3 جرعات في 24 ساعة · وبحد أقصى 5 أيام',
  extra:'سيب 8 ساعات على الأقل بين الجرعات · ممنوع للأطفال أقل من 12 سنة · نقط أنف بس، متبلعوش.',
  quote:'Adults and children 12 years of age and above: 2-3 drops into each nostril 1-3 times a day as required, for a maximum of 5 days. Maximum daily use: no more than 3 doses should be given in any 24 hours. Leave at least 8 hours between doses.'
};
window.DS_XYLO_DROPS005={
  src:'Otrivine Child Nasal Drops 0.05% — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/6156/smpc',
  big:'قطرة إلى قطرتين في كل فتحة أنف مرة أو مرتين يوميًا',
  cap:'ممنوع أكتر من جرعتين في 24 ساعة · وبحد أقصى 5 أيام',
  extra:'للأطفال 6–11 سنة · ممنوع أقل من 6 سنين · سيب 8 ساعات بين الجرعات · نقط أنف بس، متبلعوش.',
  quote:'Children aged 6-11 years: 1-2 drops into each nostril 1-2 times a day as required, for a maximum of 5 days. Maximum daily use: no more than 2 doses should be given in any 24 hours.'
};
function dsXyloDropsPick(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/xylometazoline/.test(a)) return null;
  let dev=''; try{ dev=dsDeviceOf(row); }catch(e){ return null; }
  if(dev!=='nasal-drops') return null;
  const st=String(row&&row.strength||'').toLowerCase();
  const nm=String(row&&row.en||'').toLowerCase();
  let child=/0[.,]05/.test(st) || /0[.,]5\s*mg\s*\/\s*ml/.test(st);
  // الاسم بيحكم على التركيز: أسماء كتير في الكتالوج فيها حجم العبوة في خانة التركيز
  if(/p[ae]*[ei]diatric|paedi|peadi|infant|child|أطفال|اطفال|رضع/.test(nm)) child=true;
  if(/\badult\b|كبار/.test(nm)) child=false;
  return child? window.DS_XYLO_DROPS005 : window.DS_XYLO_DROPS01;
}
function dsXyloDropsHtml(row){
  const d=dsXyloDropsPick(row); if(!d) return null;
  const isC=(d===window.DS_XYLO_DROPS005);
  // اللقب يتبع تركيز المستحضر نفسه، مش اختيار المستخدم — 0.05% جرعة أطفال مهما كان الوضع
  const lab=isC?'جرعة الأطفال (6–11 سنة)':'جرعة الكبار (12 سنة وأكثر)';
  const am=(DS.mode!=='adult' && typeof dsAgeMonths==='function')?dsAgeMonths():null;
  const minM=isC?72:144;
  if(am!=null && am<minM){
    const why=isC?'نقط الأنف 0.05% للأطفال من 6 إلى 11 سنة — ممنوع أقل من 6 سنين.':'نقط الأنف 0.1% ممنوع للأطفال أقل من 12 سنة — استخدم تركيز الأطفال 0.05% أو راجع الطبيب.';
    const q=isC?'Otrivine Child Nasal Drops are contra-indicated in children under 6 years of age.':'Otrivine 0.1% is contraindicated in children aged less than 12 years';
    return '<div class="ds-dose-big" style="font-size:17px;">'+esc(lab)+'</div>'+
      '<div class="empty-state">غير مناسب لهذا السن</div>'+
      '<div class="ds-ref">'+esc(why)+'</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
      '<div class="ds-quote">'+esc(q)+'</div>';
  }
  return '<div class="ds-rule" data-dev="nasal-drops"></div><div class="ds-dose-big" style="font-size:19px;">'+esc(d.big)+'</div>'+
    '<div class="dg-kv"><span>أقصى استخدام</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">نقط أنف — تعليمات استخدام موضعي (مش جرعة فموية).</div>'+
    (isC && DS.mode==='adult' ? '<div class="ds-hint" style="color:#b45309;">ده تركيز الأطفال 0.05% — الكبار يستخدموا تركيز 0.1%.</div>' : '')+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — '+esc(lab)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== ديكلوفيناك صوديوم أقراص 25/50 مجم — SmPC 4.2 (UK) =====
window.DS_DICLO_NA_IR={
  src:'Diclofenac Sodium 50 mg Tablets — SmPC 4.2 (UK)',
  url:'https://patient-info.co.uk/diclofenac-sodium-50mg-tablets-194620/summary-of-medicine-characteristics',
  big:'75–150 مجم في اليوم مقسّمة على جرعتين أو تلاتة',
  cap:'أقصى جرعة يومية 150 مجم',
  extra:'أقل جرعة فعّالة لأقصر مدة · تُبلع كاملة مع الأكل · ممنوع في قصور القلب الاحتقاني أو جلطة القلب أو الشرايين أو المخ.',
  quote:'Adults: 75 to 150 mg daily given in two or three divided doses. The recommended maximum daily dose of diclofenac sodium is 150mg.',
  kidBig:'75–100 مجم في اليوم مقسّمة على جرعتين أو تلاتة (14 سنة وأكثر)',
  kidCap:'ممنوع أقل من 14 سنة',
  kidQuote:'For children over 14 years of age, the recommended daily dose is 75-100 mg in two or three divided doses. Diclofenac tablets are not recommended for children under 14 years of age.'
};
function dsIsDicloNaIR(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/diclofenac sodium/.test(a)) return false;
  let dev=''; try{ dev=dsDeviceOf(row); }catch(e){ return false; }
  if(dev!=='other' && dev!=='drops') { /* مش أقراص */ }
  // لازم شكل فموي صلب، ومش retard/prolonged، والتركيز 25 أو 50 مجم
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'').toLowerCase();
  if(/retard|prolong|sr\b|xr\b|slow release|extended release|modified release/i.test(f)) return false;
  if(/لبوس|تحاميل|suppositor|كريم|مرهم|جل|gel|أمبول|امبول|vial|ampoule|حقن|injection|infusion|قطرة|drops|نقط|لوشن|lotion/i.test(f)) return false;
  let st=String(row&&row.strength||'').toLowerCase();
  let m=st.match(/(\d+(?:[.,]\d+)?)\s*mg/);
  if(!m){ // التركيز ممكن يكون في الاسم بس
    const nm=String(row&&row.en||'').toLowerCase();
    m=nm.match(/(\d+(?:[.,]\d+)?)\s*mg/);
  }
  const mg=m? parseFloat(m[1].replace(',','.')) : null;
  if(mg===null) return false;
  if(!(Math.abs(mg-25)<0.01 || Math.abs(mg-50)<0.01)) return false;
  // لازم شكل أقراص
  if(!/أقراص|اقراص|قرص|\btabs?\b|tablet/i.test(f)) return false;
  return true;
}
function dsDicloNaIRHtml(row){
  if(!dsIsDicloNaIR(row)) return null;
  const d=window.DS_DICLO_NA_IR; if(!d) return null;
  const isChild=(DS.mode!=='adult');
  const am=isChild?((typeof dsAgeMonths==='function')?dsAgeMonths():null):null;
  if(isChild && am!=null && am<168){
    return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div>'+
      '<div class="empty-state">غير مناسب لهذا السن</div>'+
      '<div class="ds-ref">أقراص ديكلوفيناك صوديوم مش موصى بيها للأطفال أقل من 14 سنة.</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>';
  }
  const big=isChild?d.kidBig:d.big;
  const cap=isChild?d.kidCap:d.cap;
  const quote=isChild?d.kidQuote:d.quote;
  const lab=isChild?'جرعة الأطفال (14 سنة وأكثر)':'جرعة الكبار';
  return '<div class="ds-dose-big" style="font-size:19px;">'+esc(big)+'</div>'+
    '<div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">'+esc(cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">أقراص فموية — مسكّن ومضاد التهاب (NSAID).</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — '+esc(lab)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(quote)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== سيفترياكسون حقن — SmPC 4.2 (emc product/15100، أغسطس 2026) =====
window.DS_CEFTRIAXONE={
  src:'Ceftriaxone 1 g powder for solution for injection/infusion — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/15100/smpc',
  big:'1–2 جم مرة واحدة يوميًا',
  cap:'2–4 جم يوميًا في الحالات الشديدة · أقصى 4 جم/24 ساعة',
  extra:'الجرعة بتعتمد على نوع ومكان العدوى · تُعطى بالوريد أو بالعضل · في الحالات الشديدة تُستخدم أعلى الجرعات.',
  quote:'Adults and children over 12 years of age (≥ 50 kg): 1-2 g Once daily — Community acquired pneumonia; Acute exacerbations of chronic obstructive pulmonary disease; Intra-abdominal infections; Complicated urinary tract infections (including pyelonephritis). 2 g Once daily — Hospital acquired pneumonia; Complicated skin and soft tissue infections; Infections of bones and joints. 2-4 g Once daily — Management of neutropenic patients with fever that is suspected to be due to a bacterial infection; Bacterial endocarditis; Bacterial meningitis.',
  kidBig:'50–80 مجم/كجم مرة واحدة يوميًا',
  kidCap:'أقصى 4 جم في اليوم · 80–100 مجم/كجم في التهاب السحايا',
  kidQuote:'Neonates, infants and children 15 days to 12 years of age (< 50 kg): 50-80 mg/kg Once daily — Intra-abdominal infections; Complicated urinary tract infections (including pyelonephritis); Community acquired pneumonia; Hospital acquired pneumonia. 50-100 mg/kg (max 4 g) Once daily — Complicated skin and soft tissue infections; Infections of bones and joints; Management of neutropenic patients with fever that is suspected to be due to a bacterial infection. 80-100 mg/kg (max 4 g) Once daily — Bacterial meningitis.'
};
function dsIsCeftriaxone(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/ceftriaxone/.test(a)) return false;
  const t=(String(row&&row.form||'')+' '+String(row&&row.en||'')).toLowerCase();
  if(/tablet|أقراص|اقراص|كبسول|capsul|شراب|syrup|susp|معلق|قطرة|نقط|drops|كريم|مرهم|لبوس|تحاميل/.test(t)) return false;
  return true;
}
function dsCeftriaxoneHtml(row){
  if(!dsIsCeftriaxone(row)) return null;
  const d=window.DS_CEFTRIAXONE; if(!d) return null;
  const isChild=(DS.mode!=='adult');
  const big=isChild?d.kidBig:d.big;
  const cap=isChild?d.kidCap:d.cap;
  const quote=isChild?d.kidQuote:d.quote;
  const lab=isChild?'جرعة الأطفال':'جرعة الكبار';
  return '<div class="ds-dose-big" style="font-size:19px;">'+esc(big)+'</div>'+
    '<div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">'+esc(cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">حقن وريد/عضل — مضاد حيوي (سيفالوسبورين).</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — '+esc(lab)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(quote)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}


// ===== ربط القواعد الجديدة بجداول التغطية (عشان العدد يعكس الكروت الجديدة) =====
try{
  if(window.ADULT_DOSE && window.ADULT_DOSE['diclofenac'] && !window.ADULT_DOSE['diclofenac sodium']){
    window.ADULT_DOSE['diclofenac sodium']=window.ADULT_DOSE['diclofenac'];
  }
  window.IV_DOSE=window.IV_DOSE||{};
  if(!window.IV_DOSE['ceftriaxone']){
    window.IV_DOSE['ceftriaxone']={
      adult:{text:'1–2 جم مرة واحدة يوميًا · 2–4 جم في الحالات الشديدة (أقصى 4 جم/24 ساعة)',
        max:'4 جم/24 ساعة',
        src:'Ceftriaxone 1 g powder for solution for injection/infusion — SmPC 4.2 (emc)',
        url:'https://www.medicines.org.uk/emc/product/15100/smpc',
        quote:'Adults and children over 12 years of age (≥ 50 kg): 1-2 g Once daily — Community acquired pneumonia; Acute exacerbations of chronic obstructive pulmonary disease; Intra-abdominal infections; Complicated urinary tract infections (including pyelonephritis). 2-4 g Once daily — Management of neutropenic patients with fever that is suspected to be due to a bacterial infection; Bacterial endocarditis; Bacterial meningitis.'},
      child:{text:'50–80 مجم/كجم مرة واحدة يوميًا (أقصى 4 جم) · 80–100 مجم/كجم في التهاب السحايا',
        max:'4 جم/24 ساعة',
        src:'Ceftriaxone 1 g powder for solution for injection/infusion — SmPC 4.2 (emc)',
        url:'https://www.medicines.org.uk/emc/product/15100/smpc',
        quote:'Neonates, infants and children 15 days to 12 years of age (< 50 kg): 50-80 mg/kg Once daily — Intra-abdominal infections; Complicated urinary tract infections (including pyelonephritis); Community acquired pneumonia; Hospital acquired pneumonia. 80-100 mg/kg (max 4 g) Once daily — Bacterial meningitis.'}
    };
  }
  // إيثامسيلات أمبولات — RCP فرنسي (ANSM): 250 مجم/2 مل، وريد/عضل بمسار صريح
  if(!window.IV_DOSE['ethamsylate']){
    window.IV_DOSE['ethamsylate']={
      adult:{text:'في النزيف الحاد: 2–3 أمبولات (الأمبولة 250 مجم/2 مل) 3 مرات يوميًا — وريد أو عضل · قبل العملية بساعة: أمبولتان · بعد العملية: أمبولة وريد/عضل مرتين يوميًا',
        max:'حسب الحالة — راجع النشرة',
        src:'RCP — DICYNONE 250 mg/2 ml, solution injectable (ANSM, France)',
        url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0429557.htm',
        quote:'Adultes: · en urgence: 2 à 3 ampoules, trois fois par jour, en I.V. ou I.M. · en pré-opératoire: 1 heure avant l’intervention, 2 ampoules I.V. ou I.M. · en per-opératoire: à la demande · en post-opératoire: 1 ampoule I.V. ou I.M., 2 fois par jour.'}
    };
  }
  // إيزوميبرازول + أوميبرازول — SmPC إنجليزي (emc): جرعات الكبار بالنص
  if(!window.BNF_DOSE['esomeprazole']){
    window.BNF_DOSE['esomeprazole']={
      en:'Esomeprazole',
      forms:{
        'كبسولات':[
          { onlySt:'40mg',
            age:'كبار',
            text:'التهاب المريء الارتجاعي التآكلي: 40 مجم (كبسولة واحدة) مرة واحدة يوميًا لمدة 4 أسابيع — ولو ما شفيش أو الأعراض مستمرة: 4 أسابيع كمان',
            quote:'treatment of erosive reflux esophagitis — 40 mg once daily for 4 weeks. An additional 4 weeks treatment is recommended for patients in whom esophagitis has not healed or who have persistent symptoms.',
            src:'SmPC — Esomeprazole 40 mg gastro-resistant capsules, hard (emc, UK)',
            url:'https://www.medicines.org.uk/emc/product/15052/smpc' },
          { onlySt:'20mg',
            age:'كبار',
            text:'الوقاية من انتكاس التهاب المريء بعد الشفاء: 20 مجم (كبسولة واحدة) مرة واحدة يوميًا · علاج أعراض الارتجاع بدون التهاب: 20 مجم مرة واحدة يوميًا',
            quote:'long-term management of patients with healed esophagitis to prevent relapse — 20 mg once daily. symptomatic treatment of gastroesophageal reflux disease (GERD) — 20 mg once daily in patients without esophagitis.',
            src:'SmPC — Esomeprazole 40 mg gastro-resistant capsules, hard (emc, UK)',
            url:'https://www.medicines.org.uk/emc/product/15052/smpc' }
        ]
      }
    };
  }
  if(!window.BNF_DOSE['omeprazole']){
    window.BNF_DOSE['omeprazole']={
      en:'Omeprazole',
      unit:{ adult:{
        age:'كبار',
        text:'قرحة الاثني عشر النشطة: 20 مجم مرة واحدة يوميًا (الشفاء عادةً في أسبوعين) · القرحة ضعيفة الاستجابة: 40 مجم مرة واحدة يوميًا · الوقاية من الانتكاس: 20 مجم يوميًا (10 مجم تكفي بعض المرضى)',
        quote:'The recommended dose in patients with an active duodenal ulcer is Losec 20 mg once daily. In most patients healing occurs within two weeks. For those patients who may not be fully healed after the initial course, healing usually occurs during a further two weeks treatment period. In patients with poorly responsive duodenal ulcer Losec 40 mg once daily is recommended and healing is usually achieved within four weeks.',
        src:'SmPC — Losec Capsules 20mg (omeprazole, emc UK)',
        url:'https://www.medicines.org.uk/emc/product/1509/smpc'
      } }
    };
  }
  // تيمونيوم + ميبيندازول + ألبيندازول — نشرات تنظيمية: جرعات الكبار بالنص
  if(!window.BNF_DOSE['tiemonium methylsulphate']){
    window.BNF_DOSE['tiemonium methylsulphate']={
      en:'Tiemonium methylsulphate',
      onlySt:'50mg',
      onlyForm:'أقراص',
      unit:{ adult:{
        age:'كبار',
        text:'2 إلى 6 أقراص يوميًا (قرص 50 مجم) — حسب شدة المغص · ممكن يُضاف لبوس 1–2 في اليوم لو الطبيب طلب',
        quote:'Chez l’adulte la posologie usuelle est de 2 à 6 comprimés par jour.',
        src:'RCP — VISCERALGINE 50 mg comprimé pelliculé (ANSM, France)',
        url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0202391.htm'
      } }
    };
  }
  if(!window.BNF_DOSE['mebendazole']){
    window.BNF_DOSE['mebendazole']={
      en:'Mebendazole',
      onlySt:'100mg/5ml',
      unit:{ adult:{
        age:'كبار وأطفال فوق سنتين',
        text:'الدودة الدبوسية: 5 مل مرة واحدة، ويُستحسن تكرار الجرعة بعد أسبوعين · الديدان الأخرى (أسكاريس/سوطية/خطافية/مختلطة): 5 مل مرتين يوميًا لمدة 3 أيام',
        quote:'Enterobiasis: 1 x 5 ml (1 dosing cup). It is highly recommended that a second dose is taken after 2 weeks, if reinfection is suspected. Ascariasis, trichuriasis, ancylostomiasis, necatoriasis and mixed infections: 1 x 5 ml (1 dosing cup) bd for three days.',
        src:'SmPC — Vermox 100 mg/5 ml oral suspension (emc, UK)',
        url:'https://www.medicines.org.uk/emc/product/976/smpc'
      } }
    };
  }
  if(!window.BNF_DOSE['albendazole']){
    window.BNF_DOSE['albendazole']={
      en:'Albendazole',
      onlySt:'200mg/5ml',
      unit:{ adult:{
        age:'كبار وأطفال فوق سنتين',
        text:'10 مل من المعلق 4% (200 مجم/5 مل) جرعة واحدة — في الديدان المعوية، وأطفال فوق سنتين بنفس الجرعة',
        quote:'10 mL 4% or 20 mL 2% suspension',
        src:'SmPC — ZENTEL 200 mg/5 ml oral suspension (EFDA, Ethiopia)',
        url:'https://www.efda.gov.et/wp-content/uploads/2023/12/Albendazole-4-wv-suspension_-Zentel_ASPEN-BAD-OLDESLOE-GMBH.pdf'
      } }
    };
  }
  // كيتوبروفين — أقراص 25 مجم (Okitask HPRA) وكبسولات 100/200 مجم مديدة (Tiloket CR)
  if(!window.BNF_DOSE['ketoprofen']) window.BNF_DOSE['ketoprofen']={en:'Ketoprofen'};
  if(!window.BNF_DOSE['ketoprofen'].forms){
    window.BNF_DOSE['ketoprofen'].en='Ketoprofen';
    window.BNF_DOSE['ketoprofen'].forms={
      'أقراص':{ onlySt:'25mg',
        age:'كبار (18 سنة وأكثر)',
        text:'قرص واحد (25 مجم) جرعة واحدة تتكرر 2–3 مرات يوميًا عند اللزوم · سيب 4 ساعات على الأقل بين الجرعات · أقل جرعة فعّالة لأقصر مدة، وللاستخدام قصير المدى',
        quote:'Adults aged 18 years and over — 1 tablet as a single dose repeated 2 to 3 times a day as needed. The minimum effective dose should be used for the shortest time necessary to relieve symptoms. Leave at least 4 hours between doses. For short term use only.',
        src:'SmPC — Okitask 25 mg Film-Coated Tablets (ketoprofen, HPRA IE)',
        url:'https://assets.hpra.ie/products/Human/29683/Licence_PA23072-001-002_09022021155310.pdf'
      },
      'كبسولات':[
        { onlySt:'100mg',
          age:'كبار',
          text:'كبسولة 100 مجم مرة يوميًا مع الأكل · أقصى جرعة يومية 200 مجم · أقل جرعة فعّالة لأقصر مدة',
          quote:'The maximum daily dose is 200mg. Adults: 100 - 200 mg daily depending on patient weight and on severity of symptoms, to be taken preferably with food.',
          src:'SmPC — Tiloket CR 100 mg capsules (ketoprofen, prolonged-release)',
          url:'https://patient-info.co.uk/tiloket-cr-100-mg-capsules-95426/summary-of-medicine-characteristics'
        },
        { onlySt:'200mg',
          age:'كبار',
          text:'كبسولة 200 مجم مرة يوميًا مع الأكل — أقصى جرعة يومية 200 مجم، ومحاولة إنقاصها بعد ما الأعراض تهدأ',
          quote:'The maximum daily dose is 200mg. The balance of risks and benefits should be carefully considered before commencing treatment with 200mg daily, and higher doses are not recommended.',
          src:'SmPC — Tiloket CR 100 mg capsules (ketoprofen, prolonged-release)',
          url:'https://patient-info.co.uk/tiloket-cr-100-mg-capsules-95426/summary-of-medicine-characteristics'
        }
      ]
    };
  }
  // ميبيفيرين كبسولات 200 مجم + بيروسيكام أقراص — SmPC إنجليزي (emc): جرعات الكبار بالنص
  if(!window.BNF_DOSE['mebeverine']) window.BNF_DOSE['mebeverine']={en:'Mebeverine'};
  if(!window.BNF_DOSE['mebeverine'].forms){
    window.BNF_DOSE['mebeverine'].en='Mebeverine';
    window.BNF_DOSE['mebeverine'].forms={
      'أقراص':{ onlySt:'135mg',
        age:'كبار (ومسنين)',
        text:'قرص 135 مجم 3 مرات يوميًا قبل الأكل بـ20 دقيقة — وبعد كام أسبوع لما المفعول يبان ممكن تُقلَّل الجرعة تدريجيًا',
        quote:'Adults (including the elderly): One tablet three times a day, preferably 20 minutes before meals. After a period of several weeks, when the desired effect has been obtained, the dosage may be gradually reduced.',
        src:'SmPC — Mebeverine 135mg film-coated tablets (emc, UK)',
        url:'https://www.medicines.org.uk/emc/product/2315/smpc'
      },
      'كبسولات':{ onlySt:'200mg',
        age:'كبار (18 سنة وأكثر)',
        text:'كبسولة 200 مجم مرتين يوميًا — واحدة الصبح وواحدة بالليل',
        quote:'One capsule of 200 mg twice daily, to be given one in the morning and one in the evening.',
        src:'SmPC — Mebeverine 200 mg modified release capsules (emc, UK)',
        url:'https://www.medicines.org.uk/emc/product/8896/smpc'
      }
    };
  }
  if(!window.BNF_DOSE['piroxicam']){
    window.BNF_DOSE['piroxicam']={
      en:'Piroxicam',
      forms:{
        'أقراص':{
          age:'كبار',
          text:'أقصى جرعة يومية 20 مجم — أقل جرعة فعّالة لأقصر مدة، ومراجعة الحالة خلال 14 يوم · تُؤخذ مع الأكل أو بعده',
          quote:'The maximum recommended daily dose is 20 mg.',
          src:'SmPC — Feldene Melt 20 mg tablets (piroxicam, emc UK)',
          url:'https://www.medicines.org.uk/emc/product/112/smpc'
        }
      }
    };
  }
  // ألفاكالسيدول نقط فموية — SmPC One-Alpha drops (emc): تحويل الميكروجرام للمل من تركيز النقط
  if(!window.BNF_DOSE['alfacalcidol']){
    window.BNF_DOSE['alfacalcidol']={
      en:'Alfacalcidol',
      forms:{
        'نقط':{ onlySt:'2mcg',
          age:'كبار وأطفال فوق 20 كجم',
          text:'1 ميكروجرام يوميًا = 0.5 مل من النقط (التركيز 2 ميكروجرام/مل) — محسوب · المسنين: 0.5 ميكروجرام = 0.25 مل · الجرعة بتتعدل بعد كده حسب الكالسيوم',
          quote:'Initial dose for all indications: Adults and children over 20 kg bodyweight: 1 microgram/day. Elderly: 0.5 microgram/day.',
          src:'SmPC — One-Alpha 2 micrograms/ml oral drops (emc, UK)',
          url:'https://www.medicines.org.uk/emc/product/3843/smpc'
        }
      }
    };
  }
  // إيثامسيلات (Etamsylate) — RCP فرنسي (ANSM): 3 أقراص 500 مجم يوميًا
  if(!window.BNF_DOSE['ethamsylate']){
    window.BNF_DOSE['ethamsylate']={
      en:'Ethamsylate',
      onlySt:'500',
      unit:{ adult:{
        age:'كبار',
        text:'3 أقراص يوميًا (قرص 500 مجم) عن طريق الفم — في هشاشة الشعيرات الدموية وغزارة الدورة',
        quote:'Posologie — 3 comprimés par jour. Mode d’administration — Voie orale.',
        src:'RCP — DICYNONE 500 mg comprimé (ANSM, France)',
        url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0430719.htm'
      } }
    };
  }
  // إيتوبرايد + دياسيرين + مولنوبيرافير — نشرات تنظيمية: جرعات الكبار بالنص
  if(!window.BNF_DOSE['itopride']){
    window.BNF_DOSE['itopride']={
      en:'Itopride',
      unit:{ adult:{
        age:'كبار',
        text:'قرص واحد 3 مرات يوميًا قبل الأكل (150 مجم إيتوبرايد في اليوم) · أقصى جرعة يومية 150 مجم · مدة العلاج لحد 8 أسابيع',
        quote:'The recommended dose for adults is 1 tablet 3 times a day before meal, corresponding to 150 mg of itopride daily. The maximum daily dose is 150 mg of itopride.',
        src:'SmPC — REFLAD 50 mg film-coated tablets (HPRA, Ireland)',
        url:'https://assets.hpra.ie/products/Human/36924/Licence_PA2179-003-001_08052026111322.pdf'
      } }
    };
  }
  if(!window.BNF_DOSE['diacerein']){
    window.BNF_DOSE['diacerein']={
      en:'Diacerein',
      unit:{ adult:{
        age:'كبار (فوق 15 سنة)',
        text:'كبسولتين يوميًا — واحدة صباحًا وواحدة مساءً، مع الأكل · في القصور الكلوي الشديد (كرياتينين أقل من 30 مل/دقيقة) تُخفَّض الجرعة اليومية للنصف',
        quote:'La posologie recommandée est de 2 gélules par jour, réparties en 1 prise le matin et 1 prise le soir.',
        src:'RCP — DIACEREINE TEVA 50 mg gélule (ANSM, France)',
        url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0240382.htm'
      } }
    };
  }
  if(!window.BNF_DOSE['molnupiravir']){
    window.BNF_DOSE['molnupiravir']={
      en:'Molnupiravir',
      unit:{ adult:{
        age:'كبار',
        text:'800 مجم (4 كبسولات 200 مجم) كل 12 ساعة لمدة 5 أيام · يبدأ العلاج خلال 5 أيام من ظهور الأعراض',
        quote:'The recommended dose of Lagevrio is 800 mg (four 200 mg capsules) taken orally every 12 hours for 5 days.',
        src:'SmPC — Lagevrio 200 mg hard capsules (emc, UK)',
        url:'https://www.medicines.org.uk/emc/product/13044/smpc'
      } }
    };
  }
  // أزاثيوبرين + ترانيكساميك — SmPC إنجليزي (emc): جرعات الكبار بالنص
  if(!window.BNF_DOSE['azathioprine']){
    window.BNF_DOSE['azathioprine']={
      en:'Azathioprine',
      unit:{ adult:{
        age:'كبار',
        text:'البداية 1–3 مجم/كجم/يوم وتُعدّل حسب الاستجابة والتحمل الدموي · بعد الزرع: حتى 5 مجم/كجم/يوم أول يوم، ثم صيانة 1–4 مجم/كجم/يوم',
        quote:'In general, starting dosage is from 1 to 3 mg/kg bodyweight/day, and should be adjusted, within these limits, depending on the clinical response (which may not be evident for weeks or months) and haematological tolerance.',
        src:'SmPC — Azathioprine tablets 50 mg (emc, UK)',
        url:'https://www.medicines.org.uk/emc/product/14296/smpc'
      } }
    };
  }
  if(!window.BNF_DOSE['linezolid']){
    window.BNF_DOSE['linezolid']={
      en:'Linezolid',
      unit:{ adult:{
        age:'كبار',
        text:'600 مجم كل 12 ساعة (الالتهاب الرئوي المكتسب من المستشفى أو المجتمع، والتهاب الجلد والأنسجة البكتيري المعقد) لمدة 10–14 يوم',
        quote:'600 mg twice daily for 10 to 14 days. A 600 mg dose is provided by 30 ml of reconstituted suspension (i.e. six 5 ml spoonfuls).',
        src:'SmPC — Zyvox 100 mg/5 ml granules for oral suspension (emc, UK)',
        url:'https://www.medicines.org.uk/emc/product/10017/smpc'
      } }
    };
  }
  if(!window.BNF_DOSE['tranexamic acid']){
    window.BNF_DOSE['tranexamic acid']={
      en:'Tranexamic acid',
      unit:{ adult:{
        age:'كبار',
        text:'الجرعة القياسية 15–25 مجم/كجم (2–3 أقراص) مرتين لثلاث مرات يوميًا · نزيف الدورة: قرصين 3 مرات يوميًا لحد 4 أيام، وأقصى 4 جم (8 أقراص) في اليوم',
        quote:'The recommended standard dosage is 15-25 mg /kg bodyweight (i.e. 2-3 tablets) two to three times daily.',
        src:'SmPC — Tranexamic Acid 500 mg Tablets (emc, UK)',
        url:'https://www.medicines.org.uk/emc/product/14622/smpc'
      } }
    };
  }
  // أمبيسيلين — SmPC كبسولات (NAFDAC): جرعات الكبار بالنص
  window.BNF_DOSE=window.BNF_DOSE||{};
  if(!window.BNF_DOSE['ampicillin']){
    window.BNF_DOSE['ampicillin']={
      en:'Ampicillin',
      forms:{
        'كبسولات':{ adult:{
          age:'كبار',
          text:'أذن/أنف/حلق: 250 مجم 4 مرات يوميًا · شعبي: 250 مجم 4 مرات يوميًا (علاج عالي الجرعة: 1 جم 4 مرات) · التهاب رئوي: 500 مجم 4 مرات يوميًا · مسالك بولية: 500 مجم 3 مرات يوميًا',
          quote:'Usual adult dosage (including elderly patients): Ear, nose and throat infections: 250mg four times a day. Bronchitis: Routine therapy: 250mg four times a day. High-dosage therapy: 1 g four times a day. Pneumonia: 500 mg four times a day. Urinary tract infections: 500 mg three times a day.',
          src:'SmPC — Ampicillin Capsules (NAFDAC, NG)',
          url:'https://www.nafdac.gov.ng/wp-content/uploads/Files/SMPC/DEC_21/AMPICIILLIN-CAPSULES.pdf'
        } },
        'معلق':[ { onlySt:'250mg/5ml',
          age:'كبار وأطفال فوق 20 كجم',
          text:'أذن/أنف/حلق: 1000 مجم يوميًا مقسمة · شعبي: 1000–4000 مجم يوميًا مقسمة · التهاب رئوي: 2000 مجم يوميًا · مسالك بولية: 1500 مجم يوميًا · هضمي: 1500–3000 مجم يوميًا — تُؤخذ قبل الأكل بنصف إلى ساعة',
          quote:'Adults and Children over 20 kg b.w. ENT infections 1000 mg daily in divided doses Bronchitis 1000 mg - 4000 mg daily in divided doses Pneumonia 2000 mg daily in divided doses Urinary tract infection 1500 mg daily in divided doses Gastrointestinal infections 1500 mg - 3000 mg daily in divided doses',
          src:'SmPC — Ampicillin Syrup BP 250 mg/5 ml (HPRA, Ireland)',
          url:'https://assets.hpra.ie/products/Human/17803/LicenseSPC_PA0493-003-002_16112005153006.pdf'
        }, { onlySt:'125mg/5ml',
          age:'كبار',
          text:'الجرعة المعتادة 250 مجم كل 6 ساعات · أذن/أنف/حلق: 250 مجم 4 مرات يوميًا · التهاب رئوي: 500 مجم 4 مرات يوميًا · مسالك بولية: 500 مجم 3 مرات يوميًا — تُؤخذ قبل الأكل بنصف إلى ساعة',
          quote:'Ear, nose and throat infections: 250 mg four times a day Bronchitis: Routine therapy: 250 mg four times daily High dose therapy: 1 g four times daily Pneumonia: 500 mg four times daily Urinary tract infections: 500 mg three times daily',
          src:'SmPC — Ampicillin Oral Suspension BP 125 mg/5 ml (HPRA, Ireland)',
          url:'https://assets.hpra.ie/products/Human/16675/LicenseSPC_PA0298-002-001_15032011152035.pdf'
        } ]
      }
    };
  }
  if(!window.IV_DOSE['mannitol']){
    window.IV_DOSE['mannitol']={
      conc:'10',
      adult:{text:'فشل كلوي حاد: 50–200 جم في 24 ساعة (500–2000 مل من محلول 10%) — وأقصى 50 جم (500 مل) في المرة الواحدة · ارتفاع ضغط المخ أو العين: 1.5–2 جم/كجم (15–20 مل/كجم) على 30–60 دقيقة',
        max:'200 جم/24 ساعة',
        src:'Mannitol 10% Solution for Infusion BP — SmPC 4.2 (emc, UK)',
        url:'https://www.medicines.org.uk/emc/product/1839/smpc',
        quote:'The general dose range is 50 to 200 g mannitol (500 ml to 2000 ml/day) in a 24 hour period, with a dosage limit of 50 g (500ml mannitol) on any one occasion. In most instances, adequate response will be achieved at a dosage of 50 to 100 g mannitol/day (500 ml to 1000 ml /day). The usual dose is 1.5 to 2g/kg bw (15 to 20 ml/kg bw), infused over 30 to 60 minutes.'},
      child:{text:'0.5–1.5 جم/كجم (5–15 مل/كجم) — وتتكرر مرة أو مرتين بعد 4–8 ساعات لو لزم · جرعة اختبار في القصور الكلوي: 200 مجم/كجم (2 مل/كجم) على 3–5 دقايق',
        max:'1.5 جم/كجم للجرعة',
        src:'Mannitol 10% Solution for Infusion BP — SmPC 4.2 (emc, UK)',
        url:'https://www.medicines.org.uk/emc/product/1839/smpc',
        quote:'In renal insufficiency, the test dose should be 200 mg mannitol/kg bw (2 ml/kg bw) over 3-5 minutes. The treatment dose ranges from 0.5 to 1.5 g/kg bw (5 ml/kg bw to 15 ml/kg bw). This dose may be repeated once or twice, after an interval of 4 to 8 hours, if necessary.'}
    };
  }
}catch(e){}

// ===== أسيتيل سيستايين 600 مجم فموي — NACSYS 600mg Effervescent Tablets SmPC 4.2 (emc 8576) =====
window.DS_ACETYLCYS600={
  src:'NACSYS 600 mg Effervescent Tablets — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/8576/smpc',
  big:'قرص فوار واحد (600 مجم) مرة واحدة يوميًا',
  cap:'مرة واحدة في اليوم',
  extra:'يُذاب القرص في نص كوباية ماء ويُشرب فورًا · للمرضى اللي عندهم كحة ضعيفة يُفضّل الصباح.',
  quote:'Adults: 1 effervescent tablet of 600 mg once daily. Dissolve NACSYS 600 mg effervescent tablets in half a glass of water. This produces a solution that may be consumed immediately.',
  kidNote:'الفاعلية والسلامة مش متأسسة في الأطفال 2 سنة وأكثر — فيه أشكال تانية من الأسيتيل سيستايين أنسب للأطفال.',
  kidQuote:'Children older than 2 years of age and adolescents: The safety and efficacy is not established in children aged 2 years and older and adolescents. Other forms and strengths of Acetylcysteine are more suitable for children >2 and adolescents.'
};
function dsIsAcetylcys600Oral(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/acetylcysteine/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  const f=String(row&&row.form||''), n=String(row&&row.en||'').toLowerCase();
  const t=f+' '+n;
  if(/nebuli|inhal|بخاخ|فيال|أمبول|امبول|vial|ampoule|i\.v\.?|\biv\b|i\.m\.?|\bim\b|inject|infusion|\binf\b|inf\.|وريد|حقن/i.test(t)) return false;
  const st=(String(row&&row.strength||'')+' '+n).toLowerCase();
  if(!/600\s*mg/.test(st)) return false;
  // أقراص فوارة / أكياس / كبسولات فموية
  if(!/فوار|effervesc|أقراص|اقراص|\btabs?\b|tablet|sachet|أكياس|اكياس|كبسول|capsul/i.test(t)) return false;
  return true;
}
function dsAcetylcys600Html(row){
  if(!dsIsAcetylcys600Oral(row)) return null;
  const d=window.DS_ACETYLCYS600; if(!d) return null;
  if(DS.mode==='adult'){
    return '<div class="ds-dose-big" style="font-size:19px;">'+esc(d.big)+'</div>'+
      '<div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
      '<div class="ds-hint">'+esc(d.extra)+'</div>'+
      '<div class="ds-ref">مذيب للبلغم (موكوليتيك) — للاستخدام بالفم فقط.</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الكبار · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.quote)+'</div>'+
      '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  }
  return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div>'+
    '<div class="empty-state">'+esc(d.kidNote)+'</div>'+
    '<div class="ds-ref">مفيش جرعة أطفال معتمدة للشكل ده — جرعة الكبار متعرضش على الأطفال.</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.kidQuote)+'</div>';
}

// ===== مضادات الفطريات الموضعية: كلوتريمازول 1% (emc 102509) · ميكونازول 2% (emc 443) =====
window.DS_TOP_ANTIFUNGAL={
  clotrimazole:{
    src:'Clotrimazole 1% w/w Cream — SmPC 4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/102509/smpc',
    big:'يُدهن على المنطقة المصابة 2–3 مرات يوميًا',
    cap:'العلاج يستمر أسبوعين على الأقل للكانديدا وشهر للفطريات الجلدية',
    extra:'طبقة رقيقة وتُفرك بلطف · شريط نصف سم يكفي مساحة كف اليد · لو القدمين تُغسل وتُجفف جيدًا بين الصوابع الأول.',
    quote:'The cream should be applied thinly and evenly to the affected area 2 – 3 times daily and rubbed in gently. A strip of cream (½ cm long) is enough to treat an area of about the size of the hand. Treatment should be continued for at least one month for dermatophyte infections, or for at least two weeks for candidal infections. There is no separate dosage schedule for the young or elderly.'
  },
  tioconazole:{
    src:'TROSYD 1% crema — RCP 4.2 (AIFA, IT)',
    url:'https://api.aifa.gov.it/aifa-bdf-eif-be/1.0.0/organizzazione/51/farmaci/25647/stampati?ts=RCP',
    big:'يُدهن على المنطقة المصابة مرتين يوميًا — صباحًا ومساءً',
    cap:'7 أيام في النخالية المبرقشة · 2–4 أسابيع للفطريات الجلدية والكانديدا · لحد 6 أسابيع في القدم الرياضي الشديد',
    extra:'دهان بمساج خفيف على الجلد المصاب والجلد اللي حواليه مباشرة · المدة بتختلف حسب نوع الفطر ومكان الإصابة.',
    quote:'Il medicinale va applicato mediante un leggero massaggio due volte al giorno, mattina e sera, sulla cute affetta e su quella immediatamente circostante. La durata del trattamento richiesto per ottenere la guarigione varia da paziente a paziente ed in relazione all\'agente infettante e alla sede di infezione. Un trattamento di 7 giorni è di solito sufficiente per ottenere la guarigione nella maggior parte dei pazienti con Pityriasis versicolor, mentre possono essere necessarie fino a 6 settimane di trattamento in caso di gravi forme di Tinea pedis (piede d\'atleta), specialmente per quanto riguarda la varietà clinica cronica ipercheratosica. La durata del trattamento richiesto per infezioni dermatofitiche ad altre localizzazioni (corpo, pieghe cutanee) per Candidiasi ed Eritrasma è di solito compresa tra le 2 e le 4 settimane.'
  },
  miconazole:{
    src:'Daktarin 2% w/w Cream — SmPC 4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/443/smpc',
    big:'يُدهن على المنطقة المصابة مرتين يوميًا',
    cap:'العلاج يستمر من 2 إلى 6 أسابيع حسب المكان والشدة',
    extra:'يُفرك بالصبع حتى يتشرب تمامًا · يُستمر أسبوع على الأقل بعد اختفاء الأعراض · لو الأظافر: مرة أو مرتين يوميًا.',
    quote:'For all ages: Fungal infections of the skin: Apply some cream to the lesions two times daily. Rub the cream into the skin with your finger until it has fully penetrated. The duration of therapy varies from 2 to 6 weeks depending on the localisation and the severity of the lesion. Treatment should be continued at least one week after disappearance of all signs and symptoms. Nail infections: Apply the cream once or twice daily to the lesions.'
  }
};
function dsTopAntifungalPick(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(/clotrimazole/.test(a)) return 'clotrimazole';
  if(/tioconazole/.test(a)){
    const st=String(row&&(row.st||row.strength)||'');
    const fm=String(row&&row.form||'')+' '+String(row&&row.en||'');
    if(/محلول|نقط|solution|drops/i.test(fm)) return null;
    return /(^|[^0-9.,])1\s*%/.test(st) ? 'tioconazole' : null;
  }
  if(/miconazole/.test(a)) return 'miconazole';
  return null;
}
function dsIsTopAntifungalTopical(row){
  if(!dsTopAntifungalPick(row)) return false;
  // منتجات مركّبة (مع كورتيزون مثلاً) ليها نشرة مختلفة — نسيبها تحت المراجعة
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  const t=(String(row&&row.form||'')+' '+String(row&&row.en||'')).toLowerCase();
  // موضعي جلدي بس — مش لبوس/تحاميل مهبلية ولا أقراص ولا حقن ولا فم
  if(/لبوس|تحاميل|pessar|vaginal|مهبل|أقراص|اقراص|tablet|\btabs?\b|كبسول|capsul|حقن|injection|infusion|أمبول|امبول|vial|ampoule|فم|oral|شراب|syrup|susp|معلق|قطرة|نقط|drops|بخاخ|spray|غسول فم|mouth/i.test(t)) return false;
  if(!/كريم|مرهم|دهان|جل|\bgel\b|لوشن|lotion|بودرة|powder|cream|ointment|محلول|solution/i.test(t)) return false;
  return true;
}
function dsTopAntifungalHtml(row){
  if(!dsIsTopAntifungalTopical(row)) return null;
  const key=dsTopAntifungalPick(row); const d=window.DS_TOP_ANTIFUNGAL[key];
  if(!d) return null;
  let devAttr=''; try{ if(dsDeviceOf(row)==='topical') devAttr=' data-dev="topical"'; }catch(e){}
  return '<div class="ds-rule"'+devAttr+'></div><div class="ds-dose-big" style="font-size:19px;">'+esc(d.big)+'</div>'+
    '<div class="dg-kv"><span>مدة العلاج</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">دهان موضعي على الجلد — مش للفم ولا للعين ولا للمهبل.</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== حمض الفوليك 5 مجم أقراص — Folic Acid 5mg Tablets SmPC 4.2 (emc 14604) =====
window.DS_FOLIC5={
  src:'Folic Acid 5 mg Tablets — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/14604/smpc',
  big:'5 مجم مرة واحدة يوميًا',
  cap:'حتى 15 مجم يوميًا في حالات سوء الامتصاص',
  extra:'في أنيميا نقص الفولات: 5 مجم يوميًا لمدة 4 شهور · للوقاية من عيوب الأنبوب العصبي: 5 مجم يوميًا تبدأ قبل الحمل وتستمر خلال الثلث الأول.',
  quote:'Adults (including the elderly): In folate deficient megaloblastic anaemia: 5mg daily for 4 months; up to 15mg daily may be necessary for malabsorption states. In drug induced folate deficiency: 5mg daily for 4 months; up to 15mg daily may be necessary for malabsorption states. Prevention of neural tube defects in women known to be at risk: 5mg daily started before conception and continued throughout the first trimester.'
};
function dsIsFolic5(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/folic acid/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  const t=(String(row&&row.form||'')+' '+String(row&&row.en||'')).toLowerCase();
  if(!/أقراص|اقراص|\btabs?\b|tablet/i.test(t)) return false;
  if(/كبسول|capsul|شراب|syrup|susp|معلق|حقن|injection|أمبول|امبول|vial|ampoule|فوار|effervesc/i.test(t)) return false;
  let st=String(row&&row.strength||'').toLowerCase();
  if(!/\d/.test(st)) st=String(row&&row.en||'').toLowerCase();
  return /\b5\s*mg\b/.test(st) || /\b5\s*مجم\b/.test(st);
}
function dsFolic5Html(row){
  if(!dsIsFolic5(row)) return null;
  if(DS.mode!=='adult') return null; // جرعة الأطفال مش في النشرة دي
  const d=window.DS_FOLIC5;
  return '<div class="ds-dose-big" style="font-size:19px;">'+esc(d.big)+'</div>'+
    '<div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">أقراص فموية — حمض فوليك.</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الكبار · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== تيربينافين أقراص 250 مجم — Terbinafine 250 mg Tablets SmPC 4.2 (emc 102562) =====
window.DS_TERB250={
  src:'Terbinafine 250 mg Tablets — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/102562/smpc',
  big:'قرص واحد (250 مجم) مرة واحدة يوميًا',
  cap:'مدة العلاج: 2–6 أسابيع لقدم الرياضي · 4 أسابيع لباقي الفطريات الجلدية',
  extra:'مدة العلاج بتعتمد على نوع العدوى وشدتها · مش موصى بيه في مرضى الكبد المزمن أو الكلى.',
  quote:'Adults: 250 mg once daily. The duration of treatment is varies according to the indication and the degree of severity of the infection. Skin infections — Tinea pedis (interdigital, plantar/moccasin-type): Tinea corporis: Tinea cruris: 2 to 6 weeks; 4 weeks.',
  kidBig:'قرص واحد (250 مجم) مرة واحدة يوميًا (للأطفال أكثر من 40 كجم)',
  kidCap:'مش موصى بيه للأطفال 20–40 كجم بالشكل ده',
  kidQuote:'Paediatric population: There is no data available in children under 2 years of age (usually <12kg). Children weighing >40kg 250mg (one 250mg tablet) once daily. This formulation is not recommended in children weighing 20-40kg (dose of 125mg) as the tablets cannot be broken into two equal halves, and other formulations should be used.'
};
function dsIsTerb250Oral(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/terbinafine/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  const t=(String(row&&row.form||'')+' '+String(row&&row.en||'')).toLowerCase();
  if(/كريم|مرهم|جل|\bgel\b|لوشن|lotion|cream|ointment|بخاخ|spray|قطرة|نقط|drops|powder|بودرة/i.test(t)) return false;
  if(!/أقراص|اقراص|\btabs?\b|tablet/i.test(t)) return false;
  let st=String(row&&row.strength||'').toLowerCase();
  if(!/\d/.test(st)) st=String(row&&row.en||'').toLowerCase();
  return /250\s*mg/.test(st);
}
function dsTerb250Html(row){
  if(!dsIsTerb250Oral(row)) return null;
  const d=window.DS_TERB250; if(!d) return null;
  const isChild=(DS.mode!=='adult');
  const am=isChild?((typeof dsAgeMonths==='function')?dsAgeMonths():null):null;
  if(isChild && am!=null && am<24*12){
    return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div>'+
      '<div class="empty-state">مفيش بيانات للأطفال أقل من سنتين</div>'+
      '<div class="ds-ref">النشرة بتقول: مفيش بيانات متاحة للأطفال أقل من سنتين (عادة أقل من 12 كجم).</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>';
  }
  const big=isChild?d.kidBig:d.big;
  const cap=isChild?d.kidCap:d.cap;
  const quote=isChild?d.kidQuote:d.quote;
  const lab=isChild?'جرعة الأطفال':'جرعة الكبار';
  return '<div class="ds-dose-big" style="font-size:19px;">'+esc(big)+'</div>'+
    '<div class="dg-kv"><span>مدة العلاج</span><b dir="auto">'+esc(cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">أقراص فموية — مضاد فطري.</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — '+esc(lab)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(quote)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== كليندامايسين كبسولات — Clindamycin 150 mg Capsules SmPC 4.2 (emc 1210) =====
window.DS_CLINDA={
  src:'Clindamycin 150 mg Capsules — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/1210/smpc',
  big:'150–300 مجم كل 6 ساعات (عدوى متوسطة الشدة)',
  cap:'300–450 مجم كل 6 ساعات في العدوى الشديدة',
  extra:'الجرعة بتعتمد على شدة العدوى · تُبلع كاملة مع كوباية ماء كامل.',
  quote:'Adults: Moderately severe infection, 150 ‑ 300 mg every six hours; severe infection, 300 ‑ 450 mg every six hours.',
  kidBig:'12–25 مجم/كجم في اليوم مقسّمة كل 6 ساعات',
  kidCap:'حسب شدة العدوى',
  kidQuote:'Paediatric population: Clindamycin capsules should only be used for children who are able to swallow capsules. Clindamycin should be dosed based on total body weight regardless of obesity. Doses of 12-25 mg/kg/day six hourly depending on the severity of the infection.'
};
function dsIsClindaCaps(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/clindamycin/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  const t=(String(row&&row.form||'')+' '+String(row&&row.en||'')).toLowerCase();
  if(/كريم|مرهم|جل|\bgel\b|لوشن|lotion|cream|ointment|بخاخ|spray|قطرة|نقط|drops|حقن|injection|infusion|أمبول|امبول|vial|ampoule|لبوس|تحاميل|suppositor/i.test(t)) return false;
  return /كبسول|capsul|\bcaps\b|أقراص|اقراص|\btabs?\b|tablet/i.test(t);
}
function dsClindaHtml(row){
  if(!dsIsClindaCaps(row)) return null;
  const d=window.DS_CLINDA;
  const isChild=(DS.mode!=='adult');
  const big=isChild?d.kidBig:d.big;
  const cap=isChild?d.kidCap:d.cap;
  const quote=isChild?d.kidQuote:d.quote;
  const lab=isChild?'جرعة الأطفال':'جرعة الكبار';
  return '<div class="ds-dose-big" style="font-size:19px;">'+esc(big)+'</div>'+
    '<div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">'+esc(cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">كبسولات/أقراص فموية — مضاد حيوي (لينكوساميد).</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — '+esc(lab)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(quote)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== فلوكونازول 150 مجم كبسولات — Fluconazole 150 mg Capsules SmPC 4.2 (emc 4438) =====
window.DS_FLUC150={
  src:'Fluconazole 150 mg Capsules — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/4438/smpc',
  big:'150 مجم جرعة واحدة بالفم',
  cap:'جرعة واحدة بس — مفيش جرعات متكررة للاستطباب ده',
  extra:'للكانديدا المهبلية أو التهاب الحشفة الكانديدي · للكبار من 16 إلى 60 سنة · مش موصى بيه أقل من 16 سنة ولا أكبر من 60 سنة.',
  quote:'In adults aged 16-60 years: Vaginal candidiasis or candidal balanitis – 150 mg single oral dose. Paediatric population: Not recommended in children aged under 16 years. Elderly: Not recommended in patients aged over 60 years.'
};
function dsIsFluc150(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/fluconazole/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  const t=(String(row&&row.form||'')+' '+String(row&&row.en||'')).toLowerCase();
  if(/كريم|مرهم|جل|\bgel\b|لوشن|lotion|cream|ointment|بخاخ|spray|قطرة|نقط|drops|حقن|injection|infusion|أمبول|امبول|vial|ampoule|لبوس|تحاميل|suppositor|غسول|vaginal wash/i.test(t)) return false;
  if(!/كبسول|capsul|\bcaps\b|أقراص|اقراص|\btabs?\b|tablet/i.test(t)) return false;
  let st=String(row&&row.strength||'').toLowerCase();
  if(!/\d/.test(st)) st=String(row&&row.en||'').toLowerCase();
  return /150\s*mg/.test(st);
}
function dsFluc150Html(row){
  if(!dsIsFluc150(row)) return null;
  const d=window.DS_FLUC150;
  const isChild=(DS.mode!=='adult');
  const am=isChild?((typeof dsAgeMonths==='function')?dsAgeMonths():null):null;
  if(isChild && (am==null || am<192)){
    return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div>'+
      '<div class="empty-state">مش موصى بيه للأطفال أقل من 16 سنة</div>'+
      '<div class="ds-ref">نشرة كبسولة 150 مجم مخصصة للكبار 16–60 سنة في الاستطباب ده.</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc('Paediatric population: Not recommended in children aged under 16 years.')+'</div>';
  }
  return '<div class="ds-dose-big" style="font-size:19px;">'+esc(d.big)+'</div>'+
    '<div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">كبسولة فموية — مضاد فطري (أزول).</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الكبار · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== بيسوبرولول أقراص — Bisoprolol Fumarate 5 mg Tablets SmPC 4.2 (emc 13704) =====
window.DS_BISO={
  src:'Bisoprolol Fumarate 5 mg Film-coated Tablets — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/13704/smpc',
  lines:[
    ['ارتفاع ضغط الدم أو الذبحة الصدرية المستقرة','يبدأ 5 مجم مرة يوميًا · المعتاد 10 مجم · السقف 20 مجم/يوم'],
    ['قصور القلب المزمن المستقر','يبدأ 1.25 مجم ويتزوّد كل أسبوع (2.5 ← 3.75 ← 5 ← 7.5) لحد 10 مجم · السقف 10 مجم/يوم']
  ],
  cap:'20 مجم/يوم للضغط والذبحة · 10 مجم/يوم لقصور القلب · 10 مجم/يوم لو وظايفة الكلى أو الكبد ضعيفة شديد',
  extra:'مرة واحدة يوميًا في نفس الميعاد · مينفعش يتوقف فجأة — الجرعة بتنزل بالنص كل أسبوع · الضغط والنبض بيتقاسوا في أول التزويد',
  quote:'Treatment of hypertension and chronic stable angina pectoris — Adults: The dosage should be individually adjusted. It is recommended to start with 5 mg per day. The usual dose is 10 mg once daily with a maximum recommended dose of 20 mg per day.',
  quote2:'Treatment of stable chronic heart failure — The treatment with bisoprolol is to be started with a gradual uptitration according to the following steps: 1.25 mg once daily for 1 week, if well tolerated increase to 2.5 mg once daily for a further week, if well tolerated increase to 3.75 mg once daily for a further week, if well tolerated increase to 5 mg once daily for the 4 following weeks, if well tolerated increase to 7.5 mg once daily for the 4 following weeks, if well tolerated increase to 10 mg once daily for the maintenance therapy. The maximum recommended dose is 10 mg once daily.',
  quote3:'In patients with severe renal impairment (creatinine clearance < 20 ml/min) and in patients with severe hepatic function disorders the dose should not exceed 10 mg once daily.',
  kidQuote:'Paediatric population: There is no experience with bisoprolol in children, therefore its use cannot be recommended for children.'
};
function dsIsBisoTab(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/bisoprolol/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  const t=(String(row&&row.form||'')+' '+String(row&&row.en||'')).toLowerCase();
  if(/حقن|injection|infusion|أمبول|امبول|vial|ampoule|قطرة|نقط|drops|لبوس|تحاميل|suppositor|كريم|مرهم|جل\b|gel|patch|لاصق/i.test(t)) return false;
  // استبعاد المركّب: الكاتالوج بيسجّل بيسوبرولول بس كمادة فعالة في المنتجات المدمجة
  const nm=String(row&&row.en||'').toLowerCase();
  if(/\d\s*\/\s*\d/.test(nm)) return false;
  if(/plus|combi|amlo|\-d\b|\bh\b|hydrochloro|prel|lodoz/i.test(nm)) return false;
  if(/كبسول|capsul|\bcaps\b|أقراص|اقراص|\btab|tablet|film|أغشية|اغشية|orodispers/i.test(t)) return true;
  // شكل فاضي في الكاتالوج: نقبل لو الاسم فيه تركيز مجم (2.5/5/7.5/10)
  const st=String(row&&row.strength||'')+' '+String(row&&row.en||'').toLowerCase();
  return /(^|[^0-9.])(1\.25|2\.5|3\.75|5|7\.5|10)\s*mg/i.test(st) && !/plus|\/\s*\d|hct|hydrochloro|amlo|amlodip/i.test(String(row&&row.en||''));
}
function dsBisoHtml(row){
  if(!dsIsBisoTab(row)) return null;
  const d=window.DS_BISO;
  const isChild=(DS.mode!=='adult');
  const am=isChild?((typeof dsAgeMonths==='function')?dsAgeMonths():null):null;
  if(isChild && (am==null || am<216)){
    return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div>'+
      '<div class="empty-state">مش موصى بيه للأطفال — مفيش خبرة كافية على بيسوبرولول في الأطفال</div>'+
      '<div class="ds-ref">الجرعات فوق للكبار بس.</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>';
  }
  const rows=d.lines.map(function(x){
    return '<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px dashed #dfe6e2;">'+
      '<div style="flex:0 0 40%;font-size:13px;color:#3d5a4c;font-weight:600;">'+esc(x[0])+'</div>'+
      '<div style="flex:1;font-size:15px;font-weight:700;color:#0d6b45;" dir="auto">'+esc(x[1])+'</div></div>';
  }).join('');
  return '<div class="ds-dose-big" style="font-size:17px;margin-bottom:2px;">مرة واحدة يوميًا — الجرعة حسب الاستطباب</div>'+
    '<div style="margin-top:4px;">'+rows+'</div>'+
    '<div class="dg-kv" style="margin-top:8px;"><span>أقصى جرعة</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">أقراص/أغشية فموية — حاصر بيتا انتقائي (بيتا-1).</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الكبار · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote2)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote3)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== توحيد اسم الشكل وطريقة الاستخدام مع خانة الشكل الفعلية للصنف =====
// قاعدة: نص الكارت (خارج الاقتباس الحرفي) لازم يطابق شكل الصنف.
// قرص · قرص فوار · كبسولة · كيس · لبوس — ومعاهم طريقة الاستخدام الصح.
function dsFormFam(row){
  const f=String(row&&row.form||'').trim(), n=String(row&&row.en||'').toLowerCase();
  const eff=/فوار|effervesc|eff\./.test(f+' '+n);
  if(/كيس|أكياس|اكياس/.test(f)) return 'sachet';
  if(/كبسول/.test(f)) return 'caps';
  if(/أقراص|اقراص/.test(f)) return eff?'efftab':'tab';
  if(/لبوس|تحاميل/.test(f)) return 'supp';
  if(/قطرة|نقط/.test(f)) return 'drop';
  if(/مرهم|كريم|جل|لوشن|بخاخ/.test(f)) return 'top';
  if(/معلق|محلول|شراب|سائل/.test(f)) return /eye|ear|ophthalm|otic|nasal/.test(f+' '+n)?'drop':'liq';
  if(/حقن|أمبول|امبول|فيال/.test(f)) return 'inj';
  if(/sachet|granul/.test(n)) return 'sachet';
  if(/capsul|caps\b/.test(n)) return 'caps';
  if(/tablet|tab\b|tap\b|f\.c\.tab/.test(n)) return eff?'efftab':'tab';
  if(/suppositor/.test(n)) return 'supp';
  if(/drops|ophthalm|eye drop|ear drop/.test(n)) return 'drop';
  if(/injection|infusion|vial|ampoule/.test(n)) return 'inj';
  if(/cream|ointment|gel\b|lotion|spray/.test(n)) return 'top';
  // استنتاج من الاسم لما خانة الشكل فاضية — كلمة شكل صريحة بس
  if(/oral film|orodispersible film|dissolvable film|\bfilms?\b/.test(n)) return 'film';
  if(/pessar|suppositor|rectal supp|supps?\b/.test(n)) return 'supp';
  if(/\bvial\b|ampoule|\bi\.v\b|iv inf|infusion|injection/.test(n)) return 'inj';
  if(/\bdrops\b|قطرة|نقط/.test(n)) return 'drop';
  if(/sachet|granul/.test(n)) return 'sachet';
  return '';
}
// أسماء الأشكال الصلبة الفموية اللي بنصححها (آمنة: نفس الجرعة، وطريقة الاستخدام معروفة)
const DS_SOLID_NOUN=/قرص فوار|أقراص فوارة|قرص|أقراص|كبسولة|كبسولات|كبسول|كيس|أكياس|اكياس/g;
const DS_SOLID_TEST=/قرص|أقراص|كبسولة|كبسولات|كبسول|كيس|أكياس|اكياس/;
function dsFormNoun(fam){
  if(fam==='tab') return 'قرص';
  if(fam==='efftab') return 'قرص فوار';
  if(fam==='caps') return 'كبسولة';
  if(fam==='sachet') return 'كيس';
  if(fam==='supp') return 'لبوس';
  if(fam==='film') return 'غشاء';
  return '';
}
function dsFormHowTo(fam){
  if(fam==='caps') return 'تُبلع كاملة مع كوباية ماء';
  if(fam==='sachet') return 'يُذاب الكيس في شوية ماء ويُشرب فورًا';
  if(fam==='efftab') return 'يُذاب القرص الفوار في نص كوباية ماء ويُشرب فورًا';
  if(fam==='tab') return 'يُبلع مع كوباية ماء';
  if(fam==='supp') return 'يُدخل في فتحة الشرج';
  return '';
}
function dsFormFix(html, row){
  if(!html) return html;
  const fam=dsFormFam(row);
  if(!fam) return html;
  // افصل الاقتباس الحرفي — عمره ما بيتغير
  const quotes=[];
  let s=String(html).replace(/<div class="ds-quote"[^>]*>[\s\S]*?<\/div>/g, function(m){ quotes.push(m); return '\u0000Q'+(quotes.length-1)+'\u0000'; });
  const solid=/^(tab|efftab|caps|sachet|supp|film)$/.test(fam);
  if(!solid && fam!==''){
    // شكل غير فموي صلبة والكارت بيتكلم عن قرص/كبسولة/كيس → تحت المراجعة (مش تخمين)
    const _plain=s.replace(/<[^>]+>/g,' ');
    if(DS_SOLID_TEST.test(_plain)){
      s='<div class="empty-state" style="font-weight:700;">تحت المراجعة</div>'+
        '<div class="ds-hint">نص المرجع بيتكلم عن شكل فموي والصنف شكل مختلف ('+esc(String(row&&row.form||row&&row.en||''))+') — محتاج مراجعة بشرية.</div>';
    }
  } else {
    const noun=dsFormNoun(fam), how=dsFormHowTo(fam);
    // 1) اسم الشكل الأول — عشان مايطلعش «القرص فوار» بدل «القرص الفوار»
    s=s.replace(DS_SOLID_NOUN, noun);
    s=s.replace(/القرص فوار/g,'القرص الفوار').replace(/القرص الفوار الفوار/g,'القرص الفوار');
    s=s.replace(/قرص فوار الفوار/g,'قرص فوار');
    // 2) طريقة الاستخدام (بعد تبديل الاسم، والجُملة كلها بتتبدل بنص واحد سليم)
    if(how) s=s.replace(/(تُذاب|يُذاب|تذاب|يذاب|تُبلع|يُبلع|تبلع|يبلع)\s+(ال)?(قرص فوار|قرص|كبسولة|كبسول|كيس)[^·<]{0,70}/g, how);
    // 3) تصحيح الجُملة اللي بقت مكررة أو ناقصة
    s=s.replace(/(تُبلع كاملة مع كوباية ماء)\s*(ال)?(كبسولة|قرص|كيس)/g,'$1');
    // مطابقة النوع: كبسولة واحدة · كيس واحد · قرص واحد · لبوس واحد
    if(fam==='caps') s=s.replace(/كبسولة\s+واحد(?!ة)/g,'كبسولة واحدة');
    if(fam==='sachet'||fam==='tab'||fam==='efftab') s=s.replace(/(كيس|قرص)\s+واحدة/g,'$1 واحد');

  }
  s=s.replace(/\u0000Q(\d+)\u0000/g, function(_,i){ return quotes[Number(i)]; });
  // لو الاقتباس الحرفي نفسه عن شكل تاني، نوضّح إن الجرعة واحدة والاستخدام فوق حسب شكل الصنف
  if(solid){
    const qt=quotes.join(' ').replace(/<[^>]+>/g,' ');
    const srcForm = /effervesc|فوار/i.test(qt) ? 'قرص فوار' :
                    (/sachet|granul|كيس/i.test(qt) ? 'كيس' :
                    (/capsul|كبسول/i.test(qt) ? 'كبسولة' :
                    (/suppositor|لبوس/i.test(qt) ? 'لبوس' :
                    (/tablet|tab\b|قرص/i.test(qt) ? 'قرص' : ''))));
    const myNoun=dsFormNoun(fam);
    const formsFound=[/effervesc|فوار/i.test(qt),/sachet|granul|كيس/i.test(qt),/capsul|كبسول/i.test(qt),/suppositor|لبوس/i.test(qt),/tablet|tab\b|قرص/i.test(qt)].filter(Boolean).length;
    if(srcForm && myNoun && srcForm!==myNoun && formsFound===1){
      s += '<div class="ds-hint" style="margin-top:6px;">الاقتباس اللي فوق من نشرة '+srcForm+' — الجرعة هي هي، وطريقة الاستخدام المكتوبة فوق متظبطة على شكل الصنف ('+myNoun+').</div>';
    }
  }
  return s;
}

// ===== كاربامازيبين أقراص — Tegretol 200mg Tablets SmPC 4.2 (emc 7845) =====
window.DS_CARBA={
  src:'Tegretol 200mg Tablets — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/7845/smpc',
  lines:[
    ['الصرع','يبدأ 100–200 مجم مرة أو مرتين يوميًا ويزيد بالتدريج · المعتاد 800–1200 مجم/يوم'],
    ['ألم العصب الخامس','يبدأ 200–400 مجم/يوم ويزيد لحد ما الألم يخف · المعتاد 200 مجم 3–4 مرات'],
    ['الوقاية من نوبة الهوس/الاكتئاب (لما الليثيوم ميفيدش)','يبدأ 400 مجم/يوم · المعتاد 400–600 مجم/يوم']
  ],
  cap:'السقف: 2000 مجم/يوم في الصرع · 1200 مجم/يوم في ألم العصب الخامس · 1600 مجم/يوم في الوقاية الوجدانية',
  extra:'بيتبلع مع شوية ماء (مع الأكل أو بعده) · ممنوع يتوقف فجأة — لازم ينزّل بالتدريج · قياس مستوى الدواء في الدم بيساعد في ضبط الجرعة · لو الصنف CR/XR/SR (ممتد المفعول) يُبلع كامل ومش يتكسر',
  quote:'Epilepsy — Adults: It is advised that with all formulations of Tegretol, a gradually increasing dosage scheme is used and this should be adjusted to suit the needs of the individual patient. Tegretol should be taken in a number of divided doses although initially 100-200mg once or twice daily is recommended. This may be followed by a slow increase until the best response is obtained, often 800-1200mg daily. In some instances, 1600mg or even 2000mg daily may be necessary.',
  quote2:'Trigeminal neuralgia — Slowly raise the initial dosage of 200-400mg daily until freedom from pain is achieved (normally at 200mg 3-4 times daily). In the majority of patients a dosage of 200mg 3 or 4 times a day is sufficient to maintain a pain free state. In some instances, doses of 1600mg Tegretol daily may be needed. However, once the pain is in remission, the dosage should be gradually reduced to the lowest possible maintenance level. Maximum recommended dose is 1200mg/day.',
  quote3:'For the prophylaxis of manic depressive psychosis in patients unresponsive to lithium therapy: Initial starting dose of 400mg daily, in divided doses, increasing gradually until symptoms are controlled or a total of 1600mg given in divided doses is reached. The usual dosage range is 400-600mg daily, given in divided doses.',
  kidBig:'10–20 مجم/كجم/يوم مقسّمة على جرعات',
  kidCap:'6–15 سنة: السقف 1000 مجم/يوم · أكبر من 15 سنة: 1200 مجم/يوم · أقل من 6 سنوات: 35 مجم/كجم/يوم',
  kidExtra:'الأقراص مش موصى بيها للأطفال الصغيرين جدًا — استخدم الشكل المناسب لسن الطفل.',
  kidQuote:'Paediatric population: Usual dosage 10-20mg/kg bodyweight daily taken in several divided doses. Maximum recommended dose — Up to 6 years of age: 35mg/kg/day; 6 to15 years of age: 1000mg/day; >15 years of age: 1200mg/day. Tegretol tablets are not recommended for very young children.'
};
function dsIsCarbaTab(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/carbamazepine/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  // أقراص بس (عادي/ممتد) — الشراب والمعلق واللبوس بره القاعدة
  const fam=(typeof dsFormFam==='function')? dsFormFam(row) : '';
  if(fam!=='tab' && fam!=='efftab') return false;
  const t=String(row&&row.form||'')+' '+String(row&&row.en||'').toLowerCase();
  if(/شراب|syrup|معلق|susp|لبوس|تحاميل|suppositor|قطرة|نقط|drops|حقن|injection|أمبول|vial/i.test(t)) return false;
  return true;
}
function dsCarbaHtml(row){
  if(!dsIsCarbaTab(row)) return null;
  const d=window.DS_CARBA;
  const isChild=(DS.mode!=='adult');
  const am=isChild?((typeof dsAgeMonths==='function')?dsAgeMonths():null):null;
  if(isChild){
    return '<div class="ds-dose-big" style="font-size:19px;">'+esc(d.kidBig)+'</div>'+
      '<div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">'+esc(d.kidCap)+'</b></div>'+
      '<div class="ds-hint">'+esc(d.kidExtra)+'</div>'+
      '<div class="ds-ref">أقراص فموية — مضاد للصرع.</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الأطفال · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>'+
      '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  }
  const rows=d.lines.map(function(x){
    return '<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px dashed #dfe6e2;">'+
      '<div style="flex:0 0 42%;font-size:13px;color:#3d5a4c;font-weight:600;">'+esc(x[0])+'</div>'+
      '<div style="flex:1;font-size:15px;font-weight:700;color:#0d6b45;" dir="auto">'+esc(x[1])+'</div></div>';
  }).join('');
  return '<div class="ds-dose-big" style="font-size:17px;margin-bottom:2px;">الجرعة بتزيد بالتدريج — حسب الاستطباب</div>'+
    '<div style="margin-top:4px;">'+rows+'</div>'+
    '<div class="dg-kv" style="margin-top:8px;"><span>أقصى جرعة</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">أقراص فموية — مضاد للصرع (كاربامازيبين).</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الكبار · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote2)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote3)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== أسيكلوفير أقراص/كبسولات — Aciclovir 400 mg Tablets SmPC 4.2 (emc 4335) =====
window.DS_ACY={
  src:'Aciclovir 400 mg Tablets — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/4335/smpc',
  lines:[
    ['هربس بسيط — علاج النوبة','200 مجم 5 مرات يوميًا كل ~4 ساعات (من غير جرعة الليل) لمدة 5 أيام'],
    ['هربس بسيط — منع التكرار','200 مجم 4 مرات يوميًا كل ~6 ساعات · وممكن 400 مجم مرتين يوميًا'],
    ['الوقاية عند نقص المناعة','200 مجم 4 مرات يوميًا (الحالات الشديدة: 400 مجم × 4)'],
    ['الحزام الناري أو الجديري','800 مجم 5 مرات يوميًا كل ~4 ساعات لمدة 7 أيام']
  ],
  cap:'السقف في الاستطباب: 800 مجم × 5 مرات يوميًا (حزام ناري/جديري · 7 أيام) · 200 مجم × 5 مرات (هربس · 5 أيام)',
  extra:'ابدأ في أقرب وقت — الجديري أحسن نتيجة لو العلاج بدأ خلال 24 ساعة من ظهور الطفح · اشرب ماء كتير · لو الكلى ضعيفة الجرعة بتتظبط · جرعة الليل بتتُحذف في نظام الـ5 مرات',
  quote:'Treatment of herpes simplex infections: 200 mg Aciclovir should be taken five times daily at approximately four hourly intervals omitting the night time dose. Treatment should continue for 5 days, but in severe initial infections this may have to be extended.',
  quote2:'Suppression of herpes simplex infections in immunocompetent patients: 200 mg Aciclovir should be taken four times daily at approximately six-hourly intervals. Many patients may be conveniently managed on a regimen of 400 mg Aciclovir twice daily at approximately twelve-hourly intervals.',
  quote3:'Prophylaxis of herpes simplex infections in immunocompromised patients: 200 mg Aciclovir should be taken four times daily at approximately six-hourly intervals. In severely immunocompromised patients (e.g. after marrow transplant) or in patients with impaired absorption from the gut, the dose can be doubled to 400 mg Aciclovir.',
  quote4:'Treatment of varicella and herpes zoster infections: 800 mg Aciclovir should be taken five times daily at approximately four-hourly intervals, omitting the night time dose. Treatment should continue for seven days.',
  kidBig:'حسب السن — 4 مرات يوميًا',
  kidCap:'هربس: من 2 سنة وأكثر جرعة الكبار · أقل من سنتين نص جرعة الكبار · جديري: 6 سنوات وأكثر 800 مجم × 4 · 2–5 سنوات 400 مجم × 4 · أقل من سنتين 200 مجم × 4 · أو 20 مجم/كجم × 4 (بحد أقصى 800 مجم)',
  kidExtra:'مدة علاج الجديري 5 أيام · هربس حديثي الولادة بيتعالج بالوريد مش بالأقراص.',
  kidQuote:'Treatment of herpes simplex infections, and prophylaxis of herpes simplex infections in the immunocompromised: Children aged two years and over should be given adult dosages and children below the age of two years should be given half the adult dose. Treatment of varicella infection — 6 years and over: 800 mg Aciclovir four times daily; 2 - 5 years: 400 mg Aciclovir four times daily; Under 2 years: 200 mg Aciclovir four times daily. Treatment should continue for five days. Dosing may be more accurately calculated as 20 mg/kg bodyweight (not to exceed 800 mg) Aciclovir four times daily.'
};
function dsIsAcyOral(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(/valacyclovir|valaciclovir/.test(a)) return false;
  if(!/(^|[^a-z])(acyclovir|aciclovir)([^a-z]|$)/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  // فالاسيكلوفير مش أسيكلوفير — جرعته مختلفة تمامًا
  const nm=String(row&&row.en||'').toLowerCase();
  if(/valtrex|valac|valtrovir|valysernex|viroclear|valcyclo/.test(nm)) return false;
  const fam=(typeof dsFormFam==='function')? dsFormFam(row) : '';
  if(fam!=='tab' && fam!=='efftab' && fam!=='caps') return false;
  const t=String(row&&row.form||'')+' '+nm;
  if(/كريم|مرهم|جل|cream|ointment|gel|قطرة|نقط|drops|eye|فموي\s*معلق|معلق|susp|شراب|syrup|فيال|vial|حقن|injection|i\.v|لبوس|تحاميل/i.test(t)) return false;
  return true;
}
function dsAcyHtml(row){
  if(!dsIsAcyOral(row)) return null;
  const d=window.DS_ACY;
  const isChild=(DS.mode!=='adult');
  if(isChild){
    return '<div class="ds-dose-big" style="font-size:19px;">'+esc(d.kidBig)+'</div>'+
      '<div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">'+esc(d.kidCap)+'</b></div>'+
      '<div class="ds-hint">'+esc(d.kidExtra)+'</div>'+
      '<div class="ds-ref">أقراص/كبسولات فموية — مضاد فيروسات.</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الأطفال · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>'+
      '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  }
  const rows=d.lines.map(function(x){
    return '<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px dashed #dfe6e2;">'+
      '<div style="flex:0 0 40%;font-size:13px;color:#3d5a4c;font-weight:600;">'+esc(x[0])+'</div>'+
      '<div style="flex:1;font-size:15px;font-weight:700;color:#0d6b45;" dir="auto">'+esc(x[1])+'</div></div>';
  }).join('');
  return '<div class="ds-dose-big" style="font-size:17px;margin-bottom:2px;">الجرعة حسب الاستطباب</div>'+
    '<div style="margin-top:4px;">'+rows+'</div>'+
    '<div class="dg-kv" style="margin-top:8px;"><span>أقصى جرعة</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">أقراص/كبسولات فموية — مضاد فيروسات (أسيكلوفير).</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الكبار · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote2)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote3)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote4)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== ميترونيدازول أقراص — Metronidazole 400 mg Tablets SmPC 4.2 (emc 12817) =====
window.DS_METRO={
  src:'Metronidazole 400 mg Tablets — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/12817/smpc',
  lines:[
    ['عدوى لاهوائية (علاج)','800 مجم أول جرعة ثم 400 مجم كل 8 ساعات · ~7 أيام'],
    ['وقاية قبل جراحة القولون/الحوض','400 مجم كل 8 ساعات في الـ24 ساعة اللي قبل العملية'],
    ['التريكوموناس','2000 مجم جرعة واحدة · أو 200 مجم 3 مرات/يوم · أو 400 مجم مرتين/يوم · 5–7 أيام'],
    ['التهاب المهبل البكتيري','400 مجم مرتين يوميًا 5–7 أيام · أو 2000 مجم جرعة واحدة'],
    ['الجيارديا','2000 مجم مرة واحدة يوميًا 3 أيام · أو 400 مجم 3 مرات/يوم'],
    ['الأميبا المعوية','800 مجم 3 مرات يوميًا 5 أيام (المرض الغزوي) · أو 400 مجم 3 مرات/يوم'],
    ['التهاب اللثة التقرحي الحاد','200 مجم 3 مرات يوميًا 3 أيام']
  ],
  cap:'السقف: 2400 مجم/يوم في الأميبا · و2000 مجم في الجرعة الواحدة (تريكوموناس/جيارديا/التهاب مهبل بكتيري)',
  extra:'بيتبلع مع الأكل · ممنوع كحول أثناء العلاج ولمدة 48 ساعة بعده (تفاعل شبيه بالأنتابيوز)',
  quote:'Anaerobic infections — Adults: 800 mg followed by 400 mg 8 hourly. The duration of a course of metronidazole treatment is about 7 days but it will depend upon the seriousness of the patient\'s condition as assessed clinically and bacteriologically.',
  quote2:'Prophylaxis against anaerobic infection — Adults: 400 mg 8 hourly during 24 hours immediately preceding operation followed by post-operative intravenous or rectal administration until the patient is able to take tablets.',
  quote3:'Protozoal and other infections — Urogenital trichomoniasis: Adults and children over 10 years: 2000 mg as a single dose, or 200 mg three times daily or 400 mg twice daily. Bacterial vaginosis: 400 mg twice daily or 2000 mg as a single dose. Amoebiasis (a) Invasive intestinal disease in susceptible subjects: 800 mg three times daily for 5 days. Giardiasis: 2000 mg once daily or 400 mg three times daily. Acute ulcerative gingivitis: 200 mg three times daily for 3 days.',
  quote4:'Alcohol: Patients should be advised not to take alcohol during metronidazole therapy and for at least 48 hours afterwards because of the possibility of a disulfiram-like (antabuse effect) reaction.',
  kidBig:'حسب الوزن والسن — 20–30 مجم/كجم/يوم',
  kidCap:'العدوى اللاهوائية: 20–30 مجم/كجم/يوم (حتى 40 في الشديدة) · التريكوموناس: 40 مجم/كجم جرعة واحدة · الأميبا: 35–50 مجم/كجم/يوم مقسّمة (بحد أقصى 2400 مجم/يوم)',
  kidExtra:'مدة العلاج ~7 أيام في العدوى اللاهوائية · أقل من 8 أسابيع: 15 مجم/كجم مرة يوميًا.',
  kidQuote:'Paediatric population — Children > 8 weeks to 12 years of age: The usual daily dose is 20-30 mg/kg/day as a single dose or divided into 7.5 mg/kg every 8 hours. The daily dose may be increased to 40 mg/kg, depending on the severity of the infection. Duration of treatment is usually 7 days. Children < 8 weeks of age: 15 mg/kg as a single dose daily or divided into 7.5 mg/kg every 12 hours. Urogenital trichomoniasis — Children: 40 mg/kg orally as a single dose. Alternatively, doses may be expressed by body weight: 35 to 50 mg/kg daily in 3 divided doses for 5 to 10 days, not to exceed 2400 mg/day.'
};
function dsIsMetroTab(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/metronidazole/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  const fam=(typeof dsFormFam==='function')? dsFormFam(row) : '';
  if(fam!=='tab' && fam!=='efftab') return false;
  const t=String(row&&row.form||'')+' '+String(row&&row.en||'').toLowerCase();
  if(/لبوس|تحاميل|suppositor|بيتادين|كريم|مرهم|جل\b|gel|cream|ointment|قطرة|نقط|drops|فيال|vial|حقن|injection|i\.v|معلق|susp|شراب|syrup|غسول|vaginal wash/i.test(t)) return false;
  return true;
}
function dsMetroHtml(row){
  if(!dsIsMetroTab(row)) return null;
  const d=window.DS_METRO;
  const isChild=(DS.mode!=='adult');
  if(isChild){
    return '<div class="ds-dose-big" style="font-size:19px;">'+esc(d.kidBig)+'</div>'+
      '<div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">'+esc(d.kidCap)+'</b></div>'+
      '<div class="ds-hint">'+esc(d.kidExtra)+'</div>'+
      '<div class="ds-ref">أقراص فموية — مضاد للعدوى اللاهوائية والطفيليات.</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الأطفال · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>'+
      '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  }
  const rows=d.lines.map(function(x){
    return '<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px dashed #dfe6e2;">'+
      '<div style="flex:0 0 40%;font-size:13px;color:#3d5a4c;font-weight:600;">'+esc(x[0])+'</div>'+
      '<div style="flex:1;font-size:15px;font-weight:700;color:#0d6b45;" dir="auto">'+esc(x[1])+'</div></div>';
  }).join('');
  return '<div class="ds-dose-big" style="font-size:17px;margin-bottom:2px;">الجرعة حسب الاستطباب</div>'+
    '<div style="margin-top:4px;">'+rows+'</div>'+
    '<div class="dg-kv" style="margin-top:8px;"><span>أقصى جرعة</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">أقراص فموية — مضاد للعدوى اللاهوائية والطفيليات.</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الكبار · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote2)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote3)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote4)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== ديكلوفيناك بوتاسيوم فموي — Voltarol Rapid 50 mg Tablets SmPC 4.2 (emc 4333) =====
window.DS_DICP={
  src:'Voltarol Rapid 50 mg Tablets (diclofenac potassium) — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/4333/smpc',
  lines:[
    ['ألم أو التهاب عادي','100–150 مجم/يوم مقسّمة على مرتين أو 3 · الحالات الأخف: 75–100 مجم/يوم'],
    ['الصداع النصفي (الشقيقة)','50 مجم أول ما تحس بالنوبة · ولو مفيش تحسن بعد ساعتين: 50 مجم كمان · جرعات إضافية كل 4–6 ساعات']
  ],
  cap:'السقف: 150 مجم/يوم في الألم العادي · 200 مجم/يوم في الشقيقة',
  extra:'بيتبلع مع ماء، يفضّل مع الأكل أو بعده · أقل جرعة لأقل مدة · ممنوع في فشل القلب أو الكلى أو الكبد وقصور الشريان التاجي',
  quote:'Adults: The recommended daily dose is 100-150mg in two or three divided doses. For milder cases, 75-100 mg daily in two or three divided doses is usually sufficient.',
  quote2:'In migraine an initial dose of 50 mg should be taken at the first signs of an impending attack. In cases where relief 2 hours after the first dose is not sufficient, a further dose of 50 mg may be taken. If needed, further doses of 50 mg may be taken at intervals of 4-6 hours, not exceeding a total dose of 200 mg per day.',
  quote3:'Undesirable effects may be minimised by using the lowest effective dose for the shortest duration necessary to control symptoms. It is recommended that the tablets be taken with fluid, preferably with or after food.',
  kidBig:'للكبار والأطفال أكبر من 14 سنة',
  kidCap:'أكبر من 14 سنة: 75–100 مجم/يوم مقسّمة على مرتين أو 3 · أقل من 14 سنة: مش موصى بيه',
  kidExtra:'استخدام الدواء في نوبات الشقيقة عند الأطفال مش متأسس في المصدر.',
  kidQuote:'Paediatrics: For children over 14 years of age, the recommended daily dose is 75-100 mg in two or three divided doses. Voltarol Rapid tablets are not recommended for children under 14 years of age. The use of Voltarol Rapid (all forms) in migraine attacks has not been established in children.'
};
function dsIsDicPotassium(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/diclofenac\s+potassium/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  const fam=(typeof dsFormFam==='function')? dsFormFam(row) : '';
  if(!(fam==='tab'||fam==='efftab'||fam==='caps'||fam==='sachet')) return false;
  const t=String(row&&row.form||'')+' '+String(row&&row.en||'').toLowerCase();
  if(/لبوس|تحاميل|suppositor|أمبول|امبول|amp|فيال|vial|حقن|injection|جل|gel|emulgel|كريم|cream|مرهم|ointment|قطرة|نقط|drops|لاصق|patch/i.test(t)) return false;
  return true;
}
function dsDicPotassiumHtml(row){
  if(!dsIsDicPotassium(row)) return null;
  const d=window.DS_DICP;
  const isChild=(DS.mode!=='adult');
  const am=isChild?((typeof dsAgeMonths==='function')?dsAgeMonths():null):null;
  if(isChild && (am==null || am<168)){
    return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div>'+
      '<div class="empty-state">مش موصى بيه للأطفال أقل من 14 سنة</div>'+
      '<div class="ds-ref">الجرعات فوق للكبار وأكبر من 14 سنة بس.</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>';
  }
  if(isChild){
    return '<div class="ds-dose-big" style="font-size:19px;">'+esc(d.kidBig)+'</div>'+
      '<div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">'+esc(d.kidCap)+'</b></div>'+
      '<div class="ds-hint">'+esc(d.kidExtra)+'</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>'+
      '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  }
  const rows=d.lines.map(function(x){
    return '<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px dashed #dfe6e2;">'+
      '<div style="flex:0 0 40%;font-size:13px;color:#3d5a4c;font-weight:600;">'+esc(x[0])+'</div>'+
      '<div style="flex:1;font-size:15px;font-weight:700;color:#0d6b45;" dir="auto">'+esc(x[1])+'</div></div>';
  }).join('');
  return '<div class="ds-dose-big" style="font-size:17px;margin-bottom:2px;">الجرعة حسب الاستطباب</div>'+
    '<div style="margin-top:4px;">'+rows+'</div>'+
    '<div class="dg-kv" style="margin-top:8px;"><span>أقصى جرعة</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">أقراص/كبسولات/أكياس فموية — مضاد للالتهاب غير ستيرويدي (ديكلوفيناك بوتاسيوم).</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الكبار · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote2)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote3)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== جنتاميسين حقن — Gentamicin 40mg/ml Solution for Injection or Infusion SmPC 4.2 (emc 2394) =====
window.DS_GENT={
  src:'Gentamicin 40mg/ml Solution for Injection or Infusion — SmPC 4.2 (emc)',
  url:'https://www.medicines.org.uk/emc/product/2394/smpc',
  lines:[
    ['عدوى عامة','3–5 مجم/كجم/يوم مقسّمة حسب شدة العدوى — تتظبط على الاستجابة والوزن'],
    ['عدوى شديدة','5 مجم/كجم/يوم مقسّمة كل 6 أو 8 ساعات'],
    ['عدوى المسالك البولية','زي العدوى العامة · أو 160 مجم مرة واحدة يوميًا لو الكلى سليمة'],
    ['كلى ضعيفة (تصفية الكرياتينين)','أكبر من 70: كل 8 ساعات · 30–70: كل 12 ساعة · 10–30: مرة يوميًا · 5–10: كل 48 ساعة · أقل من 5: بعد الغسيل']
  ],
  cap:'الجرعة مش رقم جاهز — بتتظبط على الوزن ووظايفة الكلى ومستوى الدواء في الدم',
  extra:'مراقبة إجبارية: وظايفة الكلى + مستوى الدواء في الدم (القمة ≤ 10 مجم/لتر والقاع < 2 مجم/لتر) + السمع · في الجدول: 80 مجم للوزن 60 كجم وأكثر و60 مجم لأقل من كده',
  quote:'Adults: Systemic infections: if renal function is not impaired, 3-5 mg/kg/day in divided doses according to severity of infection, adjusting according to clinical response and body weight. Serious infections: if renal function is not impaired, 5mg/kg daily in divided doses at six or eight hourly intervals. Urinary tract infections: as systemic infections. Or, if renal function is not impaired, 160mg once daily may be used.',
  quote2:'Renal impairment: Gentamicin is excreted by simple glomerular filtration. In impaired renal function, the recommended daily dose has to be decreased and adjusted to the renal function. Nomograms are available for the calculation of the dose, which depends on the patient\'s age, weight, and renal function.',
  quote3:'Assay of peak serum levels gives confirmation of adequacy of dosage and also serves to detect levels above 10mg/l, at which the possibility of ototoxicity should be considered. One hour concentrations of gentamicin should not exceed 10mg/l (but should reach 4mg/l), while the pre-dose trough concentration should be less than 2mg/l.',
  kidBig:'حسب الوزن — 3–6 مجم/كجم/يوم',
  kidCap:'من سنة وأكثر: 3–6 مجم/كجم/يوم جرعة واحدة (أو 2) · من شهر لسنة: 4.5–7.5 مجم/كجم/يوم · حديثي الولادة: 4–7 مجم/كجم/يوم جرعة واحدة',
  kidExtra:'الجرعة في الأطفال بتتحسب على الوزن، وبتتظبط على وظايفة الكلى ومستوى الدواء في الدم.',
  kidQuote:'Paediatric Patients: The daily dose recommended in children (aged 1 year and above) and adolescents with normal renal function, is 3-6 mg/kg body weight per day as 1 single dose (preferred) or up to 2 single doses. The daily dose in infants after the first month of life is 4.5-7.5 mg/kg body weight per day as 1 single dose (preferred) or up to 2 single doses. The daily dose in neonates is 4-7 mg/kg body weight per day.'
};
function dsIsGentInj(row){
  const a=String(row&&row.active||'').toLowerCase();
  if(!/gentamicin/.test(a)) return false;
  try{ if(dsIngredientList(row.active).length!==1) return false; }catch(e){ return false; }
  const fam=(typeof dsFormFam==='function')? dsFormFam(row) : '';
  if(fam!=='inj') return false;
  const t=String(row&&row.form||'')+' '+String(row&&row.en||'').toLowerCase();
  if(/قطرة|نقط|drops|eye|ear|ophthalm|otic|مرهم|ointment|كريم|cream|جل|gel|بخاخ|spray/i.test(t)) return false;
  return true;
}
function dsGentHtml(row){
  if(!dsIsGentInj(row)) return null;
  const d=window.DS_GENT;
  const isChild=(DS.mode!=='adult');
  if(isChild){
    return '<div class="ds-dose-big" style="font-size:19px;">'+esc(d.kidBig)+'</div>'+
      '<div class="dg-kv"><span>أقصى جرعة</span><b dir="auto">'+esc(d.kidCap)+'</b></div>'+
      '<div class="ds-hint">'+esc(d.kidExtra)+'</div>'+
      '<div class="ds-ref">حقن (وريد/عضل) — مضاد حيوي أمينوجليكوزيد.</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الأطفال · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>'+
      '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  }
  const rows=d.lines.map(function(x){
    return '<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px dashed #dfe6e2;">'+
      '<div style="flex:0 0 42%;font-size:13px;color:#3d5a4c;font-weight:600;">'+esc(x[0])+'</div>'+
      '<div style="flex:1;font-size:14.5px;font-weight:700;color:#0d6b45;" dir="auto">'+esc(x[1])+'</div></div>';
  }).join('');
  return '<div class="ds-dose-big" style="font-size:17px;margin-bottom:2px;">الجرعة بالوزن — حسب الاستطباب ووظايفة الكلى</div>'+
    '<div style="margin-top:4px;">'+rows+'</div>'+
    '<div class="dg-kv" style="margin-top:8px;"><span>أقصى جرعة</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">حقن (وريد/عضل) — مضاد حيوي أمينوجليكوزيد.</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الكبار · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote2)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote3)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== المركّبات: مفتاح المجموعة = نفس المواد + نفس تركيبة القوة من الاسم + نفس الشكل =====
// كل مجموعة ليها مصدرها ونصها الحرفي. التجميع بيتم بالتركيبة بالظبط (50/1000 ≠ 50/850).
function dsComboRatio(row){
  const t=String(row&&row.en||'').toLowerCase();
  const m=t.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
  return m? (m[1]+'/'+m[2]) : '';
}
// أسماء مترادفة لنفس المكوّن (الملح مش مكوّن مختلف لنفس المادة)
// ملاحظة أمان: ممنوع نجمّع ديكلوفيناك صوديوم مع بوتاسيوم — دول ملحين مختلفين فعلًا ومسجّلين بالاسم.
const DS_ING_ALIAS={
  'metformin hydrochloride':'metformin',
  'metformin hcl':'metformin',
  'metformin-hydrochloride':'metformin'
};
function dsComboIngName(s){
  const k=String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
  return DS_ING_ALIAS[k]||k;
}
function dsComboKey(row){
  let ing=[]; try{ ing=dsIngredientList(row&&row.active)||[]; }catch(e){ ing=[]; }
  if(ing.length<2) return '';
  const ings=ing.map(dsComboIngName).sort().join('+');
  const fam=(typeof dsFormFam==='function')? dsFormFam(row) : String(row&&row.form||'');
  return ings+'|'+dsComboRatio(row)+'|'+fam;
}
window.DS_ACT_FIX={'co-valsartan 80/12.5 mg /14tab':'valsartan+hydrochlorothiazide','terracortril eye / ear susp. 10 ml':'hydrocortisone+oxytetracycline+polymyxin'};
window.DS_COMBO_GROUPS={
  // ميتفورمين + فيلداجليبتين 50/1000 — Eucreas 50 mg/1000 mg (emc 11521)
  'metformin+vildagliptin|50/1000|tab':{
    src:'Eucreas 50 mg/1000 mg film-coated tablets (metformin + vildagliptin) — SmPC 4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/11521/smpc',
    title:'قرص صبح وقرص مساءً',
    lines:[
      ['مش متحكم على الميتفورمين لوحده','فيلداجليبتين 50 مجم مرتين يوميًا + نفس جرعة الميتفورمين اللي بياخدها'],
      ['جاي من فيلداجليبتين + ميتفورمين منفصلين','نفس الجرعة اللي كان عليها — قرص صبح وقرص مساء'],
      ['مع سلفونيل يوريا','فيلداجليبتين 50 مجم مرتين + ميتفورمين زي ما هو · وممكن نقلل السلفونيل يوريا'],
      ['مع إنسولين','فيلداجليبتين 50 مجم مرتين + ميتفورمين زي ما هو'],
      ['كلى ضعيفة (GFR مل/دقيقة)','60–89: ميتفورمين لحد 3000 مجم/يوم · 45–59: 2000 والبداية نصها + فيلداجليبتين بحد أقصى 50 مجم/يوم · 30–44: 1000 · أقل من 30: ميتفورمين ممنوع']
    ],
    cap:'السقف: 100 مجم فيلداجليبتين/يوم · الميتفورمين حسب جرعة المريض وبحد أقصى 3000 مجم/يوم لو الكلى كويسة',
    extra:'الجرعة بتتظبط على نظام المريض الحالي والاستجابة والتحمل · وظايفة الكلى تتقاس قبل البدء وبعدها مرة كل سنة على الأقل',
    quote:'The dose of antihyperglycaemic therapy with Eucreas should be individualised on the basis of the patient\'s current regimen, effectiveness and tolerability while not exceeding the maximum recommended daily dose of 100 mg vildagliptin. Eucreas may be initiated at either the 50 mg/850 mg or 50 mg/1000 mg tablet strength twice daily, one tablet in the morning and the other in the evening.',
    quote2:'For patients inadequately controlled at their maximal tolerated dose of metformin monotherapy: The starting dose of Eucreas should provide vildagliptin as 50 mg twice daily (100 mg total daily dose) plus the dose of metformin already being taken. For patients switching from co-administration of vildagliptin and metformin as separate tablets: Eucreas should be initiated at the dose of vildagliptin and metformin already being taken.',
    quote3:'Renal impairment — GFR 60-89: Metformin maximum daily dose is 3000 mg; Vildagliptin no dose adjustment. GFR 45-59: Metformin maximum daily dose is 2000 mg, the starting dose is at most half of the maximum dose; Vildagliptin maximal daily dose is 50 mg. GFR 30-44: Metformin maximum daily dose is 1000 mg, the starting dose is at most half of the maximum dose. GFR <30: Metformin is contraindicated.',
    ref:'منتج مركّب — تركيبة ثابتة (ميتفورمين + فيلداجليبتين).',
    kidQuote:'Paediatric population: Eucreas is not recommended for use in children and adolescents (< 18 years). The safety and efficacy of Eucreas in children and adolescents (< 18 years) have not been established. No data are available.'
  },
  'metformin+vildagliptin|50/850|tab':{
    src:'Eucreas 50 mg/1000 mg film-coated tablets (metformin + vildagliptin) — SmPC 4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/11521/smpc',
    title:'قرص صبح وقرص مساءً',
    lines:[
      ['مش متحكم على الميتفورمين لوحده','فيلداجليبتين 50 مجم مرتين يوميًا + نفس جرعة الميتفورمين اللي بياخدها'],
      ['جاي من فيلداجليبتين + ميتفورمين منفصلين','نفس الجرعة اللي كان عليها — قرص صبح وقرص مساء'],
      ['مع سلفونيل يوريا','فيلداجليبتين 50 مجم مرتين + ميتفورمين زي ما هو · وممكن نقلل السلفونيل يوريا'],
      ['مع إنسولين','فيلداجليبتين 50 مجم مرتين + ميتفورمين زي ما هو'],
      ['كلى ضعيفة (GFR مل/دقيقة)','60–89: ميتفورمين لحد 3000 مجم/يوم · 45–59: 2000 والبداية نصها + فيلداجليبتين بحد أقصى 50 مجم/يوم · 30–44: 1000 · أقل من 30: ميتفورمين ممنوع']
    ],
    cap:'السقف: 100 مجم فيلداجليبتين/يوم · الميتفورمين حسب جرعة المريض وبحد أقصى 3000 مجم/يوم لو الكلى كويسة',
    extra:'الجرعة بتتظبط على نظام المريض الحالي والاستجابة والتحمل · وظايفة الكلى تتقاس قبل البدء وبعدها مرة كل سنة على الأقل',
    quote:'The dose of antihyperglycaemic therapy with Eucreas should be individualised on the basis of the patient\'s current regimen, effectiveness and tolerability while not exceeding the maximum recommended daily dose of 100 mg vildagliptin. Eucreas may be initiated at either the 50 mg/850 mg or 50 mg/1000 mg tablet strength twice daily, one tablet in the morning and the other in the evening.',
    quote2:'For patients inadequately controlled at their maximal tolerated dose of metformin monotherapy: The starting dose of Eucreas should provide vildagliptin as 50 mg twice daily (100 mg total daily dose) plus the dose of metformin already being taken. For patients switching from co-administration of vildagliptin and metformin as separate tablets: Eucreas should be initiated at the dose of vildagliptin and metformin already being taken.',
    quote3:'Renal impairment — GFR 60-89: Metformin maximum daily dose is 3000 mg; Vildagliptin no dose adjustment. GFR 45-59: Metformin maximum daily dose is 2000 mg, the starting dose is at most half of the maximum dose; Vildagliptin maximal daily dose is 50 mg. GFR 30-44: Metformin maximum daily dose is 1000 mg, the starting dose is at most half of the maximum dose. GFR <30: Metformin is contraindicated.',
    ref:'منتج مركّب — تركيبة ثابتة (ميتفورمين + فيلداجليبتين).',
    kidQuote:'Paediatric population: Eucreas is not recommended for use in children and adolescents (< 18 years). The safety and efficacy of Eucreas in children and adolescents (< 18 years) have not been established. No data are available.'
  }
};
// ===== مجموعات إضافية =====
(function(){
  function add(key, obj){ window.DS_COMBO_GROUPS[key]=obj; }
  var OME={
    src:'ZEGERID (omeprazole and sodium bicarbonate) capsules — FDA prescribing information, Dosage and Administration (DailyMed)',
    url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=cd6868b9-5824-442b-8d65-4db29ecb70a4',
    title:'كبسولة واحدة يوميًا على معدة فاضية',
    lines:[
      ['قرحة الاثني عشر النشطة','20 مجم مرة يوميًا · 4 أسابيع (وممكن 4 أسابيع كمان)'],
      ['قرحة المعدة الحميدة النشطة','40 مجم مرة يوميًا · 4–8 أسابيع'],
      ['ارتجاع بأعراض (GERD)','20 مجم مرة يوميًا · لحد 4 أسابيع'],
      ['التهاب المريء التآكلي بسبب الارتجاع','20 مجم مرة يوميًا · 4–8 أسابيع']
    ],
    cap:'السقف: 40 مجم/يوم في قرحة المعدة · 20 مجم/يوم في باقي الاستطبابات · المدة 4–8 أسابيع',
    extra:'الكبسولة تُبلع كاملة مع ماء على معدة فاضية قبل الأكل بساعة · كل كبسولة فيها 1100 مجم بيكربونات صوديوم (304 مجم صوديوم) — خد بالك في حمية قليلة الملح أو هبوط القلب · ممنوع تستبدل كبسولتين 20 بكبسولة 40',
    quote:'Indication — Recommended Adult Dosage: Active Duodenal Ulcer 20 mg once daily for 4 weeks; some patients may require an additional 4 weeks. Active Benign Gastric Ulcer 40 mg once daily for 4 to 8 weeks. Treatment of Symptomatic GERD 20 mg once daily for up to 4 weeks. Treatment of EE due to Acid-Mediated GERD 20 mg once daily for 4 to 8 weeks.',
    quote2:'ZEGERID capsule: each 20 mg and 40 mg capsule contains 1,100 mg (13 mEq) of sodium bicarbonate. The total content of sodium in each capsule is 304 mg. Do not substitute two 20 mg ZEGERID capsules with one 40 mg ZEGERID capsule.',
    quote3:'ZEGERID Capsules: Swallow capsules intact with water. Do not open the capsule and do not administer with liquids other than water. Take on an empty stomach at least one hour before a meal.',
    ref:'منتج مركّب — تركيبة ثابتة (أوميبرازول + بيكربونات صوديوم).',
    kidQuote:'Pediatric Use: Safety and effectiveness of ZEGERID have not been established in pediatric patients.'
  };
  add('omeprazole+sodium bicarbonate|40/1100|caps', OME);
  add('omeprazole+sodium bicarbonate|20/1100|caps', OME);
})();

// ===== مجموعات إضافية 2 =====
(function(){
  function add(key, obj){ window.DS_COMBO_GROUPS[key]=obj; }

  var EZE={
    src:'Ezetimibe/Rosuvastatin 10 mg/10 mg film-coated tablets — SmPC 4.2 (HPRA / medicines.ie)',
    url:'https://medicines.ie/medicines/suvezen-10-mg-10-mg-film-coated-tablets~A0003038/document/spc/027239/file',
    ref:'منتج مركّب — تركيبة ثابتة (إزيتيميب + روزوفاستاتين).',
    title:'قرص واحد يوميًا',
    lines:[
      ['الاستخدام','قرص واحد يوميًا — بنفس تركيز العلاج اللي المريض كان عليه'],
      ['مين ينفعله','مريض متحكم على روزوفاستاتين + إزيتيميب منفصلين بنفس الجرعة'],
      ['مع أدوية ربط الأحماض الصفراوية','خد الدواء قبلها بساعتين على الأقل أو بعدها بـ4 ساعات']
    ],
    cap:'السقف: قرص واحد يوميًا — التركيز بيتحدد بالعلاج اللي المريض كان متحكم عليه',
    extra:'مش للبداية كعلاج أول · فوق 70 سنة: بداية روزوفاستاتين 5 مجم · كلى ضعيفة شديدة: ممنوع · كبد نشط: ممنوع',
    quote:'Patient should use the strength corresponding to their previous treatment. The recommended dose is one Suvezen tablet daily.',
    quote2:'Suvezen is not suitable for initial therapy. When Suvezen is indicated for patients who are adequately controlled with rosuvastatin and ezetimibe given concurrently at the same dose level as in the fixed combination, but as separate product, treatment initiation or dose adjustment if necessary should only be done with the monocomponents and after setting the appropriate doses the switch to the fixed dose combination of the appropriate strength is possible.',
    quote3:'Co-administration with bile acid sequestrants: Dosing of Suvezen should occur either ≥2 hours before or ≥4 hours after administration of a bile acid sequestrant. Elderly: A start dose of 5 mg rosuvastatin is recommended in patients >70 years.',
    kidQuote:'Paediatric population: The safety and efficacy of Suvezen in children below the age of 18 years have not yet been established.'
  };
  add('ezetimibe+rosuvastatin|10/10|tab', EZE);
  add('ezetimibe+rosuvastatin|10/20|tab', EZE);

  var EXF={
    src:'Exforge 5 mg/160 mg and 10 mg/160 mg film-coated tablets (amlodipine + valsartan) — SmPC 4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/7771/smpc',
    ref:'منتج مركّب — تركيبة ثابتة (أملوديبين + فالسارتان).',
    title:'قرص واحد يوميًا',
    lines:[
      ['ضغط مش متحكم على أملوديبين 5 أو فالسارتان 160 لوحده','قرص 5/160 مرة واحدة يوميًا'],
      ['ضغط مش متحكم على أملوديبين 10 أو فالسارتان 160 أو على 5/160','قرص 10/160 مرة واحدة يوميًا']
    ],
    cap:'السقف: قرص واحد يوميًا — والتركيز بيتحدد باللي المريض كان متحكم عليه',
    extra:'ينفع مع الأكل أو من غيره · قبل التحويل للتركيبة الثابتة يُفضّل ضبط جرعة كل مكوّن لوحده · كلى ضعيفة متوسطة: راقب البوتاسيوم والكرياتينين',
    quote:'The recommended dose of Exforge is one tablet per day. Exforge 5 mg/160 mg may be administered in patients whose blood pressure is not adequately controlled with amlodipine 5 mg or valsartan 160 mg alone. Exforge 10 mg/160 mg may be administered in patients whose blood pressure is not adequately controlled with amlodipine 10 mg or valsartan 160 mg alone or with Exforge 5 mg/160 mg.',
    quote2:'Exforge can be used with or without food. Individual dose titration with the components (i.e. amlodipine and valsartan) is recommended before changing to the fixed dose combination. When clinically appropriate, direct change from monotherapy to the fixed-dose combination may be considered. For convenience, patients receiving valsartan and amlodipine from separate tablets/capsules may be switched to Exforge containing the same component doses.',
    quote3:'Renal impairment: There are no available clinical data in severely renally impaired patients. No dosage adjustment is required for patients with mild to moderate renal impairment. Monitoring of potassium levels and creatinine is advised in moderate renal impairment.',
    kidQuote:'Paediatric population: The safety and efficacy of Exforge in children aged below 18 years have not been established.'
  };
  add('amlodipine+valsartan|5/160|tab', EXF);
  add('amlodipine+valsartan|10/160|tab', EXF);
})();

// ===== مجموعات إضافية 3 =====
(function(){
  function add(key, obj){ window.DS_COMBO_GROUPS[key]=obj; }
  var ATE={
    src:'Ezetimibe/Atorvastatin 10 mg/10 mg Film-coated Tablets — SmPC 4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/101938/smpc',
    ref:'منتج مركّب — تركيبة ثابتة (إزيتيميب + أتورفاستاتين).',
    title:'قرص واحد يوميًا',
    lines:[
      ['الاستخدام','قرص واحد يوميًا — التركيز من 10/10 لحد 10/80 مجم/يوم'],
      ['مين ينفعله','مريض متحكم على أتورفاستاتين + إزيتيميب منفصلين — مش للبداية'],
      ['مع أدوية ربط الأحماض الصفراوية','خد الدواء قبلها ساعتين على الأقل أو بعدها بـ4 ساعات'],
      ['مع أدوية فيروس سي (elbasvir/grazoprevir) أو letermovir','السقف 10/20 مجم/يوم']
    ],
    cap:'السقف: 10/80 مجم/يوم · ومع أدوية فيروس سي أو letermovir: 10/20 مجم/يوم بس',
    extra:'مش للبداية كعلاج أول · letermovir مع ciclosporin: الاستخدام مش موصى بيه · المريض يفضل على حمية قليلة الدهون',
    quote:'The dose range of Ezetimibe/Atorvastatin Tablets is 10/10 mg/day through 10/80 mg/day. The patient should be on an appropriate lipid-lowering diet and should continue on this diet during treatment with Ezetimibe/Atorvastatin Tablets.',
    quote2:'Ezetimibe/Atorvastatin Tablets is not suitable for initial therapy. Treatment initiation or dose adjustment if necessary should only be done with the mono-components and after setting the appropriate doses the switch to the fixed dose combination of the appropriate strength is possible.',
    quote3:'Co-administration with other medicines: Dosing of Ezetimibe/Atorvastatin Tablets should occur either ≥2 hours before or ≥4 hours after administration of a bile acid sequestrant. In patients taking hepatitis C antiviral agents elbasvir/grazoprevir or letermovir for cytomegalovirus prophylaxis infection concomitantly with Ezetimibe/Atorvastatin Tablets, the dose of Ezetimibe/Atorvastatin Tablets should not exceed 10/20 mg/day.',
    kidQuote:'Paediatric population: The safety and efficacy of Ezetimibe/Atorvastatin Tablets in children has not been established. No data are available.'
  };
  add('atorvastatin+ezetimibe|10/10|tab', ATE);
  add('atorvastatin+ezetimibe|10/20|tab', ATE);
})();

// ===== مجموعات إضافية 4 =====
(function(){
  function add(key, obj){ window.DS_COMBO_GROUPS[key]=obj; }
  var BHZ={
    src:'Emcoretic Tablets (bisoprolol fumarate 5 mg + hydrochlorothiazide 12.5 mg) — SmPC 4.2 (HPRA)',
    url:'https://assets.hpra.ie/products/Human/19389/LicenseSPC_PA0654-008-001_01122005164216.pdf',
    ref:'منتج مركّب — تركيبة ثابتة (بيسوبرولول + هيدروكلوروثيازيد).',
    title:'قرص واحد يوميًا',
    lines:[
      ['ارتفاع ضغط الدم','قرص واحد يوميًا'],
      ['كلى أو كبد ضعيفة شديد (تصفية كرياتينين أقل من 20 مل/دقيقة)','الجرعة بتتقل']
    ],
    cap:'السقف: قرص واحد يوميًا · وفي ضعف الكلى أو الكبد الشديد الجرعة بتتقل',
    extra:'ممنوع في هبوط القلب غير المعالج · الصدمة القلبية · انسداد العقدة الجيبية أو الأذينية البطينية من الدرجة التانية أو التالتة · النبض أقل من 50 · الربو الشديد · بوتاسيوم أو صوديوم منخفض · مينفعش يتوقف فجأة في مرضى القلب الإقفاري',
    quote:'Method of Administration: Oral. Adults: One tablet daily. In patients with moderate to severe impairment of renal (creatinine clearance < 20ml/min) or liver function the dose should be reduced. Elderly: As for adults.',
    quote2:'It should not be used in cases of untreated or decompensated cardiac failure, cardiogenic shock, sinoatrial block, second or third degree AV block, marked bradycardia (heart rate less than 50 beats/min), acute myocardial infarction, severe asthma, patients with a known hypersensitivity to hydrochlorothiazide, severe renal or hepatic failure, hypokalaemia or hyponatraemia.',
    quote3:'In patients with ischaemic heart disease, treatment should not be withdrawn abruptly.',
    kidQuote:'Children: There is no paediatric experience with bisoprolol and it is not therefore recommended for children.'
  };
  add('bisoprolol fumarate+hydrochlorothiazide|5/12.5|tab', BHZ);
})();

// ===== مجموعات إضافية 5 =====
(function(){
  function add(key, obj){ window.DS_COMBO_GROUPS[key]=obj; }

  var GLX={
    src:'Glyxambi 10 mg/5 mg and 25 mg/5 mg Film-coated Tablets (empagliflozin + linagliptin) — SmPC 4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/10316/smpc',
    ref:'منتج مركّب — تركيبة ثابتة (إمباجليفلوزين + ليناجليبتين).',
    title:'قرص واحد يوميًا',
    lines:[
      ['البداية','قرص 10 مجم/5 مجم مرة واحدة يوميًا'],
      ['لو محتاج تحكم أكتر في السكر','قرص 25 مجم/5 مجم مرة واحدة يوميًا'],
      ['مع الميتفورمين','كمّل الميتفورمين بنفس جرعته'],
      ['مع سلفونيل يوريا أو إنسولين','ممكن نقلل جرعة السلفونيل يوريا أو الإنسولين لتقليل خطر الهبوط'],
      ['جرعة فايتة','لو فاضل 12 ساعة أو أكتر للجرعة اللي جاية: خدها أول ما تفتكر · لو أقل من 12 ساعة: سيبها وخد اللي جاية في ميعادها']
    ],
    cap:'السقف: قرص واحد يوميًا — 25 مجم/5 مجم أقصى تركيز · وممنوع تاخد جرعة مضاعفة عشان الجرعة الفايتة',
    extra:'كلى ضعيفة: فاعلية إمباجليفلوزين بتقل مع وظايفة كلى أقل — والتركيز بيتظبط على eGFR · مع إنسولين أو سلفونيل يوريا راقب الهبوط',
    quote:'The recommended starting dose is one film-coated tablet of Glyxambi 10 mg/5 mg (10 mg empagliflozin plus 5 mg linagliptin) once daily. In patients who tolerate this starting dose and require additional glycaemic control, the dose can be increased to one film-coated tablet of Glyxambi 25 mg/5 mg (25 mg empagliflozin plus 5 mg linagliptin) once daily.',
    quote2:'When Glyxambi is used in combination with metformin, the metformin dose should be continued. When Glyxambi is used in combination with a sulphonylurea or with insulin, a lower dose of the sulphonylurea or insulin may be considered to reduce the risk of hypoglycaemia. Patients switching from empagliflozin (either 10 mg or 25 mg daily dose) and linagliptin (5 mg daily dose) to Glyxambi should receive the same daily dose of empagliflozin and linagliptin in the fixed dose combination as in separate tablets.',
    quote3:'Missed doses: If a dose is missed, and it is 12 hours or more until the next dose, the dose should be taken as soon as the patient remembers. The next dose should be taken at the usual time. If a dose is missed, and it is less than 12 hours until the next dose, the dose should be skipped and the next dose should be taken at the usual time. A double dose should not be taken to compensate for a forgotten dose.',
    kidQuote:'Paediatric population: The safety and efficacy of Glyxambi in children and adolescents have not been established.'
  };
  add('empagliflozin+linagliptin|10/5|tab', GLX);
  add('empagliflozin+linagliptin|25/5|tab', GLX);

  var CDH={
    src:'Candesartan Cilexetil/Hydrochlorothiazide 16 mg/12.5 mg Tablets — SmPC 4.2 (HPRA)',
    url:'https://assets.hpra.ie/products/Human/26611/Licence_PA1347-011-002_17122025122500.pdf',
    ref:'منتج مركّب — تركيبة ثابتة (كانديسارتان + هيدروكلوروثيازيد).',
    title:'قرص واحد يوميًا',
    lines:[
      ['ارتفاع ضغط الدم','قرص واحد مرة يوميًا'],
      ['مين ينفعله','ضغط مش متحكم كويس على كانديسارتان أو هيدروكلوروثيازيد لوحدهما أو على تركيز أقل من التركيبة']
    ],
    cap:'السقف: قرص واحد يوميًا — والتركيز بيتحدد بالتدرج على كل مكوّن',
    extra:'أغلب مفعول الضغط بيظهر خلال 4 أسابيع من بداية العلاج · التدرج على المكونين منفصلين مُفضّل قبل التحويل للتركيبة',
    quote:'Posology in hypertension: The recommended dose of Candesartan Hydrochlorothiazide is one tablet once daily. Dose titration with the individual components (candesartan cilexetil and hydrochlorothiazide) is recommended. When clinically appropriate a direct change from monotherapy to Candesartan Hydrochlorothiazide may be considered.',
    quote2:'Candesartan Hydrochlorothiazide may be administered in patients whose blood pressure is not optimally controlled with candesartan cilexetil or hydrochlorothiazide monotherapy or Candesartan Hydrochlorothiazide at lower doses. Most of the antihypertensive effect is usually attained within 4 weeks of initiation of treatment.',
    quote3:'Dose titration of candesartan cilexetil is recommended when switching from hydrochlorothiazide monotherapy.',
    kidQuote:'Paediatric population: The safety and efficacy of candesartan cilexetil/hydrochlorothiazide in children have not been established.'
  };
  add('candesartan cilexetil+hydrochlorothiazide|16/12.5|tab', CDH);
})();

// ===== كارت العائلة — مفتوح بعد موافقة سعيد (chatevent-01MA8G4TGR0000000000000000) =====
// شرط مايتنازلش عنه: الكارت الموحد مايطلعش غير لما نص النشرة يقول صراحة إن الجرعة مستقلة عن التركيبة،
// والكارت يكتب على وشه التركيزات اللي بيغطيها.
window.DS_FAMILY_ENABLED = true;

function dsFamilyKey(row){
  let ing=[]; try{ ing=dsIngredientList(row&&row.active)||[]; }catch(e){ ing=[]; }
  if(ing.length<2) return '';
  const ings=ing.map(dsComboIngName).sort().join('+');
  const fam=(typeof dsFormFam==='function')? dsFormFam(row) : String(row&&row.form||'');
  return ings+'|'+fam;
}

window.DS_FAMILY_GROUPS = {
  // النشرة: «Eucreas may be initiated at either the 50 mg/850 mg or 50 mg/1000 mg tablet strength twice daily»
  // وفيلداجليبتين 50 مجم مرتين في كل التركيزات، والميتفورمين حسب جرعة المريض.
  'metformin+vildagliptin|tab': {
    card:'metformin+vildagliptin|50/1000|tab',
    doseIndependent:true,
    why:'SmPC: "Eucreas may be initiated at either the 50 mg/850 mg or 50 mg/1000 mg tablet strength twice daily" — الجرعة بتتحدد بالفيلداجليبتين 50 مجم مرتين + الميتفورمين اللي المريض عليه، مش بالتركيبة.'
  },
  // الملصق: كل الجرعات محسوبة على محتوى الأوميبرازول، والتركيز 20 أو 40 بيتبع الاستطباب.
  'omeprazole+sodium bicarbonate|caps': {
    card:'omeprazole+sodium bicarbonate|40/1100|caps',
    doseIndependent:true,
    why:'FDA label: "All recommended doses throughout the labeling are based upon omeprazole" — والتركيز 20 أو 40 بيتحدد بالاستطباب مش بحاجة تانية.'
  },
  // النشرة: «Patient should use the strength corresponding to their previous treatment. The recommended dose is one tablet daily.»
  'ezetimibe+rosuvastatin|tab': {
    card:'ezetimibe+rosuvastatin|10/10|tab',
    doseIndependent:true,
    why:'SmPC: "Patient should use the strength corresponding to their previous treatment. The recommended dose is one Suvezen tablet daily."'
  },
  // النشرة: المدى 10/10 لحد 10/80، والتحويل للتركيبة بعد ضبط جرعة المكونين.
  'atorvastatin+ezetimibe|tab': {
    card:'atorvastatin+ezetimibe|10/10|tab',
    doseIndependent:true,
    why:'SmPC: "The dose range of Ezetimibe/Atorvastatin Tablets is 10/10 mg/day through 10/80 mg/day" + "after setting the appropriate doses the switch to the fixed dose combination of the appropriate strength is possible."'
  }
  // مستبعدة عن قصد:
  // amlodipine+valsartan — النشرة بتربط كل تركيز بعلاج سابق معيّن (5/160 لمريض أملوديبين 5 أو فالسارتان 160)،
  //   فكارت واحد لكل التركيزات هيعرض سطور مش بتاعة المريض.
  // empagliflozin+linagliptin — النشرة بتقول ابدأ 10/5 وزوّد لـ25/5، يعني الجرعة مرتبطة بالتركيز نفسه.
  // bisoprolol fumarate+hydrochlorothiazide — تركيز واحد بس في الكاتالوج، مفيش فايدة من كارت عائلة.
};

window.DS_FAMILY_CACHE={};
function dsFamilyStrengths(key){
  if(window.DS_FAMILY_CACHE[key]) return window.DS_FAMILY_CACHE[key];
  const out={};
  for(let i=0;i<DG_ROWS.length;i++){
    const r=(typeof dgRow==='function')? dgRow(i) : null;
    if(!r) break;
    if(dsFamilyKey(r)!==key) continue;
    const ratio=dsComboRatio(r);
    if(ratio) out[ratio]=1;
  }
  const list=Object.keys(out).sort();
  window.DS_FAMILY_CACHE[key]=list;
  return list;
}

function dsFamilyCardHtml(row){
  if(!window.DS_FAMILY_ENABLED) return null;
  const key=dsFamilyKey(row);
  if(!key) return null;
  const fam=window.DS_FAMILY_GROUPS[key];
  if(!fam || !fam.doseIndependent) return null;
  const d=window.DS_COMBO_GROUPS[fam.card];
  if(!d) return null;
  const strengths=dsFamilyStrengths(key);
  if(strengths.length<2) return null;      // تركيز واحد = مفيش داعي لكارت عائلة
  const isChild=(DS.mode!=='adult');
  if(isChild){
    return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div>'+
      '<div class="empty-state">مش موصى بيه للأطفال</div>'+
      '<div class="ds-ref">'+esc(d.ref||'منتج مركّب — تركيبة ثابتة.')+'</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>';
  }
  const rows=d.lines.map(function(x){
    return '<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px dashed #dfe6e2;">'+
      '<div style="flex:0 0 40%;font-size:13px;color:#3d5a4c;font-weight:600;">'+esc(x[0])+'</div>'+
      '<div style="flex:1;font-size:14.5px;font-weight:700;color:#0d6b45;" dir="auto">'+esc(x[1])+'</div></div>';
  }).join('');
  return '<div class="ds-dose-big" style="font-size:18px;margin-bottom:2px;">'+esc(d.title)+'</div>'+
    '<div class="ds-hint" style="margin-top:4px;font-weight:800;color:#0d6b45;">بيغطي التركيزات دي: '+esc(strengths.join(' · '))+' — الجرعة واحدة فيها كلها.</div>'+
    '<div style="margin-top:4px;">'+rows+'</div>'+
    '<div class="dg-kv" style="margin-top:8px;"><span>أقصى جرعة</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">'+esc(d.ref||'منتج مركّب — تركيبة ثابتة.')+'</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الكبار · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote2)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote3)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

// ===== أوميبرازول/بيكربونات — أكياس (معلق فموي) =====
(function(){
  function add(key, obj){ window.DS_COMBO_GROUPS[key]=obj; }
  var OMS={
    src:'ZEGERID (omeprazole and sodium bicarbonate) for oral suspension — FDA prescribing information, Dosage and Administration (DailyMed)',
    url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=cd6868b9-5824-442b-8d65-4db29ecb70a4',
    ref:'منتج مركّب — تركيبة ثابتة (أوميبرازول + بيكربونات صوديوم) في صورة معلق فموي.',
    title:'كيس واحد يوميًا على معدة فاضية',
    lines:[
      ['قرحة الاثني عشر النشطة','20 مجم مرة يوميًا · 4 أسابيع (وممكن 4 أسابيع كمان)'],
      ['قرحة المعدة الحميدة النشطة','40 مجم مرة يوميًا · 4–8 أسابيع'],
      ['ارتجاع بأعراض (GERD)','20 مجم مرة يوميًا · لحد 4 أسابيع'],
      ['التهاب المريء التآكلي بسبب الارتجاع','20 مجم مرة يوميًا · 4–8 أسابيع']
    ],
    cap:'السقف: 40 مجم/يوم في قرحة المعدة · 20 مجم/يوم في باقي الاستطبابات · المدة 4–8 أسابيع',
    extra:'المعلق: يتخلط في 5–10 مل ماء ويُشرب فورًا · ممنوع أي سائل غير الماء · لو عن طريق أنبوب أنفي معدي: وقف التغذية ~3 ساعات قبل وساعة بعد · كل كيس فيه 1680 مجم بيكربونات صوديوم (460 مجم صوديوم) · ممنوع استبدال كيسين 20 بكيس 40',
    quote:'Indication — Recommended Adult Dosage: Active Duodenal Ulcer 20 mg once daily for 4 weeks; some patients may require an additional 4 weeks. Active Benign Gastric Ulcer 40 mg once daily for 4 to 8 weeks. Treatment of Symptomatic GERD 20 mg once daily for up to 4 weeks. Treatment of EE due to Acid-Mediated GERD 20 mg once daily for 4 to 8 weeks.',
    quote2:'ZEGERID for oral suspension: each 20 mg and 40 mg packet of contains 1,680 mg (20 mEq) of sodium bicarbonate. The total content of sodium in each packet is 460 mg. Do not substitute two packets of 20 mg ZEGERID for oral suspension with one packet of 40 mg ZEGERID for oral suspension.',
    quote3:'Preparation and Administration — ZEGERID for Oral Suspension: ZEGERID for oral suspension is intended to be mixed with water and administered orally or via a nasogastric (NG) or orogastric (OG) tube. If administered orally, take on an empty stomach at least one hour before a meal. If administered via NG or OG tube, suspend enteral feeding approximately 3 hours before and 1 hour after administration. Empty the contents of a packet into a small cup containing 5 to 10 mL of water. Do not mix with liquids or foods other than water. Stir well and drink immediately. Refill cup with water and drink immediately.',
    kidQuote:'Pediatric Use: Safety and effectiveness of ZEGERID have not been established in pediatric patients.'
  };
  add('omeprazole+sodium bicarbonate|20/1680|sachet', OMS);
  add('omeprazole+sodium bicarbonate|40/1680|sachet', OMS);

  // العائلة: الجرعة محسوبة على محتوى الأوميبرازول والتركيز بيتبع الاستطباب
  window.DS_FAMILY_GROUPS['omeprazole+sodium bicarbonate|sachet']={
    card:'omeprazole+sodium bicarbonate|20/1680|sachet',
    doseIndependent:true,
    why:'FDA label: "All recommended doses throughout the labeling are based upon omeprazole" — والتركيز 20 أو 40 بيتحدد بالاستطباب، وتعليمات التحضير واحدة للتركيزين.'
  };
})();


// ===== كروت الزوج المركّب: جرعة واحدة لكل التركيزات — بمصدر صريح لكل زوج =====
window.DS_COMBO_PAIRS=window.DS_COMBO_PAIRS||{};
window.DS_PAIR_CACHE=window.DS_PAIR_CACHE||{};
(function(){
  function add(k,o){ window.DS_COMBO_PAIRS[k]=o; }
  var INEGY={
    ratios:{'10/10':1,'10/20':1,'10/40':1,'10/80':1,'20/10':1,'40/10':1},
    display:{'10/10':'10/10','10/20':'10/20','10/40':'10/40','10/80':'10/80','20/10':'10/20','40/10':'10/40'},
    title:'قرص واحد يوميًا في المساء',
    lines:[['الاستطباب','ارتفاع الكوليسترول (بعد النظام الغذائي)'],
           ['الجرعة','قرص واحد في المساء، مع أو من غير أكل']],
    cap:'السقف: 10/80 مجم/يوم — والـ10/80 للحالات الشديدة اللي مش وصلت للهدف بس',
    extra:'القرص ممنوع يتقسم · تعديل الجرعة كل 4 أسابيع على الأقل · الجرعة بتتظبط حسب الاستجابة والتحاليل',
    ref:'منتج مركّب — تركيبة ثابتة (إيزيتيميب + سيمفاستاتين).',
    kidTitle:'المراهقين 10–17 سنة',
    kidNote:'البداية 10/10 مرة يوميًا في المساء، والمدى لحد 10/40 مجم/يوم.',
    src:'INEGY (emc 3872)',
    url:'https://www.medicines.org.uk/emc/product/3872/smpc',
    quote:'The dosage range of INEGY is 10/10 mg/day through 10/80 mg/day in the evening.',
    quote2:'The typical dose is 10/20 mg/day or 10/40 mg/day given as a single dose in the evening.',
    quote3:'The tablet should not be split.',
    kidQuote:'The recommended usual starting dose is 10/10 mg once a day in the evening. The recommended dosing range is 10/10 to a maximum of 10/40 mg/day'
  };
  add('ezetimibe+simvastatin|tab', INEGY);

  var CODIOVAN={
    ratios:{'80/12.5':1,'80/25':1,'160/12.5':1,'160/25':1,'320/12.5':1,'320/25':1},
    title:'قرص واحد يوميًا',
    lines:[['الاستطباب','ارتفاع ضغط الدم (لما المكوّنين لوحدهم مش كافيين)'],
           ['الجرعة','قرص واحد مرة يوميًا']],
    cap:'السقف: 320/25 مجم/يوم',
    extra:'ممنوع كعلاج أولي · التزويد بفاصل 1–2 أسبوع · مفعول الضغط بيكتمل بعد 2–4 أسابيع',
    ref:'منتج مركّب — تركيبة ثابتة (فالسارتان + هيدروكلوروثيازيد). الجملة التانية من Diovan HCT (DailyMed NDA020818).',
    src:'Co-Diovan (emc 5537) + Diovan HCT (DailyMed NDA020818)',
    url:'https://www.medicines.org.uk/emc/product/5537/smpc',
    quote:'The recommended dose of Co-Diovan 80/12.5mg is one film-coated tablet once daily.',
    quote2:'the dose may be increased by increasing either one of the components to a maximum dose of Co-Diovan 320 mg/25 mg.',
    quote3:'Dose once daily. Titrate as needed to a maximum dose of 320/25mg.'
  };
  var SEVIKAR={
    allRatios:true,
    strengthsText:'20/5/12.5 · 40/5/12.5 · 40/5/25 · 40/10/12.5 · 40/10/25',
    title:'قرص واحد يوميًا',
    lines:[['الاستطباب','ارتفاع ضغط الدم (بعد ما المكوّنات لوحدها مش كفاية)'],
           ['الجرعة','قرص واحد مرة يوميًا']],
    cap:'السقف: 40/10/25 مجم/يوم',
    extra:'مش علاج أولي · في القصور الكلوي المتوسط (كرياتينين 30–60) السقف 20/5/12.5 · في القصور الكبدي المتوسط السقف 20/5/12.5',
    ref:'منتج مركّب — تركيبة ثابتة (أولميسارتان + أملوديبين + هيدروكلوروثيازيد).',
    src:'Sevikar HCT (emc 4596)',
    url:'https://www.medicines.org.uk/emc/product/4596/smpc',
    quote:'The recommended dose of Sevikar HCT is 1 tablet per day.',
    quote2:'The maximum recommended dose of Sevikar HCT is 40 mg/10 mg/25 mg per day.',
    quote3:'The maximum dose in patients with mild to moderate renal impairment (creatinine clearance of 30 – 60 mL/min) is Sevikar HCT 20 mg/5 mg/12.5 mg'
  };
  add('amlodipine+hydrochlorothiazide+olmesartan|tab', SEVIKAR);

  var COVERAM={
    ratios:{'5/5':1,'5/10':1,'10/5':1,'10/10':1},
    title:'قرص واحد يوميًا في الصبح',
    lines:[['الاستطباب','ارتفاع ضغط الدم'],
           ['الجرعة','قرص واحد مرة يوميًا، يفضّل قبل الأكل']],
    cap:'السقف: 10/10 مجم/يوم (بيريندوبريل/أملوديبين)',
    extra:'في العجوزات وكبار السن التزويد بحذر · لو محتاج تعديل، يتم بالتدريج على المكوّنات المنفردة',
    ref:'منتج مركّب — تركيبة ثابتة (بيريندوبريل أرجينين + أملوديبين).',
    src:'Coveram (Servier ME SmPC, 08.2022)',
    url:'https://myservier-me.com/wp-content/uploads/2022/09/SmPC_Coveram_Version-08.2022-UAEQTOM.pdf',
    quote:'One tablet per day as a single dose, preferably to be taken in the morning and before a meal.',
    quote2:'If a change of posology is required, the dose of Coveram could be modified or individual titration with free monocomponents is recommended',
    quote3:'In the elderly, dose increase should take place with care'
  };
  add('amlodipine+perindopril|tab', COVERAM);

  var CADUET={
    ratios:{'5/10':1,'5/20':1,'5/40':1,'5/80':1,'10/10':1,'10/20':1,'10/40':1,'10/80':1},
    title:'قرص واحد يوميًا',
    lines:[['الاستطباب','ضغط + كوليسترول (لما الاتنين محتاجين علاج)'],
           ['الجرعة','قرص واحد مرة يوميًا، في أي وقت، مع أو من غير أكل']],
    cap:'السقف: 10 مجم أملوديبين + 80 مجم أتورفاستاتين',
    extra:'التركيز بيتحدد من جرعة كل مكوّن اللي المريض مستقر عليها',
    ref:'منتج مركّب — تركيبة ثابتة (أملوديبين + أتورفاستاتين).',
    src:'CADUET (DailyMed NDA021540)',
    url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=164394b3-d7ba-4bbf-b64b-e2dd15735ea8',
    quote:'Take CADUET orally once daily at any time of the day, with or without food',
    quote2:'The usual initial antihypertensive oral dosage of amlodipine is 5 mg once daily, and the maximum dose is 10 mg once daily',
    quote3:'The dosage range is 10 mg to 80 mg once daily'
  };
  add('amlodipine+atorvastatin|tab', CADUET);

  var EXFORGEHCT={
    allRatios:true,
    strengthsText:'5/160/12.5 · 5/160/25 · 10/160/12.5 · 10/160/25 · 10/320/25',
    title:'قرص واحد يوميًا',
    lines:[['الاستطباب','ارتفاع ضغط الدم (بعد ما المكوّنات لوحدها مش كفاية)'],
           ['الجرعة','قرص واحد مرة يوميًا، يفضّل في الصبح']],
    cap:'السقف: 10/320/25 مجم/يوم',
    extra:'مش علاج أولي · في القصور الكبدي الخفيف/المتوسط (بدون ركود صفراوي) فالسارتان أقصاه 80 مجم — يعني المستحضر ده مش مناسب للمجموعة دي',
    ref:'منتج مركّب — تركيبة ثابتة (أملوديبين + فالسارتان + هيدروكلوروثيازيد).',
    src:'Exforge HCT (medicines.ie SmPC, HPRA)',
    url:'https://medicines.ie/medicines/exforge-hct-10-mg-160-mg-25-mg-film-coated-tablets~A0001212/document/spc/025935/file',
    quote:'The recommended dose of Exforge HCT is one tablet per day, to be taken preferably in the morning.',
    quote2:'The maximum recommended dose of Exforge HCT is 10 mg/320 mg/25 mg.',
    quote3:'In patients with mild to moderate hepatic impairment without cholestasis, the maximum recommended dose is 80 mg valsartan, and therefore, Exforge HCT is not suitable in this group of patients'
  };
  add('amlodipine+hydrochlorothiazide+valsartan|tab', EXFORGEHCT);

  var FEMODENE={
    ratios:{'0.03/0.075':1,'0.075/0.03':1,'20/75':1,'30/75':1},
    title:'قرص واحد يوميًا لمدة 21 يوم',
    lines:[['الاستطباب','منع الحمل (هرموني مركّب)'],
           ['الجرعة','قرص واحد يوميًا 21 يوم، وبعدها 7 أيام راحة']],
    cap:'قرص واحد بس في اليوم — مفيش جرعة أكبر',
    extra:'أول شريط يبدأ في أول يوم الدورة · الشريط اللي بعده بعد 7 أيام راحة وعلى نفس يوم الأسبوع · قرص متأخر أقل من 12 ساعة: خده فورًا والحماية مستمرة · أكتر من 12 ساعة: محتاج وسيلة إضافية 7 أيام',
    ref:'منتج مركّب — تركيبة ثابتة (إيثينيل إستراديول + جيستودين).',
    src:'Femodene (emc 1123)',
    url:'https://www.medicines.org.uk/emc/product/1123/smpc',
    quote:'First treatment cycle: 1 tablet daily for 21 days, starting on the first day of the menstrual cycle.',
    quote2:'Subsequent cycles: Tablet taking from the next pack of Femodene is continued after a 7-day interval, beginning on the same day of the week as the first pack.',
    quote3:'A single delayed tablet should be taken as soon as possible, and if this can be done within 12 hours of the correct time, contraceptive protection is maintained.'
  };
  FEMODENE.kidTitle='منع الحمل — مش جرعة أطفال';
  FEMODENE.kidNote='الدواء ده مخصص لمنع الحمل عند الستات؛ مفيش جرعة أطفال في المرجع.';
  FEMODENE.kidQuote='Oral contraception and the recognised gynaecological indications for such oestrogen-progestogen combinations.';
  add('ethinyl estradiol+gestodene|tab', FEMODENE);

  var COZAARCOMP={
    ratios:{'50/12.5':1,'100/12.5':1,'100/25':1,'25/100':1},
    display:{'25/100':'100/25'},
    title:'قرص واحد يوميًا',
    lines:[['الاستطباب','ارتفاع ضغط الدم (لما لوسارتان لوحده مش كفاية)'],
           ['الجرعة','قرص واحد مرة يوميًا']],
    cap:'السقف: 100/25 مجم/يوم',
    extra:'مش علاج أولي في معظم الحالات · مفعول الضغط بيكتمل بعد 3–4 أسابيع',
    ref:'منتج مركّب — تركيبة ثابتة (لوسارتان + هيدروكلوروثيازيد).',
    src:'Cozaar Comp (emc 7783)',
    url:'https://www.medicines.org.uk/emc/product/7783/smpc',
    quote:'The usual maintenance dose of Cozaar Comp is one tablet of Cozaar Comp 50 mg/12.5 mg (losartan 50 mg/HCTZ 12.5 mg) once daily.',
    quote2:'The maximum dose is one tablet of Cozaar Comp 100 mg/25 mg once daily.',
    quote3:'In general, the antihypertensive effect is attained within three to four weeks after initiation of therapy.'
  };
  add('hydrochlorothiazide+losartan|tab', COZAARCOMP);

  var COAPROVEL={
    ratios:{'150/12.5':1,'300/12.5':1,'300/25':1},
    title:'قرص واحد يوميًا',
    lines:[['الاستطباب','ارتفاع ضغط الدم'],
           ['الجرعة','قرص واحد مرة يوميًا، مع أو من غير أكل']],
    cap:'السقف: 300/25 مجم/يوم',
    extra:'الجرعات الأعلى من 300/25 مجم/يوم مش موصى بيها',
    ref:'منتج مركّب — تركيبة ثابتة (إيربيسارتان + هيدروكلوروثيازيد).',
    src:'CoAprovel (emc 4112)',
    url:'https://www.medicines.org.uk/emc/product/4112/smpc',
    quote:'CoAprovel can be taken once daily, with or without food.',
    quote2:'Doses higher than 300 mg irbesartan/25 mg hydrochlorothiazide once daily are not recommended.',
    quote3:'CoAprovel can be taken once daily, with or without food.'
  };
  add('hydrochlorothiazide+irbesartan|tab', COAPROVEL);

  var OLMETECPLUS={
    ratios:{'20/12.5':1,'40/12.5':1,'40/25':1,'20/25':1},
    title:'قرص واحد يوميًا',
    lines:[['الاستطباب','ارتفاع ضغط الدم (بعد ما أولميسارتان لوحده مش كفاية)'],
           ['الجرعة','قرص واحد مرة يوميًا، مع أو من غير أكل']],
    cap:'السقف: 40/25 مجم/يوم',
    extra:'ممنوع كعلاج أولي · في القصور الكبدي المتوسط السقف 20 مجم أولميسارتان/يوم',
    ref:'منتج مركّب — تركيبة ثابتة (أولميسارتان ميدوكسوميل + هيدروكلوروثيازيد).',
    src:'Olmetec Plus (emc 196)',
    url:'https://www.medicines.org.uk/emc/product/196/smpc',
    quote:'Olmetec Plus is administered once daily, with or without food.',
    quote2:'Olmetec Plus is not for use as initial therapy, but in patients whose blood pressure is not adequately controlled by 20 mg olmesartan medoxomil alone.',
    quote3:'In patients with moderate hepatic impairment, an initial dose of 10 mg olmesartan medoxomil once daily is recommended and the maximum dose should not exceed 20 mg once daily.'
  };
  add('hydrochlorothiazide+olmesartan|tab', OLMETECPLUS);

  add('hydrochlorothiazide+valsartan|tab', CODIOVAN);
  add('hydrochlorothiazide+valsartan|caps', CODIOVAN);

  var DAFLON={
    ratios:{'450/50':1},
    strengthsText:'450/50',
    title:'قرصين يوميًا',
    lines:[['الاستطباب','قصور وريدى / بواسير (علاج للأعراض)'],
           ['الجرعة','قرصين يوميًا مقسومين — واحد الظهر وواحد بالليل مع الأكل']],
    cap:'السقف: 2 قرص/يوم في الحالة العادية · في نوبة البواسير الحادة 6 أقراص/يوم أول 4 أيام وبعدها 4 أقراص/يوم 3 أيام',
    extra:'ياخده مع الأكل · في النوبة الحادة لازم مراجعة دكتور لو الأعراض ماستجابتش بسرعة',
    ref:'منتج مركّب — تركيبة ثابتة (ديوسمين + هسبيريدين). التركيز المسجّل في المرجع 450/50.',
    src:'Daflon 500 mg SmPC 4.2 (Servier ME)',
    url:'https://myservier-me.com/wp-content/uploads/2023/05/Daflon-500mg-SmPC-Version-01.2019-LEBANON-IRAQ-JORDAN-SYRIA.pdf',
    quote:'Usual dosage : 2 tablets daily in two divided doses, midday and evening at meal times.',
    quote2:'Acute hemorrhoidal attack : 6 tablets per day for the first 4 days, then 4 tablets per day for 3 days.'
  };
  add('diosmin+hesperidin|tab', DAFLON);

  var NEBILETPLUS={
    ratios:{'5/12.5':1,'5/25':1},
    strengthsText:'5/12.5 · 5/25',
    title:'قرص واحد يوميًا',
    lines:[['الاستطباب','ضغط الدم — لما يكون متظبط أصلًا على نيبيفولول + هيدروكلوروثيازيد كل واحد لوحده'],
           ['الجرعة','قرص واحد يوميًا، والأفضل في نفس الميعاد كل يوم']],
    cap:'السقف: قرص واحد في اليوم (5/12.5 أو 5/25)',
    extra:'ممنوع في القصور الكلوي الشديد · الجرعة دي مش بداية علاج — للمريض المتظبط على المكوّنين',
    ref:'منتج مركّب — تركيبة ثابتة (نيبيفولول + هيدروكلوروثيازيد).',
    src:'Nebilet Plus 5 mg/12.5 mg (medicines.ie SPC)',
    url:'https://medicines.ie/medicines/nebilet-plus-5-mg-12-5-mg-film-coated-tablets~A0001449/document/spc/026091/file',
    quote:'Nebilet Plus 5 mg/12.5 mg is indicated in patients whose blood pressure is demonstrated to be adequately controlled on nebivolol 5 mg and hydrochlorothiazide 12.5 mg given concurrently. The dose is one tablet (5 mg/12.5 mg) daily, preferably at the same time of the day.',
    quote2:'Nebilet Plus 5 mg/25 mg is indicated in patients whose blood pressure is demonstrated to be adequately controlled on nebivolol 5 mg and hydrochlorothiazide 25 mg given concurrently. The dose is one tablet (5 mg/25 mg) daily, preferably at the same time of the day.'
  };
  add('hydrochlorothiazide+nebivolol hydrochloride|tab', NEBILETPLUS);

  var TRIJARDY={
    allRatios:true,
    strengthsText:'10/5/1000 · 25/5/1000 · 12.5/2.5/1000 · 5/2.5/1000',
    title:'قرص واحد يوميًا في الصبح',
    lines:[['الاستطباب','سكري نوع 2 في الكبار'],
           ['الجرعة','قرص واحد يوميًا مع أكل في الصبح — الجرعة بتتظبط على حسب نظام المريض الحالي']],
    cap:'السقف: 25 مجم إمباجليفلوزين + 5 مجم ليناجليبتين + 2000 مجم ميتفورمين في اليوم',
    extra:'يتبلع كامل — ممنوع يتقسم أو يتكسر · مايبدأش لو eGFR أقل من 45 · يتوقف قبل صبغة بالأشعة · لو تركيز العلبة مش في القائمة اللي فوق، راجع النشرة — مفيش حساب آلي',
    ref:'منتج مركّب — تركيبة ثابتة (إمباجليفلوزين + ليناجليبتين + ميتفورمين).',
    src:'TRIJARDY XR (DailyMed NDA212614)',
    url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=71873567-9594-452a-bb92-34a129adecac',
    quote:'The maximum recommended dosage of TRIJARDY XR is 25 mg empagliflozin, 5 mg linagliptin and 2,000 mg metformin HCl.',
    quote2:'Take once daily with a meal in the morning.',
    quote3:'Individualize the starting dosage of TRIJARDY XR based on the patient\'s current regimen.'
  };
  add('empagliflozin+linagliptin+metformin|tab', TRIJARDY);

  // ===== دفعة 20 ديسمبر: 4 تركيبات كانت كروتها فاضية فعلًا =====
  var YASMIN={
    ratios:{'0.03/3':1},
    strengthsText:'0.03/3',
    title:'قرص واحد يوميًا · 21 يوم',
    lines:[['الاستطباب','منع الحمل الهرموني المركّب'],
           ['الجرعة','قرص واحد يوميًا لمدة 21 يوم متتالي، وبعدها 7 أيام بدون أقراص، وبعدها علبة جديدة']],
    cap:'السقف: قرص واحد في اليوم — مفيش جرعة إضافية لو نسيت',
    extra:'القرص في نفس الميعاد كل يوم · لو نسيت قرص ارجع للنشرة بتاعة العلبة · النزيف المتوقع بيبدأ بعد آخر قرص بيومين–تلاتة',
    ref:'منتج مركّب — تركيبة ثابتة (دروسبيرينون + إيثينيل إستراديول). الجرعة واحدة لكل التركيزات اللي فوق.',
    src:'Yasmin (emc 1607)',
    url:'https://www.medicines.org.uk/emc/product/1607/smpc',
    quote:'One tablet is to be taken daily for 21 consecutive days. Each subsequent pack is started after a 7-day tablet-free interval, during which time a withdrawal bleed usually occurs.'
  };
  add('drospirenone+ethinyl estradiol|tab', YASMIN);
  add('drospirenone+ethinyl estradiol|liquid', YASMIN);

  var COTRIM={
    ratios:{'400/80':1,'80/400':1},
    strengthsText:'400/80 · 80/400',
    title:'قرصين كل 12 ساعة',
    lines:[['الاستطباب','التهابات بكتيرية (مسالك بولية وغيرها)'],
           ['الجرعة','قرصين 400/80 كل 12 ساعة — للكبار والأطفال فوق 12 سنة']],
    cap:'السقف: 4 أقراص 400/80 في اليوم (1600 مجم سلفاميثوكسازول + 320 مجم تريميثوبريم)',
    extra:'العلاج بيكمل لحد يومين بعد اختفاء الأعراض · أغلب الحالات محتاجة 5 أيام على الأقل · راجع تاني لو مفيش تحسن بعد 7 أيام',
    ref:'منتج مركّب — تركيبة ثابتة (سلفاميثوكسازول + تريميثوبريم). "القرص" في النشرة معناه 400/80.',
    src:'Co-Trimoxazole 80 mg/400 mg Tablets (emc 6999)',
    url:'https://www.medicines.org.uk/emc/product/6999/smpc',
    quote:'Adults and children over 12 years: STANDARD DOSAGE: 2 tablets every 12 hours',
    quote2:'Where dosage is expressed as "tablets" this refers to the adult tablet, i.e., 80 mg Trimethoprim BP and 400 mg Sulfamethoxazole BP.'
  };
  add('sulfamethoxazole+trimethoprim|tab', COTRIM);

  var PANEXTRA={
    ratios:{'500/65':1,'65/500':1},
    strengthsText:'500/65 · 65/500',
    title:'قرصين لحد 4 مرات في اليوم',
    lines:[['الاستطباب','ألم خفيف أو متوسط'],
           ['الجرعة','قرصين لحد 4 مرات يوميًا — بفاصل 4 ساعات على الأقل']],
    cap:'السقف: 8 أقراص في 24 ساعة (4000 مجم باراسيتامول + 520 مجم كافيين)',
    extra:'ممنوع مع أي منتج تاني فيه باراسيتامول · بفاصل 4 ساعات على الأقل بين الجرعات',
    kidTitle:'من 12 لـ15 سنة',
    kidNote:'قرص واحد لحد 4 مرات يوميًا بفاصل 4 ساعات — الحد الأقصى 4 أقراص في 24 ساعة. ممنوع تحت 12 سنة.',
    kidQuote:'Children aged 12-15 years: One tablet up to four times daily. The dose should not be repeated more frequently than every 4 hours. Do not exceed 4 tablets in 24 hours. Not recommended for children under 12 years.',
    ref:'منتج مركّب — تركيبة ثابتة (باراسيتامول + كافيين).',
    src:'Panadol Extra Advance 500mg/65mg Tablets (emc 4503)',
    url:'https://www.medicines.org.uk/emc/product/4503/smpc',
    quote:'Adults (including the elderly), and children aged 16 years and over: Two tablets up to four times daily. The dose should not be repeated more frequently than every 4 hours. Do not exceed 8 tablets in 24 hours.'
  };
  add('caffeine+paracetamol|tab', PANEXTRA);

  var NUROMOL={
    ratios:{'200/500':1,'500/200':1},
    strengthsText:'200/500 · 500/200',
    title:'قرص لحد 3 مرات في اليوم',
    lines:[['الاستطباب','ألم حاد قصير المدى'],
           ['الجرعة','قرص واحد لحد 3 مرات يوميًا — بفاصل 6 ساعات على الأقل']],
    cap:'السقف: 6 أقراص في 24 ساعة (3000 مجم باراسيتامول + 1200 مجم إيبوبروفين)',
    extra:'للاستخدام القصير · جرّب الإيبوبروفين أو الباراسيتامول لوحدهم اليوم الأول · راجع دكتور لو الألم كمل أكتر من 3 أيام · ياخده مع أكل',
    ref:'منتج مركّب — تركيبة ثابتة (إيبوبروفين + باراسيتامول).',
    src:'Nuromol Dual Action 200mg/500mg tablets (emc 4967)',
    url:'https://www.medicines.org.uk/emc/product/4967/smpc',
    quote:'Adults: One tablet to be taken up to three times per day with water. Leave at least six hours between doses. If the one tablet dose does not control symptoms, a maximum of two tablets may be taken up to three times a day. Do not take more than six tablets of Nuromol Dual Action Pain Relief (3000mg Paracetamol, 1200mg Ibuprofen) in any 24 hour period.'
  };
  add('ibuprofen+paracetamol|tab', NUROMOL);
})();

function dsPairKeyOf(key){
  var parts=String(key||'').split('|');
  if(parts.length<3) return '';
  return parts[0]+'|'+parts[2];
}
function dsPairStrengths(pairKey){
  if(window.DS_PAIR_CACHE[pairKey]) return window.DS_PAIR_CACHE[pairKey];
  var p=window.DS_COMBO_PAIRS[pairKey], out={};
  if(!p) return [];
  for(var i=0;i<DG_ROWS.length;i++){
    var r=(typeof dgRow==='function')? dgRow(i) : null;
    if(!r) break;
    if(dsPairKeyOf(dsComboKey(r))!==pairKey) continue;
    var ratio=dsComboRatio(r);
    if(!ratio||!p.ratios[ratio]) continue;
    out[(p.display&&p.display[ratio])||ratio]=1;
  }
  var list=Object.keys(out).sort(function(a,b){
    var x=parseFloat(a), y=parseFloat(b);
    if(x!==y) return x-y;
    return parseFloat(a.split('/')[1]||0)-parseFloat(b.split('/')[1]||0);
  });
  window.DS_PAIR_CACHE[pairKey]=list;
  return list;
}

function dsPairCardObj(row){
  var key=dsComboKey(row); if(!key) return null;
  var pk=dsPairKeyOf(key);
  var p=window.DS_COMBO_PAIRS[pk]; if(!p) return null;
  var ratio=dsComboRatio(row);
  if(!p.allRatios && (!ratio||!p.ratios||!p.ratios[ratio])) return null;
  var d={}; for(var k in p) d[k]=p[k];
  d.__strengths=(p.strengthsText? p.strengthsText.split(' · ') : dsPairStrengths(pk));
  return d;
}

function dsComboGroupHtml(row){
  const key=dsComboKey(row);
  if(!key) return null;
  let d=window.DS_COMBO_GROUPS[key];
  if(!d && typeof dsPairCardObj==='function') d=dsPairCardObj(row);
  if(!d) return null;
  const isChild=(DS.mode!=='adult');
  const am=isChild?((typeof dsAgeMonths==='function')?dsAgeMonths():null):null;
  if(isChild && d.kidNote){
    return '<div class="ds-dose-big" style="font-size:17px;">'+esc(d.kidTitle||'جرعة الأطفال')+'</div>'+
      '<div class="ds-hint">'+esc(d.kidNote)+'</div>'+
      '<div class="ds-ref">'+esc(d.ref||'منتج مركّب — تركيبة ثابتة.')+'</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>';
  }
  if(isChild && d.__strengths){
    return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div>'+
      '<div class="empty-state">مفيش جرعة أطفال مسجّلة للتركيبة دي في المرجع — القرار للطبيب.</div>'+
      '<div class="ds-ref">'+esc(d.ref||'منتج مركّب — تركيبة ثابتة.')+'</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.quote)+'</div>';
  }
  if(isChild){
    return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div>'+
      '<div class="empty-state">مش موصى بيه للأطفال أقل من 18 سنة</div>'+
      '<div class="ds-ref">منتج مركّب — الجرعة للكبار بس في المصدر.</div>'+
      '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
      '<div class="ds-quote">'+esc(d.kidQuote)+'</div>';
  }
  const rows=d.lines.map(function(x){
    return '<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px dashed #dfe6e2;">'+
      '<div style="flex:0 0 40%;font-size:13px;color:#3d5a4c;font-weight:600;">'+esc(x[0])+'</div>'+
      '<div style="flex:1;font-size:14.5px;font-weight:700;color:#0d6b45;" dir="auto">'+esc(x[1])+'</div></div>';
  }).join('');
  const strLine=(d.__strengths && d.__strengths.length)?
    '<div class="ds-hint" style="margin-top:4px;font-weight:800;color:#0d6b45;">'+(d.__strengths.length>1? 'بيغطي التركيزات دي: '+esc(d.__strengths.join(' · '))+' — الجرعة واحدة فيها كلها.' : 'التركيز: '+esc(d.__strengths[0])+'.')+'</div>':'';
  return '<div class="ds-dose-big" style="font-size:18px;margin-bottom:2px;">'+esc(d.title)+'</div>'+strLine+
    '<div style="margin-top:4px;">'+rows+'</div>'+
    '<div class="dg-kv" style="margin-top:8px;"><span>أقصى جرعة</span><b dir="auto">'+esc(d.cap)+'</b></div>'+
    '<div class="ds-hint">'+esc(d.extra)+'</div>'+
    '<div class="ds-ref">'+esc(d.ref||'منتج مركّب — تركيبة ثابتة.')+'</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' — جرعة الكبار · <a href="'+d.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>'+
    '<div class="ds-quote">'+esc(d.quote)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote2)+'</div>'+
    '<div class="ds-quote">'+esc(d.quote3)+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
}

function dsFormLeakGate(row, html){
  try{
    if(!html) return html;
    const qs=(String(html).match(/<div class="ds-quote"[^>]*>([\s\S]*?)<\/div>/g)||[]).map(function(q){return q.replace(/<[^>]+>/g,' ').toLowerCase();}).join(' ');
    if(!qs) return html;
    const nm=(String(row&&row.en||'')+' '+String(row&&row.form||'')).toLowerCase();
    const isInj=/vial|amp|i\.v|i\.m|حقن|فيال|أمبول|امبول/.test(nm);
    const isTop=/cream|gel|lotion|ointment|كريم|جل|مرهم|لوشن/.test(nm);
    const isSupp=/suppositor|rectal|لبوس|تحاميل/.test(nm);
    const isEye=/eye drop|ear drop|نقط/.test(nm);
    const qTop=/cream|ointment|lotion|applied to|topical/.test(qs);
    const qOral=/tablets?|capsules?|by mouth|oral/.test(qs);
    const qEye=/eye drop|ophthalmic|instil/.test(qs);
    const qsHead=qs.slice(0,320);
    const isOralSolidH=/tab|cap|أقراص|كبسولات|كبسولة|قرص/.test(nm);
    const qStrongOther=/patch|shampoo|suppositor|pessar|vaginally|rectal|ointment|onto the scalp|apply 1|apply one|instil|eye drop|ear drop|ophthalmic|solution to the (skin|scalp)/.test(qsHead);
    let bad=false;
    if(isInj&&(qTop||qEye)) bad=true;
    else if(isTop&&qOral) bad=true;
    else if(isSupp&&qOral) bad=true;
    else if(isEye&&qOral) bad=true;
    else if(isOralSolidH&&qStrongOther) bad=true;
    if(!bad) return html;
    return dsUnderReviewCard(row,'نص المرجع بيتكلم عن شكل تاني غير شكل الصنف ده — مفيش جرعة بتتعرض.','');
  }catch(e){ return html; }
}

// ===== الدفعة الأولى: cefalexin — ملصق Cephalexin (DailyMed/openFDA) =====
window.DS_CEFALEXIN={
  age:'الكبار والمراهقين 15 سنة أو أكبر',
  big:'250 مجم كل 6 ساعات — أو 500 مجم كل 12 ساعة',
  cap:'مدة العلاج 7–14 يوم حسب نوع العدوى وشدة الحالة',
  note:'الملصق مبيذكرش سقف يومي؛ في العدوى الشديدة الجرعة ممكن تتضاعف. القصور الكلوي الشديد (كرياتينين كلييرنس أقل من 30 مل/دقيقة) محتاج تعديل جرعة.',
  quote:'Adults and patients at least 15 years of age The usual dose is 250 mg every 6 hours, but a dose of 500 mg every 12 hours may be administered ( 2.1 )',
  src:'ملصق Cephalexin على DailyMed/openFDA',
  url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=02b5cd6f-3df8-43c1-879d-217fcf55231a'
};
function dsCefalexinHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(!/(^|[^a-z])(cefalexin|cephalexin)([^a-z]|$)/.test(a)) return '';
    const fam=dsItemFamily(row);
    if(fam!=='oral' && fam!=='liquid' && fam!=='sachet') return '';
    const C=window.DS_CEFALEXIN;
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div>
      <div class="ds-dose-big">${esc(C.big)}</div>
      <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div>
      <div class="dg-kv"><span>المدة</span><b>${esc(C.cap)}</b></div>
      <div class="ds-hint">${esc(C.note)}</div>
      <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
      <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح الملصق</a></div>`;
  }catch(e){ return ''; }
}


// ===== الدفعة الأولى: citicoline (سوائل، كبار فقط) — SmPC AEMPS إسبانيا =====
window.DS_CITICOLINE={
  big:'500–2000 مجم/يوم',
  age:'الكبار — والمسنين: مفيش تعديل جرعة',
  note:'مرجع دولي (AEMPS إسبانيا) — بيانات الأطفال محدودة. الجرعة بتتحدد حسب شدة الحالة.',
  quote:'La dosis recomendada es de 500 a 2.000 mg/día, dependiendo de la gravedad del cuadro a tratar.',
  quote2:'La experiencia en niños es limitada, por lo que sólo debería administrarse en el caso de que el beneficio terapéutico esperado fuera mayor que cualquier posible riesgo.',
  src:'Ficha Técnica — Citicolina Kern Pharma 100 mg/ml solución oral (AEMPS, إسبانيا)',
  url:'https://cima.aemps.es/cima/dochtml/ft/77679/FT_77679.html'
};
function dsCiticolineHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(!/(^|[^a-z])(citicoline|citicholine)([^a-z]|$)/.test(a)) return '';
    if(a.indexOf('+')>=0) return '';
    const fam=dsItemFamily(row);
    const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
    if(fam!=='liquid' && fam!=='drops') return '';
    if(/eye|ear|ophthalm|otic|عين|أذن|اذن|كريم|مرهم|cream|ointment|gel/i.test(nm)) return '';
    const C=window.DS_CITICOLINE;
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div>
      <div class="ds-dose-big">${esc(C.big)}</div>
      <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div>
      <div class="ds-hint">${esc(C.note)}</div>
      <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
      <div class="ds-quote">${esc(C.quote2)}</div>
      <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  }catch(e){ return ''; }
}
// ===== الدفعة الأولى: أملاح الحديد المفردة — WHO Model Formulary (حديد عنصري) =====
window.DS_FERROUS={
  big:'100–200 مجم حديد عنصري يوميًا مقسّمة',
  age:'الكبار — وللوقاية 60 مجم حديد عنصري يوميًا',
  note:'الجرعة بالحديد العنصري — مش وزن الملح. خدها على معدة فاضية أفضل، ولو وجع المعدة خدها بعد الأكل؛ ممكن تغيّر لون البراز.',
  quote:'Iron-deficiency anaemia, by mouth, ADULT, elemental iron, 100–200 mg daily in divided doses.',
  quote2:'Prevention of iron-deficiency anaemia (in those at particular risk), by mouth, ADULT (woman), elemental iron 60 mg daily',
  src:'WHO Model Formulary 2008 — Ferrous salt، صفحة 249',
  url:'https://iris.who.int/bitstream/handle/10665/44053/9789241547659_eng.pdf'
};
function dsFerrousHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(a.indexOf('+')>=0) return '';
    if(!/ferrous (sulfate|sulphate|fumarate|gluconate)/.test(a)) return '';
    const C=window.DS_FERROUS;
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div>
      <div class="ds-dose-big">${esc(C.big)}</div>
      <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div>
      <div class="ds-hint">${esc(C.note)}</div>
      <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
      <div class="ds-quote">${esc(C.quote2)}</div>
      <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المرجع</a></div>`;
  }catch(e){ return ''; }
}


// ===== الدفعة 2: vardenafil أقراص — SmPC (emc, UK) =====
window.DS_VARDENAFIL={
  big:'10 مجم قبل النشاط بـ25–60 دقيقة — والسقف 20 مجم',
  age:'الرجال البالغين (18 سنة وأكبر)',
  cap:'مرة واحدة في اليوم كحد أقصى',
  note:'ممكن تزيد لـ20 مجم أو تقل لـ5 مجم حسب الفعالية والتحمّل. المسنين 65+: مفيش تعديل، بس الزيادة لـ20 تتدرس بحرص. القصور الكبدي المتوسط: السقف 10 مجم.',
  quote:'The recommended dose is 10 mg taken as needed approximately 25 to 60 minutes before sexual activity. Based on efficacy and tolerability the dose may be increased to 20 mg or decreased to 5 mg.',
  quote2:'The maximum recommended dose is 20 mg. The maximum recommended dosing frequency is once per day.',
  src:'SmPC — Vardenafil Mylan 10 mg film-coated tablets (emc, UK)',
  url:'https://www.medicines.org.uk/emc/product/11395/smpc'
};
function dsVardenafilHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(a.indexOf('+')>=0) return '';
    if(!/(^|[^a-z])vardenafil([^a-z]|$)/.test(a)) return '';
    const fam=dsItemFamily(row);
    if(fam!=='oral') return '';
    const C=window.DS_VARDENAFIL;
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div>
      <div class="ds-dose-big">${esc(C.big)}</div>
      <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div>
      <div class="dg-kv"><span>السقف</span><b>${esc(C.cap)}</b></div>
      <div class="ds-hint">${esc(C.note)}</div>
      <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
      <div class="ds-quote">${esc(C.quote2)}</div>
      <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  }catch(e){ return ''; }
}


// ===== الدفعة 2: budesonide نبولايزر — SmPC Pulmicort Respules (emc, UK) =====
window.DS_BUDESONIDE_NEB={
  big:'1–2 مجم مرتين يوميًا (بداية) — والصيانة 0.5–1 مجم مرتين يوميًا',
  age:'الكبار والمسنين — والأطفال 12 سنة وأكبر: زي الكبار',
  note:'الجرعة بتتظبط على احتياج كل حالة، وبتتقلل لأقل جرعة تحافظ على السيطرة. الحالات الشديدة جدًا ممكن تزيد.',
  quote:'Adults (including the elderly): Usually 1 – 2 mg twice daily. In very severe cases the dosage may be further increased.',
  quote2:'Adults (including the elderly and children 12 years and older): 0.5 - 1 mg twice daily.',
  src:'SmPC — Pulmicort Respules 1 mg/2 ml nebuliser suspension (emc, UK)',
  url:'https://www.medicines.org.uk/emc/product/881/smpc'
};
function dsBudesonideNebHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(a.indexOf('+')>=0) return '';
    if(!/(^|[^a-z])budesonide([^a-z]|$)/.test(a)) return '';
    const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
    if(!/nebul|nebule|respule|respul/i.test(nm)) return '';
    const C=window.DS_BUDESONIDE_NEB;
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div>
      <div class="ds-dose-big">${esc(C.big)}</div>
      <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div>
      <div class="ds-hint">${esc(C.note)}</div>
      <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
      <div class="ds-quote">${esc(C.quote2)}</div>
      <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  }catch(e){ return ''; }
}


// ===== lamotrigine: جدول حسب الأدوية المصاحبة — SmPC Lamictal (emc, UK) =====
window.DS_LAMOTRIGINE={
  warn:'الجرعة بتتغير حسب الأدوية المصاحبة — راجع الجدول الصح قبل أي حساب.',
  rows:[
    {k:'مونوثيرابي (من غير فالبروات ولا محفّزات)',
     q:'Monotherapy: 25 mg/day (once a day) | 50 mg/day (once a day) | 100-200 mg/day (once a day or two divided doses)'},
    {k:'مع فالبروات (valproate)',
     q:'Adjunctive therapy WITH valproate: 12.5 mg/day (given as 25 mg on alternate days) | 25 mg/day (once a day) | 100-200 mg/day (once a day or two divided doses). To achieve maintenance, doses may be increased by maximum of 25-50 mg every one to two weeks'},
    {k:'من غير فالبروات ومع محفّزات (فينيتوين · كاربامازيبين · فينوباربيتون · بريميدون · ريفامبيسين · لوبينافير/ريتونافير)',
     q:'Adjunctive therapy WITHOUT valproate and WITH inducers of lamotrigine glucuronidation: 50 mg/day (once a day) | 100 mg/day (two divided doses) | 200-400 mg/day (two divided doses)'}
  ],
  note:'الأسابيع 1+2 ← الأسابيع 3+4 ← جرعة الصيانة (بنفس الترتيب في كل صف). لأن فيه خطر طفح جلدي، الجرعة الابتدائية والزيادة مايتعدّاش. لو وقفت الدواء فترة، الرجوع ليه بيكون بجدول التصعيد من الأول.',
  src:'SmPC — Lamictal 100 mg tablets، الجدول 1 (emc, UK)',
  url:'https://www.medicines.org.uk/emc/product/4739/smpc'
};
function dsLamotrigineHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(a.indexOf('+')>=0) return '';
    if(!/(^|[^a-z])lamotrigine([^a-z]|$)/.test(a)) return '';
    const fam=dsItemFamily(row);
    if(fam!=='oral') return '';
    const C=window.DS_LAMOTRIGINE;
    const rows=C.rows.map(function(r){
      const parts=r.q.split('|');
      return `<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
        <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
        <div class="dg-kv"><span>الأسابيع 1+2</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(parts[0]||'')}</b></div>
        <div class="dg-kv"><span>الأسابيع 3+4</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(parts[1]||'')}</b></div>
        <div class="dg-kv"><span>الصيانة</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(parts[2]||'')}</b></div>
        <div class="ds-quote" style="margin-top:6px;">${esc(r.q)}</div>
      </div>`;
    }).join('');
    return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
      <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">الجرعة حسب الحالة</div>
      ${rows}
      <div class="ds-quote" style="margin-top:8px;font-size:11px;opacity:.8;">${esc(C.alt)}</div>
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
      <div class="ds-src">الجرعات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  }catch(e){ return ''; }
}


// ===== moxifloxacin أقراص — SmPC (emc, UK) =====
window.DS_MOXI={big:'400 مجم مرة واحدة يوميًا',age:'الكبار 18 سنة وأكبر — ممنوع تحت 18',
 note:'قصور الكلى (حتى الغسيل) والقصور الكبدي الخفيف والمسنين: مفيش تعديل جرعة. مفيش بيانات كافية في ضعف الكبد الشديد.',
 quote:'The recommended dose is one 400 mg film-coated tablet once daily.',src:'SmPC — Moxifloxacin 400 mg film-coated tablets (emc, UK)',url:'https://www.medicines.org.uk/emc/product/11701/smpc'};
function dsMoxiHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])moxifloxacin([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const C=window.DS_MOXI;
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== lactulose شراب — SmPC (emc, UK) =====
window.DS_LACTULOSE={big:'بداية 15–45 مل يوميًا — والصيانة 15–30 مل يوميًا',age:'الكبار — والمسنين: مفيش توصيات خاصة',
 note:'الجرعة بتتظبط على الاستجابة. ممكن تاخدها مرة واحدة أو مقسّمة 2–3 مرات. التأثير ممكن يتأخر 2–3 أيام.',
 quote:'Adults 15-45 ml daily ... 15-30 ml daily',src:'SmPC — Laevolac lactulose solution (emc, UK)',url:'https://www.medicines.org.uk/emc/product/2796/smpc'};
function dsLactuloseHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])lactulose([^a-z]|$)/.test(a)) return '';
 const fam=dsItemFamily(row); if(fam!=='liquid' && fam!=='sachet') return '';
 const C=window.DS_LACTULOSE;
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== ketorolac أقراص — SmPC AEMPS إسبانيا =====
window.DS_KETOROLAC={big:'10 مجم كل 4–6 ساعات — والسقف 40 مجم/يوم',age:'الكبار — والمسنين 65+: السقف أقل لو اتحقن قبل كده',
 cap:'مدة العلاج ما تتعداش 7 أيام',note:'البداية لازم تكون في المستشفى. لو اتحقن قبل كده، مجموع الفموي والوريدي ما يتعداش 90 مجم/يوم للكبار و60 مجم للمسنين.',
 quote:'La dosis oral recomendada de ketorolaco trometamol es de 1 comprimido (10 mg) cada 4 a 6 horas, de acuerdo con la intensidad del dolor, no debiendo sobrepasar los 4 comprimidos al día (40 mg/día).',
 quote2:'La duración del tratamiento por vía oral no debe superar los 7 días.',
 src:'Ficha Técnica — Ketorolaco Trometamol 10 mg comprimidos (AEMPS, إسبانيا)',url:'https://cima.aemps.es/cima/dochtml/ft/70105/FichaTecnica_70105.html'};
function dsKetorolacHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])ketorolac([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const C=window.DS_KETOROLAC;
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="dg-kv"><span>المدة</span><b>${esc(C.cap)}</b></div>
  <div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== ofloxacin أقراص — SmPC (emc, UK) =====
window.DS_OFLOXACIN={big:'200–400 مجم يوميًا — والسقف 800 مجم/يوم (400 مجم مرتين)',
 age:'الكبار — الجرعة حسب نوع العدوى وشدة الحالة',
 note:'حالات معينة ممكن تحتاج لحد 800 مجم/يوم مقسّمة 400 مجم مرتين — في العدوى الشديدة أو المقاومة أو لو الاستجابة ضعيفة. الجرعات الفردية بتتوزع على فترات متساوية.',
 quote:'The dosage range for adults is 200 mg to 800 mg daily. Up to 400 mg may be given as a single dose, preferably in the morning.',
 quote2:'In individual cases it may be necessary to increase the dose to a maximum total dose of 800 mg daily, which should be given as 400 mg twice daily, at approximately equal intervals.',
 src:'SmPC — Ofloxacin 200 mg film-coated tablets (emc, UK)',url:'https://www.medicines.org.uk/emc/product/8481/smpc'};
function dsOfloxacinHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])ofloxacin([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const C=window.DS_OFLOXACIN;
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== prednisolone أقراص — SmPC (emc, UK) =====
window.DS_PREDNISOLONE={big:'البداية 5–60 مجم يوميًا حسب الحالة',
 age:'الكبار والمسنين — والأطفال بس لو فيه داعي واضح وبأقل جرعة وأقصر مدة',
 note:'الجرعة بتتحدد بالتجربة وتتراجع باستمرار حسب نشاط المرض، وبتتقسّم على اليوم عادة. أقل جرعة فعّالة لأقصر مدة. السقف مش رقم ثابت — بيعتمد على المرض.',
 quote:'The initial dosage of Prednisolone Tablets may vary from 5mg to 60mg or more depending on the disorder being treated. Divided daily dosage is usually used.',
 quote2:'The lowest effective dose should be used for the minimum period in order to minimise side effects.',
 src:'SmPC — Prednisolone 5 mg tablets (emc, UK)',url:'https://www.medicines.org.uk/emc/product/14313/smpc'};
function dsPrednisoloneHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])prednisolone([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const C=window.DS_PREDNISOLONE;
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== oxymetazoline: بخاخ (HPRA) + نقط كبار/أطفال (SAHPRA Iliadin) =====
window.DS_OXYMETA={big:'1–2 بخة في كل فتحة أنف كل 6–8 ساعات',
 age:'الكبار والأطفال فوق 12 سنة — ممنوع تحت 12 سنة',
 note:'لو عندك ضغط عالي أو قلب أو سكر أو غدة درقية أو مشاكل كبد/كلى أو بتاخد MAOI، استشير الدكتور قبل الاستخدام.',
 quote:'Adults and children over 12 years: 1-2 sprays per nostril every 6-8 hours unless otherwise advised by your doctor.',
 quote2:'Not to be used for children under 12 years of age.',
 src:'SmPC — Oxymetazoline nasal spray (HPRA, أيرلندا)',url:'https://assets.hpra.ie/products/Human/30668/Licence_PA2294-004-001_27032024151322.pdf'};
window.DS_OXYDROPS_ADULT={big:'2–3 نقط في كل فتحة أنف 2–3 مرات يوميًا',
 age:'الكبار والأطفال 6 سنين وأكبر',
 note:'ممنوع استخدامه أكتر من 5 أيام — الاستخدام المطول بيعمل انسداد ارتدادي (rebound).',
 quote:'Iliadin\u00ae Nose Drops/Metered Nose Spray/Nose Spray are indicated for adults and children aged six years and older. Nose Drops: Two to three drops into each nostril 2 \u2013 3 times a day.',
 quote2:'Iliadin\u00ae Nose Drops/Metered Nose Spray/Nose Spray should not be used for a period longer than five days. Prolonged use may cause rebound congestion and drug-induced rhinitis.',
 src:'Package Insert \u2014 Iliadin Nose Drops 0,05% (oxymetazoline hydrochloride 0,5 mg/ml) (SAHPRA, جنوب أفريقيا)',url:'https://medsinfoportal.sahpra.org.za/pi/a1b23a19a9171cf59356261bbc0850a4.pdf'};
window.DS_OXYDROPS_KIDS={big:'2–3 نقط في كل فتحة أنف 2–3 مرات يوميًا',
 age:'الأطفال لحد 6 سنين — نقط أطفال 0,25 mg/ml (0,025%)',
 note:'ممنوع استخدامه أكتر من 5 أيام — الاستخدام المطول بيعمل انسداد ارتدادي (rebound).',
 quote:'Nose Drops and Metered Nose Spray are indicated for children up to the age of six years. \u2026 Nose Drops: Two to three drops into each nostril 2 \u2013 3 times a day.',
 quote2:'Iliadin\u00ae Kids Nose Drops/Spray should not be used for a period longer than fivedays. Prolonged use may cause rebound congestion and drug-induced rhinitis.',
 src:'Package Insert \u2014 Iliadin Kids Nose Drops 0,025% (oxymetazoline hydrochloride 0,25 mg/ml) (SAHPRA, جنوب أفريقيا)',url:'https://medsinfoportal.sahpra.org.za/pi/d912f496a36903ae56a9e1a86521bbd0.pdf'};
function dsOxyMgPerMl(row){
 try{
  const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase();
  let m=nm.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*ml/); if(m) return parseFloat(m[1].replace(',','.'));
  m=nm.match(/(\d+(?:[.,]\d+)?)\s*%/); if(m) return parseFloat(m[1].replace(',','.'))*10;
  return null;
 }catch(e){ return null; }
}
function dsOxyCardHtml(row, C, label){
 return `<div class="ds-dose-big" style="font-size:17px;">${esc(label)}</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}
function dsOxymetaHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])oxymetazoline([^a-z]|$)/.test(a)) return '';
 const fam=dsItemFamily(row);
 const nm=String(row&&row.en||'').toLowerCase()+' '+String(row&&row.form||'');
 const isDrops = fam==='nasaldrops' || /nasal\s*(sol|solution|drop)/.test(nm) || (/محلول|نقط/.test(String(row&&row.form||'')) && /nasal/.test(nm));
 if(isDrops){
   const c=dsOxyMgPerMl(row);
   if(c===0.25) return dsOxyCardHtml(row, window.DS_OXYDROPS_KIDS, DS.mode==='child'?'جرعة الأطفال':'جرعة الأطفال (نقط 0,025%)');
   if(c===0.5) return dsOxyCardHtml(row, window.DS_OXYDROPS_ADULT, DS.mode==='child'?'جرعة الأطفال 6 سنين وأكبر':'جرعة الكبار');
   return '';
 }
 if(fam!=='nasalspray') return '';
 if(DS.mode==='child') return '';
 return dsOxyCardHtml(row, window.DS_OXYMETA, 'جرعة الكبار');
}catch(e){return '';}}
// ===== cephradine معلق فموي 250 مجم/5 مل — SmPC Velosef Syrup (HPRA) =====
window.DS_CEFRADINE={big:'250–500 مجم 4 مرات يوميًا أو 500 مجم–1 جم مرتين يوميًا',
 age:'الكبار والأطفال فوق 10 سنين — التهاب المسالك: 500 مجم مرتين يوميًا',
 note:'الجرعة بتتحدد حسب نوع ومكان العدوى · ممنوع تعدي 4 جم في اليوم · كمّل العلاج 48–72 ساعة على الأقل بعد اختفاء الأعراض.',
 quote:'Adults and children over 10 years: For urinary tract infections the usual dose is 500mg twice daily; severe or chronic infections may require larger doses. \u2026 For respiratory tract infections and skin and soft tissue infections the usual dose is 250mg or 500mg four times daily or 500mg or 1g twice daily depending on the severity and site of infections.',
 quote2:'Children under 10 years: The usual dose is from 25 to 50mg/kg/day total, administered in equally divided doses every 6 or 12 hours. For otitis media daily doses from 75 to 100mg/kg administered in equally divided doses every 6 to 12 hours are recommended. The maximum dose should not exceed 4g per day.',
 src:'SmPC — Velosef Syrup 250 mg/5ml, Powder for oral suspension (cefradine) (HPRA, أيرلندا)',url:'https://assets.hpra.ie/products/Human/12750/LicenseSPC_PA0002-014-004_17052010221704.pdf'};
window.DS_CEFRADINE125={big:'250–500 مجم 4 مرات يوميًا أو 500 مجم–1 جم مرتين يوميًا',
 age:'الكبار — التهاب المسالك: 500 مجم 4 مرات يوميًا أو 1 جم مرتين يوميًا',
 note:'الجرعة بتتحدد حسب نوع ومكان العدوى · ممنوع تعدي 4 جم في اليوم · كمّل العلاج 48–72 ساعة على الأقل بعد اختفاء الأعراض.',
 quote:'Respiratory tract infections and skin and soft tissue infections: The usual dose is 250mg or 500mg four times daily or 500mg or 1g twice daily depending on the severity and site of infection. Urinary tract infections The usual dose is 500mg four times daily or 1g twice daily.',
 quote2:'Pediatric population The usual dose is 25 to 50mg/kg/day total, given in two or four equally divided doses. For otitis media daily doses from 75 to 100mg/kg in divided doses every 6 to 12 hours are recommended. Maximum dose 4g per day.',
 src:'نشرة داخل العلبة — Cefrinex 125mg/5mL Suspension (cephradine) (Bosch Pharmaceuticals, مصر)',url:'https://bosch-pharma.com/pi/cefrinex-oral.pdf'};
function dsCephradineSuspHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])(cephradine|cefradine)([^a-z]|$)/.test(a)) return '';
 const fam=dsItemFamily(row);
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase().replace(/\s+/g,' ');
 if(fam==='oral' && /(^|[^0-9])(1\s*g|1000\s*mg)([^0-9]|$)/.test(nm)){
  return dsUnderReviewCard(row,'أقراص سيفرادين 1 جم — النشرة الرسمية اللي عندنا معلق 125 و250 مجم/5 مل وكبسولات 500 مجم؛ مفيش نشرة أقراص 1 جم بنفس الشكل والتركيز. راجع النشرة.',null);
 }
 if(fam!=='liquid' && fam!=='sachet') return '';
 let C=null;
 if(/250\s*mg\s*\/\s*5\s*ml/.test(nm)) C=window.DS_CEFRADINE;
 else if(/125\s*mg\s*\/\s*5\s*ml/.test(nm)) C=window.DS_CEFRADINE125;
 if(!C) return '';
 if(DS.mode==='child'){
   return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال (أقل من 10 سنين)</div><div class="ds-dose-big">25–50 مجم/كجم/يوم مقسومة كل 6 أو 12 ساعة</div>
    <div class="dg-kv"><span>التهاب الأذن الوسطى</span><b>75–100 مجم/كجم/يوم مقسومة كل 6–12 ساعة</b></div>
    <div class="ds-hint">الجرعة بالوزن — اكتب الوزن عشان نحسبها · الحد الأقصى 4 جم في اليوم.</div>
    <div class="ds-quote" style="margin-top:8px;">${esc(C.quote2)}</div>
    <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

// ===== ebastine شراب 1 مجم/مل — Ficha técnica Ebastel 1 mg/ml solución oral (AEMPS, إسبانيا) =====
window.DS_EBASTINE_SOL={big:'10 مل (10 مجم) مرة واحدة يوميًا',
 age:'الكبار والأطفال فوق 12 سنة',
 note:'الأطفال 6–11 سنة: 5 مل (5 مجم) مرة يوميًا · 2–5 سنين: 2,5 مل (2,5 مجم) مرة يوميًا · أقل من سنتين: الأمان مش مثبت.',
 quote:'Adultos y niños mayores de 12 años: La dosis habitual es 1 comprimido ó 1 dosis de 10 ml de solución (10 mg de ebastina) una vez al día. … Niños entre 6 y 11 años: 1 dosis de 5 ml (5 mg de ebastina) una vez al día. Niños entre 2 y 5 años: La dosis habitual es de 2,5 ml (2,5 mg de ebastina) una vez al día. Niños menores de 2 años: No se ha establecido la seguridad de Ebastel en niños menores de 2 años.',
 src:'Ficha técnica — Ebastel 1 mg/ml solución oral (ebastina) (AEMPS, إسبانيا)',url:'https://cima.aemps.es/cima/dochtml/ft/58358/FT_58358.html'};
function dsEbastineSolHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])ebastine([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='liquid') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase();
 const per5=nm.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*5\s*ml/);
 const per1=nm.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*ml/);
 const pct=nm.match(/(\d+(?:[.,]\d+)?)\s*%/);
 let mgml=null;
 if(per5) mgml=parseFloat(per5[1].replace(',','.'))/5;
 else if(per1) mgml=parseFloat(per1[1].replace(',','.'));
 else if(pct) mgml=parseFloat(pct[1].replace(',','.'))*10;
 if(mgml!==1) return '';
 const C=window.DS_EBASTINE_SOL;
 if(DS.mode==='child'){
  return `<div class="ds-dose-big" data-dsband="1" style="font-size:17px;">جرعة الأطفال — شراب 1 مجم/مل</div>
   <div class="dg-kv"><span>6–11 سنة</span><b>5 مل (5 مجم) مرة واحدة يوميًا</b></div>
   <div class="dg-kv"><span>2–5 سنين</span><b>2,5 مل (2,5 مجم) مرة واحدة يوميًا</b></div>
   <div class="dg-kv"><span>أقل من سنتين</span><b>الأمان مش مثبت — راجع الطبيب</b></div>
   <div class="ds-hint">استخدم الكوب المعياري اللي في العلبة بس.</div>
   <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
   <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 return `<div class="ds-dose-big" data-dsband="1" style="font-size:17px;">جرعة الكبار — شراب 1 مجم/مل</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

// ===== بوابة الجرعات بالمتر المربع / بالكيلوجرام =====
const DS_M2_DRUGS=new Set(['cytarabine','cisplatin','carboplatin','oxaliplatin','irinotecan','doxorubicin','epirubicin','daunorubicin','idarubicin','mitoxantrone','paclitaxel','docetaxel','gemcitabine','pemetrexed','etoposide','vincristine','vinblastine','bleomycin','dacarbazine','procarbazine','ifosfamide','cyclophosphamide','melphalan','topotecan','fludarabine','cladribine','azacitidine','decitabine','eribulin','temozolomide','capecitabine','lomustine','carmustine','thioguanine','mercaptopurine','trabectedin','mitomycin','bortezomib','asparaginase','ixabepilone']);
const DS_KG_DRUGS=new Set(['rituximab','trastuzumab','pertuzumab','nivolumab','pembrolizumab','atezolizumab','ipilimumab','panitumumab','cetuximab','obinutuzumab','ofatumumab','bevacizumab','azathioprine']);
function dsUnitGate(row, html){
  try{
    if(!html) return html;
    const a=String(row&&row.active||'').toLowerCase();
    if(a.indexOf('+')>=0) return html;
    const names=a.split(/[^a-z]+/).filter(Boolean);
    let unit='';
    for(const n of names){ if(DS_M2_DRUGS.has(n)){unit='m2';break;} if(DS_KG_DRUGS.has(n)){unit='kg';break;} }
    if(!unit) return html;
    const t=String(html);
    const hasM2=/\d\s*(mg|مجم)\s*\/\s*(m2|m²)/i.test(t);
    if(unit==='m2' && hasM2) return html;
    const lm=t.match(/class="ds-src"[\s\S]{0,900}?href="([^"]+)"/);
    const link=lm?lm[1]:'';
    const title=unit==='m2' ? 'الجرعة بالمتر المربع — حسب البروتوكول' : 'الجرعة بالمجم/كجم — حسب البروتوكول';
    const body=unit==='m2'
      ? 'الدواء ده جرعته بتتحسب على مساحة الجسم (mg/m²) وبتتحدد بالبروتوكول المعتمد. الحاسبة مش بتحسبها من الوزن لوحده — لازم البروتوكول ومساحة الجسم.'
      : 'الدواء ده جرعته بتتحسب على وزن الجسم (mg/kg) وبتتحدد بالبروتوكول المعتمد. الحاسبة مش بتعرض رقم ثابت ليه.';
    return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(title)}</div>
      <div class="empty-state" style="margin-top:6px;">${esc(body)}</div>
      ${link? `<div class="ds-src">المرجع المستخدم في الصنف ده · <a href="${esc(link)}" target="_blank" rel="noopener">افتح المصدر</a></div>`:''}`;
  }catch(e){ return html; }
}


// ===== epinastine نقط عين — SmPC Relestat (emc, UK) =====
window.DS_EPINASTINE={big:'قطرة واحدة في كل عين مصابة مرتين يوميًا',
 age:'الكبار — والأطفال 12 سنة وأكبر بنفس الجرعة',
 note:'مفيش خبرة من الدراسات أكتر من 8 أسابيع. المسنين: مفيش تعديل مطلوب.',
 quote:'The recommended dose for adults is one drop instilled in each affected eye twice daily, during the symptomatic period.',
 quote2:'There is no experience in clinical studies with the use of Relestat for more than 8 weeks.',
 src:'SmPC — Relestat eye drops, solution (epinastine) (emc, UK)',url:'https://www.medicines.org.uk/emc/product/29/smpc'};
function dsEpinastineHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])epinastine([^a-z]|$)/.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
 if(/oint|مرهم/i.test(nm)) return '';
 const fam=dsItemFamily(row); if(fam!=='drops' && !/eye|ophthalm/i.test(nm)) return '';
 if(!/eye|ophthalm|عين/i.test(nm)) return '';
 const C=window.DS_EPINASTINE;
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== secnidazole أقراص — جدول حسب الاستطباب (NAFDAC/FDA Ghana SmPC) =====
window.DS_SECNIDAZOLE={warn:'الجرعة بتختلف حسب الاستطباب — راجع الصف الصح.',
 rows:[
  {k:'الأميبيا المعوية',q:'Adult : Intestinal amoebiasis – 2 g single dose'},
  {k:'خراج الكبد الأميبي',q:'Amoebic liver abscess - 1.5 g per day for 5 days'},
  {k:'التريكوموناس والالتهاب البكتيري المهبلي (للمريض والشريك)',q:'Trichomoniasis and bacterial vaginosis for patient and partner – 2 g single dose'},
  {k:'الجيارديا',q:'Giardiasis – 2 g single dose'},
  {k:'الأطفال (الأميبيا والجيارديا)',q:'Children : Intestinal amoebiasis and giardiasis - 30 mg / kg body weight as single or divided doses.'}
 ],
 note:'الشريك لازم يتعالج في التريكوموناس والالتهاب البكتيري المهبلي. ممنوع في أول 3 شهور حمل وفي الرضاعة.',
 src:'SmPC — Secnilym 1 g tablets (secnidazole) — NAFDAC/FDA Ghana',url:'https://fdaghana.gov.gh/wp-content/uploads/2025/11/SECNILYM-1g-TABLETS-Secnidazole-SmPC.pdf'};
function dsSecnidazoleHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])secnidazole([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const C=window.DS_SECNIDAZOLE;
 const rows=C.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">الجرعة حسب الاستطباب</div>${rows}
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== dexlansoprazole كبسولات — جدول حسب الاستطباب (DailyMed/openFDA) =====
window.DS_DEXLANSO={warn:'الجرعة بتختلف حسب الاستطباب — راجع الصف الصح.',
 rows:[
  {k:'علاج التهاب المريء التآكلي (Healing of EE)',q:'Healing of EE: One 60 mg capsule once daily. Up to 8 weeks.'},
  {k:'الاستمرار بعد الشفاء وتسكين الحرقان',q:'Maintenance of Healed EE and Relief of Heartburn: One 30 mg capsule once daily.'},
  {k:'الارتجاع غير التآكلي (Symptomatic Non-Erosive GERD)',q:'Symptomatic Non-Erosive GERD: One 30 mg capsule once daily. 4 weeks.'},
  {k:'ضعف كبدي متوسط (Child-Pugh B)',q:'For patients with moderate hepatic impairment (Child-Pugh Class B), the recommended dosage is 30 mg DEXILANT once daily for up to eight weeks.'}
 ],
 note:'ممنوع في ضعف الكبد الشديد (Child-Pugh C). الكبسولة بتتبلع كاملة من غير مضغ، وبدون علاقة بالأكل.',
 src:'Prescribing Information — DEXILANT (dexlansoprazole) capsules، الجدول 1 (DailyMed/openFDA)',url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9819f033-3bbe-442e-8e92-45fec77b237d'};
function dsDexlansoHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])dexlansoprazole([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const C=window.DS_DEXLANSO;
 const rows=C.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">الجرعة حسب الاستطباب</div>${rows}
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== tobramycin نقط عين — SmPC TOBREX 0.3% (EFDA / Novartis) =====
window.DS_TOBRAMYCIN={warn:'الجرعة بتختلف حسب شدة العدوى — راجع الصف الصح.',
 rows:[
  {k:'عدوى خفيفة إلى متوسطة',q:'In mild to moderate disease, instil 1 or 2 drops into the affected eye(s) every 4 hours.'},
  {k:'عدوى شديدة',q:'In severe infections, instil 2 drops into the eye(s) hourly until improvement, following which treatment should be reduced prior to discontinuation.'}
 ],
 age:'الأطفال أقل من سنة: الأمان والفاعلية مش متأسسين',
 note:'مدة العلاج بتختلف حسب مصدر العدوى وممكن تكون من 5 لـ 12 يوم. لو بتستخدم أكتر من قطرة عين، سيب بينهم 5 دقايق على الأقل.',
 quote3:'The length of the treatment is dependent on the origin of the infection and may vary between 5 to 12 days.',
 src:'SmPC — TOBREX 0.3% sterile ophthalmic solution (tobramycin) — هيئة الدواء والغذاء الإثيوبية (EFDA)، مرجع دولي بالإنجليزي',url:'https://www.efda.gov.et/wp-content/uploads/2024/06/Tobramycin-3-mg_TOBREX%C2%AE-0.3-sterile-ophthalmic-solution_Novartis-Pharma-Schweiz-AG.pdf'};
function dsTobramycinHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])tobramycin([^a-z]|$)/.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
 if(/oint|مرهم/i.test(nm)) return '';
 const fam=dsItemFamily(row); if(fam!=='drops' && !/eye|ophthalm/i.test(nm)) return '';
 if(!/eye|ophthalm|عين/i.test(nm)) return '';
 const C=window.DS_TOBRAMYCIN;
 const rows=C.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">الجرعة حسب شدة العدوى</div>${rows}
  <div class="dg-kv" style="margin-top:8px;"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div>
  <div class="ds-quote" style="margin-top:6px;">${esc(C.quote3)}</div>
  <div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-src">الجرعات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== clindamycin كبسولات — SmPC Dalacin C (emc, UK) =====
window.DS_CLINDAMYCIN={warn:'الجرعة بتختلف حسب شدة العدوى — راجع الصف الصح.',
 rows:[
  {k:'عدوى متوسطة الشدة (الكبار)',q:'Moderately severe infection, 150 - 300 mg every six hours;'},
  {k:'عدوى شديدة (الكبار)',q:'severe infection, 300 - 450 mg every six hours.'},
  {k:'الأطفال (حسب الوزن)',q:'Doses of 12-25 mg/kg/day six hourly depending on the severity of the infection.'}
 ],
 note:'مفيش تعديل مطلوب في ضعف الكلى أو الكبد. الكبسولة بتتبلع كاملة بكوباية مية وقبل النوم بـ30 دقيقة على الأقل. في عدوى المكورات السبحية لازم العلاج يكمل 10 أيام على الأقل.',
 src:'SmPC — Dalacin C 150 mg capsules (clindamycin) (emc, UK)',url:'https://www.medicines.org.uk/emc/product/1210/smpc'};
function dsClindamycinHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])clindamycin([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const C=window.DS_CLINDAMYCIN;
 const rows=C.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">الجرعة حسب شدة العدوى</div>${rows}
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== fusidic acid كريم/مرهم للجلد — SmPC Fucidin 20 mg/g cream (emc, UK) =====
window.DS_FUSIDIC={rows:[
  {k:'جرح مكشوف (من غير تغطية)',q:'Uncovered lesions - apply gently three or four times daily.'},
  {k:'جرح مغطى',q:'Covered lesions - less frequent applications may be adequate.'}
 ],
 note:'للاستخدام على الجلد بس. الاستخدام الطويل أو المتكرر ممكن يزود مقاومة البكتيريا وحساسية الجلد. ممنوع قريب من العين.',
 src:'SmPC — Fucidin 20 mg/g Cream (fusidic acid) (emc, UK)',url:'https://www.medicines.org.uk/emc/product/5510/smpc'};
function dsFusidicHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])fusidic([^a-z]|$)/.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
 if(/eye|ophthalm|عين/i.test(nm)) return '';
 if(!/cream|ointment|كريم|مرهم|gel|جل/i.test(nm)) return '';
 const C=window.DS_FUSIDIC;
 const rows=C.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div class="ds-dose-big" style="font-size:17px;">طريقة الاستخدام</div>${rows}
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">طريقة الاستخدام منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== atomoxetine كبسولات — SmPC Atomoxetine 10 mg (emc, UK) =====
window.DS_ATOMOXETINE={warn:'الجرعة بتتحدد بالوزن وتتظبط تدريجيًا — مش رقم واحد.',
 rows:[
  {k:'البداية (أقل من 70 كجم)',q:'Atomoxetine should be initiated at a total daily dose of approximately 0.5 mg/kg.'},
  {k:'جرعة الاستمرار (أقل من 70 كجم)',q:'The recommended maintenance dose is approximately 1.2 mg/kg/day'},
  {k:'البداية (أكبر من 70 كجم والكبار)',q:'Atomoxetine should be initiated at a total daily dose of 40 mg.'},
  {k:'جرعة الاستمرار (أكبر من 70 كجم)',q:'The recommended maintenance dose is 80 mg. No additional benefit has been demonstrated for doses higher than 80 mg. The maximum recommended total daily dose is 100 mg.'}
 ],
 note:'الجرعة الأولية تفضل 7 أيام على الأقل قبل الزيادة. ممكن تتاخد مرة واحدة الصبح أو مقسومة مرتين.',
 src:'SmPC — Atomoxetine 10 mg hard capsules (emc, UK)',url:'https://www.medicines.org.uk/emc/product/100466/smpc'};
function dsAtomoxetineHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])atomoxetine([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const C=window.DS_ATOMOXETINE;
 const rows=C.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">الجرعة حسب الوزن والمرحلة</div>${rows}
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== cholecalciferol (vitamin D3) — SmPC Colecalciferol 800 IU capsules (emc, UK) =====
window.DS_VITD={warn:'الجرعة بتختلف حسب الحالة (وقاية / علاج نقص / هشاشة) — راجع الصف الصح.',
 rows:[
  {k:'علاج نقص فيتامين د (أقل من 25 نانومول/لتر)',q:'For vitamin D deficiency in adults and the elderly (serum levels <25 nmol/l (<10 ng/ml)), 1 - 4 capsules (800-3200 IU) daily for up to 12 weeks dependent upon the severity of the disease and the patient\u2019s response to treatment.'},
  {k:'نقص بسيط / وقاية / استمرار (25–50 نانومول/لتر)',q:'For vitamin D insufficiency in adults and the elderly (serum levels 25 \u2013 50 nmol/l (10-20 ng/mL)), long term maintenance therapy following treatment of deficiency in adults and the elderly and prevention of vitamin D deficiency, 1- 2 Capsules (800-1600 IU) daily.'},
  {k:'مع علاج هشاشة العظام',q:'As an adjunct to specific therapy for osteoporosis, 1 capsule daily.'},
  {k:'حمل ورضاعة — علاج نقص',q:'Treatment of vitamin D deficiency 1 \u2013 5 capsules (800 \u2013 4000 IU) daily.'}
 ],
 note:'أقصى جرعة يومية 4,000 وحدة. الجرعات العالية (زي 50,000 وحدة أسبوعيًا) بتتحدد بوصفة الطبيب ومش ضمن الجدول ده. الكبسولة بتتبلع كاملة مع الأكل.',
 src:'SmPC — Colecalciferol 800 IU Capsules, Soft (emc, UK)',url:'https://www.medicines.org.uk/emc/product/14391/smpc'};
function dsVitDHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(a.length>40) return '';
 if(!/(^|[^a-z])(cholecalciferol|colecalciferol|vitamin d3|vitamin d)([^a-z]|$)/.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 if(/inject|i\.m|i\.v|ampoul|vial|أمبول|حقن/i.test(nm)) return '';
 const fam=dsItemFamily(row); if(fam==='inj') return '';
 const hi=/(\d[\d,\.]{2,})\s*(i\.?u\b|iu\b|وحدة)/i.exec(nm);
 if(hi){ const n=parseInt(hi[1].replace(/[,\.]/g,''),10); if(n>=10000) return ''; }
 const C=window.DS_VITD;
 const rows=C.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">الجرعة حسب الحالة</div>${rows}
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== diclofenac أقراص — SmPC Almiral 50 mg (EFDA) =====
window.DS_DICLO_ORAL={warn:'الجرعة بتتحدد بالحالة — راجع الصف الصح.',
 rows:[
  {k:'البداية (الكبار)',q:'The usual stating dose is 75-150mg daily in two or three divided doses.'},
  {k:'أقصى جرعة يومية',q:'The recommended maximum daily dose of diclofenac is 150mg.'},
  {k:'الاستمرار المزمن',q:'Chronic maintenance administration is 50 to 100 mg daily in divided doses and its duration is determined by the treating physician depending on the patient\u2019s response.'}
 ],
 note:'أقل جرعة فعالة لأقصر مدة. يفضل أقل جرعة في كبار السن والنحاف ومتابعة نزيف المعدة.',
 src:'SmPC — Diclofenac sodium 50 mg gastro-resistant tablets (Almiral) — هيئة الدواء والغذاء الإثيوبية (EFDA)، مرجع دولي بالإنجليزي',url:'https://www.efda.gov.et/wp-content/uploads/2023/08/Diclofenac-sodium-50-mg-gastro-resistant-tablets_Almiral-50-mg-gastro-resistant-tablets_MEDOCHEMIE-LTD.pdf'};
function dsDicloOralHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])diclofenac([^a-z]|$)/.test(a)) return '';
 if(!/(^|[^a-z])diclofenac\s+(sodium|diethylamine)([^a-z]|$)/.test(a)) return '';
 if(/potassium|epolamine|pottasium/.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
 if(/eye|ophthalm|gel|جل|cream|كريم|suppos|لبوس|ampoul|inject|i\.m|i\.v/i.test(nm)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const C=window.DS_DICLO_ORAL;
 const rows=C.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">الجرعة حسب الحالة</div>${rows}
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== diclofenac جيل — SmPC Diclofenac 1% Gel (emc, UK) =====
window.DS_DICLO_GEL={q:'Apply thin layers of Diclofenac 1% Gel in the affected area, 3-4 times daily according to the need of the situation (about 2-4 g, quantity as big as a cherry or a walnut) and rub gently.',
 note:'للاستخدام على الجلد السليم بس. يفضل تقييم العلاج بعد 7 أيام. ممنوع في ضعف الكلى.',
 src:'SmPC — Diclofenac 1% Gel (emc, UK)',url:'https://www.medicines.org.uk/emc/product/10950/smpc'};
function dsDicloGelHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])diclofenac([^a-z]|$)/.test(a)) return '';
 if(!/(^|[^a-z])diclofenac\s+(sodium|diethylamine)([^a-z]|$)/.test(a)) return '';
 if(/potassium|epolamine|pottasium/.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
 if(/eye|ophthalm|عين/i.test(nm)) return '';
 if(!/gel|جل|cream|كريم|emulgel|لوشن|lotion/i.test(nm)) return '';
 const C=window.DS_DICLO_GEL;
 return `<div class="ds-dose-big" style="font-size:17px;">طريقة الاستخدام</div>
  <div class="ds-dose-big">3–4 مرات يوميًا (2–4 جم كل مرة)</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.note)}</div>
  <div class="ds-src">طريقة الاستخدام منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== diclofenac نقط عين — SmPC Voltarol Ophtha (emc, UK) =====
window.DS_DICLO_EYE={warn:'الجرعة بتختلف حسب الاستطباب — راجع الصف الصح.',
 rows:[
  {k:'التهاب بعد العملية',q:'Control of post-operative inflammation Apply 1 drop 4 times daily for up to 28 days.'},
  {k:'ألم القرنية بعد جرح سطحي',q:'Control of ocular pain associated with corneal epithelial defects after accidental non-penetrating trauma. Apply 1 drop 4 times daily for up to 2 days.'},
  {k:'حساسية العين الموسمية',q:'The relief of the ocular signs and symptoms of Seasonal Allergic Conjuctivitis. Apply one drop 4 times daily for as long as required.'},
  {k:'قبل العملية (منع ضيق الحدقة)',q:'Prophylaxis of preoperative miosis Apply 1 drop four times during the 2 hours before surgery.'}
 ],
 src:'SmPC — Voltarol Ophtha multidose 0.1% eye drops (diclofenac sodium) (emc, UK)',url:'https://www.medicines.org.uk/emc/product/4309/smpc'};
function dsDicloEyeHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])diclofenac([^a-z]|$)/.test(a)) return '';
 if(!/(^|[^a-z])diclofenac\s+(sodium|diethylamine)([^a-z]|$)/.test(a)) return '';
 if(/potassium|epolamine|pottasium/.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
 if(!/eye|ophthalm|عين/i.test(nm)) return '';
 const C=window.DS_DICLO_EYE;
 const rows=C.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">الجرعة حسب الاستطباب</div>${rows}
  <div class="ds-src">الجرعات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== vitamin C (ascorbic acid) — أقراص فقط، نشرة لكل قوة على حدة =====
window.DS_VITC_VAR={
 '100':{warn:'الجرعة دي لعلاج النقص — راجع الصف الصح.',
  rows:[
   {k:'علاج نقص فيتامين C / الإسقربوط (الكبار والأطفال فوق 4 سنين)',q:'Treatment: Not less than 250 mg daily in divided doses.'},
   {k:'أقصى جرعة يومية (الكبار وفوق 12 سنة)',q:'Maximum daily doses: Adults and children over 12 years, 1000 mg.'},
   {k:'أقصى جرعة يومية (أطفال 4–11 سنة)',q:'Children 4 \u2013 11 years, 500 mg.'}
  ],
  note:'المسنين زيهم زي الكبار — ونقص فيتامين C عندهم أكتر احتمالًا. ممنوع في فرط الأوكسالات في البول.',
  src:'SmPC — Ascorbic Acid 100 mg Tablets (emc, UK)',url:'https://www.medicines.org.uk/emc/product/102185/smpc'},
 '500':{warn:'الجرعة دي لعلاج النقص — راجع الصف الصح.',
  rows:[
   {k:'علاج نقص فيتامين C / الإسقربوط (الكبار والأطفال فوق 4 سنين)',q:'Treatment: Not less than 250 mg daily in divided doses.'},
   {k:'أقصى جرعة يومية (الكبار وفوق 12 سنة)',q:'Maximum daily doses: Adults and children over 12 years, 1000 mg.'},
   {k:'أقصى جرعة يومية (أطفال 4–11 سنة)',q:'Children 4 \u2013 11 years, 500 mg.'}
  ],
  note:'المسنين زيهم زي الكبار — ونقص فيتامين C عندهم أكتر احتمالًا. ممنوع في فرط الأوكسالات في البول.',
  src:'SmPC — Ascorbic Acid 500mg Tablets (emc, UK)',url:'https://www.medicines.org.uk/emc/product/101277/smpc'},
 '1000eff':{warn:'الجرعة دي لعلاج النقص — راجع الصف الصح.',
  rows:[
   {k:'الجرعة اليومية للكبار — قرص فوار واحد (1000 مجم)',q:'Adults are given one effervescent tablet (= 1000 mg of ascorbic acid) daily.'},
   {k:'أقصى جرعة علاجية يومية',q:'The maximum therapeutic dose of 1000 mg (1 tablet/day) should not be exceeded.'}
  ],
  note:'القرص فوار — يتذوب في ماء قبل الشرب. ممنوع في فرط الأوكسالات في البول. القصور الكلوي: استخدم مستحضر بجرعة أقل.',
  src:'SmPC — Dr. Scheffler Vitamin C 1000 mg effervescent tablets (HPRA, IE)',url:'https://assets.hpra.ie/products/Human/23782/LicenseSPC_PA0998-001-001_21102014165041.pdf'}
};
function dsVitCHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(a.length>40) return '';
 if(!/(^|[^a-z])(ascorbic acid|vitamin c)([^a-z]|$)/.test(a)) return '';
 if(/sodium|calcium|ascorbate|ester/i.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
 if(/inject|ampoul|vial|i\.m|i\.v|أمبول|حقن/i.test(nm)) return '';
 const fam=dsItemFamily(row); if(fam==='inj') return '';
 const form=String(row&&row.form||'');
 if(form && form!=='أقراص') return '';
 let st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
 if(!st){ const em=String(row&&row.en||'').toLowerCase().match(/(\d+(?:\.\d+)?)\s*(mg|gm|g|mcg)\b/); st=em?(em[1]+em[2]):''; }
 let key='';
 if(/^500mg/.test(st)) key='500';
 else if(/^(1000mg|1gm|1g)$/.test(st)) key=/eff|فوار/.test(String(row&&row.en||'').toLowerCase())?'1000eff':'';
 else if(/^100mg/.test(st)) key='100';
 const C=key?window.DS_VITC_VAR[key]:null;
 if(!C) return '';
 const rows=C.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">الجرعة حسب الحالة</div>${rows}
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== sodium chloride نقط أنف — SmPC ABNAL 0.9% nasal drops (EFDA) =====
window.DS_NACL_NASAL={big:'قطرة أو قطرتين في كل فتحة أنف حسب الحاجة',
 age:'الأطفال والكبار — نفس الطريقة',
 note:'بيحل ويطرّي المخاط السميك والقشري في الأنف. ممنوع الاستخدام الطويل المتكرر (بسبب البنزالكونيوم) — ممكن يعمل تورم في الغشاء المخاطي.',
 quote:'Apply one or two drops in each nostril as needed or directed by the physician.',
 quote2:'Saline solution is recommended for children and adults.',
 src:'SmPC — Sodium Chloride 0.9% w/v Nasal Drops (ABNAL) — هيئة الدواء والغذاء الإثيوبية (EFDA)، مرجع دولي بالإنجليزي',url:'https://www.efda.gov.et/wp-content/uploads/2023/07/SODIUM-CHLORIDE-0.9-wv-NASAL-DROPS-ABNAL_Abacus-Parenteral-Drugs-Limited.pdf'};
function dsNaClNasalHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])sodium chloride([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='nasaldrops') return '';
 const nm=String(row&&row.en||'');
 if(/spray|بخاخ/i.test(nm)) return '';
 const C=window.DS_NACL_NASAL;
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة نقط الأنف</div>
  <div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(noteTxt)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== povidone-iodine محلول للجلد — SmPC Betadine Antiseptic 10% (PPB Kenya) =====
window.DS_PVP_TOP={big:'استخدام مباشر (من غير تخفيف) حسب الحاجة',
 note:'للاستخدام على الجلد والأغشية المخاطية بس. سيبها تنشف قبل أي غطاء. ممنوع في فرط نشاط الغدة الدرقية أو قبل/بعد علاج اليود المشع.',
 quote:'Apply full strength as often as needed as a pain or wet soak.',
 quote2:'Prolonged exposure to the solution may cause irritation or rarely severe skin reaction.',
 src:'SmPC — Betadine Antiseptic Solution 10% (povidone-iodine) — مجلس الصيدلة والسموم الكيني (PPB)، مرجع دولي بالإنجليزي',url:'https://products.pharmacyboardkenya.org/uploads/BETADINE_ANTISEPTIC_10_SmPC.pdf'};
function dsPvpTopHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])povidone([^a-z]|$)/.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
 if(/gargle|mouth|غرغرة|vaginal|مهبل|douche|scrub|eye|ophthalm/i.test(nm)) return '';
 if(!/sol|solution|cream|ointment|gel|محلول|كريم|مرهم|جل|spray/i.test(nm)) return '';
 const pct=nm.match(/(\d+(?:\.\d+)?)\s*%/);
 if(pct && Math.abs(parseFloat(pct[1])-10)>0.01) return '';
 const C=window.DS_PVP_TOP;
 return `<div class="ds-dose-big" style="font-size:17px;">طريقة الاستخدام</div>
  <div class="ds-dose-big">${esc(C.big)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.note)}</div>
  <div class="ds-src">طريقة الاستخدام منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== povidone-iodine غرغرة — SmPC Betadine Germicide Gargle 2% (PPB Kenya) =====
window.DS_PVP_GARGLE={big:'تخفيف بمية بنفس الكمية — غرغرة 30 ثانية، وتتكرر كل 2–4 ساعات',
 note:'للغرغرة أو المضمضة وبس — بلع المحلول ممنوع. ممنوع في فرط نشاط الغدة الدرقية أو قبل/بعد علاج اليود المشع، وممنوع للأطفال أقل من سنتين.',
 quote:'Dilute Betadine Germicide Gargle 2% Mint with an equal volume of water and gargle or rinse for 30 seconds. Repeat every two to four hours for as long as required.',
 quote2:'As a routine mouthwash: Effective up to dilution of one part Betadine Germicide Gargle 2% Mint with two parts of water, rinse mouth thoroughly & spit out, or as directed by physician or dentist.',
 src:'SmPC — Betadine Germicide Gargle 2% Mint (povidone-iodine) — مجلس الصيدلة والسموم الكيني (PPB)، مرجع دولي بالإنجليزي',url:'https://products.pharmacyboardkenya.org/uploads/Betadine_Germicide_Gargle_2-Mint_.pdf'};
function dsPvpGargleHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])povidone([^a-z]|$)/.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
 if(!/gargle|mouth|غرغرة|مضمضة|mouthwash/i.test(nm)) return '';
 if(!/(?:^|[^0-9.,])2\s*%(?![0-9])/.test(nm)) return '';
 const C=window.DS_PVP_GARGLE;
 return `<div class="ds-dose-big" style="font-size:17px;">طريقة الاستخدام</div>
  <div class="ds-dose-big">${esc(C.big)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.note)}</div>
  <div class="ds-src">طريقة الاستخدام منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== sodium hyaluronate نقط عين — كارتين لكل تركيز، كل واحد بمصدره =====
window.DS_HA_MAP={
 '0.1':{q:'If not otherwise recommended, instill 1 or 2 drops of VISMED\u00ae LIGHT onto the eye as often as needed.',src:'SmPC — VISMED LIGHT 0.1% lubricant eye drops (sodium hyaluronate) — TRB Chemedica، مرجع دولي بالإنجليزي',url:'https://trbchemedica.co.uk/blogs/dry-eye-product-smpcs/vismed-light-smpc'},
 '0.15':{q:'Dose: 1 drop in each eye, as often as necessary during the day.',src:'نشرة استخدام HYABAK 0.15% قطرة عين (sodium hyaluronate) — Laboratoires Théa، مرجع دولي بالإنجليزي',url:'https://www.thea-pharmaceuticals.co.uk/assets/products/Hyabak-Leaflet-Sep-2024.pdf'},
 '0.18':{q:'If not otherwise recommended, instill 1 or 2 drops of VISMED\u00ae onto the eye as often as needed.',src:'SmPC — VISMED 0.18% lubricant eye drops (sodium hyaluronate) — TRB Chemedica، مرجع دولي بالإنجليزي',url:'https://trbchemedica.co.uk/blogs/dry-eye-product-smpcs/vismed-smpc'}
};
function dsHAEyeHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])sodium hyaluronate([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='drops') return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 if(!/eye|ophthalm|عين/i.test(nm)) return '';
 let key=null;
 const mp=nm.match(/(\d+(?:[.,]\d+)?)\s*%/);
 if(mp) key=String(parseFloat(mp[1].replace(',','.')));
 else {
  const mm=nm.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/?\s*ml/);
  if(mm) key=String(parseFloat((parseFloat(mm[1].replace(',','.'))/10).toFixed(2)));
 }
 if(!key) return '';
 const C=window.DS_HA_MAP[key];
 if(!C) return '';
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة نقط العين</div>
  <div class="ds-dose-big">قطرة في العين حسب الحاجة خلال اليوم</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
  <div class="ds-hint" style="margin-top:6px;">قطرة مرطبة لسطح العين الجاف أو المتعب. التركيز ${esc(key)}% هو اللي النشرة دي بتتكلم عنه.</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== alpha amylase أقراص 3000 U.CEIP — RCP MEGAMYLASE 3000 (frilab / ANSM) =====
window.DS_AMYLASE_TAB={big:'قرص واحد 3 مرات يوميًا مع الأكل',
 age:'للكبار — الأطفال ليهم شكل الشراب',
 note:'علاج مساعد لاحتقان الحلق والبلعوم. لو مفيش تحسن بعد 5 أيام لازم مراجعة طبيب، وممنوع الاستخدام أطول من 5 أيام من غير استشارة. القرص بيتاخد كامل من غير مضغ بكوباية مية.',
 quote:'Dosage 1 tablet 3 times daily with meals.',
 quote2:'En l\u2019absence d\u2019am\u00e9lioration au bout de 5 jours de traitement, il est n\u00e9cessaire de prendre un avis m\u00e9dical.',
 src:'RCP — MEGAMYLASE 3000 U.CEIP comprimé enrobé (alfa-amylase) — ANSM فرنسا، مرجع دولي بلغته الأصلية',url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0385259.htm'};
function dsAmylaseTabHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])alpha amylase([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 if(!/tab|tablet|قرص|أقراص/i.test(nm)) return '';
 const u=nm.match(/(\d[\d,\.]*)\s*(?:u\.?\s*ceip|ceip\s*unit|u\.ceip|ceip)/i);
 if(!u) return '';
 const n=parseInt(u[1].replace(/[,\\.]/g,''),10);
 if(n!==3000) return '';
 const C=window.DS_AMYLASE_TAB;
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div>
  <div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== iron فموي — WHO Guideline: Daily Iron Supplementation (prevention scheme) =====
window.DS_IRON={warn:'الجرعة دي للوقاية في مجموعة معينة — مش جرعة علاج الأنيميا.',
 big:'30–60 مجم حديد عنصري يوميًا',
 rows:[
  {k:'الفئة',q:'Menstruating adult women and adolescent girls (non-pregnant females in the reproductive age of group)'},
  {k:'المدة',q:'Three consecutive months in a year'},
  {k:'الشرط',q:'Where the prevalence of anaemia in menstruating adult women and adolescent girls is 40% or higher'}
 ],
 note:'30–60 مجم حديد عنصري = 150–300 مجم كبريتات حديدوز هيبتاهيدرات · أو 90–180 مجم فيومارات حديدوز · أو 250–500 مجم جلوكونات حديدوز. علاج الأنيميا بيحتاج جرعة أكبر بقرار الطبيب.',
 src:'WHO Guideline: Daily Iron Supplementation in Adult Women and Adolescent Girls — جدول النظام المقترح (NCBI Bookshelf)',url:'https://www.ncbi.nlm.nih.gov/books/NBK361884/'};
function dsIronHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(a.length>30) return '';
 if(!/(^|[^a-z])(iron|ferrous|ferric)([^a-z]|$)/.test(a)) return '';
 if(/sucrose|hydroxide|dextran|carboxymaltose|isomaltoside|gluconate complex/i.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'');
 if(/inject|ampoul|vial|i\.m|i\.v|infus|أمبول|حقن/i.test(nm)) return '';
 const fam=dsItemFamily(row); if(fam==='inj') return '';
 const C=window.DS_IRON;
 const rows=C.rows.map(r=>`<div class="ds-kv" style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">الوقاية من الأنيميا ونقص الحديد</div>
  <div class="ds-dose-big">${esc(C.big)}</div>${rows}
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== sun protection formula (واقي شمس) — FDA Drug Facts directions (DailyMed) =====
window.DS_SUN={big:'تُدهن بكمية وافرة قبل التعرض للشمس بـ15 دقيقة، وتتكرر كل ساعتين على الأقل',
 rows:[
  {k:'قبل الخروج',q:'Apply liberally 15 minutes before sun exposure'},
  {k:'التكرار',q:'Reapply at least every 2 hours'},
  {k:'السباحة أو العرق',q:'Use a water resistant sunscreen if swimming or sweating'},
  {k:'الأطفال أقل من 6 شهور',q:'Children under 6 months of age: Ask a doctor'}
 ],
 note:'دي تعليمات الاستخدام القياسية الإلزامية لواقيات الشمس اللي بتتصرف من غير روشتة (FDA Drug Facts)، مش جرعة دواء. للاستخدام الخارجي بس وعلى جلد سليم.',
 src:'Drug Facts — SUMMER FRIDAYS SHADEDROPS SPF 50 sunscreen (DailyMed/openFDA)',url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4d3e982f-3489-dce2-e063-6294a90a1b9d'};
function dsSunHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])sun protection([^a-z]|$)/.test(a)) return '';
 const nm=String(row&&row.en||'');
 if(/tanning|after ?sun|self ?tan|bronz/i.test(nm)) return '';
 if(!/spf|sun ?screen|sunblock|حماية/i.test(nm)) return '';
 const C=window.DS_SUN;
 const rows=C.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div class="ds-dose-big" style="font-size:17px;">طريقة الاستخدام</div>
  <div class="ds-dose-big" style="font-size:17px;">${esc(C.big)}</div>${rows}
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">التعليمات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== paracetamol فموي — SmPC Paracetamol 500 mg Tablets (emc, UK) =====
window.DS_PARA={big:'قرص كل 4–6 ساعات — العدد بيزيد مع السن (شوف الجدول تحت) · أقصى 4 جرعات و4000 مجم في 24 ساعة',
 bigLiquid:'500–1000 مجم كل 4–6 ساعات — بحد أقصى 4 جرعات و4000 مجم في 24 ساعة',
 unitLiquid:'عدد الأكياس حسب تركيز الكيس',
 unitSyrup:'الكمية بالمل حسب تركيز الشراب',
 unitDrops:'عدد النقط حسب تركيز المستحضر',
 warn:'التردد الحاكم: كل 4–6 ساعات وبحد أقصى 4 جرعات في 24 ساعة.',
 rows:[
  {k:'تعليمات الجرعة في النشرة',q:'Take every 4 to 6 hours, as required. Do not take more frequently than every 4 hours. Not more than 4 doses should be administered in any 24 hour period.'},
  {k:'أطفال 10–12 سنة',q:'10-12 years  One  Every 4-6 hours when necessary to a maximum of 4 doses in 24 hours'},
  {k:'أطفال 12–15 سنة',q:'12-15 years  One \u2013 One & half  Every 4-6 hours when necessary to a maximum of 4 doses in 24 hours'}
 ],
 alt:'النشرة الأصلية فيها صياغة تانية للتردد (كل 3 ساعات، 8 جرعات) — سقف 4000 مجم في 24 ساعة هو الحاكم.',
 note:'ممنوع تاخد أكتر من الجرعة المحددة، وممنوع منتج تاني فيه باراسيتامول معاه. راجع طبيب لو الأعراض كملت أكتر من 3 أيام. ممتد المفعول (665 مجم) ليه جرعة تانية مش الكارت ده.',
 src:'SmPC — Paracetamol 500 mg Tablets (emc, UK)',url:'https://www.medicines.org.uk/emc/product/101491/smpc'};
function dsParaHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])(paracetamol|acetaminophen)([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 if(/suppos|لبوس|inject|ampoul|vial|i\.v|i\.m|أمبول|حقن/i.test(nm)) return '';
 if(/665|extended|prolong|retard|modified|x\.?r\.?\b|s\.?r\.?\b|\ber\b|\bmr\b|slow|joint/i.test(nm)) return '';
 const fam=dsItemFamily(row); if(fam==='inj'||fam==='supp') return '';
 const C=window.DS_PARA;
 const solid=/tab|tabl|cap|قرص|كبسول|اقراض|أقراص/i.test(nm);
 const useRows=solid?C.rows:C.rows.slice(0,1);
 const rows=useRows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
   <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
   <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">جرعة الباراسيتامول الفموي</div>
  <div class="ds-dose-big" style="font-size:17px;">${esc(solid?C.big:(C.bigLiquid+' ('+(/sachet|أكياس|اكياس|كيس|gran/i.test(nm)?C.unitLiquid:(/drop|نقط|قطرة/i.test(nm)?C.unitDrops:C.unitSyrup))+')'))}</div>${rows}
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعات منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== paracetamol ممتد المفعول (665/650/ER/MR) — SmPC Alvedon 665 mg MR (MPA السويد) =====
window.DS_PARA_ER={big:'قرصين 3 مرات يوميًا، بفاصل 6 ساعات على الأقل — أقصى 6 أقراص (4000 مجم) في 24 ساعة',
 note:'الأقراص بتتبلع كاملة من غير مضغ أو تكسير. مش مخصص لأقل من 40 كجم (أقل من 12 سنة). في ضعف الكلى الجرعة بتتقلل.',
 quote:'Vuxna och ungdomar över 40 kg (över 12 år): 2 tabletter 3 gånger per dygn med minst 6 timmars mellanrum. Högst 6 tabletter per dygn. Maximal dos: 4000 mg/dygn.',
 src:'SmPC — Alvedon 665 mg tablett med modifierad frisättning (paracetamol) — Läkemedelsverket/MPA السويد، مرجع دولي بلغته الأصلية',url:'https://docetp.mpa.se/LMF/Alvedon%20665%20mg%20modified-release%20tablet%20SmPC_09001bee83d4b21d.pdf'};
function dsParaErHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])(paracetamol|acetaminophen)([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 if(!/665|650|joint|ext|prolong|retard|modified|\bmr\b|\ber\b|\bsr\b|s\.r|x\.r/i.test(nm)) return '';
 const C=window.DS_PARA_ER;
 const sm=nm.match(/\b(500|650|665|1000)\s*(?:mg|مجم)/i)||String(row&&row.strength||'').match(/(\d{3,4})/);
 const st=sm?parseInt(sm[1],10):665;
 const tot=6*st;
 const bigTxt='قرصين 3 مرات يوميًا، بفاصل 6 ساعات على الأقل — أقصى 6 أقراص ('+tot+' مجم) في 24 ساعة';
 if(st===665){
  return `<div class="ds-dose-big" style="font-size:17px;">باراسيتامول أقراص ممتدة المفعول</div>
  <div class="ds-dose-big" style="font-size:17px;">${esc(bigTxt)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.note)}</div>
  <div class="ds-hint" style="margin-top:4px;">إجمالي المجم محسوب من تركيز الصنف ده (${esc(String(st))} مجم × 6 أقراص).</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 const shortQuote='Vuxna och ungdomar över 40 kg (över 12 år): 2 tabletter 3 gånger per dygn med minst 6 timmars mellanrum. Högst 6 tabletter per dygn.';
 return `<div class="ds-dose-big" style="font-size:17px;">باراسيتامول أقراص ممتدة المفعول</div>
  <div class="ds-dose-big" style="font-size:17px;">${esc(bigTxt)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(shortQuote)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.note)}</div>
  <div class="ds-hint" style="margin-top:4px;">النشرة المتاحة لمنتج 665 مجم — سيبت منها الجزء اللي بيخص عدد الأقراص والفاصل، وشلت جملة «Maximal dos: 4000 mg/dygn» لأنها لتركيز تاني. إجمالي المجم هنا محسوب من تركيز الصنف ده (${esc(String(st))} مجم × 6 أقراص = ${esc(String(tot))} مجم).</div>
  <div class="ds-src">الاقتباس من ${esc(C.src)} (منتج 665 مجم) · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== ibuprofen ريتارد 800 — SmPC Brufen Retard (emc, UK) =====

window.DS_IBU_PR={quote:'Adults: One or two capsules taken twice daily. … The capsules should be taken together with water and swallowed whole. Do not chew or suck the capsules. Do not take more than 4 capsules in 24 hours. There should be at least 8 hours between doses.',
 hint:'أقل جرعة تكفي لأقصر مدة. في الكبار لو الأعراض استمرت أكتر من 10 أيام (وفي الأطفال 3 أيام) راجع الطبيب. الكبسولة بتتبلع كاملة من غير مضغ.',
 src:'SmPC — Nurofen Long Lasting Pain Relief 300 mg Prolonged Release Capsules (ibuprofen) — emc, UK',url:'https://www.medicines.org.uk/emc/product/5629/smpc'};
window.DS_IBU_RET={big:'قرصين مرة واحدة يوميًا (مساءً) — وفي الحالات الشديدة 3 أقراص على جرعتين، أقصى 2400 مجم في 24 ساعة',
 note:'الأقراص بتتبلع كاملة مع مية كتير، ممنوع مضغها أو تكسيرها. مش موصى بها لأقل من 12 سنة. أقل جرعة فعالة لأقصر مدة.',
 quote:'Adults and children over 12 years of age: Two tablets taken as a single daily dose, preferably in the early evening well before retiring to bed.',
 quote2:'In severe or acute conditions, total daily dosage may be increased to three tablets in two divided doses.',
 src:'SmPC — Brufen Retard 800 mg prolonged-release tablets (ibuprofen) (emc, UK)',url:'https://www.medicines.org.uk/emc/product/1730/smpc'};
function dsIbuRetardHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])ibuprofen([^a-z]|$)/.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 if(!/retard|prolong|modified|sustained|\bsr\b|\ber\b|s\.r|x\.r|ext/i.test(nm)) return '';
 const stm=nm.match(/(\d{3,4})\s*(?:mg|مجم)/i); const stv=stm?parseInt(stm[1],10):0;
 if(stv && stv<=400){
   const C2=window.DS_IBU_PR; const tot=4*stv;
   const big2='كبسولة أو كبسولتين مرتين يوميًا، بفاصل 8 ساعات على الأقل بين الجرعتين — وأقصى 4 كبسولات ('+tot+' مجم) في 24 ساعة';
   return `<div class="ds-dose-big" style="font-size:17px;">إيبوبروفين كبسولات ممتدة المفعول ${stv} مجم</div>
  <div class="ds-dose-big" style="font-size:17px;">${esc(big2)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C2.quote)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C2.hint)}</div>
  <div class="ds-hint" style="margin-top:4px;">الاقتباس من نشرة كبسولات 300 مجم ممتدة المفعول — عدد الكبسولات نفسه في كل التركيزات، وإجمالي المجم هنا محسوب من تركيز الصنف ده (${esc(String(stv))} مجم × 4 كبسولات).</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C2.src)} · <a href="${esc(C2.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 if(!/800/.test(nm)) return '';
 const C=window.DS_IBU_RET;
 return `<div class="ds-dose-big" style="font-size:17px;">إيبوبروفين أقراص ممتدة المفعول 800 مجم</div>
  <div class="ds-dose-big" style="font-size:17px;">${esc(C.big)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

const DS_TOP_SINGLE={
 'calcipotriol':{st:/(?:^|[^0-9.])0\.005(?![0-9])/, form:/كريم/i, forms:[{form:/مرهم/i, big:'دهان على المنطقة المصابة — مرة أو مرتين يوميًا (أقصى 100 جم في الأسبوع)', quote:'Adults: The ointment should be applied to the affected area once to twice daily. Twice daily application of the ointment is often preferred initially. Application of the ointment can be reduced to once daily when appropriate. Maximum weekly dose should not exceed 100g.', note:'نفس الجرعة للكريم والمرهم — وفوق 12 سنة أقصى 75 جم/أسبوع و6–12 سنة أقصى 50 جم/أسبوع.', age:'كبار وأطفال من 6 سنين', src:'SmPC — Dovonex 50 microgram/g Ointment (calcipotriol) (HPRA, IE)', url:'https://assets.hpra.ie/products/Human/13986/Licence_PA0046-061-001_25052020131723.pdf'}], big:'دهان على المنطقة المصابة — مرة أو مرتين يوميًا (أقصى 100 جم في الأسبوع)',
   quote:'Adults: The cream should be applied to the affected area once to twice daily. Twice daily application of the cream is often preferred initially. Application of the cream can be reduced to once daily when appropriate. Maximum weekly dose shouldnot exceed 100g.',
   note:'فوق 12 سنة: مرتين يوميًا وأقصى 75 جم/أسبوع · 6–12 سنة: أقصى 50 جم/أسبوع. متستخدمهوش على الوش.',
   age:'كبار وأطفال من 6 سنين',
   src:'SmPC — Dovonex Cream (calcipotriol 50 micrograms/g) (HPRA, IE)', url:'https://assets.hpra.ie/products/Human/13987/Licence_PA0046-061-002_15112019110825.pdf'},
 'tretinoin':{st:/(?:^|[^0-9.])0\.025(?![0-9])/, form:/كريم/i, forms:[{form:/جل/i, st:/(?:^|[^0-9.])0\.025(?![0-9])/, big:'طبقة خفيفة على مناطق حب الشباب — مرة واحدة يوميًا بالليل', quote:'AVITA Gel should be applied once a day, in the evening, to the skin where acne lesions appear, using enough to cover the entire affected area lightly. Application may cause a transient feeling of warmth or slight stinging. Efficacy has not been established for less than once-daily dosing frequencies. Therapeutic results should be noticed after two to three weeks, but more than six weeks of therapy may be required before definite beneficial effects are seen. Patients treated with AVITA Gel may use cosmetics, but the areas to be treated should be cleansed thoroughly before the medication is applied.', note:'النتايج بتبان بعد 2–3 أسابيع وممكن تحتاج أكتر من 6 أسابيع. اغسل الوش قبل الدهان.', age:'كبار', src:'Prescribing information — AVITA (tretinoin) Gel 0.025% (FDA, US)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2011/020400s005lbl.pdf'}, {form:/كريم/i, st:/(?:^|[^0-9.])0\.05(?![0-9])/, big:'طبقة خفيفة على مناطق حب الشباب — مرة أو مرتين يوميًا', quote:'Adults Acretin 0.05% w/w Cream should be applied once or twice daily to the area of skin where acne lesions occur. Only apply sufficient to cover the affected areas lightly, using a gauze swab, cotton wool or the tips of clean fingers. Avoid over-saturation to the extent that excess medication could run into the eyes, angles of the nose or other areas where treatment is not intended. Patience is needed in this treatment, since the therapeutic effects will not usually be observed until after 6-8 weeks of treatment. The skin should be thoroughly washed before application of Acretin.', note:'اغسل الوش كويس قبل الدهان. التأثير بيبان بعد 6–8 أسابيع. لو حصل احمرار شديد أو تقشير وقّف كام يوم.', age:'كبار', src:'SmPC — Acretin 0.05% w/w Cream (tretinoin) (NAFDAC, NG)', url:'https://admin.greenbook.nafdac.gov.ng/uploadImage/smpc_files/2023/08/22/20230822df544322-8e7f-539f-b1f2-81cb2d740db0.pdf'}], big:'طبقة خفيفة على مناطق حب الشباب — مرة أو مرتين يوميًا',
   quote:'Tretinoin 0.025%should be applied once or twice daily to the area of the skin where acne lesions occur. Before application of Tretinoin 0.025%, areas to be treated should be cleansed thoroughly with water and a mild, non-medicated soap. The treated area should be washed no more than twice a day. After washing, the skin should be dried gently and completely without rubbing it. Areas of the skin being treated should be allowed to dry for at least 20 to 30 minutes before application of Tretinoin 0.025%. Only apply sufficient to cover the affected areas lightly, using a gauze swab, cotton wool or the tips of clean fingers.',
   note:'اغسل المنطقة بصابون لطيف وجففها بلطف وسيبها تجف 20–30 دقيقة قبل الدهان. الوش بيتغسل مرتين في اليوم كحد أقصى.',
   age:'كبار',
   src:'SmPC — Tretinoin 0.025% w/w cream (NAFDAC, NG)', url:'https://admin.greenbook.nafdac.gov.ng/uploadImage/smpc_files/2026/07/31/202607318226915a-da9c-5448-b140-4614106bd3b3.pdf'},
 'betamethasone':{st:/(?:^|[^0-9.])0\.05(?![0-9])/, form:/كريم/i, notName:/valerate/i, big:'طبقة رقيقة على المنطقة المصابة — مرة أو مرتين يوميًا',
   quote:'Adults and Children: Apply to the affected area once to twice daily. This product should be applied sparingly over a small area once or twice a day for a maximum of one week.',
   note:'يُستعمل بكمية قليلة على مساحة صغيرة وبحد أقصى أسبوع. ممنوع على حب الشباب الوردي والتهاب الجلد حول الفم. تحت 12 سنة بإشراف طبي.',
   age:'كبار وأطفال',
   src:'SmPC — Diprosone Cream 0.05% w/w (betamethasone dipropionate) (HPRA, IE)', url:'https://assets.hpra.ie/products/Human/25962/LicenseSPC_PA1286-027-001_06102014130129.pdf'},
 'betamethasone dipropionate':{st:/(?:^|[^0-9.])0\.05(?![0-9])/, form:/كريم/i, big:'طبقة رقيقة على المنطقة المصابة — مرة أو مرتين يوميًا',
   quote:'Adults and Children: Apply to the affected area once to twice daily. This product should be applied sparingly over a small area once or twice a day for a maximum of one week.',
   note:'يُستعمل بكمية قليلة على مساحة صغيرة وبحد أقصى أسبوع. ممنوع على حب الشباب الوردي والتهاب الجلد حول الفم. تحت 12 سنة بإشراف طبي.',
   age:'كبار وأطفال',
   src:'SmPC — Diprosone Cream 0.05% w/w (HPRA, IE)', url:'https://assets.hpra.ie/products/Human/25962/LicenseSPC_PA1286-027-001_06102014130129.pdf'},
 'pimecrolimus':{st:/(?:^|[^0-9.])1(?![0-9])/, form:/كريم/i, big:'طبقة رقيقة على مناطق الأكزيما — مرتين يوميًا مع فرك لطيف',
   quote:'Adults Apply a thin layer of Elidel to the affected skin twice daily and rub in gently and completely. Each affected region of the skin should be treated with pimecrolimus until clearance occurs and then treatment should be discontinued. Elidel may be used on all skin areas, including the head and face, neck and intertriginous areas, except on mucous membranes. Elidel should not be applied under occlusion.',
   note:'لحد ما الأعراض تختفي وبعدها يتوقف — الاستخدام متقطع مش مستمر. ممنوع على الأغشية المخاطية وتحت تغطية محكمة.',
   age:'كبار وأطفال من 3 شهور',
   src:'SmPC — Elidel 10 mg/g Cream (emc, UK)', url:'https://www.medicines.org.uk/emc/product/4966/smpc'},
 'mometasone furoate':{st:/(?:^|[^0-9.])0\.1(?![0-9])/, form:/كريم|مرهم/i, forms:[{form:/لوشن/i, big:'نقط قليلة على المناطق المصابة — مرة واحدة يوميًا', quote:'Apply a few drops of mometasone furoate lotion to the affected skin areas once daily.', note:'مش منصوح بيه تحت سنتين من العمر.', age:'كبار وأطفال فوق سنتين', src:'SmPC — Elocom Lotion 0.1% w/w (Israel MOH)', url:'https://mohpublic.z6.web.core.windows.net/IsraelDrugs/Rishum02_2_259340726.pdf'}], big:'طبقة رقيقة مرة واحدة يوميًا على المنطقة المصابة',
   quote:'A thin film of Elocon Cream should be applied to the affected areas of skin once daily.',
   note:'الوجه والأطفال: أقل كمية متوافقة مع الفعالية ومدة لا تزيد عن 5 أيام. مش موصى بيه تحت سنتين (الفعالية والأمان ماتثبتوش).', age:'كبار وأطفال فوق سنتين',
   src:'SmPC — Elocon 0.1% w/w Cream (emc, UK)', url:'https://www.medicines.org.uk/emc/product/78/smpc'},
 'clobetasol propionate':{st:/(?:^|[^0-9.])0\.05(?![0-9])/, form:/كريم|مرهم/i, forms:[{form:/لوشن|شامبو|scalp/i, big:'دهان خفيف على فروة الرأس — صباحًا ومساءً لحد ما يتحسن', quote:'Apply sparingly to the scalp night and morning until improvement occurs. As with other highly-active topical steroid preparations, therapy should be discontinued when control is achieved. Repeated short courses of DERMOVATE Scalp Application may be used to control exacerbations. If continuous steroid treatment is necessary, a less potent preparation should be used. Avoid contact with the eyes. Hands should be washed after application.', note:'وقّف العلاج لما الحالة تتحسن، ولو محتاج علاج مستمر استخدم نوع أضعف. ابعد عن العين واغسل إيديك بعد الدهان. سائل قابل للاشتعال — ابعد عن النار. ممنوع تحت سنة.', age:'كبار وأطفال فوق سنة', src:'Dermovate Scalp Application (clobetasol propionate 0.05% w/w) — product information, dosing (HSA/NDF, Singapore)', url:'https://www.ndf.gov.sg/about-drugs/product-information/sin04499p/'}], big:'طبقة رقيقة مع فرك لطيف — مرة أو مرتين يوميًا حتى التحسن',
   quote:'Apply thinly and gently rub in using only enough to cover the entire affected area once or twice a day until improvement occurs (in the more responsive conditions this may be within a few days), then reduce the frequency of application or change the treatment to a less potent preparation.',
   note:'أقوى مجموعة كورتيزون موضعي — الاستخدام المطوّل خطر؛ بعد التحسن بدّل لنوع أضعف.', age:'كبار وأطفال فوق سنة',
   src:'SmPC — Clobetasol Propionate 0.05% w/w Cream (emc, UK)', url:'https://www.medicines.org.uk/emc/product/939/smpc'},
 'ketoprofen':{st:/(?:^|[^0-9.])2\.5(?![0-9])/, form:/جل|كريم/i, big:'دهان موضعي مع مساج لطيف — مرتين لثلاث مرات يوميًا',
   quote:'Powergel should be applied topically to the affected area two or three times daily. Maximum duration of use should not exceed 10 days.',
   note:'ممنوع تحت 12 سنة. أقصى مدة 10 أيام.', age:'كبار وأطفال 12 سنة وفوق',
   src:'SmPC — Powergel 2.5% w/w Gel (emc, UK)', url:'https://www.medicines.org.uk/emc/product/1614/smpc'},
 'ketoconazole':{st:/(?:^|[^0-9.,])2\s*%(?![0-9])/, form:/كريم|مرهم/i, big:'دهان على المنطقة المصابة واللي حواليها — مرة أو مرتين يوميًا',
   quote:'It is recommended that Nizoral 2% cream be applied once or twice daily to cover the affected and immediate surrounding area.',
   note:'مدة العلاج: التينيا الملوّنة 2–3 أسابيع · التهابات الخمائر 2–3 أسابيع. راجع النشرة للمدة حسب الحالة. الأطفال (17 سنة وأقل): الأمان والفعالية ماتثبتوش في النشرة.', age:'كبار — الأطفال مش مثبت في النشرة',
   src:'SmPC — Nizoral 2% Cream (emc, UK)', url:'https://www.medicines.org.uk/emc/product/15620/smpc'},
 'adapalene':{st:/(?:^|[^0-9.])0\.1(?![0-9])/, form:/جل|كريم/i, big:'طبقة رقيقة على مناطق حب الشباب — مرة واحدة يوميًا قبل النوم',
   quote:'Differin Gel should be applied to the acne affected areas once a day before retiring and after washing. A thin film of gel should be applied, with the fingertips, avoiding the eyes and lips.',
   note:'اغسل الوجه قبل الدهان وجففه. تجنّب العين والشفايف. ماتدرسش تحت 12 سنة.', age:'12 سنة وفوق',
   src:'SmPC — Differin 0.1% w/w Gel (emc, UK)', url:'https://www.medicines.org.uk/emc/product/921/smpc'},
 'fusidic acid':{st:/(?:^|[^0-9.,])2\s*%(?![0-9])/, form:/كريم|مرهم/i, forms:[{form:/نقط|قطرة|eye/i, st:/(?:^|[^0-9.])1(?![0-9])/, big:'قطرة واحدة في العين — مرتين يوميًا', quote:'For all ages: One Fusidic acid eye drop to be instilled into the eye twice daily. Treatment should be continued for at least 48 hours after the eye returns to normal.', note:'كمّل العلاج 48 ساعة على الأقل بعد ما العين ترجع طبيعية. للعين بس.', age:'كل الأعمار', src:'SmPC — Fucithalmic 1% w/w Viscous Eye Drops (emc, UK)', url:'https://www.medicines.org.uk/emc/product/15370/smpc'}], big:'دهان لطيف — 3 أو 4 مرات يوميًا',
   quote:'Uncovered lesions - apply gently three or four times daily. Covered lesions - less frequent applications may be adequate.',
   note:'الجروح المغطاة: تكرار أقل قد يكون كافيًا.', age:'كبار وأطفال',
   src:'SmPC — Fucidin 20 mg/g Cream (emc, UK)', url:'https://www.medicines.org.uk/emc/product/5510/smpc'},
 'tioconazole':{st:/(?:^|[^0-9])28(?![0-9])/, form:/محلول|نقط/i, big:'دهان على الأظافر المتأثرة والجلد اللي حواليها — كل 12 ساعة',
   quote:'The solution should be applied to the affected nails and immediately surrounding skin every twelve hours using the applicator brush supplied.',
   note:'مدة العلاج تصل لستة أشهر وقابلة للتمديد لسنة. الأطفال: النشرة بتقول مفيش احتياطات خاصة — نفس جرعة الكبار.', age:'كبار وأطفال (نفس جرعة الكبار)',
   src:'SmPC — Tioconazole 28% w/w Nail Solution (emc, UK)', url:'https://www.medicines.org.uk/emc/product/1071/smpc'},
 'permethrin':{st:/(?:^|[^0-9.])5(?![0-9])/, form:/كريم/i, big:'دهان على الجسم كله (ماعدا الوش والرأس للكبار) — ويتغسل بعد 8–12 ساعة',
   quote:'Adults and adolescents over 12 years of age: Apply up to 30 g of cream (corresponding to one tube of 30 g). The application should be repeated 7 – 14 days after the first treatment. … Children aged from 6 - 12 years: Apply up to 15 g of cream (corresponding to ½ tube of 30 g). The application should be repeated 7 – 14 days after the first treatment. … Children aged from 2 months - 5 years: Up to 7.5 g of cream (corresponding to ¼ tube of 30 g). The application should be repeated 7 – 14 days after the first treatment. … The whole body should be washed thoroughly 8 – 12 hours after treatment.',
   note:'الكبار وأكبر من 12 سنة: حتى 30 جم · 6–12 سنة: حتى 15 جم · من شهرين لـ5 سنين: حتى 7.5 جم — والإعادة بعد 7–14 يوم. ممنوع تحت شهرين. الحكة بتاعة الجرب ممكن تفضل أسبوعين بعد العلاج.', age:'من شهرين وفوق',
   src:'SmPC — Permethrin 5% w/w Cream (emc, UK)', url:'https://www.medicines.org.uk/emc/product/15508/smpc'},
 'silver sulfadiazine':{st:/(?:^|[^0-9.,])1\s*%(?![0-9])|^$/, form:/كريم/i, big:'طبقة 3–5 مم على مكان الحرق — وتتغير كل 24 ساعة على الأقل',
   quote:'The burn wound should be cleaned and FLAMAZINE Cream applied over all the affected areas to a depth of 3-5mm. … In burns, FLAMAZINE Cream should be re-applied at least every 24 hours, or more frequently if the volume of exudate is large.',
   note:'ممنوع تحت 3 شهور. للحرق والقروح وجروح الجلد — راجع النشرة للمدة وطريقة التغطية.', age:'كبار وأطفال فوق 3 شهور',
   src:'SmPC — Flamazine Cream 1.0% w/w (MHRA, UK)', url:'https://mhraproducts4853.blob.core.windows.net/docs/e152ce787d0abae7f2401c511d5fbb4ad8edc9e3'},
 'econazole':{st:/(^|[^0-9.])1\s*%/, form:/كريم/i, notName:/vag|vaginal|مهبل/i, big:'دهان على المنطقة المصابة وفرك لطيف بالصابع — مرتين يوميًا',
   quote:'Apply twice daily to the affected part and rub into the skin gently with the finger. … The usual treatment duration is 2 to 4 weeks. … If no improvement in symptoms are experienced after 4 weeks, the treatment should be reassessed.',
   note:'المدة المعتادة 2–4 أسابيع · لو مفيش تحسن بعد 4 أسابيع راجع الطبيب. المرجع المتاح بيخص الكريم الجلدي، مش كريم المهبل.', age:'مش محددة في النشرة',
   src:'SmPC — Pevaryl 1% Topical Cream (emc, UK)', url:'https://www.medicines.org.uk/emc/product/1526'},
 'urea':{st:/(^|[^0-9.])10\s*%/, form:/كريم/i, big:'دهان بخفة على الجلد — مرتين يوميًا بعد غسل المنطقة وتجفيفها',
   quote:'Urea 10% w/w Cream is applied topically. Wash affected areas well, rinse off all traces of soap, dry, and apply sparingly twice daily. Occlusive dressings may be used but are usually unnecessary because of the self-occlusive nature of the cream.',
   note:'لجفاف الجلد المزمن والتقرّن. ممنوع على الجلد المبلول أو المجروح. تركيز 20% له استخدام تاني — مش الكارت ده.', age:'مش محددة في النشرة',
   src:'SmPC — Urea 10% w/w Cream (HPRA, Ireland)', url:'https://assets.hpra.ie/products/Human/30893/Final_PA2325-008-001_25022019164430.pdf'},
 'butenafine':{st:/(?:^|[^0-9.,])1\s*%(?![0-9])/, form:/كريم/i, big:'دهان طبقة رقيقة على المنطقة المصابة — مرة يوميًا · أسبوعين في التينيا الملوّنة أو الجسم أو الأربية',
   quote:'Patients with tinea (pityriasis) versicolor should apply Mentax once daily for two weeks. In the treatment of interdigital tinea pedis, Mentax should be applied twice daily for 7 days OR once daily for 4 weeks. Patients with tinea corporis or tinea cruris should apply Mentax once daily for two weeks.',
   note:'قدم الرياضي: مرتين يوميًا 7 أيام أو مرة يوميًا 4 أسابيع — والنشرة نفسها بتقول إن نظام الـ7 أيام أقل فاعلية من الـ4 أسابيع. كمّل المدة كاملة حتى لو التحسن بدأ. للجلد بس — بعيد عن العين والأنف والفم.',
   age:'كل الأعمار', src:'FDA label — Mentax (butenafine HCl) Cream 1%, Dosage and Administration (NDA 020524)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2001/20524s5lbl.pdf'},
 'tazarotene':{st:/(?:^|[^0-9.])0\.1\s*%(?![0-9])/, form:/كريم/i, forms:[{form:/جل/i, st:/(?:^|[^0-9.])0\.1\s*%(?![0-9])/, big:'دهان طبقة رقيقة على المنطقة المصابة مرة واحدة يوميًا في المساء', quote:'Apply a thin layer of TAZORAC Gel only to the affected area once daily in the evening.', note:'الجل للجلد بس — مش للعين ولا للفم ولا للمهبل. ممنوع في الحمل. واقي شمس وهدوم واقية إجباري. أمان الاستخدام على أكتر من 20% من مساحة الجسم مش متأسس.', age:'مش محددة في النشرة', src:'FDA label — TAZORAC (tazarotene) Gel 0.1%, Dosage and Administration 2 (NDA 020600)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2018/020600s010lbl.pdf'}], big:'دهان طبقة رقيقة (2 مجم/سم²) مرة واحدة يوميًا في المساء على أماكن الحبوب',
   quote:'Cleanse the face gently. After the skin is dry, apply a thin layer (2 mg/cm2) of TAZORAC Cream 0.1% once per day, in the evening, to the skin areas where acne lesions appear. Use enough to cover the entire affected area.',
   note:'ممنوع في الحمل — الريتينويد بيضر الجنين. واقي شمس وهدوم واقية إجباري أثناء الاستخدام. الجلد السليم بيتأثر أكتر — ابعد عن المناطق غير المصابة. لو بتحط مرطبات، قبل الكريم بساعة على الأقل.',
   age:'مش محددة في النشرة', src:'FDA label — TAZORAC (tazarotene) Cream 0.1%, Dosage and Administration 2.3 (NDA 021184)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2017/021184s009lbl.pdf'},
 'azelaic acid':{st:/(?:^|[^0-9.])20\s*%(?![0-9])/, form:/كريم/i, big:'دهان طبقة رقيقة وتدليك لطيف على المناطق المصابة — مرتين يوميًا (صباح ومساء)',
   quote:'After the skin is thoroughly washed and patted dry, a thin film of AZELEX cream should be gently but thoroughly massaged into the affected areas twice daily, in the morning and evening. The hands should be washed following application.',
   note:'اغسل الوش بلطف وجففه قبل الدهان، واغسل إيديك بعد الدهان. التحسن في معظم حالات الحبوب الملتهبة بيبان خلال 4 أسابيع. أقل من 12 سنة: السلامة والفاعلية مش متأسستين.',
   age:'12 سنة وأكثر', src:'FDA label — AZELEX (azelaic acid) Cream 20%, Dosage and Administration (NDA 020428)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/020428Orig1s027lbl.pdf'},
 'acyclovir':{st:/(?:^|[^0-9.])5\s*%(?![0-9])/, form:/كريم/i, big:'دهان على الحبوب أو المنطقة اللي بتحسّ بيها — 5 مرات يوميًا كل 4 ساعات تقريبًا (من غير جرعة الليل)',
   quote:'Adults and Children: Zovirax Cream should be applied five times daily at approximately four hourly intervals, omitting the night time application.',
   note:'ابدأ بدري أول ما تحس بالوخز. كمّل 4 أيام على الأقل في هربس الشفايف و5 أيام في الهربس التناسلي، وممكن تكمّل 5 أيام كمان لو مفيش التئام. للجلد بس — مش للعين ولا للأغشية المخاطية.',
   age:'كل الأعمار', src:'SmPC 4.2 — Zovirax Cream 5% w/w (emc, UK)', url:'https://www.medicines.org.uk/emc/product/5468/smpc'},
 'prednisolone':{st:/(?:^|[^0-9.])1\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i,
   big:'قطرة إلى قطرتين في العين المصابة من مرتين لأربع مرات يوميًا',
   quote:'Adults: One to two drops instilled into the conjunctival sac two to four times daily. During the initial 24 to 48 hours the dosing frequency may be safely increased to 2 drops every hour. Care should be taken not to discontinue therapy prematurely.',
   note:'أول 24–48 ساعة ممكن توصل قطرتين كل ساعة. متوقفش العلاج بدرى حتى لو العين اتحسنت. قطرة للعين بس — ما تلمسش فتحة القارورة. الأطفال: مش متأسس — مفيش جرعة موصى بها.',
   age:'كبار (18 سنة وأكثر)', src:'SmPC 4.2 — Pred Forte 1% w/v Eye Drops Suspension (prednisolone acetate, emc UK)', url:'https://www.medicines.org.uk/emc/product/1354/smpc'},
  'tobramycin':{st:/(?:^|[^0-9.])0\.3\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal|dexameth|مركّب/i,
   big:'قطرة أو قطرتين في العين المصابة كل 4 ساعات — وقطرتين كل ساعة في العدوى الشديدة',
   quote:'In mild to moderate disease, instil 1 or 2 drops into the affected eye(s) every 4 hours. In severe infections, instil 2 drops into the eye(s) hourly until improvement, following which treatment should be reduced prior to discontinuation. The length of the treatment is dependent on the origin of the infection and may vary between 5 to 12 days.',
   note:'مدة العلاج 5–12 يوم حسب نوع العدوى. قطرة للعين بس — ما تلمسش فتحة القارورة. الأطفال أقل من سنة: مش متأسس.',
   age:'كبار — أقل من سنة مش متأسس', src:'SmPC 4.2 — TOBREX 0.3% sterile ophthalmic solution (tobramycin) — هيئة الدواء والغذاء الإثيوبية (EFDA)', url:'https://www.efda.gov.et/wp-content/uploads/2024/06/Tobramycin-3-mg_TOBREX%C2%AE-0.3-sterile-ophthalmic-solution_Novartis-Pharma-Schweiz-AG.pdf'},
  'bepotastine':{st:/(?:^|[^0-9.])1\.5\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i,
   big:'قطرة واحدة في العين المصابة مرتين يوميًا',
   quote:'Instill one drop of Bepotastine Besilate Ophthalmic Solution into the affected eye(s) twice a day. Remove contact lenses prior to instillation of Bepotastine Besilate Ophthalmic Solution.',
   note:'للحساسية في العين. اقلع العدسات قبل القطرة. قطرة للعين بس — ما تلمسش فتحة القارورة.',
   age:'كل الأعمار', src:'FDA label — BEPREVE (bepotastine besilate ophthalmic solution) 1.5%, Dosage and Administration 2 (NDA 022288)', url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=70430ab5-cd0a-451e-acab-347a2f981898'},
  'moxifloxacin':{st:/(?:^|[^0-9.])0\.5\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة واحدة في العين المصابة 3 مرات يوميًا — 7 أيام',
   quote:'Instill one drop in the affected eye 3 times a day for 7 days.',
   note:'قطرة للعين بس — ما تلمسش فتحة القارورة ولا العين. كمّل الـ7 أيام كاملة حتى لو التحسن بدأ. السلامة والفاعلية متأسسة في كل الأعمار.',
   age:'كل الأعمار', src:'FDA label — VIGAMOX (moxifloxacin ophthalmic solution) 0.5%, Dosage and Administration 2 (NDA 021598)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2020/21598s024lbl.pdf'},
 'gatifloxacin':{st:/(?:^|[^0-9.])0\.3\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة واحدة في العين المصابة كل ساعتين وهي صاحية (لحد 8 مرات) في أول يومين — وبعدها لحد 4 مرات يوميًا لحد اليوم السابع',
   quote:'Days 1 and 2: Instill one drop every two hours in the affected eye(s) while awake, up to 8 times daily. Days 3 through 7: Instill one drop up to four times daily while awake.',
   note:'قطرة للعين بس. نظام الجرعة بيتغير بعد أول يومين — لازم تتكتب للمريض بالظبط. السلامة والفاعلية متأسسة في كل الأعمار.',
   age:'كل الأعمار', src:'FDA label — ZYMAR (gatifloxacin ophthalmic solution) 0.3%, Dosage and Administration 2 (NDA 021493)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2017/021493s011lbl.pdf'},
 'olopatadine':{notName:/أذن|اذن|ear|أنف|انف|nasal/i, forms:[{form:/نقط|قطرة|eye/i, st:/(?:^|[^0-9.])0\.1\s*%(?![0-9])/, big:'قطرة واحدة في كل عين مصابة مرتين يوميًا — بينهم من 6 لـ8 ساعات', quote:'The recommended dose is one drop in each affected eye two times per day at an interval of 6 to 8 hours.', note:'للحساسية الموسمية في العين. أقل من 3 سنين: السلامة والفاعلية مش متأسستين. ده تركيز 0.1%.', age:'3 سنين وأكثر', src:'FDA label — PATANOL (olopatadine hydrochloride ophthalmic solution) 0.1%, Dosage and Administration (NDA 020688)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2003/20688slr016_patanol_lbl.pdf'},{form:/نقط|قطرة|eye/i, st:/(?:^|[^0-9.])0\.2\s*%(?![0-9])/, big:'قطرة واحدة في كل عين مصابة مرة واحدة يوميًا', quote:'The recommended dose is one drop in each affected eye once a day.', note:'للحساسية الموسمية في العين — تركيز 0.2% مرة واحدة يوميًا. قطرة للعين بس — ما تلمسش فتحة القارورة ولا العين.', age:'كل الأعمار', src:'FDA label — PATADAY (olopatadine hydrochloride ophthalmic solution) 0.2%, Dosage and Administration 2 (NDA 090848)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2015/090848Orig1s000lbl.pdf'}]},  'ofloxacin':{st:/(?:^|[^0-9.])0\.3\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة أو قطرتين في العين المصابة كل 2–4 ساعات في أول يومين — وبعدها 4 مرات يوميًا لحد اليوم السابع',
   quote:'Days 1 and 2 Instill one to two drops every two to four hours in the affected eye(s). Days 3 through 7 Instill one to two drops four times daily.',
   note:'ده نظام التهاب الملتحمة البكتيري. قرحة القرنية لها نظام تاني مختلف تمامًا (شوف النشرة). أقل من سنة: السلامة والفاعلية مش متأسستين. قطرة للعين بس.',
   age:'سنة وأكثر', src:'FDA label — OCUFLOX (ofloxacin ophthalmic solution) 0.3%, Dosage and Administration (NDA 019921)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2016/019921s021lbl.pdf'},
 'travoprost':{st:/(?:^|[^0-9.])0\.004\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة واحدة في العين المصابة مرة واحدة يوميًا — الأفضل في المساء',
   quote:'The dose is one drop of TRAVATAN in the conjunctival sac of the affected eye(s) once daily. Optimal effect is obtained if the dose is administered in the evening.',
   note:'ما تزيدش عن قطرة واحدة في اليوم — الزيادة بتقلل تأثير خفض ضغط العين. من شهرين وأكثر بنفس الجرعة (البيانات تحت 3 سنين محدودة، وأقل من شهرين مش متأسس). لو فيه قطرة تانية: بينهم 5 دقايق على الأقل.',
   age:'شهرين وأكثر', src:'SmPC 4.2 — TRAVATAN 40 micrograms/mL eye drops (emc, UK)', url:'https://www.medicines.org.uk/emc/product/1556/smpc'},
 'timolol':{st:/(?:^|[^0-9.])0\.5\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة واحدة من 0.5% في كل عين مصابة مرتين يوميًا',
   quote:'Recommended therapy is one drop 0.25% solution in the affected eye twice a day. If clinical response is not adequate, dosage may be changed to one drop 0.5% solution in each affected eye twice a day.',
   note:'البداية عادةً 0.25% مرتين يوميًا، ولو الاستجابة مش كافية يتحول لـ0.5% مرتين يوميًا. ضغط العين يتقاس تاني بعد 4 أسابيع تقريبًا. ممنوع في الربو وحالات القلب اللي بيتضايق فيها من البيتا بلوكر. للأطفال: الجلوكوما الخلقية بس وبقرار طبيب.',
   age:'الكبار', src:'SmPC 4.2 — Timoptol 0.5% w/v Eye Drops Solution (emc, UK)', url:'https://www.medicines.org.uk/emc/product/10611/smpc'},
 'dorzolamide':{st:/(?:^|[^0-9.])2\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة واحدة في العين المصابة 3 مرات يوميًا لوحده — ومرتين يوميًا لو مع بيتا بلوكر',
   quote:'When used as monotherapy, the dose is one drop of dorzolamide in the conjunctival sac of the affected eye(s), three times daily. When used as adjunctive therapy with an ophthalmic beta-blocker, the dose is one drop of dorzolamide in the conjunctival sac of the affected eye(s), two times daily.',
   note:'لو فيه قطرة عين تانية: بينهم 10 دقايق على الأقل. اغسل إيديك قبل الاستخدام وما تلمسش فتحة القارورة للعين. من موانعه: كلى ضعيفة أو خلل في أملاح الدم.',
   age:'الكبار', src:'SmPC 4.2 — Trusopt 20 mg/ml Eye drops, solution (emc, UK)', url:'https://www.medicines.org.uk/emc/product/1009/smpc'},
 'brimonidine':{st:/(?:^|[^0-9.])0\.2\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة واحدة في العين المصابة مرتين يوميًا — بينهم حوالي 12 ساعة',
   quote:'The recommended dose is one drop of Alphagan in the affected eye(s) twice daily, approximately 12 hours apart.',
   note:'12 سنة وأكثر. ممنوع في حديثي الولادة وأقل من سنتين (أعراض خطيرة ممكن تحصل). 2–12 سنة مش متأسس. ممكن يعمل نعاس — خد بالك في القيادة.',
   age:'12 سنة وأكثر', src:'SmPC 4.2 — Alphagan 0.2% w/v (2 mg/ml) eye drops, solution (emc, UK)', url:'https://www.medicines.org.uk/emc/product/856/smpc'},
 'bimatoprost':{st:/(?:^|[^0-9.])0\.03\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة واحدة في العين المصابة مرة واحدة يوميًا — في المساء',
   quote:'The recommended dose is one drop in the affected eye(s) once daily, administered in the evening. The dose should not exceed once daily as more frequent administration may lessen the intraocular pressure lowering effect.',
   note:'مرة واحدة يوميًا بس — التكرار بيقلل التأثير. أقل من 18 سنة: السلامة والفاعلية مش متأسستين. القارورة للاستخدام مرة واحدة وتترمي بعدها.',
   age:'18 سنة وأكثر', src:'SmPC 4.2 — LUMIGAN eye drops, solution 0.03% (emc, UK)', url:'https://www.medicines.org.uk/emc/product/2947/smpc'},
 'tropicamide':{st:/(?:^|[^0-9.])1\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة أو قطرتين من 1% في العين، وتتكرر بعد 5 دقايق — لتوسيع الحدقة وفحص قاع العين',
   quote:'Cycloplegic Refraction: One or two drops of 1% solution repeated after 5 minutes. If the patient is not seen within 20 to 30 minutes an additional drop may be instilled to prolong the effect.',
   note:'ده استخدام تشخيصي عند الطبيب مش علاج. بعدها الرؤية بتكون مشوشة وحساسية للضوء لساعات — ما تسوقش. الرُضّع الصغار: ممنوع تركيز أكبر من 0.5%، و1% مش كفاية للشلل التام عند الأطفال.',
   age:'كل الأعمار', src:'SmPC 4.2 — Mydriacyl 1% eye drops, solution (tropicamide) (emc, UK)', url:'https://www.medicines.org.uk/emc/product/1610/smpc'},
 'chloramphenicol':{st:/(?:^|[^0-9.])0\.5\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرتين في العين المصابة كل 3 ساعات — في ساعات الصحيان بس',
   quote:'The recommended dosage for adults and children is two drops to be applied to the affected eye every three hours. To be used during waking hours only. Treatment should be continued for at least 48 hours after eye appears normal.',
   note:'كمّل 48 ساعة على الأقل بعد ما العين ترجع طبيعية. مش للاستخدام الطويل — الاستخدام المتكرر ممكن يعمل حساسية أو مقاومة. لو مفيش تحسن في 5 أيام راجع الطبيب.',
   age:'كل الأعمار', src:'SmPC 4.2 — Chloramphenicol Eye Drops 0.5% w/v (emc, UK)', url:'https://www.medicines.org.uk/emc/product/427/smpc'},
 'alcaftadine':{st:/(?:^|[^0-9.])0\.25\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة واحدة في كل عين مرة واحدة يوميًا',
   quote:'Instill one drop in each eye once daily.',
   note:'للحساسية في العين. أقل من سنتين: السلامة والفاعلية مش متأسستين. ما تلبسش العدسات اللينة إلا بعد 10 دقايق من القطرة.',
   age:'سنتين وأكثر', src:'FDA label — Lastacaft (alcaftadine ophthalmic solution) 0.25%, Dosage and Administration 2 (NDA 022134)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2020/022134s007lbl.pdf'},
 'azithromycin':{st:/(?:^|[^0-9.])1\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة في العين المصابة مرتين يوميًا بينهم 8–12 ساعة أول يومين — وبعدها قطرة مرة يوميًا 5 أيام',
   quote:'Instill 1 drop in the affected eye(s) twice daily, eight to twelve hours apart for the first two days and then instill 1 drop in the affected eye(s) once daily for the next five days.',
   note:'ده نظام التهاب الملتحمة البكتيري — 7 أيام إجمالًا. القارورة للاستخدام مرة واحدة وتترمي بعدها. السلامة والفاعلية متأسسة في الأطفال كمان.',
   age:'كل الأعمار', src:'FDA label — AzaSite (azithromycin ophthalmic solution) 1%, Dosage and Administration 2 (NDA 050810)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/050810s017lbl.pdf'},
 'fluorometholone':{st:/(?:^|[^0-9.])0\.1\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'رج القارورة كويس — قطرة واحدة في العين 2 لـ4 مرات يوميًا',
   quote:'Shake well before using. Instill one drop into the conjunctival sac two to four times daily. During the initial 24 to 48 hours, the dosing frequency may be increased to one application every four hours. Care should be taken not to discontinue therapy prematurely.',
   note:'كورتيزون للعين — ما توقفش العلاج فجأة. أقل من سنتين: السلامة والفاعلية مش متأسستين. الاستخدام الطويل محتاج متابعة ضغط العين عند الطبيب.',
   age:'سنتين وأكثر', src:'FDA label — FML (fluorometholone ophthalmic suspension) 0.1%, Dosage and Administration (NDA 016851)', url:'https://www.accessdata.fda.gov/drugsatfda_docs/label/2013/016851s063lbl.pdf'},
 'ketotifen':{st:/(?:^|[^0-9.])0\.025\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة واحدة في كل عين مرتين يوميًا',
   quote:'Adults, elderly and children (age 3 and older): one drop of Zaditen into the conjunctival sac twice a day.',
   note:'للحساسية الموسمية في العين. 3 سنين وأكثر — أقل من 3 سنين السلامة والفاعلية مش متأسستين. القطرة للعين بس.',
   age:'3 سنين وأكثر', src:'SmPC 4.2 — Zaditen eye drops, solution (ketotifen) (emc, UK)', url:'https://www.medicines.org.uk/emc/product/4327/smpc'},
 'cyclopentolate':{st:/(?:^|[^0-9.])1\s*%(?![0-9])/, form:/نقط|قطرة|eye/i, notName:/أذن|اذن|ear|أنف|انف|nasal/i, big:'قطرة واحدة من 1% في العين، وتتكرر بعد 15 دقيقة لو محتاج — قبل الفحص بحوالي 40 دقيقة',
   quote:'Children 6-16 years: One drop of 1 % solution instilled into the eye, repeated after 15 minutes if necessary, approximately 40 minutes before examination. Children under 6 years: One or two drops of 1 % solution instilled into the eye, repeated after 15 minutes if necessary, approximately 40 minutes before examination.',
   note:'تركيز 1% هو تركيز الأطفال 6–16 سنة (قطرة) وأقل من 6 سنين (قطرة أو قطرتين)، وبيستخدم للعين الغامقة عند الكبار. الكبار عادةً بيبدأوا بـ0.5%. استخدام تشخيصي — الرؤية بتفضل مشوشة ساعات، ما تسوقش.',
   age:'الأطفال — والعين الغامقة عند الكبار', src:'SmPC 4.2 — Mydrilate 1.0% Eye Drops (cyclopentolate) (emc, UK)', url:'https://www.medicines.org.uk/emc/product/1724/smpc'},
 'lidocaine':{st:/(?:^|[^0-9.])10\s*%(?![0-9])/, form:/بخاخ|spray/i, notName:/عين|eye|أذن|اذن|ear|جل|gel/i, big:'بخة واحدة على المكان المطلوب — أقصى 20 بخة للكبار',
   quote:'Each activation of the metered dose valve delivers 10 mg lidocaine base. It is unnecessary to dry the site prior to application. No more than 20 spray applications should be used in any adult to produce the desired anaesthetic effect.',
   note:'كل بخة = 10 مجم ليدوكين. عدد البخات حسب مساحة المكان اللي هيتخدر. مش على غشاء طبلة الأذن. استخدم أقل جرعة فعّالة — خاصة في كبار السن والأطفال.',
   age:'الكبار', src:'SmPC 4.2 — Xylocaine 10mg Spray (lidocaine) (emc, UK)', url:'https://www.medicines.org.uk/emc/product/882/smpc'},
 'sertaconazole':{st:/(?:^|[^0-9.])2\s*%(?![0-9])/, form:/كريم/i, big:'دهان على المناطق المصابة والجلد اللي حواليها — مرة أو مرتين يوميًا (الأفضل مساءً أو صباحًا ومساءً)',
   quote:'Aplicar una o dos veces al día (preferentemente por la noche o mañana y noche) sobre las zonas afectadas, abarcando la zona adyacente.',
   note:'ملخص عربي: المدة المعتادة 3–4 أسابيع. للجلد بس. المرجع إسباني (وكالة الدواء الإسبانية AEMPS) للتركيبة نفسها 2% كريم.',
   age:'12 سنة وأكثر', src:'Ficha Técnica — Zalaín 20 mg/g crema (sertaconazol nitrato) — AEMPS, España', url:'https://cima.aemps.es/cima/dochtml/ft/59077/FT_59077.html'},
 'minoxidil':{st:/(?:^|[^0-9.])5\s*%(?![0-9])/, form:/فوم|foam/i, big:'نص غطاء (1 جم) على فروة الرأس الجافة مرتين يوميًا — وأقصى 2 جم في اليوم',
   quote:'A dose of 1 g (equivalent to the volume of half a capful) Regaine for Men Extra Strength Scalp Foam 5% w/w Cutaneous Foam should be applied to the total affected areas of the scalp twice daily. The total daily dosage should not exceed 2 g.',
   note:'رجال 18–49 سنة. ممكن تحتاج 8 أسابيع أو أكتر قبل ما يبان نمو الشعر، ولو مفيش تحسن بعد 16 أسبوع يوقف. لو رجع الشعر لازم الاستخدام مرتين يوميًا مستمر. للفروة بس.',
   age:'رجال 18–49 سنة', src:'SmPC 4.2 — Regaine for Men Extra Strength Scalp Foam 5% w/w Cutaneous Foam (emc, UK)', url:'https://www.medicines.org.uk/emc/product/5781/smpc'},
 'desonide':{st:/(?:^|[^0-9.])0\.05\s*%(?![0-9])/, form:/كريم/i, big:'دهان طبقة رقيقة على المناطق المصابة — 2 أو 3 مرات يوميًا حسب شدة الحالة',
   quote:'Desonide Cream or Lotion should be applied to the affected areas as a thin film two or three times daily depending on the severity of the condition.',
   note:'كورتيزون خفيف–متوسط. يوقف لما الحالة تتحكم. لو مفيش تحسن في أسبوعين راجع الطبيب. ممنوع تحت تغطية محكمة (occlusive).',
   age:'مش محددة في النشرة', src:'FDA label — DESOWEN (desonide) Cream 0.05%, Dosage and Administration (NDA 019048)', url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=81a8b199-524e-40e4-898a-c485cbf8bc22'},
 'fluticasone propionate':{st:/(?:^|[^0-9.])0\.05(?![0-9])/, form:/كريم/i, big:'طبقة رقيقة مع فرك لطيف — مرة أو مرتين يوميًا حتى التحسن',
   quote:'Apply thinly and gently rub in using only enough to cover the entire affected area once or twice a day for up to 4 weeks until improvement occurs, then reduce the frequency of application or change the treatment to a less potent preparation. Allow adequate time for absorption after each application before applying an emollient.',
   note:'مدة تصل لـ4 أسابيع، وبعد التحسن قلّل التكرار أو بدّل لنوع أضعف. سيب وقت كافي للامتصاص قبل ما تحط مرطب.', age:'من 3 شهور وفوق',
   src:'SmPC — Cutivate 0.05% w/w Cream (emc, UK)', url:'https://www.medicines.org.uk/emc/product/13769/smpc'},
 'tacrolimus':{st:/(?:^|[^0-9.])0\.1(?![0-9])/, form:/مرهم/i, big:'دهان على المنطقة المصابة — مرتين يوميًا لحد ما الجلد يصفى',
   quote:'Adults and adolescents (16 years of age and above): Treatment should be started with Protopic 0.1% twice a day and treatment should be continued until clearance of the lesion. If symptoms recur, twice daily treatment with Protopic 0.1% should be restarted. An attempt should be made to reduce the frequency of application or to use the lower strength Protopic 0.03% ointment if the clinical condition allows. … Generally, improvement is seen within one week of starting treatment. If no signs of improvement are seen after two weeks of treatment, further treatment options should be considered.',
   note:'التحسن عادةً في أول أسبوع. لو مفيش تحسن بعد أسبوعين راجع الطبيب. قلّل التكرار أو استخدم 0.03% لو الحالة سامحة. العلاج بيبدأه طبيب.', age:'16 سنة وفوق',
   src:'SmPC — Protopic 0.1% ointment (emc, UK)', url:'https://www.medicines.org.uk/emc/product/1612/smpc'},
 'terbinafine':{st:/(^|[^0-9.])1\s*%/, form:/كريم/i, forms:[{form:/جل/i, big:'دهان طبقة رقيقة مع فرك خفيف على الجلد المصاب واللي حواليه — مرة واحدة يوميًا', quote:'Adults Lamisil DermGel is applied once daily for all indications. Duration and frequency of treatment Interdigital type tinea pedis: Once a day for 1 week Tinea corporis, tinea cruris: Once a day for 1 week Pityriasis versicolor: Once a day for 1 week. Relief of clinical symptoms usually occurs within a few days. Irregular use or premature discontinuation of treatment carries the risk of recurrence.', note:'نضّف وجفّف المنطقة قبل الدهان. المدة: أسبوع واحد لتينيا القدم والجسم والأربية والتيني الملوّن.', age:'كبار وأطفال 12 سنة وأكثر', src:'SmPC — Lamisil DermGel 1% gel (HPRA, IE)', url:'https://assets.hpra.ie/products/Human/13017/LicenseSPC_PA0013-045-006_08122016121051.pdf'}], big:'دهان طبقة رقيقة على الجلد المصاب واللي حواليه — مرة أو مرتين يوميًا',
   quote:'LAMISIL can be applied once or twice daily. … The likely duration of each treatment is as follows: Tinea corporis, cruris: 1 to 2 weeks; Tinea pedis: 1 week; Cutaneous candidiasis: 2 weeks; Pityriasis versicolor: 2 weeks. … Relief of clinical symptoms usually occurs within a few days. Irregular use or premature discontinuation of treatment carries the risk of recurrence. If there are no signs of improvement after two weeks, the diagnosis should be verified.',
   note:'المدة: تينيا الجسم/الأربية 1–2 أسبوع · تينيا القدم أسبوع · كانديدا الجلد أسبوعين · التينيا الملوّنة أسبوعين. لو مفيش تحسن بعد أسبوعين راجع الطبيب. الأطفال: الخبرة محدودة ومش موصى بيه تحت 12 سنة.', age:'كبار',
   src:'SmPC — Lamisil 1% w/w Cream (emc, UK)', url:'https://www.medicines.org.uk/emc/product/6326/smpc'},
 'mupirocin':{st:/(?:^|[^0-9.,])2\s*%(?![0-9])|^$/, form:/مرهم|كريم/i, big:'دهان على المنطقة المصابة — حتى 3 مرات يوميًا',
   quote:'Mupirocin Ointment should be applied to the affected area up to three times a day for up to 10 days.',
   note:'أقصى مدة 10 أيام. ممنوع الخلط مع مستحضرات تانية.', age:'كبار وأطفال',
   src:'SmPC — Mupirocin 2% w/w Ointment (emc, UK)', url:'https://www.medicines.org.uk/emc/product/3365/smpc'}
};
// ── كروت المركّبات بالتركيب الحرفي (قرار سعيد 21 ديسمبر): مصدر بنفس التركيب بالحرف فقط ──
window.DS_COMBO_EXACT={
 sacubitril_valsartan:{
  needs:['sacubitril','valsartan'],
  byStrength:[
    {rx:/(^|\D)50\s*mg/, label:'قرص 24/26 مجم', big:'قرص واحد 24/26 مجم مرتين يوميًا — جرعة البداية'},
    {rx:/(^|\D)100\s*mg/, label:'قرص 49/51 مجم', big:'قرص واحد 49/51 مجم مرتين يوميًا — ويتضاعف بعد 2–4 أسابيع لقرص 97/103 مجم مرتين يوميًا'},
    {rx:/(^|\D)200\s*mg/, label:'قرص 97/103 مجم', big:'قرص واحد 97/103 مجم مرتين يوميًا — الجرعة الهدف'}
  ],
  quote:'The recommended starting dose of Entresto is one tablet of 49 mg/51 mg twice daily, except in the situations described below. The dose should be doubled at 2‑4 weeks to the target dose of one tablet of 97 mg/103 mg twice daily, as tolerated by the patient.',
  note:'الجرعة الهدف 97/103 مجم مرتين يوميًا حسب التحمل. ممنوع مع مثبط ACE أو ARB — ولو كان على مثبط ACE لازم يوقف 36 ساعة قبل البدء. جرعة البداية 24/26 مجم مرتين يوميًا لو مش على ACE/ARB أو كان على جرعة صغيرة، مع رفع أبطأ (كل 3–4 أسابيع).',
  age:'كبار',
  src:'SmPC — Entresto 97 mg/103 mg film-coated tablets (emc, UK)', url:'https://www.medicines.org.uk/emc/product/5074/smpc'}
};
function dsComboExactHtml(row){
  try{
    const act=String(row&&row.active||'').toLowerCase().trim();
    if(!act) return null;
    let parts=[]; try{ parts=dsIngredientList(row.active); }catch(e){ parts=act.split('+').map(x=>x.trim()).filter(Boolean); }
    if(parts.length<2) return null;
    const norm=parts.map(x=>String(x).toLowerCase().replace(/\s+/g,' ').trim());
    for(const k of Object.keys(window.DS_COMBO_EXACT)){
      const C=window.DS_COMBO_EXACT[k];
      if(C.needs.length!==norm.length) continue;
      const allThere=C.needs.every(n=>norm.some(p=>p.indexOf(n)>=0));
      if(!allThere) continue;
      const st=String(row.strength||row.st||'');
      let big=C.big, label='';
      if(C.byStrength){ const hit=C.byStrength.find(x=>x.rx.test(st)); if(!hit) return null; big=hit.big; label=hit.label||''; }
      return `<!--DSCOMBO--><div class="ds-dose-big" style="font-size:17px;">جرعة ${esc(parts.join(' + '))} — ${esc(label||((row.form||'')+' '+st))}</div>
        <div class="ds-dose-big">${esc(big)}</div>
        <div class="ds-hint" style="margin-top:8px;font-weight:700;">ملخص عربي: ${esc(C.note)}</div>
        <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div>
        <div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح النشرة</a></div>
        <div class="ds-quote">${esc(C.quote)}</div>`;
    }
  }catch(e){ return null; }
  return null;
}
// ===== كريم مهبلي (ميكونازول/كلوتريمازول 2%) — بوابة اسم «مهبل» =====
window.DS_VAG_CREAM={
 miconazole:{st:/(?:^|[^0-9.])2\s*%(?![0-9])/, age:'18 سنة وأكثر',
   big:'أبليكيترين (10 جم) في المهبل ليلًا — 7 أيام · أو أبليكيتر واحد ليلًا — 14 يوم',
   quote:'Adults (aged 18 years and older): The contents of two applicators (10 g of cream) inserted high into the vagina at night for 7 days. Alternatively, the contents of one applicator inserted high into the vagina at night for 14 days.',
   note:'دهان مهبلي بس. كمّل المدة كاملة حتى لو الأعراض خفت. لو الأعراض فضلت بعد العلاج أو رجعت خلال شهرين، لازم مراجعة الطبيب. الشريك ممكن يحتاج علاج لو فيه أعراض.',
   src:'SmPC 4.2 — Gyno-Daktarin 20mg/g vaginal cream (miconazole) (HPRA, IE)', url:'https://assets.hpra.ie/products/Human/20780/Licence_PA22612-005-001_23122020093633.pdf'},
 clotrimazole:{st:/(?:^|[^0-9.])2\s*%(?![0-9])/, age:'12 سنة وأكثر',
   big:'أبليكيتر واحد (5 جم) في المهبل ليلًا — 3 أيام متتالية',
   quote:'Aplicar una carga del aplicador intravaginal (5 g aprox.), una vez al día durante 3 días consecutivos.',
   note:'ملخص عربي: الأبليكيتر بيتحط عميق في المهبل والمريضة نايمة على ضهرها ورجليها مثنيين، قبل النوم. لو الأعراض فضلت بعد العلاج أو رجعت خلال شهرين، لازم مراجعة الطبيب. المرجع إسباني (AEMPS) لنفس التركيبة 2% كريم مهبلي.',
   src:'Ficha Técnica — Gine-Canestén 20 mg/g crema vaginal (clotrimazol) — AEMPS, España', url:'https://cima.aemps.es/cima/pdfs/es/ft/56825/56825_ft.pdf'}
};
// ===== موضعي: مينوكسيديل فوم 5% + ديسونيد 0.05% كريم (DS_TOP_SINGLE) =====

function dsVagCreamHtml(row){
  try{
    const act=String((row&&row.active)||'').toLowerCase();
    if(!act || act.indexOf('+')>=0) return '';
    const nm=String((row&&row.en)||'')+' '+String((row&&row.ar)||'')+' '+String((row&&row.form)||'');
    if(!/vag|vaginal|مهبل/i.test(nm)) return '';
    if(!/كريم|cream/i.test(nm)) return '';
    let key=null;
    for(const k of Object.keys(window.DS_VAG_CREAM)){ if(new RegExp('(^|[^a-z])'+k+'([^a-z]|$)').test(act)){ key=k; break; } }
    if(!key) return '';
    const C=window.DS_VAG_CREAM[key];
    const st=String((row&&row.strength)||(row&&row.st)||'').toLowerCase().replace(/\s+/g,'');
    if(C.st && !C.st.test(st)) return '';
    return `<div data-dsgeneral="1"><div class="ds-dose-big" style="font-size:17px;">جرعة ${esc(key)} موضعي — كريم مهبلي</div>
      <div class="ds-dose-big">${esc(C.big)}</div>
      <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div>
      <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
      <div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من ${esc(C.src)} · <a href="${C.url}" target="_blank" rel="noopener">افتح النشرة</a></div>
      <div class="ds-ref">${esc(C.note)}</div></div>`;
  }catch(e){ return ''; }
}
function dsTopSingleHtml(row){
  try{
    const act=String(row&&row.active||'').toLowerCase().trim();
    if(!act || act.indexOf('+')>=0) return null;
    let base=act; try{ const b=dsBaseActives(row.active); if(b&&b.length===1) base=String(b[0]).toLowerCase().trim(); }catch(e){}
    const key=Object.keys(DS_TOP_SINGLE).find(k=>base.indexOf(k)===0||act.indexOf(k)===0);
    if(!key) return null;
    const C0=DS_TOP_SINGLE[key];
    const f=String(row.form||'')+' '+String(row.en||'');
    if(C0.notName && C0.notName.test(String(row.en||'')+' '+String(row.ar||''))) return null;
    const st=String(row.strength||row.st||'').toLowerCase().replace(/\s+/g,'');
    let C=C0;
    if(Array.isArray(C0.forms)){
      const v=C0.forms.find(x=>x.form && x.form.test(f) && (!x.st || x.st.test(st)));
      if(v){ C=v; }
      else if(C0.form && C0.form.test(f)){ C=C0; }
      else return null;
    } else if(!C0.form.test(f)) return null;
    const stRe=C.st||C0.st;
    if(stRe && !stRe.test(st)) return null;
    return `<!--DSTOP--><div class="ds-dose-big" style="font-size:17px;">جرعة ${esc(key)} موضعي — ${esc(row.form||'')}</div>
      <div class="ds-dose-big">${esc(C.big)}</div>
      <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div>
      <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
      <div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من ${esc(C.src)} · <a href="${C.url}" target="_blank" rel="noopener">افتح النشرة</a></div>
      ${C.note? `<div class="ds-ref">${esc(C.note)}</div>`:''}`;
  }catch(e){ return null; }
}
function dsOloMomeNasalHtml(row){
  try{
    const act=String(row&&row.active||'').toLowerCase();
    if(!/(^|[^a-z])olopatadine([^a-z]|$)/.test(act)) return '';
    if(!/(^|[^a-z])mometasone([^a-z]|$)/.test(act)) return '';
    const nm=String(row.form||'')+' '+String(row.en||'');
    if(!/(أنف|انف|nasal)/i.test(nm)) return '';
    if(!/(بخاخ|spray)/i.test(nm)) return '';
    const q='Adults and adolescents (12 years and older): The usual recommended dose is two actuations in each nostril twice daily (morning and evening). Children below 12 years: Ryaltris is not recommended for use in children below 12 years of age as safety and efficacy has not been established in this age group.';
    return `<div data-dsgeneral="1"><div class="ds-dose-big" style="font-size:17px;">${esc(String(row.active||''))} — بخاخ أنف مركّب</div>
      <div class="ds-dose-big">بختين في كل فتحة أنف مرتين يوميًا (صباح ومساء)</div>
      <div class="dg-kv"><span>الفئة العمرية</span><b>١٢ سنة وأكثر</b></div>
      <div class="dg-kv"><span>أقل من ١٢ سنة</span><b>مش منصوح بيه</b></div>
      <div class="ds-quote" style="margin-top:8px;">${esc(q)}</div>
      <div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من SmPC — Ryaltris 25 micrograms + 600 micrograms/actuation nasal spray (emc, UK) · <a href="https://www.medicines.org.uk/emc/product/12898/smpc" target="_blank" rel="noopener">افتح النشرة</a></div></div>`;
  }catch(e){ return ''; }
}
function dsMometasoneNasalHtml(row){
  try{
    const act=String(row&&row.active||'').toLowerCase();
    if(act.indexOf('+')>=0) return '';
    if(!/(^|[^a-z])mometasone([^a-z]|$)/.test(act)) return '';
    const nm=String(row.form||'')+' '+String(row.en||'');
    if(!/(أنف|انف|nasal)/i.test(nm)) return '';
    if(!/(بخاخ|spray)/i.test(nm)) return '';
    if(/استنشاق|inhaler/i.test(nm)) return '';
    const st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
    if(!/50mcg|50µg|0\.05%/.test(st)) return '';
    const q='Seasonal Allergic or Perennial Rhinitis - Adults (including older patients) and children 12 years of age and older: The usual recommended dose is two actuations (50 micrograms/actuation) in each nostril once daily (total dose 200 micrograms). Once symptoms are controlled, dose reduction to one actuation in each nostril (total dose 100 micrograms) may be effective for maintenance.';
    return `<div data-dsgeneral="1"><div class="ds-dose-big" style="font-size:17px;">${esc(String(row.active||''))} 50 ميكروجرام/بخة — بخاخ أنف</div>
      <div class="ds-dose-big">بختين في كل فتحة أنف مرة واحدة يوميًا (200 ميكروجرام في اليوم)</div>
      <div class="dg-kv"><span>الصيانة</span><b>بخة واحدة في كل فتحة أنف (100 ميكروجرام) لما الأعراض تتحكم</b></div>
      <div class="dg-kv"><span>الفئة العمرية</span><b>١٢ سنة وأكثر (وكبار السن بنفس الجرعة)</b></div>
      <div class="ds-quote" style="margin-top:8px;">${esc(q)}</div>
      <div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من SmPC — Nasonex 50 micrograms/actuation Nasal Spray (emc, UK) · <a href="https://www.medicines.org.uk/emc/product/1663/smpc" target="_blank" rel="noopener">افتح النشرة</a></div></div>`;
  }catch(e){ return ''; }
}
function dsClotrimazoleVagHtml(row){
  try{
    const act=String(row&&row.active||'').toLowerCase();
    if(!/(^|[^a-z])clotrimazole([^a-z]|$)/.test(act)) return '';
    const nm=String(row.form||'')+' '+String(row.en||'');
    if(!/لبوس|تحاميل|مهبل|vag|pessar/i.test(nm)) return '';
    const st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
    const is100=/(?:^|[^0-9.])100(?![0-9])/.test(st), is500=/(?:^|[^0-9.])500(?![0-9])/.test(st);
    if(!is100 && !is500) return '';
    const q=is500
      ? 'The pessary should be inserted into the vagina, as high as possible, using the applicator provided. Adults: One 500mg pessary should be inserted at night. Using the applicator provided, the pessary should be inserted as high as possible into the vagina. This is best achieved when lying back with legs bent up. A second treatment may be carried out if necessary.'
      : 'The pessaries should be inserted into the vagina, as high as possible, using the applicator provided. This is best achieved when lying back with legs bent up. Adults: Two pessaries should be inserted daily (preferably at night) for three consecutive days. Alternatively, one pessary may be inserted daily for six days, preferably at night. A second treatment may be carried out if necessary.';
    const srcU=is500?'https://www.medicines.org.uk/emc/product/2205/smpc':'https://www.medicines.org.uk/emc/product/2203/smpc';
    const srcT=is500?'Canesten 500 mg Pessary (emc, UK)':'Canesten 100 mg Pessary (emc, UK)';
    return `<div class="ds-dose-big" style="font-size:17px;">${esc(String(row.active||''))} ${is500?'500':'100'} مجم لبوس مهبلي — طريقة الاستخدام</div>
      <div class="ds-dose-big">${is500?'لبوسة واحدة 500 مجم بالليل — جرعة واحدة':'لبوسة واحدة يوميًا لمدة 6 أيام (أو لبوسة صباحًا ومساءً لمدة 3 أيام) — الأفضل بالليل'}</div>
      <div class="dg-kv"><span>طريقة الإدخال</span><b>تُدخل في المهبل لأقصى عمق ممكن بالمنبّه المرفق، وأنتِ مستلقية على ظهرك وركبتيك مثنيتين</b></div>
      <div class="dg-kv"><span>التكرار</span><b>ممكن جولة علاج تانية لو لزم</b></div>
      <div class="ds-quote" style="margin-top:8px;">${esc(q)}</div>
      <div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من SmPC — ${srcT} · <a href="${srcU}" target="_blank" rel="noopener">افتح النشرة</a></div>`;
  }catch(e){ return ''; }
}
function dsKetoShampooHtml(row){
  try{
    const act=String(row&&row.active||'').toLowerCase();
    if(!/(^|[^a-z])ketoconazole([^a-z]|$)/.test(act)) return '';
    const nm=String(row.form||'')+' '+String(row.en||'');
    if(!/شامبو|shampoo/i.test(nm)) return '';
    const st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
    if(!/(?:^|[^0-9.])2(?![0-9])/.test(st)) return '';
    const q='Ketoconazole shampoo 2% is for use in adolescents and adults: Wash affected areas and leave for 3-5 minutes before rinsing. Usually, a palmful of shampoo suffices for one wash. Dandruff and seborrhoeic dermatitis: Wash hair twice weekly for 2-4 weeks. Tinea versicolor: Once daily for a maximum of 5 days. Prophylaxis - Dandruff and seborrhoeic dermatitis: Use once every 1-2 weeks. Tinea versicolor: Once daily for a maximum of 3 days before exposure to sunshine.';
    return `<div class="ds-dose-big" style="font-size:17px;">${esc(String(row.active||''))} شامبو 2% — طريقة الاستخدام</div>
      <div class="ds-dose-big">يُغسل الشعر ويُترك 3–5 دقائق قبل الشطف · قشرة والتهاب دهني: مرتين أسبوعيًا لمدة 2–4 أسابيع</div>
      <div class="dg-kv"><span>الفئة العمرية</span><b>مراهقين وكبار</b></div>
      <div class="dg-kv"><span>الوقاية</span><b>مرة كل 1–2 أسبوع</b></div>
      <div class="ds-quote" style="margin-top:8px;">${esc(q)}</div>
      <div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من SmPC — Nizoral Antidandruff Shampoo 2% (emc, UK) · <a href="https://www.medicines.org.uk/emc/product/6456/smpc" target="_blank" rel="noopener">افتح النشرة</a></div>
      <div class="ds-ref">للاستخدام الموضعي بس — يتجنب ملامسة العين.</div>`;
  }catch(e){ return ''; }
}
function dsQuoteTextClash(row, txt){
  try{
    let fam=dsItemFamily(row);
    if(fam==='other'){
      const nm0=(String(row&&row.form||'')+' '+String(row&&row.en||'')).toLowerCase();
      if(/شامبو|صابون|shampoo|soap|غسول|wash/.test(nm0)) fam='topical';
    }
    if(fam==='other') return false;
    let t=String(txt||'').toLowerCase().replace(/\s+/g,' ');
    // قرار سعيد 06:56: الشكل من خانة الشكل في الداتا — جمل المنع/التحذير (الوجه/العين) مش دليل على الشكل
    t=t.replace(/[^.;]*\b(do not use|should not be used|contraindicat|avoid|not to be used)\b[^.;]*[.;]/gi,' ');
    t=t.replace(/[^.;]*\b(face|eyelid|eyes|ocular|anogenital|ano-genital)\b[^.;]*[.;]/gi,' ');
    if(!t.trim()) return false;
    const devs=dsQuoteDevices(t);
    if(!devs.size) return false;
    let allowed=(DS_FAM_COMPAT[fam]||[fam]).slice();
    const nm=(String(row.form||'')+' '+String(row.en||'')).toLowerCase();
    if(fam==='drops') allowed=['drops','oral','liquid'];
    if(fam==='liquid' && /drops|نقط/.test(nm)) allowed=allowed.concat(['drops']);
    return !allowed.some(f=>devs.has(f));
  }catch(e){ return false; }
}
function dsFamOf(row){
  let fam=dsItemFamily(row);
  if(fam==='other'){
    const nm0=(String(row&&row.form||'')+' '+String(row&&row.en||'')).toLowerCase();
    if(/شامبو|صابون|شامبو|shampoo|soap|غسول|wash/.test(nm0)) fam='topical';
  }
  return fam;
}
function dsFamAllowed(fam, nm){
  let allowed=(DS_FAM_COMPAT[fam]||[fam]).slice();
  if(fam==='drops') allowed=['drops','oral','liquid'];
  if(fam==='liquid' && /drops|نقط/.test(nm)) allowed=allowed.concat(['drops']);
  return allowed;
}
window.DS_CONC_OK={
  // النشرة بتذكر مدى الجرعة اليومية (مش تركيز المنتج)، وحجم الفيال مش بيغيّر النص
  ceftriaxone:{src:'Ceftriaxone 1 g powder for solution for injection/infusion — SmPC 4.2', note:'النشرة بتدي مدى 1–2 جم يوميًا للكبار و50–80 مجم/كجم للأطفال — حجم الفيال مش بيغيّر النص.'},
  cefotaxime:{src:'Cefotaxime SmPC 4.2', note:'النشرة بتدي مدى الجرعة اليومية حسب شدة العدوى — حجم الفيال مش بيغيّر النص.'},
  // تركيبة ثابتة: النشرة بتدي مدى جرعة كل مكوّن، وتركيز القرص مش بيغيّر النص
  'hydrochlorothiazide\\+ramipril':{src:'Tritace 5 mg SmPC 4.2 + Hydrochlorothiazide 25 mg SmPC 4.2', note:'راميبريل 2.5–10 مجم/يوم وهيدروكلوروثيازيد 12.5–50 مجم/يوم — تركيز القرص (5/12.5 أو 10/12.5) مش بيغيّر النص.'}
};
// قرار سعيد 21 ديسمبر 00:50: حقن جرعته في النشرة بالكتلة تفتح حتى لو تركيز فيال النشرة مختلف،
// بشرط إن الجرعة مش بالحجم. سطر توضيحي على الكارت + عدد الوحدات من تركيز الصنف نفسه.
function dsInjMassOpen(row, h){
  try{
    if(dsFamOf(row)!=='inj') return false;
    const qs=[...String(h).matchAll(/class="ds-quote"[^>]*>([\s\S]*?)<\/div>/g)].map(m=>m[1].replace(/<[^>]+>/g,' ').toLowerCase()).join(' ');
    if(!qs.trim()) return false;
    const hasMass=/(\d+(?:[.,]\d+)?)\s*(mg|mcg|\u00b5g|مجم|ميكروجرام)/.test(qs);
    if(!hasMass) return false;
    const volDose=/(\d+(?:[.,]\d+)?)\s*(ml|مل)\b[^.]{0,25}(once|daily|every|\bq\s?\d|per dose|كل|يومي|جرعة)/i.test(qs)
               || /(dose|جرعة)[^.]{0,30}(\d+(?:[.,]\d+)?)\s*(ml|مل)\b/i.test(qs);
    if(volDose) return false;
    return true;
  }catch(e){ return false; }
}
function dsInjMassNote(row, h){
  try{
    if(!dsInjMassOpen(row,h)) return '';
    const src=(String(h).match(/class="ds-src"[^>]*>([\s\S]*?)<\/div>/)||[])[1]||'';
    const srcTxt=src.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').toLowerCase();
    // لازم سطر المصدر يذكر تركيز/جرعة أصلًا، وإلا مفيش أساس نقول إنها نشرة تركيز تاني
    if(!/(\d+(?:[.,]\d+)?)\s*(mg|mcg|\u00b5g|g|gm|ml)\b/i.test(srcTxt)) return '';
    const st=String((row&&(row.strength||row.st))||'').toLowerCase();
    // نفس التركيز (مجم/مل) ⇒ مفيش ملاحظة حتى لو حجم الفيال مختلف
    const _c=st.replace(/\s+/g,'');
    let ic=null;
    let _m1=_c.match(/^(\d+(?:[.,]\d+)?)mg\/(\d+(?:[.,]\d+)?)ml$/);
    let _m2=_c.match(/^(\d+(?:[.,]\d+)?)mg\/ml$/);
    if(_m1){ const a=parseFloat(_m1[1].replace(',','.')), b=parseFloat(_m1[2].replace(',','.')); if(b) ic=a/b; }
    else if(_m2){ ic=parseFloat(_m2[1].replace(',','.')); }
    if(ic!=null){
      const sc=[...srcTxt.matchAll(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*ml/g)].map(m=>parseFloat(String(m[1]).replace(',','.')));
      if(sc.some(x=>Math.abs(x-ic)<1e-9)) return '';
    }
    // نفس التركيز مكتوب في سطر المصدر (مع اختلاف gm/g والمسافات) ⇒ مفيش ملاحظة
    const ms=[...st.matchAll(/(\d+(?:[.,]\d+)?)\s*(gm|g|mg|mcg|\u00b5g|iu|%)(?![a-z])/g)];
    if(ms.length && ms.every(m=>{
      const num=String(m[1]).replace(',','.');
      let u=m[2]==='gm'?'g':m[2];
      const uu=(u==='g')?'(g|gm)':(u==='mcg'?'(mcg|\u00b5g|ug)':u);
      return new RegExp('(^|[^0-9.,])'+num.replace('.','\\.')+'\\s*'+uu+'(?![a-z])').test(srcTxt);
    })) return '';
    return '<div class="ds-ref" style="margin-top:8px;">الجرعة دي منقولة من نشرة تركيز تاني لنفس المادة — الفرق في تركيز الفيال مش بيغيّر الجرعة لأنها بالكتلة.</div>';
  }catch(e){ return ''; }
}
// ألفاكالسيدول نقط فموية 2 ميكروجرام/مل — SmPC One-Alpha drops (emc 3843): الرقم + تحويل المل
function dsAlfacalcidolDropsHtml(row){
  try{
    const a=String((row&&row.active)||'').toLowerCase();
    if(a.indexOf('alfacalcidol')<0) return '';
    const f=String((row&&row.form)||'')+' '+String((row&&row.en)||'');
    if(!/نقط|قطرة|drops/i.test(f)) return '';
    const st=String((row&&(row.st||row.strength))||'').toLowerCase();
    if(st.indexOf('2mcg')<0) return '';
    const _m=(DS.mode==='adult');
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة ${_m?'الكبار':'الأطفال'} — Alfacalcidol</div>
      <div class="dg-kv"><span>الفئة</span><b>${_m?'كبار وأطفال فوق 20 كجم':'أطفال أقل من 20 كجم'}</b></div>
      <div class="ds-hint" style="margin-top:8px;font-weight:700;">ملخص عربي: ${_m?'1 ميكروجرام يوميًا = 0.5 مل من النقط (2 ميكروجرام/مل) — محسوب · المسنين 0.5 ميكروجرام = 0.25 مل':'0.05 ميكروجرام/كجم/يوم = 0.025 مل/كجم (2 ميكروجرام/مل) — محسوب'}</div>
      <div class="ds-src" style="margin-top:8px;">الجرعة منقولة حرفيًا من SmPC — One-Alpha 2 micrograms/ml oral drops (emc, UK) · <a href="https://www.medicines.org.uk/emc/product/3843/smpc" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div>
      <div class="ds-quote">${esc('Initial dose for all indications: Adults and children over 20 kg bodyweight: 1 microgram/day. Elderly: 0.5 microgram/day. Children under 20 kg bodyweight: 0.05 microgram/kg/day.')}</div>
      <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة · التحويل للمل محسوب من تركيز النقط</span></div>`;
  }catch(e){ return ''; }
}
// بوابة دائمة (21 ديسمبر): الكارت مايستشهدش بنشرة شكل مختلف عن شكل الصنف — كلمة بكلمة
const DS_FORM_OPP={
  'أقراص':/capsul|suppositor|suspension|syrup|sirop|ampoule|vial|injection|infusion|cream|ointment|sachet|granule/i,
  'كبسولات':/tablet|comprim|suppositor|suspension|syrup|sirop|ampoule|vial|injection|infusion|cream|ointment|sachet/i,
  'معلق':/tablet|comprim|capsul|suppositor|ampoule|vial|injection|infusion|cream|ointment/i,
  'شراب':/tablet|comprim|capsul|suppositor|ampoule|vial|injection|infusion|cream|ointment|sachet/i,
  'أمبولات':/tablet|comprim|capsul|syrup|sirop|cream|ointment|suppositor|sachet/i,
  'فيال':/tablet|comprim|capsul|syrup|sirop|cream|ointment|suppositor|sachet/i,
  'لبوس':/tablet|comprim|capsul|suspension|syrup|sirop|ampoule|vial|cream|ointment/i,
  'تحاميل':/tablet|comprim|capsul|suspension|syrup|sirop|ampoule|vial|cream|ointment/i,
  'أكياس':/tablet|comprim|capsul|suppositor|ampoule|vial|cream|ointment/i,
  'نقط':/tablet|comprim|capsul|suppositor|syrup|sirop|cream|ointment|sachet|granule/i
};
function dsFormWordClash(row, h){
  try{
    const form=String(row&&row.form||'').trim();
    const opp=DS_FORM_OPP[form]; if(!opp) return false;
    const m=String(h).match(/class="ds-src"[^>]*>([\s\S]*?)<\/div>/); if(!m) return false;
    const src=m[1].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
    if(!/SmPC|smPC|RCP|ملصق|DailyMed|emc|ANSM|HPRA|FDA|WHO|ملخص/i.test(src)) return false;
    return opp.test(src);
  }catch(e){ return false; }
}
function dsSrcFormClash(row, h){
  try{
    const fam=dsFamOf(row);
    if(fam==='other') return false;
    const nm=(String(row&&row.form||'')+' '+String(row&&row.en||'')).toLowerCase();
    const m=String(h).match(/class="ds-src"[^>]*>([\s\S]*?)<\/div>/);
    if(!m) return false;
    const src=m[1].replace(/<[^>]+>/g,' ').toLowerCase().replace(/\s+/g,' ');
    const devs=dsQuoteDevices(src);
    if(devs.size && !dsFamAllowed(fam,nm).some(f=>devs.has(f))) return true;
    // استثناء موثّق (21 ديسمبر): مواد النشرة فيها بتغطي مدى الجرعة اليومية والتركيز مجرد حجم الفيال
    try{
      const _a=String((row&&row.active)||'').toLowerCase();
      const _ok=(window.DS_CONC_OK||{});
      for(const _k of Object.keys(_ok)){ if(new RegExp('(^|[^a-z])'+_k+'([^a-z]|$)').test(_a)) return false; }
    }catch(e){}
    if(dsInjMassOpen(row,h)) return false;
    const concFam=/^(liquid|drops|inj|topical|inhaler|neb)$/.test(fam) || String((row&&row.active)||'').indexOf('+')>=0;
    const st=concFam ? String((row&&row.strength)||(row&&row.st)||'').toLowerCase().replace(/\s+/g,'') : '';
    if(st){
      // تطابق التركيز: صنف مكتوب A mg/B ml يقابل مصدر مكتوب C mg/ml لو A/B = C
      try{
        const im=st.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*(\d+(?:[.,]\d+)?)\s*ml/);
        const sm=src.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*ml/);
        // كتلة الفيال (مجم أو ميكروجرام) = تركيز النشرة × 1 مل ⇒ نفس التركيز (B12 depot 1000 ميكروجرام مقابل 1 مجم/مل)
        if(!im && sm && /^(inj)$/.test(fam) && st.indexOf('/')<0){
          const mm=st.match(/^(\d+(?:[.,]\d+)?)\s*(mg|mcg|\u00b5g|gm|g)$/);
          if(mm){
            let a=parseFloat(String(mm[1]).replace(',','.')); const uu=mm[2];
            if(uu==='mcg'||uu==='\u00b5g') a=a/1000; else if(uu==='g'||uu==='gm') a=a*1000;
            const c=parseFloat(String(sm[1]).replace(',','.'));
            if(Math.abs(a-c)<1e-9) return false;
          }
        }
        if(im && sm){ const a=parseFloat(String(im[1]).replace(',','.')), b=parseFloat(String(im[2]).replace(',','.')), c=parseFloat(String(sm[1]).replace(',','.'));
          if(b && Math.abs(a/b-c)<1e-9) return false; }
      }catch(e){}
      const nums=(src.match(/(\d+(?:[.,]\d+)?)\s*(mg|mcg|µg|g|ml|iu|%)/g)||[]).map(x=>x.replace(/\s+/g,''));
      if(nums.length){
        // التركيز = مجم/مل أو مجم/قرص أو نسبة — حجم العلبة (30 جم · 30 مل · 100 مل) مش تركيز
        const isInj=/فيال|أمبول|امبول|vial|amp|inj|حقن/i.test(String(row.form||'')+' '+String(row.en||''));
        const stPairs=[];
        const re2=/(\d+(?:[.,]\d+)?)\s*(mg|mcg|µg|gm|g|ml|iu|%)?/g; let m2;
        while((m2=re2.exec(st))){
          const v=parseFloat(String(m2[1]).replace(',','.')); const u=(m2[2]||'').toLowerCase();
          if(u==='ml') continue;                                   // حجم مش تركيز
          if((u==='g'||u==='gm') && v>=5 && !isInj) continue;      // حجم علبة (30 جم كريم)
          if(!u) continue;                                         // رقم من غير وحدة ⇒ مش مثبت إنه تركيز
          stPairs.push(String(m2[1]).replace(/[.,]/,'.'));
        }
        if(stPairs.length && !nums.some(n=>stPairs.some(sn=>n.indexOf(sn)===0))) return true;
      }
    }
    return false;
  }catch(e){ return false; }
}
function dsQuoteNoRoute(row, h){
  try{
    const parts=String(h).match(/class="ds-quote"[^>]*>([\s\S]*?)<\/div>/g);
    if(!parts) return false;
    const txt=parts.map(x=>x.replace(/<[^>]+>/g,' ')).join(' ').toLowerCase().replace(/\s+/g,' ');
    if(!txt.trim()) return false;
    return dsQuoteDevices(txt).size===0;
  }catch(e){ return false; }
}
function dsQuoteFamClash(row, h){
  try{
    const parts=String(h).match(/class="ds-quote"[^>]*>([\s\S]*?)<\/div>/g);
    if(!parts) return false;
    return dsQuoteTextClash(row, parts.map(x=>x.replace(/<[^>]+>/g,' ')).join(' '));
  }catch(e){ return false; }
}
// سطر تحويل الوحدات: لما تركيز الصنف بوحدة والمصدر بوحدة تانية (ميكروجرام/مجم)
// فرق القوة: جرعة المرجع أعلى بكتير من قوة الصنف (مثال فوليك 400 ميكروجرام والمصدر 5 مجم)
function dsStrengthGapNote(row, h){
  try{
    const fam=dsFamOf(row);
    if(fam!=='oral') return '';
    const st=String((row&&(row.strength||row.st))||'').toLowerCase();
    const m=st.match(/(\d+(?:[.,]\d+)?)\s*(mcg|\u00b5g|ميكروجرام|mg|مجم)/);
    if(!m) return '';
    let unitMg=1; let v=parseFloat(String(m[1]).replace(',','.'));
    const u=m[2];
    // قرار سعيد 02:38: السطر لحالة فرق الوحدة بس — الصنف بالميكروجرام والمرجع بالمجم.
    // تصعيد الجرعة بنفس الوحدة (10 مجم قرص والمرجع 50 مجم) مش تناقض ومش محتاج سطر.
    if(!(u==='mcg'||u==='\u00b5g'||u==='ميكروجرام')) return '';
    unitMg=0.001;
    const itemMg=v*unitMg;
    if(!itemMg) return '';
    const txt=String(h).replace(/<div class="ds-src"[\s\S]*?<\/div>/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
    // أول جرعة مفردة مرتبطة بتكرار — مش مجموع اليوم
    const re=/(\d+(?:[.,]\d+)?)\s*(mg|مجم)\b/gi; let d, best=0;
    while((d=re.exec(txt))){
      const after=txt.slice(d.index+d[0].length, d.index+d[0].length+30);
      if(!/(once|twice|daily|every|per day|a day|q\s?\d|يوم|كل|جرعة)/i.test(after)) continue;
      // الرقم لازم يكون جرعة للمادة دي — مش احتياج مادة تانية مذكورة في نفس النص (كالسيوم، حديد…)
      const before=txt.slice(Math.max(0,d.index-90), d.index);
      if(/calcium|magnesium|iron|ferrous|phosphate|sodium|potassium|zinc|protein|fibre|fiber|كالسيوم|ماغنسيوم|حديد|فوسفات|صوديوم|بوتاسيوم|زنك/i.test(before)) continue;
      best=parseFloat(String(d[1]).replace(',','.')); break;
    }
    if(!best) return '';
    const ratio=best/itemMg;
    if(ratio<5) return '';
    const itemTxt=(itemMg>=1? (Math.round(itemMg*100)/100)+' مجم' : (Math.round(itemMg*100000)/100)+' ميكروجرام');
    return '<div class="ds-ref" style="margin-top:8px;">جرعة المرجع '+best+' مجم — أعلى من قوة الصنف ('+esc(itemTxt)+'). راجع النشرة قبل الصرف.</div>';
  }catch(e){ return ''; }
}
function dsUnitEquivNote(row, h){
  try{
    const st=String((row&&(row.strength||row.st))||'').toLowerCase();
    if(!/(mcg|\u00b5g|ميكروجرام)/.test(st)) return '';
    // نص الكارت كله بدون سطر المصدر (الاقتباس ممكن يتقطع عند أول div جوه الكارت)
    const qs=String(h).replace(/<div class="ds-src"[\s\S]*?<\/div>/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').toLowerCase();
    const src=String((String(h).match(/class="ds-src"[^>]*>([\s\S]*?)<\/div>/)||[])[1]||'').toLowerCase();
    // أي معامل صحيح (×1000 أو ÷1000): جرعة مجم في النص لنفس المادة، مش تركيب ولا مادة تانية
    const mm=st.match(/(\d+(?:[.,]\d+)?)\s*(mcg|\u00b5g|ميكروجرام)/);
    if(!mm) return '';
    const mcgVal=parseFloat(String(mm[1]).replace(',','.'));
    const others=/(calcium|elemental|iron|magnesium|potassium|sodium|zinc|phosph|folic|vitamin [a-z]|الكالسيوم|الحديد|الماغنسيوم|الزنك)/i;
    const re=/(\d+(?:[.,]\d+)?)\s*(?:mg\b|مجم|ملجم)/gi;
    const freq=/(once|twice|three times|daily|every|per day|a day|q\s?\d|يوم|أسبوع|شهر|كل|جرعة)/i;
    let m2, ok=false;
    while((m2=re.exec(qs))){
      const mgVal=parseFloat(String(m2[1]).replace(',','.'));
      const before=qs.slice(Math.max(0,m2.index-30), m2.index);
      if(others.test(before)) continue;                       // جرعة مادة تانية في نفس الجملة
      const after=qs.slice(m2.index+m2[0].length, m2.index+m2[0].length+30);
      if(!freq.test(after)) continue;                          // الرقم مش جرعة
      const ratio=mcgVal/mgVal;
      if(Math.abs(ratio-1000)<1e-6 || Math.abs(ratio-1)<1e-6){ ok=true; break; }
    }
    if(!ok) return '';
    return '<div class="ds-ref" style="margin-top:8px;">تحويل الوحدات: 1000 ميكروجرام = 1 مجم — الجرعة في المصدر مكتوبة بالمجم والصنف ده بالميكروجرام.</div>';
  }catch(e){ return ''; }
}
// بوابة المسار: صنف فموي/موضعي ونص الاقتباس بيقول إن الجرعة بالحقن ⇒ تحت المراجعة
function dsStripInjQuotes(row, h){
  try{
    if(!h) return h;
    if(true) return h;   // v379: النص بيتخفي بس في كارت «تحت المراجعة»، مش على الكارت المفتوح
    const f=String(row&&row.form||'')+' '+String(row&&row.en||'');
    if(/فيال|أمبول|امبول|vial|ampoule|inject|حقن|i\.v|i\.m|infusion/i.test(f)) return h;
    const BAD=/(intramuscular|intravenous|subcutaneous|for injection|injectable|infusion|\bIV\b|\bIM\b|i\.v\.|i\.m\.)/;
    return String(h).replace(/<div class="ds-quote"[^>]*>[\s\S]*?<\/div>/g, m=> BAD.test(m.replace(/<[^>]+>/g,' ')) ? '' : m);
  }catch(e){ return h; }
}
function dsRouteGate(row, h){
  try{
    const fam=dsFamOf(row);
    if(!/^(oral|liquid|sachet|topical|supp)$/.test(fam)) return '';
    // المقتطف الظاهر بس (قبل «عرض النص الكامل») — مش كل نص الكارت
    let t=String(h).split('عرض النص الكامل')[0];
    t=t.replace(/<div class="ds-src"[\s\S]*?<\/div>/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
    const inj=/(intramuscular|intravenous|subcutaneous|for injection|injectable|infusion|\bvial\b|ampoule)/i.test(t);
    const oral=/(by mouth|orally|\boral\b|عن طريق الفم|فموي)/i.test(t);
    // جرعة حقن فيها رقم على شكل سائل (شراب/معلق/نقط) = النص مش بتاع الشكل ده، حتى لو كلمة oral موجودة في اسم الصنف
    const injDose=/(intravenous|intramuscular|subcutaneous|\bIV\b|\bIM\b|i\.v\.|i\.m\.)[^.]{0,60}?\d/i.test(t);
    const oralPhrase=/(by mouth|orally|given orally|عن طريق الفم)/i.test(t);
    // قاعدة الأب: الكارت اللي «تحت المراجعة» مايعرضش أي نص منقول — ولو النص فيه جرعة حقن على شكل مش حقن يتقفل بسبب المسار
    if(injDose && /تحت المراجعة/.test(t)) return dsUnderReviewCard(row,'المرجع فيه جرعة حقن (عضل/وريد) على شكل مش حقن — النص مش بيتعرض. راجع نشرة الشكل ده.',null);
    if(!inj) return '';
    if(oral) return '';                       // المسار الفموي موجود ⇒ الكارت يتفتح
    return dsUnderReviewCard(row,'المرجع فيه جرعة حقن بس (عضل/وريد) — مفيش جرعة فموية مؤكدة للشكل '+(DS_FAM_AR[fam]||fam)+'. راجع نشرة الشكل ده.',null);
  }catch(e){ return ''; }
}
function dsVialCountLine(row, h){
  try{
    const form=String(row.form||'')+' '+String(row.en||'');
    if(!/فيال|أمبول|امبول|vial|amp|inj|حقن/i.test(form)) return '';
    const st=String((row&&(row.strength||row.st))||'');
    const vm=st.match(/(\d+(?:[.,]\d+)?)\s*(mg|mcg|gm|g)\b/i);
    if(!vm) return '';
    const v=parseFloat(String(vm[1]).replace(',','.'));
    const u=vm[2].toLowerCase();
    const vialMg=(u==='g'||u==='gm')? v*1000 : (u==='mcg'? v/1000 : v);
    if(!vialMg || vialMg<=0) return '';
    let body=String(h).replace(/<div class="ds-quote"[\s\S]*?<\/div>/g,' ').replace(/<div class="ds-src"[\s\S]*?<\/div>/g,' ');
    body=body.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
    const bigs=body;
    const byWeight=/كجم|كغ|\bkg\b/i.test(bigs) || /مجم\s*\/\s*كجم|mg\s*\/\s*kg/i.test(body);
    const doses=[];
    const dre=/(\d+(?:[.,]\d+)?)\s*(?:–|-|لـ|to)?\s*(\d+(?:[.,]\d+)?)?\s*(مجم|جم|gm|mg|g)(?![a-z])/g; let d;
    while((d=dre.exec(bigs))){
      const conv=(x,uu)=>{ uu=uu.toLowerCase(); return (uu==='جم'||uu==='gm'||uu==='g')? x*1000 : x; };
      const a=parseFloat(String(d[1]).replace(',','.'));
      const b=d[2]?parseFloat(String(d[2]).replace(',','.')):null;
      const uu=d[3];
      const aMg=conv(a,uu), bMg=b?conv(b,uu):null;
      if(aMg>=vialMg/2) doses.push(aMg);
      if(bMg && bMg>=vialMg/2) doses.push(bMg);
      if(doses.length>=4) break;
    }
    const uniq=[...new Set(doses)].sort((x,y)=>x-y).slice(0,3);
    const fmt=mg=> mg>=1000? (Math.round(mg/100)/10)+' جم' : mg+' مجم';
    const vialTxt= vialMg>=1000? (Math.round(vialMg/100)/10)+' جم' : vialMg+' مجم';
    if(!uniq.length){
      if(byWeight) return `<div class="ds-ref" style="margin-top:8px;">عدد الوحدات — الفيال ${esc(vialTxt)}: الجرعة بالوزن (مجم/كجم)، فعدد الفيالات بيتحدد حسب وزن المريض.</div>`;
      return '';
    }
    const parts=uniq.map(mg=>{ const n=mg/vialMg; const ns=(Math.round(n*100)/100);
      const txt= ns===0.5? 'نص فيال' : (ns===0.25? 'ربع فيال' : (ns===0.75? 'تلات تربع فيال' : ns+' فيال'));
      return fmt(mg)+' = '+txt; });
    return `<div class="ds-ref" style="margin-top:8px;">عدد الوحدات — الفيال ${esc(vialTxt)} (محسوب من الجرعة ÷ تركيز الفيال): ${esc(parts.join(' · '))}.</div>`;
  }catch(e){ return ''; }
}
function dsERWord(txt){
  try{
    const t=String(txt||'').toLowerCase();
    if(/(^|[^a-z])(s\.?-?\s?r|e\.?-?\s?r|x\.?-?\s?r|x\.?-?\s?l|c\.?-?\s?r|o\.?-?\s?d|m\.?-?\s?r)(\b|\.)/i.test(t)) return true;
    if(/retard|prolonged|extended|ext\.?\s?rel|exten\.?|dual release|chrono|modified[\s\-]*release|slow release|24\s*h|(^|[^a-z])l\.?a\.?([^a-z]|$)|ممتد|طويل المفعول|معدل الإفراج|معدّل الإفراج|بطيء الإفراج/i.test(t)) return true;
    return false;
  }catch(e){ return false; }
}
function dsEzSimvaCard(row){try{
  const a=String(row&&row.active||'').toLowerCase();
  if(!/ezetimibe/.test(a)||!/simvastatin/.test(a)) return '';
  if(String(DS.mode)!=='child') return '';
  const url='https://www.medicines.org.uk/emc/product/3872/smpc';
  const q1='Adolescents ≥ 10 years (pubertal status: boys Tanner Stage II and above and girls who are at least one year post-menarche): The clinical experience in paediatric and adolescent patients (aged 10-17 years old) is limited. The recommended usual starting dose is 10/10 mg once a day in the evening. The recommended dosing range is 10/10 to a maximum of 10/40 mg/day';
  const q2='Children < 10 years: INEGY is not recommended for use in children below age 10 due to insufficient data on safety and efficacy';
  const src=`<div class="ds-src">منقولة حرفيًا من SmPC Inegy (إيزيتيميب/سيمفاستاتين) · <a href="${url}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  let ay=null; try{ const v=parseFloat(DS.age); if(v>0) ay=(DS.ageUnit==='month')? v/12 : v; }catch(e){}
  if(ay!==null && ay<10){
    return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;"><span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">غير مناسب لهذا السن</span></div>
     <div class="empty-state">INEGY مش موصى به للأطفال أقل من 10 سنين — مفيش بيانات كفاية عن الأمان والفاعلية تحت السن ده.</div>
     <div class="ds-quote" style="margin-top:8px;">${esc(q2)}</div>
     <div class="ds-ref">مفيش رقم بيتعرض للسن ده — راجع الطبيب.</div>
     ${src}`;
  }
  return `<div class="ds-dose-big" style="font-size:17px;">جرعة المراهقين (10 سنين وأكبر)</div>
    <div class="ds-dose-big">10/10 مجم مرة يوميًا مساءً</div>
    <div class="dg-kv"><span>المدى</span><b>من 10/10 لحد 10/40 مجم/يوم</b></div>
    <div class="ds-hint">${ay===null? 'اكتب السن فوق عشان نتأكد إنه 10 سنين وأكبر. ' : ''}أقل من 10 سنين: غير مناسب لهذا السن (INEGY مش موصى به تحت 10 سنين).</div>
    <div class="ds-quote" style="margin-top:8px;">${esc(q1)}</div>
    ${src}`;
}catch(e){return '';}}

// ===== سيتيكولين: تركيز مش موجود في أي نشرة رسمية =====
// ===== dexibuprofen 400 مجم أقراص — SmPC (emc, UK) =====
window.DS_DEXIBU={big:'600–900 مجم/يوم مقسومة على 3 جرعات',
 age:'الكبار — أقصى جرعة واحدة 400 مجم · أقصى جرعة يومية 1200 مجم',
 note:'قرص 400 مجم — الأطفال 8–12 سنة محتاجين 100 مجم (نص قرص 200 مجم) · أقل من 8 سنين: الأقراص مش مناسبة.',
 quote:'The maximum single dose is 400 mg, the maximum daily dose is 1200 mg dexibuprofen. … Osteoarthritis/arthrosis and rheumatoid arthritis The recommended dose is 600 to 900 mg dexibuprofen daily, divided in up to three single doses. The dose may be increased up to 1200 mg dexibuprofen per day in patients with acute conditions. … Mild to moderate pain The recommended dose is 600 mg dexibuprofen daily, divided in up to three single doses.',
 quote2:'Dexibuprofen film-coated tablets are not suitable for children up to 8 years of age. … Children from 8 - 12 years: 100 mg dexibuprofen (1/2 film-coated tablet dexibuprofen 200 mg) 1 to 3 times daily. Adolescents from 12 to 18 years: 200 mg dexibuprofen 1 to 3 times daily (1 film-coated tablet dexibuprofen 200 mg or ½ film-coated tablet dexibuprofen 400 mg). There should be an interval of 4 to 6 hours between doses.',
 src:'SmPC — Dexibuprofen 400 mg Film-coated Tablets (emc, UK)',url:'https://www.medicines.org.uk/emc/product/14357/smpc'};
function dsDexibuHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])dexibuprofen([^a-z]|$)/.test(a)) return '';
 const fam=dsItemFamily(row); if(fam!=='oral') return '';
 const st=(String(row&&row.st||'')+' '+String(row&&row.en||'')).toLowerCase();
 if(!/(^|[^0-9])400\s*(mg|مجم)/.test(st)) return '';
 const C=window.DS_DEXIBU;
 if(DS.mode==='child'){
  return `<div class="ds-dose-big" data-dsband="1" style="font-size:17px;">جرعة الأطفال — ديكسيبوبروفين 400 مجم</div>
   <div class="dg-kv"><span>12–18 سنة</span><b>200 مجم (نص قرص 400) 1–3 مرات يوميًا</b></div>
   <div class="dg-kv"><span>8–12 سنة</span><b>100 مجم 1–3 مرات يوميًا — نص قرص 200 مجم (مش من قرص 400)</b></div>
   <div class="dg-kv"><span>أقل من 8 سنين</span><b>الأقراص مش مناسبة — راجع الطبيب</b></div>
   <div class="ds-hint">بين الجرعات 4–6 ساعات · الدراسات في الأطفال محدودة، فالاستخدام لفترة قصيرة وبأقل جرعة فعّالة.</div>
   <div class="ds-quote" style="margin-top:8px;">${esc(C.quote2)}</div>
   <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== كيتوبروفين 150 مجم أقراص عادية: كل النشرات المتاحة 150 مجم ممتدة الإفراج =====
function dsKeto150Reason(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])ketoprofen([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')+' '+String(row&&row.form||'')).toLowerCase();
 if(!/(^|[^0-9])150\s*(mg|مجم)/.test(nm)) return '';
 if(/s\.?r|\bxr\b|\bla\b|l\.a\.|retard|prolonged|extended|slow release|ممتد|مؤجل/.test(nm)){
  return dsUnderReviewCard(row,'كيتوبروفين 150 مجم ممتد الإفراج — المرجع اللي عندنا بيغطي 50 و75 مجم إفراج فوري و200 مجم ممتد (Oruvail)، ومفيش نشرة 150 مجم ممتد. محتاج نشرة بنفس التركيز والشكل.',null);
 }
 return dsUnderReviewCard(row,'أقراص كيتوبروفين 150 مجم — كل النشرات الرسمية المتاحة بتركيز 150 مجم ممتدة الإفراج، والصنف ده مش مكتوب عليه إنه ممتد. محتاج نشرة بنفس الشكل قبل أي رقم.',null);
}catch(e){ return ''; }}
// ===== ديكسكيتوبروفين 25 مجم أكياس — SmPC Keral granules (HPRA) =====
window.DS_DEXKETO={big:'25 مجم كل 8 ساعات — والسقف 75 مجم في اليوم',
 age:'الكبار — المسنين والضعف الكبدي: ابدأ بـ50 مجم/يوم كحد أقصى',
 note:'للاستخدام قصير المدى لحد ما الأعراض تهدأ · أقل جرعة فعّالة لأقصر مدة.',
 quote:'Adults According to the nature and severity of pain, the recommended dosage is 25 mg every 8 hours. The total daily dose should not exceed 75 mg.',
 quote2:'In elderly patients it is recommended to start the therapy at the lower end of the dosage range (50 mg total daily dose).',
 src:'SmPC — Keral 25mg granules for oral solution (dexketoprofen) (HPRA, أيرلندا)',url:'https://assets.hpra.ie/products/Human/22402/Licence_PA0865-002-005_21052026121745.pdf'};
function dsDexketoHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])dexketoprofen([^a-z]|$)/.test(a)) return '';
 const fam=dsItemFamily(row); if(fam!=='sachet' && fam!=='oral') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase();
 if(!/(^|[^0-9])25\s*(mg|مجم)/.test(nm)) return '';
 const C=window.DS_DEXKETO;
 if(DS.mode==='child') return dsUnderReviewCard(row,'ديكسكيتوبروفين — مفيش جرعة أطفال منشورة في المرجع اللي عندنا (النشرة للكبار). راجع الطبيب.',null);
 return `<div class="ds-dose-big" data-dsband="1" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== ديكلوفيناك بوتاسيوم 50 مجم أقراص — SmPC Voltarol Rapid (emc) =====
window.DS_DICLOK={big:'100–150 مجم/يوم مقسومة على 2–3 جرعات',
 age:'الكبار — الحالات الأخف: 75–100 مجم/يوم · فوق 14 سنة: 75–100 مجم/يوم',
 note:'الصداع النصفي: 50 مجم أول ما تبدأ الأعراض، وجرعة تانية 50 مجم بعد ساعتين لو لزم · السقف 200 مجم/يوم.',
 quote:'The recommended daily dose is 100-150mg in two or three divided doses. For milder cases, 75-100 mg daily in two or three divided doses is usually sufficient. In migraine an initial dose of 50 mg should be taken at the first signs of an impending attack. In cases where relief 2 hours after the first dose is not sufficient, a further dose of 50 mg may be taken. If needed, further doses of 50 mg may be taken at intervals of 4-6 hours, not exceeding a total dose of 200 mg per day.',
 quote2:'For children over 14 years of age, the recommended daily dose is 75-100 mg in two or three divided doses.',
 src:'SmPC — Voltarol Rapid 50 mg Tablets (diclofenac potassium) (emc, UK)',url:'https://www.medicines.org.uk/emc/product/4333/smpc'};
function dsDicloKHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(!/(^|[^a-z])diclofenac\s+potassium([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase();
 if(/depocap|retard|prolonged|extended|\bsr\b|\bxr\b|ممتد/.test(nm)) return dsUnderReviewCard(row,'ديكلوفيناك بوتاسيوم ممتد الإفراج (Depocaps) — النشرة الرسمية اللي عندنا أقراص 50 مجم إفراج فوري، ومحتاجين نشرة بنفس الشكل الممتد قبل أي رقم.',null);
 const C=window.DS_DICLOK;
 if(/(^|[^0-9])50\s*(mg|مجم)/.test(nm)){
  if(DS.mode==='child') return dsUnderReviewCard(row,'ديكلوفيناك بوتاسيوم 50 مجم — النشرة فيها جرعة للمراهقين فوق 14 سنة بس (75–100 مجم/يوم). اكتب السن في تبويب الأطفال أو راجع الطبيب.',null);
  return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
   <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
   <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
   <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 if(/(^|[^0-9])25\s*(mg|مجم)/.test(nm)) return dsUnderReviewCard(row,'ديكلوفيناك بوتاسيوم 25 مجم — النشرة الرسمية اللي عندنا بتركيز 50 مجم، ومحتاجين نشرة بنفس التركيز قبل أي رقم.',null);
 return '';
}catch(e){return '';}}
// ===== كيتوبروفين شراب 1 مجم/مل (أطفال) — RCP TOPREC (ANSM, فرنسا) =====
window.DS_KETO_SYRUP={big:'0,5 مجم/كجم للجرعة — 3 لـ4 مرات في اليوم',
 age:'الأطفال والرضّع — والسقف 2 مجم/كجم/يوم',
 note:'بين الجرعات 4 ساعات على الأقل · مدة العلاج عادة 2–3 أيام · استخدم السرنجة المعيارية اللي في العلبة بالكيلوجرام.',
 quote:'La posologie usuelle est de 0,5 mg/kg/prise, 3 à 4 fois par jour, sans dépasser 2 mg/kg/jour. … Les prises doivent être espacées par un intervalle minimum de 4 heures. La durée du traitement est habituellement de 2 à 3 jours.',
 src:'RCP — TOPREC 1 mg/ml ENFANTS ET NOURRISSONS, sirop (kétoprofène) (ANSM, فرنسا)',url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0375077.htm'};
function dsKetoSyrupHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])ketoprofen([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='liquid') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase().replace(/\s+/g,' ');
 const per5=nm.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*5\s*ml/);
 const per1=nm.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*ml/);
 let mgml=null;
 if(per5) mgml=parseFloat(per5[1].replace(',','.'))/5; else if(per1) mgml=parseFloat(per1[1].replace(',','.'));
 if(mgml===null) return '';
 if(mgml!==1) return dsUnderReviewCard(row,'النشرة الرسمية اللي عندنا لكيتوبروفين شراب تركيزها 1 مجم/مل، والصنف ده تركيزه مختلف — محتاجين نشرة بنفس التركيز قبل أي رقم.',null);
 const C=window.DS_KETO_SYRUP;
 return `<div class="ds-dose-big" data-dsband="1" style="font-size:17px;">جرعة الأطفال (شراب 1 مجم/مل)</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-ref">ملخص عربي: 0,5 مجم لكل كجم في الجرعة الواحدة، 3–4 مرات يوميًا، وبحد أقصى 2 مجم/كجم/يوم.</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== كيتورولاك أمبول: كارت الأقراص مش بيغطي جرعة الحقن =====
function dsKetorolacInjReason(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])ketorolac([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='inj') return '';
 return dsUnderReviewCard(row,'كيتورولاك أمبول — الكارت اللي عندنا للأقراص 10 مجم (سقف 40 مجم/يوم)، وجرعة الحقن الوريدي/العضلي ليها سقف مختلف (120 مجم/يوم للكبار وأقل للمسنين والكلى). محتاجين نص ملصق الحقن كامل قبل أي رقم.',null);
}catch(e){ return ''; }}
// ===== أسيتيل سيستين 200 مجم أكياس — SmPC (emc, UK) =====
window.DS_ACC200={big:'200 مجم (كيس) 3 مرات يوميًا',
 age:'الكبار والمراهقين فوق 12 سنة — السقف 600 مجم/يوم',
 note:'افتح الكيس في كوب فيه 150 مل مية وقلّب لحد ما يذوب (خلال 5 دقايق) واشرب الخليط كله · شرب مية كتير بيزود مفعول المذيب.',
 quote:'Adults and adolescents over the age of 12 years: 200 mg (1 sachet) 3 times a day. Maximum recommended daily dose 600 mg/day. … Children under 12 years old: Children under 12 years of age cannot take this medicine. There are other presentations more suitable for this population.',
 src:'SmPC — Acetylcysteine 200mg Powder for oral solution (emc, UK)',url:'https://www.medicines.org.uk/emc/product/13029/smpc'};
function dsAcetylcysHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])(acetylcysteine|n-acetylcysteine)([^a-z]|$)/.test(a)) return '';
 const fam=dsItemFamily(row); if(fam!=='sachet') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase();
 if(!/(^|[^0-9])200\s*(mg|مجم)/.test(nm)) return '';
 if(/(^|[^0-9])600\s*(mg|مجم)/.test(nm)) return '';
 const C=window.DS_ACC200;
 if(DS.mode==='child'){
   return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;"><span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">غير مناسب لهذا السن</span></div>
    <div class="empty-state">الكيس 200 مجم مش مخصص للأطفال أقل من 12 سنة — النشرة بتقول إن الأطفال تحت 12 سنة ماياخدوش الدواء ده وفيه أشكال تانية أنسب ليهم.</div>
    <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
    <div class="ds-src">منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== إيردوستين 300 مجم كبسولات — SmPC Erdotin (emc, UK) =====
window.DS_ERDOSTEINE={big:'300 مجم مرتين يوميًا — لمدة 10 أيام كحد أقصى',
 age:'الكبار فوق 18 سنة والمسنين',
 note:'الكبسولة تتاخد كاملة مع كوباية مية · في ضعف الكبد الخفيف: ماتعديش 300 مجم في اليوم.',
 quote:'Elderly and adults above 18 years: 300 mg twice daily for maximum 10 days. The capsules must be swallowed whole with a glass of water.',
 src:'SmPC — Erdotin 300mg capsules (erdosteine) (emc, UK)',url:'https://www.medicines.org.uk/emc/product/287/smpc'};
function dsErdosteineHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])erdosteine([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase();
 if(!/(^|[^0-9])300\s*(mg|مجم)/.test(nm)) return '';
 const C=window.DS_ERDOSTEINE;
 if(DS.mode==='child'){
   return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;"><span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">غير مناسب لهذا السن</span></div>
    <div class="empty-state">كبسولة إيردوستين 300 مجم مخصصة للكبار فوق 18 سنة — النشرة مالهاش جرعة أطفال، والاستخدام تحت 18 سنة مش موصى به.</div>
    <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
    <div class="ds-src">منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== كاربو سيستين 375 مجم كبسولات — SmPC (emc, UK) =====
window.DS_CARBO375={big:'كبداية 2250 مجم/يوم مقسومة (2 كبسولة 3 مرات) — تنزل لـ1500 مجم/يوم (كبسولة 4 مرات)',
 age:'الكبار والمسنين',
 note:'الجرعة بتقل لما النتيجة تبقى مُرضية · الكبسولات مش مخصصة للأطفال — للأطفال الشراب بجرعة 20 مجم/كجم/يوم.',
 quote:'Adults including the elderly: Dosage is based upon an initial daily dosage of 2250mg Carbocisteine in divided doses, reducing to 1500mg daily in divided doses when a satisfactory response is obtained e.g. two capsules three times a day reducing to one capsule four times a day.',
 quote2:'This formulation is not recommended for children. It is recommended that syrup formulation of this drug be administered at a normal daily dose of 20 mg/kg body weight in divided doses.',
 src:'SmPC — Carbocisteine 375 mg Capsules (emc, UK)',url:'https://www.medicines.org.uk/emc/product/11813/smpc'};
function dsCarboHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])(carbocisteine|carbocysteine)([^a-z]|$)/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase();
 if(!/(^|[^0-9])375\s*(mg|مجم)/.test(nm)) return '';
 const C=window.DS_CARBO375;
 if(DS.mode==='child'){
   return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;"><span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">غير مناسب لهذا السن</span></div>
    <div class="empty-state">كبسولة كاربو سيستين 375 مجم مش مخصصة للأطفال — النشرة بتقول استخدم الشراب بجرعة 20 مجم/كجم/يوم مقسومة.</div>
    <div class="ds-quote" style="margin-top:8px;">${esc(C.quote2)}</div>
    <div class="ds-src">منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== كلوبيراستين 10 مجم أقراص — RCP SEKI (AIFA, إيطاليا) =====
window.DS_CLOPERASTINE={big:'قرص صباحًا + قرص بعد الضهر + قرصين قبل النوم',
 age:'الكبار',
 note:'الأقراص تتاخد بين الوجبات · الأطفال ليهم أقراص مضغ 4,4 مجم — القرص 10 مجم ده شكل الكبار.',
 quote:'ADULTI: Compresse rivestite: 2 compresse la sera al momento di coricarsi; 1 compressa al mattino, 1 compressa il pomeriggio, preferibilmente fra i pasti.',
 src:'RCP — SEKI 10 mg compresse rivestite (cloperastina cloridrato) (AIFA, إيطاليا)',url:'https://api.aifa.gov.it/aifa-bdf-eif-be/1.0.0/organizzazione/7158/farmaci/24427/stampati?ts=RCP'};
function dsCloperastineHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])cloperastine([^a-z]|$)/.test(a)) return '';
 if(/levocloperastine/.test(a)) return '';
 if(dsItemFamily(row)!=='oral') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase();
 if(!/(^|[^0-9])10\s*(mg|مجم)/.test(nm)) return '';
 const C=window.DS_CLOPERASTINE;
 if(DS.mode==='child'){
   return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;"><span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">غير مناسب لهذا السن</span></div>
    <div class="empty-state">القرص المغلف 10 مجم هو شكل الكبار — النشرة فيها للأطفال أقراص مضغ 4,4 مجم. راجع الطبيب قبل أي استخدام للأطفال.</div>
    <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
    <div class="ds-src">منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== كلوبيراستين شراب 4 مجم/مل (20 مجم/5 مل) — RCP AIFA (إيطاليا) =====
window.DS_CLOP_SYRUP={big:'5 مل 3 مرات في اليوم',
 age:'الكبار — مدة العلاج 7 أيام',
 note:'العلبة فيها كوب معياري 2-3-5 مل · الأطفال: 2–4 سنين 2 مل مرتين · 4–7 سنين 3 مل مرتين · 7–15 سنة 5 مل مرتين · أقل من سنتين ممنوع.',
 quote:'Adulti: 5 ml tre volte al giorno. Bambini: tra 2 e 4 anni: 2 ml due volte al giorno; tra 4 e 7 anni: 3 ml due volte al giorno; tra 7 e 15 anni: 5 ml due volte al giorno. Alla confezione è annesso un misurino tarato da 2-3-5 ml. Durata del trattamento: 7 giorni.',
 quote2:'Per l’assenza di studi nella primissima infanzia, il medicinale è controindicato nei bambini al di sotto dei 2 anni.',
 src:'RCP — cloperastina fendizoato 708 mg/100 ml sospensione orale (pari a cloperastina cloridrato 400 mg/100 ml) (AIFA, إيطاليا)',url:'https://api.aifa.gov.it/aifa-bdf-eif-be/1.0.0/organizzazione/2161/farmaci/34275/stampati?ts=RCP'};
function dsCloperastineSyrupHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])cloperastine([^a-z]|$)/.test(a)) return '';
 if(/levocloperastine/.test(a)) return '';
 if(dsItemFamily(row)!=='liquid') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase().replace(/\s+/g,' ');
 let ok=false;
 if(/20\s*mg\s*\/\s*5\s*ml/.test(nm)) ok=true;
 if(/4\s*mg\s*\/\s*ml/.test(nm)) ok=true;
 if(/708\s*mg\s*\/\s*100\s*ml/.test(nm)) ok=true;
 if(!ok) return '';
 const C=window.DS_CLOP_SYRUP;
 if(DS.mode==='child'){
  return `<div class="ds-dose-big" data-dsband="1" style="font-size:17px;">جرعة الأطفال — شراب 4 مجم/مل</div>
   <div class="dg-kv"><span>2–4 سنين</span><b>2 مل مرتين يوميًا</b></div>
   <div class="dg-kv"><span>4–7 سنين</span><b>3 مل مرتين يوميًا</b></div>
   <div class="dg-kv"><span>7–15 سنة</span><b>5 مل مرتين يوميًا</b></div>
   <div class="dg-kv"><span>أقل من سنتين</span><b>ممنوع — مفيش دراسات</b></div>
   <div class="ds-hint">مدة العلاج 7 أيام · استخدم الكوب المعياري اللي في العلبة.</div>
   <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
   <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 return `<div class="ds-dose-big" data-dsband="1" style="font-size:17px;">جرعة الكبار</div><div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>الفئة العمرية</span><b>${esc(C.age)}</b></div><div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-quote">${esc(C.quote2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
// ===== إيردوستين معلق 175 مجم/5 مل — RCP Erdomed (ANM, رومانيا) =====
window.DS_ERDO_SUSP={big:'10 مل مرتين يوميًا (أكبر من 30 كجم والكبار)',
 age:'حسب الوزن: 15–19 كجم 5 مل مرتين · 20–30 كجم 5 مل 3 مرات · أكبر من 30 كجم والكبار 10 مل مرتين',
 note:'رجّ العبوة قبل كل جرعة · لو بودرة: ضيف مية لحد العلامة على العبوة وارجّ كويس.',
 quote:'Copii cu greutate corporală cuprinsă între 15 şi 19 kg: 5 ml suspensie orală, de 2 ori pe zi. Copii cu greutate corporală cuprinsă între 20 şi 30 kg: 5ml suspensie orală de 3 ori pe zi. Copii cu greutate corporală peste 30 kg şi adulţi: 10 ml suspensie orală de 2 ori pe zi.',
 src:'RCP — Erdomed 175 mg/5ml pulbere pentru suspensie orală (erdosteină) (ANM, رومانيا)',url:'https://www.angelinipharma.ro/media/ocejwlwv/rcp-erdomed-175mg-5ml_28-01-2026.pdf'};
function dsErdosteineSuspHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])erdosteine([^a-z]|$)/.test(a)) return '';
 const fam=dsItemFamily(row); if(fam!=='liquid' && fam!=='sachet') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase().replace(/\s+/g,' ');
 let ok=false;
 if(/175\s*mg\s*\/\s*5\s*ml/.test(nm)) ok=true;
 if(/35\s*mg\s*\/\s*ml/.test(nm)) ok=true;
 if(/3[.,]5\s*g\s*\/\s*100\s*ml/.test(nm)) ok=true;
 if(!ok) return '';
 const C=window.DS_ERDO_SUSP;
 const hdr = (DS.mode==='child') ? 'جرعة الأطفال — معلق 175 مجم/5 مل (بالوزن)' : 'جرعة الكبار';
 return `<div class="ds-dose-big" data-dsband="1" style="font-size:17px;">${esc(hdr)}</div>
  <div class="ds-dose-big">${esc(C.big)}</div>
  <div class="dg-kv"><span>حسب الوزن</span><b>${esc(C.age)}</b></div>
  <div class="ds-hint">${esc(C.note)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-ref">ملخص عربي: 15–19 كجم 5 مل مرتين · 20–30 كجم 5 مل 3 مرات · أكبر من 30 كجم والكبار 10 مل مرتين في اليوم.</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
function dsCiticolineConcReason(row){try{
 const a=String(row&&row.active||'').toLowerCase(); if(a.indexOf('+')>=0) return '';
 if(!/(^|[^a-z])citicoline([^a-z]|$)/.test(a)) return '';
 const fam=dsItemFamily(row); if(fam!=='liquid' && fam!=='drops') return '';
 const nm=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase().replace(/\s+/g,' ');
 let mgml=null;
 const per5=nm.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*5\s*ml/); const per2=nm.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*2\s*ml/);
 const per1=nm.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*ml/); const pct=nm.match(/(\d+(?:[.,]\d+)?)\s*%/);
 if(per5) mgml=parseFloat(per5[1].replace(',','.'))/5;
 else if(per2) mgml=parseFloat(per2[1].replace(',','.'))/2;
 else if(per1) mgml=parseFloat(per1[1].replace(',','.'));
 else if(pct) mgml=parseFloat(pct[1].replace(',','.'))*10;
 if(mgml===null || mgml===100) return '';
 return dsUnderReviewCard(row,'مفيش نشرة رسمية بالتركيز ده — التركيزات المنشورة لسيتيكولين فموي سائل 100 مجم/مل بس، والصنف ده تركيزه مختلف. مفيش رقم بيتعرض لحد ما نلاقي نشرة بنفس التركيز.',null);
}catch(e){ return ''; }}
function dsChildAdultOnlyGuard(row, html){
 try{
  if(String(DS.mode)!=='child') return html;
  try{ const _ez=dsEzSimvaCard(row); if(_ez) return _ez; }catch(e){}
  const h=String(html||'');
  if(!h || h.indexOf('تحت المراجعة')>=0) return html;
  const t=h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  if(/اكتب السن|اكتب الوزن|أدخل السن|أدخل الوزن/.test(t)) return html;
  const fm=String(row&&row.form||'')+' '+String(row&&row.en||'')+' '+String(row&&row.ar||'');
  if(/كريم|مرهم|جل|لوشن|دهان|cream|ointment|gel|lotion|قطرة عين|قطرة أذن|نقط عين|نقط أذن|eye drop|ear drop|ophth|otic|موضعي|topical|\beye\b|\bear\b/i.test(fm)) return html;
  const DOSE=/((مجم|mg|مل|ml|ميكروجرام|mcg|وحدة|iu)[^.]{0,50}(يوميًا|يوميا|مرة|مرات|ساعة|ساعات|daily|every|times))|((يوميًا|يوميا|مرة|مرات|ساعة|ساعات|daily|every|times)[^.]{0,50}(مجم|mg|مل|ml|ميكروجرام|mcg|وحدة|iu))/i;
  if(!DOSE.test(t)) return html;
  if(/سنة|سنوات|سنه|شهر|أشهر|اشهر|كجم|وزن|عمر|year|month|weight|أطفال|اطفال|children|paediatric|pediatric/i.test(t)) return html;
  return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;"><span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">غير مناسب لهذا السن</span></div>
    <div class="empty-state">مفيش جرعة أطفال في المصدر — الكارت اللي عندنا جرعة كبار بس، ومفيش شرط سني مكتوب في المصدر.</div>
    <div class="ds-ref">راجع النشرة قبل أي استخدام للأطفال.</div>`;
 }catch(e){ return html; }
}

// ===== سيبروفلوكساسين ممتد الإفراج (XR) — جرعة كبار من ليبل FDA لـCIPRO XR =====
function dsCiproErCard(row){
 try{
  var a=String(row&&row.active||'').toLowerCase();
  if(a.indexOf('ciprofloxacin')<0) return null;
  var nm=String(row&&row.en||'')+' '+String(row&&row.ar||'')+' '+String(row&&row.form||'');
  if(!/\bxl\b|\bxr\b|\be\.?r\.?\b|\bs\.?r\.?\b|extended|prolong|retard|sust/i.test(nm)) return null;
  if(!/أقراص|اقراص|tab/i.test(String(row&&row.form||''))) return null;
  var st=String(row&&(row.strength||row.st)||'').toLowerCase().replace(/\s+/g,'');
  var mg=null;
  var m1=st.match(/(\d+(?:[.,]\d+)?)\s*(mg|مجم)/); if(m1) mg=parseFloat(m1[1].replace(',','.'));
  else { var m2=st.match(/(\d+(?:[.,]\d+)?)\s*(gm|g|جم)\b/); if(m2) mg=parseFloat(m2[1].replace(',','.'))*1000; }
  if(!mg || (Math.round(mg)!==500 && Math.round(mg)!==1000)) return null;
  var d500=(Math.round(mg)===500);
  var big=d500?'قرص ٥٠٠ مجم مرة واحدة كل ٢٤ ساعة':'قرص ١٠٠٠ مجم مرة واحدة كل ٢٤ ساعة';
  var lines=d500
    ? ['التهاب المسالك البولية السفلي غير المعقّد: قرص ٥٠٠ مجم مرة واحدة كل ٢٤ ساعة **لمدة ٣ أيام**.',
       'ابلع القرص كامل — ممنوع تقسيمه أو سحقه أو مضغه.',
       'لو الكرياتينين أقل من ٣٠ مل/دقيقة: الجرعة ما تعدّيش ٥٠٠ مجم في اليوم.',
       'ده شكل ممتد (XR) — مش بديل مباشر لحبوب الإفراج الفوري، والجرعتين مش زي بعض.']
    : ['التهاب المسالك البولية المعقّد والتهاب الكُلية والحويضة الحاد: قرص ١٠٠٠ مجم مرة واحدة كل ٢٤ ساعة **لمدة ٧–١٤ يوم**.',
       'ابلع القرص كامل — ممنوع تقسيمه أو سحقه أو مضغه.',
       'لو الكرياتينين أقل من ٣٠ مل/دقيقة: الجرعة القصوى ٥٠٠ مجم في اليوم.',
       'ده شكل ممتد (XR) — مش بديل مباشر لحبوب الإفراج الفوري، والجرعتين مش بعض.'];
  var html='<div class="ds-rule" data-dev="ciproer"></div>'+
    '<div class="ds-dose-big">'+esc(big)+'</div>'+
    '<ul style="margin:8px 18px 0 0;padding:0;font-size:14px;line-height:1.8;">'+lines.map(function(x){return '<li style="margin-bottom:4px;">'+esc(x).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')+'</li>';}).join('')+'</ul>'+
    '<div class="ds-hint" style="margin-top:8px;">الشكل الممتد مخصص للكبار فقط — مفيش جرعة أطفال له.</div>'+
    '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من CIPRO XR (ciprofloxacin) extended-release tablets — Highlights of Prescribing Information، Dosage and Administration (FDA، NDA 021473) · <a href="https://www.accessdata.fda.gov/drugsatfda_docs/label/2021/021473s043lbl.pdf" target="_blank" rel="noopener">افتح النشرة</a></div>'+
    '<div class="ds-quote">'+esc('Uncomplicated urinary tract infection: 500 mg orally every 24 hours for 3 days. Complicated urinary tract infection and acute uncomplicated pyelonephritis: 1000 mg orally every 24 hours for 7-14 days. Take whole. Do not split, crush, or chew tablets. Renally impaired patients with complicated urinary tract infections or acute uncomplicated pyelonephritis with creatinine clearance of < 30 mL/min, dosage should not exceed 500 mg daily.')+'</div>'+
    '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  return html;
 }catch(e){ return null; }
}
function dsERGate(row, html){
 try{
  const h=String(html||'');
  if(!h) return html;
  if(h.indexOf('تحت المراجعة')>=0) return html;
  const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.ar||'');
  const rowER=dsERWord(nm);
  const srcTxt=(h.match(/<div class="ds-src"[^>]*>[\s\S]*?<\/div>/g)||[]).join(' ').replace(/<[^>]+>/g,' ');
  if(!rowER && dsERWord(srcTxt)) return dsUnderReviewCard(row,'مصدر الكارت ده لإفراج ممتد (CR/SR/XL/prolonged) والصنف شكله عادي — محتاج نشرة بنفس الشكل. راجع النشرة.',null);
  if(rowER){
    const txt=h.replace(/<[^>]+>/g,' ');
    const IR=/ثلاث مرات|أربع مرات|ثلاث جرعات|أربع جرعات|3 مرات|4 مرات|كل 4 ساعات|كل 6 ساعات|كل 8 ساعات|كل ٤ ساعات|كل ٦ ساعات|كل ٨ ساعات|مقسّمة على (3|4|ثلاث|أربع)|مقسمة على (3|4|ثلاث|أربع)|three times|four times|every 6 hours|every 8 hours|every 4 hours|three times daily|four times daily|t\.?i\.?d\b|q\.?8\.?h|q\.?6\.?h/i;
    if(IR.test(txt)) return dsUnderReviewCard(row,'الشكل ممتد (SR/ER/XL) والجرعة المنشورة إفراج فوري (أكتر من جرعتين في اليوم) — محتاج نشرة للإفراج الممتد. راجع النشرة.',null);
    const srcER=dsERWord(srcTxt);
    const TWICE=/مرتين يوميًا|مرتين يوميا|كل 12 ساعة|كل ١٢ ساعة|q\.?12\.?h|every 12 hours|every 12 h|12 hourly|b\.?i\.?d\b|twice daily|twice a day|two times daily|2 مرات|مرتين/i;
    if(!srcER && TWICE.test(txt)) return dsUnderReviewCard(row,'الشكل ممتد (SR/ER/XL) والجرعة المنشورة على مصدر إفراج فوري (مرتين في اليوم أو كل ١٢ ساعة) — محتاج نشرة إفراج ممتد مطابقة للشكل. راجع النشرة.',null);
    if(h.indexOf('ds-src')>=0 && !/ممتد|الإفراج|الافراج|\bXR\b|\bCR\b|\bSR\b|prolonged|extended|retard/i.test(txt)){
      const note=TWICE.test(txt)? 'الشكل ممتد — الجرعة مرتين في اليوم.' : 'الشكل ممتد (XR/CR) — الجرعة اليومية الكلية.';
      return html+'<div class="ds-ref">'+esc(note)+'</div>';
    }
  }
  return html;
 }catch(e){ return html; }
}
// ===== سيفرادين حقن (فيال) — جرعة وريد/عضل من SmPC Velosef for Injection (HPRA) =====
function dsCephVialCard(row){
 try{
  var a=String(row&&row.active||'').toLowerCase();
  if(a.indexOf('cephradine')<0 && a.indexOf('cefradine')<0) return null;
  var fm=String(row&&row.form||'')+' '+String(row&&row.en||'');
  if(!/فيال|أمبول|امبول|vial|ampoul|inject|حقن/i.test(fm)) return null;
  if(dsIngredientList(row&&row.active).length>1) return null;
  var adult=(DS.mode==='adult');
  var big=adult?'٢–٤ جم في اليوم على ٤ جرعات متساوية — وريد أو عضل':'٥٠–١٠٠ مجم/كجم/يوم على ٤ جرعات متساوية — وريد أو عضل';
  var lines=adult
   ? ['الجرعة الشائعة: ٥٠٠ مجم ٤ مرات في اليوم بفواصل متساوية (كل ٦ ساعات).',
      'حالات أشد أو مزمنة: لحد ٨ جم في اليوم (مثال: تسمم الدم والتهاب الشغاف).',
      'وقاية جراحية: جرعة واحدة ١–٢ جم وريد/عضل قبل العملية.',
      'الكرياتينين أقل من ٢٠ مل/دقيقة: الجرعة بتتقلل (٢٥٠–٥٠٠ مجم كل ٦–١٢ ساعة حسب الحالة) — راجع الطبيب.',
      'العلاج يتكمّل ٤٨–٧٢ ساعة على الأقل بعد اختفاء الأعراض.']
   : ['٤ جرعات متساوية في اليوم (كل ٦ ساعات).',
      'حالات أشد زي التيفويد: ٢٠٠–٣٠٠ مجم/كجم/يوم.',
      'جرعة الطفل ما تزيدش عن جرعة الكبار، والحد الأقصى ٤ جم في اليوم.',
      'الكرياتينين أقل من ٢٠ مل/دقيقة: الجرعة بتتقلل — راجع الطبيب.'];
  var html='<div class="ds-rule" data-dev="cephvial"></div>'+
   '<div class="ds-dose-big">'+esc(big)+'</div>'+
   '<div class="ds-hint" style="margin-top:6px;">الطريق: وريد (IV) أو عضل (IM) — الفيال بيتحل قبل الحقن.</div>'+
   '<ul style="margin:8px 18px 0 0;padding:0;font-size:14px;line-height:1.8;">'+lines.map(function(x){return '<li style="margin-bottom:4px;">'+esc(x)+'</li>';}).join('')+'</ul>'+
   '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من Velosef for Injection 500 mg — Summary of Product Characteristics، 4.2 Posology (HPRA، أيرلندا) · <a href="https://assets.hpra.ie/products/Human/12751/LicenseSPC_PA0002-014-009_17112006020330.pdf" target="_blank" rel="noopener">افتح النشرة</a></div>'+
   '<div class="ds-quote">'+esc(adult
     ? 'The usual dose range of Velosef for injection is 2-4g daily in four equally divided doses. This may be increased up to 8g a day for severe infections, e.g. septicaemia and endocarditis. For the majority of infections, the usual dose is 500 mg q.i.d. (four times a day) in equally spaced doses.'
     : 'Children under 10 years: The usual dose is 50-100 mg/kg/day total given in four equally divided doses. More serious illnesses (e.g. typhoid fever) may require 200-300 mg/kg/day.')+'</div>'+
   '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  return html;
 }catch(e){ return null; }
}
// ===== سيكلوسبورين (ciclosporin) — جرعة بالوزن حسب الاستطباب من SmPC Neoral (emc) =====
function dsCycloCard(row){
 try{
  var a=String(row&&row.active||'').toLowerCase();
  if(a.indexOf('cyclosporin')<0 && a.indexOf('ciclosporin')<0) return null;
  if(dsIngredientList(row&&row.active).length>1) return null;
  var fm=String(row&&row.form||'');
  // مستحضرات العين (إمولشن/قطرة) مش حقن وريد — الكارت ده مايتطبّقش عليها
  if(/عين|eye|قطرة|قطره|ophthalm|emulsion|إمولشن/i.test(fm+' '+String(row&&row.en||''))) return null;
  var inj=/فيال|أمبول|امبول|vial|ampoul|inject|حقن|محلول للحقن/i.test(fm);
  var oral=/كبسولات|أقراص|اقراص|شراب|محلول فموي|caps|tab|syrup|oral/i.test(fm) || fm==='';
  if(!inj && !oral) return null;
  var adult=(DS.mode==='adult');
  var src='Neoral Soft Gelatin Capsules / Oral Solution — Summary of Product Characteristics، 4.2 Posology (emc، UK)';
  var url='https://www.medicines.org.uk/emc/product/1034/smpc';
  var big, lines, quote;
  if(inj){
   big='وريد: ٣–٥ مجم/كجم/يوم — بالتقطير الوريدي';
   lines=['ده مركز للحقن الوريدي (مش فموي) — لازم يتخفف ويتحط بالتقطير.',
          'زرع النخاع: ٣–٥ مجم/كجم/يوم بالتقطير، وبعدها بيتحوّل لفموي حوالي ١٢.٥ مجم/كجم/يوم مقسومة جرعتين.',
          'الجرعة الوريدية لازم تكون مكافئة للجرعة الفموية — الطبيب اللي بيحددها.',
          'التحويل من الفموي للوريدي أو العكس بيتعمل تحت إشراف طبيب متخصص في الأدوية المثبطة للمناعة.'];
   quote='The recommended intravenous dose is 3 to 5 mg/kg/day. If the concentrate for solution for infusion is used, careful consideration should be given to administering an adequate intravenous dose that corresponds to the oral dose.';
  } else {
   big='الجرعة بالوزن — مقسومة على جرعتين في اليوم';
   lines=['زرع عضو: ١٠–١٥ مجم/كجم/يوم مقسومة جرعتين، تبدأ ١٢ ساعة قبل العملية، وبعدها تنزل تدريجيًا حسب مستوى الدواء في الدم لحد ٢–٦ مجم/كجم/يوم.',
          'زرع نخاع: فموي ١٢.٥–١٥ مجم/كجم/يوم مقسومة جرعتين من يوم قبل العملية.',
          'غير الزرع (قزحية، متلازمة كلوية، روماتويد، صدفية): ممنوع تعدّي ٥ مجم/كجم/يوم — ما عدا التهاب القزحية المهدد للنظر (لحد ٧ مجم/كجم/يوم) والأطفال في المتلازمة الكلوية (٦ مجم/كجم/يوم).',
          'خُد الجرعة على نفس الميعاد ونفس العلاقة بالأكل كل يوم.',
          'الجرعة بتتظبط على مستوى الدواء في الدم ومتابعة وظائف الكلى — مش رقم ثابت.'];
   if(!adult) lines[2]='غير الزرع (قزحية، متلازمة كلوية، روماتويد، صدفية): الأطفال في المتلازمة الكلوية ٦ مجم/كجم/يوم، وباقي الحالات ممنوع تعدّي ٥ مجم/كجم/يوم — ما عدا التهاب القزحية المهدد للنظر (لحد ٧ مجم/كجم/يوم).';
   quote='The daily doses of Neoral should be given in two divided doses equally distributed throughout the day. It is recommended that Neoral be administered on a consistent schedule with regard to time of day and in relation to meals. Treatment with Neoral should be initiated within 12 hours before surgery at a dose of 10 to 15 mg/kg given in 2 divided doses. Except in patients with sight-threatening endogenous uveitis and in children with nephrotic syndrome, the total daily dose must never exceed 5 mg/kg.';
  }
  var html='<div class="ds-rule" data-dev="cyclo"></div>'+
   '<div class="ds-dose-big" style="font-size:19px;">'+esc(big)+'</div>'+
   '<ul style="margin:8px 18px 0 0;padding:0;font-size:13.5px;line-height:1.8;">'+lines.map(function(x){return '<li style="margin-bottom:4px;">'+esc(x)+'</li>';}).join('')+'</ul>'+
   '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(src)+' · <a href="'+url+'" target="_blank" rel="noopener">افتح النشرة</a></div>'+
   '<div class="ds-quote">'+esc(quote)+'</div>'+
   '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  return html;
 }catch(e){ return null; }
}
// ===== إيزوسوربيد مونونيترات — جرعة حسب التركيز والشكل (SmPC Elantan / Imdur، HPRA) =====
window.DS_ISMN={
 '20ir':{src:'Elantan 20 mg Tablets — Summary of Product Characteristics، 4.2 Posology (HPRA، أيرلندا)',
   url:'https://assets.hpra.ie/products/Human/22547/Licence_PA2118-002-003_27032023150609.pdf',
   conc:'المصدر: أقراص إيزوسوربيد مونونيترات 20 مجم',
   big:'قرص ٢٠ مجم — ٢–٣ مرات في اليوم بفواصل غير متساوية',
   lines:['خُد الجرعات على فترات غير متساوية عشان تسمح بفترة راحة من النيترات (من غير ما يتعمّل تحمّل).','أقصى جرعة ١٢٠ مجم في اليوم — والجرعة الأقل الفعّالة هي اللي تتستخدم.','القرص بعد الأكل، كامل مع شوية مياه — من غير مضغ.','ممنوع توقف العلاج فجأة — الجرعة بتتقلل تدريجيًا.'],
   quote:'One tablet to be taken asymmetrically (to allow a nitrate low period) two or three times a day. The dosage may be increased up to 120 mg per day. Dosage regime should be designed according to the clinical response of the patient. Tablets should be taken after meals, unchewed with a little fluid. The lowest effective dose should be used.'},
 '40ir':{src:'Elantan 40 mg Tablets — Summary of Product Characteristics، 4.2 Posology (HPRA، أيرلندا)',
   url:'https://assets.hpra.ie/products/Human/22545/Licence_PA2118-002-002_12012021125215.pdf',
   conc:'المصدر: أقراص إيزوسوربيد مونونيترات 40 مجم',
   big:'قرص ٤٠ مجم — ٢–٣ مرات في اليوم بفواصل غير متساوية',
   lines:['خُد الجرعات على فترات غير متساوية عشان تسمح بفترة راحة من النيترات.','أقصى جرعة ١٢٠ مجم في اليوم — يعني ٣ أقراص ٤٠ مجم كحد أقصى.','القرص بعد الأكل، كامل مع شوية مياه — من غير مضغ.','ممنوع توقف العلاج فجأة — الجرعة بتتقلل تدريجيًا.'],
   quote:'One tablet to be taken asymmetrically (to allow a nitrate low period) two or three times a day. The dosage may be increased up to 120 mg per day. Dosage regime should be designed according to the clinical response of the patient. Tablets should be taken after meals, unchewed with a little fluid. The lowest effective dose should be used.'},
 '60sr':{src:'Imdur 60 mg Prolonged-release Film-Coated Tablets — Summary of Product Characteristics، 4.2 Posology (HPRA، أيرلندا)',
   url:'https://assets.hpra.ie/products/Human/33067/LicenseSPC_PPA1447-001-001_25022013165041.pdf',
   conc:'المصدر: أقراص إيزوسوربيد مونونيترات 60 مجم ممتدة الإفراج',
   big:'قرص ٦٠ مجم مرة واحدة في اليوم — صباحًا',
   lines:['الجرعة ممكن تزيد لـ١٢٠ مجم مرة واحدة في الصباح (الجرعة كلها مع بعض).','لو الصداع مشكلة: ممكن تبدأ ٣٠ مجم أول ٢–٤ أيام وبعدها ترفع.','القرص ما يتقضمش ولا يتكسر — يتاخد كامل مع نص كوباية مياه.','الشكل الممتد ده للوقاية، مش لعلاج النوبة الحادة — النوبة الحادة ليها حبوب تحت اللسان.'],
   quote:'Imdur 60 mg once daily, to be taken in the morning. The dose may be increased to 120 mg daily, the whole dose to be given together in the morning. This will produce effective nitrate blood levels during the day with low blood levels at night to prevent the development of tolerance. The dose can be titrated to minimise the possibility of headache, by initiating treatment with a 30 mg dose, for the first two to four days. Whole Imdur tablets, or if needed, the divided halves, must not be chewed or crushed.'}
};
function dsIsmnCard(row){
 try{
  var a=String(row&&row.active||'').toLowerCase();
  if(a.indexOf('isosorbide')<0 || a.indexOf('mononitrate')<0) return null;
  if(dsIngredientList(row&&row.active).length>1) return null;
  var fm=String(row&&row.form||'');
  if(!/أقراص|اقراص|كبسولات|caps|tab/i.test(fm)) return null;
  var nm=String(row&&row.en||'')+' '+String(row&&row.ar||'')+' '+fm;
  var sr=/s\.?r\b|m\.?r\b|retard|depot|prolong|\blong\b|ممتد|ممتدة/i.test(nm);
  var st=String(row&&(row.strength||row.st)||'').toLowerCase().replace(/\s+/g,'');
  var mg=null; var m=st.match(/(\d+(?:[.,]\d+)?)\s*(mg|مجم)/); if(m) mg=Math.round(parseFloat(m[1].replace(',','.')));
  if(mg==null) return null;
  var key=null;
  if(!sr && mg===20) key='20ir';
  else if(!sr && mg===40) key='40ir';
  else if(sr && mg===60) key='60sr';
  if(!key) return null;
  var d=window.DS_ISMN[key]; if(!d) return null;
  var html='<div class="ds-rule" data-dev="ismn"></div>'+
   '<div class="ds-dose-big" style="font-size:19px;">'+esc(d.big)+'</div>'+
   '<ul style="margin:8px 18px 0 0;padding:0;font-size:13.5px;line-height:1.8;">'+d.lines.map(function(x){return '<li style="margin-bottom:4px;">'+esc(x)+'</li>';}).join('')+'</ul>'+
   '<div class="ds-hint" style="margin-top:6px;">'+esc(d.conc)+'</div>'+
   '<div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من '+esc(d.src)+' · <a href="'+d.url+'" target="_blank" rel="noopener">افتح النشرة</a></div>'+
   '<div class="ds-quote">'+esc(d.quote)+'</div>'+
   '<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>';
  return html;
 }catch(e){ return null; }
}
function dsResultHtml(row, who){
  try{ const _cpv=dsCephVialCard(row); if(_cpv) return _cpv; }catch(e){}
  try{ const _cyc=dsCycloCard(row); if(_cyc) return _cyc; }catch(e){}
  try{ const _ismn=dsIsmnCard(row); if(_ismn) return _ismn; }catch(e){}
  let _h=dsResultHtmlInner(row, who);
  try{ const _cc=dsComboConcFor(row); if(_cc && _cc.replace){ _h=''; } }catch(e){}
  // منع تكرار نفس سطر المصدر مرتين على نفس الكارت
  try{
    const seen={};
    _h=String(_h).replace(/<div class="ds-src"[^>]*>[\s\S]*?<\/div>/g, function(m){
      const k=m.replace(/\s+/g,' ').trim();
      if(seen[k]) return '';
      seen[k]=1; return m;
    });
  }catch(e){}
  try{ if(_h){ const rg=dsRouteGate(row,_h); if(rg) return rg; } }catch(e){}
  try{ _h=dsStripInjQuotes(row,_h); }catch(e){}
  if(_h && String(_h).indexOf('data-dsgeneral')<0 && String(_h).indexOf('data-dsband')<0 && (dsQuoteFamClash(row,_h) || dsSrcFormClash(row,_h) || dsFormWordClash(row,_h))) return dsUnderReviewCard(row, dsConcMissing(row)? 'التركيز مش مسجل في الكتالوج — محتاج تركيز الصنف عشان يتطابق مع نشرة. مفيش رقم بيتعرض لحد ما التركيز يتسجل.' : 'الاقتباس اللي عندنا بيتكلم عن شكل أو تركيز تاني غير اللي على العلبة، فالنص مش بيتعرض عشان مايتقريش على الشكل الغلط. راجع النشرة.',null);
  try{
    const _cc=dsComboConcFor(row);
    const _ccHtml=_cc? dsComboConcHtml(row) : '';
    if(_cc && _cc.replace){
      _h = _ccHtml || _h;
    } else if(!_h && _ccHtml){
      _h = _ccHtml;   // كارت فاضي؟ جدول التركيب أحسن من لا شيء
    } else if(_h && !/تحت المراجعة/.test(_h)){
      const vc=dsVialCountLine(row,_h); if(vc) _h+=vc;
      const mn=dsInjMassNote(row,_h); if(mn) _h+=mn;
      const ue=dsUnitEquivNote(row,_h); if(ue) _h+=ue;
      const sg=dsStrengthGapNote(row,_h); if(sg) _h+=sg;
      if(_ccHtml) _h+=_ccHtml;
    }
  }catch(e){}
  if(_h && _h.indexOf('<!--DSTOP-->')<0 && dsQuoteNoRoute(row,_h)){
    const oldy=/WHO Model Formulary 2008/i.test(String(_h));
    _h += '<div class="ds-ref">جرعة من المصدر — راجع النشرة للتأكد من الشكل.'+(oldy?' مصدر قديم (2008).':'')+'</div>';
  }
  try{ const _cpe=dsCiproErCard(row); if(_cpe) _h=_cpe; }catch(e){}
  try{ _h=dsERGate(row,_h); }catch(e){}
  try{ _h=dsChildAdultOnlyGuard(row,_h); }catch(e){}
  try{
    const _t=String(_h||'');
    if(_t.indexOf('الاقتباس اللي عندنا بيتكلم عن شكل أو تركيز تاني')>=0 && dsConcMissing(row)) return dsUnderReviewCard(row,'التركيز مش مسجل في الكتالوج — محتاج تركيز الصنف عشان يتطابق مع نشرة. مفيش رقم بيتعرض لحد ما التركيز يتسجل.',null);
  }catch(e){}
  return _h;
}
// ===== مستحضر تجميلي/عناية — كل مواد الصنف تجميلية ومفيش مادة دوائية (قرار سعيد 05:44) =====
window.DS_COS_ACTIVES=new Set(['glycerin','glycerine','glycerol','allantoin','vitamin e','tocopherol','aloe','aloe vera','dimethicone','petrolatum','white soft paraffin','liquid paraffin','mineral oil','lanolin','propylene glycol','niacinamide','hyaluronic acid','hyaluronate','collagen','argan oil','shea butter','almond oil','coconut oil','jojoba','beeswax','sorbitol','cetyl alcohol','stearyl alcohol','squalane','ceramide','cetearyl alcohol','glyceryl stearate','carbomer','xanthan gum','fragrance','perfume','titanium dioxide','mica','talc','castor oil','olive oil','sesame oil','sunflower oil','wheat germ oil','rose water']);
function dsCosNorm(s){ return String(s||'').toLowerCase().split('(')[0].replace(/[^a-z0-9 \-]/g,' ').replace(/\b(hydrochloride|hcl|sodium|potassium|calcium|citrate|sulfate|sulphate|phosphate|monohydrate|dihydrate|hydrate|chloride|stearate|palmitate)\b/g,' ').replace(/\s+/g,' ').trim(); }
function dsCosmeticCareCard(row,cur){
  try{
    if(!row) return '';
    const act=String(row.activeRaw||row.active||'');
    if(!act.trim()) return '';
    const parts=act.split(/[+,\/]/).map(dsCosNorm).filter(Boolean);
    if(!parts.length) return '';
    for(const p of parts){ if(!window.DS_COS_ACTIVES.has(p)) return ''; }
    const f=String(row.form||'');
    const nm=String(row.en||'')+' '+String(row.ar||'');
    if(/syringe|intra-?articular|intraocular|injection|infusion|vial|ampoule|سرنجة|سرنجه|حقن|عضلي|وريد|داخل المفصل/i.test(nm)) return '';
    if(!f.trim()) return '';
    if(/كبسول|قرص|أقراص|اقراص|شراب|معلّق|معلق|أكياس|اكياس|لبوس|أمبول|امبول|فيال|حقن|نقط|قطرة|suppos|inject|vial|ampoule|sachet|syrup|suspension|tablet|capsule/i.test(f)) return '';
    if(!/كريم|مرهم|لوشن|جل|شامبو|صابون|غسول|سبراي|سيرم|ماسك|تونر|زيت|بخاخ|cream|ointment|lotion|gel|shampoo|soap|wash|spray|serum|mask|toner|oil/i.test(f)) return '';
    const C=String(cur||''); const plain=C.replace(/<[^>]+>/g,' ');
    const hasSrc=C.indexOf('ds-src')>=0;
    const hasDose=/[0-9]+(?:[.,][0-9]+)?\s*(mg|mcg|g|ml|iu|مجم|ميكروجرام|جم|مل|وحدة)/i.test(plain);
    if(hasSrc && hasDose) return '';
    return '<div class="empty-state">مستحضر تجميلي/عناية — كل مكوناته تجميلية ومفيش مادة دوائية، فمفيش جرعة نحسبها. الاستخدام حسب التعليمات على العلبة.</div>';
  }catch(e){ return ''; }
}
// ===== الشكل الموضعي: افتراضي كبار + رسالة عن الشكل نفسه مش عن الفم (قرار سعيد 06:02) =====
window.DS_TOP_FORM_RE=/كريم|مرهم|لوشن|شامبو|غسول|صابون|سبراي|بخاخ|قطرة عين|قطرة أنف|قطرة أذن|مرهم عيني|مرهم للعين|cream|ointment|lotion|gel|shampoo|wash|soap|spray|eye drops|eye ointment|scalp|topical|cutaneous/i;
function dsIsTopicalForm(row){ try{ return window.DS_TOP_FORM_RE.test(String(row&&row.form||'')+' '+String(row&&row.en||'')); }catch(e){ return false; } }
function dsTopicalShapeFix(row,html){
  try{
    if(!dsIsTopicalForm(row)) return '';
    if(String(html||'').indexOf('ds-src')>=0) return '';
    const plain=String(html||'').replace(/<[^>]+>/g,' ');
    if(!/مش فموي|مفيش جرعة فموية/.test(plain)) return '';
    const f=String(row&&row.form||'').trim()||'موضعي';
    if(String(row&&row.active||'').indexOf('+')>=0){
      return '<div class="ds-dose-big" style="font-size:17px;">طريقة استخدام موضعية — '+esc(f)+'</div>'+
        '<div class="empty-state">تركيبة متعددة المواد ('+esc(String(row&&row.activeRaw||row.active||''))+'): الجرعة الموضعية = طريقة الاستخدام، ومحتاجين نشرة بنفس التركيبة بالظبط قبل أي رقم.</div>'+
        '<div class="ds-ref">مفيش جرعة معتمدة للتركيبة دي عندنا — راجع النشرة.</div>';
    }
    return '<div class="ds-dose-big" style="font-size:17px;">مستحضر موضعي — '+esc(f)+'</div>'+
      '<div class="empty-state">المرجع المتاح عندنا مش بيغطي الشكل ده ('+esc(f)+'). جرعة المستحضر الموضعي = طريقة الاستخدام (كام مرة في اليوم ومدة الاستخدام) ومصدرها نشرة الصنف نفسه — راجع النشرة.</div>'+
      '<div class="ds-ref">ده كارت شكل، مش جرعة فموية.</div>';
  }catch(e){ return ''; }
}
// ===== كورتيزون موضعي — betamethasone valerate 0.1% (كريم emc 102491+929 · مرهم emc 931) =====
window.DS_ST_TOP={};
window.DS_ST_TOP['betamethasone']={
 key:'betamethasone',
 label:'بيتاميثازون فاليرات 0.1%',
 formRe:/كريم|مرهم|cream|ointment/i,
 notFormRe:/قطرة|نقط|lotion|لوشن|جل|gel|بخاخ|spray|شامبو/,
 stRe:/(?:^|[^0-9.,])0[.,]1(?:22)?\s*%(?![0-9])|(?:^|[^0-9.,])1\s*mg\s*\/?\s*g(?![0-9])/i,
 potency:'قوي (potent)',
 potencyQuote:'Betnovate is a potent topical corticosteroid.',
 use:'مرة أو مرتين يوميًا — طبقة رقيقة على المنطقة المصابة وتُدلَّك بلطف',
 useQuote:'You usually apply Betnovate once or twice a day.',
 age:'ممنوع تحت سنة',
 fu:[['الوجه والرقبة','2.5'],['الظهر','7'],['مقدمة الجسم','7'],['ذراع واحدة (من غير اليد)','3'],['اليدين من الجهتين','1'],['رجل واحدة (من غير القدم)','6'],['قدم واحدة','2']],
 fuQuote:'Face and neck: 2 ½ finger tip units. Back: 7 fingertip units. Front: 7 fingertip units. One arm (not including the hand): 3 fingertip units. Both sides of one hand: 1 fingertip unit. One leg (not including the foot): 6 fingertip units. One foot: 2 fingertip units.',
 cream:{
  face:'الوجه: 5 أيام بحد أقصى وبأمر الطبيب بس — جلد الوجه بيرقّ بسرعة',
  faceQuote:'You should only apply the cream to your face if your doctor tells you to. It should not be used for more than 5 days, as the skin on your face thins easily.',
  maxDur:'حتى 4 أسابيع، وبعدها تخفيف التطبيق أو التحويل لكورتيزون أضعف',
  maxDurQuote:'Apply thinly and gently rub in using only enough to cover the entire affected area once or twice daily for up to 4 weeks until improvement occurs, then reduce the frequency of application or change the treatment to a less potent preparation.',
  ageQuote:'Do not use it on children under 1 year of age.',
  src1:'SmPC — Betamethasone Valerate 0.1% w/w Cream (emc, UK)', url1:'https://www.medicines.org.uk/emc/product/102491/smpc',
  src2:'نشرة المريض — Betnovate Cream (emc, UK)', url2:'https://www.medicines.org.uk/emc/product/929/pil'
 },
 oint:{
  face:'الوجه والأطفال: 5 أيام بحد أقصى — وممنوع تغطية الوجه أو الطفل بضمادة',
  faceQuote:'Use on children or on the face should be limited to 5 days.',
  maxDur:'لو مفيش تحسن في 2–4 أسابيع راجع الطبيب',
  maxDurQuote:'If your skin problem does not improve in 2 to 4 weeks, talk to your doctor.',
  ageQuote:'Do not use it on children under 1 year of age.',
  src1:'نشرة المريض — Betnovate Ointment (emc, UK)', url1:'https://www.medicines.org.uk/emc/product/931/pil',
  src2:'SmPC — Betamethasone Valerate 0.1% w/w Cream (emc, UK)', url2:'https://www.medicines.org.uk/emc/product/102491/smpc'
 }
};
// ===== hydrocortisone 1% كريم/مرهم — SmPC emc 101686 + قوة من جدول NHS =====
window.DS_ST_TOP['hydrocortisone']={
 key:'hydrocortisone',
 label:'هيدروكورتيزون 1%',
 formRe:/كريم|مرهم|cream|ointment/i,
 notFormRe:/قطرة|نقط|lotion|لوشن|جل|gel|بخاخ|spray|شامبو|لبوس/,
 stRe:/(?:^|[^0-9.,])1\s*%(?![0-9])|(?:^|[^0-9.,])10\s*mg\s*\/?\s*g/i,
 potency:'خفيف (mild)',
 potencyQuote:'Mild — Hydrocortisone 1% cream/ointment',
 potencySrc:'جدول قوة الكورتيزون الموضعي — NHS formulary (BNF ch.13)', potencyUrl:'https://www.derbyshiremedicinesmanagement.org.uk/assets/Clinical_Guidelines/Formulary_by_BNF_chapter_prescribing_guidelines/BNF_chapter_13/Chapter_13_Skin.pdf',
 use:'مرة أو مرتين يوميًا — كمية قليلة على مساحة صغيرة',
 useQuote:'Use sparingly over a small area once/twice a day for a maximum period of one week.',
 maxDur:'أسبوع واحد بحد أقصى',
 face:'ممنوع على الوجه ومنطقة العين',
 faceQuote:'Use on the eyes and face, Ano-genital region, Broken or infected skin including cold sores, acne and athlete foot.',
 age:'مش موصى به تحت 10 سنين من غير استشارة طبيب',
 ageQuote:'This product should not be recommended for use on children under 10 years of age without medical advice.',
 src1:'SmPC — Hydrocortisone 1% w/w Cream (emc, UK)', url1:'https://www.medicines.org.uk/emc/product/101686/smpc'
};
function dsHydroGeneralHtml(row){
  try{
    const act=String(row&&row.active||'').toLowerCase();
    if(act.indexOf('hydrocortisone')<0) return '';
    if(act.indexOf('+')>=0 || act.indexOf(',')>=0) return '';
    const form=String(row.form||'');
    if(!/كريم|مرهم|cream|ointment/i.test(form)) return '';
    if(/قطرة|نقط|lotion|لوشن|جل|gel|بخاخ|spray|شامبو|لبوس|suppos/i.test(form)) return '';
    const nm=form+' '+String(row.en||'')+' '+String(row.ar||'');
    if(/eye|عيني|للعين|قطرة عين|عين/i.test(nm)) return '';
    const C=window.DS_ST_TOP['hydrocortisone'];
    return '<div data-dsgeneral="1"><div class="ds-dose-big" style="font-size:17px;">كورتيزون موضعي — '+esc(form)+' · هيدروكورتيزون</div>'+
      '<div class="dg-kv"><span>القوة</span><b>'+esc(C.potency)+' <a href="'+C.potencyUrl+'" target="_blank" rel="noopener" style="font-size:11px;">(المصدر)</a></b></div>'+
      '<div class="ds-dose-big" style="font-size:15px;">'+esc(C.use)+'</div>'+
      '<div class="dg-kv"><span>أقصى مدة</span><b>'+esc(C.maxDur)+'</b></div>'+
      '<div class="ds-hint" style="color:#B8443A;font-size:13px;">'+esc(C.face)+'</div>'+
      '<div class="dg-kv"><span>السن</span><b>'+esc(C.age)+'</b></div>'+
      '<div class="ds-ref">الكتالوج مش مسجّل نسبة التركيز للصنف ده، فالكارت بيقول المادة وطريقة الاستخدام بس — راجع نشرة الصنف للتأكيد.</div>'+
      '<button type="button" class="ds-srcbtn" id="dsSrcBtn">▾ المرجع والنص الأصلي</button>'+
      '<div class="ds-srcblock" id="dsSrcBlock">'+
      '<div class="ds-quote">'+esc(C.useQuote)+' · '+esc(C.faceQuote)+' · '+esc(C.ageQuote)+'</div>'+
      '<div class="ds-quote">'+esc(C.potencyQuote)+' — '+esc(C.potencySrc||'')+'</div>'+
      '<div class="ds-src">منقولة حرفيًا من '+esc(C.src1)+' · <a href="'+C.url1+'" target="_blank" rel="noopener">افتح المصدر</a></div>'+
      '</div></div>';
  }catch(e){ return ''; }
}
function dsSteroidTopHtml(row){
  try{
    if(!row) return '';
    const act=String(row.active||'').toLowerCase();
    if(!act || act.indexOf('+')>=0 || act.indexOf(',')>=0) return '';
    let base=act; try{ const b=dsBaseActives(row.active); if(b&&b.length===1) base=String(b[0]).toLowerCase().trim(); }catch(e){}
    const _hcEster=/hydrocortisone\s+(butyrate|valerate|propionate|aceponate|pivalate)/.test(act);
    const _key=(!_hcEster && (base.indexOf('hydrocortisone')>=0||act.indexOf('hydrocortisone')>=0))?'hydrocortisone':((base.indexOf('betamethasone')>=0||act.indexOf('betamethasone')>=0)?'betamethasone':'');
    if(!_key) return '';
    const C=window.DS_ST_TOP[_key];
    const form=String(row.form||'');
    const f=form+' '+String(row.en||'');
    if(!C.formRe.test(f) || C.notFormRe.test(form)) return '';
    if(/eye|عيني|للعين|قطرة|عين/i.test(form+' '+String(row.en||'')+' '+String(row.ar||''))) return '';
    const st=String(row.strength||row.st||'').toLowerCase().replace(/\s+/g,'');
    if(!C.stRe.test(st)) return (_key==='hydrocortisone')? dsHydroGeneralHtml(row) : '';
    const isOint=/مرهم|ointment/i.test(form) || (!/كريم|cream/i.test(form) && /مرهم|ointment/i.test(String(row.en||'')));
    const P=(C.cream||C.oint)? (isOint? C.oint : C.cream) : C;
    const fuRows=(C.fu||[]).map(x=>'<div class="dg-kv"><span>'+esc(x[0])+'</span><b dir="ltr" style="unicode-bidi:isolate;">'+esc(x[1])+'</b></div>').join('');
    return '<div class="ds-dose-big" style="font-size:17px;">كورتيزون موضعي — '+esc(form||'كريم')+' · '+esc(C.label||'')+'</div>'+
      '<div class="dg-kv"><span>القوة</span><b>'+esc(C.potency)+(C.potencyUrl? ' <a href="'+C.potencyUrl+'" target="_blank" rel="noopener" style="font-size:11px;">(المصدر)</a>':'')+'</b></div>'+
      '<div class="ds-dose-big" style="font-size:15px;">'+esc(C.use)+'</div>'+
      '<div class="dg-kv"><span>أقصى مدة</span><b>'+esc(P.maxDur)+'</b></div>'+
      '<div class="ds-hint" style="color:#B8443A;font-size:13px;">'+esc(P.face)+'</div>'+
      '<div class="dg-kv"><span>السن</span><b>'+esc(C.age)+'</b></div>'+
      (fuRows? '<div class="ds-hint" style="font-size:13px;margin-top:8px;"><b>الكمية — قاعدة الأنامل (للبالغ):</b></div>'+fuRows : '')+
      '<button type="button" class="ds-srcbtn" id="dsSrcBtn">▾ المرجع والنص الأصلي</button>'+
      '<div class="ds-srcblock" id="dsSrcBlock">'+
      '<div class="ds-quote">'+esc(C.useQuote)+' · '+esc(P.faceQuote)+' · '+esc(P.ageQuote)+'</div>'+
      (P.maxDurQuote? '<div class="ds-quote">'+esc(P.maxDurQuote)+'</div>' : '')+
      (C.fuQuote? '<div class="ds-quote">'+esc(C.fuQuote)+'</div>' : '')+
      (C.potencyQuote? '<div class="ds-quote">'+esc(C.potencyQuote)+' — '+esc(C.potencySrc||'')+'</div>' : '')+
      '<div class="ds-src">منقولة حرفيًا من '+esc(P.src1||C.src1)+' · <a href="'+(P.url1||C.url1)+'" target="_blank" rel="noopener">افتح المصدر</a>'+(P.src2? ' · '+esc(P.src2)+' · <a href="'+P.url2+'" target="_blank" rel="noopener">افتح المرجع التاني</a>':'')+'</div>'+
      '</div>';
  }catch(e){ return ''; }
}


// ===== كروت تركيبات موضعية — نشرة بنفس التركيبة بالحرف (كل مادة وكل تركيز) =====
window.DS_TOP_COMBO={
  'fusidic acid|hydrocortisone':{
    label:'حمض الفيوسيديك 2% + هيدروكورتيزون أسيتات 1%',
    comp:'حمض الفيوسيديك 2% + هيدروكورتيزون أسيتات 1%',
    salt:'هيدروكورتيزون أسيتات',
    use:'طبقة رقيقة على المكان المصاب مرتين يوميًا لحد ما الحالة تتحسن',
    maxDur:'أسبوعين (14 يوم) بالكتير',
    potency:'خفيف (mild)',
    why:'مضاد بكتيري + كورتيزون خفيف — للأكزيما والالتهاب الجلدي اللي عليه عدوى بكتيرية.',
    quote:'Uncovered lesions – a small quantity should be applied to the affected area twice daily until a satisfactory response is obtained. A single treatment course should not normally exceed 2 weeks.',
    quote2:'Limiting therapy with topical fusidic acid and hydrocortisone acetate to no more than 14 days at a time will minimise the risk of developing resistance.',
    potencyQuote:'Hydrocortisone is classed as a mild corticosteroid.',
    compQuote:'Fucidin H cream contains fusidic acid Ph.Eur.2% and hydrocortisone acetate Ph.Eur.1%.',
    src:'Fucidin H Cream — SmPC 4.1/4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/5511/smpc'
  },
  'hydrocortisone|miconazole':{
    label:'مايكونازول نترات 2% + هيدروكورتيزون أسيتات (يعادل هيدروكورتيزون 1%)',
    comp:'مايكونازول نترات 2% + هيدروكورتيزون أسيتات 1%',
    salt:'هيدروكورتيزون أسيتات',
    use:'طبقة رقيقة على المكان المصاب مرتين يوميًا مع التدليك بلطف لحد ما الكريم يتشرب',
    maxDur:'7 أيام بالكتير',
    potency:'خفيف (mild)',
    why:'مضاد فطري + كورتيزون خفيف — للالتهاب الفطري اللي عليه التهاب جلدي في أول مرحلة العلاج.',
    face:'ممنوع على الوجه والعين والأغشية المخاطية',
    age:'أقل من 10 سنين بأمر الطبيب بس',
    quote:'Apply the cream twice a day to the affected area, rubbing in gently until the cream has been absorbed by the skin.',
    quote2:'The maximum period of treatment is 7 days.',
    potencyQuote:'Hydrocortisone acetate equivalent to hydrocortisone 1% w/w.',
    compQuote:'Miconazole nitrate 2% w/w; Hydrocortisone acetate equivalent to hydrocortisone 1% w/w.',
    src:'Daktacort Hydrocortisone Cream — SmPC 4.1/4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/1557/smpc'
  },
  'aesculin|cinchocaine|framycetin|hydrocortisone':{
    label:'إسكولين 1% + سنكوكايين 0.5% + فراميسيتين 1% + هيدروكورتيزون 0.5%',
    comp:'إسكولين 1% + سنكوكايين هيدروكلوريد 0.5% + فراميسيتين سلفات 1% + هيدروكورتيزون 0.5%',
    salt:'هيدروكورتيزون (قاعدة)',
    use:'يُدهن على السطح الخارجي أو بالكانيولا جوه الشرج — مرتين يوميًا وبعد كل تبرز',
    maxDur:'أسبوع واحد',
    potency:'خفيف (mild)',
    why:'كورتيزون خفيف + مخدّر موضعي + مضاد بكتيري + مضاد للالتهاب — للبواسير والشق الشرجي.',
    age:'تحت 3 سنين: ممنوع العلاج المستمر أكتر من 3 أسابيع (خطر كبت الكظرية).',
    quote:'Application to external surface or by means of the cannula into the rectum, twice daily and after each bowel movement.',
    quote2:'Treatment should last for a week.',
    potencyQuote:'Each gram of ointment contains 5 mg of Hydrocortisone, 5 mg of Cinchocaine Hydrochlroide, 10 mg of Aesculin and 10 mg of Framycetin Sulphate.',
    compQuote:'Each gram of ointment contains 5 mg of Hydrocortisone, 5 mg of Cinchocaine Hydrochlroide, 10 mg of Aesculin and 10 mg of Framycetin Sulphate.',
    src:'Proctosedyl Ointment — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/17963/Licence_PA1113-029-001_15122023135155.pdf'
  },
  'clotrimazole|hydrocortisone':{
    label:'كلوتريمازول 1% + هيدروكورتيزون أسيتات (يعادل هيدروكورتيزون 1%)',
    comp:'كلوتريمازول 10 مجم/جم + هيدروكورتيزون أسيتات 11.2 مجم/جم (يعادل هيدروكورتيزون 10 مجم/جم)',
    salt:'هيدروكورتيزون أسيتات',
    use:'طبقة رقيقة متساوية على المكان المصاب مرتين يوميًا مع التدليك بلطف',
    maxDur:'7 أيام بالكتير',
    potency:'خفيف (mild)',
    why:'مضاد فطري + كورتيزون خفيف — للالتهاب الفطري الجلدي اللي عليه التهاب.',
    face:'أقصى كمية يوميًا للبالغ 50 كجم ≈ 2 سم كريم (500 مجم) مقسّمة على مرتين.',
    quote:'Canesten HC Cream should be thinly and evenly applied to the affected area twice daily and rubbed in gently. Treatment should be for a maximum of 7 days.',
    quote2:'A total daily dose of 10 mg cream per kg body weight should not be exceeded. For an adult weighing 50 kg the maximum daily dose is 500 mg cream which equals approximately 2 cm of cream to be divided into 2 applications per day.',
    potencyQuote:'Each gram of cream contains 10mg clotrimazole and 11.2mg hydrocortisone acetate (equivalent to 10mg hydrocortisone).',
    compQuote:'Each gram of cream contains 10mg clotrimazole and 11.2mg hydrocortisone acetate (equivalent to 10mg hydrocortisone).',
    src:'Canesten HC Cream — SmPC 4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/6970/smpc'
  },
  'hydrocortisone|oxytetracycline':{
    label:'أوكسي تتراسيكلين هيدروكلوريد 3% + هيدروكورتيزون 1%',
    comp:'أوكسي تتراسيكلين 30 مجم/جم + هيدروكورتيزون 10 مجم/جم',
    salt:'هيدروكورتيزون (قاعدة)',
    use:'بعد تنظيف المكان كويس: كمية صغيرة من المرهم تُدهن بلطف — من مرتين لـ4 مرات يوميًا',
    maxDur:'7 أيام من غير تحسّن ⇒ وقّف',
    potency:'خفيف (mild)',
    why:'مضاد بكتيري واسع المدى + كورتيزون خفيف — للالتهابات الجلدية البكتيرية المصحوبة بالتهاب.',
    quote:'After thorough cleansing of the affected skin areas, a small amount of the ointment should be applied gently. Applications should be made two to four times daily.',
    quote2:'Terra-Cortril Ointment should not be continued for more than seven days in the absence of any clinical improvement, since in this situation occult extension of infection may occur due to the masking effect of the steroid.',
    potencyQuote:'Each gram of Terra-Cortril Ointment contains 30mg oxytetracycline as oxytetracycline hydrochloride Ph. Eur. and 10mg hydrocortisone Ph. Eur.',
    compQuote:'Each gram of Terra-Cortril Ointment contains 30mg oxytetracycline as oxytetracycline hydrochloride Ph. Eur. and 10mg hydrocortisone Ph. Eur.',
    src:'Terra-Cortril Ointment — SmPC 4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/1995/smpc'
  },
  'clioquinol|hydrocortisone':{
    label:'كليوكينول 3% + هيدروكورتيزون 1%',
    comp:'كليوكينول 3% + هيدروكورتيزون 1%',
    salt:'هيدروكورتيزون (قاعدة)',
    use:'طبقة رقيقة على المكان المصاب — من مرتين لـ3 مرات يوميًا',
    maxDur:'لو مفيش تحسّن في أسبوع ⇒ وقّف',
    potency:'خفيف (mild)',
    why:'مضاد بكتيري ومضاد فطري + كورتيزون خفيف — لالتهابات الجلد المصحوبة بعدوى.',
    face:'ممنوع على المساحات الكبيرة أو الجلد المتآكل — وممنوع تحت تغطية محكمة.',
    quote:'Apply VIOFORM HYDROCORTISONE (clioquinol/hydrocortisone) to the affected area in a thin layer 2 to 3 times daily.',
    quote2:'If no improvement occurs within 1 week, therapy should be discontinued.',
    potencyQuote:'Clioquinol 3% and hydrocortisone 1% cream',
    compQuote:'Clioquinol 3% and hydrocortisone 1% cream',
    src:'Vioform Hydrocortisone Cream — Product Monograph, Dosage and Administration (Knight Therapeutics, CA)',
    url:'https://knighttx.com/CA/products_info/Vioform-EN.pdf'
  },
  'balsam peru|benzyl benzoate|bismuth oxide|bismuth subgallate|hydrocortisone|zinc oxide':{
    label:'بلسان بيرو + بنزيل بنزوات + أكسيد بزموت + بزموت سبجالات + هيدروكورتيزون أسيتات 0.25% + أكسيد زنك',
    comp:'هيدروكورتيزون أسيتات 0.25% + بلسان بيرو + بنزيل بنزوات + أكسيد بزموت + بزموت سبجالات + أكسيد زنك',
    salt:'هيدروكورتيزون أسيتات 0.25%',
    use:'بعد تنظيف المكان وتجفيفه: يُدهن المرهم على شاش أو بالكانيولا جوه الشرج — بالليل والصبح وبعد كل تبرز (بحد أقصى 4 مرات يوميًا)',
    maxDur:'أسبوع واحد بالكتير',
    potency:'خفيف (mild) — تركيز 0.25% بس',
    why:'كورتيزون خفيف + مواد مهدئة ومطهرة — للبواسير والالتهاب حول الشرج.',
    quote:'Apply ointment to the affected area at night, in the morning and after each evacuation up to a maximum of 4 applications a day. Thoroughly cleanse the affected area, dry and apply ointment on a gauze dressing. For internal conditions use rectal nozzle provided.',
    quote2:'Use for a maximum period of one week. Prolonged or excessive use may produce systemic corticosteroid effects. Do not use for more than 7 days unless under the direction of a doctor.',
    potencyQuote:'Each 100g of ointment contains: Hydrocortisone acetate 0.25g',
    compQuote:'Each 100g of ointment contains: Hydrocortisone acetate 0.25g',
    src:'Anusol HC Ointment — SmPC 4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/1719/smpc'
  },
  'hydrocortisone|pramoxine':{
    label:'هيدروكورتيزون أسيتات 1% + براموكسين هيدروكلوريد 1%',
    comp:'هيدروكورتيزون أسيتات 1% + براموكسين هيدروكلوريد 1%',
    salt:'هيدروكورتيزون أسيتات',
    use:'طبقة رقيقة على المكان المصاب من 3 لـ4 مرات يوميًا حسب شدة الحالة',
    maxDur:'مفيش مدة قصوى محددة في الملصق — الاستخدام المطول أو على مساحات كبيرة بيزود الامتصاص',
    potency:'خفيف (mild)',
    why:'كورتيزون خفيف + مخدّر موضعي — للحكة والألم المصحوبين بالالتهاب الجلدي.',
    quote:'Topical corticosteroids are generally applied to the affected area as a thin film three to four times daily depending on the severity of the condition.',
    quote2:'Topically applied corticosteroids can be absorbed in sufficient amounts to produce systemic effects.',
    potencyQuote:'Pramosone Cream 1% is a topical preparation containing hydrocortisone acetate 1% w/w and pramoxine hydrochloride 1% w/w.',
    compQuote:'Pramosone Cream 1% is a topical preparation containing hydrocortisone acetate 1% w/w and pramoxine hydrochloride 1% w/w.',
    src:'Pramosone Cream — Prescribing Information, Dosage and Administration (DailyMed, US)',
    url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=6a9fb75b-a2f7-4eca-8dce-d7eb5c122476'
  },
  'hydrocortisone|lactic acid|urea':{
    label:'يوريا 10% + حمض اللاكتيك 5% + هيدروكورتيزون 1%',
    comp:'يوريا 10% + حمض اللاكتيك 5% + هيدروكورتيزون 1%',
    salt:'هيدروكورتيزون (قاعدة)',
    use:'يُدهن على المكان المصاب مرتين يوميًا',
    maxDur:'تحت 3 سنين: ممنوع العلاج المستمر أكتر من 3 أسابيع',
    potency:'خفيف (mild)',
    why:'مقشّر مرطّب (يوريا + لاكتيك) + كورتيزون خفيف — للجلد الجاف السميك الملتهب.',
    face:'لو حصل لسعة على جرح مفتوح أو غشاء مخاطي: اغسله بماء. لو اللسعة مانعة الاستخدام، خففه بكمية مساوية من الكريم المائي.',
    quote:'Apply twice daily to the affected areas or as directed by the physician.',
    quote2:'Continuous treatment longer than three weeks should be avoided in patients under the age of three years because of the possibility of adrenocortical suppression and growth retardation.',
    potencyQuote:'Urea 10.0 % w/w · Lactic acid 5.0 % w/w · Hydrocortisone 1.0 % w/w',
    compQuote:'Urea 10.0 % w/w · Lactic acid 5.0 % w/w · Hydrocortisone 1.0 % w/w',
    src:'Calmurid HC Cream — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/19151/Licence_PA22743-003-001_23052019162507.pdf'
  },
  'cinchocaine|hydrocortisone':{
    label:'سنكوكايين هيدروكلوريد 0.5% + هيدروكورتيزون 0.5%',
    comp:'سنكوكايين هيدروكلوريد 5 مجم/جم + هيدروكورتيزون 5 مجم/جم',
    salt:'هيدروكورتيزون (قاعدة)',
    use:'مرتين يوميًا (صبح وليل) وبعد كل تبرز — على منطقة الشرج والمستقيم والجلد حواليهم بس',
    maxDur:'7 أيام بالكتير',
    potency:'خفيف (mild)',
    why:'كورتيزون خفيف + مخدّر موضعي — للبواسير والشق الشرجي والألم حول الشرج.',
    face:'الاستخدام المتكرر أو المطول بيزود احتمال التحسس، خصوصًا من السنكوكايين.',
    quote:'Apply the ointment twice a day (morning and evening) and after each bowel movement, or as prescribed by the doctor.',
    quote2:'Treatment with Uniroid-HC Ointment should be limited to seven days. Patients should be advised to return to their doctor if the condition persists beyond this time.',
    potencyQuote:'Each gram of ointment contains hydrocortisone 5 mg and cinchocaine hydrochloride 5 mg',
    compQuote:'Each gram of ointment contains hydrocortisone 5 mg and cinchocaine hydrochloride 5 mg',
    src:'Uniroid-HC Ointment — SmPC 4.2 (emc)',
    url:'https://www.medicines.org.uk/emc/product/1718/smpc'
  }
};
function dsTopComboKey(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(!a) return '';
    const toks=a.split(/[+,]/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
    if(toks.length<2) return '';
    const map=x=>{
      let t=x.replace(/\s*\d+(?:[.,]\d+)?\s*%/g,'').replace(/\s*\(.*\)$/,'').trim();
      t=t.replace(/\s+(nitrate|acetate|hydrochloride|sodium|base|dihydrate|monohydrate|sulphate|sulfate)$/,'').trim();
      if(t==='framycetine') t='framycetin';
      if(t==='esculoside'||t==='esculin') t='aesculin';
      if(/^(fucidic|fusidic)( acid)?$/.test(t)||t==='fusidate') t='fusidic acid';
      if(/hydrocortisone$/.test(t)) t='hydrocortisone';
      return t;
    };
    const norm=[...new Set(toks.map(map))].sort();
    return norm.join('|');
  }catch(e){ return ''; }
}
function dsTopComboReasonHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(a.indexOf('hydrocortisone')<0) return '';
    if(a.indexOf('+')<0 && a.indexOf(',')<0) return '';
    const k=dsTopComboKey(row);
    if(!k || window.DS_TOP_COMBO[k]) return '';
    const form=String(row&&row.form||'');
    if(!/كريم|مرهم|cream|ointment/i.test(form)) return '';
    const nm=form+' '+String(row&&row.en||'')+' '+String(row&&row.ar||'');
    if(/قطرة|نقط|lotion|لوشن|جل|gel|بخاخ|spray|شامبو|لبوس|suppos|فيال|vial|حقن|inject|eye|ear|عيني|للعين|عين|أذن|اذن|أنف|انف/i.test(nm)) return '';
    const parts=String(row&&row.activeRaw||row&&row.active||'').split(/[+,]/).map(x=>x.trim()).filter(Boolean);
    return '<div data-dscombo="2"><div class="ds-dose-big" style="font-size:17px;">تركيبة موضعية — '+esc(parts.join(' + '))+'</div>'+
      '<div class="empty-state">مفيش نشرة مسجّلة عندنا بنفس التركيبة كاملة (كل مادة وكل تركيز)، فمفيش جرعة معتمدة نعرضها للشكل ده.</div>'+
      '<div class="ds-ref">السبب مكتوب صريح: أي رقم من نشرة تركيبة تانية أو من مادة واحدة مش صالح للتركيبة دي. راجع نشرة الصنف نفسه.</div></div>';
  }catch(e){ return ''; }
}
function dsTopComboHtml(row){
  try{
    const k=dsTopComboKey(row);
    if(!k) return '';
    const C=window.DS_TOP_COMBO[k];
    if(!C) return '';
    const form=String(row&&row.form||'');
    const nm=form+' '+String(row&&row.en||'')+' '+String(row&&row.ar||'');
    if(!/كريم|مرهم|cream|ointment/i.test(form)) return '';
    if(/قطرة|نقط|lotion|لوشن|جل|gel|بخاخ|spray|شامبو|لبوس|suppos|فيال|vial|حقن|inject/i.test(nm)) return '';
    if(/eye|ear|عيني|للعين|عين|أذن|اذن|أنف|انف/i.test(nm)) return '';
    const pack=String((row&&(row.strength||row.st))||'');
    return '<div data-dscombo="1"><div class="ds-dose-big" style="font-size:17px;">تركيبة موضعية — '+esc(C.label)+'</div>'+
      '<div class="ds-hint" style="font-size:13px;">'+esc(C.why)+'</div>'+
      '<div class="ds-dose-big" style="font-size:15px;">طريقة الاستخدام: '+esc(C.use)+'</div>'+
      '<div class="dg-kv"><span>أقصى مدة</span><b>'+esc(C.maxDur)+'</b></div>'+
      '<div class="dg-kv"><span>قوة الكورتيزون</span><b>'+esc(C.potency)+'</b></div>'+
      (C.face? '<div class="ds-hint" style="color:#B8443A;font-size:13px;">'+esc(C.face)+'</div>':'')+
      (C.age? '<div class="dg-kv"><span>السن</span><b>'+esc(C.age)+'</b></div>':'')+
      (pack? '<div class="dg-kv"><span>العلبة</span><b dir="ltr" style="unicode-bidi:isolate;">'+esc(pack)+'</b></div>':'')+
      '<div class="ds-ref">الجرعة هنا «طريقة استخدام» مش رقم مجم — والتركيزات مكتوبة من النشرة. لو علبتك مكتوب عليها تركيز غير اللي فوق، راجع النشرة.</div>'+
      '<button type="button" class="ds-srcbtn" id="dsSrcBtn">▾ المرجع والنص الأصلي</button>'+
      '<div class="ds-srcblock" id="dsSrcBlock">'+
      '<div class="ds-quote">'+esc(C.compQuote)+'</div>'+
      '<div class="ds-quote">'+esc(C.quote)+'</div>'+
      '<div class="ds-quote">'+esc(C.quote2)+'</div>'+
      '<div class="ds-quote">'+esc(C.potencyQuote)+'</div>'+
      '<div class="ds-src">منقولة حرفيًا من '+esc(C.src)+' · <a href="'+C.url+'" target="_blank" rel="noopener">افتح المصدر</a></div>'+
      '</div></div>';
  }catch(e){ return ''; }
}


// ===== ديكساميثازون للعين (قطرة/مرهم) — Maxidex 0.1% + Tobradex =====
window.DS_DEX_EYE={
  warn:'كورتيزون للعين — ممنوع من غير إشراف طبيب عيون، والضغط على العين لازم يتقاس لو الاستخدام طال.',
  alone:{src:'MAXIDEX 0.1% w/v eye drops — SmPC 4.2 (emc)', url:'https://www.medicines.org.uk/emc/product/840/smpc',
    compQuote:'MAXIDEX 0.1% w/v, eye drops, suspension — Dexamethasone 0.1% w/v',
    rows:[
      {k:'التهاب شديد', q:'Severe inflammations require one to two drops instilled into the eye every thirty to sixty minutes until a satisfactory response occurs.'},
      {k:'بعد التحسن', q:'When a favourable response has been observed reduce the dosage towards one drop every four hours.'},
      {k:'المدة والسن', q:'Topical corticosteroids should not be used for longer than one week except under ophthalmic supervision, with regular checks of intraocular pressure. There is no evidence of safety in use in children under two years of age.'},
      {k:'ممنوع في', q:'Vaccinia, varicella, or other viral diseases of cornea and conjunctiva (except herpes zoster keratitis) • Herpes simplex keratitis • Fungal diseases of ocular structures or untreated parasitic eye infections • Mycobacterial ocular infections • Acute, untreated bacterial infections'}
    ]},
  tobra:{src:'Tobrasone/Tobradex 3mg/ml/1mg/ml eye drops — SmPC 4.2 (emc)', url:'https://www.medicines.org.uk/emc/product/1324/smpc',
    compQuote:'Each ml contains: tobramycin 3 mg, dexamethasone 1 mg',
    rows:[
      {k:'الكبار (والأطفال 2 سنة وأكثر بنفس الجرعة)', q:'One drop instilled into the conjunctival sac(s) every 4 to 6 hours while the patient is awake. During the initial 24 to 48 hours, the dosage may be increased to one drop every two hours while the patient is awake. Dosing should continue for 14 days not to exceed a maximum of 24 days. Frequency should be decreased gradually as warranted by improvement in clinical signs.'},
      {k:'قبل الاستخدام', q:'Shake the bottle well before use.'}
    ]},
  tobraOint:{src:'TOBRADEX 0.3% + 0.1% sterile ophthalmic ointment — SmPC 4.2 (FDA Ghana)', url:'https://fdaghana.gov.gh/wp-content/uploads/2025/08/Tobradex-0.3_-0.1-eye-ointment-tobramycin_dexamethasone-SMPC.pdf',
    compQuote:'1 g of ointment contains 3 mg tobramycin and 1 mg dexamethasone.',
    rows:[
      {k:'الجرعة', q:'Apply a small amount (approximately 1 cm of the ointment) into the conjunctival sac(s) up to 3 or 4 times daily.'}
    ]},
  maxDrops:{src:'MAXITROL Eye Drops — SmPC 4.2 (emc)', url:'https://www.medicines.org.uk/emc/product/841/smpc',
    compQuote:'1 ml suspension contains 1 mg dexamethasone, 6000 IU polymyxin B sulphate, 3500 IU neomycin sulphate (as base).',
    rows:[
      {k:'الجرعة', q:'Apply one or two drops to each affected eye up to six times daily or, more frequently if required.'}
    ]},
  maxOint:{src:'MAXITROL Ointment — SmPC 4.2 (emc)', url:'https://www.medicines.org.uk/emc/product/842/smpc',
    compQuote:'1 gram ointment contains 1 mg dexamethasone, 6000 IU polymyxin B sulphate, and 3500 IU neomycin sulphate (as base).',
    rows:[
      {k:'الجرعة', q:'Apply a small amount into the conjunctival sac(s) up to three to four times daily or, may be used adjunctively with drops at bedtime.'}
    ]}
};
function dsDexEyeHtml(row){try{
  const a=String(row&&row.active||'').toLowerCase();
  if(!/(^|[^a-z])dexamethasone([^a-z]|$)/.test(a)) return '';
  const nm=String(row&&row.en||'')+' '+String(row&&row.ar||'')+' '+String(row&&row.form||'');
  if(!/eye|ophth|عين|قطرة عين|نقط عين|مرهم عين/i.test(nm)) return '';
  if(/\botic\b|قطرة أذن|نقط أذن|للأذن|للاذن/i.test(nm) && !/eye|ophth|عين/i.test(nm)) return '';
  const form=String(row&&row.form||'');
  if(/أمبول|امبول|فيال|vial|amp|أقراص|اقراص|tablet|كبسول|cap|شراب|syrup|lotion|لوشن|كريم|cream/i.test(form)) return '';
  const C=window.DS_DEX_EYE;
  const toks=a.split(/[+,]/).map(x=>x.trim()).filter(Boolean);
  const isOint=/مرهم|ointment/i.test(String(row&&row.form||'')+' '+String(row&&row.en||''));
  let sub=null;
  if(toks.length===1) sub=C.alone;
  else if(toks.length===2 && toks.some(x=>/tobramycin/.test(x))) sub=isOint?C.tobraOint:C.tobra;
  else if(toks.length===3 && toks.some(x=>/neomycin/.test(x)) && toks.some(x=>/polymyxin/.test(x))) sub=isOint?C.maxOint:C.maxDrops;
  if(!sub) return '';
  const rows=sub.rows.map(r=>`<div style="border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;">
    <div style="font-weight:800;font-size:13px;margin-bottom:6px;">${esc(r.k)}</div>
    <div class="ds-quote" style="margin-top:4px;">${esc(r.q)}</div></div>`).join('');
  return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(C.warn)}</div>
    <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">${esc(form||'قطرة عين')} — ديكساميثازون</div>
    <div class="ds-quote" style="margin-top:6px;">${esc(sub.compQuote)}</div>${rows}
    <div class="ds-src">منقولة حرفيًا من ${esc(sub.src)} · <a href="${esc(sub.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}


// ===== جرعات الكبار للأشكال الصلبة (أقراص/كبسولات/أكياس) — مربوطة بالتركيز ====="
window.DS_SOLID_ADULT={
  acetylcysteine:{
    mg:[600],
    rows:[['كبار','600 مجم مرة يوميًا'],['أقل من سنتين','ممنوع']],
    quote:'Adults: 600 mg acetylcysteine once daily. Children under 2 years of age: Acetylcysteine is contraindicated in children 0 to 2 years.',
    src:'Acetylcysteine 600 mg effervescent tablets — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/29750/Licence_PA23138-003-001_27092022151400.pdf'
  },
  etoricoxib:{
    mg:[30,60,90,120],
    rows:[['خشونة المفاصل','30 مجم مرة يوميًا — تزيد لـ60 مجم'],['الروماتويد والتهاب الفقار','60 مجم مرة يوميًا — تزيد لـ90 مجم'],['نوبة النقرس الحادة','120 مجم مرة يوميًا']],
    quote:'Osteoarthritis: The recommended dose is 30 mg once daily. In some patients with insufficient relief from symptoms, an increased dose of 60 mg once daily may increase efficacy. Rheumatoid arthritis: The recommended dose is 60 mg once daily. In some patients with insufficient relief from symptoms, an increased dose of 90 mg once daily may increase efficacy. Ankylosing spondylitis: The recommended dose is 60 mg once daily. In some patients with insufficient relief from symptoms, an increased dose of 90 mg once daily may increase efficacy. Acute gouty arthritis: The recommended dose is 120 mg once daily. In clinical trials for acute gouty arthritis, etoricoxib was given for 8 days.',
    src:'Arcoxia 90 mg film-coated tablets — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/10617/smpc'
  },
  citicoline:{
    mg:[500],
    rows:[['كبار','500–1000 مجم يوميًا'],['الجرعة اليومية الأكثر فاعلية في الدراسات','500–2000 مجم يوميًا'],['إصابات الرأس','فموي 500 مجم – 2 جم يوميًا، والعلاج 12 أسبوع أو أكثر'],['أقل من ٥٠٠ مجم','الجرعة الأقل من كبسولة واحدة مش منصوح بيها']],
    quote:'Posología y método de administración: La dosis de Citicolina recomendada generalmente es de 500 a 1000 mg diarios. Los estudios clínicos indican que la dosis oral diaria más efectiva para Citicolina varía de 500 a 2000 mg diarios. Tratamiento de los traumatismos craneoencefálicos y secuelas - Administración oral: Adultos: entre 500 mg y 2 g/día iniciando el tratamiento en las primeras 24 horas de producido el traumatismo. El tratamiento se debe prolongar 12 semanas o más.',
    src:'Citicolina — Resumen de las Características del Producto 4.2 (CECMED, CU)',
    url:'https://www.cecmed.cu/file/4662/download?token=fnJNA-Fy'
  },
  rivastigmine:{
    mg:[1.5,3,4.5,6],
    rows:[['الجرعة الابتدائية','1.5 مجم مرتين يوميًا مع الفطار والعشاء'],['زيادة الجرعة','لو اتحملت كويس بعد أسبوعين على الأقل: 3 مجم مرتين يوميًا'],['بعد كده','4.5 مجم ثم 6 مجم مرتين يوميًا — حسب التحمل'],['أقصى جرعة','6 مجم مرتين يوميًا'],['طريقة الاستخدام','الكبسولات تُبلع كاملة']],
    quote:'Rivastigmine should be administered twice a day, with morning and evening meals. The capsules should be swallowed whole. Initial dose: 1.5 mg twice a day. Dose titration: The starting dose is 1.5 mg twice a day. If this dose is well tolerated after a minimum of two weeks of treatment, the dose may be increased to 3 mg twice a day. Subsequent increases to 4.5 mg and then 6 mg twice a day should also be based on good tolerability of the current dose.',
    src:'Exelon — EPAR Product Information 4.2 (EMA)',
    url:'https://www.ema.europa.eu/en/documents/product-information/exelon-epar-product-information_en.pdf'
  },
  mirogabalin:{
    mg:[2.5,5,10,15],
    rows:[['بداية العلاج','5 مجم مرتين يوميًا'],['الزيادة','5 مجم كل مرة بفاصل أسبوع على الأقل'],['الجرعة المستهدفة','15 مجم مرتين يوميًا'],['حسب العمر والأعراض','بين 10 و15 مجم مرتين يوميًا'],['قصور كلوي','الجرعة والفواصل بتتعدل حسب الكرياتينين']],
    quote:'通常、成人には、ミロガバリンとして初期用量1回5mgを1日2回経口投与し、その後1回用量として5mgずつ1週間以上の間隔をあけて漸増し、1回15mgを1日2回経口投与する。なお、年齢、症状により1回10mgから15mgの範囲で適宜増減し、1日2回投与する。腎機能障害患者に投与する場合は、次の表に示すクレアチニンクリアランス値を参考として投与量及び投与間隔を調節すること。',
    src:'タリージェ錠 (Tarlige / mirogabalin) — 電子添文 用法及び用量 (PMDA, JP)',
    url:'https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/430574_1190026F1028_1_14'
  },
  thioctic:{
    key:'thioctic', mg:[600],
    rows:[['كبار','قرص واحد 600 مجم مرة يوميًا — حوالي نص ساعة قبل الفطار'],['طريقة الاستخدام','على معدة فاضية، يُبلع القرص كامل مع كمية كافية من سوائل'],['مدة العلاج','الاعتلال العصبي السكري مرض مزمن — ممكن يحتاج علاج طويل'],['أطفال ومراهقين','ممنوع — مفيش خبرة سريرية']],
    quote:'Lieto vienu Thioctacid HR 600 mg apvalkoto tableti (atbilst 600 mg tioktiskābes) vienu reizi dienā, apmēram pusstundu pirms brokastīm, ja nav ordinēts citādi. Ja perifēriskas (sensomotoriskas) diabētiskas polineiropātijas simptomi ir smagi, sākumā ieteicama tioktiskābes parenterāla terapija. Lietošanas veids: Thioctacid HR 600 mg jālieto tukšā dūšā, tabletes norijot veselas un uzdzerot pietiekami daudz šķidruma. Ārstēšanas ilgums: Tā kā diabētiskā neiropātija ir hroniska slimība, iespējams, ir nepieciešama ilgstoša terapija. Pediatriskā populācija: Thioctacid HR 600 mg ir kontrindicēts bērniem.',
    src:'Thioctacid HR 600 mg apvalkotās tablets — SmPC 4.2 (ZVA, LV)',
    url:'https://dati.zva.gov.lv/zalu-registrs/info/96-0380/smpc'
  },
  linezolid:{
    mg:[600],
    rows:[['كبار','600 مجم (قرص) مرتين يوميًا'],['مدة العلاج','10–14 يوم متواصل (الالتهاب الرئوي المكتسب من المستشفى/المجتمع والتهاب الجلد والأنسجة اللينة المعقّد)'],['أقصى مدة','28 يوم'],['كبار السن / قصور كلوي','مفيش تعديل في الجرعة']],
    quote:'Recommended dosage and duration of treatment for adults: The maximum treatment duration is 28 days. The dose recommendation for the solution for infusion and the tablets/granules for oral suspension are identical and are as follows: Nosocomial pneumonia, community acquired pneumonia, complicated skin and soft tissue infections - 600 mg twice daily for 10-14 consecutive days. Elderly: No dose adjustment is required. Renal impairment: No dose adjustment is required.',
    src:'Zyvox 600 mg Film-Coated Tablets — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/1688/smpc'
  },
  dapoxetine30:{
    key:'dapoxetine', mg:[30],
    rows:[['رجال ١٨–٦٤ سنة','30 مجم (قرص) قبل النشاط الجنسي بـ1–3 ساعات'],['التكرار','مرة واحدة كل 24 ساعة كحد أقصى — ومش استخدام يومي مستمر'],['لو الاستجابة مش كافية','ممكن تزيد لـ60 مجم بشرط مفيش أعراض جانبية متوسطة/شديدة'],['أكبر من ٦٥ سنة','مش منصوح بيه']],
    quote:'Adult men (aged 18 to 64 years): The recommended starting dose for all patients is 30 mg, taken as needed approximately 1 to 3 hours prior to sexual activity. Treatment with Priligy should not be initiated with the 60 mg dose. Priligy is not intended for continuous daily use. Priligy should be taken only when sexual activity is anticipated. Priligy must not be taken more frequently than once every 24 hours. If the individual response to 30 mg is insufficient and the patient has not experienced moderate or severe adverse reactions or prodromal symptoms suggestive of syncope, the dose may be increased to a maximum recommended dose of 60 mg taken as needed approximately 1 to 3 hours prior to sexual activity.',
    src:'Priligy 60 mg film-coated tablets — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/29543/Licence_PA1113-033-002_08072026135224.pdf'
  },
  dapoxetine60:{
    key:'dapoxetine', mg:[60],
    rows:[['رجال ١٨–٦٤ سنة','60 مجم قبل النشاط الجنسي بـ1–3 ساعات — بس بعد ما يبدأ بـ30 مجم'],['ممنوع','البداية بـ60 مجم مباشرة'],['التكرار','مرة واحدة كل 24 ساعة كحد أقصى'],['أكبر من ٦٥ سنة','مش منصوح بيه']],
    quote:'Adult men (aged 18 to 64 years): The recommended starting dose for all patients is 30 mg, taken as needed approximately 1 to 3 hours prior to sexual activity. Treatment with Priligy should not be initiated with the 60 mg dose. Priligy is not intended for continuous daily use. Priligy should be taken only when sexual activity is anticipated. Priligy must not be taken more frequently than once every 24 hours. If the individual response to 30 mg is insufficient and the patient has not experienced moderate or severe adverse reactions or prodromal symptoms suggestive of syncope, the dose may be increased to a maximum recommended dose of 60 mg taken as needed approximately 1 to 3 hours prior to sexual activity.',
    src:'Priligy 60 mg film-coated tablets — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/29543/Licence_PA1113-033-002_08072026135224.pdf'
  },
  ambroxol:{
    mg:[30],
    rows:[['كبار','قرص واحد (30 مجم) 3 مرات يوميًا (كل 8 ساعات) — أقصى 90 مجم في اليوم'],['لو محتاج جرعة أعلى','قرصين (60 مجم) مرتين يوميًا (كل 12 ساعة) — أقصى 120 مجم في اليوم'],['أطفال','المستحضر ده للكبار بس — ممنوع للأطفال']],
    quote:'Adultos: 1 comprimido (30 mg de ambroxol hidrocloruro), 3 veces al día (cada 8 horas), lo que significa un máximo diario de 90 mg de ambroxol hidrocloruro. El efecto terapéutico puede potenciarse con la administración de 2 comprimidos (60 mg de ambroxol hidrocloruro), 2 veces al día (cada 12 horas), lo que significa un máximo diario de 120 mg de ambroxol hidrocloruro. Niños: Este medicamento está indicado sólo para adultos. Los niños no lo pueden tomar.',
    src:'Mucosan 30 mg comprimidos — Ficha Técnica 4.2.1 (AEMPS, ES)',
    url:'https://cima.aemps.es/cima/dochtml/ft/56154/FT_56154.html'
  },
  ambroxolSR:{
    key:'ambroxol', mg:[75],
    rows:[['كبار','كبسولة واحدة ممتدة المفعول (75 مجم) مرة واحدة يوميًا'],['طريقة الاستخدام','تُبلع الكبسولة كاملة مع كمية كافية من ماء أو شاي أو عصير — من غير ما تتكسر'],['لو مفيش تحسن بعد 4–5 أيام','راجع الطبيب']],
    quote:'The usual dosage is one prolonged-release capsule (equivalent to 75 mg ambroxol hydrochloride/day) once daily. MUCOSOLVAN once-daily prolonged-release capsules can be taken with or without food and should be swallowed whole with sufficient amounts of liquid (e.g., water, tea or fruit juice). You should consult a doctor if your symptoms worsen or if there is no improvement after 4–5 days.',
    src:'Mucosolvan 24 Hours Capsule 75 mg (ambroxol hydrochloride, prolonged-release) — product information, dosage section (HSA/NDF, Singapore)',
    url:'https://www.ndf.gov.sg/about-drugs/product-information/sin13373p/'
  },
  bisacodyl:{
    mg:[5],
    rows:[['كبار','قرص واحد إلى قرصين (5–10 مجم) مرة يوميًا قبل النوم'],['أقل من ١٨ سنة','ممنوع'],['طريقة الاستخدام','يُبلع القرص كامل مع كمية كافية من الماء — يبدأ بأقل جرعة']],
    quote:'Adults: 1 to 2 coated tablets (5-10 mg) daily before bedtime. Should not be used in children or adolescents under the age of 18 years. It is recommended to start with the lowest dose. It is recommended to take the coated tablets at night to have a bowel movement the following morning. They should be swallowed whole with an adequate amount of fluid.',
    src:'Dulcolax Adult 5 mg Gastro-resistant Tablets — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/361/smpc'
  },
  bisacodylSupp:{
    key:'bisacodyl', needSupp:true, route:'شرجي', mg:[10],
    rows:[['١٢ سنة وأكثر','لبوسة واحدة 10 مجم مرة يوميًا'],['أقل من ١٢ سنة','ممنوع'],['طريقة الاستخدام','تُدخل في فتحة الشرج بالسن المدبب الأول — بتأثر عادةً في 20 دقيقة (10–30 دقيقة)']],
    quote:'Adults and children over 12 years: one 10 mg suppository daily for immediate effect. Should not be used in children and adolescents under the age of 12 years. Instructions for use: Suppositories are usually effective in about 20 minutes (usual range 10 to 30 minutes). They should be unwrapped and inserted into the rectum pointed end first.',
    src:'Dulcolax Twelve Plus 10 mg Suppositories — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/11240/smpc'
  },
  diclofenacPot50:{
    key:'diclofenac', needSach:true, mg:[50],
    rows:[['كبار','الجرعة الأولية 100–150 مجم في اليوم مقسّمة على 3 جرعات — والحالات الأخف 50–100 مجم في اليوم'],['دورة شهرية مؤلمة','50–150 مجم في اليوم، تبدأ بـ50–100 وتزيد لحد 200 مجم كحد أقصى'],['الصداع النصفي','كيس واحد 50 مجم أول ما تبدأ الأعراض'],['طريقة الاستخدام','يُذاب الكيس في كوباية ماء عادي (مش غازي) ويتقلّب ويُشرب — يُفضل قبل الأكل'],['مبدأ عام','أقل جرعة فعّالة لأقصر مدة']],
    quote:'Undesirable effects may be minimised by using the lowest effective dose for the shortest duration necessary to control symptoms (see section 4.4). The contents of the sachet should be dissolved with stirring in a glass of natural (non-carbonated) water. The solution may remain slightly opalescent, but this should not influence the efficacy of the preparation. The solution should be swallowed preferably before meals. Adults The recommended initial daily dosage is 100-150mg. In milder cases, 50-100mg daily are usually sufficient. The daily dosage should generally be divided up to 3 doses. In primary dysmenorrhoea the daily dosage should be individually adjusted and is generally 50-150mg. Initially a dose of 50-100mg should be given and, if necessary, raised in the course of several menstrual cycles up to a maximum of 200 mg/day. Treatment should be started upon appearance of the first symptoms and, depending on the symptomatology, continued for a few days. In migraine an initial dose of 50mg should be taken at the first signs of an impending attack.',
    src:'Voltfast Sachets 50mg Powder for Oral Solution (diclofenac potassium) — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/22676/Licence_PA2308-001-001_12062020145121.pdf'
  },
  ketoprofenSupp:{
    key:'ketoprofen', needSupp:true, route:'شرجي', mg:[100],
    rows:[['كبار و١٥ سنة وأكثر','لبوسة واحدة إلى لبوسة (100–200 مجم) في اليوم'],['نوبة حادة قصيرة','لبوسة 100 مجم مرتين في اليوم (200 مجم)'],['أقصى جرعة يومية','200 مجم'],['طريقة الاستخدام','تُدخل في فتحة الشرج — والمدة تكون أقصر ما يمكن'],['قصور كلوي وكبار السن','ابدأ بجرعة أقل وعدّل حسب الحالة']],
    quote:"Pour atténuer les symptômes, la dose efficace la plus faible devra être utilisée pendant la durée la plus courte possible (voir rubrique 4.4). La dose maximale journalière est de 200 mg par jour. Le rapport bénéfice / risque doit être attentivement évalué avant de commencer un traitement à une dose quotidienne de 200 mg et l'utilisation de doses supérieures n'est pas recommandée (voir également rubrique 4.4). · Traitement symptomatique au long cours : 1 à 2 suppositoires à 100 mg, soit 100 à 200 mg par jour, · Traitement symptomatique de courte durée des poussées aiguës : 2 suppositoires à 100 mg par jour, soit 200 mg par jour. Fréquence d'administration La posologie quotidienne est à répartir en 1 à 2 prises par jour. Durée d'administration L'utilisation de la voie rectale doit être la plus courte possible, en raison du risque de toxicité locale surajouté aux risques par voie orale.",
    src:'PROFENID 100 mg, suppositoire (kétoprofène) — RCP 4.2 (ANSM, FR)',
    url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0424522.htm'
  },
  piroxicamInj:{
    key:'piroxicam', inj:true, route:'عضل', mg:[20],
    rows:[['كبار','أمبول واحد 20 مجم عضل مرة واحدة في اليوم — أقصى جرعة يومية 20 مجم'],['فوق ٦٠ سنة','ابدأ بـ10 مجم يوميًا — و20 مجم بس لو الـ10 مش كافية'],['أكبر من ٨٠ سنة','ممنوع'],['طريقة الإعطاء','عضل في عضلة كبيرة — الربع العلوي الخارجي من الأرداف، بتقنية معقّمة'],['مدة الاستخدام','للبداية بس، وبعدها يكمّل بالفم أو اللبوس'],['مبدأ عام','أقل جرعة فعّالة لأقصر مدة — وإعادة تقييم خلال 14 يوم']],
    quote:'The maximum recommended daily dose is 20 mg. Intramuscular use: Piroxicam IM 20 mg/ml Solution for injection Piroxicam IM 20 mg/ml Solution for injection (ampoules) is suitable for initial treatment of acute inflammatory conditions and acute exacerbations of chronic inflammatory conditions. For continuation of treatment, oral or rectal forms (hard capsules, dispersible tablets, Flash tablets or suppositories) should be utilized. The recommended dosage of piroxicam IM 20 mg/ml Solution for injection (ampoules) is identical with the dosage of piroxicam, hard capsules. Intramuscular injection of Piroxicam IM 20 mg/ml Solution for injection (ampoules) should be made using aseptic technique into a large muscle. The preferred site is the upper outer quadrant of the buttock. Before the injection, a slight aspiration is necessary to help avoid direct injection into a blood vessel.',
    src:'Piroxicam 20 mg/ml IM injection — SmPC 4.2 (NAFDAC, NG)',
    url:'https://admin.greenbook.nafdac.gov.ng/uploadImage/smpc_files/2025/05/21/20250521cef4247d-e1eb-51e0-993d-05db4703ac80.pdf'
  },
  ketoprofenInj:{
    key:'ketoprofen', inj:true, route:'عضل', mg:[100],
    rows:[['كبار','100–200 مجم في اليوم عضل — من أمبول لـ2 أمبول، مقسّمين على حقنتين بفاصل 6 ساعات على الأقل'],['أقصى جرعة يومية','200 مجم'],['ممنوع','الحقن الوريدي'],['مدة الحقن العضلي','من 5 لـ15 يوم كحد أقصى — وبعدها يكمّل بالفم أو اللبوس'],['قصور كلوي وكبار السن','ابدأ بجرعة أقل وأقل جرعة فعّالة']],
    quote:'Se debe utilizar la dosis eficaz más baja durante el menor tiempo necesario para aliviar los síntomas. Adultos: 100-200 mg al día, por vía intramuscular. No debe administrarse Orudis 100 mg solución inyectable por vía intravenosa. La dosis recomendada es de 1 a 2 ampollas al día (dividido en 2 inyecciones con un intervalo mínimo de 6 horas). En cuanto se obtenga una respuesta satisfactoria, la administración del medicamento se efectuará por vía oral o rectal. La duración máxima del tratamiento por vía intramuscular es de 5 a 15 días. La dosis máxima diaria es de 200 mg.',
    src:'Orudis 100 mg solución inyectable (ketoprofeno) — Ficha Técnica 4.2 (AEMPS, ES)',
    url:'https://cima.aemps.es/cima/dochtml/ft/55857/FT_55857.html'
  },
  meloxicamInj:{
    key:'meloxicam', inj:true, route:'عضل', mg:[15],
    rows:[['كبار','أمبول واحد 15 مجم عضل مرة واحدة في اليوم'],['أقصى جرعة','ممنوع تزيد عن 15 مجم في اليوم'],['كبار السن / زيادة خطر الأعراض','7.5 مجم في اليوم (نص أمبول 15 مجم)'],['غسيل كلوي','أقصى 7.5 مجم في اليوم (نص أمبول)'],['مدة العلاج','حقنة واحدة للبداية — وفي حالات استثنائية 2–3 أيام كحد أقصى']],
    quote:'1 ampoule of 15 mg once a day, administered intramusculary. DO NOT EXCEED THE DOSE OF 15 mg/day. Treatment will normally be limited to a single injection for treatment initiation, with a maximum duration of administration of 2 to 3 days in exceptional cases (for example, when the oral and rectal route may not be used). Undesirable effects may be minimized by using the lowest effective dose for the shortest duration necessary to control symptoms. Special populations Elderly patients and patients at increased risk of adverse effects In the elderly, the recommended dose is 7.5 mg / day. In patients with an increased risk of side effects, treatment should begin at a dose of 7.5 mg daily (1 / 2 ampoule of 15mg). Renal impairment In patients with renal impairment undergoing hemodialysis, dosage should not exceed 7.5 mg / day (1/2 ampoule of 15mg). No dosage reduction is necessary in patients with mild to moderate renal impairment (ie patients with a creatinine clearance over 25 ml / min).',
    src:'Melox 10 mg/ml solution for injection (meloxicam) — SmPC 4.2 (MPA, SE)',
    url:'https://docetp.mpa.se/LMF/Melox%20solution%20for%20injection%20ENG%20SmPC_09001bee807a4a43.pdf'
  },
  methylpredAcet:{
    key:'methylprednisolone', inj:true, route:'عضل/داخل المفصل', mg:[40], general:true,
    rows:[['كبار','من 0.1 لـ2 مل لكل حقنة — حسب مكان الحقنة والحالة'],['التكرار','ما تتكررش غير لو الأعراض رجعت أو استمرت'],['طريقة الإعطاء','عضل أو داخل المفصل — والحقنة ماتكونش سطحية عشان مايحصلش ضمور تحت الجلد'],['معادلة','4 مجم ميثيل بريدنيزولون = 5 مجم بريدنيزون']],
    quote:"Equivalence anti-inflammatoire (équipotence) pour 5 mg de prednisone: 4 mg de méthylprednisolone. Posologie 1/10 à 2 mL par injection selon le lieu de l'injection et l'affection à traiter. Il faut éviter que l'injection ne soit trop superficielle en raison du risque d'atrophie sous-cutanée. L'injection ne sera répétée qu'en cas de réapparition ou de persistance des symptômes.",
    src:'DEPO-MEDROL 40 mg/1 mL, suspension injectable (méthylprednisolone acétate) — RCP 4.2 (ANSM, FR)',
    url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0442300.htm'
  },
  methylpredSucc:{
    key:'methylprednisolone', inj:true, route:'عضل/وريد', mg:[500,1000],
    rows:[['كبار','الجرعة بتتحدد حسب الحالة — الجرعة الأولية من 10 لـ500 مجم'],['رفض الطعم','لحد 1 جم في اليوم — ومحدودة بـ48–72 ساعة'],['الربو الحاد','40 مجم وريد وتتكرر حسب الاستجابة'],['طريقة الإعطاء','وريد أو عضل — لحد 250 مجم وريد على 5 دقايق على الأقل، والجرعات العالية على 30 دقيقة على الأقل'],['التوقيف','بالتدريج مش مرة واحدة']],
    quote:'This medicine may be administered intravenously or intramuscularly, the preferred method for emergency use being intravenous injection given over a suitable time interval. When administering methylprednisolone in high doses intravenously it should be given over a period of at least 30 minutes. Doses up to 250 mg should be given intravenously over a period of at least five minutes. Dosage requirements are variable and must be individualized on the basis of the disease under treatment, its severity and the response of the patient over the entire duration of treatment. Adults: Dosage should be varied according to the severity of the condition, initial dosage will vary from 10 to 500 mg. In the treatment of graft rejection reactions following transplantation, a dose of up to 1 g/day may be required. Treatment at these doses should be limited to a 48-72 hour period until the patient condition has stabilised, as prolonged high dose corticosteroid therapy can cause serious corticosteroid induced side-effects. In patients with status asthmaticus methylprednisolone may be given at a dose of 40 mg intravenously, repeated as dictated by patient response.',
    src:'Solu-Medrone 40 mg powder for solution for injection (methylprednisolone sodium succinate) — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/1550/smpc'
  },
  aceclofenac:{
    mg:[100],
    rows:[['كبار','قرص واحد (100 مجم) صباحًا وقرص مساءً — يعني 200 مجم في اليوم'],['أقل من ١٨ سنة','مش منصوح بيه — مفيش بيانات'],['قصور كبدي','ابدأ بـ100 مجم في اليوم'],['طريقة الاستخدام','يُبلع القرص كامل مع كمية كافية من سائل — يُفضل مع الأكل أو بعده'],['مبدأ عام','أقل جرعة فعّالة لأقصر مدة']],
    quote:'Adults The recommended dose is 200 mg daily, taken as two separate 100 mg doses, one tablet in the morning and one in the evening. Paediatric population There are no clinical data on the use of Vitafen in children and therefore it is not recommended for use in children under 18 years of age. Hepatic insufficiency There is some evidence that the dose of Vitafen should be reduced in patients with hepatic impairment and it is suggested that an initial daily dose of 100 mg be used. Undesirable effects may be minimised by using the lowest effective dose for the shortest duration necessary to control symptoms. Method of administration Vitafen 100mg Tablets are supplied for oral administration and should be swallowed whole with a sufficient quantity of liquid. To be taken preferably with or after food. When aceclofenac was administered to fasting and fed healthy volunteers only the rate and not the extent of aceclofenac absorption was affected.',
    src:'Vitafen 100mg Film-coated Tablets (aceclofenac) — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/24921/Licence_PA1113-009-001_11042024115708.pdf'
  },
  dexketoprofen:{
    mg:[25], needTab:true,
    rows:[['كبار','25 مجم كل 8 ساعات — أو 12.5 مجم كل 4–6 ساعات'],['أقصى جرعة يومية','75 مجم'],['كبار السن / قصور كبدي أو كلوي بسيط','ابدأ بـ50 مجم في اليوم، وزوّد بعد ما التأثير يبان'],['أقل من ١٨ سنة','ممنوع'],['مدة العلاج','استخدام قصير المدى — لحد ما الأعراض تهدأ'],['طريقة الاستخدام','يُبلع القرص مع كمية كافية من الماء']],
    quote:'Adults According to the nature and severity of pain, the recommended dose is generally 12.5 mg every 4-6 hours or 25 mg every 8 hours. The total daily dose should not exceed 75 mg. Undesirable effects may be minimised by using the lowest effective dose for the shortest duration necessary to control symptoms. Dexketoprofen Rowex is not intended for long term use and the treatment must be limited to the symptomatic period. Paediatric population Dexketoprofen trometamol has not been studied in children and adolescents. Therefore, the safety and efficacy in children and adolescents have not been established and the product should not be used in children and adolescents. Elderly In elderly patients it is recommended to start the therapy at the lower end of the dose range (50 mg total daily dose). The dose may be increased to that recommended for the general population only after good general tolerance has been ascertained. Hepatic dysfunction Patients with mild to moderate hepatic dysfunction should start therapy at reduced doses (50 mg total daily dose) and be closely monitored. Dexketoprofen Rowex should not be used in patients with severe hepatic dysfunction.',
    src:'Dexketoprofen Rowex 25 mg Film-coated tablets — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/20371/Licence_PA0711-216-002_02112021131820.pdf'
  },
  nifuroxazide:{
    mg:[200],
    rows:[['كبار فقط','4 كبسولات (800 مجم) يوميًا على 2–4 جرعات'],['مدة العلاج','7 أيام كحد أقصى'],['أقل من ١٨ سنة','ممنوع — الدواء ده للكبار بس']],
    quote:"RESERVE A L'ADULTE. Adulte: 4 gélules (800 mg) par jour en 2 à 4 prises. La durée du traitement est limitée à 7 jours. Population pédiatrique : NIFUROXAZIDE TEVA est contre-indiqué dans la population pédiatrique.",
    src:'NIFUROXAZIDE TEVA 200 mg, gélule — RCP (ANSM, FR)',
    url:'https://justelesrcp.olicorne.org/rcp/62554490-nifuroxazide-teva-200-mg-gelule'
  },
  racecadotril:{
    mg:[100],
    rows:[['أول جرعة','كبسولة واحدة فورًا'],['بعد كده','كبسولة 3 مرات يوميًا قبل الأكل'],['مدة العلاج','لحد ما يبقى فيه براز طبيعي مرتين — وبحد أقصى 7 أيام']],
    quote:'For adults only: One capsule initially regardless of the time of day. Then, one capsule three times daily preferably before the main meals. Treatment should be continued until two normal stools are recorded. Treatment should not exceed 7 days.',
    src:'Racecadotril 100 mg hard capsules — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/29267/Licence_PA1714-001-001_16052025163706.pdf'
  },
  tenoxicam:{
    mg:[20],
    rows:[['كبار','قرص واحد 20 مجم مرة واحدة يوميًا — في نفس الوقت كل يوم'],['طريقة الاستخدام','مع كمية كافية من الماء'],['ممنوع زيادة الجرعة','الجرعات الأعلى مش بتدي فايدة أكبر وبترفع خطر الأعراض الجانبية']],
    quote:'Adults: A single daily dose of 20mg Tenoxicam should be taken at the same time each day. Tenoxicam Tablets are for oral administration with water or other fluid. Higher doses should be avoided as they do not usually achieve significantly greater therapeutic effect but may be associated with a higher risk of adverse effects. Undesirable effects may be minimised by using the lowest effective dose for the shortest duration necessary to control symptoms.',
    src:'Tenoxicam 20 mg Tablets — SmPC 4.2 (Thai FDA)',
    url:'https://drug.fda.moph.go.th/media.php?id=810466026549551104&name=SMPC_Tenoxicam_Tablets.pdf'
  },
  gemifloxacin:{
    mg:[320],
    rows:[['كبار','قرص واحد 320 مجم مرة يوميًا'],['تفاقم التهاب الشعب المزمن','5 أيام'],['التهاب الجيوب الأنفية الحاد','5 أيام'],['الالتهاب الرئوي المكتسب من المجتمع','7 أيام']],
    quote:'Safgem can be taken with or without food and should be swallowed with a liberal amount of liquid. The recommended dose of Safgem is 320 mg daily, according to the following table: Acute bacterial exacerbations of chronic bronchitis - One 320 mg tablet daily, 5 days. Acute sinusitis - One 320 mg tablet daily, 5 days. Community-acquired pneumonia - One 320 mg tablet daily, 7 days.',
    src:'Gemifloxacin 320 mg film-coated tablets — SmPC 4.2 (NAFDAC, NG)',
    url:'https://admin.greenbook.nafdac.gov.ng/uploadImage/smpc_files/2023/08/27/202308278756877c-4459-5301-bdb6-14429da48935.pdf'
  },
  trimebutine100:{
    key:'trimebutine', mg:[100],
    rows:[['كبار فقط','قرص واحد 100 مجم 3 مرات يوميًا'],['استثنائيًا','ممكن تزيد لحد قرص 200 مجم 3 مرات يوميًا'],['مدة العلاج','علاج قصير المدى']],
    quote:'RESERVE A L\'ADULTE. La posologie usuelle est de 1 comprimé de 100 mg, 3 fois par jour et qui peut être augmentée exceptionnellement jusqu\'à 1 comprimé de 200 mg, 3 fois par jour. Le traitement par DEBRIDAT 200 mg doit être de courte durée.',
    src:'DEBRIDAT 200 mg comprimé — RCP 4.2 (ANSM, FR)',
    url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0392702.htm'
  },
  trimebutine200:{
    key:'trimebutine', mg:[200],
    rows:[['كبار فقط','قرص 200 مجم 3 مرات يوميًا — استثنائيًا'],['الجرعة المعتادة','قرص 100 مجم 3 مرات يوميًا'],['مدة العلاج','لازم تكون قصيرة']],
    quote:'RESERVE A L\'ADULTE. La posologie usuelle est de 1 comprimé de 100 mg, 3 fois par jour et qui peut être augmentée exceptionnellement jusqu\'à 1 comprimé de 200 mg, 3 fois par jour. Le traitement par DEBRIDAT 200 mg doit être de courte durée.',
    src:'DEBRIDAT 200 mg comprimé — RCP 4.2 (ANSM, FR)',
    url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0392702.htm'
  },
  mesalazine:{
    mg:[500,1000],
    rows:[['كبار — مرض نشط','لحد 4 جم مرة يوميًا أو مقسّمة على 2–3 جرعات (جرعة فردية)'],['كبار — علاج صيانة','2 جم مرة يوميًا (وممكن مقسّمة)'],['أطفال ٦ سنين وأكثر','الجرعة بالوزن (مجم/كجم) — بحد أقصى 4 جم/يوم']],
    quote:'Ulcerative Colitis - Adults: Active disease - Individual dosage of up to 4g mesalazine once daily or in two or three divided doses. Maintenance treatment - Individual dosage. Recommended dosage, 2g mesalazine once daily. Can also be taken in divided doses.',
    src:'Pentasa Slow Release Tablets 500 mg — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/913/smpc'
  },
  hyoscine:{
    key:'hyoscin', inj:true, route:'عضل/وريد',
    rows:[['كبار','أمبول واحد (20 مجم) عضل أو وريد'],['التكرار','يتكرر بعد نص ساعة لو محتاج'],['الحقن الوريدي','يكون ببطء (نادرًا ما يحصل هبوط واضح في الضغط أو صدمة لو اتحقن بسرعة)'],['أقصى جرعة يومية','100 مجم'],['أطفال','مش منصوح بيه']],
    quote:'Adults: One ampoule (20 mg) intramuscularly or intravenously, repeated after half an hour if necessary. Intravenous injection should be performed slowly (in rare cases a marked drop in blood pressure and even shock may be produced by Buscopan). When used in endoscopy this dose may need to be repeated more frequently. Maximum daily dose of 100mg. Paediatric population: Not recommended for children.',
    src:'Buscopan Ampoules 20 mg/ml — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/890/smpc'
  },
  cefoperazone:{
    inj:true, route:'وريد/عضل',
    rows:[['كبار وأكبر من ١٢ سنة','2–4 جم كل 12 ساعة — وريد أو عضل'],['الجرعة اليومية المعتادة','2–4 جم في اليوم مقسّمة على جرعات متساوية كل 12 ساعة'],['عدوى شديدة','ممكن تزيد الجرعة وتقصّر الفاصل: 12 جم/يوم على 3 جرعات كل 8 ساعات، ولحد 16 جم/يوم'],['أطفال','الجرعة بالوزن (مجم/كجم) — راجع النشرة']],
    quote:'Adults and adolescents (>12 years): 2-4 g administered every 12 hours through the i.v. or i.m route. In severe infections, the dose may be increased and the dosing interval shortened. Administration of a daily dose of 12 g divided into equal doses every 8 hours and administration of a daily dose of up to 16 g divided equally into 2, 3 or 4 doses. Cefoperazone usual dose for adults is 2-4 grams per day divided into equal doses, administrated at 12 hours intervals.',
    src:'Medocef (cefoperazone) powder for solution for injection — SmPC 4.2',
    url:'https://www.rxreasoner.com/monographs/medocef/usage'
  },
  hydrocortisone:{
    inj:true, route:'وريد/عضل',
    rows:[['الجرعة','100–500 مجم حسب شدة الحالة'],['طريقة الحقن','وريد ببطء على 1–10 دقائق (الطريقة المفضلة في الطوارئ) — أو تسريب وريدى أو عضل'],['التكرار','كل 2 أو 4 أو 6 ساعات حسب الاستجابة']],
    quote:'Solu-Cortef may be administered by intravenous injection, by intravenous infusion, or by intramuscular injection, the preferred method for initial emergency use being intravenous injection. Dosage usually ranges from 100 mg to 500 mg depending on the severity of the condition, administered by intravenous injection over a period of one to ten minutes. This dose may be repeated at intervals of 2, 4 or 6 hours as indicated by the patient\'s response and clinical condition.',
    src:'Solu-Cortef 100 mg powder for solution for injection — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/21951/Licence_PA0822-137-001_21082026101804.pdf'
  },
  omeprazole:{
    inj:true, route:'وريد',
    rows:[['البديل عن العلاج بالفم','40 مجم وريد مرة يوميًا'],['متلازمة زولينجر-إليسون','جرعة أولى 60 مجم وريد يوميًا'],['لو الجرعة أكثر من 60 مجم يوميًا','تتقسم على مرتين يوميًا'],['طريقة الإعطاء','تسريب وريدى على 20–30 دقيقة']],
    quote:'Adults Alternative to oral therapy: In patients where the use of oral medicinal products is inappropriate, intravenous omeprazole 40 mg once daily is recommended. In patients with Zollinger-Ellison Syndrome the recommended initial dose of omeprazole given intravenously is 60 mg daily. Higher daily doses may be required and the dose should be adjusted individually. When doses exceed 60 mg daily, the dose should be divided and given twice daily. Method of administration: Omeprazole is to be administered in an intravenous infusion for 20-30 minutes.',
    src:'Omeprazole 40 mg powder for solution for infusion vials — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/8756/smpc'
  },
  ondansetron:{
    inj:true, route:'عضل/وريد',
    rows:[['قبل الكيماوي/الإشعاع','8 مجم (4 مل) وريد أو عضل'],['كيماوي عالي الإحداث','أقصى جرعة أولى 16 مجم (8 مل) تسريب وريدى على 15 دقيقة على الأقل'],['ممنوع','أي جرعة واحدة أكبر من 16 مجم']],
    quote:'Adults Chemotherapy and radiotherapy induced nausea and vomiting: The recommended dose is 8 mg ondansetron intravenously (IV) or intramuscularly (IM) immediately before chemotherapy or radiotherapy. In highly emetogenic chemotherapy, a maximum initial dose of 16 mg can be administered as an intravenous infusion over not less than 15 minutes. A single dose greater than 16 mg must not be given due to dose dependent increase of the risk of QT prolongation.',
    src:'Ondansetron 2 mg/ml solution for injection/infusion — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/13193/smpc'
  },
  bromhexine:{
    mg:[8],
    rows:[['كبار وأكبر من ١٢ سنة','قرص واحد (8 مجم) 3 مرات يوميًا']],
    quote:'Vuxna och barn över 12 år: 1 tablett 3 gånger dagligen.',
    src:'Bisolvon 8 mg tabletter — SmPC 4.2 (Läkemedelsverket, SE)',
    url:'https://docetp.mpa.se/LMF/Bisolvon%208%20mg%20tablet%20SmPC_09001bee807a1688.pdf'
  }
};
function dsSolidAdultHtml(row){try{
  const a=String(row&&row.active||'').toLowerCase();
  const nm=String(row&&row.form||'')+' '+String(row&&row.en||'')+' '+String(row&&row.ar||'');
  const _isInj=/أمبول|امبول|فيال|vial|\bamps?\b|injection|حقن/i.test(nm)||/أمبول|امبول|فيال|inject/i.test(String(row.form||row.shape||row.f||''));
  const _isSupp=/لبوس|تحاميل|تحميلة|suppositor|\bsupp\b/i.test(nm)||/لبوس|تحاميل|supp/i.test(String(row.form||row.shape||row.f||''));
  const _isSach=/أكياس|اكياس|sachet|granul|powder/i.test(nm);
  if(!_isInj && !_isSupp && !/أقراص|اقراص|كبسول|أكياس|اكياس|tab|caps|sachet|eff/i.test(nm)) return '';
  if(!_isInj && /شراب|syrup|محلول|solution|نقط|drops|حقن|أمبول|امبول|فيال|vial|amp/i.test(nm)) return '';
  if(/[+&]|,|\sو\s/.test(a)) return '';
  const st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
  const m=st.match(/(\d+(?:[.,]\d+)?)mg/);
  let mg=m? parseFloat(m[1].replace(',','.')) : null;
  if(mg==null){ const g2=st.match(/(\d+(?:[.,]\d+)?)(?:gm|g)(?![a-z])/); if(g2) mg=parseFloat(g2[1].replace(',','.'))*1000; }
  let C=null;
  for(const k of Object.keys(window.DS_SOLID_ADULT)){
    const cand0=window.DS_SOLID_ADULT[k];
    const kk0=(cand0&&cand0.key)?cand0.key:k;
    if(!new RegExp('(^|[^a-z])'+kk0+'([^a-z]|$)').test(a)) continue;
    const cand=cand0;
    if(cand.needSupp && !_isSupp) continue;
    if(!cand.needSupp && _isSupp) continue;
    if(cand.needTab && _isSach) continue;
    if(cand.needSach && !_isSach) continue;
    if(cand.inj){ if(!_isInj) continue; if(cand.mg && mg!=null && cand.mg.indexOf(mg)<0) continue; if(cand.mg && mg==null) continue; C=cand; break; }
    if(_isInj) continue;
    if(cand.mg && mg!=null && cand.mg.indexOf(mg)<0) continue;
    if(cand.mg && mg==null) continue;
    C=cand; break;
  }
  if(!C) return '';
  try{ if(dsFormWordClash(row, '<div class="ds-src">'+String(C.src||'')+'</div>')) return ''; }catch(e){}
  const rows=C.rows.map(r=>`<div class="dg-kv"><span>${esc(r[0])}</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(r[1])}</b></div>`).join('');
  const _html=`<div class="ds-dose-big" data-dssolid="1" style="font-size:17px;">${esc(String(row.active||''))} ${esc(String(row.strength||row.st||''))} — جرعة الكبار${C.inj?' (حقن)':''}</div>
    ${C.route? `<div class="dg-kv"><span>${C.needSupp?'طريقة الإعطاء':'المسار'}</span><b>${esc(C.route)}</b></div>`:''}
    ${rows}
    <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
    <div class="ds-src">منقولة حرفيًا من ${esc(C.src)} · <a href="${C.url}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  return C.general? `<div data-dsgeneral="1">${_html}</div>` : _html;
}catch(e){ return ''; }}

// ===== كروت الشراب بفئات سنية — نشرة المحلول الفموي لكل مادة =====
window.DS_SOL_BANDS={
  desloratadine:{
    conc:'0.5 مجم/مل', mgml:0.5,
    rows:[['١–٥ سنين','2.5 مل (1.25 مجم) مرة يوميًا'],['٦–١١ سنة','5 مل (2.5 مجم) مرة يوميًا'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    quote:'Children 1 through 5 years of age: 2.5 ml (1.25 mg) Deslor oral solution once a day. Children 6 through 11 years of age: 5 ml (2.5 mg) Deslor oral solution once a day. The recommended dose of Deslor is 10 ml (5 mg) oral solution once a day. The safety and efficacy of Deslor 0.5 mg/ml oral solution in children below the age of 1 year have not been established.',
    src:'Deslor 0.5 mg/ml oral solution — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/20341/Licence_PA0711-202-002_10122024145040.pdf'
  },
  docusate:{
    conc:'50 مجم/5 مل (10 مجم/مل)', mgml:10, requireOral:true, suspOK:true,
    rows:[['أطفال','مفيش جرعة أطفال للتركيز ده — الأطفال فوق ٦ شهور ليهم محلول 0.25%']],
    adultRows:[['كبار','10–15 مل 3 مرات يوميًا'],['أقصى جرعة يومية','50 مل'],['طريقة الاستخدام','جرعة واحدة متبوعة بكمية كبيرة من الماء أو عصير أو لبن — يبدأ بجرعة كبيرة وتقل مع التحسن']],
    quote:'Adults: 10ml to 15ml three times a day. Take as a single dose followed by plenty of water or flavoured drink e.g. milk or orange juice. Maximum daily dose 50ml. Treatment should be commenced with large doses which should be decreased as the condition of the patient improves.',
    src:'Docusate Sodium Adult 50mg/5ml Oral Solution — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/2690/smpc'
  },
  nifuroxazide:{
    conc:'220 مجم/5 مل (44 مجم/مل)', mgml:44, requireOral:true, suspOK:true,
    rows:[['أكثر من سنتين','5 مل (220 مجم) 3 مرات يوميًا'],['مدة العلاج','3 أيام كحد أقصى'],['أقل من سنتين','ممنوع']],
    adultRows:[['كبار','مفيش جرعة كبار مسجلة في النشرة — النشرة بتحدد جرعة الأطفال فوق سنتين بس']],
    quote:'Unless otherwise prescribed by the doctor, the usual dose is as follows: Children over 2 years: 1 teaspoon (5 ml) 3 times / day. The treatment should not exceed 3 days. Contraindications: Hypersensitivity to nitrofuran derivatives or to any of the constituents of the suspension; premature infants and new-borns (0-1 months) and children under 2 years of age.',
    src:'Antinal (nifuroxazide 220 mg/5 ml) oral suspension — leaflet 4.2/4.3',
    url:'https://frilab.ch/wp-content/uploads/2019/11/Antinal-EN.pdf'
  },
  metoclopramide:{
    conc:'2 مجم/مل (10 مجم/5 مل)', mgml:2, requireOral:true, suspOK:true,
    rows:[['١–٣ سنين (١٠–١٤ كجم)','0.5 مل (1 مجم) حتى 3 مرات يوميًا (محسوب)'],['٣–٥ سنين (١٥–١٩ كجم)','1 مل (2 مجم) حتى 3 مرات يوميًا (محسوب)'],['٥–٩ سنين (٢٠–٢٩ كجم)','1.25 مل (2.5 مجم) حتى 3 مرات يوميًا (محسوب)'],['٩–١٨ سنة (٣٠–٦٠ كجم)','2.5 مل (5 مجم) حتى 3 مرات يوميًا (محسوب)'],['١٥–١٨ سنة (أكثر من ٦٠ كجم)','5 مل (10 مجم) حتى 3 مرات يوميًا (محسوب)']],
    adultRows:[['كبار','10 مجم (5 مل) حتى 3 مرات يوميًا'],['أقصى جرعة يومية','30 مجم (15 مل) أو 0.5 مجم/كجم'],['مدة العلاج','5 أيام كحد أقصى']],
    quote:'Adult population: The recommended single dose is 10 mg, repeated up to three times daily. The maximum recommended daily dose is 30 mg or 0.5mg/kg body weight. The maximum recommended treatment duration is 5 days. Dosing table: 1-3 years 10-14 kg 1 mg up to 3 times daily; 3-5 years 15-19 kg 2 mg up to 3 times daily; 5-9 years 20-29 kg 2.5 mg up to 3 times daily; 9-18 years 30-60 kg 5 mg up to 3 times daily; 15-18 years over 60 kg 10 mg up to 3 times daily.',
    src:'Metoclopramide hydrochloride 5mg/5ml Oral Solution — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/2471/smpc'
  },
  metoclopramide1:{
    conc:'1 مجم/مل (5 مجم/5 مل)', mgml:1, requireOral:true, suspOK:true,
    rows:[['١–٣ سنين (١٠–١٤ كجم)','1 مل (1 مجم) حتى 3 مرات يوميًا (محسوب)'],['٣–٥ سنين (١٥–١٩ كجم)','2 مل (2 مجم) حتى 3 مرات يوميًا (محسوب)'],['٥–٩ سنين (٢٠–٢٩ كجم)','2.5 مل (2.5 مجم) حتى 3 مرات يوميًا (محسوب)'],['٩–١٨ سنة (٣٠–٦٠ كجم)','5 مل (5 مجم) حتى 3 مرات يوميًا (محسوب)'],['١٥–١٨ سنة (أكثر من ٦٠ كجم)','10 مل (10 مجم) حتى 3 مرات يوميًا (محسوب)']],
    adultRows:[['كبار','10 مجم (10 مل) حتى 3 مرات يوميًا'],['أقصى جرعة يومية','30 مجم (30 مل) أو 0.5 مجم/كجم'],['مدة العلاج','5 أيام كحد أقصى']],
    quote:'Adult population: The recommended single dose is 10 mg, repeated up to three times daily. The maximum recommended daily dose is 30 mg or 0.5mg/kg body weight. The maximum recommended treatment duration is 5 days. Dosing table: 1-3 years 10-14 kg 1 mg up to 3 times daily; 3-5 years 15-19 kg 2 mg up to 3 times daily; 5-9 years 20-29 kg 2.5 mg up to 3 times daily; 9-18 years 30-60 kg 5 mg up to 3 times daily; 15-18 years over 60 kg 10 mg up to 3 times daily.',
    src:'Metoclopramide hydrochloride 5mg/5ml Oral Solution — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/2471/smpc'
  },
  domperidone:{
    conc:'1 مجم/مل', mgml:1, requireOral:true, suspOK:true,
    rows:[['أقل من ١٢ سنة أو أقل من ٣٥ كجم','مفيش جرعة أطفال مسجلة في المرجع ده']],
    adultRows:[['١٢ سنة وأكثر و٣٥ كجم أو أكثر','10 مل (10 مجم) حتى 3 مرات يوميًا'],['أقصى جرعة يومية','30 مل (30 مجم)'],['مدة العلاج','أقصر مدة ممكنة — عادةً لا تتجاوز أسبوع']],
    quote:'Adults and adolescents (12 years of age and older and weighing 35 kg or more). 10 ml (of oral suspension containing domperidone 1mg per ml) up to three times per day with a maximum dose of 30 ml per day. Usually, the maximum treatment duration should not exceed one week.',
    src:'Domperidone 1 mg/ml Oral Suspension — SmPC 4.2 (UK)',
    url:'https://patient-info.co.uk/domperidone-1-mg-ml-oral-suspension-91656/summary-of-medicine-characteristics'
  },
  ketotifen:{
    conc:'0.2 مجم/مل (1 مجم/5 مل)', mgml:0.2,
    rows:[['٢–٣ سنين','0.25 مل لكل كجم مرتين يوميًا (محسوب)'],['أكبر من ٣ سنين','5 مل (1 مجم) مرتين يوميًا'],['كبار','5 مل (1 مجم) مرتين يوميًا — تزيد لـ10 مل (2 مجم) مرتين يوميًا']],
    quote:'Children aged 2 to 3 years: 0.05mg (=0.25 ml Zaditen Oral Solution 1mg/5ml) per kilogram body weight twice daily (morning and evening). Pediatrics over 3 years of age and adolescents: 1 mg twice daily with food. Adults: 1 mg twice daily with food. If necessary the dose may be increased to 2 mg twice daily.',
    src:'Zaditen 1 mg/5 ml oral solution — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/28768/Licence_PA2206-004-001_29012021115246.pdf'
  },
  cetirizine:{
    conc:'10 مجم/مل (نقط فموية)', mgml:10, unit:'drops',
    rows:[['٢–٦ سنين','5 نقط (2.5 مجم) مرتين يوميًا'],['٦–١٢ سنة','10 نقط (5 مجم) مرتين يوميًا'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    quote:'Children aged 2 to 6 years: 2.5 mg twice daily (5 drops twice daily) Children aged 6 to 12 years: 5 mg twice daily (10 drops twice daily). Adolescents 12 years and above: 10 mg daily (20 drops).',
    src:'Cetirizine 10 mg/ml oral drops — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/22533/Licence_PA0891-008-004_02102023122152.pdf'
  },
  chlorpheniramine:{
    conc:'0.4 مجم/مل (2 مجم/5 مل)', mgml:0.4,
    rows:[['١–٢ سنة','2.5 مل (1 مجم) مرتين يوميًا'],['٢–٦ سنين','2.5 مل (1 مجم) كل 4–6 ساعات'],['٦–١٢ سنة','5 مل (2 مجم) كل 4–6 ساعات'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    quote:'Children aged 1 - 2 years: 2.5ml (1mg) twice daily. Maximum daily dose: 5ml (2mg) in any 24 hours. Children aged 2 - 6 years: 2.5ml (1mg) every 4 to 6 hourly. Maximum daily dose: 15ml (6mg) in any 24 hours. Children aged 6 - 12 years: 5ml (2mg) every 4 to 6 hourly. Maximum daily dose: 30ml (12mg) in any 24 hours. Adults and children 12 years and over: 10ml (4mg) every 4 to 6 hourly. Maximum daily dose: 60ml (24mg) in any 24 hours.',
    src:'Piriton (chlorphenamine) 2 mg/5 ml syrup — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/3928/smpc'
  },
  bilastine:{
    conc:'2.5 مجم/مل (محلول فموي)', mgml:2.5,
    rows:[['٢–١١ سنة (وزن ١٥ كجم أو أكثر)','4 مل (10 مجم) مرة يوميًا'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    quote:'Children 2 to 11 years of age with a body weight of at least 15 kg: 10 mg bilastine (4 ml of oral solution) once daily for the relief of symptoms of allergic rhino-conjunctivitis (seasonal allergic rhinitis and perennial allergic rhinitis) and urticaria.',
    src:'Bilastine 2.5 mg/ml oral solution — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/22436/Licence_PA0865-018-003_28102026124557.pdf'
  },
  loratadine:{
    conc:'1 مجم/مل (5 مجم/5 مل)', mgml:1,
    rows:[['٢–١٢ سنة (وزن 30 كجم أو أقل)','5 مل (5 مجم) مرة يوميًا'],['٢–١٢ سنة (وزن أكتر من 30 كجم)','10 مل (10 مجم) مرة يوميًا'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    quote:'Children 2 to 12 years of age are dosed by weight: Body weight more than 30kg: 10ml (10mg) of the syrup once daily; Body weight 30kg or less: 5ml (5mg) of the syrup once daily. Efficacy and safety of Loratadine 5mg/5ml Syrup in children under 2 years of age has not been established. Adults and children over 12 years of age: 10ml (10mg) of the syrup once daily.',
    src:'Loratadine 5 mg/5 ml syrup — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/4567/smpc'
  },
  cetirizine2:{
    conc:'1 مجم/مل (محلول فموي)', mgml:1,
    rows:[['٢–٦ سنين','2.5 مل (2.5 مجم) مرتين يوميًا'],['٦–١٢ سنة','5 مل (5 مجم) مرتين يوميًا'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    quote:'Children aged from 2 to 6 years: 2.5 mg twice daily (2.5 ml oral solution twice daily (a half spoon twice daily)). Children aged from 6 to 12 years: 5 mg twice daily (5 ml oral solution twice daily (a full spoon twice daily). Adolescents over 12 years of age: 10 mg once daily (10 ml oral solution (2 full spoons)).',
    src:'Cetirizine 1 mg/ml oral solution — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/6752/smpc'
  },
  xylometazoline:{
    conc:'0.05% (0.5 مجم/مل)', mgml:0.5, nasal:true,
    rows:[['٦–١١ سنة','1–2 نقطة في كل فتحة أنف مرة أو مرتين يوميًا'],['أقل من ٦ سنين','ممنوع'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    quote:'Children aged 6-11 years: 1-2 drops into each nostril 1-2 times a day as required, for a maximum of 5 days. Maximum daily use: no more than 2 doses should be given in any 24 hours. Otrivine Child Nasal Drops are contra-indicated in children under 6 years of age.',
    src:'Otrivine Child Nasal Drops (xylometazoline 0.05%) — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/6156/smpc'
  },
  xylometazoline2:{
    conc:'0.1% (1 مجم/مل)', mgml:1, nasal:true,
    rows:[['١٢ سنة وأكثر (كبار)','2–3 نقط في كل فتحة أنف 1–3 مرات يوميًا'],['أقل من ١٢ سنة','راجع تاب الأطفال']],
    quote:'Adults and children 12 years of age and above: 2-3 drops into each nostril 1-3 times a day as required, for a maximum of 5 days. Maximum daily use: no more than 3 doses should be given in any 24 hours.',
    src:'Otrivine Adult Nasal Drops (xylometazoline 0.1%) — SmPC 4.2 (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/1412/smpc'
  },
  ambroxol:{
    conc:'3 مجم/مل (15 مجم/5 مل)', mgml:3,
    rows:[['٢–٥ سنين','2.5 مل (7.5 مجم) 3 مرات يوميًا (محسوب)'],['٦–١٢ سنة','5 مل (15 مجم) 2–3 مرات يوميًا (محسوب)'],['أقل من سنتين','ممنوع'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    adultRows:[['كبار و١٢ سنة وأكثر','10 مل (30 مجم) 3 مرات يوميًا أول 2–3 أيام (محسوب)'],['بعد كده','10 مل (30 مجم) مرتين يوميًا (محسوب)'],['لو محتاج جرعة أعلى','20 مل (60 مجم) مرتين يوميًا (محسوب)']],
    quote:'Adults and children over 12 years: Typically, during the first 2 to 3 days corresponding to 90 mg of ambroxol hydrochloride per day should be taken 3 times daily (every 8 hours). After that, take 60 mg ambroxol hydrochloride per day twice a day (every 12 hours). At the dosage for adults and children over 12 years, an increased effectiveness is possible with the dosage corresponding to 120 mg of ambroxol hydrochloride per day divided to two times a day (every 12 hours). Paediatric population: Children 2 – 5 years: The usual dose is 22.5 mg. divided to 3 times a day. Children 6 – 12 years: The usual dose is 30-45 mg. divided 2 to 3 times a day. Ambroxol is contraindicated for use in children less than 2 years of age.',
    src:'Ambroxol hydrochloride syrup — SmPC 4.2 (Thai FDA)',
    url:'https://drug.fda.moph.go.th/media.php?id=809651334000287744&name=SMPC_Ambroxol_Syrup.pdf'
  },
  ambroxol7:{
    conc:'7.5 مجم/مل (نقط فموية)', mgml:7.5, unit:'drops', requireOral:true,
    rows:[['١–٢ سنة','15 نقطة (1 مل = 7.5 مجم) مرتين يوميًا (محسوب من 1 مل = 15 نقطة)'],['٢–٦ سنين','15 نقطة (1 مل = 7.5 مجم) 3 مرات يوميًا (محسوب)'],['٦–١٢ سنة','30 نقطة (2 مل = 15 مجم) 2–3 مرات يوميًا (محسوب)'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    adultRows:[['كبار و١٢ سنة وأكثر','60 نقطة (4 مل = 30 مجم) 3 مرات يوميًا أول 2–3 أيام (محسوب)'],['بعد كده','60 نقطة (4 مل = 30 مجم) مرتين يوميًا (محسوب)'],['لو محتاج جرعة أعلى','120 نقطة (8 مل = 60 مجم) مرتين يوميًا (محسوب)'],['مدة الاستخدام','مش أكتر من 4–5 أيام من غير استشارة الطبيب'],['طريقة الاستخدام','يُؤخذ مع الأكل — 1 مل = 15 نقطة']],
    quote:'Un ml picături orale, soluţie conţine clorhidrat de ambroxol 7,5 mg. Un ml = 15 picături. Sunt recomandate următoarele doze de Ambroxol AL 7,5 mg/ml picături orale, soluţie: Copii cu vârsta cuprinsă între 6 – 12 ani: doza recomandată este de 15 mg clorhidrat de ambroxol (2 ml picături orale, soluţie) de 2 –3 ori pe zi, în funcţie de gravitatea afecţiunii. Copii cu vârsta cuprinsă între 2 – 6 ani: doza recomandată este de 7,5 mg clorhidrat de ambroxol (un ml picături orale, soluţie) de 3 ori pe zi. Copii cu vârsta cuprinsă între 1 – 2 ani: doza recomandată este de 7,5 mg clorhidrat de ambroxol (un ml picături orale, soluţie) de 2 ori pe zi. Adulţi şi adolescenţi: doza recomandată este de 30 mg clorhidrat de ambroxol (4 ml picături orale, soluţie) de 3 ori pe zi în primele 2-3 zile, ulterior 30 mg clorhidrat de ambroxol (4 ml picături orale, soluţie) de 2 ori pe zi. Pentru adulţi, la nevoie dozele pot fi crescute până la 60 mg clorhidrat de ambroxol (8 ml picături orale, soluţie) de 2 ori pe zi. Mod de administrare Ambroxol AL 7,5 mg/ml picături orale, soluţie trebuie administrat în timpul meselor. Ambroxol AL 7,5 mg/ml picături orale, soluţie nu trebuie utilizat mai mult de 4 - 5 zile fără recomandarea medicului.',
    src:'Ambroxol AL 7,5 mg/ml picături orale, soluţie — Rezumatul caracteristicilor produsului 4.2 (ANM, RO)',
    url:'https://www.anm.ro/_/_RCP/rcp_1906_09.09.09.pdf'
  },
  bromhexine:{
    conc:'0.8 مجم/مل (4 مجم/5 مل)', mgml:0.8,
    rows:[['٢–٥ سنين','5 مل (4 مجم) مرتين يوميًا'],['أكبر من ٥ لـ١٢ سنة','5 مل (4 مجم) 4 مرات يوميًا'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    adultRows:[['كبار وأكبر من ١٢ سنة','10 مل (8 مجم) 3 مرات يوميًا'],['أقصى جرعة يومية','15 مل (12 مجم) 4 مرات يوميًا']],
    quote:'Adults and children over 12 years: 10 ml (8 mg) three times daily; maximum daily dose 15 ml (12 mg) four times daily. Children over 5 to ≤ 12 years: 5 ml (4 mg) four times daily. Children 2 to ≤ 5 years: 5 ml (4 mg) twice daily.',
    src:'Bisolvon Oral Solution (bromhexine 4 mg/5 ml) — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/18183/Licence_PA23180-015-001_15112023155448.pdf'
  },
  bromhexine2:{
    conc:'2 مجم/مل (نقط فموية)', mgml:2, unit:'drops', requireOral:true,
    rows:[['٢–٦ سنين','20 نقطة (2.7 مجم) 3 مرات يوميًا — أقصى 8 مجم في اليوم'],['٦–١٢ سنة','30 نقطة (2 مل = 4 مجم) 3 مرات يوميًا — أقصى 12 مجم في اليوم'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    adultRows:[['كبار و١٢ سنة وأكثر','60 نقطة (4 مل = 8 مجم) 3 مرات يوميًا'],['أقصى جرعة يومية','24 مجم — وممكن تتضاعف في بداية العلاج لو الطبيب طلب'],['بعد كل جرعة','اشرب كوباية ماء أو أي سائل — واشرب سوائل كتير خلال اليوم']],
    quote:'Solución oral 2 mg/ml Adultos y niños mayores de 12 años: 4 ml (60 gotas) equivalentes a 8 mg de bromhexina hidrocloruro, 3 veces al día Niños de 6 a 12 años: 2 ml (30 gotas) equivalentes a 4 mg de bromhexina hidrocloruro, 3 veces al día Niños de 2 a 6 años: 20 gotas (2,7 mg de bromhexina hidrocloruro), 3 veces al día Se recomienda beber un vaso de agua o cualquier otro líquido después de cada dosis (excepto cuando sea necesario admistrar el medicamento disuelto en un vaso de agua). Tomar abundante cantidad de líquido durante el día. Dosis diarias totales recomendadas: Niños de entre 2 y 6 años: 8 mg/día Niños mayores de 6 años hasta 12 años: 12 mg/día Adultos y niños mayores de 12 años: 24 mg/día Dosis diarias máximas recomendadas: La dosis máxima diaria recomendada, que puede ser necesaria al inicio del tratamiento, no debería exceder el doble de la dosis diaria recomendada en adultos',
    src:'Pectodil 2 mg/ml solución oral (bromhexina hidrocloruro) — Ficha Técnica 4.2 (AEMPS, ES)',
    url:'https://cima.aemps.es/cima/dochtml/ft/39295/FT_39295.html'
  },
  carbocisteine:{
    conc:'50 مجم/مل (250 مجم/5 مل)', mgml:50,
    rows:[['٢–٥ سنين','1.25–2.5 مل 4 مرات يوميًا'],['٦–١٢ سنة','5 مل 3 مرات يوميًا'],['أقل من سنتين','ممنوع'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    adultRows:[['كبار','15 مل 3 مرات يوميًا'],['بعد التحسن','10 مل 3 مرات يوميًا']],
    quote:'Adults: Dosage is based upon an initial daily dosage of 2250 mg carbocisteine in divided doses, reducing to 1500 mg daily in divided doses when a satisfactory response is obtained e.g. for normal syrup 15 ml 3 times a day reducing to 10 ml 3 times a day. Paediatric population: 2 - 5 years: 1.25 - 2.5ml, four times a day. 6 - 12 years: 5 ml, three times a day. Carbocisteine is contraindicated in children aged less than 2 years.',
    src:'Carbocisteine 250 mg/5 ml syrup — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/30468/Licence_PA23153-001-001_27092022111757.pdf'
  },
  levodropropizine:{
    conc:'6 مجم/مل (شراب)', mgml:6,
    rows:[['١٠–١٥ كجم','2.5 مل 3 مرات يوميًا'],['١٦–٢٠ كجم','3 مل 3 مرات يوميًا'],['٢١–٣٠ كجم','5 مل 3 مرات يوميًا'],['٣١–٤٥ كجم','7.5 مل 3 مرات يوميًا'],['أكثر من ٤٥ كجم','راجع تاب الكبار']],
    adultRows:[['كبار وأكثر من ٤٥ كجم','10 مل كل 6–8 ساعات — أقصى 3 مرات يوميًا']],
    quote:'JARABE: Adultos: 10 ml cada 6-8 horas. No administrar más 3 veces al día. Población pediátrica y adolescentes: Niños de 2 -6 años, solo bajo control médico. La dosis se calcula en función del peso del paciente administrando 1 mg por kg/toma, cada 6-8 horas. No más de 3 tomas en 24 horas. kg ml 3 veces al día 10-15 2,5 16-20 3 21-30 5 Adolescentes 31- 45 7,5 Más de 45 10',
    src:'Levodropropizina Jarabe 6 mg/ml — Ficha técnica 4.2 (AEMPS, ES)',
    url:'https://cima.aemps.es/cima/pdfs/es/ft/60116/60116_ft.pdf'
  },
  dextromethorphan:{
    conc:'3 مجم/مل (15 مجم/5 مل)', mgml:3,
    rows:[['أقل من ١٢ سنة','ممنوع'],['١٢ سنة وأكثر','راجع تاب الكبار']],
    adultRows:[['كبار وأكبر من ١٢ سنة','10 مل (15 مجم) 3–4 مرات يوميًا'],['أقصى جرعة يومية','40 مل']],
    quote:'Adults and children 12 years and over: Oral. 15 mg (10 ml syrup) 3-4 times a day. Maximum daily dose: 40 ml syrup. Children under 12 years: This product is contraindicated in children under the age of 12 years.',
    src:'Dextromethorphan 15 mg/5 ml syrup — SmPC 4.2 (HPRA, IE)',
    url:'https://assets.hpra.ie/products/Human/16825/Licence_PA23490-010-001_08012026115234.pdf'
  },
  butamirate:{
    conc:'1.5 مجم/مل (7.5 مجم/5 مل)', mgml:1.5,
    rows:[['٤–٦ سنين','5 مل (7.5 مجم) 3 مرات يوميًا'],['٦–١٢ سنة','10 مل (15 مجم) 3 مرات يوميًا'],['١٢ سنة','15 مل (22.5 مجم) 3 مرات يوميًا'],['أكبر من ١٢ سنة','راجع تاب الكبار']],
    adultRows:[['كبار','15 مل (22.5 مجم) 4 مرات يوميًا']],
    quote:'Adolescence 12 years of age:15 ml (22,5mg) 3 times daily. Adults: 15 ml (22,5mg) 4 times daily. Children 4 -6 years of age: 5ml (7,5mg) 3 times daily. Children 6 -12 years of age: 10ml (15mg) 3 times daily.',
    src:'Butamirate citrate 7.5 mg/5 ml syrup — SmPC 4.2 (EFDA, ET)',
    url:'https://www.efda.gov.et/wp-content/uploads/2023/12/Butamirate-citrate-7.5-mg-Syrup-_Butagan-7.5mg-per-5mL-Syrup_ANFARM-HELLAS-S.A..pdf'
  },
};
function dsSolBandsHtml(row){try{
  const a=String(row&&row.active||'').toLowerCase();
  const nm=String(row&&row.form||'')+' '+String(row&&row.en||'')+' '+String(row&&row.ar||'');
  if(!/شراب|محلول|نقط|معلق|syrup|syp|susp|solution|drops/i.test(nm)) return '';
  if(/[+&]|,|\sو\s/.test(a)) return '';
  let C=null, sub='';
  // تركيز الصنف (مجم/مل) — بنقارن بيه عشان نختار النسخة الصح من النشرة
  let itemMg=null;
  try{
    const kk=String(dsConcKey(row)||'').match(/^mgml:([0-9.]+)$/);
    if(kk) itemMg=parseFloat(kk[1]);
    else {
      const raw=(String((row&&(row.strength||row.st))||'')+' '+String((row&&row.en)||'')).toLowerCase().replace(/\s+/g,'');
      const m2=raw.match(/(\d+(?:[.,]\d+)?)mg\/ml/);
      if(m2) itemMg=parseFloat(m2[1].replace(',','.'));
      else { const pc=raw.match(/(\d+(?:[.,]\d+)?)%/); if(pc) itemMg=parseFloat(pc[1].replace(',','.'))*10; }   // 1% = 10 مجم/مل
    }
  }catch(e){}
  for(const k of Object.keys(window.DS_SOL_BANDS)){
    const base=k.replace(/[0-9]+$/,'');
    if(!new RegExp('(^|[^a-z])'+base+'([^a-z]|$)').test(a)) continue;
    const cand=window.DS_SOL_BANDS[k];
    if(cand.mgml && itemMg!=null && Math.abs(cand.mgml-itemMg)>0.0001) continue;   // نسخة تانية من نفس المادة بتركيز مختلف
    C=cand; sub=base; break;
  }
  if(!C) return '';
  const _nasal=/أنف|انف|nasal/i.test(nm);
  if(/قطرة عين|نقط عين|eye|ophth|أذن|اذن/i.test(nm)) return '';
  if(C.nasal && !_nasal) return '';
  if(!C.nasal && _nasal) return '';
  if(C.requireOral && !/oral|فموي|شراب|syrup/i.test(nm) && !(C.suspOK && /معلق|suspension/i.test(nm))) return '';

  const _rowsSrc = (DS.mode==='adult' && C.adultRows) ? C.adultRows : C.rows;
  const rows=_rowsSrc.map(r=>`<div class="dg-kv"><span>${esc(r[0])}</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(r[1])}</b></div>`).join('');
  const _formAr = C.nasal ? 'نقط أنف' : (C.unit==='drops'?'نقط': (/معلق|susp/i.test(String(row.form||'')+' '+String(row.en||''))?'معلق':'شراب'));
  return `<div class="ds-dose-big" data-dsband="1" style="font-size:17px;">${esc(sub)} ${esc(C.conc)} — ${_formAr}</div>
    ${rows}
    <div class="ds-hint" style="font-size:13px;margin-top:6px;">${C.nasal?'عدد النقط في كل فتحة أنف — راجع تركيز العلبة.':(C.unit==='drops'?'الجرعة بعدد النقط — راجع تركيز العلبة قبل القياس.':'الجرعة بالمل من المحلول — راجع تركيز العلبة قبل القياس.')}</div>
    <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
    <div class="ds-src">منقولة حرفيًا من ${esc(C.src)} · <a href="${C.url}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}


// ===== ديكلوفيناك صوديوم كبسولات ممتدة المفعول + يورسوديوكسيكوليك أقراص =====
window.DS_DICLO_SR={
 '75':{src:'SmPC 4.2 — Diclomax SR 75 mg modified release capsules (emc, UK)',url:'https://www.medicines.org.uk/emc/product/346/smpc',
  big:'كبسولة 75 مجم مرة أو مرتين في اليوم',cap:'أقصى جرعة يومية 150 مجم',
  quote:'Adults: One or two 75mg capsules daily taken whole in single or divided doses preferably with food or after food.',
  kid:'مش موصى به للأطفال — الاستخدام للكبار بس.',
  kidQuote:'Children: Not recommended.',
  note:'أقل جرعة فعّالة لأقصر مدة · تُبلع كاملة من غير مضغ · مع الأكل أو بعده.'},
 '100':{src:'SmPC 4.2 — Difene 100 mg Dual Release Capsules (HPRA, IE)',url:'https://assets.hpra.ie/products/Human/25709/Licence_PA2256-001-004_05022026111543.pdf',
  big:'100 مجم في اليوم مقسّمة على جرعات',cap:'ممكن تزيد لـ150 مجم في اليوم',
  quote:'Adults: The usual daily dose is 100 mg in divided doses. This may be increased to 150 mg daily.',
  kid:'من 9 سنين وأكثر (بوزن 35 كجم على الأقل): لحد 2 مجم/كجم يوميًا على 3 جرعات.',
  kidQuote:'Children aged 9 years (min. 35 kg body weight) or over and adolescents should be given up to 2 mg/kg body weight per day in 3 divided doses, depending on the severity of the disorder.',
  note:'أقل جرعة فعّالة لأقصر مدة · تُبلع كاملة من غير مضغ.'}
};
function dsDicloSRCapsHtml(row){try{
 if(String(row&&row.active||'').toLowerCase().trim()!=='diclofenac sodium') return '';
 if(String(row&&row.form||'')!=='كبسولات') return '';
 const nm=String(row&&row.en||'').toLowerCase();
 if(!/s\.?\s?r\b|retard|prolong|depocaps|dual release|modified|ممتد/.test(nm)) return '';
 const st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
 let k=''; if(/^75mg/.test(st)) k='75'; else if(/^100mg/.test(st)) k='100';
 const C=k?window.DS_DICLO_SR[k]:null; if(!C) return '';
 const isChild=(DS.mode==='child');
 const head=`<div class="ds-dose-big" style="font-size:20px;margin-top:4px;">${esc(C.big)}</div><div class="ds-dose-sub">${esc(C.cap)}</div>`;
 const q=isChild?C.kidQuote:C.quote;
 return `${head}<div class="ds-quote" style="margin-top:8px;">${esc(q)}</div>
  <div class="ds-hint" style="margin-top:8px;">${esc(isChild?C.kid:C.note)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
window.DS_URSO_TAB={
 '250':{src:'SmPC 4.2 — Cholurso 250 mg film-coated tablets (emc, UK)',url:'https://www.medicines.org.uk/emc/product/101999/smpc',
  big:'الجرعة بالوزن — 12 إلى 16 مجم/كجم في اليوم',
  sub:'يعني 3 إلى 7 أقراص 250 مجم يوميًا حسب الوزن',
  quote:'The daily dose is dependent on body weight and ranges from 3 to 7 film-coated tablets (12-16 mg ursodeoxycholic acid per kg of body weight).',
  quote2:'During the first 3 months of treatment, Cholurso 250 mg film-coated tablets should be taken at mealtime in divided doses throughout the day. If liver function improves, the total daily dose can be taken once daily in the evening.',
  note:'الجرعة بتتحسب على الوزن — مش رقم ثابت. أقل من 47 كجم أو اللي مش قادر يبلع أقراص: استخدم مستحضر سائل. أول 3 شهور الجرعة مقسّمة على اليوم.'},
 '500':{src:'SmPC 4.2 — Ursofalk 500mg film-coated tablets (emc, UK)',url:'https://www.medicines.org.uk/emc/product/2980/smpc',
  big:'الجرعة بالوزن — 14 ± 2 مجم/كجم في اليوم',
  sub:'يعني قرص ونص إلى 3 أقراص ونص 500 مجم يوميًا',
  quote:'The daily dose depends on body weight and ranges from 1\u00bd to 3\u00bd tablets (14 \u00b1 2 mg of UDCA per kg of body weight).',
  quote2:'For the first 3 months of treatment, Ursofalk tablets should be taken divided over the day. With improvement of the liver values the daily dose may be taken once daily in the evening.',
  note:'الجرعة بتتحسب على الوزن — مش رقم ثابت. أقل من 47 كجم: الكبسولات والمعلق متاحين. أول 3 شهور مقسّمة على اليوم.'},
 '300':{src:'SmPC 4.2 — Urdox 300mg Film-Coated Tablets (emc, UK)',url:'https://www.medicines.org.uk/emc/product/1504/smpc',
  big:'الجرعة بالوزن — 10 إلى 15 مجم/كجم في اليوم',
  sub:'مقسّمة على جرعتين لأربع جرعات',
  quote:'Adults and Elderly: 10 - 15mg ursodeoxycholic acid (UDCA) per kg per day in two to four divided doses.',
  quote2:'The usual dose is 6 - 12mg/kg/day either as a single night time dose or in divided doses. This may be increased to 15mg/kg/day in obese patients, if necessary.',
  note:'الجرعة بتتحسب على وزن المريض — مش رقم ثابت. حصوات المرارة: 6–12 مجم/كجم/يوم، وممكن توصل 15 في مرضى السمنة. تُبلع مع كوباية مياه.'}
};
function dsUrsoTabsHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a!=='ursodeoxycholic acid' && a!=='ursodiol') return '';
 if(String(row&&row.form||'')!=='أقراص') return '';
 const st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
 let k=''; if(/^300mg/.test(st)) k='300'; else if(/^250mg/.test(st)) k='250'; else if(/^500mg/.test(st)) k='500';
 const C=k?window.DS_URSO_TAB[k]:null; if(!C) return '';
 if(DS.mode==='child') return '';
 return `<div class="ds-dose-big" style="font-size:19px;margin-top:4px;">${esc(C.big)}</div><div class="ds-dose-sub">${esc(C.sub)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-quote" style="margin-top:6px;">${esc(C.quote2)}</div>
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

// ===== ديكلوفيناك 0.1% نقط عين =====
window.DS_DICLO_EYE={src:'SmPC 4.2 — Voltarol Ophtha Multidose (diclofenac sodium 0.1% w/v eye drops, emc UK)',url:'https://www.medicines.org.uk/emc/product/4309/smpc',
 big:'قطرة واحدة 4 مرات يوميًا', sub:'لالتهاب ما بعد العمليات — لحد 28 يوم',
 quote:'Control of post-operative inflammation: Apply 1 drop 4 times daily for up to 28 days.',
 note:'قطرة للعين بس — ممنوع تتشرب أو تتحقن. اقلع العدسات قبل الاستخدام. ممنوع في حساسية الديكلوفيناك أو الأسبرين.'};
function dsDicloEyeHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(a.indexOf('diclofenac')<0) return '';
 if(String(row&&row.form||'')!=='نقط') return '';
 const st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
 if(!/^0\.1%/.test(st)) return '';
 if(DS.mode==='child') return '';
 const C=window.DS_DICLO_EYE;
 return `<div class="ds-dose-big" style="font-size:19px;margin-top:4px;">${esc(C.big)}</div><div class="ds-dose-sub">${esc(C.sub)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

// ===== بوفيدون أيودين — طريقة استخدام حسب التركيز والشكل =====
window.DS_POVIDONE={
 '1%':{label:'غرغرة وغسول فم',src:'SmPC 4.2 — Betadine 10 mg/ml Gargle and Mouthwash (HPRA, IE)',url:'https://assets.hpra.ie/products/Human/25282/Licence_PA1688-021-005_09072019143533.pdf',
   big:'غرغرة وغسول للفم — مش بلع',
   quote:'Oral, as a gargle and mouthwash. The product should not be swallowed.',
   note:'غرغرة بالمحلول زي ما هو — ما تتشربش. ممنوع أقل من 6 سنين، وممنوع في مشاكل الغدة الدرقية أو تضخمها. الاستخدام المنتظم مع الليثيوم ممنوع.'},
 '7.5%':{label:'غسول جراحي / منظف جلد',src:'SmPC 4.2 — Betadine Surgical Scrub 75 mg/ml Cutaneous Solution (HPRA, IE)',url:'https://assets.hpra.ie/products/Human/25285/Licence_PA1688-021-009_09072019143533.pdf',
   big:'دهان على المنطقة — منظف ومطهر قبل العمليات',
   quote:'For topical administration. Apply to the appropriate area as a pre-operative antiseptic skin cleanser.',
   note:'للاستخدام الموضعي بس — مش للعين ولا للأغشية المخاطية. ممنوع أقل من سنتين، وممنوع في مشاكل الغدة الدرقية.'}
};
function dsPovidoneHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ');
 if(!/povidone[\s\-]*iodine/.test(a)) return '';
 const nm=String(row&&row.en||'').toLowerCase();
 const st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
 let k='';
 if(/^1%/.test(st) && /gargl|mouth\s?wash|mouthwash|غرغر/.test(nm)) k='1%';
 else if(/^7\.5%/.test(st) && /scrub|cleanser|skin clean|surgical/.test(nm)) k='7.5%';
 const C=k?window.DS_POVIDONE[k]:null; if(!C) return '';
 return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(C.big)}</div><div class="ds-dose-sub">الشكل: ${esc(C.label)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-hint" style="margin-top:8px;">${esc(C.note)}</div>
  <div class="ds-src">طريقة الاستخدام منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

// ===== ألبومين بشري 20% + ليفوكارنتين أمبولات =====
try{
  window.IV_DOSE=window.IV_DOSE||{};
  if(!window.IV_DOSE['human albumin']){
    window.IV_DOSE['human albumin']={conc:'20',adult:{
      text:'الجرعة بتتحدد حسب وزن المريض وشدة الحالة وحجم الفقد — مفيش رقم ثابت',
      quote:'The concentration of the albumin preparation, dosage and the infusion-rate should be adjusted to the patient´s individual requirements. The dose required depends on the size of the patient, the severity of trauma or illness and on continuing fluid and protein losses.',
      src:'SmPC 4.2 — Albunorm 20% (human albumin 200 g/l) solution for infusion (emc, UK)',
      url:'https://www.medicines.org.uk/emc/product/421/smpc'},
      child:{
      text:'الأطفال (بما فيهم المبتسرين): 0.5–1 جم/كجم — يعني 2.5–12.5 جم — وريد، وممكن جرعة إضافية لو الدورة مش استقرت خلال 15–30 دقيقة. البيانات في الأطفال محدودة جدًا.',
      quote:'In spite of limited information about the efficacy in pediatric subjects, an intravenous infusion of 2.5 to 12.5 g or 0.5 to 1 g/kg body weight may be given. If adequate response (stabilization of circulation) is not achieved within 15 to 30 minutes, an additional dose may be given.',
      quote2:'Data on the use of ALBUMIN (HUMAN) 20% in children including premature babies are very limited. The product should be administered to pediatric patients only if needed.',
      src:'DailyMed — ALBUMIN (HUMAN) 20% solution for infusion (Octapharma), Dosage 2 and 8.4 Pediatric Use',
      url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=18a9c174-f892-e45f-ca4b-bd5a180c1539'}};
  }
  var _car={adult:{
      text:'50 مجم/كجم وريد ببطء (2–3 دقايق) أو بالتقطير — والجرعات اللي بعدها كل 3–4 ساعات، ومش أقل من كل 6 ساعات',
      quote:'The recommended dose is 50 mg/kg given as a slow 2-3 minute bolus injection or by infusion. Often a loading dose is given in patients with severe metabolic crisis, followed by an equivalent dose over the following 24 hours. It should be administered q3h or q4h, and never less than q6h either by infusion or by intravenous injection.',
      src:'FDA label — CARNITOR (levocarnitine) Injection, Dosage and Administration 2 (NDA 020182)',
      url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=cf801cc4-775e-433d-9d32-e5d9a98981d3'},
      child:{
      text:'نفس الجرعة بالوزن: 50 مجم/كجم وريد ببطء (2–3 دقايق) أو بالتقطير، وبعدها 50 مجم/كجم على 24 ساعة كل 3–4 ساعات. أعلى جرعة استُخدمت 300 مجم/كجم.',
      quote:'The recommended dose is 50 mg/kg given as a slow 2-3 minute bolus injection or by infusion. Often a loading dose is given in patients with severe metabolic crisis, followed by an equivalent dose over the following 24 hours. It should be administered q3h or q4h, and never less than q6h either by infusion or by intravenous injection. All subsequent daily doses are recommended to be in the range of 50 mg/kg or as therapy may require. The highest dose administered has been 300 mg/kg.',
      src:'FDA label — CARNITOR (levocarnitine) Injection, Dosage and Administration 2 (NDA 020182)',
      url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=cf801cc4-775e-433d-9d32-e5d9a98981d3'}};
  if(!window.IV_DOSE['levocarnitine']) window.IV_DOSE['levocarnitine']=_car;
  if(!window.IV_DOSE['l-carnitine']) window.IV_DOSE['l-carnitine']=_car;
}catch(e){}

// ===== جرعات الأطفال الموثقة لأدوية الحقن (فحص مصدر لكل واحدة) =====
try{
  window.IV_DOSE=window.IV_DOSE||{};
  function _ivChild(k,obj){ var e=window.IV_DOSE[k]; if(e && !e.child) e.child=obj; }
  _ivChild('cefepime',{
    text:'أطفال فوق شهرين وبوزن 40 كجم أو أقل: 50 مجم/كجم كل 12 ساعة — وفي العدوى الأشد كل 8 ساعات. من شهر لشهرين: 30 مجم/كجم كل 12 أو 8 ساعات. فوق 40 كجم: جرعة الكبار.',
    quote:'Children aged more than 2 months and weighing ≤ 40 kg: 50 mg/kg every 12 hours for 10 days; in more severe infections, 8 hours interval between the intakes should be done.',
    quote2:'Children aged more than 2 months and weighing ≤ 40 kg: 50 mg/kg every 8 hours for 7 to 10 days.',
    quote3:'in children from 1 month to 2 months old, a dose of 30 mg/kg every 12 or 8 hours can be considered.',
    src:'SmPC 4.2 — Renapime 1 g powder for solution for injection/infusion (cefepime, emc UK)',
    url:'https://www.medicines.org.uk/emc/product/9671/smpc'});
  _ivChild('granisetron',{
    text:'أطفال 2 سنة وأكثر: 10–40 ميكروجرام/كجم (بحد أقصى 3 مجم) تسريب وريدي على 5 دقايق قبل الكيماوي — وممكن جرعة إضافية واحدة في 24 ساعة.',
    quote:'The safety and efficacy of granisetron in children aged 2 years and above has been well established for the prevention and treatment (control) of acute nausea and vomiting associated with chemotherapy. A dose of 10 – 40 µg/kg body weight (up to 3 mg) should be administered as an IV infusion, diluted in 10 - 30 ml infusion fluid and administered over 5 minutes prior to the start of chemotherapy. One additional dose may be administered within a 24 hour-period if required.',
    src:'SmPC 4.2 — Granisetron 1 mg/ml concentrate for solution for injection or infusion (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/6423/smpc'});
  _ivChild('zoledronic acid',{
    text:'الأطفال من سنة لـ17 سنة: مفيش توصية بجرعة — السلامة والفاعلية مش متأسستين (ده نص النشرة نفسه).',
    quote:'The safety and efficacy of zoledronic acid in children aged 1 year to 17 years have not been established. Currently available data are described in section 5.1 but no recommendation on a posology can be made.',
    src:'SmPC 4.2 — Zoledronic acid 4 mg/5 ml concentrate for solution for infusion (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/2597/smpc'});
  _ivChild('fosaprepitant',{
    text:'أطفال 12–17 سنة: 150 مجم وريد على 30 دقيقة · من 2 سنة لأقل من 12: 4 مجم/كجم (بحد أقصى 150 مجم) على 60 دقيقة · من 6 شهور لأقل من سنتين: 5 مجم/كجم (بحد أقصى 150 مجم) على 60 دقيقة. أقل من 6 كجم: مش موصى به.',
    quote:'Fosaprepitant for Injection | 12 Years to 17 Years | 150 mg intravenously over 30 minutes | 2 Years to less than 12 Years | 4 mg/kg (maximum dose 150 mg) intravenously over 60 minutes | 6 Months to less than 2 Years | 5 mg/kg (maximum dose 150 mg) intravenously over 60 minutes',
    quote2:'Dosing in pediatric patients less than 6 kg is not recommended',
    src:'FDA label — Fosaprepitant for Injection, Dosage and Administration, Table 3 (DailyMed)',
    url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1a7d2f44-b578-4d99-a4ff-f267626064d0'});
  _ivChild('ethamsylate',{
    text:'الأطفال والرضع — نفس نظام جرعة الكبار لكن بنص الجرعة.',
    quote:"Population pédiatrique (nourrissons et enfants) même schéma thérapeutique que chez l'adulte en réduisant la posologie de moitié.",
    src:'RCP 4.2 — DICYNONE 250 mg/2 ml, solution injectable (ANSM, FR)',
    url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0429557.htm'});
  _ivChild('cetrorelix',{
    text:'مفيش استخدام paediatric ليه — النشرة بتقول مفيش استخدام مناسب في الأطفال.',
    quote:'There is no relevant use of Cetrotide in the paediatric population.',
    src:'SmPC 4.2 — Cetrotide 0.25 mg powder and solvent for solution for injection (emc, UK)',
    url:'https://www.medicines.org.uk/emc/product/1605/smpc'});
}catch(e){}

// ===== صوديوم فالبروات أقراص 200 مجم — SmPC إنجليزي =====
window.DS_VALPRO={
 adult:{text:'كبار: ابدأ 600 مجم يوميًا وزوّد 200 مجم كل 3 أيام لحد ما الحالة تتضبط — عادة 1000–2000 مجم يوميًا (20–30 مجم/كجم)، وممكن توصل 2500 مجم يوميًا.',
  quote:'Adults — Dosage should start at 600mg daily increasing by 200mg at three-day intervals until control is achieved. This is generally within the dosage range 1000-2000mg per day i.e. 20-30mg/kg body weight daily. Where adequate control is not achieved within this range the dose may be further increased to 2500mg per day.'},
 child:{text:'أطفال فوق 20 كجم: ابدأ 400 مجم/يوم بغض النظر عن الوزن وزوّد بالتدريج — عادة 20–30 مجم/كجم يوميًا، وممكن توصل 35 مجم/كجم. أقل من 20 كجم: ابدأ 20 مجم/كجم يوميًا.',
  quote:'Children over 20kg — Initial dosage should be 400mg/day (irrespective of weight) with spaced increases until control is achieved; this is usually within the range 20-30mg/kg body weight per day. Where adequate control is not achieved within this range the dose may be increased to 35mg/kg body weight per day.'},
 src:'SmPC 4.2 — Sodium Valproate 200mg Gastro-Resistant Tablets (emc, UK)',
 url:'https://www.medicines.org.uk/emc/product/1496/smpc'};
window.DS_VALPRO_CAPS={
 adult:{text:'كبار: ابدأ 600 مجم يوميًا وزوّد حوالي 300 مجم كل 3 أيام لحد ما الحالة تتضبط — عادة 1000–2000 مجم يوميًا (20–30 مجم/كجم)، وممكن توصل 2500 مجم يوميًا.',
  quote:'Adults — Dosage should start at 600 mg daily, followed by gradual increases (approx. 300 mg) at three day intervals until control is achieved. This is generally within the dosage range 1000 mg to 2000 mg per day, i.e. 20-30 mg/kg body weight. Where adequate control is not achieved within this range, the dose may be further increased up to 2500 mg per day.'},
 child:{text:'أطفال فوق 20 كجم: ابدأ 400 مجم/يوم بغض النظر عن الوزن وزوّد بالتدريج — عادة 20–30 مجم/كجم يوميًا، وممكن توصل 35 مجم/كجم. أقل من 20 كجم: ابدأ 20 مجم/كجم يوميًا.',
  quote:'Children over 20kg — Initial dosage is usually not more than 400mg/day (irrespective of weight) with spaced increases until control is achieved; this is usually within the range 20-30mg/kg body weight per day. Where adequate control is not achieved within this range the dose may be increased to 35mg/kg body weight per day. Children under 20kg — Initial dosage should be 20mg/kg of body weight per day'},
 src:'SmPC 4.2 — Convulex 300 mg Capsules (emc, UK)',
 url:'https://www.medicines.org.uk/emc/product/13217/smpc'};
window.DS_VALPRO_SOL={
 adult:{text:'كبار: ابدأ 600 مجم يوميًا وزوّد 200 مجم كل 3 أيام لحد ما الحالة تتضبط — عادة 1000–2000 مجم يوميًا (20–30 مجم/كجم)، وممكن توصل 2500 مجم يوميًا.',
  quote:'Adults — Dosage should start at 600 mg daily increasing by 200 mg at three-day intervals until control is achieved. This is generally within the dosage range 1000-2000 mg per day, i.e. 20-30 mg/kg/day body weight. Where adequate control is not achieved within this range the dose may be further increased to 2500 mg per day.'},
 child:{text:'أطفال فوق 20 كجم: ابدأ 400 مجم/يوم بغض النظر عن الوزن وزوّد بالتدريج — عادة 20–30 مجم/كجم يوميًا، وممكن توصل 35 مجم/كجم.',
  quote:'Children over 20 kg: Initial dosage should be 400 mg/day (irrespective of weight) with spaced increases until control is achieved; this is usually within the range 20-30 mg/kg body weight per day. Where adequate control is not achieved within this range the dose may be increased to 35 mg/kg body weight per day.'},
 src:'SmPC 4.2 — Sodium Valproate Oral Solution (emc, UK)',
 url:'https://www.medicines.org.uk/emc/product/14023/smpc'};
window.DS_VALPRO_SR={
 adult:{text:'كبار: ابدأ 600 مجم يوميًا (5–10 مجم/كجم) وزوّد 5–10 مجم/كجم كل 3–7 أيام لحد ما الحالة تتضبط — عادة 1000–2000 مجم يوميًا (20–30 مجم/كجم)، وممكن توصل 2500 مجم يوميًا.',
  quote:'Adults — Dosage should start at 600 mg (5-10 mg/kg body weight) daily, followed by gradual increases of 5-10 mg/kg at 3-7 day intervals until control is achieved. This is generally within the dosage range 1000 mg to 2000 mg per day, i.e. 20-30 mg/kg body weight. Where adequate control is not achieved within this range, the dose may be further increased up to 2500 mg per day.'},
 child:{text:'أطفال فوق 20 كجم: ابدأ 300 مجم/يوم وزوّد كل 3–7 أيام — عادة 20–30 مجم/كجم يوميًا، وممكن توصل 35 مجم/كجم. أقل من 20 كجم: استخدم مستحضر تاني (شراب أو محلول) لأن الجرعة محتاجة معايرة.',
  quote:'Children over 20 kg — The recommended starting dose for Epival CR prolonged-release tablets is 300 mg/day with increases at 3-7 day intervals until control is achieved; this is usually within the range 20-30 mg/kg body weight per day. Where adequate control is not achieved within this range, the dose may be increased to 35 mg/kg body weight per day. Children under 20 kg — An alternative formulation of valproate should be used in this group of patients, due to the need for dose titration.'},
 src:'SmPC 4.2 — Epival CR 500 mg prolonged-release tablets (emc, UK)',
 url:'https://www.medicines.org.uk/emc/product/13276/smpc'};
function dsValproSyr50Html(){
 const T=[['10 – 24.9 كجم','250','5','1'],['25 – 39.9 كجم','500','10','2'],['40 – 59.9 كجم','750','15','3'],['60 – 74.9 كجم','1000','20','4'],['75 – 89.9 كجم','1250','25','5']];
 return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">15 مجم/كجم/يوم كبداية = 0.3 مل/كجم/يوم</div>
  <div class="ds-hint" style="margin-top:6px;">أقصى جرعة 60 مجم/كجم/يوم · لو الجرعة اليومية أكتر من 250 مجم تتقسم على جرعتين أو تلاتة · المليلتر محسوب على تركيز 50 مجم/مل (250 مجم/5 مل)</div>
  <table style="width:100%;margin-top:8px;font-size:12px;border-collapse:collapse;">
   <tr style="background:#f6f7f9;"><th style="padding:4px;border:1px solid #e5e7eb;">الوزن</th><th style="padding:4px;border:1px solid #e5e7eb;">الجرعة اليومية</th><th style="padding:4px;border:1px solid #e5e7eb;">بالمليلتر (محسوب)</th><th style="padding:4px;border:1px solid #e5e7eb;">ملاعق صغيرة/يوم</th></tr>
   ${T.map(r=>`<tr><td style="padding:4px;border:1px solid #e5e7eb;">${esc(r[0])}</td><td style="padding:4px;border:1px solid #e5e7eb;">${esc(r[1])} مجم</td><td style="padding:4px;border:1px solid #e5e7eb;">${esc(r[2])} مل</td><td style="padding:4px;border:1px solid #e5e7eb;">${esc(r[3])}</td></tr>`).join('')}
  </table>
  <div class="ds-quote" style="margin-top:8px;">${esc('DEPAKENE is administered orally. The recommended initial dosage is 15 mg/kg/day, increasing at one-week intervals by 5 to 10 mg/kg/day until seizures are controlled or side effects preclude further increases. The maximum recommended dosage is 60 mg/kg/day. When the total daily dose exceeds 250 mg, it should be given in a divided regimen (Table 1).')}</div>
  <div class="ds-hint" style="margin-top:4px;">جدول 1 في النشرة: «Initial Doses by Weight (based on 15 mg/kg/day)» — الوزن والجرعة بالمجم وعدد الملاعق منقولين منه، والمليلتر محسوب على التركيز.</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من Product Monograph 4.2 — DEPAKENE oral solution (Health Canada) · <a href="https://www.viatris.ca/-/media/project/common/viatrisca/pdf/brand-and-speciality/depakene-pm-en.pdf" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}
function dsValproIvHtml(row){
 const st=String((row&&(row.strength||row.st))||'');
 const srcTxt='DailyMed/FDA — Valproate Sodium Injection (محلول جاهز للاستخدام الوريدي)، قسم 2.1';
 const url='https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8d5fc1c1-d3c0-497e-971b-6c4dba9a3fad';
 const q1='Valproate Sodium Injection is intended for intravenous use only.';
 const q2='Initial dose is 10 to 15 mg/kg/day, increasing at 1 week intervals by 5 to 10 mg/kg/day to achieve optimal clinical response. Maximum recommended dose is 60 mg/kg/day';
 const q3='Valproate Sodium Injection should be administered as a 60 minute infusion (but not more than 20 mg/min) with the same frequency as the oral products, although plasma concentration monitoring and dosage adjustments may be necessary.';
 const q4='Use of Valproate Sodium Injection for periods of more than 14 days has not been studied. Patients should be switched to oral valproate products as soon as it is clinically feasible.';
 if(DS.mode==='child'){
  return `<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">وريدي — الجرعة في تبويب الكبار، من 10 سنين وأكبر</div>`;
 }
 return `<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">وريدي فقط: 10–15 مجم/كجم/يوم كبداية — تسريب على 60 دقيقة</div>
  <div class="ds-hint" style="margin-top:6px;">${esc('ملخص عربي: المسار وريدي فقط (محلول جاهز للاستخدام، مش بودرة) · الكبار ومن 10 سنين: البداية 10–15 مجم/كجم/يوم، والزيادة 5–10 مجم/كجم/يوم كل أسبوع لحد الاستجابة · أقصى جرعة 60 مجم/كجم/يوم · التسريب على 60 دقيقة وبسرعة ما تزيدش عن 20 مجم/دقيقة · الجرعة بالكتلة مش بحجم الفيال — الصنف '+(st||'500 مجم/5 مل')+' (= 100 مجم/مل) فالحساب على تركيز الصنف · مفيش بيانات بعد 14 يوم وريدي — يرجع للفم بأسرع ما يمكن')}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(q1+' '+q2)}</div>
  <div class="ds-quote">${esc(q3)}</div>
  <div class="ds-quote">${esc(q4)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(srcTxt)} · <a href="${url}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}
function dsDivalErHtml(row){
 const st=String((row&&(row.strength||row.st))||'');
 const is250=/^250/.test(st.replace(/\s+/g,''));
 const tabs='القرص 250 مجم أو 500 مجم (كل قرص = نفس قوة حمض الفالبرويك بالظبط)';
 return `<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">10 – 15 مجم/كجم/يوم كبداية — مرة واحدة في اليوم</div>
  <div class="ds-hint" style="margin-top:6px;">${esc('ملخص عربي: البداية 10–15 مجم/كجم/يوم، والزيادة 5–10 مجم/كجم كل أسبوع لحد الاستجابة · أقصى جرعة 60 مجم/كجم/يوم · القرص بيتاخد مرة واحدة في اليوم ويتسرع كامل — ممنوع يكسره أو يمضغه · '+tabs+' · في حالة الهوس البداية 25 مجم/كجم/يوم · الصداع النصفي: 500 مجم يوميًا أول أسبوع وبعدين 1000 مجم · التحويل من الأقراص العادية بيزيد 8–20%')}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc('Depakote ER (divalproex sodium) extended-release tablets are administered orally, and must be swallowed whole. Patients should initiate therapy at 10 to 15 mg/kg/day. The dosage should be increased by 5 to 10 mg/kg/week to achieve optimal clinical response. Ordinarily, optimal clinical response is achieved at daily doses below 60 mg/kg/day.')}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من Prescribing Information — DEPAKOTE ER (divalproex sodium) extended-release tablets, section 2.2 Epilepsy (FDA/DailyMed) · <a href="https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=0dc024ce-efc8-4690-7cb5-639c728fccac" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}
function dsValproSyr5764Html(){
 const w=dsWeight();
 const perMl=57.64;
 const lo=(kg)=>Math.round(kg*20/perMl*10)/10;
 const hi=(kg)=>Math.round(kg*30/perMl*10)/10;
 let big='', hint='';
 if(w&&w.kg){
   const a=lo(w.kg), b=hi(w.kg);
   big=`${esc(String(a))} – ${esc(String(b))} مل في اليوم (محسوب)`;
   hint='ملخص عربي: = '+String(Math.round(w.kg*20))+' – '+String(Math.round(w.kg*30))+' مجم في اليوم على تركيز 57.64 مجم/مل · '+(w.est?'الوزن مقدّر من العمر':'الوزن اللي كتبته')+' · 20–30 مجم/كجم/يوم للكبار، و30 مجم/كجم/يوم للأطفال · الجرعة اليومية تتقسم على جرعتين للأقل من سنة أو تلاتة للأكبر من سنة، وتتاخد مع الأكل · الشراب بيتاخد بالسرنجة اللي في العلبة بس';
 } else {
   big='0.35 – 0.52 مل لكل كجم في اليوم (محسوب)';
   hint='ملخص عربي: 20–30 مجم/كجم/يوم للكبار و30 مجم/كجم/يوم للأطفال، على تركيز 57.64 مجم/مل · اكتب الوزن في الخانة فوق والكارت يحسب المليلتر · تتقسم على جرعتين للأقل من سنة أو تلاتة للأكبر من سنة، مع الأكل · الشراب بيتاخد بالسرنجة اللي في العلبة بس';
 }
 const Q='Posologie moyenne par 24 heures: nourrissons et enfants: 30 mg par kg (les formes sirop, solution buvable ou granulés à libération prolongée seront de préférence utilisées). adolescents et adultes: 20 à 30 mg par kg (les formes comprimés ou comprimé chrono ou granulés à libération prolongée seront de préférence utilisées). La prescription s’effectue en milligrammes. La dose quotidienne est à administrer de préférence au cours des repas: en 2 prises chez les patients de moins de 1 an, en 3 prises chez les patients de plus de 1 an.';
 return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(hint)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(Q)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من RCP ANSM — DEPAKINE 57.64 mg/ml, sirop (rubrique posologie) · <a href="https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0224683.htm" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}
function dsValproSol200Html(){
 const w=dsWeight();
 const perMl=200;
 const lo=(kg)=>Math.round(kg*20/perMl*10)/10;
 const hi=(kg)=>Math.round(kg*30/perMl*10)/10;
 let big='', hint='';
 if(w&&w.kg){
   const a=lo(w.kg), b=hi(w.kg);
   big=`${esc(String(a))} – ${esc(String(b))} مل في اليوم (محسوب)`;
   hint='ملخص عربي: = '+String(Math.round(w.kg*20))+' – '+String(Math.round(w.kg*30))+' مجم في اليوم على تركيز 200 مجم/مل · '+(w.est?'الوزن مقدّر من العمر':'الوزن اللي كتبته')+' · 20–30 مجم/كجم/يوم للكبار، و30 مجم/كجم/يوم للأطفال · الجرعة اليومية تتقسم على جرعتين للأقل من سنة أو تلاتة للأكبر من سنة، وتتاخد مع الأكل · المحلول يتخفف في شوية سوائل غير غازية قبل الشرب';
 } else {
   big='0.1 – 0.15 مل لكل كجم في اليوم (محسوب)';
   hint='ملخص عربي: 20–30 مجم/كجم/يوم للكبار و30 مجم/كجم/يوم للأطفال، على تركيز 200 مجم/مل · اكتب الوزن في الخانة فوق والكارت يحسب المليلتر · تتقسم على جرعتين للأقل من سنة أو تلاتة للأكبر من سنة، مع الأكل · المحلول يتخفف في شوية سوائل غير غازية قبل الشرب';
 }
 const Q='Posologie moyenne par 24 heures : nourrissons et enfants : 30 mg par kg (les formes sirop, solution buvable ou granulés à libération prolongée seront de préférence utilisées) ; adolescents et adultes : 20 à 30 mg par kg (les formes comprimés ou comprimé chrono ou granulés à libération prolongée seront de préférence utilisées). La prescription doit s’effectuer exclusivement en milligrammes. La dose quotidienne est à administrer de préférence au cours des repas : en 2 prises chez les patients de moins de 1 an ; en 3 prises chez les patients de plus de 1 an. La solution sera absorbée après dilution dans un peu de boisson non gazeuse.';
 return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(hint)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(Q)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من RCP ANSM — VALPROATE DE SODIUM ARROW 200 mg/mL, solution buvable (rubrique posologie) · <a href="https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0444003.htm" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}
function dsValproHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ');
 if(!/valproate|valproic acid|divalproex/.test(a)) return '';
 const form=String(row&&row.form||'');
 const st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
 const isChild=(DS.mode==='child');
 let C=null, liquid=false, conc=0;
 const nmAll=(st+' '+String(row&&row.en||'').toLowerCase());
 const isSR=/\b(s\.?r\b|sr\b|chrono|cr\b|prolonged|extended|xr\b)/.test(nmAll);
 if(/divalproex/.test(a) && /e\.?\s?r\.?|extended|prolonged|xr/.test(nmAll) && /^(250|500)mg/.test(st)) return dsDivalErHtml(row);
 if(/فيال|أمبول|امبول|vial|amp/i.test(form+' '+String(row&&row.en||'')) && /وريد|i\.v|infusion|injection/i.test(String(row&&row.en||'')+form)) return dsValproIvHtml(row);
 if(form==='أقراص' && isSR && /^500mg/.test(st)) C=window.DS_VALPRO_SR;
 else if(form==='أقراص' && /^200mg/.test(st)) C=window.DS_VALPRO;
 else if(form==='أقراص' && /^500mg/.test(st)) return '<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">تحت المراجعة</div><div class="ds-hint" style="margin-top:6px;">لسه مش متحققين من جرعة أقراص 500 مجم العادية (مش prolonged-release) — النشرة اللي عندنا للأقراص 200 مجم والـ prolonged-release 500 مجم، ومش بننقل جرعة من شكل مختلف.</div>';
 else if(/كبسول|كپسول/.test(form)) C=window.DS_VALPRO_CAPS;
 else if(/شراب|محلول/.test(form) || (/نقط/.test(form) && !/عين|أذن|اذن|أنف|انف|eye|ear|nasal/i.test(String(row&&row.en||'')+form))){
   C=window.DS_VALPRO_SOL; liquid=true;
   const nm=st+' '+String(row&&row.en||'').toLowerCase();
   let m=nm.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)\s*\/\s*(\d+(?:\.\d+)?)\s*(?:ml|مل)/i);
   if(m) conc=parseFloat(m[1])/parseFloat(m[2]);
   if(!conc){ m=nm.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)\s*\/\s*ml/i); if(m) conc=parseFloat(m[1]); }
   if(!conc){ m=nm.match(/(\d+(?:\.\d+)?)\s*(?:gm|g|جم)\s*\/\s*100\s*(?:ml|مل)/i); if(m){ conc=parseFloat(m[1])*10; } }
   if(!conc){ m=nm.match(/(\d+(?:\.\d+)?)\s*(?:gm|g|جم)\s*\/\s*100\s*(?:ml|مل)/i); if(m) conc=parseFloat(m[1])*10; }
   if(!conc){ m=nm.match(/(\d+(?:[.,]\d+)?)\s*\/\s*100\s*(?:ml|مل)/i); if(m){ const v=parseFloat(m[1].replace(',','.')); if(v>0&&v<10) conc=v*10; } }
   if(!conc){ m=nm.match(/(\d+(?:\.\d+)?)\s*%/); if(m) conc=parseFloat(m[1])*10; }
   if(!conc) return '<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">تحت المراجعة</div><div class="ds-hint" style="margin-top:6px;">التركيز مش مكتوب في اسم الصنف بصيغة واضحة (مجم/مل)، فمش بنحوّل الجرعة لمليلتر من غير تركيز مؤكد — راجع النشرة.</div>';
   if(Math.abs(conc-50)<0.01) return dsValproSyr50Html();
   if(Math.abs(conc-200)<0.01) return dsValproSol200Html();
   if(Math.abs(conc-57.64)<0.06) return dsValproSyr5764Html();
   if(Math.abs(conc-40)>0.01) return '<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">تحت المراجعة</div><div class="ds-hint" style="margin-top:6px;">تركيز الصنف '+esc(String(conc))+' مجم/مل ومفيش عندنا نشرة بنفس التركيز ده، والتحويل لمليلتر لازم يكون على تركيز النشرة نفسها — راجع النشرة.</div>';
 }
 if(!C) return '';
 const D=isChild?C.child:C.adult;
 const _pt=String(D.text).split('—'); const _big=(_pt[0]||D.text).trim(); const _rest=_pt.slice(1).join('—').trim();
 if(liquid){
   const ml=(x)=>Math.round((x/conc)*10)/10;
   const startMg=isChild?400:600;
   return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(String(ml(startMg)))} مل في اليوم كبداية (${esc(String(startMg))} مجم)</div>
  <div class="ds-hint" style="margin-top:6px;">${esc('المل محسوب على تركيز '+String(conc)+' مجم/مل · '+(isChild?'الجرعة اليومية 20–30 مجم/كجم وتوصل 35 مجم/كجم':'الجرعة اليومية عادة 1000–2000 مجم وتوصل 2500 مجم')+' — راجع النشرة')}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(D.quote)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(_big)}</div>
  ${_rest?`<div class="ds-hint" style="margin-top:6px;">${esc(_rest)}</div>`:''}
  <div class="ds-quote" style="margin-top:8px;">${esc(D.quote)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

// ===== ريبافيرين كبسولات — SmPC 4.2 (emc 7117) =====
window.DS_RIBA={
 q:'Ribavirin capsules are to be administered orally each day in two divided doses (morning and evening) with food. … In the cases in which no specific dose recommendation is made, the following dose should be used: Patient weight: < 75 kg = 1,000 mg and > 75 kg = 1,200 mg.',
 q2:'For patients who weigh < 47 kg, or are unable to swallow capsules, please refer to the SmPC for Ribavirin 40 mg/mL oral solution.',
 src:'SmPC 4.2 — Ribavirin 200 mg Capsules — emc, UK',
 url:'https://www.medicines.org.uk/emc/product/7117/smpc'};
function dsRibaHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!/^ribavirin$/.test(a)) return '';
  const f=String(row&&row.form||''), nm=String(row&&row.en||'');
  if(!/كبسول|كبسولات|capsul|\bcap\b|caps?\s*\d/i.test(f+' '+nm)) return '';
  const C=window.DS_RIBA;
  const w=(typeof dsWeight==='function')?dsWeight():null;
  let big='1000 مجم/يوم لو الوزن أقل من 75 كجم · 1200 مجم/يوم لو أكثر';
  let sub='مقسمة على جرعتين (صباح ومساء) مع الأكل · لازم يكون مع علاج آخر لالتهاب الكبد C · أقل من 47 كجم: استخدم المحلول الفموي 40 مجم/مل بدل الكبسولات';
  if(w&&w.kg&&!w.est){
   const band=(w.kg<47)?'أقل من 47 كجم — استخدم المحلول الفموي 40 مجم/مل (مش الكبسولات)':(w.kg<=75?'1000 مجم في اليوم':'1200 مجم في اليوم');
   big=`${band}`;
   sub='مقسمة على جرعتين (صباح ومساء) مع الأكل · محسوب على وزن '+String(w.kg)+' كجم';
  }
  return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(sub)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
  <div class="ds-quote">${esc(C.q2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }catch(e){ return ''; }
}

// ===== تتراسيكلين كبسولات — ملصق FDA/DailyMed =====
window.DS_TETRA={
 big:'1 جم في اليوم',
 sub:'500 مجم مرتين يوميًا، أو 250 مجم 4 مرات يوميًا · للعدوى الشديدة ممكن 500 مجم 4 مرات يوميًا · أطفال فوق 8 سنين: 25–50 مجم/كجم/يوم مقسمة على 4 جرعات',
 q:'Adults: Usual daily dose, 1 gram as 500 mg twice a day or 250 mg four times a day. Higher doses such as 500 mg four times a day may be required for severe infections or for those infections which do not respond to the smaller doses.',
 q2:'For pediatric patients above eight years of age: Usual daily dose, 10 mg/lb to 20 mg/lb (25 mg/kg to 50 mg/kg) body weight divided in four equal doses.',
 src:'ملصق TETRACYCLINE HYDROCHLORIDE CAPSULES (FDA/DailyMed) — Dosage and Administration',
 url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=32a409a0-fea6-411a-8218-c1c7df46d664'};

// ===== ACE/ARB بدون كارت: سبب مكتوب بدل صف فاضي =====

// ===== تركيبات فيها فينوباربيتون (مش أدوية صرع) — سبب مكتوب =====

// ===== فينوباربيتون (أقراص) — SmPC Phenobarbital Tablets BP 30 mg 4.2 (MHRA, UK) =====
window.DS_PHENOBARB={
 src:'SmPC 4.2 — Phenobarbital Tablets BP 30 mg (MHRA, UK)',
 url:'https://assets.publishing.service.gov.uk/media/669fbc9049b9c0597fdb02eb/Phenobarbital_Tablets_BP_30mg_Clonmel_SmPC.pdf',
 adult:{big:'60–180 مجم في اليوم — بالليل',
  sub:'الكبار وكبار السن: 60–180 مجم يوميًا بالليل · في كبار السن لازم حذر ومتابعة للحالة · تتاخد بالفم مع مية',
  q:'Adults and the elderly: 60 - 180 mg daily at night.',
  q2:'Caution must be exercised in the treatment of elderly patients with careful monitoring of their condition.'},
 child:{big:'5–8 مجم لكل كجم في اليوم',
  sub:'جرعة الأطفال من النشرة 5–8 مجم/كجم/يوم · دي قاعدة الجرعة، والطبيب هو اللي يحدد الجرعة الكلية · تتاخد بالفم مع مية',
  q:'Children: 5 - 8 mg per kg bodyweight daily.'},
 q3:'Administration: Oral; the tablets should be swallowed with water.'
};
function dsPhenobarbHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!/^(phenobarbitone|phenobarbital|phenobarbital sodium)$/.test(a)) return '';
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'');
  if(!/أقراص|اقراص|قرص|tablet|tab\b/i.test(f)) return '';
  const D=(DS.mode==='child')? window.DS_PHENOBARB.child : window.DS_PHENOBARB.adult;
  const qs=[D.q,D.q2].filter(Boolean).map(x=>`<div class="ds-quote">${esc(x)}</div>`).join('');
  return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(D.big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(D.sub)}</div>
  ${qs}
  <div class="ds-quote">${esc(window.DS_PHENOBARB.q3)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(window.DS_PHENOBARB.src)} · <a href="${esc(window.DS_PHENOBARB.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }catch(e){ return ''; }
}
// فينوباربيتون بشكل غير الأقراص — سبب مكتوب
function dsPhenobarbFormReason(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!/^(phenobarbitone|phenobarbital|phenobarbital sodium)$/.test(a)) return '';
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'');
  if(/أقراص|اقراص|قرص|tablet|tab\b/i.test(f)) return '';
  return dsUnderReviewCard(row, 'فينوباربيتون بشكل غير الأقراص ('+ (f||'شكل غير مسجل') +') — الجرعة بتختلف بالشكل والتركيز، ومفيش نشرة مطابقة للشكل ده عندنا. راجع النشرة.', null);
 }catch(e){ return ''; }
}


// ===== ريتينويد موضعي بدون كارت — سبب مكتوب =====

// ===== مضادات الهستامين بدون كارت — سبب مكتوب =====

// ===== فئة رشح وبرد بدون كارت — سبب مكتوب =====

// ===== حارس: تركيبة رشح/برد بدون نشرة مطابقة — ماياخدش كارت مادة واحدة =====
function dsConcMissing(row){
 try{
  const t=(String(row&&row.en||'')+' '+String(row&&row.st||'')+' '+String(row&&row.strength||'')).toLowerCase();
  const RE=/(\d[\d.,]*)\s*(mg|mcg|µg|iu|i\.u\.?|مجم|ميكروجرام|وحدة)\s*(\/\s*\d*\s*(ml|مل)|per\s*(ml|drop)|\/\s*drop|drop|قطرة|نقطة)|%/i;
  return !RE.test(t);
 }catch(e){ return false; }
}
function dsVitDDropCard(row){try{
  const a=String(row&&row.active||'').toLowerCase();
  if(!/cholecalciferol|vitamin d/.test(a)) return '';
  if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'').toLowerCase()+' '+String(row&&row.ar||'');
  if(!/drops|نقط|قطرة/.test(f)) return '';
  const t=(String(row&&row.en||'')+' '+String(row&&row.st||'')).toLowerCase().replace(/\s+/g,'');
  if(!/400(i\.?u\.?|iu)\/ml/.test(t)) return '';
  const url='https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f823cb3a-607c-4272-a0c1-da823dabd8e9';
  const head='<div class="ds-dose-big" style="font-size:17px;">400 وحدة/مل — فيتامين D3 نقط فموية</div>';
  const src=`<div class="ds-src">منقولة حرفيًا من ملصق D-VITE Pediatric Oral Liquid (DailyMed) · <a href="${url}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  if(String(DS.mode)==='child'){
    const q='Shake bottle well and fill dropper to 1.0 ml. line. Dosage not to exceed 1.0 ml. per day unless doctor recommends another dosage.';
    const qc='400 IU/mL (CHOLECALCIFEROL)';
    return `${head}<div class="ds-quote" style="margin-top:6px;">${esc(q)}</div>
      <div class="ds-quote" style="margin-top:4px;">${esc(qc)}</div>
      <div class="ds-ref">ملخص عربي: 1 مل من النقط في اليوم (400 وحدة) — وده سقف اليوم إلا لو الطبيب قال غير كده. الجرعة بالمل من نفس تركيز الصنف (400 وحدة/مل)، مش بتحويل من منتج تاني.</div>
      ${src}`;
  }
  return `${head}<div class="ds-ref">مفيش جرعة كبار مسجلة لنقط فيتامين D في المصادر — راجع النشرة.</div>${src}`;
}catch(e){return '';}}

function dsTelfastSuspCard(row){try{
  const a=String(row&&row.active||'').toLowerCase();
  if(!/fexofenadine/.test(a)) return '';
  if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'').toLowerCase()+' '+String(row&&row.ar||'');
  if(!/susp|معلق|syrup|شراب|oral liquid|شربة/.test(f)) return '';
  const st=(String(row&&row.st||'')+' '+String(row&&row.en||'')).toLowerCase().replace(/\s+/g,'');
  if(!(st.indexOf('30mg/5ml')>=0 || st.indexOf('6mg/ml')>=0)) return '';
  const url='https://medsinfo.sahpra.org.za/medicine/Dl-WxAUFER2LpeGLMf4A';
  const head='<div class="ds-dose-big" style="font-size:17px;">معلق 30 مجم/5 مل — فيكسوفينادين</div>';
  const src=`<div class="ds-src">منقولة حرفيًا من نشرة Telfast Suspension (SAHPRA — جنوب أفريقيا) · <a href="${url}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  if(String(DS.mode)==='child'){
    const q1='Seasonal Allergic Rhinitis: Children 2 to 11 years: The recommended dose of Telfast Suspension is 30 mg (5 ml) twice daily.';
    const q2='Chronic Idiopathic Urticaria: Children 6 months to 11 years: The recommended dose of Telfast Suspension is 30 mg (5 ml) twice daily for patients 2 to 11 years of age and 15 mg (2,5 ml) twice daily for patients 6 months to less than 2 years of age.';
    return `${head}
      <div style="font-size:13px;font-weight:800;color:var(--primary-dark);margin-top:8px;">الجرعة</div>
      <div class="ds-quote" style="margin-top:4px;">${esc(q1)}</div>
      <div class="ds-quote" style="margin-top:4px;">${esc(q2)}</div>
      <div class="ds-ref">ملخص عربي: رشح تحسسي — من 2 لـ11 سنة: 5 مل (30 مجم) مرتين يوميًا. أرتيكاريا — من 6 لـ23 شهر: 2.5 مل (15 مجم) مرتين يوميًا، ومن 2 لـ11 سنة: 5 مل مرتين يوميًا. محسوب: 30 مجم مرتين = 60 مجم في اليوم.</div>
      ${src}`;
  }
  return `${head}
    <div class="ds-ref">مفيش جرعة كبار مسجلة للمعلق في المصادر — الشراب للأطفال، والكبار ليهم أقراص.</div>
    ${src}`;
}catch(e){return '';}}

function dsMetamizoleInjCard(row){try{
  const a=String(row&&row.active||'').toLowerCase();
  if(!/metamizole|dipyrone|metamizol/.test(a)) return '';
  if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'').toLowerCase()+' '+String(row&&row.ar||'');
  if(!/amp|أمبول|امبول|inject|حقن|vial|فيال|i\.v|i\.m/.test(f)) return '';
  const st=(String(row&&row.st||'')+' '+String(row&&row.en||'')).toLowerCase().replace(/\s+/g,'');
  const is500=st.indexOf('500mg/ml')>=0 || st.indexOf('1g/2ml')>=0 || st.indexOf('1000mg/2ml')>=0 || st.indexOf('500mg/1ml')>=0;
  if(!is500) return '';
  const url='https://medikamente.basg.gv.at/documents/3191__DOTC_FACH_INFO.pdf';
  const q1='1 ml Injektionslösung enthält als Wirkstoff 500 mg Metamizol-Natrium 1 H2O.';
  const qAd='Erwachsene und Jugendliche ab 15 Jahren (> 53 kg) können bis zu 1000 mg pro Einzeldosis erhalten.';
  const qCh='Kindern und Jugendlichen bis 14 Jahre kann als Einzeldosis 8–16 mg Metamizol pro Kilogramm Körpergewicht gegeben werden. Bei Fieber ist für Kinder eine Dosis von 10 mg Metamizol pro Kilogramm Körpergewicht im Allgemeinen ausreichend.';
  const src=`<div class="ds-src">منقولة حرفيًا من SmPC Novalgin Ampullen (BASG — النمسا) · <a href="${url}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  const head='<div class="ds-dose-big" style="font-size:17px;">500 مجم/مل — ميتاميزول (أمبولات حقن)</div>';
  if(String(DS.mode)==='child'){
    return `${head}<div class="ds-quote" style="margin-top:6px;">${esc(qCh)}</div>
      <div class="ds-ref">ملخص عربي: أطفال لحد 14 سنة — 8–16 مجم لكل كجم للجرعة الواحدة، و10 مجم/كجم كافية في الحمى. الجرعة بالوزن، مش رقم ثابت.</div>
      ${src}`;
  }
  return `${head}<div class="ds-quote" style="margin-top:6px;">${esc(qAd)}</div>
    <div class="ds-quote" style="margin-top:4px;">${esc(q1)}</div>
    <div class="ds-ref">ملخص عربي: كبار ومن 15 سنة — لحد 1000 مجم في الجرعة الواحدة. الشكل حقن (وريدي/عضلي) — ممنوع يتحسب على شكل فموي أو موضعي.</div>
    ${src}`;
}catch(e){return '';}}

function dsMetamizoleTabCard(row){try{
  const a=String(row&&row.active||'').toLowerCase();
  if(!/metamizole|dipyrone|metamizol/.test(a)) return '';
  if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'').toLowerCase()+' '+String(row&&row.ar||'');
  if(/syrup|شراب|susp|معلق|drops|نقط|supp|لبوس|تحاميل|amp|أمبول|امبول|inject|حقن|vial|فيال/.test(f)) return '';
  if(!/tablet|أقراص|اقراص|tab\b|f\.c/.test(f)) return '';
  const st=(String(row&&row.st||'')+' '+String(row&&row.en||'')).toLowerCase();
  const m=st.match(/(\d+(?:[.,]\d+)?)\s*(mg|مجم)/);
  if(!m) return '';
  const mg=String(m[1]).replace(',','.');
  if(mg!=='500') return '';
  const url='https://medikamente.basg.gv.at/documents/3192__DOTC_FACH_INFO.pdf';
  if(String(DS.mode)==='child'){
    return `<div class="ds-dose-big" style="font-size:16px;">ميتاميزول 500 مجم — أقراص مغلفة</div>
      <div class="ds-ref">الشكل ده (500 مجم أقراص) مش موصى بيه للأطفال أقل من 15 سنة — النشرة بتقول إن الأشكال التانية هي اللي تتناسب مع الأطفال. مفيش رقم أطفال بيتعرض على الشكل ده.</div>
      <div class="ds-src">منقولة حرفيًا من SmPC Novalgin Filmtabletten (BASG النمساوية) · <a href="${url}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  }
  const q1='1 Filmtablette enthält als Wirkstoff 500 mg Metamizol-Natrium 1 H2O.';
  const q2='Erwachsene und Jugendliche ab 15 Jahren (> 53 kg) können bis zu 1000 mg Metamizol pro Einzeldosis einnehmen, und dies bis zu 4-mal am Tag in Abständen von 6–8 Stunden, entsprechend einer Tagesmaximaldosis von 4000 mg.';
  return `<div class="ds-dose-big" style="font-size:17px;">500 مجم — ميتاميزول (أقراص مغلفة)</div>
    <div class="ds-quote" style="margin-top:6px;">${esc(q2)}</div>
    <div class="ds-quote" style="margin-top:4px;">${esc(q1)}</div>
    <div class="ds-ref">ملخص عربي: الكبار ومن 15 سنة (أكتر من 53 كجم) — لحد 1000 مجم في المرة، لحد 4 مرات في اليوم بفاصل 6–8 ساعات، وأقصى جرعة يومية 4000 مجم.</div>
    <div class="ds-src">منقولة حرفيًا من SmPC Novalgin Filmtabletten (BASG — النمسا) · <a href="${url}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

function dsKetoOralCard(row){try{
  const a=String(row&&row.active||'').toLowerCase();
  if(!/ketoprofen/.test(a)) return '';
  if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  const nm=(String(row&&row.en||'')+' '+String(row&&row.ar||'')).toLowerCase();
  const f=String(row&&row.form||'')+' '+nm;
  if(/gel|جل|كريم|cream|lotion|plaster|لزقة|لاصق|أمبول|امبول|amp|inject|حقن|syrup|شراب|susp|معلق|drops|نقط/.test(f)) return '';
  if(/s\.r|\bsr\b|\bxr\b|retard|prolonged|extended|slow release|\bla\b|l\.a\.|ممتد|مؤجل/.test(f)) return '';
  if(!/capsul|كبسول|tablet|أقراص|اقراص|\btab\b|\bcaps?\b/.test(f)) return '';
  const st=(String(row&&row.st||'')+' '+nm).toLowerCase();
  const m=st.match(/(\d+(?:\.\d+)?)\s*(mg|مجم)/);
  if(!m) return '';
  const mg=m[1];
  if(mg!=='50' && mg!=='75') return '';
  if(String(DS.mode)==='child'){
    return `<div class="ds-dose-big" style="font-size:17px;">غير مناسب لهذا السن</div>
      <div class="ds-ref">مفيش جرعة أطفال في المصدر — الاستخدام تحت 18 سنة مش مثبت. راجع النشرة.</div>
      <div class="ds-src">المصدر: ملصق Orudis/Oruvail (ketoprofen) — Safety and effectiveness in pediatric patients below the age of 18 have not been established. · <a href="https://www.accessdata.fda.gov/drugsatfda_docs/label/2007/019816s011lbl.pdf" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  }
  const q='The recommended starting dose of ketoprofen in otherwise healthy patients is for Orudis 75 mg three times or 50 mg four times a day, or for Oruvail 200 mg administered once a day.';
  const q2='The recommended maximum daily dose of ketoprofen is 300 mg/day for Orudis or 200 mg/day for Oruvail.';
  return `<div class="ds-dose-big" style="font-size:17px;">${esc(mg)} مجم — كيتوبروفين (كبسولات/أقراص)</div>
    <div class="ds-quote" style="margin-top:6px;">${esc(q)}</div>
    <div class="ds-quote" style="margin-top:4px;">${esc(q2)}</div>
    <div class="ds-ref">مصدر دولي (إدارة الغذاء والدواء الأمريكية) — مفيش نشرة مصرية مطابقة للشكل والتركيز عندنا. راجع النشرة.</div>
    <div class="ds-src">منقولة حرفيًا من ملصق Orudis/Oruvail (ketoprofen) · <a href="https://www.accessdata.fda.gov/drugsatfda_docs/label/2007/019816s011lbl.pdf" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

function dsKetoGelCard(row){try{
  const a=String(row&&row.active||'').toLowerCase();
  if(!/ketoprofen/.test(a)) return '';
  if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  const nm=(String(row&&row.en||'')+' '+String(row&&row.ar||'')).toLowerCase();
  const f=String(row&&row.form||'')+' '+nm;
  if(!/gel|جل|كريم|cream|emulgel/.test(f)) return '';
  if(nm.indexOf('fastum')<0 && !/2\.5\s*%/.test(nm+String(row&&row.st||''))) return '';
  if(String(DS.mode)==='child'){
    return `<div class="ds-dose-big" style="font-size:17px;">غير مناسب لهذا السن</div>
      <div class="ds-ref">مفيش جرعة أطفال في المصدر — الجل ده ممنوع أقل من 15 سنة. راجع النشرة.</div>
      <div class="ds-src">المصدر: Ketoprofen 2.5% w/w Gel SmPC — Children (under 15 years): Not recommended. · <a href="https://www.medicines.org.uk/emc/product/9276/smpc" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  }
  const q='Two to four daily applications of approximately 2 to 4 g gel, representing approximately 5 to 10 cm. The usual maximum dose is 15 g per day.';
  const q2='For cutaneous use.';
  return `<div class="ds-dose-big" style="font-size:17px;">جل موضعي — كيتوبروفين 2.5%</div>
    <div style="font-size:13px;font-weight:800;color:var(--primary-dark);margin-top:8px;">طريقة الاستخدام</div>
    <div class="ds-quote" style="margin-top:4px;">${esc(q)}</div>
    <div class="ds-quote" style="margin-top:4px;">${esc(q2)}</div>
    <div class="ds-ref">موضعي — طريقة استخدام، مش جرعة مجم. ممنوع للأطفال أقل من 15 سنة.</div>
    <div class="ds-src">منقولة حرفيًا من Ketoprofen 2.5% w/w Gel SmPC · <a href="https://www.medicines.org.uk/emc/product/9276/smpc" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

function dsNaphconCard(row){try{
  const a=String(row&&row.active||'').toLowerCase();
  if(!/naphazoline/.test(a)||!/pheniramine/.test(a)) return '';
  const toks=a.replace(/\(.*?\)/g,'').split(/[+,]/).map(x=>x.trim()).filter(Boolean);
  if(toks.length!==2) return '';
  const nm=(String(row&&row.en||'')+' '+String(row&&row.ar||'')).toLowerCase();
  if(nm.indexOf('naphcon a')<0) return '';
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'')+' '+String(row&&row.ar||'');
  if(!/eye|ophth|عين|قطرة|نقط/i.test(f)) return '';
  const q1='Naphazoline hydrochloride 0.025%';
  const q2='Pheniramine maleate 0.3%';
  const q3='adults and children 6 years and over: put 1 or 2 drops in the affected eye(s) up to 4 times daily';
  return `<div class="ds-dose-big" style="font-size:17px;">نقط عين — نافازولين 0.025% + فينيرامين 0.3%</div>
    <div style="font-size:13px;font-weight:800;color:var(--primary-dark);margin-top:8px;">طريقة الاستخدام</div>
    <div class="ds-quote" style="margin-top:4px;">${esc(q3)}</div>
    <div class="ds-quote" style="margin-top:4px;">${esc(q1)} · ${esc(q2)}</div>
    <div class="ds-ref">نقط عين — طريقة استخدام، مش جرعة مجم.</div>
    <div class="ds-src">منقولة حرفيًا من ملصق Naphcon A (DailyMed) · <a href="https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=4d8412ff-0e59-4a6a-9f3e-4e6f6204bf58" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

function dsColdComboGuard(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(a.indexOf('+')<0 && a.indexOf(',')<0) return '';
  const RE=/pseudoephedrine|phenylephrine|xylometazoline|oxymetazoline|dextromethorphan|guaifenesin|carbocisteine|ambroxol|bromhexine|naphazoline|tetryzoline|ephedrine|theophylline|acefylline|fexofenadine|desloratadine|loratadine|cetirizine|hydroxyzine|chlorpheniramine/;
  if(!RE.test(a)) return '';
  let key=''; try{ key=dsComboKey({en:row&&row.en,ar:row&&row.ar,active:row&&row.active,form:row&&row.form,st:(row&&(row.strength||row.st))}); }catch(e){ key=''; }
  if(key && window.DS_COMBO_GROUPS[key]) return '';
  try{
    const toks=a.split(/[+,]/).map(x=>x.trim().replace(/\(.*?\)/g,'').trim()).filter(Boolean);
    if(toks.length===3 && toks.some(x=>/chlorpheniramine|chlorphenamine/.test(x)) && toks.some(x=>/paracetamol|acetaminophen/.test(x)) && toks.some(x=>/pseudoephedrine/.test(x))){
      return dsUnderReviewCard(row, 'فيه نشرة لنفس التركيبة (Snip 325 مجم باراسيتامول + 15 مجم سودوإيفيدرين + 1 مجم كلورفينيرامين) لكن تركيزها مختلف عن تركيز الصنف — محتاج نشرة بنفس التركيز. مفيش رقم بيتعرض لحد ما نلاقيها.', null);
    }
  }catch(e){}
  try{ if(dsComboFor(String(row&&row.active||''))) return ''; }catch(e){}
  return dsUnderReviewCard(row, 'تركيبة متعددة المواد — محتاجة نشرة بنفس التركيب ('+ String(row&&row.active||'').slice(0,60) +'). مفيش رقم مادة واحدة يتحسب على تركيبة.', null);
 }catch(e){ return ''; }
}

function dsColdReasonHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!a) return '';
  const RE=/pseudoephedrine|phenylephrine|xylometazoline|oxymetazoline|dextromethorphan|guaifenesin|carbocisteine|ambroxol|bromhexine|naphazoline|tetryzoline|ephedrine|theophylline|acefylline/;
  if(!RE.test(a)) return '';
  if(a.indexOf('+')>=0 || a.indexOf(',')>=0){
    return dsUnderReviewCard(row, 'تركيبة متعددة المواد — محتاجة نشرة بنفس التركيب ('+ String(row&&row.active||'').slice(0,60) +'). مفيش رقم مادة واحدة يتحسب على تركيبة.', null);
  }
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'');
  if(/بخاخ|نقط|spray|drops|nasal/i.test(f)){
    return dsUnderReviewCard(row, 'مستحضر أنف/موضعي — الجرعة بتتكتب «طريقة استخدام» مش رقم مجم، ومحتاج نشرة مطابقة للشكل والتركيز قبل أي نص.', null);
  }
  return dsUnderReviewCard(row, 'مفيش كارت جرعة معتمد للصنف ده لسه — المادة محتاجة نشرة مطابقة للشكل والتركيز قبل أي رقم.', null);
 }catch(e){ return ''; }
}

function dsAntihistReasonHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!a) return '';
  const RE=/cetirizine|loratadine|desloratadine|chlorpheniramine|fexofenadine|ketotifen|azatadine|diphenhydramine|hydroxyzine|levocetirizine|bilastine|rupatadine|ebastine|mizolastine|cyproheptadine|promethazine|alimemazine|clemastine|dimetindene|pheniramine|triprolidine|brompheniramine|dexchlorpheniramine|meclizine|doxylamine/;
  if(!RE.test(a)) return '';
  if(a.indexOf('+')>=0 || a.indexOf(',')>=0){
    return dsUnderReviewCard(row, 'تركيبة فيها مضاد هستامين مع مكوّنات تانية ('+ String(row&&row.active||'').slice(0,55) +') — محتاجة نشرة بنفس التركيب بالحرف، ولسه مش متوفرة عندنا. مفيش رقم متجمّع من أكتر من مصدر.', null);
  }
  return dsUnderReviewCard(row, 'مفيش كارت جرعة معتمد للصنف ده لسه — مضاد الهستامين محتاج نشرة مطابقة للشكل والتركيز قبل أي رقم.', null);
 }catch(e){ return ''; }
}

function dsTopRetReasonHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  const nm=String(row&&row.en||'')+' '+String(row&&row.ar||'');
  if(!/tretinoin|adapalen|tazaroten|retinaldehyde/.test(a) && !/tretinoin|adapalen|tazaroten|retinoid|ريتينويد/i.test(nm)) return '';
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'');
  if(!/كريم|مرهم|جل|لوشن|دهان|محلول|موضعي|cream|ointment|gel|lotion|topical|solution|سيرم/i.test(f)) return '';
  if(a.indexOf('+')>=0 || a.indexOf(',')>=0){
    return dsUnderReviewCard(row, 'تركيبة فيها ريتينويد مع مواد تانية ('+ String(row&&row.active||'').slice(0,55) +') — محتاجة نشرة بنفس التركيب بالحرف، ولسه مش متوفرة عندنا. مفيش رقم متجمّع من أكتر من مصدر.', null);
  }
  if(/محلول|لوشن|solution|lotion/i.test(f)){
    return dsUnderReviewCard(row, 'ريتينويد في شكل محلول/لوشن — النشرات التنظيمية المتاحة عندنا للكريم أو الجل بس، ومفيش نشرة بالشكل ده. مفيش رقم من مصدر شكله مختلف.', null);
  }
  return dsUnderReviewCard(row, 'مفيش كارت جرعة معتمد للصنف ده لسه — النشرة المتاحة شكلها مختلف (كريم مقابل جل أو العكس) أو التركيز مش مطابق. محتاجين نشرة بنفس الشكل والتركيز.', null);
 }catch(e){ return ''; }
}

function dsPbCompoundReasonHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!/phenobarb|primidon/.test(a)) return '';
  if(a.indexOf('+')<0 && a.indexOf(',')<0) return '';
  return dsUnderReviewCard(row, 'تركيبة فيها فينوباربيتون مع مكوّنات تانية (مضاد هستامين أو موسّع شعب أو مضاد كولينرجي) — دي مش أدوية صرع، ومفيش نشرة بنفس التركيب دي عندنا. الجرعة قرار الطبيب، ومفيش رقم متجمّع من أكتر من مصدر.', null);
 }catch(e){ return ''; }
}

function dsAceArbReasonHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!a) return '';
  if(!(window.DS_ACT_WORD(a,window.DS_PRILS)||window.DS_ACT_WORD(a,window.DS_SARTANS))) return '';
  if(a.indexOf('+')>=0||a.indexOf(',')>=0){
    return dsUnderReviewCard(row, 'تركيبة فيها ACE أو ARB ('+ String(row&&row.active||'').slice(0,60) +') — محتاجة نشرة بنفس التركيب بالحرف، ولسه مش متوفرة عندنا. مفيش رقم متجمّع من أكتر من مصدر.', null);
  }
  if(/^perindopril( arginine| erbumine)?$/.test(a) && !/arginine|erbumine/.test(a)){
    return dsUnderReviewCard(row, 'الكتالوج مسجّل «perindopril» بدون ملح — والأرجينين والإربومين تركيزاتهم مختلفة (5 مجم أرجينين ≈ 4 مجم إربومين)، فمينفعش نعرض جرعة من نشرة ملح على صنف ملحه مش معروف.', null);
  }
  return dsUnderReviewCard(row, 'مفيش كارت جرعة معتمد للصنف ده لسه — المادة محتاجة نشرة مطابقة للشكل والتركيز قبل أي رقم.', null);
 }catch(e){ return ''; }
}
function dsTetraReasonHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase();
  const nm=String(row&&row.en||'').toLowerCase();
  const form=String(row&&row.form||'');
  if(!/tetracycline|doxycycline|oxytetracycline|minocycline/.test(a)) return '';
  const chip='<span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">تحت المراجعة</span>';
  let why='';
  if(/ambroxol/.test(a)) why='تركيبة أمبروكسول + دوكسيسيكلين — مفيش عندنا نشرة تنظيمية بنفس التركيب بالحرف، ولسه مش متحققين من جرعتها. مش بننقل جرعة من تركيبة تانية ولا من دوكسيسيكلين لوحده.';
  else if(/prednisolone/.test(a)) why='تركيبة بريدنيزولون + تتراسيكلين مرهم — لسه مش متحققين من نشرة بنفس التركيب والشكل.';
  else if(/hydrocortisone/.test(a) && !/polymyxin/.test(a)) why='تركيبة هيدروكورتيزون + أوكسيتتراسيكلين — لسه مش متحققين من نشرة بنفس التركيب.';
  else if(/oxytetracycline/.test(a) && /كبسول|caps/.test(form+nm)) why='المادة الفعالة للصنف ده غير مؤكدة في الكتالوج (مصادر متعارضة: أوكسيتتراسيكلين لوحده أو مع بوليميكسين) — محتاج تصحيح في البيانات قبل أي جرعة.';
  else if(/tetracycline/.test(a) && /مرهم|ointment/.test(form+nm)) why='مرهم تتراسيكلين 3% — لسه مش متحققين من نشرة تنظيمية بنفس الشكل والتركيز. اللي عندنا نشرة مرهم عين أوكسي تتراسيكلين، ومش بننقل طريقة استخدام شكل لشكل.';
  else if(/oxytetracycline/.test(a) && /كريم|creme|cream|مرهم|ointment/.test(form+nm)) why='كريم/مرهم أوكسيتتراسيكلين + بوليميكسين للجلد — مفيش عندنا نشرة تنظيمية للشكل الجلدي؛ اللي عندنا نشرة مرهم العين وقطرة العين/الأذن، ومش بننقل بين الأشكال.';
  else why='لسه مش متحققين من جرعة التتراسيكلين للشكل ده — محتاج نشرة تنظيمية بنفس الشكل والتركيز.';
  return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">${chip}</div><div class="empty-state">${esc(why)}</div><div class="ds-ref">مفيش رقم بيتعرض لحد ما نتحقق من المصدر — راجع النشرة.</div>`;
 }catch(e){ return ''; }
}
function dsTetraHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!/^tetracycline( hydrochloride)?$/.test(a)) return '';
  const f=String(row&&row.form||''), nm=String(row&&row.en||'');
  if(!/كبسول|كبسولات|capsul|\bcap\b|caps?\s*\d/i.test(f+' '+nm)) return '';
  const D=window.DS_TETRA;
  return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(D.big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(D.sub)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(D.q)}</div>
  <div class="ds-quote">${esc(D.q2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(D.src)} · <a href="${esc(D.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }catch(e){ return ''; }
}

// ===== أيزوتريتينوين كبسولات (حَب الشباب) — SmPC Roaccutane 4.2 =====
window.DS_ISOTRET={
 q:'Isotretinoin therapy should be started at a dose of 0.5 mg/kg daily. The therapeutic response to isotretinoin and some of the adverse effects are dose-related and vary between patients. This necessitates individual dosage adjustment during therapy. For most patients, the dose ranges from 0.5-1.0 mg/kg per day.',
 q2:'The capsules should be taken with food once or twice daily.',
 src:'SmPC 4.2 — Roaccutane 10 mg soft capsules (isotretinoin) — emc, UK',
 url:'https://www.medicines.org.uk/emc/product/100633/smpc'};
function dsIsotretHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!/^isotretinoin$/.test(a)) return '';
  const f=String(row&&row.form||''), nm=String(row&&row.en||'');
  if(!(/كبسول|كبسولات|capsul|\bcap\b|caps?\s*\d/i.test(f+' '+nm))) return '';
  const C=window.DS_ISOTRET;
  const head=`<div class="ds-dose-big" style="font-size:17px;">أيزوتريتينوين — حَب الشباب (كبسولات)</div>`;
  const tail=`<div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
  <div class="ds-quote">${esc(C.q2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('مش موصى به تحت 12 سنة · ممنوع في الحمل — برنامج وقاية إلزامي (اختبار حمل ووسيلة منع معتمدة).')}</div>`;
  const w=(typeof dsWeight==='function')?dsWeight():null;
  if(!w||!w.kg||w.est){
   return `${head}
  <div class="ds-dose-big">اكتب الوزن — الجرعة بتتحدد بالوزن</div>
  <div class="ds-dose-sub">${esc('البداية 0.5 مجم/كجم يوميًا والمدى 0.5–1.0 مجم/كجم يوميًا، فمحتاج الوزن. اكتب الوزن بالكيلوجرام فوق.')}</div>
  ${tail}`;
  }
  const kg=w.kg, r1=(x)=>Math.round(x*10)/10;
  const lo=r1(0.5*kg), hi=r1(1.0*kg);
  const st=String(row&&row.strength||'')+' '+String(row&&row.en||'');
  const mm=st.match(/(\d{1,3})\s*(?:mg|مجم)/i); const cap=mm?parseFloat(mm[1]):0;
  const cnt=(x)=>(cap>0&&Math.abs(x/cap-Math.round(x/cap))<0.001)?` = ${Math.round(x/cap)} كبسولة من تركيز ${cap} مجم`:'';
  return `${head}
  <div class="ds-dose-big">${esc(String(lo))} مجم في اليوم كبداية${esc(cnt(lo))}</div>
  <div class="ds-dose-sub">${esc('المدى 0.5–1.0 مجم/كجم يوميًا = من '+String(lo)+' لـ'+String(hi)+' مجم/يوم'+cnt(hi)+' · مع الأكل، مرة أو مرتين يوميًا · محسوب على وزن '+String(kg)+' كجم')}</div>
  ${tail}`;
 }catch(e){ return ''; }
}

// ===== تركيبة enalapril + hydrochlorothiazide (Innozide) =====
window.DS_ENA_HCTZ={
 big:'قرص واحد يوميًا',
 sub:'الجرعة المعتادة قرص واحد مرة يوميًا · لو لزم ممكن توصل لقرصين مرة يوميًا · الجرعة بتتظبط أساسًا على مكوّن الإنالابريل · راجع النشرة',
 q:'The usual dosage is one tablet, taken once daily. If necessary, the dosage may be increased to two tablets, taken once daily.',
 src:'SmPC 4.2 — Innozide film-coated tablets (enalapril maleate + hydrochlorothiazide) — emc, UK',
 url:'https://www.medicines.org.uk/emc/product/1007/smpc'};
function dsEnaHctzHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase();
  if(a.indexOf('enalapril')<0||a.indexOf('hydrochlorothiazide')<0) return '';
  if(a.indexOf('+')<0) return '';
  const f=String(row&&row.form||''), nm=String(row&&row.en||'');
  if(!(/أقراص|اقراص|قرص|tablet|tab/i.test(f)||(!f&&/tab/i.test(nm)))) return '';
  const D=window.DS_ENA_HCTZ;
  return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(D.big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(D.sub)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(D.q)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(D.src)} · <a href="${esc(D.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }catch(e){ return ''; }
}

// ===== تركيبة perindopril + indapamide + amlodipine (Triplixam) =====
window.DS_TRIPLE_ACE={
 big:'قرص واحد يوميًا',
 sub:'قرص واحد مرة واحدة يوميًا، يفضل الصبح وقبل الأكل · التركيبة الثابتة دي مش للبداية — التعديل بيتم بمكونات منفصلة · راجع التركيزات (5/1.25/5 · 5/1.25/10 · 10/2.5/5 · 10/2.5/10) في النشرة',
 q:'One Triplixam film-coated tablet per day as a single dose, preferably to be taken in the morning and before a meal. The fixed dose combination is not suitable for initial therapy. If a change of the posology is required, titration should be done with the individual components.',
 src:'SmPC 4.2 — Triplixam film-coated tablets (perindopril arginine + indapamide + amlodipine)',
 url:'https://products.pharmacyboardkenya.org/uploads/Triplixam%2010_%202.5_10mg.pdf'};
function dsTripleAceHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase();
  if(a.indexOf('perindopril')<0||a.indexOf('indapamide')<0||a.indexOf('amlodipine')<0) return '';
  if(a.indexOf('bisoprolol')>=0) return '';
  const form=String(row&&row.form||'');
  const nm=String(row&&row.en||'')+' '+String(row&&row.ar||'');
  const tabs=/أقراص|اقراص|قرص|tablet|tab/i.test(form) || (!form && /\d+\s*\/\s*[\d.]+\s*\/\s*\d+|tap|tabs/i.test(nm));
  if(!tabs) return '';
  const D=window.DS_TRIPLE_ACE;
  return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(D.big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(D.sub)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(D.q)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(D.src)} · <a href="${esc(D.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }catch(e){ return ''; }
}

// ===== ACE/ARB مفردة (eprosartan, azilsartan) — أقراص =====
window.DS_ARB_ACE_SINGLE={
 eprosartan:{big:'600 مجم مرة يوميًا',
  sub:'الجرعة الموصى بها 600 مجم مرة واحدة يوميًا · التأثير الكامل بيظهر خلال 2–3 أسابيع · ممكن تتاخد مع أو من غير أكل',
  q:'The recommended dose is 600 mg eprosartan once daily. Achievement of maximal blood pressure reduction in most patients may take 2 to 3 weeks of treatment.',
  src:'SmPC 4.2 — Teveten 600 mg Film-coated Tablets (eprosartan) — emc, UK',
  url:'https://www.medicines.org.uk/emc/product/1346/smpc'},
 azilsartan:{big:'80 مجم مرة يوميًا',
  sub:'الجرعة الموصى بها للكبار 80 مجم مرة واحدة يوميًا · لو المريض بياخد مدرات بول بجرعات عالية، ابدأ 40 مجم',
  q:'The recommended dose in adults is 80 mg taken orally once daily. Consider a starting dose of 40 mg for patients who are treated with high doses of diuretics.',
  src:'ملصق EDARBI (azilsartan medoxomil) — DailyMed/FDA 2.1',
  url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=dc820a5f-85b2-4fff-b53c-cfa23fe592ed'}
};
function dsArbAceSingleHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  let k='';
  if(/^eprosartan( mesylate)?$/.test(a)) k='eprosartan';
  else if(/^azilsartan( medoxomil)?$/.test(a)) k='azilsartan';
  if(!k) return '';
  if(!/أقراص|اقراص|قرص|tablet|tab/i.test(String(row&&row.form||''))) return '';
  const D=window.DS_ARB_ACE_SINGLE[k];
  return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(D.big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(D.sub)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(D.q)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(D.src)} · <a href="${esc(D.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }catch(e){ return ''; }
}

// ===== إنالابريل (أقراص) — ضغط الدم — SmPC Innovace 4.2 =====
window.DS_ENALAPRIL={
 adult:{big:'5–10 مجم مرة يوميًا كبداية (ضغط خفيف)',
  sub:'الجرعة الأولية من 5 لحد 20 مجم حسب شدة الضغط · الجرعة الوقائية المعتادة 20 مجم يوميًا · أقصى جرعة 40 مجم يوميًا · مرة واحدة يوميًا',
  q:'The initial dose is 5 to maximally 20 mg, depending on the degree of hypertension and the condition of the patient… Innovace is given once daily. In mild hypertension, the recommended initial dose is 5 to 10 mg.',
  q2:'The usual maintenance dose is 20 mg daily. The maximum maintenance dose is 40 mg daily.',
  src:'SmPC 4.2 — Innovace 10 mg Tablets (enalapril maleate) — emc, UK',
  url:'https://www.medicines.org.uk/emc/product/10543/smpc'}};

// ===== سيلازابريل (أقراص) — ضغط الدم — SmPC Vascace 2.5 mg 4.2 (HPRA, IE) =====
window.DS_CILAZAPRIL={
 adult:{big:'1 مجم مرة يوميًا كبداية — المدى المعتاد 2.5–5 مجم مرة يوميًا',
  sub:'الجرعة الابتدائية 1 مجم/يوم، والتعديل حسب استجابة الضغط · المدى المعتاد 2.5–5 مجم مرة يوميًا · أقصى جرعة 5 مجم/يوم · نشاط عالي للرينين/نقص ملح أو سوائل/هبوط قلبي: بداية 0.5 مجم تحت إشراف طبي · كبار السن: بداية 0.5–1 مجم · قصور كلى: جرعة أقل حسب الكرياتينين · تليف كبدي بدون استسقاء: ما يزيدش عن 0.5 مجم/يوم',
  q:'Hypertension The initial dose is 1 mg/day. Blood pressure should be assessed, and dosage adjusted individually in accordance with the blood pressure response. The usual dose range of Vascace is 2.5 to 5.0 mg once daily.',
  q2:'A lower starting dose of 0.5 mg once daily is recommended in such patients and the initiation of treatment should take place under medical supervision.',
  q3:'Older people with hypertension: Treatment with Vascace should be initiated with a dose between 0.5 and 1.0 mg once daily.',
  q4:'…it may be increased in weekly intervals and according to the clinical status of the patient to 1.0 mg or 2.5 mg. The maximum daily dose for these patients is 5.0 mg.',
  src:'SmPC 4.2 — Vascace 2.5 mg film-coated tablets (cilazapril) — HPRA, IE',
  url:'https://assets.hpra.ie/products/Human/14142/LicenseSPC_PA0050-083-003_11022015144155.pdf'},
 child:{big:'أقل من 18 سنة: مفيش توصية بجرعة',
  sub:'النشرة بتقول السلامة والفاعلية تحت 18 سنة مش متأسسين، ومفيش بيانات متاحة — فمفيش جرعة أطفال مسجّلة.',
  q:'Paediatric population The safety and efficacy of cilazapril in children and adolescents below 18 years of age have not been established. No data are available. Therefore, no recommendation on posology can be made.'}};

// ===== فوسينوبريل (أقراص) — ضغط الدم — SmPC Fosinopril sodium 10 mg tablets 4.2 (emc, UK) =====
window.DS_FOSINOPRIL={
 adult:{big:'10 مجم مرة يوميًا كبداية — أقصى جرعة 40 مجم في اليوم',
  sub:'الجرعة الابتدائية 10 مجم مرة يوميًا · المدى اليومي 10–40 مجم في جرعة واحدة · مريض على مدر بولي أو خطر هبوط ضغط (قصور قلب شديد، أكبر من 75 سنة في علاج القصور، قصور كلى/كبدي شديد): بداية 5 مجم تحت إشراف · قصور كلوي: بداية 10 مجم، وحذر خصوصًا لو GFR أقل من 10 مل/دقيقة',
  q:'The initial recommended dose is 10 mg once a day.',
  q2:'The usual daily dose is 10 mg to a maximum of 40 mg administered in a single dose.',
  src:'SmPC 4.2 — Fosinopril sodium 10 mg tablets — emc, UK',
  url:'https://www.medicines.org.uk/emc/product/4155/smpc'},
 child:{big:'أقل من 18 سنة: مفيش توصية بجرعة',
  sub:'النشرة بتقول السلامة والفاعلية عند الأطفال مش متأسسين — فمفيش جرعة أطفال مسجّلة.',
  q:'Paediatric use: Safety and effectiveness in children have not been established.'}};
function dsFosinoprilHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!/^fosinopril( sodium)?$/.test(a)) return '';
  if(!/أقراص|اقراص|قرص|tablet|tab/i.test(String(row&&row.form||''))) return '';
  const D=(DS.mode==='child')? window.DS_FOSINOPRIL.child : window.DS_FOSINOPRIL.adult;
  const qs=[D.q,D.q2].filter(Boolean).map(x=>`<div class="ds-quote">${esc(x)}</div>`).join('');
  return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(D.big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(D.sub)}</div>
  ${qs}
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(window.DS_FOSINOPRIL.adult.src)} · <a href="${esc(window.DS_FOSINOPRIL.adult.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }catch(e){ return ''; }
}
function dsCilazaprilHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!/^cilazapril( monohydrate)?$/.test(a)) return '';
  if(!/أقراص|اقراص|قرص|tablet|tab/i.test(String(row&&row.form||''))) return '';
  const D=(DS.mode==='child')? window.DS_CILAZAPRIL.child : window.DS_CILAZAPRIL.adult;
  const qs=[D.q,D.q2,D.q3,D.q4].filter(Boolean).map(x=>`<div class="ds-quote">${esc(x)}</div>`).join('');
  return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(D.big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(D.sub)}</div>
  ${qs}
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(window.DS_CILAZAPRIL.adult.src)} · <a href="${esc(window.DS_CILAZAPRIL.adult.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }catch(e){ return ''; }
}
function dsEnalaprilHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!/^enalapril( maleate)?$/.test(a)) return '';
  const form=String(row&&row.form||'');
  if(!/أقراص|اقراص|قرص|tablet|tab/i.test(form)) return '';
  const C=window.DS_ENALAPRIL, D=C.adult;
  return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">${esc(D.big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(D.sub)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(D.q)}</div>
  <div class="ds-quote">${esc(D.q2)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(D.src)} · <a href="${esc(D.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }catch(e){ return ''; }
}

window.DS_TOPRET={
 isx:{big:'دهن طبقة رقيقة على المكان المصاب مرة أو مرتين يوميًا',
  hint:'اغسل المكان بلطف وجففه قبل الدهان · ابعد عن العين والشفايف والأغشية المخاطية · اغسل إيديك بعد الدهان · ممكن تحتاج 6–8 أسابيع قبل ما تشوف فرق · الزيادة مش بتحسّن النتيجة وبس، ممكن تزود التهيّج',
  quote:'Apply Isotrex Gel sparingly over the whole affected area once or twice daily.\n\nPatients should be advised that 6-8 weeks of treatment may be required before a therapeutic effect is observed. Patients should be advised that excessive application will not improve efficacy, but may increase the risk of skin irritation.',
  src:'SmPC 4.2 — Isotrex Gel (isotretinoin موضعي) · HPRA',
  url:'https://assets.hpra.ie/products/Human/24716/LicenseSPC_PA1077-122-001_16082018094036.pdf'},
 taz:{big:'دهن طبقة رقيقة مرة واحدة يوميًا في المساء',
  hint:'على الأماكن المصابة بس، وابعد عن الجلد السليم وثنيات الجلد · العلاج محدود بـ10% من مساحة الجسم (حوالي مساحة دراع واحد) · ابدأ بالتركيز الأقل واستخدم واقي شمس',
  quote:'A thin film of the gel should be applied once daily in the evening; care should be taken to apply it only to areas of affected skin, avoiding application to healthy skin or in skin folds. Treatment is limited to 10% body surface area (approximately equivalent to the total skin area of one arm).',
  src:'SmPC 4.2 — Zorac 0.05% gel (tazarotene) · HPRA',
  url:'https://assets.hpra.ie/products/Human/15487/LicenseSPC_PA0148-061-001_15072008022813.pdf'},
 taz01:{big:'دهن طبقة رقيقة مرة واحدة يوميًا في المساء — وابدأ بـ0.05% الأول لو الطبيب ماوصفش 0.1% من الأول',
  hint:'النشرة بتقول الأفضل تبدأ بـ0.05% لتقييم استجابة الجلد والتحمل، وبعدين 0.1% لو احتجت · على الأماكن المصابة بس، وابعد عن الجلد السليم وثنيات الجلد · العلاج محدود بـ10% من مساحة الجسم (حوالي مساحة دراع واحد)',
  quote:'Zorac gel is available in two concentrations. To initiate a treatment with Zorac, it is advisable to start with Zorac 0.05% in order to evaluate the skin response and tolerance before progressing to Zorac 0.1% if necessary.\n\nA thin film of the gel should be applied once daily in the evening; care should be taken to apply it only to areas of affected skin, avoiding application to healthy skin or in skin folds. Treatment is limited to 10% body surface area (approximately equivalent to the total skin area of one arm).',
  src:'SmPC 4.2 — Zorac gel 0.1% (tazarotene) · HPRA',
  url:'https://assets.hpra.ie/products/Human/15488/LicenseSPC_PA0148-061-002_15072008022801.pdf'},
 erytret:{big:'دهن على المكان المصاب مرة واحدة يوميًا، والأفضل قبل النوم',
  hint:'جل للاستخدام الموضعي بس · النتيجة بتبان بعد 2–3 أسابيع، والتحسن الكامل عادة بعد 8–10 أسابيع · بعد ما الحبوب تتحسن ممكن تقلل عدد المرات',
  quote:'STIEVAMYCIN® topical gels should be applied to the affected area once a day, preferably before bedtime.',
  src:'Product Monograph — STIEVAMYCIN Gel (erythromycin + tretinoin) · Health Canada',
  url:'https://pdf.hres.ca/dpd_pm/00026094.PDF'},
 triluma:{big:'دهن طبقة رقيقة على مكان الكلف مرة واحدة يوميًا، قبل النوم بنص ساعة على الأقل',
  hint:'اغسل الوش والرقبة بلطف وجففهم قبل الدهان · غطي البقع المصابة وحواليها نص بوصة من الجلد السليم · ادعك بخفة وبانتظام · استخدم واقي شمس SPF 30 في النهار ولبس واقي وابعد عن الشمس · توقف لما الحالة تتضبط',
  quote:'Apply a thin film of TRI-LUMA Cream to the effected area once daily, at least 30 minutes before bedtime. Gently wash the face and neck with a mild cleanser. Rinse and pat the skin dry.',
  src:'Prescribing Information — TRI-LUMA Cream (fluocinolone acetonide + hydroquinone + tretinoin) · FDA',
  url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a35fa709-5eb5-4429-b38f-f1e0019bf0ee'},
 treg:{big:'دهن طبقة رقيقة مرة واحدة يوميًا قبل النوم على أماكن الحبوب',
  hint:'ابعد عن العين والفم وثنيات الأنف والأغشية المخاطية · مش للفم ولا للعين ولا للاستخدام المهبلي · واقي شمس SPF 15 على الأقل ولبس واقي · ماتستخدمهوش على جلد فيه إكزيما أو حروق شمس · ابتعد عن المستحضرات اللي فيها بنزويل بيروكسيد أو كحول أو مقشرات',
  quote:'Apply a thin layer of Tretinoin Gel once daily, before bedtime, to skin where lesions occur.',
  src:'Prescribing Information — Tretinoin Gel 0.05% (FDA, Atralin) · DailyMed',
  url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=febda58b-c9ee-4b95-bee7-dca5f2645f98'},
 treclin:{big:'دهن كمية بحجم حبة البسلة على الوش كله مرة واحدة يوميًا وقت النوم',
  hint:'اغسل الوش بصابون لطيف وجففه الأول · حط نقط على الذقن والخدود والأنف والجبهة وافرك بلطف على الوش كله · ميفضلش أكتر من 12 أسبوع متواصل من غير تقييم · لو نسيت جرعة استنى اللي بعدها وماتضاعفهاش · مش مخصص لأقل من 12 سنة',
  quote:'Adults and adolescents (≥ 12 years)\nOnce daily at bedtime the entire face should be washed with mild soap and dried. A pea-sized amount of medication should be squeezed onto one fingertip, dot onto the chin; cheeks, nose, and forehead, then gently rub over the entire face.\n\nTreatment with Treclin should not exceed 12 weeks of continuous use without careful evaluation. It should be noted that therapeutic improvement may not be observed for several weeks after starting treatment.',
  src:'SmPC 4.2 — Treclin Gel (clindamycin + tretinoin) · HPRA',
  url:'https://assets.hpra.ie/products/Human/30149/Licence_PA23355-034-001_07022025160741.pdf'},
 epi:{big:'دهن طبقة رقيقة مرة واحدة يوميًا في المساء على بشرة نضيفة وجافة',
  hint:'على كل المنطقة المصابة بالحبوب بالطرف · ابعد عن العين والشفايف · لو حصل تهيّج: مرطّب أو قلّل التكرار (يوم بعد يوم) أو وقّف مؤقتًا · التحسن المبكر عادة من أسبوع لأربعة',
  quote:'Epiduo should be applied to the entire acne affected areas once a day in the evening on a clean and dry skin. A thin film of gel should be applied, with the fingertips, avoiding the eyes and lips (see section 4.4).',
  src:'SmPC 4.2 — Epiduo 0.1%/2.5% gel (adapalene + benzoyl peroxide) · HPRA',
  url:'https://assets.hpra.ie/products/Human/19176/Licence_PA25691-005-001_12112026110708.pdf'},
 ada:{big:'دهن طبقة رقيقة مرة واحدة يوميًا بالليل بعد الغسيل',
  hint:'على الأماكن المصابة بالحبوب بالطرف · ابعد عن العين والشفايف · خلي المكان ناشف قبل الدهان · المرطبات ومستحضرات التجميل تكون non-comedogenic · التقييم عادة بعد 3 شهور',
  quote:'Differin Gel should be applied to the acne affected areas once a day before retiring and after washing. A thin film of gel should be applied, with the fingertips, avoiding the eyes and lips (see 4.4 Special Warnings and Special Precautions for Use, below). Ensure that the affected areas are dry before application.',
  src:'SmPC — Differin 0.1% w/w Gel (emc, UK)',
  url:'https://www.medicines.org.uk/emc/product/921/smpc'},
 isxcombo:{big:'دهن طبقة رقيقة على كل المنطقة المصابة مرة أو مرتين يوميًا',
  hint:'اغسل بلطف وجفف تمامًا قبل الدهان · ابعد عن العين والشفايف والأغشية المخاطية · اغسل إيديك بعد الدهان · ممكن تحتاج 8 أسابيع · الدراسات ماخلصتش أكتر من 12 أسبوع',
  quote:'Wash the skin gently with a mild cleanser and dry fully. Apply Isotrexin in a thin film over the entire affected area once or twice daily. Avoid close proximity to eyes, lips, and other mucous membranes. Hands should be washed after application.',
  src:'SmPC 4.2 — Isotrexin gel (erythromycin + isotretinoin) · HPRA',
  url:'https://assets.hpra.ie/products/Human/24717/LicenseSPC_PA1077-123-001_22082018132037.pdf'}};
function dsTopRetHtml(row){try{
 const act=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ');
 const form=String(row&&row.form||'');
 const nm=(String(row&&row.en||'')+' '+form).toLowerCase();
 if(!/كريم|جل|مرهم|لوشن|محلول|سائل/.test(form) && !/cream|gel|lotion|solution|oint/.test(nm)) return '';
 const _p0=act.split('+').map(x=>x.trim()).filter(Boolean);
 const _h0=(k)=>_p0.some(x=>x===k);
 if(_p0.some(x=>/^fluocinolone/.test(x)) && _h0('hydroquinone') && _h0('tretinoin')) return (function(C){return `<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">${esc(C.big)}</div><div class="ds-hint" style="margin-top:6px;">${esc(C.hint)}</div><div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div><div class="ds-src">طريقة الاستخدام منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;})(window.DS_TOPRET.triluma);
 if(!/جل|gel/.test(form+' '+nm)) return '';
 const parts=act.split('+').map(x=>x.trim()).filter(Boolean);
 const has=(k)=>parts.some(x=>x===k);
 let C=null;
 if(has('clindamycin') && has('tretinoin')) C=window.DS_TOPRET.treclin;
 else if(parts.length===1 && /tretinoin/.test(act)){ const stt=String((row&&(row.strength||row.st))||''); if(/0[.,]05\s*%/.test(stt)) C=window.DS_TOPRET.treg; else return ''; }
 else if(has('erythromycin') && has('isotretinoin')) C=window.DS_TOPRET.isxcombo;
 else if(has('erythromycin') && has('tretinoin')) C=window.DS_TOPRET.erytret;
 else if(has('adapalene') && /benzoyl/.test(act)) C=window.DS_TOPRET.epi;
 else if(parts.length===1 && /adapalene/.test(act)){
   const stx=String((row&&(row.strength||row.st))||'');
   const nmx=stx+' '+String(row&&row.en||'').toLowerCase();
   const mg1=/1\s*mg\s*\/\s*g/i.test(nmx);
   const pm=nmx.match(/(\d+(?:[.,]\d+)?)\s*%/);
   const pv=pm?parseFloat(pm[1].replace(',','.')):null;
   if(!mg1 && pv!==null && Math.abs(pv-0.1)>0.0001){
     return '<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">تحت المراجعة</div><div class="ds-hint" style="margin-top:6px;">الكتالوج بيقول تركيز '+esc(String(pv))+'% — والنشرة اللي عندنا أدابالين 0.1% بس. مش بننقل طريقة استخدام تركيز تاني، ومفيش عندنا نشرة بالتركيز ده — راجع النشرة.</div>';
   }
   C=window.DS_TOPRET.ada; }
 else if(parts.length===1 && /isotretinoin/.test(act)) C=window.DS_TOPRET.isx;
 else if(parts.length===1 && /tazarotene/.test(act)){ const stz=String((row&&(row.strength||row.st))||''); C=/0[.,]1\s*%/.test(stz) ? window.DS_TOPRET.taz01 : window.DS_TOPRET.taz; }
 if(!C) return '';
 return `<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">${esc(C.big)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.hint)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-src">طريقة الاستخدام منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
function dsOxyTetHtml(row){try{
 const act=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ');
 const form=String(row&&row.form||'');
 const st=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
 if(!/كبسول|كپسول/.test(form)) return '';
 if(act!=='oxytetracycline') return '';
 if(!/^250mg/.test(st) && !/250\s*mg/.test(String(row&&row.en||'').toLowerCase())) return '';
 if(DS.mode==='child') return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div><div class="empty-state">الأوكسي تتراسيكلين ممنوع تحت 12 سنة — مفيش جرعة أطفال مسجّلة.</div><div class="ds-ref">النشرة بتقول الكبسولات ممنوعة تحت 12 سنة.</div><div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من NAFDAC product dossier 4.2 — Oxytetracycline capsule 250 mg · <a href="https://www.nafdac.gov.ng/wp-content/uploads/Files/SMPC/January_2022/FEST-OXYTETRACYCLINE-CAPSULES.pdf" target="_blank" rel="noopener">افتح المصدر</a></div>';
 return `<div class="ds-dose-big" style="font-size:18px;margin-top:4px;">250 مجم كل 6 ساعات (الحد الأدنى)</div>
  <div class="ds-hint" style="margin-top:6px;">جرعات أشد: 500 مجم كل 6 ساعات · يُبلع على معدة فاضية (ساعة قبل الأكل أو ساعتين بعده)، ولو حصل تهيّج في المعدة ياخده مع الأكل · كمّل العلاج 3 أيام بعد اختفاء الأعراض · ممنوع تحت 12 سنة · جرعات أقل في القصور الكلوي</div>
  <div class="ds-quote" style="margin-top:8px;">${esc('Adults (including the elderly) and children over 12 years: The minimum recommended dosage is 250mg every six hours. Therapeutic levels are attained more rapidly by the administration of 500mg initially, followed by 250mg every six hours. For severe infections, the dosage may be increased to 500mg every six hours.')}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من NAFDAC product dossier 4.2 — Oxytetracycline capsule 250 mg · <a href="https://www.nafdac.gov.ng/wp-content/uploads/Files/SMPC/January_2022/FEST-OXYTETRACYCLINE-CAPSULES.pdf" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
function dsOxyEarSuspHtml(row){try{
 const act=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ');
 const form=String(row&&row.form||'');
 const nm=String(row&&row.en||'').toLowerCase();
 if(act.indexOf('oxytetracycline')<0 || act.indexOf('hydrocortisone')<0) return '';
 if(!/eye|ear|عين|أذن|اذن/.test(nm)) return '';
 if(!/معلق|susp|قطرة|drops/.test(form+' '+nm)) return '';
 if(/مرهم|ointment/.test(form)) return '';
 const _hdr=(String(DS.mode)==='child')?'<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">طريقة استخدام موضعية — نقط عين/أذن</div>':'<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">في العين: قطرة أو قطرتين 3 مرات يوميًا — وفي الأذن: 2 لـ4 قطرات 3 مرات يوميًا</div>';
 return `${_hdr}
  <div class="ds-hint" style="margin-top:6px;">ملخص عربي: رج العبوة كويس قبل الاستخدام · متلمسش القطارة بأي حاجة ملوثة وخليها بعيدة عن إفرازات المكان المصاب · رجّع القطارة للعبوة على طول بعد الاستخدام · المدة حسب تعليمات الطبيب</div>
  <div class="ds-quote" style="margin-top:8px;">${esc('Eye Conditions: Instill one or two drops into the affected eye three times daily. Ear Conditions: For the treatment of infections of the external ear canal, it is recommended that 2 to 4 drops be instilled three times daily, or as prescribed by the physician. The patient should be instructed to avoid contamination of the dropper with exudate from the infected site. The suspension should be shaken well before use. The dropper should be replaced in the bottle immediately after use.')}</div>
  <div class="ds-hint" style="margin-top:4px;">ملاحظة: النشرة بتقول إن المنتج فيه بوليميكسين ب كمان (بوليميكسين B سلفات 10,000 وحدة/مل) — خانة المادة الفعالة في الكتالوج ناقصها.</div>
  <div class="ds-src">طريقة الاستخدام منقولة حرفيًا من SmPC — TERRACORTRIL with Polymyxin B, eye/ear drops, suspension (EFDA) · <a href="https://www.efda.gov.et/wp-content/uploads/2023/07/Terracortril-Eye-Ear-Suspension_Oxytetracycline-hydrochloride_Pfizer-Manufacturing-Belgium-NV.pdf" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
function dsPyleraHtml(row){try{
 const act=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ');
 const form=String(row&&row.form||'');
 if(!/كبسول|كپسول/.test(form)) return '';
 if(act.indexOf('bismuth')<0 || act.indexOf('metronidazole')<0 || act.indexOf('tetracycline')<0) return '';
 if(DS.mode==='child') return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div><div class="empty-state">لسه مش متحققين من جرعة الأطفال للمركّب ده.</div><div class="ds-ref">النشرة مخصصة للكبار لعلاج H. pylori.</div>';
 return `<div class="ds-dose-big" style="font-size:17px;margin-top:4px;">3 كبسولات 4 مرات في اليوم — بعد الأكل وعند النوم — لمدة 10 أيام</div>
  <div class="ds-hint" style="margin-top:6px;">مع أوميبرازول 20 مجم مرتين يوميًا (بعد الفطار والعشاء) · تُبلع كاملة بكوباية مية كبيرة، خصوصًا جرعة الليل · لو فاتتك جرعة كمّل الجدول العادي وماتضاعفهاش · لو فاتك أكتر من 4 جرعات كلّم الطبيب</div>
  <div class="ds-quote" style="margin-top:8px;">${esc('Administer three PYLERA capsules 4 times a day (after meals and at bedtime) for 10 days. One omeprazole 20 mg capsule should be taken twice a day with PYLERA after the morning and evening meal for 10 days.')}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من Prescribing Information — PYLERA (bismuth subcitrate potassium + metronidazole + tetracycline) · FDA · <a href="https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5cdacbf5-67be-42eb-bd54-8acc32ea1abc" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}
function dsOxyEyeHtml(row){try{
 const act=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ');
 const form=String(row&&row.form||'');
 const nm=String(row&&row.en||'').toLowerCase();
 if(act.indexOf('oxytetracycline')<0 || act.indexOf('polymyxin')<0) return '';
 if(!/eye|ophthalm|عين/.test(nm)) return '';
 if(!/مرهم|ointment/.test(form+' '+nm)) return '';
 return `<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">دهن شريط صغير (حوالي 1 سم) في الجفن السفلي — 4 لـ6 مرات يوميًا لحد ما العدوى تخلص</div>
  <div class="ds-hint" style="margin-top:6px;">في التهاب الجفن: شيل القشور والطبقات قبل الدهان · الشفاء ممكن ياخد من يوم لأسابيع حسب شدة العدوى · ابعد طرف الأنبوبة عن أي حاجة ملوثة · وقاية قبل العمليات: نفس الطريقة يوم قبل العملية وكام يوم بعدها</div>
  <div class="ds-quote" style="margin-top:8px;">${esc('The preparation should be instilled or applied into the conjunctival sac of the lower lid 4 to 6 times daily until the infection is cleared and healing is complete. This may take from one day to several weeks depending on the nature and severity of the infection. In blepharitis, scales and crusts should be removed before applying medication.')}</div>
  <div class="ds-src">طريقة الاستخدام منقولة حرفيًا من SmPC — Oxytetracycline + Polymyxin B eye ointment (Pfizer) · <a href="https://labeling.pfizer.com/ShowLabeling.aspx?id=17819" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){return '';}}

// ===== دومبيريدون لبوس 30 مجم — Motilium Suppositories SmPC 4.2 (HPRA) =====
function dsDompSuppHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase().trim();
    if(a!=='domperidone') return '';
    if(String(row&&row.form||'').indexOf('لبوس')<0) return '';
    const st=String(row&&(row.st||row.strength)||'').toLowerCase().replace(/\s+/g,'');
    if(!/^30(?:mg|مجم)?$/.test(st)) return '';
    const SRC='Motilium 30 mg Suppositories — SmPC 4.2 (HPRA, IE)';
    const URL='https://assets.hpra.ie/products/Human/22239/LicenseSPC_PA0823-051-004_13032015102118.pdf';
    if(DS.mode==='child'){
      return '<div data-dsband="1">'+
        '<div class="ds-dose-big" style="font-size:16px;">غير مناسب لهذا السن</div>'+
        '<div class="empty-state">اللبوس مش مناسب للأطفال أقل من 12 سنة أو أقل من 35 كجم — النشرة بتقول استخدم الشراب عشان الدقة.</div>'+
        '<div class="ds-quote" style="margin-top:6px;">Due to the need for accurate dosing, suppositories are unsuitable for use in children and adolescents weighing less than 35kg. Use of the oral suspension is recommended in these patients.</div>'+
        '<div class="ds-ref" style="margin-top:6px;">راجع النشرة.</div>'+
        '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
        '</div>';
    }
    return '<div data-dsband="1">'+
      '<div class="ds-dose-big">لبوسة 30 مجم في الشرج — لحد مرتين في اليوم</div>'+
      '<div class="ds-hint" style="font-size:12px;margin-top:2px;">الكبار والمراهقين من 12 سنة وأكتر ووزن 35 كجم أو أكتر</div>'+
      '<div class="ds-quote" style="margin-top:6px;">One 30 mg suppository inserted into the rectum up to two times per day.</div>'+
      '<div class="ds-ref" style="margin-top:6px;font-weight:700;">ملخص عربي</div>'+
      '<ul style="margin:4px 18px 0 0;padding:0;font-size:13px;line-height:1.7;">'+
        '<li>الكبار والمراهقين (12 سنة وأكتر و35 كجم أو أكتر): لبوسة 30 مجم في الشرج لحد مرتين في اليوم.</li>'+
        '<li>أقل من 12 سنة أو أقل من 35 كجم: اللبوس مش مناسب — استخدم الشراب.</li>'+
        '<li>أقصى مدة علاج عادةً أسبوع واحد، وبأقل جرعة فعّالة لأقصر مدة.</li>'+
        '<li>القصور الكلوي الشديد: قلّل التكرار لمرة أو مرتين يوميًا حسب الشدة، وممكن الجرعة تحتاج تقليل.</li>'+
        '<li>ممنوع في القصور الكبدي المتوسط أو الشديد.</li>'+
      '</ul>'+
      '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
      '</div>';
  }catch(e){ return ''; }
}
// ===== ميبيفيرين 200 مجم كبسولات ممتدة — SmPC emc 8896 =====
function dsMebeverine200Html(row){
  try{
    const a=String(row&&row.active||'').toLowerCase().trim();
    if(a!=='mebeverine') return '';
    if(String(row&&row.form||'').indexOf('كبسول')<0) return '';
    const st=String(row&&(row.st||row.strength)||'').toLowerCase().replace(/\s+/g,'');
    if(!/^200(?:mg|مجم)?$/.test(st)) return '';
    const SRC='SmPC — Mebeverine 200 mg modified release capsules (emc, UK)';
    const URL='https://www.medicines.org.uk/emc/product/8896/smpc';
    if(DS.mode==='child'){
      return '<div data-dsband="1">'+
        '<div class="ds-dose-big" style="font-size:16px;">غير مناسب لهذا السن</div>'+
        '<div class="empty-state">الكبسولات دي مش موصى بها أقل من 18 سنة — البيانات مش كافية.</div>'+
        '<div class="ds-quote" style="margin-top:6px;">Mebeverine 200 mg modified release capsules are not recommended for use in children and adolescents below 18, due to insufficient data on safety and efficacy.</div>'+
        '<div class="ds-ref" style="margin-top:6px;">راجع النشرة.</div>'+
        '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
        '</div>';
    }
    return '<div data-dsband="1">'+
      '<div class="ds-dose-big">كبسولة 200 مجم مرتين يوميًا — صباحًا ومساءً</div>'+
      '<div class="ds-quote" style="margin-top:6px;">One capsule of 200 mg twice daily, to be given one in the morning and one in the evening.</div>'+
      '<div class="ds-ref" style="margin-top:6px;font-weight:700;">ملخص عربي</div>'+
      '<ul style="margin:4px 18px 0 0;padding:0;font-size:13px;line-height:1.7;">'+
        '<li>كبسولة 200 مجم مرتين يوميًا — واحدة الصبح وواحدة بالليل.</li>'+
        '<li>تُبلع بكوباية مية 100 مل على الأقل، وماتمضغش لأن الغلاف معمول للإطلاق الممتد.</li>'+
        '<li>مدة الاستخدام مش محدودة.</li>'+
        '<li>كبار السن والكلى والكبد: مفيش تعديل جرعة مطلوب حسب النشرة.</li>'+
        '<li>لو فاتتك جرعة: خد الجرعة اللي بعدها في ميعادها، وماتضاعفهاش.</li>'+
      '</ul>'+
      '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
      '</div>';
  }catch(e){ return ''; }
}


// ===== بوفيدون أيودين 1% غسول فم وغرغرة — Betadine PIL (HPRA) =====
function dsPovidoneGargleHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase().replace(/[\s-]+/g,'');
    if(a.indexOf('povidoneiodine')<0) return '';
    const nm=(String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.ar||'')).toLowerCase();
    if(!/mouth\s*wash|mouthwash|gargle|غسول فم|غرغر/.test(nm)) return '';
    const st=String(row&&(row.st||row.strength)||'');
    if(!/(^|[^0-9.,])1\s*%|10\s*mg\s*\/?\s*ml/.test(st)) return '';
    const SRC='نشرة المريض — Betadine Gargle and Mouthwash 10 mg/ml Oral Solution (HPRA, IE)';
    const URL='https://assets.hpra.ie/products/Human/25282/32259436-0f7a-4e67-8a7c-2228c2b6ac79.pdf';
    if(DS.mode==='child'){
      return '<div data-dsband="1">'+
        '<div class="ds-dose-big" style="font-size:16px;">ممنوع أقل من 6 سنين</div>'+
        '<div class="empty-state">الغرغرة دي ممنوعة في الأطفال 6 سنين وأقل.</div>'+
        '<div class="ds-quote" style="margin-top:6px;">Must NOT be used in children of 6 years and under.</div>'+
        '<div class="ds-quote" style="margin-top:6px;">Adults, the elderly and children over 6 years of age: Use undiluted with an equal volume of warm water. Gargle or rinse with up to 10 ml of Betadine Gargle and Mouthwash for up to 30 seconds without swallowing. Repeat up to four times daily, for up to 14 days in a row, or as directed by your doctor or pharmacist. Do not use for more than 14 days.</div>'+
        '<div class="ds-ref" style="margin-top:6px;">راجع النشرة.</div>'+
        '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
        '</div>';
    }
    return '<div data-dsband="1">'+
      '<div class="ds-dose-big" style="font-size:17px;">غرغرة 10 مل — لحد 4 مرات يوميًا</div>'+
      '<div class="ds-hint" style="font-size:12px;margin-top:2px;">تتخفف بمية دافية بنفس الكمية · 30 ثانية في الفم · ماتتبلعش</div>'+
      '<div class="ds-quote" style="margin-top:6px;">Adults, the elderly and children over 6 years of age: Use undiluted with an equal volume of warm water. Gargle or rinse with up to 10 ml of Betadine Gargle and Mouthwash for up to 30 seconds without swallowing. Repeat up to four times daily, for up to 14 days in a row, or as directed by your doctor or pharmacist. Do not use for more than 14 days.</div>'+
      '<div class="ds-ref" style="margin-top:6px;font-weight:700;">ملخص عربي</div>'+
      '<ul style="margin:4px 18px 0 0;padding:0;font-size:13px;line-height:1.7;">'+
        '<li>الكبار وكبار السن والأطفال فوق 6 سنين: 10 مل من الغسول مخفّفة بنفس الكمية مية دافية.</li>'+
        '<li>غرغرة أو مضمضة لحد 30 ثانية من غير بلع، وتتكرر لحد 4 مرات يوميًا.</li>'+
        '<li>مدة الاستخدام لحد 14 يوم متواصل بحد أقصى.</li>'+
        '<li>ممنوع أقل من 6 سنين.</li>'+
        '<li>لو حصل بلع بالغلط: اطلب مساعدة طبية فورًا وخد الزجاجة معاك.</li>'+
      '</ul>'+
      '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
      '</div>';
  }catch(e){ return ''; }
}


// ===== روباتادين 1 مجم/مل شراب — SmPC emc 9888 =====
function dsRupatadineSyrHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(!/rupatadine/.test(a)) return '';
    if(a.indexOf('+')>=0) return '';
    const nm=(String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.ar||'')).toLowerCase();
    if(!/syrup|شراب|oral solution|مائل|susp/.test(nm)) return '';
    const st=(String(row&&(row.st||row.strength)||'')+' '+String(row&&row.en||'')).toLowerCase().replace(/\s+/g,'');
    if(!/1mg\/?ml|1mg\/ml/.test(st) && !/1mg\/ml/.test(String(row&&row.en||'').toLowerCase().replace(/\s+/g,''))) return '';
    const SRC='SmPC — Rupatadine 1 mg/ml oral solution (emc, UK)';
    const URL='https://www.medicines.org.uk/emc/product/9888/smpc';
    if(DS.mode==='child'){
      return '<div data-dsband="1">'+
        '<div class="ds-dose-big" style="font-size:16px;">2.5 مل (10–25 كجم) · 5 مل (25 كجم وأكتر) — مرة واحدة يوميًا</div>'+
        '<div class="ds-quote" style="margin-top:6px;">Dosage in children weighing equal or more than 25 kg: 5 ml (5 mg of rupatadine) of oral solution once a day, with or without food.</div>'+
        '<div class="ds-quote" style="margin-top:4px;">Dosage in children weighing equal or more than 10 kg up to less than 25 kg: 2.5 ml (2.5 mg of rupatadine) of oral solution once a day, with or without food.</div>'+
        '<div class="ds-ref" style="margin-top:6px;font-weight:700;">ملخص عربي</div>'+
        '<ul style="margin:4px 18px 0 0;padding:0;font-size:13px;line-height:1.7;">'+
          '<li>من 10 كجم لأقل من 25 كجم: 2.5 مل مرة واحدة يوميًا.</li>'+
          '<li>25 كجم وأكتر: 5 مل مرة واحدة يوميًا.</li>'+
          '<li>مع الأكل أو من غيره.</li>'+
          '<li>أقل من سنتين: ممنوع — البيانات مش كافية.</li>'+
        '</ul>'+
        '<div class="ds-quote" style="margin-top:6px;">The administration of the product to children aged under 2 years is not recommended due to the lack of data in this population.</div>'+
        '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
        '</div>';
    }
    return '';   // الكبار: النشرة بتحوّلهم لأقراص 10 مجم — مفيش جرعة كبار بالشراب، فنسيب السبب المكتوب زي ما هو
  }catch(e){ return ''; }
}


// ===== دوكيوسيت صوديوم 12.5 مجم/5 مل شراب أطفال — Docusol Paediatric SmPC (emc 12341) =====
function dsDocusatePaedHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(a.indexOf('docusate')<0) return '';
    if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
    const nm=(String(row&&row.en||'')+' '+String(row&&row.form||'')).toLowerCase().replace(/\s+/g,'');
    if(!/syrup|solution|شراب/.test(nm)) return '';
    if(!/12\.5mg\/5ml|12,5mg\/5ml/.test(nm)) return '';
    const SRC='SmPC — Docusol Paediatric 12.5 mg/5 ml Oral Solution (emc, UK)';
    const URL='https://www.medicines.org.uk/emc/product/12341/smpc';
    if(DS.mode==='child'){
      return '<div data-dsband="1">'+
        '<div class="ds-dose-big" style="font-size:17px;">٥ مل (ملعقة) — من مرة لمرتين، ٣ مرات يوميًا</div>'+
        '<div class="ds-hint" style="font-size:12px;margin-top:2px;">الأطفال: ٥–١٠ مل × ٣ مرات · الرُضّع فوق ٦ شهور: ٥ مل × ٣ مرات</div>'+
        '<div class="ds-quote" style="margin-top:6px;">Children: one to two 5ml spoonfuls three times daily. Dilute the medicine in a glass of flavoured drink e.g. fruit juice or milk. Drink the diluted medicine within 30 minutes of preparation.</div>'+
        '<div class="ds-quote" style="margin-top:4px;">Infants (Over six months): one 5ml spoonful three times daily.</div>'+
        '<div class="ds-ref" style="margin-top:6px;font-weight:700;">ملخص عربي</div>'+
        '<ul style="margin:4px 18px 0 0;padding:0;font-size:13px;line-height:1.7;">'+
          '<li>الأطفال: من ملعقة لـ٢ ملعقة (٥–١٠ مل) ٣ مرات يوميًا.</li>'+
          '<li>الرُضّع فوق ٦ شهور: ملعقة واحدة (٥ مل) ٣ مرات يوميًا.</li>'+
          '<li>يتخفف في كوباية عصير أو لبن، ويُشرب في خلال ٣٠ دقيقة من التحضير.</li>'+
        '</ul>'+
        '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
        '</div>';
    }
    return '<div data-dsband="1">'+
      '<div class="ds-dose-big" style="font-size:16px;">التركيز ده للأطفال — مش مناسب للكبار</div>'+
      '<div class="ds-quote" style="margin-top:6px;">Adults: not appropriate for adults or elderly. For administration to adults use Docusol Adult Solution.</div>'+
      '<div class="ds-ref" style="margin-top:6px;">ملخص عربي: النشرة بتقول إن التركيز ده (١٢.٥ مجم/٥ مل) للأطفال والرُضّع فوق ٦ شهور — للكبار فيه محلول بتركيز أعلى. جرعة الأطفال في تبويب الأطفال.</div>'+
      '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
      '</div>';
  }catch(e){ return ''; }
}


// ===== دوكيوسيت صوديوم 100 مجم كبسولات — Dioctyl 100 mg Capsules SmPC (emc 6218) =====
function dsDocusate100Html(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(a.indexOf('docusate')<0) return '';
    if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
    const nm=(String(row&&row.en||'')+' '+String(row&&row.form||'')).toLowerCase();
    if(!/كبسول|capsul/.test(nm)) return '';
    const st=String(row&&(row.st||row.strength)||'').toLowerCase().replace(/\s+/g,'');
    if(!/^100(?:mg|مجم)?$/.test(st)) return '';
    const SRC='SmPC — Dioctyl 100 mg Capsules (emc, UK)';
    const URL='https://www.medicines.org.uk/emc/product/6218/smpc';
    if(DS.mode==='child'){
      return '<div data-dsband="1">'+
        '<div class="ds-dose-big" style="font-size:16px;">مفيش جرعة أطفال مسجلة</div>'+
        '<div class="empty-state">السلامة والفاعلية من الولادة لحد ١١ سنة لسه مش متأسسة في النشرة — مفيش جرعة.</div>'+
        '<div class="ds-quote" style="margin-top:6px;">The safety and efficacy of Dioctyl in children aged 0 to 11 years have not yet been established. No data are available.</div>'+
        '<div class="ds-ref" style="margin-top:6px;">راجع النشرة قبل أي استخدام للأطفال.</div>'+
        '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
        '</div>';
    }
    return '<div data-dsband="1">'+
      '<div class="ds-dose-big" style="font-size:17px;">لحد ٥٠٠ مجم في اليوم — مقسّمة على جرعات</div>'+
      '<div class="ds-hint" style="font-size:12px;margin-top:2px;">يعني لحد ٥ كبسولات ١٠٠ مجم في اليوم · نبدأ بالجرعة الكبيرة ونقلّل مع التحسن</div>'+
      '<div class="ds-quote" style="margin-top:6px;">Up to 500 mg should be taken daily in divided doses. Treatment should be commenced with large doses, which should be decreased as the condition of the patient improves.</div>'+
      '<div class="ds-ref" style="margin-top:6px;font-weight:700;">ملخص عربي</div>'+
      '<ul style="margin:4px 18px 0 0;padding:0;font-size:13px;line-height:1.7;">'+
        '<li>الكبار: لحد ٥٠٠ مجم في اليوم مقسّمة — يعني لحد ٥ كبسولات ١٠٠ مجم.</li>'+
        '<li>نبدأ بجرعات كبيرة ونقلّلها بالتدريج مع تحسن الحالة.</li>'+
        '<li>كبار السن: نفس جرعة الكبار.</li>'+
        '<li>مع أشعة الباريوم: ٤٠٠ مجم مع الوجبة.</li>'+
      '</ul>'+
      '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
      '</div>';
  }catch(e){ return ''; }
}


// ===== ديوكتاهيدرال سمكتايت 3 جم أكياس — Smecta RCP 4.2 (ANSM, FR) =====
function dsSmectiteHtml(row){
  try{
    const a=String(row&&row.active||'').toLowerCase();
    if(!/smectite|diosmectite|montmorillonite/.test(a)) return '';
    if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
    const nm=(String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.ar||'')).toLowerCase();
    if(!/sachet|أكياس|كيس|powder|بودرة/.test(nm)) return '';
    const st=String(row&&(row.st||row.strength)||'').toLowerCase().replace(/\s+/g,'');
    if(st && !/^3(?:g|gm|جم)?$/.test(st)) return '';
    const SRC='RCP — Smecta 3 g, poudre pour suspension buvable (ANSM, FR)';
    const URL='https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0426315.htm';
    if(DS.mode==='child'){
      return '<div data-dsband="1">'+
        '<div class="ds-dose-big" style="font-size:16px;">من سنتين: ٤ أكياس يوميًا ٣ أيام ثم ٢ كيس يوميًا ٤ أيام</div>'+
        '<div class="ds-quote" style="margin-top:6px;">Chez l’enfant : À partir de 2 ans : 4 sachets par jour pendant 3 jours puis 2 sachets par jour pendant 4 jours.</div>'+
        '<div class="ds-ref" style="margin-top:6px;">ملخص عربي: الطفل من سنتين وفوق — ٤ أكياس في اليوم لمدة ٣ أيام، بعدها ٢ كيس في اليوم لمدة ٤ أيام. أقل من سنتين: مفيش جرعة في النشرة — راجع الطبيب.</div>'+
        '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
        '</div>';
    }
    return '<div data-dsband="1">'+
      '<div class="ds-dose-big" style="font-size:17px;">٣ أكياس في اليوم — لمدة ٧ أيام</div>'+
      '<div class="ds-hint" style="font-size:12px;margin-top:2px;">ممكن تتضاعف الجرعة اليومية في أول العلاج</div>'+
      '<div class="ds-quote" style="margin-top:6px;">Chez l’adulte : En moyenne 3 sachets par jour pendant 7 jours. En pratique, la posologie quotidienne peut être doublée en début de traitement.</div>'+
      '<div class="ds-ref" style="margin-top:6px;font-weight:700;">ملخص عربي</div>'+
      '<ul style="margin:4px 18px 0 0;padding:0;font-size:13px;line-height:1.7;">'+
        '<li>الكبار: ٣ أكياس في اليوم لمدة ٧ أيام.</li>'+
        '<li>في بداية العلاج ممكن الجرعة اليومية تتضاعف.</li>'+
        '<li>يُعجن الكيس بين الصوابع قبل الفتح، ويتاخد صافي أو مخفف في شوية مية.</li>'+
        '<li>يُفضّل بعيد عن الوجبات.</li>'+
      '</ul>'+
      '<div class="ds-src" style="margin-top:6px;">منقولة حرفيًا من '+esc(SRC)+' · <a href="'+URL+'" target="_blank" rel="noopener">افتح الصفحة</a></div>'+
      '</div>';
  }catch(e){ return ''; }
}

function dsResultHtmlInner(row, who){ try{ const _ax=(window.DS_ACT_FIX||{})[String((row&&row.en)||'').toLowerCase().replace(/\s+/g,' ').trim()]; if(_ax && row && String(row.active||'').toLowerCase()!==String(_ax).toLowerCase()){ row=Object.assign({},row,{active:String(_ax)}); } }catch(e){} { try{ const _em=dsEmpaMetHtml(row); if(_em) return _em; }catch(e){} } { try{ const _pvg=dsPovidoneGargleHtml(row); if(_pvg) return _pvg; }catch(e){} } { try{ const _rps=dsRupatadineSyrHtml(row); if(_rps) return _rps; }catch(e){} } { try{ const _dsp=dsDocusatePaedHtml(row); if(_dsp) return _dsp; }catch(e){} } { try{ const _ds1=dsDocusate100Html(row); if(_ds1) return _ds1; }catch(e){} } { try{ const _sm=dsSmectiteHtml(row); if(_sm) return _sm; }catch(e){} } { try{ const _dps=dsDompSuppHtml(row); if(_dps) return _dps; }catch(e){} } { try{ const _mb2=dsMebeverine200Html(row); if(_mb2) return _mb2; }catch(e){} } { try{ const _vd=dsVitDDropCard(row); if(_vd) return _vd; }catch(e){} } { try{ const _tf=dsTelfastSuspCard(row); if(_tf) return _tf; }catch(e){} } { try{ const _mi=dsMetamizoleInjCard(row); if(_mi) return _mi; }catch(e){} } { try{ const _mm=dsMetamizoleTabCard(row); if(_mm) return _mm; }catch(e){} } { try{ const _ko=dsKetoOralCard(row); if(_ko) return _ko; }catch(e){} } { try{ const _kg=dsKetoGelCard(row); if(_kg) return _kg; }catch(e){} } { try{ const _nq=dsNaphconCard(row); if(_nq) return _nq; }catch(e){} } { try{ const _ez=dsEzSimvaCard(row); if(_ez) return _ez; }catch(e){} } { try{ const _oxd=dsOxymetaHtml(row); if(_oxd) return _oxd; }catch(e){} } { try{ const _cfs=dsCephradineSuspHtml(row); if(_cfs) return _cfs; }catch(e){} } { try{ const _ebs=dsEbastineSolHtml(row); if(_ebs) return _ebs; }catch(e){} } { try{ const _oes=dsOxyEarSuspHtml(row); if(_oes) return _oes; }catch(e){} } { try{ const _ct=dsCiticolineConcReason(row); if(_ct) return _ct; }catch(e){} } { try{ const _dx2=dsDexibuHtml(row); if(_dx2) return _dx2; }catch(e){} } { try{ const _k150=dsKeto150Reason(row); if(_k150) return _k150; }catch(e){} } { try{ const _dk=dsDexketoHtml(row); if(_dk) return _dk; }catch(e){} } { try{ const _dp=dsDicloKHtml(row); if(_dp) return _dp; }catch(e){} } { try{ const _ks=dsKetoSyrupHtml(row); if(_ks) return _ks; }catch(e){} } { try{ const _ki=dsKetorolacInjReason(row); if(_ki) return _ki; }catch(e){} } { try{ const _acc=dsAcetylcysHtml(row); if(_acc) return _acc; }catch(e){} } { try{ const _erd=dsErdosteineHtml(row); if(_erd) return _erd; }catch(e){} } { try{ const _cb=dsCarboHtml(row); if(_cb) return _cb; }catch(e){} } { try{ const _cl=dsCloperastineHtml(row); if(_cl) return _cl; }catch(e){} } { try{ const _cls=dsCloperastineSyrupHtml(row); if(_cls) return _cls; }catch(e){} } { try{ const _es=dsErdosteineSuspHtml(row); if(_es) return _es; }catch(e){} } { try{ const _cg=dsColdComboGuard(row); if(_cg) return _cg; }catch(e){} } { try{ const _rb=dsRibaHtml(row); if(_rb) return _rb; }catch(e){} } { try{ const _tt=dsTetraHtml(row); if(_tt) return _tt; }catch(e){} } { try{ const _it=dsIsotretHtml(row); if(_it) return _it; }catch(e){} } { try{ const _eh=dsEnaHctzHtml(row); if(_eh) return _eh; }catch(e){} } { try{ const _t3=dsTripleAceHtml(row); if(_t3) return _t3; }catch(e){} } { try{ const _as=dsArbAceSingleHtml(row); if(_as) return _as; }catch(e){} } { try{ const _cz=dsCilazaprilHtml(row); if(_cz) return _cz; }catch(e){} } { try{ const _fs=dsFosinoprilHtml(row); if(_fs) return _fs; }catch(e){} } { try{ const _pn=dsPhenobarbHtml(row); if(_pn) return _pn; }catch(e){} } { try{ const _en=dsEnalaprilHtml(row); if(_en) return _en; }catch(e){} } { try{ const _vp=dsValproHtml(row); if(_vp) return _vp; }catch(e){} } { try{ const _tr=dsTopRetHtml(row); if(_tr) return _tr; }catch(e){} } { try{ const _ox=dsOxyTetHtml(row); if(_ox) return _ox; }catch(e){} } { try{ const _py=dsPyleraHtml(row); if(_py) return _py; }catch(e){} } { try{ const _oe=dsOxyEyeHtml(row); if(_oe) return _oe; }catch(e){} } { try{ const _os=dsOxyEarSuspHtml(row); if(_os) return _os; }catch(e){} } { try{ const _ds=dsSolBandsHtml(row); if(_ds){ const _rg=dsRouteGate(row,_ds); return _rg||_ds; } }catch(e){} } { try{ const _sd=dsSolidAdultHtml(row); if(_sd && DS.mode==='adult'){ const _rg2=dsRouteGate(row,_sd); return _rg2||_sd; } }catch(e){} } { try{ const _dx=dsDexEyeHtml(row); if(_dx) return _dx; }catch(e){} } { try{ const _om=dsOloMomeNasalHtml(row); if(_om) return _om; }catch(e){} }{ try{ const _tc=dsTopComboHtml(row)||dsTopComboReasonHtml(row); if(_tc) return _tc; }catch(e){} } { try{ const _mn=dsMometasoneNasalHtml(row); if(_mn) return _mn; }catch(e){} }{ try{ const _st=dsSteroidTopHtml(row); if(_st) return _st; }catch(e){} } { const _tp=dsTopSingleHtml(row); if(_tp) return _tp; } { try{ const _vg=dsVagCreamHtml(row); if(_vg) return _vg; }catch(e){} } const _b1=(DS.mode!=='child')?(dsParaErHtml(row)||dsIbuRetardHtml(row)||dsSalbutamolHtml(row)||dsPanthenolHtml(row)||dsTramadolHtml(row)||dsZincHtml(row)||dsOndansetronHtml(row)||dsCalciumHtml(row)||dsPiracetamHtml(row)||dsGentamicinHtml(row)||dsLornoxicamHtml(row)||dsPovidoneHtml(row)||dsDicloEyeHtml(row)||dsDiclofenacHtml(row)||dsDicloSRCapsHtml(row)||dsUrsoTabsHtml(row)||dsMetforminHtml(row)||dsRabeprazoleHtml(row)||dsSolifenacinHtml(row)||dsVerapamilSrHtml(row)||dsVerapamilIrHtml(row)||dsLevothyroxineHtml(row)||dsMinoxidilTopHtml(row)||dsClindamycinTopHtml(row)||dsClindamycinVagHtml(row)||dsMethotrexateHtml(row)||dsAlendronateHtml(row)||dsMeloxicamHtml(row)||dsTerbinafineHtml(row)||dsKetoShampooHtml(row)||dsPiroxicamHtml(row)||dsBisacodylHtml(row)||dsGlycerinHtml(row)||dsMiconazoleVagHtml(row)||dsClotrimazoleVagHtml(row)||dsMetronidazoleSuppHtml(row)||dsIndomethacinSuppHtml(row)||dsPiroxicamSuppHtml(row)||dsMetoclopramideSuppHtml(row)||dsParacetamolIvHtml(row)||dsGlucoseIvHtml(row)||dsMethotrexateInjHtml(row)||dsVancomycinIvHtml(row)||dsAmpicillinInjHtml(row)||dsHydroxocobalaminInjHtml(row)||dsZoledronicIvHtml(row)||dsEsomeprazoleIvHtml(row)||dsMannitolIvHtml(row)||dsCefalexinHtml(row)||dsCiticolineHtml(row)||dsFerrousHtml(row)||dsVardenafilHtml(row)||dsBudesonideNebHtml(row)||dsLamotrigineHtml(row)||dsMoxiHtml(row)||dsLactuloseHtml(row)||dsKetorolacHtml(row)||dsOfloxacinHtml(row)||dsPrednisoloneHtml(row)||dsOxymetaHtml(row)||dsEpinastineHtml(row)||dsSecnidazoleHtml(row)||dsDexlansoHtml(row)||dsTobramycinHtml(row)||dsClindamycinHtml(row)||dsFusidicHtml(row)||dsAtomoxetineHtml(row)||dsVitDHtml(row)||dsDicloOralHtml(row)||dsDicloGelHtml(row)||dsDicloEyeHtml(row)||dsVitCHtml(row)||dsNaClNasalHtml(row)||dsPvpTopHtml(row)||dsPvpGargleHtml(row)||dsHAEyeHtml(row)||dsAmylaseTabHtml(row)||dsIronHtml(row)||dsSunHtml(row)||dsParaHtml(row)):''; if(_b1) return _b1; const _h=dsFormLeakGate(row, dsImpossibleUnitNote(dsDeviceGate(row, dsResultHtmlRaw(row, who))));
 try{ const _hs=String(_h); if(_hs.indexOf('ds-src')<0 && _hs.indexOf('\u062a\u062d\u062a')<0){ const _tu=dsTopUseCard(row); if(_tu) return _tu;  const _cs=dsCosmeticCard(row); if(_cs) return _cs;  const _tr=dsTetraReasonHtml(row); if(_tr) return _tr; const _aa=dsAceArbReasonHtml(row); if(_aa) return _aa; const _pb=dsPbCompoundReasonHtml(row); if(_pb) return _pb; const _pf=dsPhenobarbFormReason(row); if(_pf) return _pf; const _tr2=dsTopRetReasonHtml(row); if(_tr2) return _tr2; const _ah=dsAntihistReasonHtml(row); if(_ah) return _ah; const _cd=dsColdReasonHtml(row); if(_cd) return _cd; } }catch(e){} try{ const _tpf=dsTopicalShapeFix(row,_h); if(_tpf) return _tpf; }catch(e){} try{ const _cos=dsCosmeticCareCard(row,_h); if(_cos) return _cos; }catch(e){} if(_h && String(_h).indexOf('\u062a\u062d\u062a')<0) return dsUnitGate(row, dsFormFix(_h, row)); return _h; }
// ===== بوابة الجهاز والمصدر: أي نص مرجع لجهاز مختلف أو بروتوكول تسمم = تحت المراجعة =====
function dsAgeNeeded(row){
  try{
    const k=String(row&&row.en||'').toLowerCase().replace(/\s+/g,' ').trim();
    if(window.SUPP_DOSE && window.SUPP_DOSE[k]) return true;
    return false;
  }catch(e){ return false; }
}
function dsItemFamily(row){
  const f=String(row&&row.form||''), n=String(row&&row.en||'').toLowerCase(), t=f+' '+n;
  if(/nebuli|nebulis|respirator solution|unit dose vial/i.test(t)) return 'neb';
  if(/فيال|أمبول|امبول|حقن|\bvial\b|ampoule|\bamp\b|injection|\bi\.v\b|\bi\.m\b|infusion/i.test(t)) return 'inj';
  if(/diskus|accuhaler|turbuhaler|handihaler|rotacaps|ellipta/i.test(t)) return 'inhaler';
  if(/بخاخ أنف|nasal spray/i.test(t)) return 'nasalspray';
  if(/بخاخ/.test(t) && /nasal|naso|nose/i.test(t)) return 'nasalspray';
  if(/نقط أنف|nasal drop/i.test(t)) return 'nasaldrops';
  if(/بخاخ|inhaler|aerosol|evohaler/i.test(t)) return 'inhaler';
  if(/لبوس|تحاميل|suppositor/i.test(t)) return 'supp';
  if(/كريم|مرهم|جل|لوشن|دهان|cream|ointment|\bgel\b|lotion/i.test(t)) return 'topical';
  if(/نقط|قطرة|\bdrops?\b/i.test(t)) return 'drops';
  if(/أكياس|اكياس|sachet|powder/i.test(t)) return 'sachet';
  if(/شراب|syrup|susp|معلق|oral solution|شربة/i.test(t)) return 'liquid';
  if(/أقراص|اقراص|قرص|كبسول|\btab\b|tablet|capsul/i.test(t)) return 'oral';
  return 'other';
}
function dsQuoteDevices(txt){
  const t=String(txt||'').toLowerCase(); const s=new Set();
  if(/nebulis|nebuliz/.test(t)) s.add('neb');
  if(/nasal spray/.test(t)) s.add('nasalspray');
  if(/nasal drop|nose drop/.test(t)) s.add('nasaldrops');
  if(/inhaler|inhalation|inhal|aerosol|evohaler|actuation|\bpuffs?\b/.test(t)) s.add('inhaler');
  if(/intramuscular|subcutaneous|intravenous/.test(t)) s.add('inj');
  if(/suppositor|\brectal\b/.test(t)) s.add('supp');
  if(/\bcream\b|\bointment\b|\blotion\b|topical/.test(t)) s.add('topical');
  if(/\beye drop|ear drop|\bdrops?\b/.test(t)) s.add('drops');
  if(/sachet|\bpowder\b/.test(t)) s.add('sachet');
  if(/\bsyrup\b|suspension|oral solution|\belixir\b/.test(t)) s.add('liquid');
  if(/\btablets?\b|\bcapsules?\b|\bcaps\b|\btabs\b|chewable|lozenge|disintegrating/.test(t)) s.add('oral');
  if(/\boral(ly)?\b|by mouth|per os/.test(t)) s.add('oral');
  if(/intravenous|intramuscular|injection|infusion|\bi\.v\.?\b|\bi\.m\.?\b/.test(t)) s.add('inj');
  return s;
}
const DS_FAM_COMPAT={ oral:['oral','liquid','sachet'], liquid:['oral','liquid'], sachet:['oral','sachet'], drops:['drops'], topical:['topical'], supp:['supp'], inhaler:['inhaler'], neb:['neb'], nasalspray:['nasalspray'], nasaldrops:['nasaldrops'], inj:['inj'], other:[] };
const DS_FAM_AR={ oral:'أقراص/كبسولات', liquid:'شراب/معلق', sachet:'أكياس', drops:'نقط', topical:'كريم/مرهم/لوشن', supp:'لبوس', inhaler:'بخاخ استنشاق', neb:'نبولايزر', nasalspray:'بخاخ أنف', nasaldrops:'نقط أنف', inj:'حقن/وريد' };
function dsUnderReviewCard(row, why, quote){
  const chip='<span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">تحت المراجعة</span>';
  return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">${chip}<span style="font-size:13px;font-weight:800;color:var(--primary-dark);">مش جرعة معتمدة للشكل ده</span></div>
    <div class="empty-state">${esc(why)}</div>
    <div class="ds-ref">مفيش رقم بيتعرض لحد ما نراجع المصدر — راجع النشرة.</div>`;
}
// وحدة مستحيلة في المرجع (زي g/kg لمادة بتتاخد بالمجم) — نسيب النص وننبّه
function dsImpossibleUnitNote(html){
  try{
    if(!html || html.indexOf('g/kg')<0) return html;
    if(html.indexOf('كذا في المرجع')>=0) return html;
    const m=String(html).match(/(\d+(?:\.\d+)?)\s*g\/kg/);
    const n=m? m[1] : '';
    const note=`[كذا في المرجع — والصحيح ${n? n+' ' : ''}مجم/كجم]`;
    return html.replace('</div>\n    <div class="ds-ref">', '</div>\n    <div class="ds-ref" style="color:#B8443A;font-weight:800;">'+esc(note)+'</div>\n    <div class="ds-ref">');
  }catch(e){ return html; }
}
function dsDeviceGate(row, html){
  try{
    if(!html) return html;
    if(/data-dev="/.test(html)) return html;                        // قاعدة جهاز مضبوطة أصلًا
    const qs=html.match(/<div class="ds-quote"[^>]*>([\s\S]*?)<\/div>/g)||[];
    if(!qs.length) return html;
    const txt=qs.map(q=>q.replace(/<[^>]+>/g,' ')).join(' ');
    if(/overdosage|overdose|poisoning|antidote|intoxication/i.test(txt)){
      // النص نفسه مايتعرضش: بروتوكول تسمم فيه أرقام مش جرعة علاجية (زي 150 g/kg)
      return dsUnderReviewCard(row, 'نص المرجع بروتوكول تسمم/ترياق (overdosage/antidote) — مش جرعة علاجية للصنف ده. النص نفسه مش بيتعرض عشان مايتقريش كجرعة.', null);
    }
    const fam=dsItemFamily(row);
    if(fam==='other') return html;
    // استثناء مضبوط: كيس بودرة «للتعليق الفموي» + نص المرجع عن المعلق الفموي = نفس الشكل مش شكل مختلف
    const _n=String(row&&row.en||'').toLowerCase(), _f=String(row&&row.form||'');
    const isPowderSachet=(/أكياس|كيس/.test(_f)||/sachet/.test(_n));
    if(isPowderSachet && /oral suspension/i.test(txt) && !/injection|intravenous|i\.v\.|vial|nebulis/i.test(txt)) return html;
    // بودرة/بخاخ استنشاق والنص بيوصف محلول نيبولايزر أو فيال جرعة واحدة → شكل تاني خالص
    if((fam==='inhaler'||fam==='neb') && /nebulis|nebuliz|unit-dose vial|unit dose vial|inhalation solution/i.test(txt)){
      const famOk=(fam==='neb');
      if(!famOk) return dsUnderReviewCard(row, 'نص المرجع بيتكلم عن محلول نيبولايزر/فيال جرعة واحدة — والشكل المسجل للصنف بودرة أو بخاخ استنشاق. النص نفسه مش بيتعرض عشان مايتقريش على الشكل الغلط.', null);
    }
    const devs=dsQuoteDevices(txt);
    if(devs.size){
      let compat=DS_FAM_COMPAT[fam]||[];
      // نقط فموية = مسار فموي (سائل) — نقط العين/الأذن مش بتاخد الاستثناء ده
      const _dt=String(row&&row.en||'')+' '+String(row&&row.form||'');
      if(fam==='drops' && /oral|فموي|paed\.?\s*drops|infant drops|baby drops/i.test(_dt) && !/eye|ear|ophthalm|otic|عين|أذن|اذن/i.test(_dt)) compat=compat.concat(['oral','liquid']);
      let ok=false; devs.forEach(function(dd){ if(compat.indexOf(dd)>=0) ok=true; });
      if(!ok){
        const d=[...devs][0];
        return dsUnderReviewCard(row, 'نص المرجع بيتكلم عن '+ devs.size +' مسار ('+ [...devs].map(function(x){return DS_FAM_AR[x]||x;}).join(' / ') +') ومفيش فيهم الشكل المسجل للصنف ('+ (DS_FAM_AR[fam]||fam) +'). مفيش رقم من مصدر شكله مختلف — والنص نفسه مش بيتعرض عشان مايتقريش على الشكل الغلط.', null);
      }
    }
    return html;
  }catch(e){ return html; }
}
// ===== كارت «جرعة كل مادة لوحدها» — للأصناف المركّبة اللي تركيزها مش معروف =====
window.DS_REF_ING = window.DS_REF_ING || {
  'fluticasone+salmeterol':{
    ranges:[[50,50],[100,500]],
    items:[
      {n:'سالمتيرول', d:'50 ميكروجرام مرتين يوميًا (استنشاق)',
       q:'One inhalation of 50 micrograms salmeterol and 100 micrograms fluticasone propionate twice daily.',
       src:'Seretide 250 Accuhaler SmPC 4.2 (emc 7597)', url:'https://www.medicines.org.uk/emc/product/7597/smpc'},
      {n:'فلوتيكازون بروبيونات', d:'استنشاقة واحدة مرتين يوميًا — التركيز المتاح 100 أو 250 أو 500 ميكروجرام',
       q:'One inhalation of 50 micrograms salmeterol and 100 micrograms fluticasone propionate twice daily. or - One inhalation of 50 micrograms salmeterol and 250 micrograms fluticasone propionate twice daily. or - One inhalation of 50 micrograms salmeterol and500 micrograms fluticasone propionate twice daily.',
       src:'Seretide 250 Accuhaler SmPC 4.2 (emc 7597)', url:'https://www.medicines.org.uk/emc/product/7597/smpc'}
    ]},
  'hydrochlorothiazide+ramipril':{
    ranges:[[2.5,10],[12.5,50]],
    items:[
      {n:'راميبريل', d:'البداية 2.5 مجم مرة يوميًا، والسقف 10 مجم/يوم',
       q:'TRITACE should be started gradually with an initial recommended dose of 2.5 mg daily.',
       q2:'the maximum permitted dose of TRITACE is 10 mg daily',
       src:'Tritace 5mg Tablets SmPC 4.2 (emc 2758)', url:'https://www.medicines.org.uk/emc/product/2758/smpc'},
      {n:'هيدروكلوروثيازيد', d:'المدى العلاجي 12.5 – 50 مجم/يوم',
       q:'The clinically useful dosage range is 12.5-50 mg/day.',
       src:'Hydrochlorothiazide 25 mg Tablets SmPC 4.2 (EFDA)', url:'https://www.efda.gov.et/wp-content/uploads/2024/03/Hydrochlorothiazide-25mg-Tablets_SALUTAS-PHARMA-GMBH.pdf'}
    ]},
  'amlodipine+valsartan':{
    route:'oral',
    ranges:[[5,10],[80,320]],
    items:[
      {n:'أملوديبين', d:'البداية 5 مجم مرة يوميًا — والحد الأقصى 10 مجم يوميًا',
       q:'For both hypertension and angina, the usual initial dose is 5 mg amlodipine once daily which may be increased to a maximum dose of 10 mg depending on the individual patient\'s response.',
       src:'Amlodipine 5mg Tablets SmPC 4.2 (emc 4579)', url:'https://www.medicines.org.uk/emc/product/4579/smpc'},
      {n:'فالسارتان', d:'البداية 80 مجم مرة يوميًا — وتزيد لـ160 مجم وبحد أقصى 320 مجم يوميًا',
       q:'The recommended starting dose of Valsartan is 80 mg once daily.',
       q2:'In some patients whose blood pressure is not adequately controlled, the dose can be increased to 160 mg and to a maximum of 320 mg.',
       src:'Valsartan 80 mg Capsules SmPC 4.2 (emc 8179)', url:'https://www.medicines.org.uk/emc/product/8179/smpc'}
    ]},
  'ledipasvir+sofosbuvir':{
    route:'oral',
    ranges:[[90,90],[400,400]],
    items:[
      {n:'ليدىباسفير', d:'90 مجم مرة يوميًا', q:'The recommended dose of Ledipasvir/Sofosbuvir Gilead in adults is 90 mg/400 mg once daily with or without food (see section 5.2).', src:'Ledipasvir/Sofosbuvir 90 mg/400 mg SmPC 4.2 (emc 3461)', url:'https://www.medicines.org.uk/emc/product/3461/smpc'},
      {n:'سوفوسبوفير', d:'400 مجم مرة يوميًا', q:'The recommended dose of Ledipasvir/Sofosbuvir Gilead in adults is 90 mg/400 mg once daily with or without food (see section 5.2).', src:'Ledipasvir/Sofosbuvir 90 mg/400 mg SmPC 4.2 (emc 3461)', url:'https://www.medicines.org.uk/emc/product/3461/smpc'}
    ]},
  'enalapril+hydrochlorothiazide':{
    route:'oral',
    ranges:[[5,40],[12.5,50]],
    items:[
      {n:'إنالابريل', d:'جرعة الصيانة المعتادة 20 مجم يوميًا — والحد الأقصى 40 مجم يوميًا',
       q:'The usual maintenance dose is 20 mg daily.',
       q2:'The maximum maintenance dose is 40 mg daily.',
       src:'Enalapril Maleate 10 mg Tablets SmPC 4.2 (emc 2672)', url:'https://www.medicines.org.uk/emc/product/2672/smpc'},
      {n:'هيدروكلوروثيازيد', d:'المدى العلاجي 12.5 – 50 مجم/يوم',
       q:'The clinically useful dosage range is 12.5-50 mg/day.',
       src:'Hydrochlorothiazide 25 mg Tablets SmPC 4.2 (EFDA)', url:'https://www.efda.gov.et/wp-content/uploads/2024/03/Hydrochlorothiazide-25mg-Tablets_SALUTAS-PHARMA-GMBH.pdf'}
    ]},
  'furosemide+spironolactone':{
    route:'oral',
    ranges:[[20,80],[25,200]],
    items:[
      {n:'فوروسيميد', d:'البداية 40 مجم يوميًا في الصبح — والصيانة 20 مجم يوميًا أو 40 مجم يوم بعد يوم، وتزيد لـ80 مجم يوميًا في الوذمة المقاومة',
       q:'Oedema: Initially 40mg daily in the morning; ordinarily a prompt diuresis ensues and the starting dose can then be maintained or even reduced.',
       q2:'Maintenance dose is 20mg daily or 40mg on alternate days, increased in resistant oedema to 80mg daily.',
       src:'Furosemide 40 mg tablets SmPC 4.2 (emc 12129)', url:'https://www.medicines.org.uk/emc/product/12129/smpc'},
      {n:'سبيرونولاكتون', d:'البداية 100 مجم يوميًا (مرة أو مقسّمة) — والمدى 25 لـ200 مجم يوميًا',
       q:'For management of oedema an initial daily dose of 100 mg of spironolactone administered in either single or divided doses is recommended, but may range from 25 mg to 200 mg daily.',
       src:'Aldactone 100 mg SmPC 4.2 (emc 2898)', url:'https://www.medicines.org.uk/emc/product/2898/smpc'}
    ]},
  'amoxicillin+flucloxacillin':{
    ranges:[[125,1000],[125,1000]],
    items:[
      {n:'أموكسيسيلين', d:'250 – 500 مجم كل 8 ساعات (أو 750 مجم – 1 جم كل 12 ساعة)',
       q:'250 mg to 500 mg every 8 hours or 750 mg to 1 g every 12 hours',
       src:'Amoxicillin 500mg Capsules SmPC 4.2 (emc 526)', url:'https://www.medicines.org.uk/emc/product/526/smpc'},
      {n:'فلوكلوكساسيلين', d:'250 مجم 4 مرات يوميًا — وفي العدوى الشديدة الجرعة تتضاعف',
       q:'Adults (including elderly patients) Oral - 250 mg four times a day. In serious infections, the dosage may be doubled.',
       src:'Flucloxacillin 500 mg capsules SmPC 4.2 (emc 12636)', url:'https://www.medicines.org.uk/emc/product/12636/smpc'}
    ]}
};
function dsRefIngHtml(row){
  try{
    let ing=[]; try{ ing=dsIngredientList(row&&row.active)||[]; }catch(e){ ing=[]; }
    if(ing.length<2) return null;
    const key=ing.map(function(x){return String(x).toLowerCase().trim();}).sort().join('+');
    const d=window.DS_REF_ING[key]; if(!d) return null;
    // حارس التركيز: أي رقم في اسم الصنف لازم يقع في نطاق مادة من مواد التركيبة، وكل مادة لازم تلاقي رقمها
    let nums=[]; try{
      const t=String(row&&row.en||'');
      const m=t.match(/(\d+(?:\.\d+)?)\s*(?:mg|mcg|µg|m\.?g)?\s*\/\s*(\d+(?:\.\d+)?)/i);
      if(m){ nums=[parseFloat(m[1]),parseFloat(m[2])]; }
    }catch(e){ nums=[]; }
    let ok=true;
    if(nums.length===2 && d.ranges && d.ranges.length){
      const hit=(v)=>d.ranges.some(function(r){return v>=r[0]&&v<=r[1];});
      const cover=(r)=>nums.some(function(v){return v>=r[0]&&v<=r[1];});
      ok = nums.every(hit) && d.ranges.every(cover);
    } else if(nums.length===2 && (!d.ranges||!d.ranges.length)){ ok=false; }
    if(!ok){
      return '<div class="ds-dose-big" style="font-size:17px;">التركيز مش في المرجع</div>'+
        '<div style="display:flex;align-items:center;gap:8px;margin:6px 0 8px;"><span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">تحت المراجعة</span></div>'+
        '<div class="empty-state">تركيز الصنف اللي في اسمه مش من التركيزات اللي المرجع بيغطيها — مفيش جرعة تتعرض للتركيبة دي. راجع النشرة.</div>'+
        '<div class="ds-ref">المرجع بيغطي تركيزات محددة، ومفيش أي حساب بالتناسب.</div>';
    }
    // مسموح: أقراص/كبسولات فقط — أي شكل تاني (استنشاق/جهاز/سائل/أكياس/موضعي) تحت المراجعة
    let _fam=''; try{ _fam=dsItemFamily(row); }catch(e){ _fam=''; }
    if(_fam!=='oral'){
      return '<div class="ds-dose-big" style="font-size:17px;">الشكل مش قرص/كبسولة</div>'+
        '<div style="display:flex;align-items:center;gap:8px;margin:6px 0 8px;"><span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">تحت المراجعة</span></div>'+
        '<div class="empty-state">كارت «جرعة كل مادة» بيتعرض للأقراص والكبسولات بس. الشكل ده جرعته مربوطة بالمنتج نفسه — راجع النشرة.</div>'+
        '<div class="ds-ref">مفيش جرعة تتعرض لشكل غير قرص/كبسولة.</div>';
    }
    if(DS.mode==='adult'){
      const rows=d.items.map(function(x){
        const bad=!x.q||!x.url;
        return '<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px dashed #dfe6e2;">'+
          '<div style="flex:0 0 38%;font-size:13px;color:#3d5a4c;font-weight:700;">'+esc(x.n)+'</div>'+
          '<div style="flex:1;font-size:14px;font-weight:700;color:#0d6b45;" dir="auto">'+esc(bad?'تحت المراجعة':x.d)+'</div></div>';
      }).join('');
      const srcs=d.items.filter(function(x){return x.q&&x.url;}).map(function(x){
        return '<div class="ds-src" style="margin-top:6px;">'+esc(x.n)+': منقولة حرفيًا من '+esc(x.src)+' · <a href="'+x.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a></div><div class="ds-quote">'+esc(x.q)+'</div>'+(x.q2? '<div class="ds-quote">'+esc(x.q2)+'</div>':'')+(x.q3? '<div class="ds-quote">'+esc(x.q3)+'</div>':'');
      }).join('');
      return '<div class="ds-dose-big" style="font-size:17px;">جرعة كل مادة لوحدها</div>'+
        '<div class="ds-hint" style="margin:6px 0 8px;font-weight:800;color:#B8443A;">دي جرعة كل مادة لوحدها — مش جرعة العلبة. عدد الأقراص أو البخات بيتحدد من تركيز العلبة، راجع النشرة.</div>'+
        rows+
        '<div class="ds-ref" style="margin-top:6px;">التركيز مش مسجّل في الكتالوج، فالكارت ده بيدي الجرعة المرجعية لكل مادة بالمجم — مفيش أي حساب لعدد الأقراص أو المل.</div>'+srcs;
    }
    return '<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال</div>'+
      '<div class="empty-state">مفيش جرعة أطفال — الجرعة بتتوقف على تركيز العلبة. راجع النشرة أو الطبيب.</div>'+
      '<div class="ds-ref">التركيز مش مسجّل في الكتالوج.</div>';
  }catch(e){ return null; }
}
function dsResultHtmlRaw(row, who){
  if(dsIsNonDrug(row)) return dsNonDrugHtml(row);
  // صنف الكتالوج مش مسجّل له مادة فعالة — مفيش جرعة تتحسب (مكمّل/مستحضر أو دواء ناقص التسجيل)
  try{ if(!dsIngredientList(row&&row.active).length) return dsNoActiveHtml(row); }catch(e){}
  // بخاخ أنف زايلوميتازولين 0.1% — تعليمات موضعية موثقة (قبل حارس الأنف)
  try{ if(dsIsXyloNasal01(row)){ const _xn=dsXyloNasalHtml(row); if(_xn) return _xn; } }catch(e){}
  // المركّبات — مجموعة واحدة لكل تركيبة بالظبط
  try{ const _ce=dsComboExactHtml(row); if(_ce) return _ce; }catch(e){}
  try{ const _fc=dsFamilyCardHtml(row); if(_fc) return _fc; }catch(e){}
  try{ const _cg=dsComboGroupHtml(row); if(_cg) return _cg; }catch(e){}
  // جنتاميسين حقن — SmPC 4.2 (emc)
  try{ const _gn=dsGentHtml(row); if(_gn) return _gn; }catch(e){}
  // ديكلوفيناك بوتاسيوم فموي — SmPC 4.2 (emc)
  try{ const _dp=dsDicPotassiumHtml(row); if(_dp) return _dp; }catch(e){}
  // ميترونيدازول أقراص — SmPC 4.2 (emc)
  try{ const _mt=dsMetroHtml(row); if(_mt) return _mt; }catch(e){}
  // أسيكلوفير أقراص/كبسولات — SmPC 4.2 (emc)
  try{ const _ay=dsAcyHtml(row); if(_ay) return _ay; }catch(e){}
  // كاربامازيبين أقراص — SmPC 4.2 (emc)
  try{ const _cb=dsCarbaHtml(row); if(_cb) return _cb; }catch(e){}
  // بيسوبرولول أقراص — SmPC 4.2 (emc)
  try{ const _bs=dsBisoHtml(row); if(_bs) return _bs; }catch(e){}
  // فلوكونازول 150 مجم كبسولات — SmPC 4.2 (emc)
  try{ const _fl=dsFluc150Html(row); if(_fl) return _fl; }catch(e){}
  // كليندامايسين كبسولات — SmPC 4.2 (emc)
  try{ const _cl=dsClindaHtml(row); if(_cl) return _cl; }catch(e){}
  // تيربينافين أقراص 250 مجم — SmPC 4.2 (emc)
  try{ const _tb=dsTerb250Html(row); if(_tb) return _tb; }catch(e){}
  // حمض فوليك 5 مجم أقراص — SmPC 4.2 (emc)
  try{ const _fo=dsFolic5Html(row); if(_fo) return _fo; }catch(e){}
  // مضاد فطري موضعي (كلوتريمازول/ميكونازول) — SmPC 4.2
  try{ const _af=dsTopAntifungalHtml(row); if(_af) return _af; }catch(e){}
  // سيفترياكسون حقن — SmPC 4.2 (emc)
  try{ const _cf=dsCeftriaxoneHtml(row); if(_cf) return _cf; }catch(e){}
  // ديكلوفيناك صوديوم أقراص 25/50 مجم — SmPC 4.2 (UK)
  try{ const _dc=dsDicloNaIRHtml(row); if(_dc) return _dc; }catch(e){}
  // نقط أنف زايلوميتازولين — نشرة النقط (0.1% كبار / 0.05% أطفال) قبل حارس الأنف
  try{ const _xd=dsXyloDropsHtml(row); if(_xd) return _xd; }catch(e){}
  // حارس قاطع: نقط/قطرة/مرهم عين أو أنف أو أذن — ممنوع أي محتوى فموي (جرعة أو نص مرجع فموي)
  try{
    const _eenTop=dsEyeEarNoseForm(row);
    if(_eenTop){
      return `<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">طريقة استخدام موضعية — ${esc(_eenTop)}</div>
        <div class="empty-state">قطرة/مرهم عين أو أنف أو أذن: الجرعة هنا «طريقة استخدام» (كام قطرة وكام مرة في اليوم) ومصدرها نشرة الصنف نفسه — مش رقم مجم.</div>
        <div class="ds-ref">مفيش جرعة معتمدة للشكل ده عندنا — راجع النشرة.</div>`;
    }
  }catch(e){}
  try{ if(dsIsMeteredSalbutamol100(row)){ const _si=dsSalbInhalerHtml(row); if(_si) return _si; } }catch(e){}
  try{ if(dsIsAcetylcys200Sachet(row)){ const _ac=dsAcetylcys200Html(row); if(_ac) return _ac; } }catch(e){}
  // أسيتيل سيستايين 600 مجم فموي (فوار/أكياس/كبسولات) — NACSYS SmPC 4.2
  try{ const _a6=dsAcetylcys600Html(row); if(_a6) return _a6; }catch(e){}
  try{ const _afd=dsAlfacalcidolDropsHtml(row); if(_afd) return _afd; }catch(e){}
  try{ const _ah=dsAhHtml(row); if(_ah) return _ah; }catch(e){}
  try{ if(dsBaseActives(row.active).map(b=>DS_SYN[b]||b).indexOf('montelukast')>=0){ const _h=dsMontelukastLeaflet(row); if(_h) return _h; } }catch(e){}
  try{ if(dsBaseActives(row.active).map(b=>DS_SYN[b]||b).indexOf('levocetirizine')>=0){ const _h=dsLevoCetHtml(row); if(_h) return _h; } }catch(e){}
  try{
    const _ivB=(()=>{ const B=window.IV_DOSE||{}; for(const b of dsBaseActives(row.active)){ const k=DS_SYN[b]||b; if(B[k]) return B[k]; } return null; })();
    const _concOk=(()=>{
      try{
        const c=String(_ivB&&_ivB.conc||'').trim(); if(!c) return true;
        const all=(String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String((row&&(row.strength||row.st))||'')).toLowerCase();
        const m=all.match(/(\d+(?:[.,]\d+)?)\s*%/);
        if(!m) return true;
        return Math.abs(parseFloat(m[1].replace(',','.'))-parseFloat(c))<0.001;
      }catch(e){ return true; }
    })();
    if(_ivB && dsIsInjectForm(row) && _concOk){
      const _m=(DS.mode==='adult')?'adult':'child';
      const _e=_ivB[_m];
      if(!_e){
        return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(row.activeRaw||row.active||'')}</div>
          <div class="empty-state">لسه مش متحققين من جرعة الأطفال للحقن — راجع النشرة.</div>
          <div class="ds-ref">ممنوع نعرض جرعة الكبار على الأطفال.</div>`;
      }
      const _u=_e.url||'';
      return `<div class="ds-dose-big" style="font-size:17px;">جرعة ${_m==='adult'?'الكبار':'الأطفال'} — ${esc(row.activeRaw||row.active||'')}</div>
        <div class="ds-hint" style="margin-top:6px;font-weight:700;">ملخص عربي: ${esc(_e.text)}</div>
        ${_e.max? `<div class="dg-kv"><span>أقصى جرعة</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(_e.max)}</b></div>`:''}
        <div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من ${esc(_e.src||'')}${_u? ' · <a href="'+_u+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a>':''}</div>
        <div class="ds-quote">${esc(_e.quote||'')}</div>
        <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>`;
    }
  }catch(e){}
  try{
    if(DS.mode!=='adult'){
      const _cbE=(()=>{ const B=window.DS_CHILD_BLOCK||{}; for(const b of dsBaseActives(row.active)){ const k=DS_SYN[b]||b; if(B[k]) return B[k]; } return null; })();
      if(_cbE){
        const _f=[row.form,row.en,row.ar].filter(Boolean).join(' ');
        const _iv=/وريد|حقن|فيال|أمبول|امبول|infusion|injection|vial|ampoule|i\.v/i.test(_f);
        const _c=(_iv&&_cbE.iv)? _cbE.iv : _cbE;
        return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(row.activeRaw||row.active||'')}</div>
        <div class="empty-state">${esc(_c.text)}</div>
        <div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من ${esc(_c.src||'')}${_c.url? ' · <a href="'+_c.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a>':''}</div>
        <div class="ds-quote">${esc(_c.quote||'')}</div>
        <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>`;
      }
    }
  }catch(e){}
  try{
    const _ad=(()=>{ const B=window.BNF_DOSE||{}; for(const b of dsBaseActives(row.active)){ const k=DS_SYN[b]||b; if(B[k]&&B[k].ageDose) return B[k]; } return null; })();
    if(_ad && DS.mode!=='adult') return dsAgeDoseHtml(row,_ad);
  }catch(e){}
  try{
    const _bu=(()=>{ const B=window.BNF_DOSE||{}; const raw=String(row.active||'').toLowerCase().trim();
      let e=null;
      if(B[raw]&&(B[raw].unit||B[raw].forms)) e=B[raw];
      if(!e){ for(const b of dsBaseActives(row.active)){ const k=DS_SYN[b]||b; if(B[k]&&(B[k].unit||B[k].forms)){ e=B[k]; break; } } }
      if(!e) return null;
      if(e.forms){
        const arr=e.forms[String(row.form||'').trim()]; if(!arr) return null;
        const list=Array.isArray(arr)?arr:[arr]; const st=String(row.st||row.strength||'');
        for(const v of list){ if(!v.onlySt || st.indexOf(v.onlySt)>=0) return {en:e.en, unit:{adult:v}, onlySt:v.onlySt}; }
        return null;
      }
      return e; })();
    const _ivHas=(()=>{ try{ if(dsAdultFor(row.active)) return true; }catch(e){} const r=String(row.active||'').toLowerCase().trim(); const bases=[r].concat(dsBaseActives(row.active).map(b=>DS_SYN[b]||b)); for(const V of [window.IV_DOSE||{}, window.FDA_DOSE||{}, window.ADULT_DOSE||{}, window.ADULT_LABELS||{}]){ for(const k of bases){ if(V[k]) return true; } } return false; })();
    const _buSkip = _ivHas && dsIsInjectForm(row);
    const _buStOk = !(_bu && _bu.onlySt) || String(row.st||row.strength||'').indexOf(_bu.onlySt)>=0;
    const _buFormOk = !(_bu && _bu.onlyForm) || String(row.form||'').indexOf(_bu.onlyForm)>=0;
    if(_bu && _buStOk && _buFormOk && dsIngredientList(row.active).length<=1 && !_buSkip){
      if(dsIsInjectForm(row)){
        return `<div class="ds-dose-big" style="font-size:17px;">جرعة ${DS.mode==='adult'?'الكبار':'الأطفال'} — ${esc(row.activeRaw||row.active||'')}</div>
          <div class="empty-state">مفيش جرعة حقن/وريد للمادة دي في المرجع — الجرعة اللي عندنا فموية.</div>
          <div class="ds-hint">الشكل اللي في إيدك ${esc(String(row.form||''))} — ممنوع نحوّل جرعة فموية لحقن. راجع النشرة.</div>`;
      }
      const _nf=dsFormNotOral(row);
      if(_nf){
        return `<div class="ds-dose-big" style="font-size:15px;">جرعة ${DS.mode==='adult'?'الكبار':'الأطفال'}</div>
          <div class="empty-state">الشكل الصيدلي (${esc(_nf)}) مش فموي — مفيش جرعة فموية بتعرض ليه.</div>
          <div class="ds-ref">الجرعة اللي في المرجع (${esc(_bu.en||row.active||'')}) للأشكال الفموية — راجع النشرة.</div>`;
      }
      const _uc=(DS.mode==='adult')? (_bu.unit.adult||null) : (_bu.unit.child||null);
      if(_uc && _uc.minAgeYears!=null && DS.mode!=='adult'){
        const _am=dsAgeMonths();
        if(_am!=null && _am < _uc.minAgeYears*12){
          return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(row.activeRaw||row.active||'')}</div>
            <div class="empty-state">المرجع بيحدد الجرعة دي من سن ${esc(String(_uc.minAgeYears))} سنة وفوق — مفيش جرعة مسجلة تحت السن ده.</div>
            <div class="ds-ref">${esc(_uc.minAgeNote||'راجع النشرة قبل أي استخدام.')}</div>
            <div class="ds-src" style="margin-top:8px;">منقولة من ${esc(_uc.src||'')}${_uc.url? ' · <a href="'+_uc.url+'" target="_blank" rel="noopener">افتح الصفحة</a>':''}</div>`;
        }
      }
      const h=dsUnitHtml(row,_bu); if(h) return h;
    }
  }catch(e){}
  if(DS.mode==='child'){
    const _ma=dsMatAgeIssue(row, dsAgeMonths());
    if(_ma){ dsLogMiss(row,'child','age'); return `<div class="ds-dose-big" style="font-size:17px;">الجرعة</div>
      <div class="empty-state">غير مناسب لهذا السن</div>
      <div class="ds-ref">${esc(_ma)}</div>`; }
    const _iss=dsFormAgeIssue(row, dsAgeMonths());
    if(_iss){ dsLogMiss(row,'child','age'); return `<div class="ds-dose-big" style="font-size:17px;">الجرعة</div>
      <div class="empty-state">غير مناسب لهذا السن</div>
      <div class="ds-ref">${esc(_iss)}</div>`; }
  }
  const _no=dsFormNotOral(row);
  if(_no){
    const _lab = DS.mode==='adult'? 'جرعة الكبار':'جرعة الأطفال';
    const _een=(()=>{ try{ return dsEyeEarNoseForm(row); }catch(e){ return null; } })();
    if(_een){
      return `<div class="ds-dose-big" style="font-size:16px;margin-top:4px;">طريقة استخدام موضعية — ${esc(_een)}</div>
        <div class="empty-state">قطرة/مرهم عين أو أنف أو أذن: الجرعة هنا «طريقة استخدام» (كام قطرة وكام مرة في اليوم) ومصدرها نشرة الصنف نفسه — مش رقم مجم.</div>
        <div class="ds-ref">مفيش جرعة معتمدة للشكل ده عندنا — راجع النشرة.</div>`;
    }
    const _inj=(()=>{ try{ return dsIsInjectForm(row); }catch(e){ return false; } })();
    if(_inj){
      return `<div class="ds-dose-big" style="font-size:15px;">${_lab}</div>
        <div class="empty-state">شكل حقن/وريد — التركيز ده مش له مصدر مسجّل — تحت المراجعة.</div>
        <div class="ds-ref">مفيش مصدر بنفس التركيز للشكل ده، وممنوع ننقل جرعة تركيز تاني. راجع النشرة.</div>`;
    }
    const _src = who || (DS.mode==='adult'? dsAdultFor(row.active) : null);
    if(_src && (_src.dose||_src.text)) return dsTextOnly(_src, _lab) + `<div class="ds-ref">الشكل الصيدلي (${esc(_no)}) مش فموي — مفيش جرعة فموية بتعرض ليه. راجع النشرة.</div>`;
    return `<div class="ds-dose-big" style="font-size:15px;">${_lab}</div><div class="empty-state">الشكل الصيدلي (${esc(_no)}) مش فموي — مفيش جرعة فموية بتعرض ليه.</div><div class="ds-ref">راجع النشرة.</div>`;
  }
  // AWaRe 2022 (Table 50.1) — لو المادة عندها صف في جدول الأطفال الرسمي، ده بياخد الأولوية
  if(DS.mode!=='adult' && window.AWARE_RENDER){
    try{
      const _aw=window.AWARE_RENDER.for(row.active, row.form);
      if(_aw){
        const _awIv=/iv|im/i.test(String(_aw.form||''));
        if(dsIsInjectForm(row) && !_awIv){
          const _u=_aw.src_url||'https://iris.who.int/bitstream/handle/10665/365237/9789240062382-eng.pdf';
          return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(row.activeRaw||row.active||'')}</div>
            <div class="empty-state">مفيش جرعة حقن/وريد للمادة دي في المرجع — الجرعة اللي في جدول AWaRe فموية.</div>
            <div class="ds-hint">الشكل اللي في إيدك ${esc(String(row.form||''))} — ممنوع نحوّل جرعة فموية لحقن. راجع النشرة.</div>
            <div class="ds-src" style="margin-top:8px;">WHO AWaRe 2022 — Table 50.1 · <a href="${_u}" target="_blank" rel="noopener">افتح المرجع</a></div>
            <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">راجع النشرة</span></div>`;
        }
        return window.AWARE_RENDER.html(_aw, row);
      }
    }catch(e){}
  }
  if(dsIngredientList(row.active).length>1){
    // مصدر واحد لكل تركيز: لو عندنا نشرة بنفس التركيب بالظبط، هي اللي تتعرض بدل كارت المركّب العام
    try{ if(dsComboConcFor(row)) return ''; }catch(e){}
    try{ const c=dsComboHtml(row); if(c) return c; }catch(e){}
    return dsCompoundHtml(row);
  }
  try{ const _ri=dsRefIngHtml(row); if(_ri) return _ri; }catch(e){}
  if(DS.mode==='adult'){
    const ad=dsAdultFor(row.active);
    if(!ad){ dsLogMiss(row,'adult'); return `<div class="empty-state">مفيش جرعة للكبار في المصادر للمادة: ${esc(row.activeRaw||row.active||'')}</div>
      <div class="ds-ref">ممنوع نعرض جرعة الأطفال على الكبار.</div>`; }
    if(!dsVerifiedAdult(row)) return dsTextOnly(ad, 'جرعة الكبار');
    const _il=(()=>{ const L=window.IND_LINES||{}; for(const b of dsBaseActives(row.active)){ const k=DS_SYN[b]||b; if(L[k]) return L[k]; } return null; })();
    if(_il && _il.length>=2){
      const _body=_il.map(x=>{
        const _nm=(x.ar||x.label||'');
        const _en=(x.en||(!x.ar? x.label : ''));
        const _dose=String(x.dose||'').replace(/\s*(every\s*\d+\s*(?:to\s*\d+\s*)?hours?|once daily|twice daily|daily)\s*/ig,' ').trim();
        const _parts=[_dose, x.freq].filter(Boolean).join(' · ');
        return `<div style="border-top:1px solid var(--border);padding:8px 0;">
          <div style="font-size:13.5px;font-weight:800;color:var(--primary-dark);">${esc(_nm)}</div>
          ${_en? `<div dir="ltr" style="font-size:11px;color:var(--muted);font-weight:600;text-align:left;unicode-bidi:isolate;margin-top:1px;">${esc(_en)}</div>`:''}
          <div class="ds-hint" style="margin:4px 0 0;font-weight:700;">ملخص عربي: ${esc(_parts)}${x.dur? ` — لمدة ${esc(x.dur)}`:''}</div>
        </div>`;}).join('');
      return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار — حسب السبب</div>
        ${_body}
        <div class="ds-src" style="margin-top:8px;">الملخص العربي مترجم من المرجع — ${dsDoseSrcHtml(ad)}</div>
        <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">ملخص عربي من النشرة — راجعها</span></div>`;
    }
    const seg=ad.src==='openFDA' ? null : String(ad.dose).match(/(ADULT[^;]*?(?:;|$))/i);
    return `<div class="ds-dose-big" style="font-size:17px;">جرعة الكبار</div>
      ${!String(row.form||'').trim()? `<div class="ds-hint" style="color:#8a6d3b;">الشكل الصيدلي مش مسجل في الكتالوج — الجرعة دي من ملصق المادة الفعالة. راجع العلبة.</div>`:''}
      ${ad.ind? `<div class="dg-kv"><span>الاستطباب</span><b dir="ltr" style="font-weight:600;font-size:12px;text-align:left;unicode-bidi:isolate;">${esc(ad.ind)}</b></div>`:''}
      ${ad.max? `<div class="dg-kv"><span>أقصى جرعة في الملصق</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(ad.max)}</b></div>`:''}
      <div class="ds-quote" style="margin-top:6px;">${esc(seg? seg[1] : dsAdultShort(ad.dose))}</div>
      <button type="button" class="ds-srcbtn" id="dsSrcBtn">${DS.srcOpen?'▾':'▸'} عرض النص الكامل والمرجع</button>
      <div class="ds-srcblock" id="dsSrcBlock" style="${DS.srcOpen?'':'display:none'}">
        <div class="ds-src">${dsDoseSrcHtml(ad)}</div>
        <div class="ds-quote">${esc(ad.dose)}</div>
        <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">حساب آلي — راجع النشرة</span></div>
      </div>`;
  }
  const supp=dsSuppFor(row.active);
  if(supp) return dsSuppHtml(row, supp);
  if(who && !dsVerifiedChild(row)) return dsTextOnly(who, 'جرعة الأطفال');
  try{
    const F=window.FDA_DOSE||{};
    for(const b of dsBaseActives(row.active)){
      const k=DS_SYN[b]||b;
      const f=(F[k]&&F[k].child)||(F[b]&&F[b].child);
      if(f) return dsBandHtml(row, f);
    }
  }catch(e){}
  try{
    const _bp=dsBaseActives(row.active)[0];
    const B=(window.BNF_DOSE||{})[DS_SYN[_bp]||_bp]||(window.BNF_DOSE||{})[String(row.active||'').toLowerCase().trim()];
    if(B && B.child) return dsBnfHtml(row, B);
  }catch(e){}
  const topical=/كريم|مرهم|جل|لوشن|شامبو|غسول|صابون|مرطب/.test(String(row.form||''));
  if(!who){
    try{
      const _cb=(()=>{ const B=window.DS_CHILD_BLOCK||{}; for(const b of dsBaseActives(row.active)){ const k=DS_SYN[b]||b; if(B[k]) return B[k]; } return null; })();
      if(_cb){
        const _f=[row.form,row.en,row.ar].filter(Boolean).join(' ');
        const _iv=/وريد|حقن|فيال|أمبول|امبول|infusion|injection|vial|ampoule|i\.v/i.test(_f);
        const _c=(_iv&&_cb.iv)? _cb.iv : _cb;
        return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(row.activeRaw||row.active||'')}</div>
        <div class="empty-state">${esc(_c.text)}</div>
        <div class="ds-src" style="margin-top:8px;">منقولة حرفيًا من ${esc(_c.src||'')}${_c.url? ' · <a href="'+_c.url+'" target="_blank" rel="noopener">افتح صفحة المستحضر</a>':''}</div>
        <div class="ds-quote">${esc(_c.quote||'')}</div>
        <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">مقتطف حرفي — راجع النشرة</span></div>`;
      }
    }catch(e){}
    if(topical) return `<div class="empty-state">المستحضر ده موضعي/تجميلي (${esc(row.form||'')}) — مفيش جرعة فموية ليه.</div>
      <div class="ds-ref">مفيش أي رقم من برّه المرجع.</div>`;
    dsLogMiss(row,'child');
    const _adEx=(()=>{ try{ return dsAdultFor(row.active); }catch(e){ return null; } })();
    if(_adEx) return `<div class="ds-dose-big" style="font-size:17px;">جرعة الأطفال — ${esc(row.activeRaw||row.active||'')}</div>
      <div class="empty-state">لسه مش متحققين من جرعة أطفال للمادة دي — فيه جرعة كبار.</div>
      <button type="button" class="ds-srcbtn" onclick="try{DS.mode='adult';dsRender();}catch(e){}">اعرض جرعة الكبار ›</button>
      <div class="ds-ref">ممنوع نعرض جرعة الكبار على الأطفال.</div>`;
    return `<div class="empty-state">الجرعة مش متوفرة في المرجع (WHO Model Formulary for Children 2010) للمادة الفعالة: ${esc(row.activeRaw||row.active||'غير محددة')}</div>
      <div class="ds-ref">مفيش أي رقم من برّه المرجع.</div>`;
  }
  const ageM = DS.mode==='child' ? dsAgeMonths() : null;
  const cfgC = dsChildCfg(row.active)||{};
  const formTxt=String(row.form||'');
  const injectableF=/أمبول|امبول|فيال|حقن|وريد|عضل|infusion|injection|vial|ampoule/i.test(formTxt);
  const nonOralF=/قطرة|نقط|لبوس|تحاميل|كريم|مرهم|جل|لوشن|بخاخ|سبراي/i.test(formTxt) && /(عين|أذن|اذن|أنف|انف|شرجي|مهبلي|ophthal|otic|nasal|rectal)/i.test(formTxt+String(row.en||'')+String(row.ar||''));
  const ageGate=(()=>{
    const hasMin = cfgC.minAgeMonths!=null || cfgC.minAgeYears!=null;
    if(!hasMin) return null;
    if(ageM==null) return `<div class="ds-hint">المادة دي ليها شرط سني في المرجع — اكتب السن الأول.</div>`;
    const minM = cfgC.minAgeMonths!=null? cfgC.minAgeMonths : cfgC.minAgeYears*12;
    if(ageM<minM) return `<div class="empty-state">المرجع بيحدد المادة دي من سن ${minM>=12? (minM/12)+' سنة' : minM+' شهر'} وفوق — مفيش حساب آلي تحت السن ده.</div>
      <div class="ds-ref">${esc(cfgC.warn||'راجع النشرة قبل أي استخدام.')}</div>`;
    return null;
  })();
  let segTxt = ageGate? null : dsSegment(who.dose, ageM);
  if(injectableF && segTxt){
    const pm=String(who.dose).match(/((?:Slow\s+)?(?:Deep\s+)?(?:IV infusion|IV or IM|IM or IV|IV|IM)\s*:[\s\S]*)$/i);
    if(pm) segTxt = dsSegment(pm[1], ageM) || pm[1];
  }
  if(cfgC && cfgC.maxKg){
    const _kg=dsWeight().kg;
    if(_kg && _kg>cfgC.maxKg) return dsTextOnly(who, 'جرعة الأطفال') + `<div class="ds-ref">المرجع بيفرّق فوق ${cfgC.maxKg} كجم — ${esc(cfgC.warn||'راجع النشرة')}</div>`;
  }
  if(cfgC){
    const segHasParenteral=/\bIV\b|\bIM\b|intravenous|intramuscular|infusion|injection/i.test(String(who.dose||''));
    if(nonOralF) return dsTextOnly(who, 'جرعة الأطفال') + `<div class="ds-ref">الشكل الصيدلي (${esc(formTxt)}) مش فموي — جرعة المرجع دي مش ليه. راجع النشرة.</div>`;
    if(injectableF && !segHasParenteral) return dsTextOnly(who, 'جرعة الأطفال') + `<div class="ds-ref">الشكل ده حقن، وجرعة المرجع فموية — مفيش حساب آلي. راجع النشرة.</div>`;
  }
  const parsed = ageGate? null : (dsDoseAmbiguous(segTxt) ? null : dsParseDose(segTxt, ageM));
  const hasCapCfg = cfgC.capPerDose!=null||cfgC.capPerDay!=null||cfgC.capPerKgDay!=null||cfgC.capPerKgPerDose!=null;
  let body='';
  if(ageGate){ body=ageGate; }
  else if(parsed && !hasCapCfg){ body=`<div class="ds-hint">المادة دي مش مستوفية شرط السقف المكتوب صراحة (قيمة + للجرعة/لليوم + الاستطباب + الفئة السنوية) — مفيش حساب آلي.</div><div class="ds-ref">راجع النص المنقول تحت ونشرة الصنف.</div>`; }
  else if(!parsed){
    body = `<div class="ds-hint">الجرعة في المرجع فيها أكتر من فئة سنية/وزنية أو مش بصيغة مجم/كجم واضحة — مفيش حساب آلي.</div>
      <div class="ds-ref">راجع النص المنقول تحت ونشرة الصنف قبل الحساب — مفيش رقم من غير مصدر واضح.</div>`;
  } else {
    const w=dsWeight();
    if(!w.kg){ body=`<div class="empty-state">${w.outOfRange? 'معادلة الوزن من السن للأعمار 1–10 سنة بس — اكتب الوزن' : 'اكتب الوزن أو السن'}</div>`; }
    else {
      const times=parsed.times;
      const perDay=!!parsed.perDay;
      const lowTxt=parsed.low===parsed.high? String(parsed.low) : parsed.low+'–'+parsed.high;
      let lo=Math.round(parsed.low*w.kg*10)/10, hi=Math.round(parsed.high*w.kg*10)/10;
      let dayLo=Math.round(parsed.low*w.kg*(times||1)*10)/10, dayHi=Math.round(parsed.high*w.kg*(times||1)*10)/10;
      const capDose = cfgC.capPerDose!=null? cfgC.capPerDose : null;
      const capDay  = cfgC.capPerDay!=null? cfgC.capPerDay : null;
      let perDoseCap = capDose!=null? capDose : (capDay!=null? (times&&times>1? Math.round(capDay/times*10)/10 : capDay) : null);
      let perDayCap  = capDay!=null? capDay : (capDose!=null? capDose*(times||1) : null);
      if(cfgC.capPerKgDay!=null){ const kc=cfgC.capPerKgDay*w.kg; perDayCap = perDayCap!=null? Math.min(perDayCap,kc) : kc; }
      if(cfgC.capPerKgPerDose!=null){ const kd=cfgC.capPerKgPerDose*w.kg; perDoseCap = perDoseCap!=null? Math.min(perDoseCap,kd) : kd; }
      let capHit=false;
      if(perDoseCap!=null){ if(hi>perDoseCap){ hi=perDoseCap; capHit=true; } if(lo>perDoseCap){ lo=perDoseCap; capHit=true; } }
      if(perDayCap!=null){ if(dayHi>perDayCap){ dayHi=Math.round(perDayCap*10)/10; capHit=true; } if(dayLo>perDayCap){ dayLo=Math.round(perDayCap*10)/10; capHit=true; } }
      body = `<div class="ds-dose-big">${lo===hi? lo+' مجم' : lo+' – '+hi+' مجم'} <span>${perDay? 'في اليوم':'للجرعة'}</span></div>
        <div class="dg-kv"><span>الوزن المستخدم</span><b>${w.kg} كجم ${w.est?'<span class="dg-diff">تقديري من السن</span>':''}</b></div>
        <div class="ds-hint" style="font-size:13px;"><b>1)</b> الأساس بالوزن: ${lowTxt} مجم/كجم${perDay?'/يوم':'/جرعة'} × ${w.kg} كجم = <b>${lo===hi? lo : lo+'–'+hi} مجم${perDay?'/يوم':'/جرعة'}</b>${(!perDay&&times)? (dayLo===dayHi? ` = ${dayLo} مجم/يوم` : ` = ${dayLo}–${dayHi} مجم/يوم`):''}</div>
        ${parsed.intervalNote? `<div class="ds-hint" style="font-size:12.5px;">${esc(parsed.intervalNote)}</div>`:''}
        ${(!perDay&&times)? `<div class="ds-hint" style="font-size:13px;"><b>2)</b> التقسيم: ${times===1?'مرة واحدة يوميًا':times+' جرعات يوميًا'} = <b>${lo===hi? lo : lo+'–'+hi} مجم كل ${times===2?'12':(times===3?'8':Math.round(24/times))} ساعة</b></div>`:''}
        ${(perDoseCap!=null||perDayCap!=null)? `<div class="dg-kv"><span>${esc(cfgC.capLabel||'السقف من المرجع')}</span><b dir="ltr" style="unicode-bidi:isolate;">${perDoseCap!=null? perDoseCap+' مجم/جرعة':''}${perDoseCap!=null&&perDayCap!=null? ' · ':''}${perDayCap!=null? Math.round(perDayCap*10)/10+' مجم/يوم':''}</b></div>`:''}
        ${capHit? `<div class="ds-hint" style="color:#B8443A;">الجرعة المحسوبة كانت فوق السقف — اتعرض السقف من المرجع.</div>`:''}
        ${cfgC.warn? `<div class="ds-hint" style="color:#B8443A;">${esc(cfgC.warn)}</div>`:''}
        ${dsProductsHtml(row, hi, times, lo)}`;
    }
  }
  body = dsLiquidFirst(body, /شراب|معلق|نقط|قطرة|محلول/.test(String(row.form||'')));
  return `${body}
    <button type="button" class="ds-srcbtn" id="dsSrcBtn">${DS.srcOpen?'▾':'▸'} المرجع والنص الأصلي</button>
    <div class="ds-srcblock" id="dsSrcBlock" style="${DS.srcOpen?'':'display:none'}">
    <div class="ds-src">${who.src==='openFDA'
      ? `الجرعة منقولة من ملصق الدواء على DailyMed/openFDA (مقتطف من النشرة) · <a href="${esc(who.link||'')}" target="_blank" rel="noopener">افتح الملصق</a>`
      : `الجرعة منقولة من WHO Model Formulary for Children 2010 — ${dsPageTxt(who.page)} · <a href="${WHO_PDF}" target="_blank" rel="noopener">افتح المرجع (PDF)</a>`}</div>
    <div class="ds-quote">${esc(who.dose)}</div>
    <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">حساب آلي — راجع النشرة</span></div>
    </div>`;
}
function dsSuppHtml(row, supp){
  if(!supp || !supp.url){
    return `<div class="ds-ref">مفيش مصدر مسجّل للاحتياجات اليومية للمادة دي — مش بنعرض أرقام من غير مصدر.</div>`;
  }
  const ageM=dsAgeMonths();
  const _k=String(row.en||'').toLowerCase().replace(/\s+/g,' ').trim();
  const _sd=(window.SUPP_DOSE||{})[_k];
  const doseFirst = _sd? `<div class="ds-dose-big" style="font-size:17px;">الجرعة المعتادة</div>
    <div class="ds-quote" style="margin-top:6px;">${esc(_sd.dose)}</div>
    ${_sd.conc? `<div class="ds-hint">التركيز: ${esc(_sd.conc)}</div>`:''}
    <div class="ds-src">${esc(_sd.src||'نشرة المنتج')}${_sd.link? ` · <a href="${esc(_sd.link)}" target="_blank" rel="noopener">افتح المصدر</a>`:''}</div>
    <div style="border-top:1px dashed var(--border);margin:10px 0 6px;"></div>` : '';
  const pick=(rows)=>{
    if(!rows||!rows.length) return null;
    if(ageM===null) return null;
    const y=ageM/12;
    let idx=0;
    if(y<0.5) idx=0; else if(y<1) idx=1; else if(y<4) idx=2; else if(y<9) idx=3; else if(y<14) idx=4; else if(y<19) idx=5; else idx=6;
    return rows[Math.min(idx, rows.length-1)];
  };
  const rec=pick(supp.rec), ul=pick(supp.ul);
  return `${doseFirst}<div class="ds-dose-big" style="font-size:19px;">الاحتياجات اليومية الموصى بها (RDA) <span>— مش جرعة المنتج ومش جرعة علاج</span></div>
    ${ageM!==null? `<div class="dg-kv"><span>حسب سنك</span><b>${esc(rec?rec[0]:'—')}: ${esc(rec?rec[1]:'—')}</b></div>`:''}
    ${ul? `<div class="dg-kv"><span>حد الأمان (UL)</span><b>${esc(ul[1])}</b></div>`:''}
    <div class="ds-hint">الاحتياجات اليومية الموصى بها (RDA) من NIH Office of Dietary Supplements — دي مش جرعة المنتج ومش جرعة علاج، والمنتج نفسه مفيش له جرعة في المصادر.</div>
    <button type="button" class="ds-srcbtn" id="dsSrcBtn">${DS.srcOpen?'▾':'▸'} المرجع والنص الأصلي</button>
    <div class="ds-srcblock" id="dsSrcBlock" style="${DS.srcOpen?'':'display:none'}">
      <div class="ds-src">الجرعات من NIH Office of Dietary Supplements · <a href="${esc(supp.url)}" target="_blank" rel="noopener">افتح الصفحة</a></div>
      <div class="ds-quote">${supp.rec.map(r=>esc(r[0])+': '+esc(r[1])).join('\n')}${supp.ul&&supp.ul.length? '\n\nحد الأمان:\n'+supp.ul.map(r=>esc(r[0])+': '+esc(r[1])).join('\n'):''}</div>
      <div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">حساب آلي — راجع النشرة</span></div>
    </div>`;
}

// قاعدة المستخدم: الرقم الأساسي للسوائل = المللي، والمجم تفصيل صغير تحته.

// سطر التركيز تحت رقم المللي: «التركيز X مجم/مل — Y مل = Z مجم»
function dsConcLine(mgPerMl, ml, mg, mlLo, mgLo){
  if(!(mgPerMl>0) || !(ml>0)) return '';
  const c=Math.round(mgPerMl*10)/10;
  const m=Math.round(mg*10)/10;
  const mlTxt=(mlLo && mlLo!==ml)? (Number(mlLo)<Number(ml)? (mlLo+'–'+ml) : (ml+'–'+mlLo)) : String(ml);
  const mgTxt=(mgLo && mgLo!==mg)? (Math.round(mgLo*10)/10+'–'+m) : String(m);
  return `<div class="ds-ml-sub" style="font-size:12px;color:var(--muted);font-weight:700;margin-top:2px;">التركيز ${c} مجم/مل — <span dir="ltr" style="unicode-bidi:isolate;">${mlTxt}</span> مل = <span dir="ltr" style="unicode-bidi:isolate;">${mgTxt}</span> مجم</div>`;
}
function dsMgPerMl(strength){
  const m=String(strength||'').match(/(\d+(?:\.\d+)?)\s*mg\s*(?:\/\s*(\d+(?:\.\d+)?)\s*ml|\/\s*ml)/i);
  if(!m) return null;
  const mg=parseFloat(m[1]), ml=m[2]?parseFloat(m[2]):1;
  return (mg>0&&ml>0)? mg/ml : null;
}
function dsLiquidFirst(html, isLiquid){
  if(!isLiquid) return html;
  let out=html;
  const mgDiv=out.match(/<div class="ds-dose-big">[\s\S]*?<\/div>/);
  const mlDiv=out.match(/<div class="ds-ml">[\s\S]*?<\/div>(?:\s*<div class="ds-ml-sub"[\s\S]*?<\/div>)?/);
  if(!mgDiv) return out;
  const mgText=mgDiv[0].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  if(mlDiv){
    const mlBig=mlDiv[0].replace('<div class="ds-ml">','<div class="ds-ml" style="font-size:28px;line-height:1.25;margin-top:2px;">');
    out=out.replace(mgDiv[0], mlBig+'<div class="ds-ml-sub" style="font-size:12.5px;color:var(--muted);font-weight:700;margin-top:2px;">'+mgText+'</div>');
    out=out.replace(mlDiv[0],'');
  } else {
    out=out.replace(mgDiv[0],'<div class="ds-ml-sub" style="font-size:13px;color:var(--muted);font-weight:700;margin-top:2px;">'+mgText+'</div>');
  }
  return out;
}
function dsProductsHtml(row, mg, times, mgLo){
  // ضمان الترتيب: الرقم الأصغر الأول في أي مدى (كان بيطلع معكوس 9–4.5)
  if(mgLo!=null && mgLo!=='' && isFinite(mgLo) && isFinite(mg) && Number(mgLo)>Number(mg)){ const _sw=mg; mg=mgLo; mgLo=_sw; }
  const _t=times||null;
  const _timesTxt=_t? (_t>1? _t+' مرات يوميًا' : 'مرة يوميًا') : null;
  const isLiquid = /شراب|معلق|نقط|قطرة|محلول/.test(String(row.form||''));
  if(!isLiquid) return `<div class="ds-hint" style="margin-top:8px;">الصنف ده مش سائل (${esc(row.form||'شكل غير محدد')}) — الجرعة بالمجم فوق.</div>`;
  const prods=dsLiquids(row.active);
  if(!prods.length){
    const savedC=dsAmtGet(row)||{};
    const cObj=savedC['__conc']||null;
    const conc=cObj? parseFloat(cObj.v) : null;
    const box=`<div class="ds-prod">
      <div class="ds-prod-h">تركيز الشراب (مجم/مل) — مش مسجل في الكاتالوج</div>
      <div class="ds-hint">اكتب تركيز الشراب من العلبة، والجرعة بالمل هتتحسب على طول.</div>
      <div style="display:flex;gap:6px;align-items:center;margin-top:6px;">
        <input class="ds-conc-in" type="number" inputmode="decimal" min="0" step="0.01" value="${conc!==null?esc(String(conc)):''}" placeholder="مثال 120" style="width:110px;">
        <span style="font-size:12.5px;">مجم/مل</span>
        <button type="button" class="btn small" id="dsConcSave">حفظ التركيز</button>
      </div>
      ${conc? `<div class="ds-ml">${dsVolume(mg, conc+' mg/ml')} مل${_timesTxt? ' · '+_timesTxt:''} </div>${dsConcLine(conc, dsVolume(mg, conc+' mg/ml'), mg)}${_timesTxt&&_t>1? `<div class="ds-hint">الإجمالي: ${Math.round(parseFloat(dsVolume(mg, conc+' mg/ml'))*_t*10)/10} مل في اليوم</div>`:''}`:''}
    </div>`;
    return box;
  }
  const selfIn = prods.some(p=>p.i===row.i);
  let selIdx = (DS.prod!==null && prods.some(p=>p.i===DS.prod)) ? DS.prod : (selfIn ? row.i : prods[0].i);
  const sel = prods.find(p=>p.i===selIdx);
  const note = selfIn ? '' : `<div class="ds-hint" style="margin-top:6px;">التركيز مش مسجل للصنف ده — دي أقرب تركيزات متاحة لنفس المادة.</div>`;
  return `<div class="ds-prod">
    <div class="ds-prod-h">كام مل من الشراب الموجود عندنا</div>
    ${note}
    <select id="dsProd">
      ${prods.map(p=>`<option value="${p.i}"${p.i===selIdx?' selected':''}>${esc(p.en)} — ${esc(p.st)}</option>`).join('')}
    </select>
    ${sel? `<div class="ds-ml"><span dir="ltr" style="unicode-bidi:isolate;">${(mgLo&&mgLo!==mg)? (dsVolume(mgLo, sel.st)+'–'+dsVolume(mg, sel.st)) : dsVolume(mg, sel.st)}</span> مل${_timesTxt? ' · '+_timesTxt:''} </div>${dsConcLine(dsMgPerMl(sel.st), dsVolume(mg, sel.st), mg, (mgLo&&mgLo!==mg)? dsVolume(mgLo, sel.st):null, mgLo)}${_timesTxt&&_t>1? `<div class="ds-hint">الإجمالي: ${Math.round(parseFloat(dsVolume(mg, sel.st))*_t*10)/10} مل في اليوم</div>`:''}`:''}
  </div>`;
}
function dsWireSrc(){
  const btn=document.getElementById('dsSrcBtn');
  if(!btn) return;
  btn.onclick=()=>{
    DS.srcOpen=!DS.srcOpen;
    const blk=document.getElementById('dsSrcBlock');
    if(blk) blk.style.display = DS.srcOpen? '' : 'none';
    btn.textContent = (DS.srcOpen?'▾':'▸') + ' المرجع والنص الأصلي';
  };
}
function dsWireProd(){
  const sel=document.getElementById('dsProd');
  if(sel) sel.onchange=()=>{ DS.prod=sel.value? Number(sel.value):null; dsUpdate(); };
}

// ربط الحاسبة داخل تاب المساعد الدوائي
document.addEventListener('click', function(e){
  const b=e.target.closest && e.target.closest('#dsBack');
  if(b){ window.DG_DOSE_VIEW=false; if(typeof renderActiveTab==='function') renderActiveTab(); }
  const open=e.target.closest && e.target.closest('#dsOpenCalc');
  if(open){ window.DG_DOSE_VIEW=true; if(typeof renderActiveTab==='function') renderActiveTab(); }
});

// ===== بوابة الشكل: اقتباس أقراص/كبسولات على شكل سائل (قاعدة المالك 11:39) =====
// ===== بوابة الأشكال غير المعتادة: كارت شكل تاني على شكل مخصوص =====
function dsOddFormGate(row, html){ try{
  if(!html) return html;
  const H=String(html);
  if(!/ds-dose-big|ds-quote/.test(H)) return html;
  const nm=(String(row&&row.en||'')+' '+String(row&&row.ar||'')+' '+String(row&&row.form||'')).toLowerCase();
  const plain=H.replace(/<[^>]+>/g,' ');
  if(/مش مستحضر دوائي|مفيش مادة فعالة|مالوش جرعة دوائية|تحت المراجعة/.test(plain)) return html;
  const qs=(H.match(/<div class="ds-quote"[^>]*>[\s\S]*?<\/div>/g)||[]).map(function(q){return q.replace(/<[^>]+>/g,' ');}).join(' ');
  const qtxt=qs.trim()?qs:plain;
  const CATS=[
    [/sublingual|buccal|تحت اللسان|شدق/i, /sublingual|buccal|under the tongue|تحت اللسان|شدق/i,'تحت اللسان/الشدق'],
    [/vaginal|vag\.|pessar|مهبلي|مهبلية/i, /intravagin|insert[^.]{0,60}vagin|vaginally|pessar|مهبل(ي|ية)|داخل المهبل|dans le vagin|voie vaginale|v[ií]a vaginal|into the vagina|in the vagina|vaginal/i,'مهبلي'],
    [/(^|[^a-z])(patch|plaster)(es)?([^a-z]|$)|لاصق/i, /patch|transdermal|لاصق/i,'لاصق جلدى'],
    [/(^|[^a-z])(odf|oro-?dispersible films?|orodispersible films?|orodissolvable films?|oral (thin )?films?|thin films?)([^a-z]|$)|فيلم/i, /(^|[^a-z])(odf|film)([^a-z]|$)|فيلم/i,'فيلم فموي'],
    [/mouth ?wash|mouthwash|gargle|مضمضة|غرغرة|غسول فم/i, /mouth ?wash|gargle|مضمضة|غرغرة|غسول فم|rinse/i,'غسول فم'],
    [/(^|[^a-z])implant([^a-z]|$)|غرسة/i, /implant|غرسة/i,'غرسة']
  ];
  for(const c of CATS){
    if(!c[0].test(nm)) continue;
    if(c[1].test(qtxt)) return html;
    return dsUnderReviewCard(row,'الشكل المسجل للصنف ('+c[2]+') مش من الأشكال اللي المرجع المتاح بيوصف جرعتها — مفيش رقم جرعة معروض، راجع نشرة الشكل ده.','');
  }
  return html;
}catch(e){ return html; }}

function dsOralFormGate(row, html){
  try{
    if(!html) return html;
    const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
    if(/tab|tabl|cap|قرص|كبسول|أقراص|caplet|كبسولة/i.test(nm)) return html;
    if(!/syrup|syr\b|susp|sachet|drops|drop|oral|شراب|معلق|أكياس|اكياس|نقط|بخاخ|spray|محلول|solution|لبوس|suppos/i.test(nm)) return html;
    const body=String(html).replace(/<div class="ds-src"[\s\S]*?<\/div>/g,' ').replace(/<[^>]+>/g,' ');
    const doseTab=/(\d+\s*(قرص|كبسول|tablet|capsule))|((قرص|قرصين|كبسول|كبسولتين|tablet|capsule)[^.<]{0,45}(يوميًا|يوميا|كل|مرة|مرات|جرعة|daily|once|twice|every|per day))/i;
    const qtxt=(String(html).match(/<div class="ds-quote"[^>]*>[\s\S]*?<\/div>/g)||[]).map(function(q){return q.replace(/<[^>]+>/g,' ');}).join(' ');
    const qTab=/قرص|كبسول|أقراص|tablet|capsul/i.test(qtxt);
    if(!doseTab.test(body) && !qTab) return html;
    const unit=/(\d+(?:[.,]\d+)?(?:\s*[–-]\s*\d+(?:[.,]\d+)?)?)\s*(مجم|ميكروجرام|ميكروجرامات|جم|وحدة دولية|وحدة|mg|mcg|microgram|micrograms|\biu\b)/i;
    if(!unit.test(body)){
      return dsUnderReviewCard(row,'المرجع المتاح بيوصف الجرعة بعدد الأقراص/الكبسولات بس من غير رقم بالوحدة الدوائية — محتاج مصدر فيه جرعة بالمجم تناسب الشكل السائل.','');
    }
    // قرار سعيد 01:57: شكل الصنف مختلف عن شكل المصدر ⇒ تحت المراجعة، مش سطر توضيحي
    return dsUnderReviewCard(row,'المرجع المتاح بيوصف الجرعة لأقراص/كبسولات، والصنف ده شكل سائل — مفيش جرعة موثقة تناسب شكله. راجع النشرة.',null);
  }catch(e){ return html; }
}
const _dsResultHtmlCore=dsResultHtml;
window.DS_DUP=null;
function dsDupKeyOf(en,form,strength){
  const n=v=>String(v==null?'':v).toLowerCase().replace(/\s+/g,' ').trim();
  return n(en)+'|'+n(form)+'|'+n(strength);
}
function dsActKey(act){
  try{
    let a=String(act==null?'':act).toLowerCase().replace(/\s+/g,' ').trim();
    if(!a) return '';
    const TYPO={'fucidic acid':'fusidic acid','fucidic':'fusidic acid','framycetine':'framycetin','esculoside':'aesculin','iodochlorhydroxyquin':'clioquinol','clioquinol (iodochlorhydroxyquin)':'clioquinol'};
    const toks=a.split(/[+,]/).map(x=>x.replace(/\s*\d+(?:[.,]\d+)?\s*%/g,'').replace(/\s+/g,' ').trim()).filter(Boolean)
      .map(x=>TYPO[x]||x.replace(/\s*\(.*\)$/,'').trim());
    const uniq=[...new Set(toks)].sort();
    return uniq.join('+');
  }catch(e){ return String(act==null?'':act).toLowerCase(); }
}
function dsDupMap(){
  if(window.DS_DUP) return window.DS_DUP;
  const out={unify:new Map(),conflict:new Set(),keys:0};
  try{
    const rows=(window.DRUGS_DATA&&window.DRUGS_DATA.rows||[]).concat(window.DRUGS_EXTRA||[]);
    const m=new Map();
    for(let i=0;i<rows.length;i++){const r=rows[i]; if(!r) continue;
      const key=dsDupKeyOf(r[0],r[4],r[5]);
      const raw=String(r[3]==null?'':r[3]).toLowerCase().replace(/\s+/g,' ').trim();
      const nrm=dsActKey(r[3]);
      let e=m.get(key); if(!e){e={n:0,acts:new Set(),norms:new Set(),cnt:new Map()}; m.set(key,e);}
      e.n++; if(raw){ e.acts.add(raw); e.norms.add(nrm); e.cnt.set(raw,(e.cnt.get(raw)||0)+1); }
    }
    for(const [key,e] of m){ if(e.n<2) continue; out.keys++;
      if(e.norms.size===1){
        let best='',bn=-1; for(const [raw,c] of e.cnt){ if(c>bn){bn=c;best=raw;} }
        out.unify.set(key,best);
      } else if(e.norms.size>1) out.conflict.add(key);
    }
  }catch(e){}
  window.DS_DUP=out; return out;
}

function dsActiveDisplay(row){
  try{ if(!row) return '';
    const D=dsDupMap(); const key=dsDupKeyOf(row.en,row.form,row.strength);
    if(D.unify.has(key)) return D.unify.get(key);
  }catch(e){}
  return String(row.activeRaw||row.active||'');
}
window.DS_ST_FIX={
  // تصحيح بيانات: حجم علبة متسجل في خانة التركيز (بلاغ QA 21 ديسمبر)
  'omnitaxime 500ml/1vial 5ml س ق':'500mg'
};

// ===== تصحيح الشكل من الاسم نفسه (نسختنا بس — مش داتا المصدر) =====
// بيتفعّل بس لما الاسم فيه دليل واحد قاطع على الشكل، ويخالف الشكل المسجّل.
window.DS_FORM_FAM=window.DS_FORM_FAM||{ 'بخاخ':'بخاخ','بخاخ استنشاق':'بخاخ','سبراي':'بخاخ','لوشن':'لوشن','شامبو':'شامبو','صابون':'صابون','لاصق':'لاصق','فوار':'فوار','قلم/سرنجة معبأة':'قلم/سرنجة معبأة','قطرة':'قطرة','نقط':'قطرة','أمبول':'أمبول','أمبولات':'أمبول','فيال':'فيال','محلول':'محلول','كبسولات':'كبسولات','كريم':'كريم','مرهم':'مرهم','جل':'جل','أكياس':'أكياس','أقراص':'أقراص','لبوس':'لبوس','شراب':'شراب','معلق':'معلق','بودرة':'بودرة','شامبو':'شامبو','لوشن':'لوشن' };
function dsFormFixName(en){
  var nm=String(en||''); var found=[];
  var add=function(f){ if(found.indexOf(f)<0) found.push(f); };
  if(/\bvials?\b|فيال/i.test(nm)) add('فيال');
  if(/\bampoules?\b|\bamps?\b|أمبول/i.test(nm)) add('أمبول');
  if(/\brubber cap\b|\bpolypropylene bag\b|\bi\.v\.?\s*bag\b|\binfusion bag\b/i.test(nm)) add('محلول');
  if(/\bsachets?\b|\bsach\b|أكياس|ساشيه/i.test(nm)) add('أكياس');
  if(/\boint\.?\b|\bointment\b|مرهم/i.test(nm)) add('مرهم');
  if(/\bgel\b/i.test(nm)) add('جل');
  if(/\bemulgel\b|إيمولجل/i.test(nm)) add('جل');
  if(/\bcream\b|كريم/i.test(nm)) add('كريم');
  if(/\bdrops?\b|قطرة|نقط/i.test(nm)) add('قطرة');
  if(/\bsyrup\b|\bsyr\b|شراب/i.test(nm)) add('شراب');
  if(/\bsusp(ension)?\b|معلق/i.test(nm)) add('معلق');
  if(/\bsupp(ositor(y|ies))?\b|لبوس/i.test(nm)) add('لبوس');
  if(/\btablets?\b|\btabs?\b|أقراص/i.test(nm)) add('أقراص');
  if(/\bcapsules?\b|\bcaps\b|كبسول/i.test(nm)) add('كبسولات');
  if(/\binhaler\b|بخاخ/i.test(nm)) add('بخاخ');
  if(/\bspray\b|سبراي/i.test(nm)) add('بخاخ');
  if(/\bi\.v\.?\s*inf|\binfusion\b|\binf\.\b/i.test(nm)) add('محلول');
  if(/\bsolution\b|\bsoln\b|\bsol\.\b|محلول/i.test(nm)) add('محلول');
  if(/\blotion\b|لوشن/i.test(nm)) add('لوشن');
  if(/\bshampoo\b|شامبو/i.test(nm)) add('شامبو');
  if(/\bpatch\b|لاصق/i.test(nm)) add('لاصق');
  if(/\beffervescent\b|فوار/i.test(nm)) add('فوار');
  if(/\bpowder\b|بودرة|مسحوق/i.test(nm)) add('بودرة');
  if(/\b(pen|pens|kwikpen|solostar|flextouch|cartridge|syringe|autoinjector)\b|قلم|سرنجة/i.test(nm)) add('قلم/سرنجة معبأة');
  if(found.length!==1) return '';
  return found[0];
}

// ===== استخراج التركيز من الاسم — بس لما يكون عدد + وحدة صريحة، ومش نفس حجم العبوة =====
function dsStrengthFromName(row){
  try{
    const raw=String((row&&(row.strength||row.st))||'').toLowerCase().replace(/\s+/g,'');
    if(/\d+(?:[.,]\d+)?(?:mg\/ml|mcg\/ml|mg\/5ml|mg|mcg|µg|ug|gm|g|iu|i\.u|units?|%|meq|mmol)/.test(raw)) return '';
    const nm=String((row&&row.en)||'').replace(/\.\//g,'%').replace(/\s+/g,' ');
    const m=nm.match(/(\d+(?:[.,]\d+)?)\s*(mg\/ml|mcg\/ml|mg\/5\s?ml|mg|mcg|µg|ug|gm|g|iu|i\.u|units?|%)/i);
    if(!m) return '';
    const tok=(m[1]+m[2]).toLowerCase().replace(/\s+/g,'');
    if(!/\d/.test(tok)) return '';
    if(tok===raw) return '';
    return tok;
  }catch(e){ return ''; }
}
function dsNormRow(row){ if(!row) return row; const c={}; for(const k in row) c[k]=row[k];
  c.activeRaw=String(row.active==null?'':row.active);
  c.active=String(row.active==null?'':row.active).toLowerCase().replace(/\s+/g,' ').trim();
  c.en=String(row.en==null?'':row.en).replace(/\s+/g,' ').trim();
  c.form=String(row.form==null?'':row.form).replace(/\s+/g,' ').trim();
  try{ var _ff=dsFormFixName(c.en); var _rf=c.form;
    // محلول من الاسم مايغلبش شكل سايل مسجّل بالفعل (شراب/معلق/قطرة/أكياس/أمبول/فيال)
    if(_ff==='محلول' && ['شراب','معلق','قطرة','نقط','أكياس','أمبول','أمبولات','فيال'].indexOf(_rf)>=0){ _ff=''; }
    if(_ff && _ff!==(window.DS_FORM_FAM[c.form]||c.form)){ c.form=_ff; c.__formFixed=true; } }catch(e){}
  c.strength=String(row.strength==null?'':row.strength).replace(/\s+/g,' ').trim();
  try{ const _fx=(window.DS_ST_FIX||{})[String(c.en||'').toLowerCase().trim()]; if(_fx) c.strength=_fx; }catch(e){}
  try{ const _ax=(window.DS_ACT_FIX||{})[String(c.en||'').toLowerCase().trim()]; if(_ax) c.active=String(_ax).toLowerCase(); }catch(e){}
  try{ if(!c.strength){ const _dn=dsStrengthFromName(c); if(_dn){ c.strength=_dn; c.__stFromName=true; } } }catch(e){}
  try{ const D=dsDupMap(); const key=dsDupKeyOf(c.en,c.form,c.strength);
    if(D.conflict.has(key)) c.__dupConflict=true;
    else if(D.unify.has(key)) c.active=D.unify.get(key);
  }catch(e){}
  return c; }

// ===== باراسيتامول لبوس — كارت لكل تركيز بمصدره =====
window.DS_PARA_SUPP={
 '125':{title:'باراسيتامول لبوس 125 مجم — خافض حرارة ومسكن (أطفال 1–5 سنين)',
  big:'لبوسة واحدة كل 4–6 ساعات — والعدد بيزيد مع السن',
  sub:'الفئات تحت مختلفة في عدد اللبوسات، فخُد الرقم من صف السن الصح · أقصى 4 جرعات في 24 ساعة · ممنوع تفكيك اللبوسة · مش أكتر من 3 أيام من غير استشارة · ماتجمعش مع أي حاجة تانية فيها باراسيتامول',
  rows:[['من 1 لـ3 سنين','لبوسة واحدة كل 4–6 ساعات'],['من 4 لـ5 سنين','لبوسة أو لبوسيتين كل 4–6 ساعات']],
  q:'Children aged 1 to 5 years: 1 to 3 years: 1 suppository every 4 to 6 hours. 4 to 5 years: 1-2 suppositories every 4 to 6 hours. These doses may be repeated up to a maximum of 4 times in 24 hours. The dose should not be repeated more frequently than every 4 hours.',
  q2:'Only whole suppositories should be administered – do not break the suppository before administration.',
  src:'SmPC — Paraserts 125 mg Suppositories — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/8079/smpc'},
 '300':{title:'باراسيتامول لبوس 300 مجم — خافض حرارة ومسكن (أطفال 4–9 سنين)',
  big:'لبوسة واحدة (300 مجم) كل 6 ساعات',
  sub:'من 15 لـ24 كجم (حوالي 4–9 سنين) · أقصى 4 لبوسات في 24 ساعة · ممنوع تفكيك اللبوسة · ممنوع أكتر من 3 أيام من غير استشارة · ماتجمعش مع أي حاجة تانية فيها باراسيتامول',
  q:'In children, it is imperative to respect the dosages defined according to the child\'s weight and therefore to choose an appropriate presentation. The recommended daily dose of paracetamol is approximately 60 mg/kg/day, divided into 4 doses, or approximately 15 mg/kg every 6 hours. Due to the risk of local toxicity, the administration of a suppository is not recommended more than 4 times per day.',
  q2:'| 15kg - 24kg (4 to years old) | 300 mg (1 suppository) | 6 hours |',
  src:'SmPC — Efferalgan 300 mg suppository — Rwanda FDA (مرجع دولي)',url:'https://rwandafda.gov.rw/wp-content/uploads/2024/10/Efferalgan_300_Suppository_Paracetamol_300_mg_SmPC.pdf'},
 '500':{title:'باراسيتامول لبوس 500 مجم — خافض حرارة ومسكن',
  big:'لبوسة واحدة كل 4–6 ساعات — والعدد بيزيد مع السن والوزن',
  sub:'الفئات تحت مختلفة في عدد اللبوسات، فخُد الرقم من صف السن/الوزن الصح · ممنوع تفكيك اللبوسة · مش أكتر من 3 أيام من غير استشارة · ماتجمعش مع أي حاجة تانية فيها باراسيتامول',
  rows:[['10–12 سنة (30–40 كجم)','لبوسة واحدة كل 4–6 ساعات — أقصى 4 لبوسات في 24 ساعة'],['12 سنة وأكثر والكبار','لبوسة أو لبوسيتين كل 4–6 ساعات — أقصى 8 لبوسات في 24 ساعة']],
  minKg:30,
  q:'Children 10 years – 12 years (30 – 40 kg): 1 suppository every 4 to 6 hours up to a maximum of 4 suppositories in 24 hours. Adults + Children 12 years and over: 1 -2 suppositories every 4 to 6 hours up to a maximum of 8 suppositories in 24 hours.',
  q2:'Only whole suppositories should be administered – do not break the suppository before administration.',
  src:'SmPC — Paracetamol 500 mg Suppositories — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/8076/smpc'}};
function dsParaSuppHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().trim();
  if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  if(!/(^|[^a-z])(paracetamol|acetaminophen)([^a-z]|$)/.test(a)) return '';
  if(a.length>30) return '';
  const nm=String(row&&row.form||'')+' '+String(row&&row.en||'')+' '+String(row&&row.strength||'');
  if(!/لبوس|تحاميل|suppositor/i.test(nm)) return '';
  const st=String(row&&row.strength||'')+' '+String(row&&row.en||'');
  const m=st.match(/(\d{2,3})\s*(?:mg|مجم)/i);
  const mg=m?String(parseFloat(m[1])):'' ;
  const D=(mg&&window.DS_PARA_SUPP[mg])?window.DS_PARA_SUPP[mg]:null;
  if(!D) return '';
  const rows=(D.rows||[]).map(r=>`<div class="dg-kv"><span>${esc(r[0])}</span><b style="unicode-bidi:isolate;">${esc(r[1])}</b></div>`).join('');
  let kgWarn='';
  let needW=false;
  try{
   const w=(typeof dsWeight==='function')?dsWeight():null;
   if(!w || !w.kg || w.est) needW=true;
   else if(D.minKg && w.kg < D.minKg){ kgWarn='<div class="ds-hint" style="color:#B8443A;font-weight:800;margin-top:6px;">الوزن المدخل '+esc(String(w.kg))+' كجم أقل من '+D.minKg+' كجم — لبوس '+mg+' مجم مش مناسب للوزن ده، استخدم تركيز أصغر (راجع النشرة).</div>'; }
  }catch(e){ needW=true; }
  if(needW){
   return `<!--DSF--><div class="ds-dose-big" style="font-size:17px;">${esc(D.title)}</div>
  <div class="ds-dose-big">اكتب الوزن — الجرعة بتتحدد بالوزن</div>
  <div class="ds-dose-sub">لبوس ${esc(mg)} مجم بيتحدد بعدد اللبوسات حسب وزن الطفل، والسن لوحده مش كفاية. اكتب الوزن بالكيلوجرام في الخانة فوق وهتظهر الجرعة الصح.</div>
  <div class="ds-src">${esc(D.src)} · <a href="${esc(D.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
  }
  return `<!--DSF--><div class="ds-dose-big" style="font-size:17px;">${esc(D.title)}</div>
  <div class="ds-dose-big">${esc(D.big)}</div>
  <div class="ds-dose-sub">${esc(D.sub)}</div>
  ${rows}${kgWarn}
  <div class="ds-quote" style="margin-top:8px;">${esc(D.q)}</div>
  ${D.q2?`<div class="ds-quote">${esc(D.q2)}</div>`:''}
  <div class="ds-src">${esc(D.src)} · <a href="${esc(D.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('الكارت ده للبوس باراسيتامول بتركيز '+mg+' مجم بس. أي تركيز تاني ليه جدول تاني — راجع النشرة.')}</div>`;
 }catch(e){ return ''; }
}
// ===== بريجابالين (كبسولات / محلول فموي) — كارت ألم الأعصاب للكبار =====
window.DS_PREGAB={
 q:'Pregabalin treatment can be started at a dose of 150 mg per day given as two or three divided doses. Based on individual patient response and tolerability, the dose may be increased to 300 mg per day after an interval of 3 to 7 days, and if needed, to a maximum dose of 600 mg per day after an additional 7-day interval.',
 q2:'Pregabalin is eliminated from the systemic circulation primarily by renal excretion as unchanged drug. As pregabalin clearance is directly proportional to creatinine clearance (see section 5.2), dose reduction in patients with compromised renal function must be individualised according to creatinine clearance (CLcr)',
 src:'نشرة Lyrica (بريجابالين) — Viatris Egypt (مصر)',
 url:'https://www.viatrisconnect-eg.com/-/media/Project/Common/ViatrisConnectEG/Viatris-Medicine/PDF/LYRICA.crdownload?hash=5DCCADF98B09469D523CD4A25738AF38&rev=9d6c2da9e9bd47fcbbd262a9ac68f353'};
function dsPregabalinHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().trim();
  if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  if(!/(^|[^a-z])pregabalin([^a-z]|$)/.test(a)) return '';
  if(a.length>26) return '';
  const form=String(row&&row.form||''), nm=String(row&&row.en||'')+' '+String(row&&row.ar||'')+' '+form+' '+String(row&&row.strength||'');
  const solid=/كبسول|كپسول|capsul|\bcap\b|caps?\s*\d|\btab\b|tablet|أقراص|اقراص|\bقرص\b/i.test(nm);
  const liquid=/شراب|معلق|محلول فموي|oral\s*sol|syrup|susp/i.test(nm);
  if(!solid&&!liquid) return '';
  const C=window.DS_PREGAB;
  const st=String(row&&row.strength||'')+' '+String(row&&row.en||'');
  const U=(solid && !/كبسول|كپسول|capsul|\bcap\b|caps?\s*\d/i.test(nm))?'قرص':'كبسولة';
  const UD=(U==='قرص')?'القرص':'الكبسولة';
  const PU=(U==='قرص')?'أقراص':'كبسولات';
  const cnt=(n)=>(n>=3?PU:U);
  const head=`<!--DSF--><div class="ds-dose-big" style="font-size:17px;">بريجابالين — ألم الأعصاب (كبار) — ${esc(liquid?'محلول/شراب':(U==='قرص'?'أقراص':'كبسولات'))}</div>`;
  const tail=`  <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
  <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-ref" style="font-size:11px;">مرجع دولي للمقارنة: SmPC Lyrica — <a href="https://www.medicines.org.uk/emc/product/10302/smpc" target="_blank" rel="noopener">emc, UK</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('الجرعة لازم تتقلل لو وظائف الكلى ضعيفة — التعديل بيكون حسب تصفية الكرياتينين (نفس النشرة):')}</div>
  <div class="ds-quote">${esc(C.q2)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc('ممنوع الوقوف المفاجئ: التوقف تدريجي على أسبوع على الأقل لو الجرعة 150–300 مجم/يوم، و3 أسابيع لو 600 مجم/يوم. الكارت ده لجدول ألم الأعصاب؛ الصرع والقلق لهم جداول زيادة مختلفة — راجع النشرة.')}</div>`;
  if(liquid){
   let conc=0;
   let m=st.match(/(\d{2,3})\s*(?:mg|مجم)\s*\/\s*(\d(?:\.\d)?)\s*(?:ml|مل)/i); if(m) conc=parseFloat(m[1])/parseFloat(m[2]);
   if(!conc){ m=st.match(/(\d{2,3})\s*(?:mg|مجم)\s*\/\s*ml/i); if(m) conc=parseFloat(m[1]); }
   if(!conc) return dsUnderReviewCard(row,'تركيز الشراب/المحلول مش مسجل بشكل واضح (مجم/مل) — محتاج التركيز من العلبة قبل حساب المل.','');
   const ml=(x)=>Math.round((x/conc)*100)/100;
   const lo=ml(150), hi=ml(600);
   return `${head}
  <div class="ds-dose-big">${esc(String(lo))} مل في اليوم (150 مجم)</div>
  <div class="ds-dose-sub">${esc(String(ml(75)))} مل مرتين يوميًا · تزيد لـ${esc(String(ml(300)))} مل (300 مجم) بعد 3–7 أيام · أقصى ${esc(String(hi))} مل (600 مجم) في اليوم — المل محسوب على تركيز الصنف ده (${esc(String(conc))} مجم/مل) · محسوب</div>
${tail}`;
  }
  const mgm=st.match(/(\d{2,3})\s*(?:mg|مجم)/i);
  const mg=mgm?parseFloat(mgm[1]):0;
  if(!mg) return dsUnderReviewCard(row,'تركيز الكبسولة مش مسجل بشكل واضح (مجم) — محتاج التركيز من العلبة.','');
  const nS=150/mg, nM=600/mg;
  const whole=(Math.abs(nS-Math.round(nS))<0.001)&&nS>=1;
  const big=whole?`${Math.round(nS)} ${cnt(Math.round(nS))} في اليوم (150 مجم/يوم)`:'150 مجم في اليوم';
  const sub=whole
    ?`مقسمة على جرعتين (كل 12 ساعة) أو 3 جرعات · تزيد لـ300 مجم/يوم بعد 3–7 أيام · أقصى 600 مجم/يوم = ${Math.round(nM)} ${cnt(Math.round(nM))} — عدد الوحدات محسوب على تركيز ${UD} (${esc(String(mg))} مجم)`
    :`مقسمة على جرعتين أو 3 جرعات · تزيد لـ300 مجم/يوم بعد 3–7 أيام · أقصى 600 مجم/يوم — ${UD} دي تركيزها أعلى من جرعة البداية، فمحتاج تركيز أصغر (زي 75 أو 50 مجم) للبداية؛ عشان كده العدد بالوحدات مش محسوب`;
  return `${head}
  <div class="ds-dose-big">${esc(big)}</div>
  <div class="ds-dose-sub">${esc(sub)}</div>
${tail}`;
 }catch(e){ return ''; }
}

// ===== بريجابالين — الصرع (إضافة للعلاج) — أطفال (ملصق FDA) =====
window.DS_PREGAB_CHILD={
 q:'The recommended dosages for adults and pediatric patients 1 month of age and older are included in Table 1. Administer the total daily dosage orally in two or three divided doses as indicated in Table 1. In pediatric patients, the recommended dosing regimen is dependent upon body weight. Based on clinical response and tolerability, dosage may be increased, approximately weekly.',
 rows:[["Age and Body Weight","Recommended Initial Dosage","Recommended Maximum Dosage","Frequency of Administration"],
  ["Pediatric patients weighing 30 kg or more","2.5 mg/kg/day","10 mg/kg/day (not to exceed 600 mg/day)","2 or 3 divided doses"],
  ["Pediatric patients weighing less than 30 kg","3.5 mg/kg/day","14 mg/kg/day","1 month to less than 4 years of age: 3 divided doses 4 years of age and older: 2 or 3 divided doses"]],
 src:'ملصق LYRICA (بريجابالين) كبسولات/محلول — DailyMed / FDA',
 url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d4734e7d-5079-455e-8ff5-8f4539c998a9'};
function dsPregabalinChildHtml(row){
 try{
  if(typeof DS==='undefined'||DS.mode!=='child') return '';
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  if(!/(^|[^a-z])pregabalin([^a-z]|$)/.test(a)) return '';
  const nm=String(row&&row.en||'')+' '+String(row&&row.ar||'')+' '+String(row&&row.form||'');
  const solid=/كبسول|كپسول|capsul|\bcap\b|caps?\s*\d/i.test(nm);
  const liquid=/شراب|معلق|محلول فموي|oral\s*sol|syrup|susp/i.test(nm);
  if(!solid&&!liquid) return '';
  const C=window.DS_PREGAB_CHILD;
  const tbl=`<table class="ds-tbl" style="width:100%;border-collapse:collapse;font-size:12px;margin-top:6px;"><tr>${C.rows[0].map(c=>`<th style="border:1px solid #e5e7eb;padding:4px;text-align:start;background:#f8fafc;">${esc(c)}</th>`).join('')}</tr>${C.rows.slice(1).map(r=>`<tr>${r.map(c=>`<td style="border:1px solid #e5e7eb;padding:4px;">${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
  const tail=`<div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>${tbl}
  <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح الملصق</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('النشرة الأوروبية (EMA) بتقول مفيش توصية بجرعة تحت 18 سنة — الكارت ده من ملصق FDA اللي فيه جرعة أطفال بالوزن من عمر شهر.')}</div>`;
  const head=`<!--DSC--><div class="ds-dose-big" style="font-size:17px;">بريجابالين — الصرع (إضافة للعلاج) — أطفال</div>`;
  const w=(typeof dsWeight==='function')?dsWeight():null;
  if(!w||!w.kg||w.est){
   return `${head}
  <div class="ds-dose-big">اكتب الوزن — الجرعة بتتحدد بالوزن</div>
  <div class="ds-dose-sub">${esc('جرعة بريجابالين في الأطفال بتتحسب بالوزن (مجم/كجم)، والسن لوحده مش كفاية. اكتب الوزن بالكيلوجرام في الخانة فوق وهتظهر الجرعة.')}</div>
  ${tail}`;
  }
  const kg=w.kg, hi=(kg>=30), init=(hi?2.5:3.5), mx=(hi?10:14);
  const r1=(x)=>Math.round(x*10)/10;
  const iMg=r1(init*kg), mMg=(hi?Math.min(r1(mx*kg),600):r1(mx*kg));
  let mgm=String(row&&row.strength||'')+' '+String(row&&row.en||'');
  const mm=mgm.match(/(\d{2,3})\s*(?:mg|مجم)/i); const cap=mm?parseFloat(mm[1]):0;
  const cnt=(x)=>(cap>0&&Math.abs(x/cap-Math.round(x/cap))<0.001)?` = ${Math.round(x/cap)} ${Math.round(x/cap)>=3?'كبسولات':'كبسولة'} من تركيز ${String(cap)} مجم`:'';
  const capNote=hi
    ?'الملصق بيحدد للوزن 30 كجم وأكثر: بداية 2.5 مجم/كجم/يوم وأقصى 10 مجم/كجم/يوم وبسقف «not to exceed 600 mg/day».'
    :'الملصق بيحدد للوزن أقل من 30 كجم: بداية 3.5 مجم/كجم/يوم وأقصى 14 مجم/كجم/يوم.';
  if(liquid){
   let conc=0;
   const stc=String(row&&row.strength||'')+' '+String(row&&row.en||'');
   let m1=stc.match(/(\d{2,3})\s*(?:mg|مجم)\s*\/\s*(\d(?:\.\d)?)\s*(?:ml|مل)/i);
   if(m1) conc=parseFloat(m1[1])/parseFloat(m1[2]);
   if(!conc){ const m2=stc.match(/(\d{2,3})\s*(?:mg|مجم)\s*\/\s*ml/i); if(m2) conc=parseFloat(m2[1]); }
   if(!conc) return '';
   const ml=(x)=>Math.round((x/conc)*100)/100;
   return `${head}
  <div class="ds-dose-big">${esc(String(ml(iMg)))} مل في اليوم كبداية (${esc(String(iMg))} مجم)</div>
  <div class="ds-dose-sub">${esc('مقسمة على جرعتين أو 3 جرعات · تزيد تدريجيًا (تقريبًا كل أسبوع) لحد أقصى '+String(ml(mMg))+' مل في اليوم ('+String(mMg)+' مجم) · المل محسوب على تركيز '+String(conc)+' مجم/مل · محسوب على وزن '+String(kg)+' كجم')}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(capNote)}</div>
  ${tail}`;
  }
  return `${head}
  <div class="ds-dose-big">${esc(String(iMg))} مجم في اليوم كبداية${esc(cnt(iMg))}</div>
  <div class="ds-dose-sub">${esc('مقسمة على جرعتين أو 3 جرعات · تزيد تدريجيًا (تقريبًا كل أسبوع) لحد أقصى '+String(mMg)+' مجم/يوم'+cnt(mMg)+' = '+String(mx)+' مجم/كجم/يوم · محسوب على وزن '+String(kg)+' كجم')}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(capNote)}</div>
  ${tail}`;
 }catch(e){ return ''; }
}

// ===== باراسيتامول سائل (شراب/معلق/نقط) — كارت محسوب على تركيز الصنف =====
window.DS_PARA_LIQ={
 q:'| Child\u0027s Age | How Much | How often (in 24 hours) |\n| 3 – 6 months | One 2.5 mL spoonful (small end) | 4 times |\n| 6 – 24 months | One 5 mL spoonful (large end) | 4 times |\n| 2 – 4 years | One 5.0 mL spoonful (large end) and one 2.5 mL spoonful (small end) | 4 times |\n| 4 – 8 years | Two 5 mL spoonfuls (large end) | 4 times |\n| 8 – 10 years | Three 5 mL spoonfuls (large end) | 4 times |\n| 10 - 12 years | Four 5 mL spoonfuls (large end) | 4 times |\n• Do not give more than 4 doses in any 24 hour period • Leave at least 4 hours between doses • Do not give this medicine to your child for more than 3 days without speaking to your doctor or pharmacist',
 rows:[["Child's Age","How Much","How often (in 24 hours)"],["3 – 6 months","One 2.5 mL spoonful (small end)","4 times"],["6 – 24 months","One 5 mL spoonful (large end)","4 times"],["2 – 4 years","One 5.0 mL spoonful (large end) and one 2.5 mL spoonful (small end)","4 times"],["4 – 8 years","Two 5 mL spoonfuls (large end)","4 times"],["8 – 10 years","Three 5 mL spoonfuls (large end)","4 times"],["10 - 12 years","Four 5 mL spoonfuls (large end)","4 times"]], bullets:["Do not give more than 4 doses in any 24 hour period","Leave at least 4 hours between doses","Do not give this medicine to your child for more than 3 days without speaking to your doctor or pharmacist"], src:'SmPC — Paracetamol 120 mg/5 ml Oral Suspension — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/6693/smpc'};
// تراكيز مسجّلة في نسختنا من الكتالوج من مصدر الشركة المصنعة (اسم الصنف → مجم/مل)
window.DS_CONC_FIX={
 'panadol baby infant suspension':{conc:24,src:'موقع Panadol الرسمي (GSK — الشرق الأوسط): 24 mg/mL Paracetamol',url:'https://www.panadol.com/en-me/childrens-products/panadol-baby-infant-2-months/'}
};
function dsConcFix(row){
 try{
  const k=String(row&&row.en||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(window.DS_CONC_FIX[k]) return window.DS_CONC_FIX[k];
  for(const key in window.DS_CONC_FIX){ if(k.indexOf(key)>=0) return window.DS_CONC_FIX[key]; }
  return null;
 }catch(e){ return null; }
}
function dsParaLiquidHtml(row){
 try{
  const a=String(row&&row.active||'').toLowerCase();
  if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  if(!/(^|[^a-z])(paracetamol|acetaminophen)([^a-z]|$)/.test(a)) return '';
  if(a.length>30) return '';
  const form=String(row&&row.form||''), nm=String(row&&row.en||'')+' '+String(row&&row.ar||'')+' '+form+' '+String(row&&row.strength||'');
  const liquid=/شراب|معلق|نقط|syrup|susp|drops|oral sol/i.test(nm);
  if(!liquid) return '';
  const st=String(row&&row.strength||'')+' '+String(row&&row.en||'');
  let conc=0;
  let m=st.match(/(\d{2,3})\s*(?:mg|مجم)\s*\/\s*(\d(?:\.\d)?)\s*(?:ml|مل)/i);
  if(m){ conc=parseFloat(m[1])/parseFloat(m[2]); }
  if(!conc){ m=st.match(/(\d{2,3})\s*(?:mg|مجم)\s*\/\s*ml/i); if(m) conc=parseFloat(m[1]); }
  if(!conc){ m=st.match(/(\d+(?:\.\d+)?)\s*g\s*\/\s*100\s*ml/i); if(m) conc=parseFloat(m[1])*10; }
  if(!conc){ m=st.match(/(\d{2,3})\s*(?:mg|مجم)/i); if(m && /drops|نقط/i.test(nm)) conc=parseFloat(m[1]); }
  let _cf=null; try{ _cf=(typeof dsConcFix==='function')?dsConcFix(row):null; }catch(e){}
  if(_cf && _cf.conc>0) conc=_cf.conc;
  if(!conc) return dsUnderReviewCard(row,'تركيز الشراب مش مسجل بشكل واضح (مجم/مل) — محتاج التركيز من العلبة قبل حساب المل.','');
  const ml=(mg)=>Math.round((mg/conc)*10)/10;
  const C=window.DS_PARA_LIQ;
  const bands=[[60,'3–6 شهور'],[120,'6–24 شهر'],[180,'2–4 سنين'],[240,'4–8 سنين'],[360,'8–10 سنين'],[480,'10–12 سنة']];
  const child=bands.map(b=>`<div class="dg-kv"><span>${esc(b[1])}</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(String(ml(b[0])))} مل (${esc(String(b[0]))} مجم)</b></div>`).join('');
  const isChild=(typeof DS!=='undefined' && DS.mode==='child');
  if(isChild){
   return `<!--DSF--><style>.ds-quote td,.ds-quote th{border:1px solid #cfd8d4;padding:3px 5px;text-align:left;}</style><div class="ds-dose-big" style="font-size:17px;">باراسيتامول شراب/نقط للأطفال — خافض حرارة ومسكن</div>
  <div class="ds-dose-big">من 3 شهور لـ12 سنة: جرعة واحدة كل 4–6 ساعات — وأقصى 4 جرعات في 24 ساعة</div>
  <div class="ds-dose-sub">المل محسوب على تركيز الصنف ده (${esc(String(conc))} مجم/مل) — مش منقول من نشرة تركيز تاني</div>
  ${(typeof dsConcFix==='function'&&dsConcFix(row))?`<div class="ds-ref" style="font-size:11px;">التركيز مسجّل في الكتالوج من: ${esc(dsConcFix(row).src)} · <a href="${esc(dsConcFix(row).url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`:''}
  ${child}
  <div class="ds-quote" style="margin-top:8px;">
   <div style="margin-bottom:4px;">جدول المصدر — زي ما هو:</div>
   <table dir="ltr" style="width:100%;border-collapse:collapse;font-size:11.5px;unicode-bidi:isolate;">
    ${C.rows.map((r,ri)=>`<tr>${r.map(c=>`<t${ri?'d':'h'}>${esc(c)}</t${ri?'d':'h'}>`).join('')}</tr>`).join('')}
   </table>
   ${C.bullets.map(b=>`<div dir="ltr" style="margin-top:3px;text-align:left;unicode-bidi:isolate;">• ${esc(b)}</div>`).join('')}
  </div>
  <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  ${(Math.abs(conc-24)>0.01)?`<div class="ds-hint" style="margin-top:4px;">${esc('مليترات جدول المصدر دي لمنتج 120 مجم/5 مل (24 مجم/مل) — العمود اللي فوق محسوب على تركيز الصنف ده ('+String(conc)+' مجم/مل).')}</div>`:''}
  <div class="ds-hint" style="margin-top:6px;">${esc('ممنوع لأقل من شهرين. من 2 لـ3 شهور: 2.5 مل (60 مجم) بشرط الوزن أكتر من 4 كجم والولادة بعد 37 أسبوع، وبحد أقصى جرعتين وبعدها لازم طبيب. سيب 4 ساعات على الأقل بين الجرعات، وماتديش أكتر من 3 أيام من غير استشارة، وماتجمعش مع أي حاجة تانية فيها باراسيتامول.')}</div>`;
  }
  if(Math.abs(conc-50)>0.01){
    return `<!--DSF--><div class="ds-dose-big" style="font-size:17px;">باراسيتامول شراب/نقط (كبار) — خافض حرارة ومسكن</div>
  <div class="empty-state" style="font-weight:700;">تحت المراجعة</div>
  <div class="ds-hint">نشرة الشكل السائل المتاحة بنفس التركيز (${esc(String(conc))} مجم/مل) بتغطي الأطفال بس، ومفيش نشرة شراب/معلق بنفس التركيز فيها جرعة كبار موثقة. مفيش رقم بيتعرض لحد ما نلاقي مصدر كبار بنفس الشكل والتركيز.</div>
  <div class="ds-ref">ممنوع نستشهد بنشرة أقراص على شكل سائل.</div>`;
  }
  const lo=ml(500), hi=ml(1000), cap=ml(4000);
  return `<!--DSF--><div class="ds-dose-big" style="font-size:17px;">باراسيتامول شراب/نقط (كبار) — خافض حرارة ومسكن</div>
  <div class="ds-dose-big">${esc(String(lo))}–${esc(String(hi))} مل (500–1000 مجم) كل 4–6 ساعات — وأقصى ${esc(String(cap))} مل (4000 مجم) في 24 ساعة</div>
  <div class="ds-dose-sub">المل محسوب على تركيز الصنف ده (${esc(String(conc))} مجم/مل) — محسوب</div>
  <div class="ds-quote" style="margin-top:8px;">${(Math.abs(conc-50)<0.01)? 'Adults and children over 16 years: Two - four 5mL spoonfuls (large end) up to 4 times a day. Do not give more than 4 doses in any 24 hour period. Leave at least 4 hours between doses.' : 'Adults: 500-1000 mg every 4-6 hours, maximum 4 g daily.'}</div>
  <div class="ds-src">${(Math.abs(conc-50)<0.01)? 'SmPC — Paracetamol 250mg/5ml Oral Suspension (emc, UK) · <a href="https://www.medicines.org.uk/emc/product/6694/smpc" target="_blank" rel="noopener">افتح المصدر</a>' : 'SmPC — Paracetamol 500 mg Tablets (emc, UK) · <a href="https://www.medicines.org.uk/emc/product/101491/smpc" target="_blank" rel="noopener">افتح المصدر</a>'}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc((Math.abs(conc-50)<0.01)? 'الجرعة بالمل من نشرة المعلق بنفس التركيز (250 مجم/5 مل). ماتجمعش مع أي منتج تاني فيه باراسيتامول.' : 'الجرعة بالمجم من نشرة أقراص 500 مجم؛ المل محسوب على تركيز الشراب ده. أقل جرعة فعالة لأقصر مدة، وماتجمعش مع أي منتج تاني فيه باراسيتامول.')}</div>`;
 }catch(e){ return ''; }
}
function dsFormFromName(r){ try{
 const s=(String(r&&r.en||'')+' '+String(r&&r.ar||'')).toLowerCase();
 if(!s.trim()) return '';
 const T=[
  [/(^|[^a-z])(eye|ear)[^a-z]{0,3}(oint|ointment)|ophth[a-z]*[^a-z]{0,3}oint|مرهم\s*(لل)?عين|مرهم عين/,'مرهم'],
  [/(^|[^a-z])(eye|ear)[^a-z]{0,3}(drop|drops|dps)|ophthiole|ophthalmic|قطرة\s*(لل)?عين|قطرة للعين|نقط عين|قطرة عين/,'نقط'],
  [/(^|[^a-z])supp(ositor(y|ies))?(^|[^a-z])|(^|[\s\-])لبوس([\s\-]|$)/,'لبوس'],
  [/(^|[^a-z])mouth\s?wash|(^|[^a-z])gargle|غسول\s*فم|غرغر/,'غسول فم'],
  [/(^|[^a-z])syrup|sirup|(^|[\s\-])شراب([\s\-]|$)|(^|[^a-z])syr\./,'شراب'],
  [/(^|[^a-z])susp(ension)?(^|[^a-z])|معلق|ساسبنسن/,'معلق'],
  [/(^|[^a-z])(drop|drops|dps)(^|[^a-z])|(^|[\s\-])نقط([\s\-]|$)|(^|[\s\-])قطرة([\s\-]|$)/,'نقط'],
  [/(^|[^a-z])cream|(^|[\s\-])كريم([\s\-]|$)|(^|[^a-z])cr\.(^|[^a-z])/,'كريم'],
  [/(^|[^a-z])ointment|(^|[^a-z])oint\.?(^|[^a-z])|(^|[\s\-])مرهم([\s\-]|$)/,'مرهم'],
  [/(^|[^a-z])emulgel(^|[^a-z])|إيمولجل/,'جل'],
  [/(^|[^a-z])quick[e]?tab|quick[e]?-tab/,'أقراص'],
  [/(^|[^a-z])depocaps?|depo-caps?/,'كبسولات'],
  [/(^|[^a-z])gel(^|[^a-z])|(^|[\s\-])جل([\s\-]|$)/,'جل'],
  [/(^|[^a-z])sachet|sachets|أكياس|اكياس|ساشيه|(^|[^a-z])saq/,'أكياس'],
  [/(^|[^a-z])(amp|ampoule|ampoules|ampoul|nebule|nebules)(^|[^a-z])|(^|[\s\-])(أمبول|امبول)/,'أمبولات'],
  [/(^|[^a-z])vial|(^|[\s\-])فيال([\s\-]|$)/,'فيال'],
  [/(^|[^a-z])(pen|pens|kwikpen|solostar|flextouch|juniorstar|novopen|cartridge|cartridges|syringe|syringes|prefilled syringe|prefilled pen|autoinjector|auto-?injector)([^a-z]|$)|(^|[\s\-])(قلم|سرنجة|سرنجه|خرطوشة|خرطوشه)/,'قلم/سرنجة معبأة'],
  [/(^|[^a-z])(tab|tabs|tablet|tablets|caplet|caplets)(^|[^a-z])|f\.c\.|(^|[\s\-])(قرص|أقراص|اقراص)([\s\-]|$)/,'أقراص'],
  [/(^|[^a-z])(cap|caps|capsule|capsules)(^|[^a-z])|(^|[\s\-])كبسول(ات)?([\s\-]|$)/,'كبسولات'],
  [/(^|[^a-z])(inhaler|evohaler|rotacap|turbuhaler|diskus)(^|[^a-z])|بخة استنشاق/,'بخاخ استنشاق'],
  [/(^|[^a-z])spray|بخاخ/,'بخاخ'],
  [/(^|[^a-z])lotion|لوشن/,'لوشن'],
  [/(^|[^a-z])shampoo|شامبو/,'شامبو'],
  [/(^|[^a-z])soap|صابون/,'صابون'],
  [/(^|[^a-z])patch|لاصق/,'لاصق'],
  [/(^|[^a-z])effervescent|فوار/,'فوار'],
  [/(^|[^a-z])powder|بودرة|مسحوق/,'بودرة'],
  [/(^|[^a-z])solution|محلول/,'محلول']
 ];
 for(const [re,f] of T){ if(re.test(s)) return f; }
 return '';
}catch(e){ return ''; }}

dsResultHtml=function(row,who){ let r=dsNormRow(row);
  if(r&&r.__dupConflict) return dsUnderReviewCard(r,'نفس الاسم والشكل والتركيز مسجّلين في الكتالوج بمواد فعالة مختلفة — محتاج تصحيح في الكتالوج قبل أي جرعة.','');
  const formBlank=!String((row&&row.form)||'').trim();
  if(r && formBlank){ const f=dsFormFromName(r); if(f){ const c={}; for(const k in r) c[k]=r[k]; c.form=f; c.__formName=true; r=c; } }
  try{ const _ps=dsParaSuppHtml(r); if(_ps) return _ps; }catch(e){}
  try{ const _pc=dsPregabalinChildHtml(r); if(_pc) return _pc; }catch(e){}
  try{ const _pg=dsPregabalinHtml(r); if(_pg) return _pg; }catch(e){}
  try{ const _pl=dsParaLiquidHtml(r); if(_pl) return _pl; }catch(e){}
  const _core=_dsResultHtmlCore(r,who); let h=(String(_core).indexOf('<!--DSF-->')>=0)?_core:dsOralFormGate(r,_core); h=dsOddFormGate(r,h);
  try{ const H=String(h||'');
   if(h && formBlank && !r.__formName && (/ds-dose-big|ds-quote/.test(H)||/\d+(?:\.\d+)?\s*(?:مجم|ميكروجرام|جم|مل|mg|mcg|ml|iu)/i.test(H.replace(/<[^>]+>/g,' ')))){
    const plainTxt=H.replace(/<[^>]+>/g,' ');
    if(plainTxt.indexOf('تحت المراجعة')<0 && plainTxt.indexOf('مش مستحضر دوائي')<0 && plainTxt.indexOf('مفيش مادة فعالة')<0 && plainTxt.indexOf('مالوش جرعة دوائية')<0){
     if(/ds-dose-big|ds-quote/.test(H)){
      h='<div class="ds-hint" style="color:#8a6d3b;font-weight:700;">الشكل الصيدلي مش مسجل في الكتالوج — مفيش رقم جرعة معروض، راجع العلبة أو سجّل الشكل.</div>';
     } else {
      h='<div class="ds-hint" style="color:#8a6d3b;font-weight:700;">الشكل الصيدلي مش مسجل في الكتالوج — راجع العلبة قبل ما تعتمد الجرعة.</div>'+h;
     }
    }
   }
  }catch(e){}
  return h; };

// ===== سالبوتامول — كارت مربوط بالشكل (SmPC: Evohaler 850 · Respirator 852 · Syrup 854 · Tablets BP) =====
window.DS_SALB={
 inh:{big:'بخة واحدة (100 ميكروجرام) عند اللزوم — ممكن تزيد لبختين. للعلاج المنتظم: بختين حتى 4 مرات يوميًا. أقصى 8 بخات في 24 ساعة',
  quote:'For the relief of acute asthma symptoms including bronchospasm, one inhalation (100 micrograms) may be administered as a single minimum starting dose. This may be increased to two inhalations if necessary. … For chronic therapy, two inhalations up to four times a day. … On-demand use of Ventolin Evohaler should not exceed 8 inhalations in any 24 hours.',
  hint:'قبل المجهود أو التعرض للمسبب: بختين قبلها بـ10–15 دقيقة. الأطفال أقل من 12 سنة: بخة واحدة (وتزيد لبختين لو محتاج).',
  src:'SmPC — Ventolin Evohaler 100 micrograms (salbutamol) — emc, UK',url:'https://www.medicines.org.uk/emc/product/850/smpc'},
 neb:{big:'2.5 مجم = 0.5 مل من محلول 5 مجم/مل، تتخفف لـ2 مل بمحلول ملح — وتزيد لـ5 مجم (1 مل). حتى 4 مرات يوميًا',
  quote:'Adults: Ventolin Respirator solution 0.5 ml (2.5 mg of salbutamol) should be diluted to a final volume of 2 ml with sterile normal saline. This may be increased to 1 ml (5 mg of salbutamol) diluted to a final volume of 2.5 ml. … Some adult patients may require higher doses of salbutamol up to 10 mg … Intermittent treatment may be repeated up to four times daily.',
  hint:'الجرعة دي من نشرة محلول 5 مجم/مل. الأمبولات الجاهزة بتركيزات تانية (زي 2.5 مجم/2.5 مل) بتتحدد على النشرة بتاعتها. الاستخدام المنزلي لحالات الربو الحادة للأطفال لازم بإشراف متخصص.',
  src:'SmPC — Ventolin Respirator Solution 5 mg/ml (salbutamol) — emc, UK',url:'https://www.medicines.org.uk/emc/product/852/smpc'},
 tab:{big:'4 مجم 3–4 مرات يوميًا — وأقصى 8 مجم للجرعة الواحدة',
  quote:'The usual effective dose is 4mg three or four times per day. If adequate bronchodilation is not obtained each single dose may be gradually increased to as much as 8mg. However, it has been established that some patients obtain adequate relief with 2mg three or four times daily.',
  hint:'الأطفال 2–6 سنين: 1–2 مجم، و6–12 سنة: 2 مجم، فوق 12 سنة: 2–4 مجم — 3–4 مرات يوميًا. مش مخصص لأقل من سنتين.',
  src:'SmPC — Salbutamol Tablets BP 2 mg — SmPC 4.2 (UK)',url:'https://patient-info.co.uk/salbutamol-tablets-bp-2-mg-86346/summary-of-medicine-characteristics'},
 syr:{ml:'5 مل (2 مجم) 3 مرات يوميًا كبداية — والجرعة المعتادة 10 مل (4 مجم) 3–4 مرات يوميًا — وأقصى 20 مل (8 مجم) 3–4 مرات يوميًا',
  mg:'2 مجم في 5 مل · 4 مجم في 10 مل · 8 مجم في 20 مل',
  quote:'The minimum starting dose is 2mg three times a day given as 5ml syrup. The usual effective dose is 4mg (10ml syrup) three or four times a day, which may be increased to a maximum of 8mg (20ml syrup) three or four times a day if adequate bronchodilation is not obtained.',
  hint:'الأطفال 2–6 سنين: 2.5 مل 3 مرات يوميًا كبداية؛ 6–12 سنة: 5 مل 3 مرات يوميًا.',
  src:'SmPC — Ventolin Syrup 2 mg/5 ml (salbutamol) — emc, UK',url:'https://www.medicines.org.uk/emc/product/854/smpc'}
};
function dsSalbutamolHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])salbutamol([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 if(/nebuli|respirator|inh\.? soln|inhalation solution|محلول استنشاق/i.test(nm) || (/أمبولات/.test(String(row&&row.form||''))&&/2\.5\s*ml/i.test(nm)))
   return dsSalbRow(window.DS_SALB.neb,'سالبوتامول بالنيبوليزر');
 if(/inhaler|inhal\.|actuation|diskus|accuhaler|rotacaps|aerosol|بخاخ|spray/i.test(nm))
   return dsSalbRow(window.DS_SALB.inh,'سالبوتامول بالاستنشاق');
 if(/\bs\.?r\.?\b|\bc\.?r\.?\b|sustained|controlled|كبسول/i.test(nm))
   return dsUnderReviewCard(row,'الكبسولات ممتدة المفعول محتاجة مصدر بالتركيز والعدد الصح — مش هينفع كارت الأقراص العادية.','');
 if(/inj|ampoul|أمبول|حقن|s\.c|i\.m/i.test(nm))
   return dsUnderReviewCard(row,'جرعة الحقن بتتحدد في المستشفى — محتاجة مصدر مخصوص.','');
 if(/syrup|شراب|oral solution/i.test(nm)) return dsSalbRow(window.DS_SALB.syr,'سالبوتامول شراب');
 if(/tab|أقراص|tabl/i.test(nm)) return dsSalbRow(window.DS_SALB.tab,'سالبوتامول أقراص');
 return '';
}catch(e){ return ''; }}
function dsSalbRow(C,title){
 const big=C.ml
  ? `<div class="ds-dose-big">${esc(C.ml)}</div><div class="ds-dose-sub">${esc(C.mg)}</div>`
  : `<div class="ds-dose-big">${esc(C.big)}</div>`;
 return `<div class="ds-dose-big" style="font-size:17px;">${esc(title)}</div>
  ${big}
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.hint)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}

// ===== بانثينول (ديكسابانثينول) — كارت الاستخدام على الجلد (SmPC Dexpanthenol 5% cream, EFDA) =====
window.DS_PANT={big:'مرة لعدة مرات يوميًا حسب الحاجة — طبقة رقيقة على الجلد',
 quote:'For cutaneous use only, which means it is applied directly to the affected area of skin. … Apply Dexipan once to several times daily as required.',
 hint:'للاستخدام على الجلد فقط. لو الجلد متهيج باستمرار أو فيه جرح مفتوح أو علامات التهاب، راجع الصيدلي. النشرة دي مش محددة كمية بالجرام — التعليمات تكرار الاستخدام.',
 src:'SmPC — Dexpanthenol 5 g/100 g cream (DEXIPAN) — EFDA (إثيوبيا)، مرجع دولي بلغته الأصلية',url:'https://www.efda.gov.et/wp-content/uploads/2023/12/Dexpanthenol-5-g-100-mg-cream-DEXIPAN-Gulf-Pharmaceutical-Industries-SmPC.pdf'};
function dsPanthenolHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])(panthenol|dexpanthenol|d-panthenol)([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 if(/ampoul|vial|inject|أمبول|فيال|حقن|i\.v|i\.m|infusion/i.test(nm))
   return dsUnderReviewCard(row,'الجرعة دي بالحقن وبتتحدد في المستشفى — محتاجة مصدر مخصوص للاستخدام الوريدي/العضلي.','');
 if(/shampoo|شامبو|soap|صابون|wash|غسول/i.test(nm))
   return dsUnderReviewCard(row,'ده غسول/شامبو مش مستحضر له جرعة — مفيش كارت جرعة ليه.','');
 if(!/cream|gel|ointment|lotion|spray|كريم|جل|مرهم|لوشن|بخاخ|topical/i.test(nm)) return '';
 const C=window.DS_PANT;
 return `<div class="ds-dose-big" style="font-size:17px;">بانثينول كريم — للاستخدام على الجلد</div>
  <div class="ds-dose-big">${esc(C.big)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.hint)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

// ===== ترامادول — كبسولات 50 (فوري) وأقراص ممتدة المفعول (SmPC Zydol 81 / Zydol SR 84) =====
window.DS_TRAM={
 ir:{big:'100 مجم كبداية في الألم الحاد، وبعدها 50–100 مجم كل 4–6 ساعات — وأقصى 400 مجم في 24 ساعة',
  quote:'Acute Pain: An initial dose of 100mg is usually necessary. This can be followed by doses of 50 or 100mg at 4 - 6 hourly intervals, and duration of treatment should be matched to clinical need … The total daily dose of 400 mg active substance should not be exceeded, except in special circumstances.',
  hint:'للألم المزمن: ابدأ 50 مجم وبعدين ظبط الجرعة على شدة الألم. مش للأطفال أقل من 12 سنة. في القصور الكلوي أو الكبدي الفاصل بين الجرعات بيطول.',
  src:'SmPC — Zydol 50 mg Capsules (tramadol hydrochloride) — emc, UK',url:'https://www.medicines.org.uk/emc/product/81/smpc'},
 sr:{big:'50–100 مجم مرتين يوميًا (صباحًا ومساءً) — ولو الألم مش مستجيب تزيد لـ150 أو 200 مجم مرتين يوميًا — وأقصى 400 مجم في 24 ساعة',
  quote:'The usual initial dose is 50-100 mg tramadol hydrochloride twice daily, morning and evening. If pain relief is insufficient, the dose may be titrated upwards to 150 mg or 200 mg tramadol hydrochloride twice daily … The total daily dose of 400 mg active substance should not be exceeded, except in special circumstances.',
  hint:'القرص بيتاخد كامل من غير تقسيم أو مضغ. مش للأطفال أقل من 12 سنة، ومش منصوح بيه في القصور الكلوي أو الكبدي الشديد.',
  src:'SmPC — Zydol SR 100 mg prolonged-release tablets (tramadol hydrochloride) — emc, UK',url:'https://www.medicines.org.uk/emc/product/84/smpc'}};
window.DS_TRAM_WARN='مسكن أفيوني: أقصر مدة وأقل جرعة تكفي، وفوق 400 مجم في اليوم ممنوع إلا في ظروف خاصة وبقرار طبيب.';
function dsTramadolHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])tramadol([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 const sm=nm.match(/(\d{2,3})\s*(?:mg|مجم)/i); const st=sm?parseInt(sm[1],10):0;
 if(/ampoul|vial|inject|أمبول|فيال|حقن|i\.v|i\.m/i.test(nm))
   return dsUnderReviewCard(row,'الجرعة دي بالحقن وبتتحدد في المستشفى — محتاجة مصدر مخصوص للوريدي/العضلي.','');
 if(/supp|suppos|لبوس|rectal|تحاميل/i.test(nm))
   return dsUnderReviewCard(row,'اللبوس جرعته مختلفة عن الكبسولات — محتاج مصدر مخصوص للاستخدام الشرجي.','');
 if(/drop|نقط|oral solution/i.test(nm))
   return dsUnderReviewCard(row,'النقط بتتحسب بعدد النقط لكل تركيز — محتاجة مصدر مخصوص بالنقط.','');
 const sr=/\bs\.?r\.?\b|\bc\.?r\.?\b|prolong|extended|modified|retard/i.test(nm);
 if(!sr && st>100)
   return dsUnderReviewCard(row,'التركيز ده أكبر من 100 مجم والصنف مش مكتوب عليه ممتد المفعول — نشرة الأقراص العادية بتتكلم عن 50–100 مجم للجرعة بس.','');
 const C=window.DS_TRAM; const K=sr?C.sr:C.ir;
 const title=sr?'ترامادول أقراص ممتدة المفعول':'ترامادول كبسولات';
 return `<div style="background:#FBEAE8;border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;color:#B8443A;">⚠ ${esc(window.DS_TRAM_WARN)}</div>
  <div class="ds-dose-big" style="font-size:17px;margin-top:8px;">${esc(title)}</div>
  <div class="ds-dose-big">${esc(K.big)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(K.quote)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(K.hint)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(K.src)} · <a href="${esc(K.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

// ===== زنك (زنك عنصري) — SmPC Zinc Sulfate 20 mg (EFDA) · Solvazinc 45 mg (emc) · سقف ODS =====
window.DS_ZINC={
 ped:{big:'أقل من 6 شهور: 10 مجم زنك عنصري يوميًا لمدة 10–14 يوم · فوق 6 شهور: 20 مجم زنك عنصري يوميًا لمدة 10–14 يوم',
  quote:'Acute Diarrhoea : For children below 6 months : 10mg elemental Zinc daily for 10-14 days. For children above 6 months : 20mg elemental Zinc daily for 10-14 days.',
  hint:'الجرعة دي للإسهال الحاد عند الأطفال. القرص بيتفك في معلقة مع 5 مل مية أو لبن، ويتاخد بين الوجبات (ولو عمل اضطراب في المعدة ياخده مع الأكل).',
  src:'SmPC — Zinc Sulfate Tablets USP 20 mg (PED-ZINC، Shelys) — EFDA (إثيوبيا)، مرجع دولي بلغته الأصلية',url:'https://www.efda.gov.et/wp-content/uploads/2024/02/Zinc-Sulfate-Tablets-USP-20mg_PED-ZINC_SHELYS-PHARMACEUTICALS-LTD.pdf'},
 eff:{big:'قرص فوار في كوب مية، مرة لثلاث مرات يوميًا بعد الأكل — الكبار والأطفال فوق 30 كجم: قرص · 10–30 كجم: نص قرص · أقل من 10 كجم: نص قرص مرة واحدة يوميًا',
  quote:'Adults: One tablet, dissolved in water, once to three times daily after meals. Children: More than 30kg: One tablet, dissolved in water, once to three times daily after meals. 10-30kg: ½ tablet, dissolved in water, once to three times daily after meals. Less than 10kg: ½ tablet, dissolved in water, once daily after meals.',
  hint:'القرص بيتحل في مية قبل الشرب.',
  src:'SmPC — Solvazinc 45 mg Effervescent Tablets (zinc sulfate) — emc, UK',url:'https://www.medicines.org.uk/emc/product/4930/smpc'},
 cap:'Doses of 50 mg of zinc or more over a period of weeks can inhibit copper absorption, reduce immune function, and lower high-density lipoprotein cholesterol levels; however, it is unlikely that a person would obtain this much zinc from food alone. The Tolerable Upper Intake Level for zinc is 40 mg for adults, and it ranges from 4 to 34 mg for infants, children, and adolescents, depending on age.',
 capSrc:'ODS — Zinc Fact Sheet (NIH Office of Dietary Supplements)',capUrl:'https://ods.od.nih.gov/factsheets/Zinc-HealthProfessional/'};
function dsZincHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(/oxide/.test(a)) return '';
 if(!/(^|[^a-z])(zinc|zinc sulfate|zinc sulphate|zinc gluconate|zinc acetate)([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 const sm=nm.match(/(\d{1,3})\s*(?:mg|مجم)/i); const st=sm?parseInt(sm[1],10):0;
 const C=window.DS_ZINC;
 const capNote=`<div class="ds-hint" style="margin-top:6px;">⚠ سقف الزنك اليومي للكبار 40 مجم، وللأطفال من 4 لـ34 مجم حسب السن (${esc(C.capSrc)}). جرعات 50 مجم أو أكتر لأسابيع بتأثر على امتصاص النحاس والمناعة.</div>
  <div class="ds-src">السقف منقول حرفيًا من <a href="${esc(C.capUrl)}" target="_blank" rel="noopener">${esc(C.capSrc)}</a></div>`;
 const isEff=/efferv|فوار/i.test(nm);
 const isSolid=/tab|tabl|cap|قرص|كبسول|أقراص/i.test(nm);
 const elemental=/elemental|عنصري/i.test(nm);
 if(isEff && (st===0||st===45)) return `<div class="ds-dose-big" style="font-size:17px;">زنك أقراص فوارة — نقص الزنك (مكمل)</div>
  <div class="ds-dose-big">${esc(C.eff.big)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.eff.quote)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.eff.hint)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.eff.src)} · <a href="${esc(C.eff.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>${capNote}`;
 if(isSolid && elemental && st===20) return `<div class="ds-dose-big" style="font-size:17px;">زنك أقراص ${esc(String(st))} مجم — الإسهال الحاد عند الأطفال</div>
  <div class="ds-dose-big">${esc(C.ped.big)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.ped.quote)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.ped.hint)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.ped.src)} · <a href="${esc(C.ped.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>${capNote}`;
 if(st>=40||st===0) return dsUnderReviewCard(row,'الكتالوج بيسجّل التركيز كرقم زنك من غير ما يوضح إن كان زنك عنصري ولا سلفات/جلوكونات — والفرق كبير (سلفات زنك 50 مجم ≈ 11 مجم زنك عنصري بس). محتاج النشرة توضح الملح والزنك العنصري قبل أي رقم. سقف الزنك اليومي للكبار 40 مجم زنك عنصري.',C.cap);
 return dsUnderReviewCard(row,'مفيش مصدر مطابق للتركيز والشكل ده لحد الآن — محتاج نشرة بالتركيز نفسه.','');
}catch(e){ return ''; }}

// ===== أوندانسيترون — أقراص/أقراص تتفتت بالفم + شراب (SmPC emc 5222 / 8945) =====
window.DS_OND={
 tabTitle:'أوندانسيترون أقراص — الغثيان والترجيع بعد العلاج الكيميائي أو الإشعاعي',
 syrTitle:'أوندانسيترون شراب — الغثيان والترجيع بعد العلاج الكيميائي أو الإشعاعي',
 ponvTab:{title:'أوندانسيترون أقراص — الوقاية من الغثيان والترجيع بعد العمليات (PONV)',big:'16 مجم جرعة واحدة قبل التخدير بساعة',
  quote:'The recommended oral dose is 16 mg taken one hour prior to anaesthesia.',
  hint:'ده استطباب تاني خالص بجرعة مختلفة — للوقاية قبل العمليات، ومش بديل عن جرعة الكيماوي.',
  src:'SmPC — Ondansetron 4 mg film-coated tablets — emc, UK',url:'https://www.medicines.org.uk/emc/product/5222/smpc'},
 ponvSyr:{title:'أوندانسيترون شراب — الوقاية من الغثيان والترجيع بعد العمليات (PONV)',ml:'20 مل (16 مجم) جرعة واحدة قبل التخدير بساعة',mg:'16 مجم في 20 مل (4 مجم في 5 مل)',
  quote:'For prevention of post-operative nausea and vomiting the recommended oral dose is 16 mg (20 ml, i.e., four 5 ml spoonfuls) given one hour prior to anaesthesia.',
  hint:'استطباب مختلف بجرعة مختلفة — مش بديل عن جرعة الكيماوي.',
  src:'SmPC — Ondansetron 4mg/5ml Syrup — emc, UK',url:'https://www.medicines.org.uk/emc/product/8945/smpc'},
 tab:{big:'8 مجم قبل العلاج الكيماوي أو الإشعاعي بـ1–2 ساعة، وبعدها 8 مجم كل 12 ساعة — وأقصى 5 أيام',
  quote:'The recommended oral dose is 8mg taken 1 to 2 hours before chemotherapy or radiation treatment, followed by 8 mg every 12 hours for a maximum of 5 days to protect against delayed or prolonged emesis. … The recommended dose for oral administration is 8 mg to be taken twice daily.',
  hint:'جرعة الأطفال بتتحسب بالمتر المربع أو الوزن — مش رقم مجم ثابت، ومابتتعرضش هنا كرقم.',
  src:'SmPC — Ondansetron 4 mg film-coated tablets — emc, UK',url:'https://www.medicines.org.uk/emc/product/5222/smpc'},
 hi:{big:'24 مجم جرعة واحدة قبل العلاج الكيماوي شديد التقيؤ بـ1–2 ساعة، مع 12 مجم ديكساميثازون بالفم',
  quote:'For highly emetogenic chemotherapy a single dose of up to 24 mg ondansetron taken with 12 mg oral dexamethasone sodium phosphate, 1 to 2 hours before chemotherapy, may be used.',
  hint:'الجرعة دي للعلاج الكيماوي شديد التقيؤ بس، وبقرار الطبيب.',
  src:'SmPC — Ondansetron 4 mg film-coated tablets — emc, UK',url:'https://www.medicines.org.uk/emc/product/5222/smpc'},
 syr:{ml:'10 مل (8 مجم) قبل العلاج بـ1–2 ساعة، وبعدها 10 مل بعد 12 ساعة — والجرعة المستمرة 10 مل مرتين يوميًا',
  mg:'8 مجم في 10 مل (4 مجم في 5 مل)',
  quote:'The recommended oral dose is 8 mg (10 ml, i.e., two 5 ml spoonfuls) 1-2 hours before treatment, followed by 8 mg (10 ml, i.e., two 5 ml spoonfuls) orally 12 hours later. … The recommended oral dose is 8 mg (10 ml, i.e., two 5 ml spoonfuls) to be taken twice daily.',
  hint:'في العلاج شديد التقيؤ: حتى 30 مل (24 مجم) جرعة واحدة مع 12 مجم ديكساميثازون. جرعة الأطفال بالمتر المربع أو الوزن — مش رقم مجم ثابت.',
  src:'SmPC — Ondansetron 4mg/5ml Syrup — emc, UK',url:'https://www.medicines.org.uk/emc/product/8945/smpc'}};
function dsOndansetronHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])ondansetron([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 if(/ampoul|vial|inject|أمبول|فيال|حقن|i\.v|i\.m|infusion/i.test(nm))
   return dsUnderReviewCard(row,'جرعة الحقن بتتحدد في المستشفى — محتاجة مصدر مخصوص للوريدي/العضلي.','');
 const C=window.DS_OND;
 const PONV=`<div style="margin-top:12px;border-top:1px dashed var(--border);padding-top:10px;">
   <div class="ds-dose-big" style="font-size:16px;">${esc(C.ponvSyr.title)}</div>
   <div class="ds-dose-big">${esc(C.ponvSyr.ml)}</div><div class="ds-dose-sub">${esc(C.ponvSyr.mg)}</div>
   <div class="ds-quote" style="margin-top:6px;">${esc(C.ponvSyr.quote)}</div>
   <div class="ds-hint" style="margin-top:4px;">${esc(C.ponvSyr.hint)}</div>
   <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.ponvSyr.src)} · <a href="${esc(C.ponvSyr.url)}" target="_blank" rel="noopener">افتح المصدر</a></div></div>`;
 const PONVT=`<div style="margin-top:12px;border-top:1px dashed var(--border);padding-top:10px;">
   <div class="ds-dose-big" style="font-size:16px;">${esc(C.ponvTab.title)}</div>
   <div class="ds-dose-big">${esc(C.ponvTab.big)}</div>
   <div class="ds-quote" style="margin-top:6px;">${esc(C.ponvTab.quote)}</div>
   <div class="ds-hint" style="margin-top:4px;">${esc(C.ponvTab.hint)}</div>
   <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.ponvTab.src)} · <a href="${esc(C.ponvTab.url)}" target="_blank" rel="noopener">افتح المصدر</a></div></div>`;
 if(/syrup|شراب/i.test(nm)) return `<div class="ds-dose-big" style="font-size:17px;">${esc(C.syrTitle)}</div>
  <div class="ds-dose-big">${esc(C.syr.ml)}</div><div class="ds-dose-sub">${esc(C.syr.mg)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.syr.quote)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.syr.hint)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.syr.src)} · <a href="${esc(C.syr.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>${PONV}`;
 const st=(nm.match(/(\d{1,2})\s*(?:mg|مجم)/i)||[])[1];
 const K=(st&&parseInt(st,10)>=24)?C.hi:C.tab;
 return `<div class="ds-dose-big" style="font-size:17px;">${esc((st&&parseInt(st,10)>=24)?'أوندانسيترون أقراص — العلاج الكيميائي شديد التقيؤ':C.tabTitle)}</div>
  <div class="ds-dose-big">${esc(K.big)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(K.quote)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(K.hint)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(K.src)} · <a href="${esc(K.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>${(st&&parseInt(st,10)>=24)?'':PONVT}`;
}catch(e){ return ''; }}

// ===== كالسيوم (كربونات) — SmPC Calcium Carbonate 500 mg Chewable Tablets (emc 101270) =====
window.DS_CALC={
 quote:'Each chewable tablet contains 500 mg calcium carbonate equivalent to 200 mg calcium. … Adults and children over 12 years: Two tablets to be sucked or chewed as a single dose, preferably to be taken one hour after meals and before going to bed but also in between in case of heartburn or gastric pain. A maximum daily dose of 8 g calcium carbonate, corresponding to 16 tablets, a day must not be exceeded. … Not recommended for children under 12 years.',
 hint:'ده استخدام مضاد للحموضة (حرقان المعدة). لو الأعراض مستمرة أكتر من 14 يوم لازم تشخيص. الحامل واللي عنده حصاوي كلى أو فرط كالسيوم يراجع الطبيب قبل الاستخدام.',
 src:'SmPC — Calcium Carbonate 500 mg Chewable Tablets — emc, UK',url:'https://www.medicines.org.uk/emc/product/101270/smpc'};
function dsCalciumHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])calcium([^a-z])/.test(a) && !/(^|[^a-z])calcium$/.test(a)) return '';
 if(a.length>40) return '';
 if(/heparin|folinate|leucovorin|polystyrene|gluconate|chloride|phosphate|acetate|dobesilate/i.test(a)) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 if(/ampoul|vial|inject|أمبول|فيال|حقن|i\.v|i\.m|infusion/i.test(nm))
   return dsUnderReviewCard(row,'جرعة الكالسيوم بالحقن بتتحدد في المستشفى — محتاجة مصدر مخصوص.','');
 if(!/carbonate/i.test(a) && !/carbonate/i.test(nm)) return '';
 const am=String(row&&row.active||'').match(/(\d{3,4})\s*(?:mg|مجم)/i);
 const sm=nm.match(/(\d{3,4})\s*(?:mg|مجم)/i)||am; const st=sm?parseInt(sm[1],10):0;
 if(!st) return dsUnderReviewCard(row,'مفيش تركيز مسجّل للصنف — محتاج النشرة.','');
 if(!/tab|tabl|cap|قرص|كبسول|أقراص|chew|sachet|أكياس/i.test(nm))
   return dsUnderReviewCard(row,'الشكل ده مش أقراص مضغ/كبسولات — محتاج مصدر مطابق للشكل.','');
 const C=window.DS_CALC;
 const maxTabs=Math.floor(8000/st);
 const elem=Math.round(st*0.4);
 const title='كالسيوم (كربونات) أقراص للمضغ — حموضة وحرقان المعدة';
 if(st===500){
   const big='قرصين للجرعة الواحدة (تُمضغ أو تُمص) — بعد الأكل بساعة وقبل النوم، وبين الوجبات عند الحرقان. أقصى 16 قرص في 24 ساعة (8 جم كربونات كالسيوم)';
   return `<div class="ds-dose-big" style="font-size:17px;">${esc(title)}</div>
  <div class="ds-dose-big">${esc(big)}</div>
  <div class="ds-dose-sub">القرص 500 مجم كربونات = 200 مجم كالسيوم عنصري · الجرعة الواحدة 400 مجم كالسيوم عنصري</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.quote)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.hint)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 const big='الجرعة الواحدة '+st+' مجم كربونات كالسيوم ('+elem+' مجم كالسيوم عنصري) — تُمضغ أو تُمص بعد الأكل بساعة وقبل النوم، وبين الوجبات عند الحرقان';
 return `<div class="ds-dose-big" style="font-size:17px;">${esc(title)}</div>
  <div class="ds-dose-big">${esc(big)}</div>
  <div class="ds-dose-sub">أقصى ${esc(String(maxTabs))} قرص في 24 ساعة = 8 جم كربونات كالسيوم (سقف المصدر)</div>
  <div class="ds-hint" style="margin-top:8px;">سقف الكالسيوم كربونات 8 جم في اليوم — يعني 16 قرص من 500 مجم أو ${esc(String(maxTabs))} قرص من ${esc(String(st))} مجم. الرقم محسوب من تركيز الصنف ده؛ المصدر المتاح بيذكر 16 قرص لمنتج 500 مجم، ومفيش نشرة للتركيز ده عندنا.</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.hint)}</div>
  <div class="ds-src">السقف مرجعه ${esc(C.src)} — بس الرقم المطبوع هناك لمنتج 500 مجم. مفيش اقتباس حرفي على الكارت ده لأنه مش بتاع التركيز ده. · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

// ===== بيراسيتام — أقراص 800 و1200 (SmPC Nootropil 800 emc 101129 / 1200 emc 101131) =====
// ===== جنتاميسين — كارت مربوط بالشكل (نشرة مصرية + دستور الدواء المصري EDA) =====
window.DS_GENT={
 emessa:{q:'A small amount of Gentamicin Sulfate ointment or cream should be applied gently to lesions three to four times a day. The area treated may be covered with a gauze dressing if desired. In impetigo contagiosa, the crusts should be removed before application of Gentamicin Sulfate ointment to permit maximum contact between the antibiotic and the infection.',
  src:'نشرة Gentamycin Emessa كريم/مرهم (جنتاميسين سلفات 1 مجم/جم = 0.1%) — مصر',url:'https://emessapharma.com/wp-content/uploads/2025/03/GENTAMICIN.pdf'},
 edaTop:{q:'Dermatologic infections: Adult/pediatric: Topical: Apply 3 to 4 times daily to affected area',
  src:'دستور الدواء المصري — Egyptian Drug Formulary (Antimicrobial) 2023 · EDA · EDREX GL.CAP.Care.018',url:'https://edaegypt.gov.eg/media/qzvhzsrl/egyptian-national-antimicrobial-formulary-2023-v1.pdf'},
 edaEyeOint:{q:'Ophthalmic infections: Adult/pediatric: Ophthalmic: Ointment: Instill (1.25 cm) 2 to 3 times daily',
  src:'دستور الدواء المصري — Egyptian Drug Formulary (Antimicrobial) 2023 · EDA · EDREX GL.CAP.Care.018',url:'https://edaegypt.gov.eg/media/qzvhzsrl/egyptian-national-antimicrobial-formulary-2023-v1.pdf'},
 edaEyeDrops:{q:'Ophthalmic infections: Adult/pediatric: Ophthalmic: Solution: Instill 1 to 2 drops every 4 hours, up to 2 drops every hour for severe infections',
  src:'دستور الدواء المصري — Egyptian Drug Formulary (Antimicrobial) 2023 · EDA · EDREX GL.CAP.Care.018',url:'https://edaegypt.gov.eg/media/qzvhzsrl/egyptian-national-antimicrobial-formulary-2023-v1.pdf'},
 ear:{q:'The area should be cleaned and 2 - 3 drops instilled in the affected ear three to four times a day and at night, or more frequently if required.',
  src:'SmPC — Genticin (gentamicin 0.3% w/v) Eye/Ear Drops — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/6552/smpc'},
 edaInj:{q:'Conventional dosing: IV, IM: 3 to 5 mg/kg/day in divided doses every 8 hours … High-dose extended-interval dosing (once-daily dosing): IV: 5 to 7 mg/kg once daily; use with caution in patients with CrCl <40 mL/minute.',
  src:'دستور الدواء المصري — Egyptian Drug Formulary (Antimicrobial) 2023 · EDA · EDREX GL.CAP.Care.018',url:'https://edaegypt.gov.eg/media/qzvhzsrl/egyptian-national-antimicrobial-formulary-2023-v1.pdf'},
 inj7:{q:'Gentamicin is generally used at the start of combined antibiotic treatment and for a maximum duration of 7 days, with discontinuation usually after 48 to 72 hours of treatment (i.e. when results from antimicrobial susceptibility tests become available).',
  src:'SmPC — Gentamicin 40 mg/ml Solution for Injection/Infusion — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/12877/smpc'}};
function dsGentamicinHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])gentamicin([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), ar=String(row&&row.ar||''), form=String(row&&row.form||''), st=String(row&&row.strength||'');
 const nm=en+' '+ar, all=nm+' '+form+' '+st;
 const C=window.DS_GENT;
 const pct=(st.match(/(\d+(?:\.\d+)?)\s*%/)||nm.match(/(\d+(?:\.\d+)?)\s*%/)||[])[1];
 const eyeish=/(^|[^a-z])eye([^a-z]|$)|(^|[^a-z])ear([^a-z]|$)|ophth|عين|أذن|اذن/.test(nm);
 const inj=/(^|[^a-z])amp|أمبول|فيال|vial|inject|(^|[^a-z])i\.v|(^|[^a-z])i\.m|infusion|حقن/.test(all);
 if(inj && !eyeish){
  const ex='مثال محسوب: مريض 70 كجم × 5 مجم/كجم = 350 مجم في اليوم (مش رقم ثابت — بيتحسب على الوزن)';
  return `<div class="ds-dose-big" style="font-size:17px;">جنتاميسين أمبولات/فيال محلول للحقن (كبار) — العدوى البكتيرية الحادة (جرام سالب)</div>
  <div class="ds-dose-big">الجرعة حسب وزن الجسم: 3–5 مجم/كجم/يوم مقسّمة كل 8 ساعات (الطريقة التقليدية)، أو 5–7 مجم/كجم مرة واحدة يوميًا (الجرعة اليومية الواحدة)</div>
  <div class="ds-dose-sub">مفيش رقم مجم ثابت للصنف — الجرعة بتتحسب على الوزن ووظايفة الكلى</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.edaInj.q)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc('الجرعة بتتظبط على وظايفة الكلى (CrCl): 60 أو أكتر → كل 24 ساعة · 40 لحد أقل من 60 → كل 36 ساعة · 20 لحد أقل من 40 → كل 48 ساعة · أقل من 20 → جرعة واحدة وبعدها حسب قياس مستوى الدواء في الدم. لازم متابعة مستوى الدواء في الدم (TDM). في السمنة (الوزن الفعلي > 1.25 × الوزن المثالي) الوزن المستخدم = 40% من الفرق + الوزن المثالي.')}</div>
  <div class="ds-hint" style="margin-top:4px;">${esc(ex)}</div>
  <div class="ds-hint" style="margin-top:4px;">${esc('جرعة السينرجي في العدوى الجرام موجب (زي شغاف القلب مع البنسلين) مختلفة تمامًا — ليها أرقام تانية في دستور الدواء المصري.')}</div>
  <div class="ds-src">${esc(C.edaInj.src)} · <a href="${esc(C.edaInj.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.inj7.q)}</div>
  <div class="ds-src">${esc(C.inj7.src)} · <a href="${esc(C.inj7.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 if(eyeish){
  const oint=/مرهم/.test(form)?true:(/كريم/.test(form)?false:/oint/.test(nm));
  const S=oint?C.edaEyeOint:C.edaEyeDrops;
  const big=oint?'شريط 1.25 سم من المرهم في العين المصابة 2–3 مرات يوميًا':'قطرة إلى قطرتين في العين المصابة كل 4 ساعات — وفي العدوى الشديدة قطرتين كل ساعة';
  const sub=oint?'':'الأطفال والكبار نفس الجرعة';
  return `<div class="ds-dose-big" style="font-size:17px;">جنتاميسين ${oint?'مرهم':'قطرة'} للعين/الأذن — التهاب العين/الأذن البكتيري</div>
  <div class="ds-dose-big">${esc(big)}</div>
  ${sub?`<div class="ds-dose-sub">${esc(sub)}</div>`:''}
  <div class="ds-quote" style="margin-top:8px;">${esc(S.q)}</div>
  <div class="ds-src">${esc(S.src)} · <a href="${esc(S.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.ear.q)}</div>
  <div class="ds-src">${esc(C.ear.src)} · <a href="${esc(C.ear.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('تعليمات القطرة فوق من دستور الدواء المصري لمحلول العين 0.3%، وتعليمات الأذن من نشرة دولية لنفس التركيز 0.3%.')+(pct&&pct!=='0.3'?' '+esc('التركيز المسجل للصنف ده '+pct+'% — أكده على العلبة قبل الاستخدام.'):'')}</div>`;
 }
 if(/كريم|مرهم|cream|oint|gel/.test(form+' '+nm)){
  const useE=(pct==='0.1');
  const isO=/مرهم/.test(form)?true:(/كريم/.test(form)?false:/oint/.test(nm));
  const S=useE?C.emessa:C.edaTop;
  return `<div class="ds-dose-big" style="font-size:17px;">جنتاميسين ${isO?'مرهم':'كريم'} موضعي — التهاب جلد بكتيري سطحي</div>
  <div class="ds-dose-big">تُدهن طبقة رقيقة على المكان المصاب 3–4 مرات يوميًا</div>
  <div class="ds-dose-sub">كبار وأطفال — نفس تعليمات الاستخدام</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(S.q)}</div>
  <div class="ds-src">${esc(S.src)} · <a href="${esc(S.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('للالتهابات الجلدية البكتيرية السطحية (impetigo، التهاب الجريبات، الإكزيما الملتهبة). في الـimpetigo بتشيل القشور قبل الدهان. لو حصل تهيج أو التهاب زيادة (superinfection) أوقف العلاج.')}</div>`;
 }
 return '';
}catch(e){ return ''; }}

// ===== لورنوكسيكام — كارت مربوط بالشكل والتركيز (SmPC: Xefo 4 مجم 28639 · 8 مجم 28640 · رابيد 28642 · حقن 28641) =====
window.DS_LORN={
 t4:{q:'Pain: 8-16 mg lornoxicam daily divided into 2 or 3 doses. Maximum recommended daily dose is 16 mg. Osteoarthritis and Rheumatoid arthritis: Initial recommended dose is 12 mg lornoxicam daily divided in 2 or 3 doses. Maintenance dose should not exceed 16 mg lornoxicam daily.',
  src:'SmPC — Xefo 4 mg film-coated tablets (lornoxicam) — HPRA, Ireland (مرجع دولي)',url:'https://assets.hpra.ie/products/Human/28639/LicenseSPC_PA1547-005-001_11032015142124.pdf'},
 t8:{q:'Pain: 8-16 mg lornoxicam daily divided into 2 or 3 doses. Maximum recommended daily dose is 16 mg. Osteoarthritis and Rheumatoid arthritis: Initial recommended dose is 12 mg lornoxicam daily divided into 2 or 3 doses. Maintenance dose should not exceed 16 mg lornoxicam daily.',
  src:'SmPC — Xefo 8 mg film-coated tablets (lornoxicam) — HPRA, Ireland (مرجع دولي)',url:'https://assets.hpra.ie/products/Human/28640/LicenseSPC_PA1547-005-002_21042015115057.pdf'},
 rap:{q:'Acute pain: 8-16 mg lornoxicam given in doses of 8 mg. An initial dose of 16 mg followed by 8 mg 12 hours later can be given on the first treatment day. After the first treatment day the maximum recommended daily dose is 16 mg.',
  src:'SmPC — Xefo Rapid 8 mg film-coated tablets (lornoxicam) — HPRA, Ireland (مرجع دولي)',url:'https://assets.hpra.ie/products/Human/28642/LicenseSPC_PA1547-005-004_11012017183040.pdf'},
 inj:{q:'Pain: Recommended dose: 8 mg intravenous or intramuscular. Daily dose should not exceed 16 mg. Some patients may need a further 8 mg given during the first 24 hours. … Generally the treatment should comprise one single injection for therapy initiation only.',
  src:'SmPC — Xefo 8 mg powder and solvent for solution for injection (lornoxicam) — HPRA, Ireland (مرجع دولي)',url:'https://assets.hpra.ie/products/Human/28641/LicenseSPC_PA1547-005-003_11032015142107.pdf'}};
function dsLornoxicamHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])lornoxicam([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), ar=String(row&&row.ar||''), form=String(row&&row.form||''), st=String(row&&row.strength||'');
 const nm=en+' '+ar, all=nm+' '+form+' '+st;
 const C=window.DS_LORN;
 const inj=/(^|[^a-z])vial|فيال|amp|أمبول|inject|حقن|(^|[^a-z])i\.m|(^|[^a-z])i\.v/.test(all);
 if(inj){
  return `<div class="ds-dose-big" style="font-size:17px;">لورنوكسيكام فيال بودرة محلول للحقن (كبار) — الألم الحاد (بداية العلاج)</div>
  <div class="ds-dose-big">8 مجم وريد أو عضل — وأقصى 16 مجم في اليوم (ممكن 8 مجم تانية خلال أول 24 ساعة)</div>
  <div class="ds-dose-sub">الفيال 8 مجم/2 مل — جرعة واحدة كبداية للعلاج، مش أكتر من 16 مجم في اليوم</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.inj.q)}</div>
  <div class="ds-src">${esc(C.inj.src)} · <a href="${esc(C.inj.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('الحقن للبداية بس لما محتاجين مفعول سريع أو مفيش بلع. الحقن الوريدي على 15 ثانية على الأقل، والعضلي على 5 ثواني على الأقل. في القصور الكلوي أو الكبدي المتوسط لازم تقليل الجرعة. مش مخصص لأقل من 18 سنة. ممنوع مع NSAID تاني (زي الإيبوبروفين أو الأسبرين) — بيزود خطر نزيف الجهاز الهضمي.')}</div>`;
 }
 const rapid=/rapid|disintegrating|ديسينتيجراتينج|رابيد/.test(nm);
 const stv=(st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||nm.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1];
 const n=stv?parseInt(stv,10):0;
 const tabs=n?Math.round(16/n):0;
 const tabW=(tabs===2)?'قرصين محسوبين':(tabs>=3&&tabs<=10?(tabs+' أقراص محسوبة'):(tabs+' قرص محسوب'));
 const tabTxt=n?(' (= '+tabW+' من تركيز '+n+' مجم) '):'';
 if(rapid){
  return `<div class="ds-dose-big" style="font-size:17px;">لورنوكسيكام رابيد — الألم الحاد</div>
  <div class="ds-dose-big">8–16 مجم في اليوم بجرعات 8 مجم${esc(tabTxt)}— أول يوم ممكن 16 مجم مرة واحدة ثم 8 مجم بعد 12 ساعة، وبعد كده أقصى 16 مجم في اليوم</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.rap.q)}</div>
  <div class="ds-src">${esc(C.rap.src)} · <a href="${esc(C.rap.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('في القصور الكلوي أو الكبدي بيتقلل عدد المرات لمرة واحدة في اليوم. مش مخصص لأقل من 18 سنة. أقل جرعة فعالة لأقصر مدة. ممنوع مع NSAID تاني (زي الإيبوبروفين أو الأسبرين) — بيزود خطر نزيف الجهاز الهضمي.')}</div>`;
 }
 const S=(n===4)?C.t4:C.t8;
 return `<div class="ds-dose-big" style="font-size:17px;">لورنوكسيكام — الألم الحاد</div>
  <div class="ds-dose-big">8–16 مجم في اليوم مقسّمة على جرعتين أو 3 جرعات — وأقصى 16 مجم في اليوم${esc(tabTxt)}</div>
  <div class="ds-dose-sub">${esc('التهاب المفاصل (خشونة أو روماتويد): ابدأ 12 مجم في اليوم مقسّمة على جرعتين أو 3 — والصيانة ماتعديش 16 مجم في اليوم')}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(S.q)}</div>
  <div class="ds-src">${esc(S.src)} · <a href="${esc(S.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('في القصور الكلوي أو الكبدي المتوسط: أقصى 12 مجم في اليوم. مش مخصص لأقل من 18 سنة. أقل جرعة فعالة لأقصر مدة، وتتاخد بكوباية مياه. ممنوع مع NSAID تاني (زي الإيبوبروفين أو الأسبرين) — بيزود خطر نزيف الجهاز الهضمي.')}</div>`;
}catch(e){ return ''; }}

// ===== ديكلوفيناك — لبوس وحقن (SmPC: Voltarol Ampoules emc 1043 · Voltarol Suppositories emc 1044) =====
window.DS_DICLO={
 amp:{q:'One ampoule once (or in severe cases twice) daily intramuscularly by deep intragluteal injection into the upper outer quadrant. … Alternatively, one ampoule of 75mg can be combined with other dosage forms of Voltarol (tablets or suppositories) up to the maximum daily dosage of 150mg. … Voltarol ampoules (given im or iv) should not be given for more than two days.',
  src:'SmPC — Voltarol Ampoules 75 mg/3 ml (diclofenac sodium) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/1043/smpc'},
 supp:{q:'Adults: 75-150mg daily, in divided doses (25mg, 50mg and 100mg suppositories only). The recommended maximum daily dose of Voltarol is 150mg. … 100mg suppositories may also be given as a once daily treatment, usually at night. Where necessary, therapy may be combined with 25mg or 50mg tablets or suppositories up to the maximum dose of 150mg per day.',
  src:'SmPC — Voltarol Suppositories (diclofenac sodium) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/1044/smpc'},
 kid:{q:'Children (aged 1-12 years) with juvenile chronic arthritis: 1-3mg/kg per day divided into 2 or 3 doses (12.5mg and 25mg suppositories only). Children (aged 6-12 years) with acute post-operative pain: 1-2mg/kg per day in divided doses. Treatment of acute post-operative pain should be limited to 4 days treatment (12.5mg and 25mg suppositories only).',
  src:'SmPC — Voltarol 12.5 mg Suppositories (diclofenac sodium) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/1044/smpc'}};
function dsDiclofenacHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])diclofenac([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), ar=String(row&&row.ar||''), form=String(row&&row.form||''), st=String(row&&row.strength||'');
 const nm=en+' '+ar, all=nm+' '+form+' '+st;
 const C=window.DS_DICLO;
 const inj=/أمبولات|فيال|amp|vial|inject|(^|[^a-z])i\.m|(^|[^a-z])i\.v|حقن/.test(all);
 const supp=/لبوس|supp|rectal|تحاميل/.test(all);
 const mg=(st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||nm.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1];
 const v=mg?parseFloat(mg):0;
 if(inj && !supp){
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ديكلوفيناك أمبولات محلول للحقن (كبار) — ألم حاد شديد</div>
  <div class="ds-dose-big">75 مجم عضل مرة واحدة في اليوم (وفي الحالات الشديدة مرتين) — وأقصى 150 مجم في اليوم — ومش أكتر من يومين</div>
  <div class="ds-dose-sub">الأمبول 75 مجم/3 مل · لو محتاج علاج أطول يتحول لأقراص أو لبوس</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.amp.q)}</div>
  <div class="ds-src">${esc(C.amp.src)} · <a href="${esc(C.amp.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('حقن عضلي عميق في الربع العلوي الخارجي من الأليَة؛ ولو مرتين في اليوم الحقنة التانية في الجهة التانية. في المغص الكلوي: 75 مجم عضل وممكن أمبول تاني بعد 30 دقيقة. الوريد بالتنقيط بس (يخفف في 100–500 مل محلول ملح أو جلوكوز + بيكربونات) وممنوع حقن وريدي مباشر. ممنوع مع NSAID تاني، وبيتقفل في قصور القلب وهبوط الشريان التاجي.')}</div>`;
 }
 if(supp){
  const kidish=/child|infant|baby|pediatric|أطفال|اطفال|رضع/.test(nm);
  if(kidish || v===12.5){
   return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ديكلوفيناك لبوس 12.5–25 مجم — للأطفال (التهاب المفاصل المزمن وألم بعد العمليات)</div>
  <div class="ds-dose-big">الجرعة بتتحسب على الوزن — من 1 لـ3 مجم/كجم في اليوم حسب الاستطباب (شوف الصفوف تحت)</div>
  <div class="ds-dose-sub">التهاب المفاصل المزمن (1–12 سنة): 1–3 مجم/كجم في اليوم على جرعتين أو 3 جرعات<br>ألم بعد العمليات (6–12 سنة): 1–2 مجم/كجم في اليوم — ومدة العلاج ماتعديش 4 أيام<br>التركيز ده للأطفال من سنة لـ12 سنة — ومش للكبار</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.kid.q)}</div>
  <div class="ds-src">${esc(C.kid.src)} · <a href="${esc(C.kid.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('بيتحط جوه المستقيم، والأفضل بعد التبرز. لبوس 50 و100 مجم مش مخصصين للأطفال. جرعة الطفل بتتحسب على الوزن — راجع النشرة أو الطبيب.')}</div>`;
  }
  if(v===75){
   return dsUnderReviewCard(row,'نشرة المرجع فيها لبوس 12.5 و25 و50 و100 مجم بس — محتاج نشرة تركيز 75 مجم قبل أي رقم.','');
  }
  const cnt=(v===25)?'3–6 لبوسات':(v===50)?'لبوسة أو لبوسين':(v===100)?'لبوسة واحدة':'لبوسة أو أكتر';
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ديكلوفيناك لبوس (كبار) — ألم والتهاب</div>
  <div class="ds-dose-big">75–150 مجم في اليوم مقسّمة على جرعات (= ${esc(cnt)} من تركيز ${esc(String(v||''))} مجم) — وأقصى 150 مجم في اليوم</div>
  <div class="ds-dose-sub">${esc('لبوس 100 مجم: ممكن لبوسة واحدة يوميًا بالليل، وتزوّد 25 أو 50 مجم من شكل تاني لحد 150 مجم')}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.supp.q)}</div>
  <div class="ds-src">${esc(C.supp.src)} · <a href="${esc(C.supp.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('بيتحط جوه المستقيم، والأفضل بعد التبرز. أقل جرعة فعالة لأقصر مدة. ممنوع مع NSAID تاني (زي الإيبوبروفين أو الأسبرين)، وبيتقفل في قصور القلب وهبوط الشريان التاجي.')}</div>`;
 }
 return '';
}catch(e){ return ''; }}

window.DS_MET={
 ir:{q:'The usual starting dose is 500 mg or 850 mg metformin hydrochloride 2 or 3 times daily given during or after meals. After 10 to 15 days the dose should be adjusted on the basis of blood glucose measurements. A slow increase of dose may improve gastrointestinal tolerability. The maximum recommended dose of metformin hydrochloride is 3 g daily, taken as 3 divided doses.',
  src:'SmPC — Glucophage 500 mg film-coated tablets (metformin hydrochloride) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/987/smpc'},
 xr:{q:'The usual starting dose is one tablet of Glucophage SR 500 mg once daily. … Dosage increases should be made in increments of 500mg every 10-15 days, up to a maximum of 2000mg once daily with the evening meal. If glycaemic control is not achieved on Glucophage SR 2000mg once daily, Glucophage SR 1000mg twice daily should be considered, with both doses being given with food. … In patients already treated with metformin tablets, the starting dose of Glucophage SR should be equivalent to the daily dose of metformin immediate release tablets. … The dose of Glucophage SR 750 mg or Glucophage SR 1000 mg should be equivalent to the daily dose of metformin tablets (prolonged or immediate release), up to a maximum dose of 1500 mg or 2000 mg respectively, given with the evening meal.',
  src:'SmPC — Glucophage SR 500 mg prolonged release tablets (metformin hydrochloride) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/6298/smpc'},
 xr850:{q:'Glucophage SR 850 mg is intended for patients who are already treated with metformin tablets (prolonged or immediate release). The dose of Glucophage SR 850 mg should be equivalent to the daily dose of metformin tablets (prolonged or immediate release). The maximum dose of prolonged release metformin hydrochloride is 2000 mg given with the evening meal.',
  src:'SmPC — Glucophage SR 850 mg prolonged release tablets (metformin hydrochloride) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/15848/smpc'}};
function dsMetforminHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])metformin([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/tab|قرص|أقراص/.test(all)) return '';
 if(/susp|syrup|شراب|محلول|لبوس|حقن|amp|vial|قطرة|فيال|أمبول/.test(all)) return '';
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 if(!mg) return dsUnderReviewCard(row,'التركيز مش واضح في اسم الصنف — محتاج النشرة قبل أي رقم.','');
 const C=window.DS_MET;
 const xr=/(^|[^a-z])(xr|sr|s\.r|mr|ext|extended|prolonged)([^a-z]|$)/.test(all);
 const cnt=n=>{const k=Math.round(n/mg);return (Math.abs(n/mg-k)<1e-9)?k:0;};
 if(xr){
  if(mg===500){
   const c=cnt(2000);
   return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ميتفورمين أقراص ممتدة المفعول (كبار) — السكري النوع التاني</div>
   <div class="ds-dose-big">500 مجم مرة واحدة في اليوم مع العشاء — وتزيد 500 مجم كل 10–15 يوم حسب قياس السكر</div>
   <div class="ds-dose-sub">أقصى 2000 مجم مرة واحدة في اليوم مع العشاء${c?` (= ${esc(String(c))} أقراص من تركيز 500 مجم — محسوب)`:''}</div>
   <div class="ds-quote" style="margin-top:8px;">${esc(C.xr.q)}</div>
   <div class="ds-src">${esc(C.xr.src)} · <a href="${esc(C.xr.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
   <div class="ds-hint" style="margin-top:6px;">${esc('لو محتاج أكتر من 2000 مجم في اليوم، النشرة بترجع للأقراص العادية (لحد 3000 مجم)؛ ومريض بياخد أكتر من 2000 مجم مش بينقل لأقراص ممتدة. القرص بيتاخد كامل مع العشاء وممنوع يتقسم أو يتكسر.')}</div>`;
  }
  const maxD=(mg===750)?1500:2000;
  const S=(mg===850)?C.xr850:C.xr;
  const c=cnt(maxD);
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ميتفورمين أقراص ممتدة المفعول ${esc(String(mg))} مجم (كبار) — السكري النوع التاني</div>
  <div class="ds-dose-big">الجرعة بتعادل الجرعة اليومية اللي كان بياخدها من الأقراص العادية — مرة واحدة في اليوم مع العشاء</div>
  <div class="ds-dose-sub">أقصى ${esc(String(maxD))} مجم في اليوم${c?` (= ${esc(String(c))} أقراص من تركيز ${esc(String(mg))} مجم — محسوب)`:''} — وتتأكد بعد 10–15 يوم بقياس السكر</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(S.q)}</div>
  <div class="ds-src">${esc(S.src)} · <a href="${esc(S.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('التركيز ده معمول لمريض أصلاً على الميتفورمين — مش للبدء من الأول. القرص بيتاخد كامل مع العشاء وممنوع يتقسم أو يتكسر.')}</div>`;
 }
 const c=cnt(3000);
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ميتفورمين أقراص (كبار) — السكري النوع التاني</div>
 <div class="ds-dose-big">${(mg===500||mg===850)?`500 أو 850 مجم مرتين أو 3 مرات في اليوم مع الأكل أو بعده`:`قرص من تركيز ${mg} مجم مرتين أو 3 مرات في اليوم مع الأكل — والبداية بـ500 أو 850 مجم من تركيز تاني`} — وبعد 10–15 يوم تتظبط الجرعة على قياس السكر</div>
 <div class="ds-dose-sub">أقصى جرعة 3000 مجم في اليوم على 3 جرعات${c?` (= ${esc(String(c))} أقراص من تركيز ${esc(String(mg))} مجم — محسوب)`:''}</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.ir.q)}</div>
 <div class="ds-src">${esc(C.ir.src)} · <a href="${esc(C.ir.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('السقف اليومي بيتقلل مع وظايف الكلى: كرياتينين كلييرنس 60–89 → 3000 مجم · 45–59 → 2000 مجم · 30–44 → 1000 مجم · أقل من 30 ممنوع. لازم قياس وظايف الكلى قبل بدء العلاج وعلى الأقل مرة كل سنة. بيتوقف قبل صبغة الأشعة وبعد التخدير العام، ومع الجفاف أو القيء الشديد.')}</div>`;
}catch(e){ return ''; }}

window.DS_RAB={
 q:'Active Duodenal Ulcer and Active Benign Gastric Ulcer: The recommended oral dose for both active duodenal ulcer and active benign gastric ulcer is 20 mg to be taken once daily in the morning. … Erosive or Ulcerative Gastro-Oesophageal Reflux Disease (GORD): The recommended oral dose for this condition is 20 mg to be taken once daily for four to eight weeks. … For long-term management, a maintenance dose of PARIET 20 mg or 10 mg once daily can be used depending upon patient response. … Symptomatic treatment of moderate to very severe gastro-oesophageal reflux disease (symptomatic GORD): 10 mg once daily in patients without oesophagitis. … Eradication of H. pylori: … PARIET 20 mg twice daily + clarithromycin 500 mg twice daily and amoxicillin 1 g twice daily.',
 src:'SmPC — PARIET 20 mg gastro-resistant tablets (rabeprazole sodium) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/7867/smpc'};
function dsRabeprazoleHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])rabeprazole([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/tab|قرص|أقراص/.test(all)) return '';
 if(/susp|syrup|شراب|محلول|لبوس|حقن|amp|vial|قطرة|فيال|أمبول/.test(all)) return '';
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 if(!mg) return dsUnderReviewCard(row,'التركيز مش واضح في اسم الصنف — محتاج النشرة قبل أي رقم.','');
 const C=window.DS_RAB;
 const tab20=(Math.abs(mg-20)>1e-9 && Math.abs(20/mg-Math.round(20/mg))<1e-9)?` (${Math.round(20/mg)} أقراص من تركيز ${mg} مجم — محسوب)`:'';
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">رابيبرازول أقراص (كبار) — قرحة المعدة والارتجاع</div>
 <div class="ds-dose-big">${(mg===10)?`قرص واحد 10 مجم مرة واحدة في اليوم قبل الأكل — وفي استطبابات محتاجة 20 مجم (تركيز تاني)`:`قرص واحد 20 مجم مرة واحدة في اليوم قبل الأكل — وفي استطبابات محتاجة 10 مجم (تركيز تاني)`}</div>
 <div class="ds-dose-sub">قرحة الاثني عشر أو المعدة النشطة: 20 مجم مرة واحدة صباحًا${tab20}<br>ارتجاع المرئ (التهاب أو قرحة): 20 مجم مرة واحدة 4–8 أسابيع<br>صيانة الارتجاع: 10 أو 20 مجم مرة واحدة حسب الاستجابة<br>ارتجاع بدون التهاب: 10 مجم مرة واحدة، ولو الأعراض رجعت 10 مجم عند الحاجة<br>جرثومة المعدة: 20 مجم مرتين في اليوم مع مضادين حيويين لمدة 7 أيام (بوصفة طبية)</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('بيتبلع كامل وممنوع يتكسر أو يتقسم. الاستطباب النادر (زولينجر-إليسون) بيبدأ بـ60 مجم ويوصل 120 مجم في اليوم — ده تحت إشراف طبي ومش بيتاخد من غير تشخيص.')}</div>`;
}catch(e){ return ''; }}

window.DS_SOL={
 q:'The recommended dose is 5 mg solifenacin succinate once daily. If needed, the dose may be increased to 10 mg solifenacin succinate once daily. … Patients with severe renal impairment (creatinine clearance ≤ 30 ml/min) should be treated with caution and receive no more than 5 mg once daily. … Patients with moderate hepatic impairment (Child-Pugh score of 7 to 9) should be treated with caution and receive no more than 5 mg once daily. … The maximum dose of Vesicare should be limited to 5 mg when treated simultaneously with ketoconazole or therapeutic doses of other potent CYP3A4-inhibitors e.g. ritonavir, nelfinavir, itraconazole.',
 src:'SmPC — Vesicare 5 mg film-coated tablets (solifenacin succinate) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/5559/smpc'};
function dsSolifenacinHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])solifenacin([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 const liq=/معلق|susp|syrup|شراب|محلول/.test(all);
 const solid=/tab|قرص|أقراص/.test(all);
 if(!liq && !solid) return '';
 const C=window.DS_SOL;
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 const cap='أقصى 10 مجم في اليوم · وفي القصور الكلوي الشديد (كرياتينين كلييرنس ≤30 مل/دقيقة) أو الكبدي المتوسط أو مع مضاد قوي لـCYP3A4 (زي كيتوكونازول) أقصى 5 مجم بس';
 if(liq){
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">سوليفيناسين معلق فموي (كبار) — فرط نشاط المثانة (تبول متكرر وإلحاح)</div>
  <div class="ds-dose-big">5 مل مرة واحدة في اليوم — ولو محتاج تزيد لـ10 مل</div>
  <div class="ds-dose-sub">5 مل = 5 مجم · 10 مل = 10 مجم — التحويل محسوب من تركيز 1 مجم/مل المعلن على العلبة، والمرجع أقراص فيسيكير · ${esc(cap)}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
  <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('المرجع فوق لأقراص فيسيكير — جرعة المادة بالمجم هي هي، والتحويل لمل محسوب من تركيز المستحضر المكتوب على العلبة. بيسبب جفاف بق وإمساك وزغللة — ولو حصلت زغللة ماتسوقش. مش للأطفال.')}</div>`;
 }
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">سوليفيناسين أقراص (كبار) — فرط نشاط المثانة (تبول متكرر وإلحاح)</div>
 <div class="ds-dose-big">${(mg===10)?`قرص واحد 10 مجم مرة واحدة في اليوم — والبداية تكون بـ5 مجم من تركيز تاني`:`قرص واحد 5 مجم مرة واحدة في اليوم — ولو محتاج تزيد لـ10 مجم (تركيز تاني)`}</div>
 <div class="ds-dose-sub">${esc(cap)}</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('بيتبلع كامل بكوباية مياه، مع الأكل أو من غيره. مش للأطفال. بيسبب جفاف بق وإمساك وزغللة — ولو حصلت زغللة ماتسوقش.')}</div>`;
}catch(e){ return ''; }}

window.DS_VER={
 q:'Hypertension: One tablet of Securon SR daily. For patients new to verapamil therapy, the physician should consider halving the initial dose to 120mg (one tablet Half Securon SR). Most patients respond to 240mg daily (one tablet Securon SR) given as a single dose. If control is not achieved after a period of at least one week, the dosage may be increased to a maximum of two Securon SR tablets daily (one in the morning and one in the evening at an interval of about twelve hours). … Angina pectoris: One tablet of Securon SR twice daily. … Secondary prevention of reinfarction after an acute myocardial infarction … : Treatment is to be started at least one week after an acute myocardial infarction. 360mg/day in divided doses, to be taken either as one Half Securon SR (120mg) tablet three times daily, or as one Securon SR (240mg) tablet in the morning and one Half Securon SR (120mg) tablet in the evening, on a daily basis.',
 src:'SmPC — Securon SR 240 mg modified-release tablets (verapamil hydrochloride) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/6243/smpc'};
function dsVerapamilSrHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])verapamil([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 const sr=/(^|[^a-z])(sr|s\.r|retard|mr|m\.r|prolonged|ext|extended|modified)([^a-z]|$)/.test(all);
 if(!sr) return '';
 if(/amp|vial|أمبول|فيال|حقن|i\.v|iv /.test(all)) return '';
 if(!/tab|cap|قرص|كبسولة|كبسول/.test(all)) return '';
 const C=window.DS_VER;
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">فيراباميل ممتد المفعول (كبار) — الضغط العالي والذبحة الصدرية</div>
 <div class="ds-dose-big">${(mg===240)?`الجرعة حسب الاستطباب — 240 مجم مرة واحدة أو مرتين في اليوم (شوف الصفوف تحت)`:`من تركيز ${mg} مجم — الجرعة والمدة حسب الاستطباب (شوف الصفوف تحت)`}</div>
 <div class="ds-dose-sub">الضغط العالي: 240 مجم مرة واحدة في اليوم — ولو مش متظبط بعد أسبوع على الأقل توصل 480 مجم على جرعتين${(mg&&mg!==240)?' <b>(تركيزات تانية — مش من العلبة دي)</b>':''}<br>الذبحة الصدرية: 240 مجم مرتين في اليوم${(mg&&mg!==240)?' <b>(تركيز تاني — مش من العلبة دي)</b>':''}<br>بعد جلطة القلب (وقاية ثانوية، بعد أسبوع على الأقل): 360 مجم في اليوم مقسمة${(mg&&mg!==360)?' <b>(تركيز تاني — مش من العلبة دي)</b>':''}<br>المريض الجديد على فيراباميل: ممكن يبدأ بـ120 مجم في اليوم${(mg&&mg!==120)?' <b>(تركيز تاني — مش من العلبة دي)</b>':''}</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('القرص بيتاخد بكوباية مياه كافية، مع الأكل أو بعده بشوية — وممنوع يمضغ أو يتشفط. القرص ممكن يتقسم نصين من غير ما يتأثر مفعوله الممتد.')}</div>`;
}catch(e){ return ''; }}

window.DS_VERIR={
 q:'The dose of verapamil hydrochloride should be adjusted individually in accordance with the severity of disease. Long-standing clinical experience shows that the average daily dose in all indications is between 240 mg and 360 mg. The daily dose should not exceed 480 mg on a long-term basis … For the treatment of angina, including Prinzmetal’s angina, the usual dose is 120 mg 3 to 4 times daily. Although 80 mg 3 times daily may be adequate in many patients with angina of effort, doses below 120 mg 3 times daily are unlikely to be effective in angina of rest and Prinzmetal’s angina. … In cases of supraventricular tachycardia the usual dose is 40 mg to 120 mg 3 to 4 times daily according to the severity of the patient’s condition. … For the treatment of essential hypertension the usual dose is 40 mg to 120 mg 3 to 4 times daily. In long-term treatment, a total daily dose of 480 mg should not be exceeded.',
 src:'SmPC — Isoptin 40 mg film-coated tablets (verapamil hydrochloride) — HPRA, Ireland (مرجع دولي)',url:'https://medicines.ie/medicines/isoptin-80-mg-film-coated-tablets~A0000824/document/spc/025629/file'};
function dsVerapamilIrHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])verapamil([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(/(^|[^a-z])(sr|s\.r|retard|mr|m\.r|prolonged|ext|extended|modified)([^a-z]|$)/.test(all)) return '';
 if(/amp|vial|أمبول|فيال|حقن|i\.v|iv |susp|syrup|شراب|محلول|قطرة/.test(all)) return '';
 if(!/tab|قرص|أقراص/.test(all)) return '';
 const C=window.DS_VERIR;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">فيراباميل أقراص عادية (كبار) — الضغط العالي والذبحة واضطراب ضربات القلب</div>
 <div class="ds-dose-big">الجرعة 3–4 مرات في اليوم — من 40 لـ120 مجم للمرة حسب الاستطباب (شوف الصفوف تحت)</div>
 <div class="ds-dose-sub">الذبحة الصدرية (بما فيها برينزميتال): 120 مجم 3–4 مرات في اليوم — و80 مجم 3 مرات ممكن تكفي في ذبحة المجهود<br>تسرع القلب فوق البطيني: 40–120 مجم 3–4 مرات في اليوم حسب شدة الحالة<br>الضغط العالي الأساسي: 40–120 مجم 3–4 مرات في اليوم<br>متوسط الجرعة اليومية في كل الاستطبابات 240–360 مجم، وأقصى 480 مجم في اليوم على المدى الطويل<br>أقراص 40 مجم للمرضى المتوقع استجابتهم لجرعات قليلة (كبار السن أو قصور كبدي)</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('الجرعة بتتظبط لكل مريض لوحده حسب شدة الحالة. ماتوقفش الدواء فجأة بعد استخدام طويل — لازم تقليل تدريجي.')}</div>`;
}catch(e){ return ''; }}

window.DS_LEVO={
 q:'Patients under 50 years age: Initially 100 micrograms daily, preferably taken before breakfast or the first meal of the day. Adjust at three to four week intervals by 50 micrograms until normal metabolism is steadily maintained. The final daily dose may be up to 100 to 200 micrograms. … Patients over 50 years age: a. Without cardiac disease: Initially, it is not advisable to exceed 50 micrograms daily. … the daily dose may be increased by 50 micrograms at intervals of every 3-4 weeks … The final daily dose may be up to 50 to 200 micrograms. b. With cardiac disease: Where there is cardiac disease, 25 micrograms daily or 50 micrograms on alternate days is more suitable. … the daily dose may be increased by 25 micrograms at intervals of every 4 weeks … The final daily dose may be up to 50 to 200 micrograms.',
 src:'SmPC — Eltroxin 50 microgram tablets (levothyroxine sodium) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/434/smpc'};
function dsLevothyroxineHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])levothyroxine([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(/amp|vial|أمبول|فيال|حقن|susp|syrup|شراب|محلول|قطرة|drops/.test(all)) return '';
 if(!/tab|قرص|أقراص/.test(all)) return '';
 const C=window.DS_LEVO;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ليفوثيروكسين أقراص (كبار) — قصور الغدة الدرقية</div>
 <div class="ds-dose-big">الجرعة حسب السن وحالة القلب — من 25 لـ100 ميكروجرام كبداية (شوف الصفوف تحت)</div>
 <div class="ds-dose-sub">أقل من 50 سنة: 100 ميكروجرام مرة واحدة في اليوم — وتتظبط كل 3–4 أسابيع بزيادة 50 ميكروجرام · الجرعة النهائية 100–200<br>فوق 50 سنة بدون مرض قلب: ما تتعداش 50 ميكروجرام في البداية — تزيد 50 كل 3–4 أسابيع · النهائية 50–200<br>فوق 50 سنة مع مرض قلب: 25 ميكروجرام في اليوم أو 50 ميكروجرام يوم بعد يوم — تزيد 25 كل 4 أسابيع · النهائية 50–200<br>كبار السن: نفس قواعد فوق 50 سنة</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('قبل الفطار أو أول وجبة في اليوم، على معدة فاضية. لازم متابعة بـTSH وتظبيط الجرعة بالتدريج — الزيادة السريعة خطر لو فيه مرض قلب. جرعة الأطفال بتتحسب بالمتر المربع — راجع النشرة أو الطبيب.')}</div>`;
}catch(e){ return ''; }}

window.DS_MIN={
 m5:{q:'Men aged 18-65: Hair and scalp should be thoroughly dry prior to topical application of Regaine for Men Extra Strength Scalp Solution 5% w/v Cutaneous Solution. A dose of 1 ml … should be applied to the total affected areas of the scalp twice daily. The total dosage should not exceed 2 ml. If fingertips are used to facilitate drug application, hands should be washed afterwards. It may take twice daily applications for 2 months or more before evidence of hair growth can be expected. … Users should discontinue treatment if there is no improvement after one year.',
  src:'SmPC — Regaine for Men Extra Strength Scalp Solution 5% w/v (minoxidil) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/5765/smpc'},
 m2:{q:'Women aged 18-65: Hair and scalp should be thoroughly dry prior to topical application of Regaine for Women Regular Strength. A dose of 1 ml … cutaneous solution should be applied to the total affected areas of the scalp twice daily. The total dosage should not exceed 2 ml. If fingertips are used to facilitate drug application, hands should be washed afterwards. It may take twice daily applications for four months or more before evidence of hair growth can be expected. … Users should discontinue treatment if there is no improvement after one year.',
  src:'SmPC — Regaine for Women Regular Strength (minoxidil 2%) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/102/smpc'}};
function dsMinoxidilTopHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])minoxidil([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(/tab|قرص|أقراص/.test(all)) return dsUnderReviewCard(row,'نشرة مينوكسيديل المتاحة للاستخدام على الفروة بس — الأقراص الفموية محتاجة نشرة الأقراص قبل أي رقم.','');
 if(/foam|فوم|spray|بخاخ|gel|جل|cream|كريم|shampoo|شامبو/.test(all)) return '';
 const isLiq=/لوشن|محلول/.test(all)||/solution|lotion/.test(all);
 if(!isLiq) return '';
 const pct=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*%/)||en.match(/(\d+(?:\.\d+)?)\s*%/)||[])[1]||0);
 if(pct!==2&&pct!==5) return '';
 const C=(pct===5)?C5():C2();
 function C5(){return window.DS_MIN.m5;} function C2(){return window.DS_MIN.m2;}
 const k=(pct===5)?window.DS_MIN.m5:window.DS_MIN.m2;
 const who=(pct===5)?'رجال 18–65 سنة':'نساء 18–65 سنة';
 const wait=(pct===5)?'شهرين':'4 شهور';
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">مينوكسيديل ${esc(String(pct))}% محلول/لوشن للفروة — تساقط الشعر (${esc(who)})</div>
 <div class="ds-dose-big">1 مل على فروة جافة تمامًا مرتين في اليوم — وأقصى 2 مل في اليوم</div>
 <div class="ds-dose-sub">بيتحط على كل المنطقة المصابة من الفروة · النتيجة بتبان بعد ${esc(wait)} أو أكتر من الاستخدام المنتظم · لو مفيش تحسّن بعد سنة يتوقف · الشعر اللي طلع بيرجع يتساقط 3–4 شهور بعد التوقف</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(k.q)}</div>
 <div class="ds-src">${esc(k.src)} · <a href="${esc(k.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('الفروة لازم تكون ناشفة قبل التحطيط. لو استخدمت صوابعك في التوزيع اغسل إيديك بعدها. ممنوع على الوجه أو أي منطقة تانية من الجسم.')}</div>`;
}catch(e){ return ''; }}

window.DS_CLINT={
 q:'Apply a thin film of this medicine twice daily to the affected area. … Shake well before use.',
 src:'SmPC — Dalacin T Topical Lotion (clindamycin) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/3844/smpc'};
window.DS_CLINV={
 q:'One applicator full intravaginally at bedtime for 7 consecutive days. … In patients for whom a shorter treatment course is desirable, a 3 day regimen has been shown to be effective.',
 src:'SmPC — Dalacin Cream 2% (clindamycin) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/1080/smpc'};
function dsClindamycinTopHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])clindamycin([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/top|محلول|لوشن|soln|solution|lotion/.test(all)) return '';
 if(/gel|جل|cream|كريم|foam|فوم|vag|cap|كبسول|amp|vial|ovule|لبوس/.test(all)) return '';
 const C=window.DS_CLINT;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">كليندامايسين موضعي (كبار) — حبوب الشباب</div>
 <div class="ds-dose-big">طبقة رقيقة على المكان المصاب مرتين في اليوم</div>
 <div class="ds-dose-sub">يترج كويس قبل الاستخدام · ممنوع على العين أو الشفايف أو الجروح المفتوحة</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('بيتحط على الجلد الناشف بعد الغسيل. لو حصل جفاف أو لسعة شديدة قلل عدد المرات واتكلم مع الطبيب.')}</div>`;
}catch(e){ return ''; }}
function dsClindamycinVagHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])clindamycin([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/vag|مهبل/.test(all)) return '';
 if(!/cream|كريم/.test(all)) return '';
 if(/ovule|لبوس|cap|كبسول/.test(all)) return '';
 const C=window.DS_CLINV;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">كليندامايسين كريم مهبلي 2% (كبار) — التهاب المهبل البكتيري</div>
 <div class="ds-dose-big">أبليكيتر كامل مرة واحدة قبل النوم — 7 أيام متتالية</div>
 <div class="ds-dose-sub">أبليكيتر 2% = 5 جم كريم = 100 مجم كليندامايسين (محسوب من تركيز 2%) · ولو مطلوب كورس أقصر: 3 أيام بنفس الطريقة</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('بيتحط جوه المهبل قبل النوم. الكريم زيتي وممكن يضعف مفعول الواقي الذكري واللاتكس لمدة 3–5 أيام بعد الاستخدام.')}</div>`;
}catch(e){ return ''; }}

window.DS_MTX={
 q:'In the treatment of psoriasis and rheumatoid arthritis, Methotrexate 2.5 mg Tablets (methotrexate) must only be taken once a week. Dosage errors in the use of Methotrexate 2.5 mg Tablets (methotrexate) can result in serious adverse reactions, including death. … Rheumatoid arthritis: It is recommended that a test dose of 5-10 mg should be administered, one week prior to therapy to detect idiosyncratic adverse reactions. In adults with severe, active classical or definite rheumatoid arthritis who are unresponsive or intolerant to conventional therapy, the recommended initial dose is 7.5 mg methotrexate once weekly. The schedule may be adjusted gradually to achieve an optimal response but should not exceed a total weekly dose of 20 mg. … Psoriasis: … In most cases of severe uncontrolled psoriasis, unresponsive to conventional therapy, 10-25 mg orally once a week and adjusted by the patient\'s response is recommended. The prescriber should specify the day of intake on the prescription.',
 src:'SmPC — Methotrexate 2.5 mg Tablets (emc, UK) — مرجع دولي',url:'https://www.medicines.org.uk/emc/product/511/smpc'};
function dsMethotrexateHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])methotrexate([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/tab|قرص|أقراص/.test(all)) return '';
 if(/vial|فيال|amp|أمبول|حقن|inj|syringe|سرنجة|محلول/.test(all)) return '';
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 if(!mg) return '';
 const cnt=n=>{const k=Math.round(n/mg);return (Math.abs(n/mg-k)<1e-9)?k:0;};
 const c75=cnt(7.5), c20=cnt(20);
 const C=window.DS_MTX;
 const warn='<div style="background:#fdecea;border:1px solid #f2b8b5;color:#a01a12;font-weight:800;padding:10px 12px;border-radius:10px;margin-bottom:10px;font-size:16px;">⚠ ميثوتريكسات: جرعة أسبوعية مرة واحدة. الجرعة اليومية خطأ قاتل (تحذير MHRA لكل دواعي الاستخدام، ومنها الأمراض المناعية).</div>';
 return '<!--DSF-->'+warn+`<div class="ds-dose-big" style="font-size:17px;">ميثوتريكسات أقراص — جرعة أسبوعية (روماتويد أو صدفية)</div>
 <div class="ds-dose-big">مرة واحدة أسبوعيًا في نفس اليوم كل أسبوع — أبدًا مش كل يوم</div>
 <div class="ds-dose-sub">الروماتويد: 7.5 مجم مرة واحدة أسبوعيًا كبداية${c75?` (${c75} أقراص من تركيز ${mg} مجم — محسوب)`:''} — وتتظبط بالتدريج بحد أقصى 20 مجم في الأسبوع${c20?` (${c20} أقراص — محسوب)`:''}<br>الصدفية: 10–25 مجم مرة واحدة أسبوعيًا حسب الاستجابة<br>جرعة اختبار 5–10 مجم قبل بدء العلاج بأسبوع<br>الطبيب لازم يحدد يوم الأخذ في الروشتة — والالتزام بالنظام الأسبوعي شرط للعلاج</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('بياخد معاه حمض فوليك حسب تعليمات الطبيب، ومتابعة تحاليل دم وكبد بانتظام. ممنوع في الحمل. الأطفال: الجرعة مش معتمدة إلا في علاج الأورام — راجع الطبيب.')}</div>`;
}catch(e){ return ''; }}

window.DS_ALND={
 q:'• Treatment of Osteoporosis in Postmenopausal Women and in Men The recommended dosage is one 70 mg tablet once weekly or one 10 mg tablet once daily. • Prevention of Osteoporosis in Postmenopausal Women The recommended dosage is 5 mg once a day. • Treatment and Prevention of Glucocorticoid-Induced Osteoporosis in Men and Women The recommended dosage is 5 mg once a day, except for postmenopausal women not receiving estrogen, for whom the recommended dosage is 10 mg once a day. • Paget\'s Disease of Bone in Men and Women The recommended treatment regimen is 40 mg once a day for six months.',
 src:'Product monograph — Alendronate Sodium Tablets 5 / 10 / 40 / 70 mg (Health Canada) — مرجع دولي',url:'https://pdf.hres.ca/dpd_pm/00075334.PDF'};
window.DS_ALN={
 q:'The recommended dosage is one 70 mg tablet once weekly. … Patients should be instructed that if they miss a dose of Alendronic Acid Once Weekly, they should take one tablet on the morning after they remember. They should not take two tablets on the same day but should return to taking one tablet once a week, as originally scheduled on their chosen day. … Alendronate is not recommended for patients with renal impairment where creatinine clearance is less than 35 ml/min.',
 src:'SmPC — Alendronic Acid 70 mg tablets (emc, UK) — مرجع دولي',url:'https://www.medicines.org.uk/emc/product/5206/smpc'};
function dsAlendronateHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])alendron/i.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/tab|قرص|أقراص/.test(all)) return '';
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 if(!mg) return dsUnderReviewCard(row,'التركيز مش واضح في اسم الصنف — محتاج النشرة قبل أي رقم.','');
 const C=window.DS_ALN;
 const weekly=(Math.abs(mg-70)<1e-9)||(Math.abs(mg-35)<1e-9);
 if(!weekly){
  if(!(Math.abs(mg-10)<1e-9||Math.abs(mg-5)<1e-9||Math.abs(mg-40)<1e-9)) return dsUnderReviewCard(row,'تركيز أليندرونات غير معتاد — محتاج النشرة قبل أي رقم.','');
  const D=window.DS_ALND;
  const note='<div style="background:#fff4e5;border:1px solid #ffd8a8;color:#8a4b00;font-weight:700;padding:8px 12px;border-radius:10px;margin-bottom:10px;font-size:15px;">تنبيه: ده التركيز اليومي — مختلف عن 70 مجم اللي بيتاخد مرة واحدة في الأسبوع</div>';
  const row40='قرص واحد مرة واحدة في اليوم لمدة 6 شهور — لمرض باجيت في العظام (بعد تأكيد التشخيص)';
  const rows=(Math.abs(mg-40)<1e-9)
    ? row40
    : (Math.abs(mg-10)<1e-9
      ? 'علاج هشاشة العظام بعد سن اليأس أو عند الرجال: قرص واحد 10 مجم مرة واحدة في اليوم<br>الهشاشة الناتجة عن الكورتيزون (ستات بعد سن اليأس مش على إستروجين): 10 مجم مرة واحدة في اليوم'
      : 'الوقاية من هشاشة العظام بعد سن اليأس: 5 مجم مرة واحدة في اليوم<br>الهشاشة الناتجة عن الكورتيزون (غير الحالة اللي بتاخد 10 مجم): 5 مجم مرة واحدة في اليوم');
  return '<!--DSF-->'+note+`<div class="ds-dose-big" style="font-size:17px;">أليندرونات ${esc(String(mg))} مجم — جرعة يومية (كبار)</div>
  <div class="ds-dose-big">قرص واحد مرة واحدة في اليوم — الصبح على معدة فاضية</div>
  <div class="ds-dose-sub">${rows}${(Math.abs(mg-10)<1e-9||Math.abs(mg-5)<1e-9)?' <b>(الصف التاني تركيز تاني — مش من العلبة دي)</b>':''}<br>30 دقيقة قبل أول أكل أو شرب أو دواء، وبمياه سادة بس، وتفضل واقف أو قاعد منتصب<br>مش منصوح بيه لو كرياتينين كلييرنس أقل من 35 مل/دقيقة، ولا للأطفال تحت 18 سنة</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(D.q)}</div>
  <div class="ds-src">${esc(D.src)} · <a href="${esc(D.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 const warn='<div style="background:#fdecea;border:1px solid #f2b8b5;color:#a01a12;font-weight:800;padding:10px 12px;border-radius:10px;margin-bottom:10px;font-size:16px;">⚠ أليندرونات '+esc(String(mg))+' مجم جرعة أسبوعية — الجرعة اليومية خطر</div>';
 return '<!--DSF-->'+warn+`<div class="ds-dose-big" style="font-size:17px;">أليندرونات ${esc(String(mg))} مجم — هشاشة العظام (كبار)</div>
 <div class="ds-dose-big">قرص واحد مرة واحدة أسبوعيًا — في نفس اليوم كل أسبوع، الصبح على معدة فاضية</div>
 <div class="ds-dose-sub">لو نسيت الجرعة: خدها صباح اليوم اللي تفتكر فيه — وممنوع قرصين في نفس اليوم، وارجع ليومك الأصلي<br>بيتبلع بمياه سادة بس، وتفضل واقف أو قاعد منتصب 30 دقيقة بعده ومن غير أكل<br>مش منصوح بيه لو كرياتينين كلييرنس أقل من 35 مل/دقيقة، ولا للأطفال تحت 18 سنة<br>الاستمرار بعد 5 سنين بيتقيّم مع الطبيب</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_MELS={
 q:'Rectal use … Rheumatoid arthritis, ankylosing spondylitis: 15 mg/day (one 15 mg suppository/day). … According to the therapeutic response, the dose may be reduced to 7.5 mg/day (one 7.5 mg suppository/day). DO NOT EXCEED THE DOSE OF 15 MG/DAY.',
 src:'SmPC — Meloxicam 15 mg suppositories (HPRA, Ireland) — مرجع دولي',url:'https://assets.hpra.ie/products/Human/21377/LicenseSPC_PA0775-001-003_15032011154407.pdf'};
window.DS_MEL={
 q:'The daily dose should be taken all at once. … Exacerbations of osteoarthrosis: 7.5 mg/day. If necessary, in the absence of improvement, the dose may be increased to 15 mg/day. … Rheumatoid arthritis, ankylosing spondylitis: 15 mg/day. According to the therapeutic response, the dose may be reduced to 7.5 mg/day … DO NOT EXCEED THE DOSE OF 15MG/DAY. … The recommended dose for long term treatment of rheumatoid arthritis and ankylosing spondylitis in elderly patients is 7.5 mg per day.',
 src:'SmPC — Meloxicam 7.5 mg Tablets (emc, UK) — مرجع دولي',url:'https://www.medicines.org.uk/emc/product/15474/smpc'};
function dsMeloxicamHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])meloxicam([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 const isSupp=/supp|لبوس|rectal|تحاميل/.test(all);
 if(!isSupp && !/tab|cap|قرص|أقراص|كبسول/.test(all)) return '';
 if(/amp|أمبول|فيال|vial|حقن|inj/.test(all)) return '';
 const C=window.DS_MEL;
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 if(/supp|لبوس|rectal|تحاميل/.test(all)){
  const mgS=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
  if(!(Math.abs(mgS-15)<1e-9||Math.abs(mgS-7.5)<1e-9)) return dsUnderReviewCard(row,'النشرة المتاحة للبوس 7.5 و15 مجم — التركيز ده محتاج مصدره.','');
  const S=window.DS_MELS;
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ميلوكسيكام لبوس ${esc(String(mgS))} مجم (كبار) — ألم والتهاب المفاصل</div>
  <div class="ds-dose-big">لبوسة واحدة ${esc(String(mgS))} مجم في اليوم${Math.abs(mgS-15)<1e-9?' — وممكن تنزل لـ7.5 مجم حسب الاستجابة (تركيز تاني)':''}</div>
  <div class="ds-dose-sub">الروماتويد والتهاب الفقار اللاصق: 15 مجم في اليوم (لبوسة 15 مجم)${Math.abs(mgS-15)>1e-9?' <b>(تركيز تاني — مش من العلبة دي)</b>':''}<br>حسب الاستجابة ممكن الجرعة تقل لـ7.5 مجم في اليوم (لبوسة 7.5 مجم)${Math.abs(mgS-7.5)>1e-9?' <b>(تركيز تاني — مش من العلبة دي)</b>':''}<br>ممنوع تزيد عن 15 مجم في اليوم</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(S.q)}</div>
  <div class="ds-src">${esc(S.src)} · <a href="${esc(S.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('للاستخدام المستقيمي بس. أقل جرعة فعالة لأقصر مدة، وممنوع مع NSAID تاني.')}</div>`;
 }
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ميلوكسيكام أقراص/كبسولات (كبار) — ألم والتهاب المفاصل</div>
 <div class="ds-dose-big">قرص واحد من تركيز ${mg||''} مجم مرة واحدة في اليوم — والجرعة الكلية حسب الاستطباب (شوف الصفوف تحت)</div>
 <div class="ds-dose-sub">خشونة المفاصل (نوبات): 7.5 مجم في اليوم، وتزيد لـ15 مجم لو مفيش تحسن${(mg&&Math.abs(mg-7.5)>1e-9)?' <b>(تركيزات تانية — مش من العلبة دي)</b>':''}<br>الروماتويد والتهاب الفقار اللاصق: 15 مجم في اليوم، وتقل لـ7.5 حسب الاستجابة${(mg&&Math.abs(mg-15)>1e-9)?' <b>(تركيزات تانية — مش من العلبة دي)</b>':''}<br>كبار السن على المدى الطويل (روماتويد أو فقار): 7.5 مجم في اليوم${(mg&&Math.abs(mg-7.5)>1e-9)?' <b>(تركيز تاني — مش من العلبة دي)</b>':''}<br>أقصى جرعة 15 مجم في اليوم — ممنوع الزيادة</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('الجرعة كلها مرة واحدة، وأقل جرعة فعالة لأقصر مدة. ممنوع مع NSAID تاني (زي الإيبوبروفين أو الأسبرين)، وبيتقفل في قصور القلب والقرحة النشطة والقصور الكلوي الشديد.')}</div>`;
}catch(e){ return ''; }}

window.DS_TERB={
 tab:{q:'Adults: 250 mg once daily however, the duration of treatment will vary according to the indication and the severity of the infection. … Tinea pedis (interdigital, plantar/moccasin type): 2 to 6 weeks … Tinea corporis: 2 to 4 weeks … Tinea cruris: 2 to 4 weeks … Onychomycosis The duration of treatment is usually between 6 weeks and 3 months. Treatment of 6 weeks for onychomycosis of the finger nails is generally sufficient. Regarding onychomycosis of the toe nails, a 12 week treatment is usually sufficient',
  src:'SmPC — Terbinafine 250 mg Tablets (emc, UK) — مرجع دولي',url:'https://www.medicines.org.uk/emc/product/7133/smpc'},
 cr:{q:'Adults and adolescents (>12 years of age) … Terbinafine can be applied once or twice daily. … Tinea pedis: 1 week. … Tinea cruris and Tinea corporis: 1 to 2 weeks. … Cutaneous candida: 2 weeks. … Pityriasis versicolor: 2 weeks. … If no improvement is obtained after 2 weeks, the diagnosis should be re-evaluated.',
  src:'SmPC — Terbinafine 1 % Cream (emc, UK) — مرجع دولي',url:'https://www.medicines.org.uk/emc/product/12831/smpc'}};
function dsTerbinafineHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])terbinafine([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 const T=window.DS_TERB;
 if(/tab|قرص|أقراص/.test(all)&&!/cream|كريم|spray|بخاخ|gel|جل/.test(all)){
  const mgT=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
  if(mgT && Math.abs(mgT-250)>1e-9) return dsUnderReviewCard(row,'النشرة المتاحة لتيربينافين 250 مجم بس — التركيز ده محتاج نشرة التركيز نفسه قبل أي رقم.','');
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">تيربينافين أقراص 250 مجم (كبار) — فطريات الجلد والأظافر</div>
  <div class="ds-dose-big">قرص واحد 250 مجم مرة واحدة في اليوم — والمدة حسب المكان (شوف الصفوف تحت)</div>
  <div class="ds-dose-sub">قدم الرياضي (بين الصوابع أو باطن القدم): 2–6 أسابيع<br>فطريات الجسم أو الأربية: 2–4 أسابيع<br>أظافر الصوابع: 6 أسابيع · أظافر الرجلين: 12 أسبوع عادةً (وممكن أطول لو النمو بطيء)<br>التحسّن الكامل ممكن يتأخر أسابيع بعد القضاء على الفطر</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(T.tab.q)}</div>
  <div class="ds-src">${esc(T.tab.src)} · <a href="${esc(T.tab.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('بيتاخد مع الأكل أو من غيره. لازم تحاليل كبد قبل العلاج لو فيه تاريخ كبدي. مش منصوح بيه للأطفال تحت 18 سنة.')}</div>`;
 }
 if(/spray|بخاخ/.test(all)&&/1\s*%|١\s*%/.test(all)){
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">تيربينافين بخاخ 1% (كبار 16 سنة وأكثر) — فطريات الجلد</div>
  <div class="ds-dose-big">بخة مرة واحدة يوميًا لمدة أسبوع</div>
  <div class="ds-dose-sub">قدم الرياضي (بين الصوابع) وفطريات الأربية: مرة يوميًا لمدة أسبوع<br>لو مفيش تحسّن بعد أسبوعين، التشخيص يتُراجع</div>
  <div class="ds-quote" style="margin-top:8px;">${esc('Adults: Lamisil AT 1% Spray is applied once daily, for one week. Duration and frequency of treatment: Interdigital type tinea pedis, and tinea cruris: Once a day for one week. Relief of clinical symptoms usually occurs within a few days. Irregular use or premature discontinuation of treatment carries the risk of recurrence. If there are no signs of improvement after two weeks, a physician should be consulted.')}</div>
  <div class="ds-src">SmPC — Lamisil AT 1% Spray (emc, UK) · <a href="https://www.medicines.org.uk/emc/product/6324/smpc" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('يتجنب ملامسة العين. مش للأطفال أقل من 16 سنة.')}</div>`;
 }
 if(/cream|كريم/.test(all)&&/1\s*%|١\s*%/.test(all)){
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">تيربينافين كريم 1% (كبار وأكبر من 12 سنة) — فطريات الجلد</div>
  <div class="ds-dose-big">مرة أو مرتين في اليوم على المكان المصاب — والمدة حسب النوع (شوف تحت)</div>
  <div class="ds-dose-sub">قدم الرياضي: أسبوع واحد<br>فطريات الجسم أو الأربية: 1–2 أسبوع<br>كانديدا الجلد: أسبوعين<br>النخالية المبرقشة: أسبوعين<br>لو مفيش تحسّن بعد أسبوعين، التشخيص يتُراجع</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(T.cr.q)}</div>
  <div class="ds-src">${esc(T.cr.src)} · <a href="${esc(T.cr.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
  <div class="ds-hint" style="margin-top:6px;">${esc('بيتحط على الجلد الناشف بعد الغسيل والتجفيف، ويغطي المنطقة المصابة واللي حواليها بشوية. مش منصوح بيه للأطفال تحت 12 سنة.')}</div>`;
 }
 return '';
}catch(e){ return ''; }}

window.DS_PIR={
 q:'The maximum recommended daily dose is 20mg. … Rheumatoid arthritis osteoarthritis, ankylosing spondylitis: The recommended starting dose is 20mg given as a single daily dose. The majority of patients will be maintained on 20mg daily. A relatively small group of patients may be maintained on 10mg daily. Some patients may require up to 30mg daily given in single or divided doses. Long-term administration of doses 30mg or higher carries an increased risk of gastro-intestinal side effects. … The benefit and tolerability of treatment should be reviewed within 14 days.',
 src:'SmPC — Piroxicam Capsules 20 mg (emc, UK) — مرجع دولي',url:'https://www.medicines.org.uk/emc/product/14312/smpc'};
function dsPiroxicamHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])piroxicam([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(/gel|جل|supp|لبوس|amp|أمبول|فيال|vial|حقن|inj/.test(all)) return '';
 if(!/tab|cap|قرص|أقراص|كبسول/.test(all)) return '';
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 const cnt=(mg&&Math.abs(20/mg-Math.round(20/mg))<1e-9&&Math.abs(20/mg-1)>1e-9)?` (= ${Math.round(20/mg)} من تركيز ${mg} مجم — محسوب)`:'';
 const C=window.DS_PIR;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">بيروكسيكام (كبار) — ألم والتهاب المفاصل</div>
 <div class="ds-dose-big">${(Math.abs(mg-20)<1e-9)?`كبسولة/قرص واحد 20 مجم مرة واحدة في اليوم كبداية`:`${(mg&&Math.abs(20/mg-Math.round(20/mg))<1e-9)?Math.round(20/mg):1} من تركيز ${mg} مجم في اليوم كبداية (الجرعة 20 مجم)`}</div>
 <div class="ds-dose-sub">مجموعة صغيرة بتفضل على 10 مجم في اليوم${(mg&&Math.abs(mg-10)>1e-9)?' <b>(تركيز تاني — مش من العلبة دي)</b>':''}<br>السقف الموصى بيه 20 مجم في اليوم · جرعات 30 مجم أو أكتر على المدى الطويل بتزود خطر مشاكل الجهاز الهضمي<br>الفايدة والتحمّل يتُراجعوا خلال 14 يوم</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('يتاخد مع الأكل أو بعده. أقل جرعة فعالة لأقصر مدة، وممكن يحتاج دواء واقي للمعدة خصوصًا لكبار السن. ممنوع مع NSAID تاني.')}</div>`;
}catch(e){ return ''; }}

window.DS_BISA={
 q:'Adults and children over 10 years: 1 suppository (10 mg) daily for immediate effect. … Children 4 – 10 years: 1 suppository (5 mg) daily for immediate effect. … It is recommended to start with the lowest dose. The dose may be adjusted up to the maximum recommended dose to produce regular stools. … The maximum daily dose should not be exceeded.',
 src:'SmPC — Dulcolax Suppositories (bisacodyl) — emc, UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/5505/smpc'};
function dsBisacodylHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])bisacodyl([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/لبوس|supp|rectal|تحاميل/.test(all)) return '';
 const mgB=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 if(Math.abs(mgB-10)>1e-9) return '';
 const C=window.DS_BISA;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">بيساكوديل لبوس 10 مجم (كبار وأكبر من 10 سنين) — إمساك</div>
 <div class="ds-dose-big">لبوسة واحدة 10 مجم في اليوم — ومفعولها بيبدأ خلال دقايق</div>
 <div class="ds-dose-sub">أطفال من 4 لـ10 سنين: لبوسة 5 مجم في اليوم (تركيز تاني — مش من العلبة دي)<br>ابدأ بأقل جرعة وزوّد لحد أقصى جرعة مسموحة عشان تظبط الإخراج<br>للاستخدام قصير المدى في الإمساك — والسقف اليومي ما يتعداش</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('بيتحط جوه المستقيم. الاستخدام الطويل بيضعف حركة الأمعاء — استخدمه لفترة قصيرة بس.')}</div>`;
}catch(e){ return ''; }}

window.DS_GLY={
 q:'RECOMMENDED DOSES AND DOSAGE SCHEDULES — One suppository as required. The suppository should be dipped in water before insertion.',
 src:'SmPC — Glycerin Suppositories BP 4g Adult Size (emc, UK) — مرجع دولي',url:'https://www.medicines.org.uk/emc/product/4897/smpc'};
function dsGlycerinHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])(glycerin|glycerol)([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/لبوس|supp|rectal/.test(all)) return '';
 if(/infant|paed|child|أطفال|رضع/.test(all)) return '';
 if(!/adult|كبار/.test(all)) return '';
 const C=window.DS_GLY;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">جليسرين لبوس (كبار) — إمساك</div>
 <div class="ds-dose-big">لبوسة واحدة عند الحاجة — بتبلّها بماية قبل ما تحطها</div>
 <div class="ds-dose-sub">للاستخدام المستقيمي · للاستخدام من وقت للتاني، ولو الإمساك مستمر راجع الطبيب</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
 <div class="ds-hint" style="margin-top:6px;">${esc('بيتحط جوه المستقيم. لو الإمساك متكرر أو معاه ألم أو دم، محتاج تقييم طبي مش لبوس.')}</div>`;
}catch(e){ return ''; }}

window.DS_PIRA={
 q:'The daily dosage should begin at 7.2 g increasing by 4.8 g every three to four days up to a maximum of 24 g, divided in two or three doses. … Piracetam should be administered orally, and may be taken with or without food. The tablet(s) should be swallowed with liquid. It is recommended to take the daily dose in two to three sub-doses.',
 hint:'الاستطباب الوحيد المسجّل في النشرة دي هو الرجفة العضلية القشرية (myoclonus) مع علاجات تانية. الجرعة بتتظبط على وظايف الكلى — في القصور الكلوي بتتقلل، وفي الفشل الكلوي المتقدم ممنوع.',
 src800:'SmPC — Nootropil 800 mg film-coated tablets (piracetam) — emc, UK',u800:'https://www.medicines.org.uk/emc/product/101129/smpc',
 src1200:'SmPC — Nootropil 1200 mg film-coated tablets (piracetam) — emc, UK',u1200:'https://www.medicines.org.uk/emc/product/101131/smpc'};
function dsPiracetamHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])piracetam([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const nm=String(row&&row.en||'')+' '+String(row&&row.form||'')+' '+String(row&&row.strength||'');
 if(/ampoul|vial|inject|أمبول|فيال|حقن|i\.v|i\.m|infusion/i.test(nm))
   return dsUnderReviewCard(row,'جرعة البيراسيتام بالحقن بتتحدد في المستشفى — محتاجة مصدر مخصوص.','');
 if(/syrup|شراب|oral soln|oral solution/i.test(nm))
   return dsUnderReviewCard(row,'الشراب والمحلول الفموي محتاجين نشرة بالتركيز ده — مش هينفع كارت الأقراص.','');
 const st=(nm.match(/(\d{3,4})\s*(?:mg|مجم)/i)||[])[1];
 if(!st) return dsUnderReviewCard(row,'مفيش تركيز مسجّل للصنف — محتاج النشرة.','');
 const stv=parseInt(st,10);
 const C=window.DS_PIRA;
 const startTabs=Math.round(7200/stv), maxTabs=Math.round(24000/stv);
 if(stv!==800 && stv!==1200)
   return dsUnderReviewCard(row,'مصدرنا المتاح لمنتجات 800 و1200 مجم — محتاج نشرة بالتركيز ده قبل أي رقم.','');
 const big='ابدأ 7.2 جم يوميًا (='+startTabs+' قرص) مقسّمة على 2–3 جرعات، وزوّد 4.8 جم كل 3–4 أيام لحد أقصى 24 جم يوميًا (='+maxTabs+' قرص)';
 const src = stv===800?C.src800:C.src1200, url = stv===800?C.u800:C.u1200;
 return `<div class="ds-dose-big" style="font-size:17px;">بيراسيتام — الرجفة العضلية القشرية (myoclonus)</div>
  <div class="ds-dose-big">${esc(big)}</div>
  <div class="ds-dose-sub">عدد الأقراص محسوب من تركيز الصنف ده (${esc(String(stv))} مجم): 7.2 جم = ${esc(String(startTabs))} قرص · 24 جم = ${esc(String(maxTabs))} قرص</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
  <div class="ds-hint" style="margin-top:6px;">${esc(C.hint)}</div>
  <div class="ds-src">الجرعة منقولة حرفيًا من ${esc(src)} · <a href="${esc(url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

// ===== تاب الأطفال: احتياجات يومية موثقة للأطفال (RDA) من NIH ODS =====
window.DS_CHILD_RDA={
 'vitamin c':{ar:'فيتامين سي',unit:'مجم',bands:[['من الولادة لـ6 شهور','40',0,6],['7–12 شهر','50',6,12],['1–3 سنين','15',12,36],['4–8 سنين','25',36,96],['9–13 سنة','45',96,156]],
  en:[['Birth to 6 months','40 mg'],['Infants 7–12 months','50 mg'],['Children 1–3 years','15 mg'],['Children 4–8 years','25 mg'],['Children 9–13 years','45 mg']],
  src:'NIH Office of Dietary Supplements — Vitamin C (fact sheet)',url:'https://ods.od.nih.gov/factsheets/VitaminC-Consumer/'},
 'iron':{ar:'حديد',unit:'مجم',bands:[['من الولادة لـ6 شهور','0.27',0,6],['7–12 شهر','11',6,12],['1–3 سنين','7',12,36],['4–8 سنين','10',36,96],['9–13 سنة','8',96,156]],
  en:[['Birth to 6 months','0.27 mg'],['Infants 7–12 months','11 mg'],['Children 1–3 years','7 mg'],['Children 4–8 years','10 mg'],['Children 9–13 years','8 mg']],
  src:'NIH Office of Dietary Supplements — Iron (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Iron-Consumer/'},
 'zinc':{ar:'زنك',unit:'مجم',bands:[['من الولادة لـ6 شهور','2',0,6],['7–12 شهر','3',6,12],['1–3 سنين','3',12,36],['4–8 سنين','5',36,96],['9–13 سنة','8',96,156]],
  en:[['Birth to 6 months','2 mg'],['Infants 7–12 months','3 mg'],['Children 1–3 years','3 mg'],['Children 4–8 years','5 mg'],['Children 9–13 years','8 mg']],
  src:'NIH Office of Dietary Supplements — Zinc (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Zinc-Consumer/'},
 'vitamin d3':{ar:'فيتامين د3',unit:'ميكروجرام',bands:[['من الولادة لـ12 شهر','10 ميكروجرام (400 وحدة)',0,12],['1–13 سنة','15 ميكروجرام (600 وحدة)',12,156]],
  en:[['Birth to 12 months','10 mcg (400 IU)'],['Children 1–13 years','15 mcg (600 IU)']],
  src:'NIH Office of Dietary Supplements — Vitamin D (fact sheet)',url:'https://ods.od.nih.gov/factsheets/VitaminD-Consumer/'},
 'calcium':{ar:'كالسيوم',unit:'مجم',bands:[['من الولادة لـ6 شهور','200',0,6],['7–12 شهر','260',6,12],['1–3 سنين','700',12,36],['4–8 سنين','1000',36,96],['9–13 سنة','1300',96,156]],
  en:[['Birth to 6 months','200 mg'],['Infants 7–12 months','260 mg'],['Children 1–3 years','700 mg'],['Children 4–8 years','1,000 mg'],['Children 9–13 years','1,300 mg']],
  src:'NIH Office of Dietary Supplements — Calcium (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Calcium-Consumer/'},
 'biotin':{ar:'بيوتين',unit:'ميكروجرام',bands:[['من الولادة لـ6 شهور','5',0,6],['7–12 شهر','6',6,12],['1–3 سنين','8',12,36],['4–8 سنين','12',36,96],['9–13 سنة','20',96,156]],
  en:[['Birth to 6 months','5 mcg'],['Infants 7–12 months','6 mcg'],['Children 1–3 years','8 mcg'],['Children 4–8 years','12 mcg'],['Children 9–13 years','20 mcg']],
  src:'NIH Office of Dietary Supplements — Biotin (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Biotin-Consumer/'},
 'folic acid':{ar:'حمض الفوليك',unit:'ميكروجرام DFE',bands:[['من الولادة لـ6 شهور','65',0,6],['7–12 شهر','80',6,12],['1–3 سنين','150',12,36],['4–8 سنين','200',36,96],['9–13 سنة','300',96,156]],
  en:[['Birth to 6 months','65 mcg DFE'],['Infants 7–12 months','80 mcg DFE'],['Children 1–3 years','150 mcg DFE'],['Children 4–8 years','200 mcg DFE'],['Children 9–13 years','300 mcg DFE']],
  src:'NIH Office of Dietary Supplements — Folate (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Folate-Consumer/'},
 'vitamin b12':{ar:'فيتامين ب12',unit:'ميكروجرام',bands:[['من الولادة لـ6 شهور','0.4',0,6],['7–12 شهر','0.5',6,12],['1–3 سنين','0.9',12,36],['4–8 سنين','1.2',36,96],['9–13 سنة','1.8',96,156]],
  en:[['Birth to 6 months','0.4 mcg'],['Infants 7–12 months','0.5 mcg'],['Children 1–3 years','0.9 mcg'],['Children 4–8 years','1.2 mcg'],['Children 9–13 years','1.8 mcg']],
  src:'NIH Office of Dietary Supplements — Vitamin B12 (fact sheet)',url:'https://ods.od.nih.gov/factsheets/VitaminB12-Consumer/'},
 'magnesium':{ar:'ماغنيسيوم',unit:'مجم',bands:[['من الولادة لـ6 شهور','30',0,6],['7–12 شهر','75',6,12],['1–3 سنين','80',12,36],['4–8 سنين','130',36,96],['9–13 سنة','240',96,156]],
  en:[['Birth to 6 months','30 mg'],['Infants 7–12 months','75 mg'],['Children 1–3 years','80 mg'],['Children 4–8 years','130 mg'],['Children 9–13 years','240 mg']],
  src:'NIH Office of Dietary Supplements — Magnesium (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Magnesium-Consumer/'},
 'vitamin e':{ar:'فيتامين هـ',unit:'مجم',bands:[['من الولادة لـ6 شهور','4',0,6],['7–12 شهر','5',6,12],['1–3 سنين','6',12,36],['4–8 سنين','7',36,96],['9–13 سنة','11',96,156]],
  en:[['Birth to 6 months','4 mg'],['Infants 7–12 months','5 mg'],['Children 1–3 years','6 mg'],['Children 4–8 years','7 mg'],['Children 9–13 years','11 mg']],
  src:'NIH Office of Dietary Supplements — Vitamin E (fact sheet)',url:'https://ods.od.nih.gov/factsheets/VitaminE-Consumer/'},
 'selenium':{ar:'سيلينيوم',unit:'ميكروجرام',bands:[['من الولادة لـ6 شهور','15',0,6],['7–12 شهر','20',6,12],['1–3 سنين','20',12,36],['4–8 سنين','30',36,96],['9–13 سنة','40',96,156]],
  en:[['Birth to 6 months','15 mcg'],['Infants 7–12 months','20 mcg'],['Children 1–3 years','20 mcg'],['Children 4–8 years','30 mcg'],['Children 9–13 years','40 mcg']],
  src:'NIH Office of Dietary Supplements — Selenium (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Selenium-Consumer/'},
 'chromium':{ar:'كروميوم',unit:'ميكروجرام',bands:[['من الولادة لـ6 شهور','0.2',0,6],['7–12 شهر','5.5',6,12],['1–3 سنين','11',12,36],['4–8 سنين','15',36,96],['9–13 سنة (أولاد / بنات)','25 / 21',96,156]],
  en:[['Birth to 6 months','0.2 mcg'],['Infants 7–12 months','5.5 mcg'],['Children 1–3 years','11 mcg'],['Children 4–8 years','15 mcg'],['Boys 9–13 years','25 mcg'],['Girls 9–13 years','21 mcg']],
  src:'NIH Office of Dietary Supplements — Chromium (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Chromium-Consumer/'},
 'potassium':{ar:'بوتاسيوم',unit:'مجم',bands:[['من الولادة لـ6 شهور','400',0,6],['7–12 شهر','860',6,12],['1–3 سنين','2000',12,36],['4–8 سنين','2300',36,96],['9–13 سنة (أولاد / بنات)','2500 / 2300',96,156]],
  en:[['Birth to 6 months','400 mg'],['Infants 7–12 months','860 mg'],['Children 1–3 years','2,000 mg'],['Children 4–8 years','2,300 mg'],['Children 9–13 years (boys)','2,500 mg'],['Children 9–13 years (girls)','2,300 mg']],
  src:'NIH Office of Dietary Supplements — Potassium (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Potassium-Consumer/'},
 'phosphorus':{ar:'فوسفور',unit:'مجم',bands:[['من الولادة لـ6 شهور','100',0,6],['7–12 شهر','275',6,12],['1–3 سنين','460',12,36],['4–8 سنين','500',36,96],['9–13 سنة','1250',96,156]],
  en:[['Birth to 6 months','100 mg'],['Infants 7–12 months','275 mg'],['Children 1–3 years','460 mg'],['Children 4–8 years','500 mg'],['Children 9–13 years','1,250 mg']],
  src:'NIH Office of Dietary Supplements — Phosphorus (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Phosphorus-Consumer/'},
 'copper':{ar:'نحاس',unit:'ميكروجرام',bands:[['من الولادة لـ6 شهور','200',0,6],['7–12 شهر','220',6,12],['1–3 سنين','340',12,36],['4–8 سنين','440',36,96],['9–13 سنة','700',96,156]],
  en:[['Birth to 6 months','200 mcg'],['Infants 7–12 months','220 mcg'],['Children 1–3 years','340 mcg'],['Children 4–8 years','440 mcg'],['Children 9–13 years','700 mcg']],
  src:'NIH Office of Dietary Supplements — Copper (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Copper-Consumer/'},
 'iodine':{ar:'يود',unit:'ميكروجرام',bands:[['من الولادة لـ6 شهور','110',0,6],['7–12 شهر','130',6,12],['1–8 سنين','90',12,96],['9–13 سنة','120',96,156]],
  en:[['Birth to 6 months','110 mcg'],['Infants 7–12 months','130 mcg'],['Children 1–8 years','90 mcg'],['Children 9–13 years','120 mcg']],
  src:'NIH Office of Dietary Supplements — Iodine (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Iodine-Consumer/'},
 'manganese':{ar:'منجنيز',unit:'مجم',bands:[['من الولادة لـ6 شهور','0.003',0,6],['7–12 شهر','0.6',6,12],['1–3 سنين','1.2',12,36],['4–8 سنين','1.5',36,96],['9–13 سنة (أولاد / بنات)','1.9 / 1.6',96,156]],
  en:[['Birth to 6 months','0.003 mg'],['Infants 7–12 months','0.6 mg'],['Children 1–3 years','1.2 mg'],['Children 4–8 years','1.5 mg'],['Boys 9–13 years','1.9 mg'],['Girls 9–13 years','1.6 mg']],
  src:'NIH Office of Dietary Supplements — Manganese (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Manganese-Consumer/'},
 'niacin':{ar:'نياسين',unit:'مجم NE',bands:[['من الولادة لـ6 شهور','2',0,6],['7–12 شهر','4',6,12],['1–3 سنين','6',12,36],['4–8 سنين','8',36,96],['9–13 سنة','12',96,156]],
  en:[['Birth to 6 months','2 mg'],['Infants 7–12 months','4 mg NE'],['Children 1–3 years','6 mg NE'],['Children 4–8 years','8 mg NE'],['Children 9–13 years','12 mg NE']],
  src:'NIH Office of Dietary Supplements — Niacin (fact sheet)',url:'https://ods.od.nih.gov/factsheets/Niacin-Consumer/'},
 'vitamin b6':{ar:'فيتامين ب6',unit:'مجم',bands:[['من الولادة لـ6 شهور','0.1',0,6],['7–12 شهر','0.3',6,12],['1–3 سنين','0.5',12,36],['4–8 سنين','0.6',36,96],['9–13 سنة','1.0',96,156]],
  en:[['Birth to 6 months','0.1 mg'],['Infants 7–12 months','0.3 mg'],['Children 1–3 years','0.5 mg'],['Children 4–8 years','0.6 mg'],['Children 9–13 years','1.0 mg']],
  src:'NIH Office of Dietary Supplements — Vitamin B6 (fact sheet)',url:'https://ods.od.nih.gov/factsheets/VitaminB6-Consumer/'},
 'vitamin k':{ar:'فيتامين ك',unit:'ميكروجرام',bands:[['من الولادة لـ6 شهور','2.0',0,6],['7–12 شهر','2.5',6,12],['1–3 سنين','30',12,36],['4–8 سنين','55',36,96],['9–13 سنة','60',96,156]],
  en:[['Birth to 6 months','2.0 mcg'],['Infants 7–12 months','2.5 mcg'],['Children 1–3 years','30 mcg'],['Children 4–8 years','55 mcg'],['Children 9–13 years','60 mcg']],
  src:'NIH Office of Dietary Supplements — Vitamin K (fact sheet)',url:'https://ods.od.nih.gov/factsheets/VitaminK-Consumer/'},
 'vitamin a':{ar:'فيتامين أ',unit:'ميكروجرام RAE',bands:[['من الولادة لـ6 شهور','400',0,6],['7–12 شهر','500',6,12],['1–3 سنين','300',12,36],['4–8 سنين','400',36,96],['9–13 سنة','600',96,156]],
  en:[['Birth to 6 months','400 mcg RAE'],['Infants 7–12 months','500 mcg RAE'],['Children 1–3 years','300 mcg RAE'],['Children 4–8 years','400 mcg RAE'],['Children 9–13 years','600 mcg RAE']],
  src:'NIH Office of Dietary Supplements — Vitamin A (fact sheet)',url:'https://ods.od.nih.gov/factsheets/VitaminA-Consumer/'}
};
window.DS_RDA_ALIAS={'ascorbic acid':'vitamin c','phylloquinone':'vitamin k','vitamin k1':'vitamin k','phytomenadione':'vitamin k','pyridoxine':'vitamin b6','pyridoxine hydrochloride':'vitamin b6','niacinamide':'niacin','nicotinamide':'niacin','nicotinic acid':'niacin','copper sulphate':'copper','copper sulfate':'copper','copper gluconate':'copper','manganese sulphate':'manganese','manganese sulfate':'manganese','manganese gluconate':'manganese','potassium iodide':'iodine','sodium iodide':'iodine','phosphate':'phosphorus','sodium phosphate':'phosphorus','potassium phosphate':'phosphorus','vitamin e acetate':'vitamin e','dl-alpha tocopherol':'vitamin e','alpha tocopherol':'vitamin e','tocopherol':'vitamin e','potassium chloride':'potassium','potassium citrate':'potassium','potassium gluconate':'potassium','potassium bicarbonate':'potassium','magnesium bisglycinate':'magnesium','magnesium glycinate':'magnesium','magnesium sulphate':'magnesium','magnesium sulfate':'magnesium','zinc sulphate':'zinc','zinc sulfate':'zinc','calcium acetate':'calcium','calcium chloride':'calcium','chromium picolinate':'chromium','folate':'folic acid','vitamin b9':'folic acid','folic acid bp':'folic acid','cyanocobalamin':'vitamin b12','mecobalamin':'vitamin b12','hydroxocobalamin':'vitamin b12','magnesium oxide':'magnesium','magnesium sulfate':'magnesium','magnesium hydroxide':'magnesium','magnesium citrate':'magnesium','ferrous sulfate':'iron','ferrous fumarate':'iron','ferrous gluconate':'iron','iron polysaccharide':'iron','cholecalciferol':'vitamin d3','vitamin d':'vitamin d3','retinol':'vitamin a','vitamin a palmitate':'vitamin a','zinc sulfate':'zinc','zinc gluconate':'zinc','calcium carbonate':'calcium','calcium citrate':'calcium','d-biotin':'biotin'};
function dsChildRdaKey(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!a||a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
  if(window.DS_CHILD_RDA[a]) return a;
  if(window.DS_RDA_ALIAS[a]) return window.DS_RDA_ALIAS[a];
  return '';
 }catch(e){ return ''; }
}
function dsChildRdaHtml(row){
 try{
  const k=dsChildRdaKey(row); if(!k) return '';
  const _nm=String(row&&row.form||'')+' '+String(row&&row.en||'');
  if(/فيال|أمبول|امبول|حقن|\bvial\b|ampoule|\bamp\b|injection|\bi\.v\b|\bi\.m\b|infusion|eye drop|ear drop|نقط عين|نقط أنف|nasal|كريم|مرهم|\bجل\b|lotion|cream|ointment|\bgel\b|لبوس|تحاميل|suppositor|بخاخ|spray|غسول|محلول للاستخدام الخارجي/i.test(_nm)) return '';
  const D=window.DS_CHILD_RDA[k];
  let am=null; try{ am=(typeof dsAgeMonths==='function')?dsAgeMonths():null; }catch(e){}
  let hit=-1;
  if(am!==null){ for(let i=0;i<D.bands.length;i++){ const b=D.bands[i]; if(am>=b[2] && am<b[3]){ hit=i; break; } } }
  const rows=D.bands.map((b,i)=>{
   const on=(i===hit);
   const st=on?'background:#E8F3EF;font-weight:800;border-radius:6px;padding:2px 4px;':'';
   return `<div class="dg-kv" style="${st}"><span>${esc(b[0])}${on?' ← الفئة المختارة':''}</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(b[1])} ${esc(D.unit)}</b></div>`;
  }).join('');
  const quote=D.en.map(r=>r[0]+' '+r[1]).join(' · ');
  const stg=String(row&&row.strength||'').trim();
  // قرار سعيد 01:57: الصنف السائل من غير تركيز مسجل = تحت المراجعة (مفيش طريقة نحوّل الاحتياج لنقط)
  {
   const nm2=String(row&&row.form||'')+' '+String(row&&row.en||'')+' '+stg;
   const isLiq=/drops|\bdrop\b|نقط|syrup|syr\b|susp|شراب|معلق/i.test(nm2);
   const hasConc=/\d+(?:[.,]\d+)?\s*(?:mg|mcg|microgram|micrograms|iu|i\.u\.?|units?|gm|gram|grams|g|مجم|ميكروجرام|وحدة|ألف وحدة|الف وحدة|جم)\s*(?:\/|per|لكل|فى|في)\s*(?:\d+(?:[.,]\d+)?\s*)?(?:ml|مل|drop|drops|نقطة|نقط|قطرة)/i.test(nm2);
   // قرار سعيد 02:11: الـRDA مستثنى من قاعدة الشكل — الكارت يفضل، وبسطر قصير بدل ما نسمّي الحجم تركيز
   var liqNoConc=(isLiq && !hasConc);
  }
  return `<!--DSF--><div data-rda="1">
  <div class="ds-dose-big" style="font-size:17px;">${esc(D.ar)} — الاحتياج اليومي للأطفال (RDA)</div>
  <div class="ds-dose-sub">${liqNoConc?'الاحتياج اليومي حسب السن — عدد النقط/المل بيتحدد من تركيز المستحضر':`ده احتياج يومي موثّق للأطفال — مش جرعة علاج${stg?` · تركيز المنتج ده: ${esc(stg)}`:''}`}</div>
  ${rows}
  <div class="ds-quote" style="margin-top:8px;">${esc(quote)}</div>
  <div class="ds-src">${esc(D.src)} · <a href="${esc(D.url)}" target="_blank" rel="noopener">افتح المصدر</a> · مرجع دولي</div>
  <div class="ds-hint" style="margin-top:6px;">${esc('الأرقام دي احتياج يومي للأطفال الأصحاء حسب العمر، ومش جرعة علاج لنقص أو مرض — الحالات دي ليها جرعات تانية من النشرة. الكارت بيختار الفئة بالسن بس؛ الوزن مش مستخدم هنا.')}</div>
  </div>`;
 }catch(e){ return ''; }
}

// ===== بوابة تاب الأطفال: ممنوع كارت كبار يظهر في تاب الطفل =====
(function(){
 const ADULT=/\(\s*كبار\s*\)|جرعة الكبار|Adults?\s*:|\(adult\)/i;
 const EXC=/مش موصى|مفيش جرعة|ممنوع|مش متوفرة|نص جرعة الكبار|حسب جدول|حسب السن|الفئة|راجع النشرة/;
 const RDA=/^الاحتياجات اليومية الموصى بها/;
 const stripT=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 window.dsChildGateInfo=function(row,h){
  try{
   const t=stripT(h); if(!t) return {skip:true};
   if(/^جرعة الأطفال|^جرعة أطفال/.test(t)) return {}; if(/مش مستحضر دوائي|مفيش مادة فعالة مسجّلة|مالوش جرعة دوائية|تحت المراجعة|مفيش جرعة/.test(t)) return {skip:true};
   const head=t.slice(0,90);
   if(RDA.test(t.slice(0,80))) return {rda:true};
   if(ADULT.test(head) && !EXC.test(head)) return {adult:true};
   return {};
  }catch(e){ return {skip:true}; }
 };
 const ONE=`<div class="ds-hint" style="color:#8a6d3b;font-weight:800;">الكارت ده مالوش جرعة أطفال موثقة عندنا — راجع النشرة.</div>
  <div class="ds-ref">الكارت اللي فيه رقم للكبار مش بيتعرض في تاب الأطفال. حوّل على تاب «كبير» لو محتاج جرعة الكبار.</div>`;
 const RDAW=`<div class="ds-hint" style="color:#b45309;font-weight:800;">الأرقام اللي تحت دي احتياجات يومية للكبار (RDA) — مش جرعة أطفال.</div>`;
 const _prev=dsResultHtml;
 dsResultHtml=function(row,who){
  let h=_prev(row,who);
  try{
   if(DS.mode==='child' && h){
    if(String(h).indexOf('<!--DSC-->')>=0) return h;
    const g=window.dsChildGateInfo(row,h);
    if(g.adult) return '<!--DSF--><div data-nochild="1">'+ONE+'</div>';
    if(g.rda){ const _r=(typeof dsChildRdaHtml==='function')?dsChildRdaHtml(row):''; if(_r) return _r; return '<!--DSF--><div data-nochild="1">'+ONE+'</div>'; }
   }
  }catch(e){}
  return h;
 };
 // بروب: هل الكارت بيستخدم الوزن/السن فعلاً؟
 try{
  if(!window.__dsProbeWrapped){
   window.__dsProbeWrapped=true; window.__dsProbe={w:false,a:false};
   const _ow=dsWeight, _oa=dsAgeMonths;
   dsWeight=function(){ try{ window.__dsProbe.w=true; }catch(e){} return _ow.apply(null,arguments); };
   dsAgeMonths=function(){ try{ window.__dsProbe.a=true; }catch(e){} return _oa.apply(null,arguments); };
  }
 }catch(e){}
 window.dsChildInputs=function(row){
  try{
   if(DS.mode!=='child') return 'none';
   const _a=String(row&&row.active||'').toLowerCase(), _n=String(row&&row.form||'')+' '+String(row&&row.en||'')+' '+String(row&&row.strength||'');
   if(/(^|[^a-z])(paracetamol|acetaminophen)([^a-z]|$)/.test(_a) && /لبوس|تحاميل|suppositor/i.test(_n) && /125\s*(mg|مجم)/i.test(_n)) return 'none';
   if(typeof dsChildRdaKey==='function' && dsChildRdaKey(row)) return 'age';
   if(!window.dsChildHasDose(row)) return 'none';
   if(DS.__ciRow===row.i) return DS.__ciVal;
   let _r='both';
   try{
    const svW=DS.weight, svA=DS.age, svU=DS.ageUnit;
    const T=(w,a)=>{ DS.weight=w; DS.age=a; DS.ageUnit='year'; let h=''; try{ h=String(_prev(row,(typeof dsWhoFor==='function')?dsWhoFor(row.active):null)||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(); }catch(e){ h='ERR'; } return h; };
    const t0=T('',''), tw=T('20',''), ta=T('','5');
    _r = (tw!==t0) ? 'both' : ((ta!==t0) ? 'age' : 'none');
    DS.weight=svW; DS.age=svA; DS.ageUnit=svU;
   }catch(e){ _r='both'; }
   DS.__ciRow=row.i; DS.__ciVal=_r;
   return _r;
  }catch(e){ return 'both'; }
 };
 window.dsChildHasDose=function(row){
  try{
   if(!row) return true;
   if(DS.__cgRow===row.i) return DS.__cgVal;
   const prevMode=DS.mode; DS.mode='child';
   const h=_prev(row,(typeof dsWhoFor==='function')?dsWhoFor(row.active):null);
   DS.mode=prevMode;
   const g=window.dsChildGateInfo(row,h);
   DS.__cgRow=row.i; DS.__cgVal=!g.adult;
   return DS.__cgVal;
  }catch(e){ return true; }
 };
})();

window.DS_MICV={
 400:{q:'Dans la majorité des cas, la durée du traitement est de 3 jours : introduire profondément dans le vagin 1 capsule le soir au coucher, de préférence en position allongée. En cas de candidose récidivante ou rebelle supposant des facteurs favorisants, le traitement peut être prolongé pendant 6 jours.',src:'RCP — GYNO-DAKTARIN 400 mg, capsule molle vaginale — ANSM, France (مرجع دولي، بالفرنسي)',url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0320406.htm'},
 200:{q:'Miconazole Nitrate Vaginal Suppositories USP, 200 mg: One suppository (miconazole nitrate, 200 mg) is inserted intravaginally once daily at bedtime for three consecutive days.',src:"Physician's insert — Miconazole Nitrate Vaginal Suppositories USP 200 mg (Actavis) — DailyMed, US (مرجع دولي)",url:'https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=aa9e250b-f317-42cb-b8d2-e85de56f4ef7'},
 100:{q:'Adult females: One pessary inserted deeply into the vagina. This is best done in the reclining position. Repeat this procedure before retiring once nightly for 14 days or two pessaries inserted nightly for 7 days.',src:'SmPC — Gyno-Daktarin 100 mg Pessaries — HPRA, Ireland (مرجع دولي)',url:'https://assets.hpra.ie/products/Human/20782/LicenseSPC_PA0748-020-003_31032011160037.pdf'}
};
function dsMiconazoleVagHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])miconazole([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form).toLowerCase();
 if(!/لبوس|تحاميل|ovule|pessar|supp|vaginal|مهبل/.test(all)) return '';
 if(/كريم|cream|جل\b|\bgel\b|\boral\b|فم|بخاخ|spray|بودرة|powder|soln|محلول|لوشن/.test(all)) return '';
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 const C=(Math.abs(mg-400)<1e-9)?window.DS_MICV[400]:(Math.abs(mg-200)<1e-9)?window.DS_MICV[200]:(Math.abs(mg-100)<1e-9)?window.DS_MICV[100]:null;
 if(!C) return '';
 const big=(Math.abs(mg-400)<1e-9)?'لبوسة واحدة 400 مجم في المهبل قبل النوم — 3 أيام في الغالب'
  :(Math.abs(mg-200)<1e-9)?'لبوسة واحدة 200 مجم في المهبل قبل النوم — 3 أيام متتالية'
  :'لبوسة واحدة 100 مجم في المهبل قبل النوم — 14 يوم، أو لبوسة 200 مجم (لبوستين من العلبة دي) في الليلة لمدة 7 أيام';
 const sub=(Math.abs(mg-400)<1e-9)?'في الحالات المتكررة أو العنيدة ممكن العلاج يتمدد لـ6 أيام<br>العلبة 3 لبوسات — يعني كورس 3 أيام'
  :(Math.abs(mg-200)<1e-9)?'العلبة المصرية 6 لبوسات — الكورس 3 أيام، والـ3 الباقيين حسب تعليمات الطبيب<br>قبل أي كورس تاني يتأكد التشخيص تاني'
  :'الكورس الأطول (14 يوم) هو الأكثر استخدامًا في مصر<br>العلبة 7 لبوسات — يعني نص الكورس الطويل';
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ميكونازول لبوس مهبلي ${mg} مجم — التهاب فطري مهبلي (كانديدا)</div>
 <div class="ds-dose-big">${esc(big)}</div>
 <div class="ds-dose-sub">${sub}<br>يُدخل بعمق في المهبل وانتِ مستلقية — وأفضل وقت قبل النوم<br>كمّلي الكورس حتى لو الأعراض (حكة وإفرازات) اختفت أو الدورة الشهرية بدأت<br>ممنوع مع الواقي الذكري أو الحاجز المهبلي من اللاتكس أثناء العلاج — بيقلل فاعليتهم<br>غسلي إيديكي قبل وبعد الاستخدام · مش للفم ولا للبلع</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_METSUP={
 vag:{q:'Trichomonal vaginitis: 1 vaginal suppository once daily for 10 days. Suppository administered deeply into the vagina. Nonspecific vaginitis: 1 vaginal suppository administered deeply into the vagina, 1 time a day for 7 days. Absolutely essential is the simultaneous treatment of sexual partner of the patient, even in the absence of his symptoms of infection. The maximum duration of treatment with Mistol shall not exceed 10 days, and the number of courses of treatment - 2-3 per year.',src:'SmPC — Mistol 500 mg vaginal suppositories (metronidazole) — EFDA, Ethiopia (مرجع دولي)',url:'https://www.efda.gov.et/wp-content/uploads/2023/08/Metronidazole-BP-500-mg_Mistol-500-mg-Suppositories_Kusum-Healthcare-Pvt.-Ltd.pdf'},
 rect:{q:'Adults and children over 10 years: 1 g suppository inserted into the rectum eight hourly for three days. Oral medication with 400 mg three times daily should be substituted as soon as this becomes feasible. If rectal medication must be continued for more than three days, the suppositories should be inserted at 12 hourly intervals.',src:'SmPC — Flagyl 1 g Suppositories (metronidazole) — منسوخ من eMC، UK (مرجع دولي)',url:'https://patient-info.co.uk/flagyl-500-mg-suppositories-89997/summary-of-medicine-characteristics'}
};
function dsMetronidazoleSuppHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])metronidazole([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form).toLowerCase();
 if(!/لبوس|تحاميل|ovule|pessar|supp|suppos/.test(all)) return '';
 if(/كريم|cream|جل\b|\bgel\b|\boral\b|فم|بخاخ|spray|بودرة|powder|soln|محلول|لوشن|tablet|قرص|كبسول|capsul|حقن|injection|أمبول|امبول|vial|قطرة|drops|نقط/.test(all)) return '';
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 const g=(st.match(/(\d+(?:\.\d+)?)\s*(?:gm|g\b|جم)/i)||[])[1];
 const isGram=(g&&Math.abs(parseFloat(g)-1)<1e-9)||Math.abs(mg-1000)<1e-9;
 const isRect=/rectal|شرج|مستقيم/.test(all);
 const isVag=/vag|مهبل/.test(all);
 if(isRect&&isGram){
  const C=window.DS_METSUP.rect;
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ميترونيدازول لبوس شرجي 1 جم — عدوى بكتيريا لاهوائية (بديل للحقن)</div>
  <div class="ds-dose-big">لبوسة واحدة 1 جم في الشرج كل 8 ساعات لمدة 3 أيام</div>
  <div class="ds-dose-sub">بعد 3 أيام: كل 12 ساعة لو لازم يكمل بالشرج<br>حوّل لأقراص 400 مجم 3 مرات يوميًا بأسرع ما يمكن<br>الأطفال أكبر من 10 سنين بنفس الجرعة — ومش للاستخدام المهبلي<br>ممنوع الكحول أثناء العلاج و48 ساعة بعده</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
  <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 if(isVag&&Math.abs(mg-500)<1e-9){
  const C=window.DS_METSUP.vag;
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ميترونيدازول لبوس مهبلي 500 مجم — التهاب مهبلي (تريكوموناس/بكتيري)</div>
  <div class="ds-dose-big">لبوسة واحدة 500 مجم في المهبل قبل النوم — 7 أيام للالتهاب البكتيري، و10 أيام للتريكوموناس</div>
  <div class="ds-dose-sub">تُدخل بعمق في المهبل · أقصى مدة 10 أيام، و2–3 كورسات في السنة كحد أقصى<br>علاج الشريك ضروري في التريكوموناس حتى لو مفيش أعراض<br>ممنوع الكحول أثناء العلاج و48 ساعة بعده · بيضعّف الواقي الذكري من اللاتكس</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
  <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 return '';
}catch(e){ return ''; }}

window.DS_INDOSUP={
 q:'Indometacin Suppositories may be used where night pain and morning stiffness are prominent. One suppository at bedtime will frequently give relief from pain and stiffness for 13 to 16 hours after administration. … One suppository to be inserted once or twice a day. One should be used at bedtime. If another is necessary, it should be used in the morning.',
 src:'SmPC — Indometacin 100 mg suppositories — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/2946/smpc'};
function dsIndomethacinSuppHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])indomethacin([^a-z]|$)|(^|[^a-z])indometacin([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form).toLowerCase();
 if(!/لبوس|تحاميل|supp|rectal|شرج/.test(all)) return '';
 if(/كريم|cream|جل\b|\bgel\b|\boral\b|فم|بخاخ|spray|بودرة|powder|soln|محلول|لوشن|tablet|قرص|كبسول|capsul|حقن|injection|أمبول|امبول|vial|قطرة|drops|نقط/.test(all)) return '';
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 if(Math.abs(mg-100)>1e-9) return '';
 const C=window.DS_INDOSUP;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">إندوميثاسين لبوس شرجي 100 مجم — ألم والتهاب المفاصل (بديل للأقراص)</div>
 <div class="ds-dose-big">لبوسة واحدة 100 مجم في الشرج مرة أو مرتين في اليوم</div>
 <div class="ds-dose-sub">واحدة قبل النوم، والتانية الصبح لو لزم — بتريّح ألم الليل وتيبّس الصبح لمدة 13–16 ساعة<br>ممنوع أكتر من لبوسين في اليوم · كبار السن بحرص أكتر · أقصر مدة ممكنة<br>اللبوس المتكرر بيهيّج المستقيم وممكن يعمل نزيف — لو حصل وقف واستشير<br>مش للأطفال (الأمان والفاعلية مش متأكدين) · ممنوع مع قرحة معدة أو NSAID تاني</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_PIROSUP={
 q:"La dose journalière maximale recommandée est de 20 mg. … L'utilisation de la voie rectale doit être la plus courte possible, en raison du risque de toxicité locale surajouté aux risques par voie orale. … Le bénéfice et la sécurité d'emploi du traitement doivent être réévalués dans les 14 jours.",
 src:'RCP — FELDENE 20 mg, suppositoire — قاعدة البيانات العامة للأدوية (ANSM)، فرنسا (مرجع دولي، بالفرنسي)',url:'https://base-donnees-publique.medicaments.gouv.fr/affichageDoc.php?specid=65898475&typedoc=R'};
function dsPiroxicamSuppHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])piroxicam([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form).toLowerCase();
 if(!/لبوس|تحاميل|supp|rectal|شرج/.test(all)) return '';
 if(/كريم|cream|جل\b|\bgel\b|\boral\b|فم|بخاخ|spray|بودرة|powder|soln|محلول|لوشن|tablet|قرص|كبسول|capsul|حقن|injection|أمبول|امبول|vial|قطرة|drops|نقط/.test(all)) return '';
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 if(Math.abs(mg-20)>1e-9) return '';
 const C=window.DS_PIROSUP;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">بيروكسيكام لبوس شرجي 20 مجم — ألم والتهاب المفاصل</div>
 <div class="ds-dose-big">لبوسة واحدة 20 مجم في الشرج مرة واحدة في اليوم</div>
 <div class="ds-dose-sub">الحد الأقصى اليومي 20 مجم — ممنوع تزيد<br>الطريق الشرجي أقصر مدة ممكنة (تهيّج موضعي فوق مخاطر الطريق الفموي)<br>راجع الفايدة والسلامة خلال 14 يوم · حماية للمعدة خصوصًا لكبار السن<br>ممنوع مع NSAID تاني أو قرحة معدة · ممنوع الكحول</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_METOSUP={
 q:"Toutes indications (adultes) — La dose recommandée est de 10 mg par prise, 1 à 3 fois par jour. La dose journalière maximale recommandée est de 30 mg ou 0,5 mg/kg. La durée de traitement maximale recommandée est de 5 jours. … Un intervalle minimal de 6 heures entre 2 administrations doit être respecté, même en cas de vomissements ou de rejet de la dose.",
 src:'RCP — PRIMPERAN 10 mg, suppositoire sécable — ANSM، فرنسا (مرجع دولي، بالفرنسي)',url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0253782.htm'};
window.DS_METOSUP20={
 q:"RESERVE A L'ADULTE. Voie rectale. 1 suppositoire contient 20 mg de métoclopramide. Nausées et vomissements retardés induits par les antimitotiques : 0,5 mg/kg/prise, 4 fois par jour, soit pour 40 kg de poids corporel, 1 suppositoire par prise, 4 fois par jour en respectant un intervalle d'au moins six heures entre les prises. Il est recommandé d'éviter une durée de traitement supérieure à 3 mois.",
 src:'RCP — PRIMPERAN 20 mg, suppositoire — ANSM، فرنسا (مرجع دولي، بالفرنسي)',url:'https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0203985.htm'};
function dsMetoclopramideSuppHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])metoclopramide([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form).toLowerCase();
 if(!/لبوس|تحاميل|supp|rectal|شرج/.test(all)) return '';
 if(/كريم|cream|جل\b|\bgel\b|\boral\b|فم|بخاخ|spray|بودرة|powder|soln|محلول|لوشن|tablet|قرص|كبسول|capsul|حقن|injection|أمبول|امبول|vial|قطرة|drops|نقط/.test(all)) return '';
 const mg=parseFloat((st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1]||0);
 if(Math.abs(mg-20)<1e-9){
  const C=window.DS_METOSUP20;
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ميتوكلوبراميد لبوس شرجي 20 مجم — غثيان وقيء متأخر بعد الكيماوي (كبار بس)</div>
  <div class="ds-dose-big">الجرعة 0.5 مجم/كجم للجرعة — 4 مرات في اليوم</div>
  <div class="ds-dose-sub">مفيش رقم واحد للكارت ده لأن الجرعة بالوزن: لبوسة واحدة 20 مجم = جرعة شخص وزنه 40 كجم<br>محسوب: عدد اللبوسات في الجرعة = الوزن × 0.5 ÷ 20 (وزن 60 كجم = 1.5 لبوسة، 80 كجم = 2)<br>بين كل جرعتين 6 ساعات على الأقل — وممنوع أكتر من 4 جرعات في اليوم<br>الكارت ده للاستطباب المتأخر بعد الكيماوي؛ الاستخدامات التانية للكبار جرعتها 10 مجم للجرعة<br>ممنوع أكتر من 3 شهور · كبار السن والكلى والكبد: جرعة أقل · وقف فورًا لو حصلت حركات لا إرادية</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
  <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 if(Math.abs(mg-10)>1e-9) return '';
 const C=window.DS_METOSUP;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">ميتوكلوبراميد لبوس شرجي 10 مجم — غثيان وقيء</div>
 <div class="ds-dose-big">لبوسة واحدة 10 مجم في الشرج — من مرة لـ3 مرات في اليوم</div>
 <div class="ds-dose-sub">الحد الأقصى اليومي 30 مجم (أو 0.5 مجم/كجم) · ممنوع أكتر من 5 أيام<br>بين كل جرعتين 6 ساعات على الأقل — حتى لو رجّع أو طلّع اللبوسة<br>كبار السن والكلى والكبد: جرعة أقل (الكلى المتوسطة/الشديدة نص الجرعة)<br>ممكن يعمل حركات لا إرادية في الوش والرقبة (dystonia) — لو حصل وقف فورًا وراجع الطبيب</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_PARIV={
 q:'The 100 ml bottle is restricted to adults, adolescents and children weighing more than 33 kg. … The dose to be administered and the bottle size to be used depend exclusively on the patient`s weight. … > 33 kg to ≤ 50 kg: 15 mg/kg — 1.5 ml/kg — maximum daily dose 60 mg/kg not exceeding 3 g. … > 50 kg with additional risk factors for hepatotoxicity: 1 g — 100 ml — maximum daily dose 3 g. … > 50 kg and no additional risk factors for hepatotoxicity: 1 g — 100 ml — maximum daily dose 4 g. … The minimum interval between each administration must be at least 4 hours. … The minimum interval between each administration in patients with severe renal insufficiency must be at least 6 hours.',
 src:'SmPC — Paracetamol 10 mg/ml solution for infusion — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/15148/smpc'};
function dsParacetamolIvHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])(paracetamol|acetaminophen)([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/فيال|أمبول|امبول|vial|amp|infus|i\.v|حقن|injection/.test(all)) return '';
 if(/قرص|كبسول|tablet|capsul|شراب|syrup|susp|معلق|نقط|drops|لبوس|supp|قطرة|eye|ear/.test(all)) return '';
 // نفس التركيز بس: 10 مجم/مل = 1 جم/100 مل = 500 مجم/50 مل = 1%
 const is10=/(^|[^0-9])10\s*(?:mg|مجم)\s*\/\s*ml/i.test(st)||/10\s*mg\s*\/\s*ml/i.test(en);
 const isG100=/1\s*(?:g|gm|جم)\s*\/\s*100\s*ml/i.test(st)||/1\s*(?:g|gm|جم)\s*\/\s*100\s*ml/i.test(en);
 const isM50=/500\s*(?:mg|مجم)\s*\/\s*50\s*ml/i.test(st)||/500\s*mg\s*\/\s*50\s*ml/i.test(en);
 const isPct=/(^|[^0-9])1\s*%/.test(st);
 const isG1=/(^|[^0-9])1\s*(?:g|gm|جم)(?![a-z])/i.test(st)&&/100\s*ml/i.test(en);
 if(!(is10||isG100||isM50||isPct||isG1)) return '';
 const C=window.DS_PARIV;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">باراسيتامول وريد 10 مجم/مل (1 جم/100 مل) — خافض حرارة ومسكن (كبار)</div>
 <div class="ds-dose-big">1 جم (100 مل) كل 4–6 ساعات — الحد الأقصى 4 جم في اليوم</div>
 <div class="ds-dose-sub">الجرعة بتتحدد بالوزن: أكبر من 50 كجم من غير عوامل خطر للكبد = 1 جم للجرعة، وحد أقصى 4 جم/يوم<br>أكبر من 50 كجم وعنده عوامل خطر (كبد/كحول/سوء تغذية) = حد أقصى 3 جم/يوم<br>وزن 33–50 كجم = 15 مجم/كجم للجرعة (1.5 مل/كجم) — الحد الأقصى 3 جم/يوم (محسوب)<br>وزن 10–33 كجم = 15 مجم/كجم والحد الأقصى 2 جم/يوم · أقل من 10 كجم = 7.5 مجم/كجم (محسوب)<br>بين كل جرعتين 4 ساعات على الأقل — و6 ساعات في القصور الكلوي الشديد (كرياتينين ≤30)<br>الحقن الوريدي بديل مؤقت لما المريض مش قادر ياخد أقراص — الزيادة عن الحد اليومي بتضر الكبد</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_GLU={
 '5':{q:'Adults — Maximum daily intake: Up to 40 ml per kg body weight per day, corresponding to 2 g of glucose per kg body weight per day. Maximum infusion rate: Up to 5 ml per kg body weight per hour, corresponding to 0.25 g of glucose per kg body weight per hour. … Of note, provision of the entire daily fluid supply with this solution alone is contraindicated.',
 src:'SmPC — Glucose 5 % w/v Intravenous Infusion BP — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/15143/smpc'},
 '10':{q:'The dosage and rate of administration of Glucose 10% w/v Solution for Infusion are determined by several factors including the indication for use and the patient\'s age, weight and clinical condition. … Supply of Carbohydrate alone or, as required, during parenteral nutrition: From 500 ml to 3000 ml/day (from 7 to 40 ml/kg/day). The recommended maximum administration rate should not exceed the patient\'s glucose oxidation, as this may cause hyperglycaemia: 5 mg/kg/min (3 ml/kg/h). … Prevention and treatment of hypoglycaemia … Dilution of compatible medicinal products: From 50 to 250 ml per dose.',
 src:'SmPC — Glucose 10% w/v Solution for Infusion — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/1823/smpc'}
};
window.DS_GLUH={
 '20':{q:'Adults and the elderly — For the treatment of hypoglycaemia. Administer 100 ml of Glucose 20% (at 400 ml/hour over 15 minutes).',
  src:'SmPC — Glucose 20% w/v Solution for Infusion — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/3189/smpc'},
 '40':{q:'Therapy of hypoglycaemia: For the treatment of hypoglycaemia, the dose and the administration rate have to be adjusted according to the actual blood glucose concentration and the general condition of the patient. … Glucose for caloric support / component of parenteral nutrition — Maximum infusion rate: The maximum rate of 0.25 g of glucose per kg bodyweight per hour (4 mg glucose/kg/min) should not be exceeded in order to avoid exceeding the glucose oxidation capacity of the patient.',
  src:'SmPC — Glucose 40% w/v Intravenous Infusion BP — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/15298/smpc'},
 '50':{q:'For the treatment of hypoglycaemia resulting from insulin excess or other causes in adults (including the elderly) and children, the usual dose is as follows: 20 – 50 ml of Glucose 50% administered slowly intravenously. This represents 3mls per minute. Repeated doses and supportive therapy may be required in some cases. … Except in the emergency treatment of severe hypoglycaemia, Glucose 50% should be administered via a central vein after appropriate dilution. When used for the emergency treatment of hypoglycaemia, Glucose 50% may be administered slowly into a peripheral vein at a rate not greater than 3mls per minute.',
  src:'SmPC — Glucose Intravenous Infusion BP 50% w/v — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/6266/smpc'}
};
function dsGlucoseIvHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])(glucose|dextrose)([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+st).toLowerCase();
 if(!/i\.v|iv\b|infus|vial|amp|فيال|أمبول|امبول|محلول|solution|soln|ml/.test(all)) return '';
 if(/\b(oral|tablet|tab|cap|capsul|syrup|susp|drops|supp|cream|gel)\b|قرص|كبسول|شراب|معلّق|معلق|نقط|لبوس|كريم|جل\b/.test(all)) return '';
 const is5=/(^|[^0-9])5\s*%/.test(st)||/(^|[^0-9])5\s*%/.test(en);
 const is10=/(^|[^0-9])10\s*%/.test(st)||/(^|[^0-9])10\s*%/.test(en);
 const is20=/(^|[^0-9])20\s*%/.test(st)||/(^|[^0-9])20\s*%/.test(en);
 const is25=/(^|[^0-9])25\s*%/.test(st)||/(^|[^0-9])25\s*%/.test(en);
 const is40=/(^|[^0-9])40\s*%/.test(st)||/(^|[^0-9])40\s*%/.test(en);
 const is50=/(^|[^0-9])50\s*%/.test(st)||/(^|[^0-9])50\s*%/.test(en);
 if(is20||is40||is50){
  const k=is20?'20':(is40?'40':'50'); const C2=window.DS_GLUH[k];
  const big2=is20?'100 مل من جلوكوز 20% (بمعدل 400 مل/ساعة لمدة 15 دقيقة) — لنقص السكر':(is40?'الجرعة بتتظبط على قياس السكر — أقصى معدل 0.25 جم/كجم/ساعة':'20–50 مل وريد ببطء (3 مل/دقيقة) — لنقص السكر الشديد');
  const sub2=is40?'محلول مرتفع الأسمولية: للحقن في وريد مركزي إلا في الطوارئ<br>أقصى معدل للكربوهيدرات 4 مجم/كجم/دقيقة (0.25 جم/كجم/ساعة)<br>راقب السكر والصوديوم والإلكتروليتات'
   :'محلول مرتفع الأسمولية — وريد مركزي إلا في طوارئ نقص السكر، وفي الطوارئ peripheral بمعدل ما يزيدش عن 3 مل/دقيقة<br>ممكن تتكرر الجرعة حسب القياس · راقب السكر';
  return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">جلوكوز ${k}% وريد مركّز — نقص السكر الشديد / تغذية</div>
  <div class="ds-dose-big">${esc(big2)}</div>
  <div class="ds-dose-sub">${sub2}</div>
  <div class="ds-quote" style="margin-top:8px;">${esc(C2.q)}</div>
  <div class="ds-src">${esc(C2.src)} · <a href="${esc(C2.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
 }
 const C=is5?window.DS_GLU['5']:(is10?window.DS_GLU['10']:null);
 if(!C) return '';
 const pct=is5?'5%':'10%';
 const big=is5?'حسب الحاجة — الحد الأقصى 40 مل/كجم في اليوم (2 جم جلوكوز/كجم)':'500–3000 مل في اليوم (7–40 مل/كجم) — أقصى معدل 3 مل/كجم/ساعة';
 const sub=is5?'أقصى معدل 5 مل/كجم/ساعة (0.25 جم/كجم/ساعة)<br>ممنوع تعتمد عليه لوحده لكل سوائل اليوم — لازم إلكتروليتات وأكل أو تغذية مناسبة<br>راقب السكر والصوديوم أثناء النقل · ممنوع في فرط سكر الدم'
  :'للنقص الحاد في السكر أو للتخفيف: 50–250 مل للجرعة<br>راقب السكر والصوديوم · بيبقى منخفض الأسمولية بعد ما الجسم يستهلك الجلوكوز<br>ممنوع تعتمد عليه لوحده لكل سوائل اليوم';
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">جلوكوز ${pct} وريد (محلول نقل) — سوائل وكربوهيدرات</div>
 <div class="ds-dose-big">${esc(big)}</div>
 <div class="ds-dose-sub">${sub}</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_MTXINJ={
 q:'Important warning about the dosage of Methotrexate — In the treatment of psoriasis, Methotrexate must only be used once a week. Dosage errors in the use of Methotrexate can result in serious adverse reactions, including death. … Antineoplastic Chemotherapy — Methotrexate Injection may be given by the intramuscular, intravenous, intraarterial or intrathecal routes. Dosage is related to the patient\'s body weight or surface area. … Please refer to locally approved dosing recommendations for methotrexate and folinic acid rescue therapy guidance. … Cases of severe uncontrolled psoriasis … have responded to weekly single, intramuscular or intravenous doses of 10-25 mg per week, and adjusted according to the patient\'s response. A total weekly dose of 25 mg should not ordinarily be exceeded. An initial test dose one week prior to initiation of therapy is recommended to detect any idiosyncrasy. A suggested dose range is 5-10 mg.',
 src:'SmPC — Methotrexate 25 mg/ml Injection — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/1404/smpc'};
function dsMethotrexateInjHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])methotrexate([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/vial|فيال|amp|أمبول|امبول|inj|حقن|syringe|سرنجة|concentrate/.test(all)) return '';
 if(/tab|قرص|أقراص/.test(all)) return '';
 const C=window.DS_MTXINJ;
 const warn='<div style="background:#fdecea;border:1px solid #f2b8b5;color:#a01a12;font-weight:800;padding:10px 12px;border-radius:10px;margin-bottom:10px;font-size:16px;">⚠ ميثوتريكسات: جرعة أسبوعية مرة واحدة. الجرعة اليومية خطأ قاتل (تحذير MHRA لكل دواعي الاستخدام، ومنها الأمراض المناعية).</div>';
 return '<!--DSF-->'+warn+`<div class="ds-dose-big" style="font-size:17px;">ميثوتريكسات حقن/فيال — صدفية شديدة (أسبوعي) أو أورام (بروتوكول)</div>
 <div class="ds-dose-big">مرة واحدة أسبوعيًا في الصدفية — مش كل يوم</div>
 <div class="ds-dose-sub">الصدفية: 10–25 مجم في الأسبوع (أقصى 25 مجم أسبوعيًا) + جرعة اختبار 5–10 مجم قبل البدء بأسبوع<br>الروماتيزم: مصدر الحقن الحالي مش بيغطيه — مفيش رقم معروض (اتأكد من نشرة الصنف أو بروتوكول الطبيب)<br>الأورام: الجرعة بتتحسب بالوزن أو مساحة سطح الجسم حسب البروتوكول المعتمد — ومعاها folinic acid rescue<br>الطبيب لازم يكتب يوم الأخذ في الروشتة — الاستخدام اليومي بالغلط أدى لوفيات<br>ممنوع في الحمل · متابعة دم وكبد وكلى بانتظام · الحقن الشرجي/العضلي/الوريدي/داخل السائل النخاعي حسب الحالة</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_VAN={
 q:'Intravenous administration — The initial dose should be based on total body weight. Subsequent dose adjustments should be based on serum concentrations to achieve targeted therapeutic concentrations. Renal function must be taken into consideration for subsequent doses and interval of administration. Patients aged 12 years and older: The recommended dose is 15 to 20 mg/kg of body weight every 8 to 12 hours (not to exceed 2 g per dose). In seriously ill patients, a loading dose of 25-30 mg/kg of body weight can be used to facilitate rapid attainment of target trough serum vancomycin concentration. … Infants and children aged from one month to less than 12 years of age: The recommended dose is 10 to 15 mg/kg body weight every 6 hours. … Vancomycin shall only be administered as slow intravenous infusion of at least one hour duration or at a maximum rate of 10 mg/min (whichever is longer) which is sufficiently diluted (at least 100 mL per 500 mg or at least 200 mL per 1000 mg).',
 src:'SmPC — Vancomycin 1000 mg powder for concentrate for solution for infusion — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/15737/smpc'};
function dsVancomycinIvHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])vancomycin([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/vial|فيال|amp|أمبول|امبول|infus|i\.v|حقن|inj|pd\.|powder/.test(all)) return '';
 if(/\b(oral|capsule|cap|tablet|tab)\b|كبسول|قرص/.test(all)) return '';
 const C=window.DS_VAN;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">فانكومايسين وريد — عدوى بكتيريا موجبة الجرام (MRSA وغيره)</div>
 <div class="ds-dose-big">15–20 مجم/كجم كل 8–12 ساعة — وأقصى 2 جم للجرعة</div>
 <div class="ds-dose-sub">الجرعة بالوزن الكلي: محسوب — وزن 70 كجم = 1050–1400 مجم للجرعة (بحد أقصى 2000 مجم)<br>حالة شديدة: جرعة تحميل 25–30 مجم/كجم مرة واحدة<br>أطفال من شهر لـ12 سنة: 10–15 مجم/كجم كل 6 ساعات<br>التعديل بعد كده حسب مستوى الدواء في الدم ووظايف الكلى<br>التخفيف: 100 مل لكل 500 مجم و200 مل لكل 1000 مجم · النقل في ساعة على الأقل وبسرعة ما تزيدش عن 10 مجم/دقيقة<br>سرعة النقل بتعمل هبوط واحمرار (vancomycin infusion reaction) — راقب الكلى والسمع</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_AMPINJ={
 q:'Usual adult dosage (including elderly patients): Septicaemia, endocarditis, osteomyelitis: 500 mg four to six times a day IM or IV for one to six weeks. Peritonitis, intra-abdominal sepsis: 500mg four times a day IM or IV. Meningitis: Adult dosage: 2 g six-hourly IV. Children dosage: 150 mg/kg daily IV in divided doses. … Renal Impairment: In the presence of severe renal impairment (creatinine clearance <10ml/min) a reduction in dose or extension of dose interval should be considered. In cases of dialysis, an additional dose should be administered after the procedure.',
 src:'SmPC — Ampicillin 500 mg powder for solution for injection — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/12892/smpc'};
function dsAmpicillinInjHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])ampicillin([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/vial|فيال|amp|أمبول|امبول|inj|حقن|infus|i\.v|i\.m|pd\.|powder/.test(all)) return '';
 if(/\b(oral|capsule|cap|tablet|tab|syrup|susp|drops)\b|كبسول|قرص|شراب|معلق|نقط/.test(all)) return '';
 const C=window.DS_AMPINJ;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">أمبيسيلين حقن (عضل/وريد) — عدوى بكتيرية حساسة للبنسلين</div>
 <div class="ds-dose-big">500 مجم 4–6 مرات في اليوم — والجرعة والمدة حسب مكان العدوى</div>
 <div class="ds-dose-sub">تسمم دم / التهاب شغاف / التهاب عظم: 500 مجم 4–6 مرات يوميًا (عضل أو وريد) لمدة 1–6 أسابيع<br>التهاب بريتوني أو عدوى داخل البطن: 500 مجم 4 مرات يوميًا<br>التهاب سحائي (كبار): 2 جم كل 6 ساعات وريد<br>أطفال: 150 مجم/كجم يوميًا وريد مقسمة على جرعات<br>قصور كلوي شديد (كرياتينين أقل من 10 مل/دقيقة): قلّل الجرعة أو باعد بينها — وجرعة إضافية بعد الغسيل<br>ممنوع في حساسية البنسلينات أو أي بيتا-لاكتام · اسأل عن الحساسية قبل أول جرعة</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_HYCOB={
 q:'Adults and Paediatric population — Addisonian pernicious anaemias and other macrocytic anaemias without neurological involvement: Initially 250 to 1000 micrograms intramuscularly on alternate days for one or two weeks, then 250 micrograms weekly until the blood count is normal. Maintenance: 1000 micrograms every two to three months. Addisonian pernicious anaemia and other macrocytic anaemias with neurological involvement: Initially: 1000 micrograms on alternate days as long as improvement is occurring. Maintenance: 1000 micrograms every two of three months. … Prophylaxis of macrocytic anaemia associated with vitamin B12 deficiency … 1000 micrograms every two or three months.',
 src:'SmPC — Hydroxocobalamin 1mg/ml Solution for Injection — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/100455/smpc'};
function dsHydroxocobalaminInjHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])hydroxocobalamin([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/amp|أمبول|امبول|vial|فيال|inj|حقن|i\.m/.test(all)) return '';
 if(/\b(oral|tablet|tab|capsule|cap)\b|قرص|كبسول/.test(all)) return '';
 const mcg=(st.match(/(\d+(?:\.\d+)?)\s*(?:mcg|microgram|ميكروجرام)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mcg|microgram|ميكروجرام)/i)||[])[1];
 const mg=(st.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||en.match(/(\d+(?:\.\d+)?)\s*(?:mg|مجم)/i)||[])[1];
 const dose = mcg?parseFloat(mcg) : (mg?parseFloat(mg)*1000 : 0);
 if(!dose) return '';
 const n1 = 1000/dose; const amps = (Math.abs(n1-Math.round(n1))<1e-9)?Math.round(n1):0;
 const how = (Math.abs(dose-1000)<1e-9)?'أمبول واحد':(amps?`${amps} أمبول (محسوب)`:'حسب تركيز الأمبول');
 const C=window.DS_HYCOB;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">هيدروكسوكوبالامين (فيتامين B12) حقن عضل — أنيميا نقص B12</div>
 <div class="ds-dose-big">الجرعة المعتادة 1 مجم (1000 ميكروجرام) عضل — وعدد الأمبولات حسب تركيز علبتك</div>
 <div class="ds-dose-sub">من علبة تركيزها ${dose} ميكروجرام: ${how} في الجرعة الواحدة<br>البداية (من غير أعراض عصبية): 1 مجم يوم بعد يوم لمدة أسبوع–أسبوعين، وبعدها 250 ميكروجرام أسبوعيًا لحد ما صورة الدم تظبط<br>لو فيه أعراض عصبية: 1 مجم يوم بعد يوم طول ما فيه تحسن<br>الصيانة: 1 مجم كل 2–3 شهور — وممنوع توقفها في الأنيميا الخبيثة<br>عضل فقط — مش للوريد ومش للأكل</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_ZOL={
 '4':{q:'Prevention of skeletal related events in patients with advanced malignancies involving bone — Adults and older people: The recommended dose in the prevention of skeletal related events in patients with advanced malignancies involving bone is 4 mg zoledronic acid every 3 to 4 weeks. … Treatment of TIH — The recommended dose in hypercalcaemia (albumin-corrected serum calcium ≥ 12.0 mg/dl or 3.0 mmol/l) is a single dose of 4 mg zoledronic acid. … Zometa 4 mg concentrate for solution for infusion, further diluted in 100 ml, should be given as a single intravenous infusion in no less than 15 minutes.',
  src:'SmPC — Zometa 4 mg/5 ml concentrate for solution for infusion — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/12753/smpc'},
 '5':{q:'Osteoporosis — For the treatment of post-menopausal osteoporosis, osteoporosis in men and the treatment of osteoporosis associated with long-term systemic glucocorticoid therapy, the recommended dose is a single intravenous infusion of 5 mg Aclasta administered once a year. … The infusion time must not be less than 15 minutes. … A single dose of Aclasta should not exceed 5 mg and the duration of infusion should be at least 15 minutes.',
  src:'SmPC — Aclasta 5 mg solution for infusion — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/210/smpc'}};
function dsZoledronicIvHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])zoledronic([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/vial|فيال|amp|أمبول|امبول|infus|i\.v|inj|حقن|soln|concentrate/.test(all)) return '';
 const is4=/4\s*(?:mg|مجم)\s*\/\s*5\s*ml/.test(all)||(/4\s*(?:mg|مجم)/.test(all)&&/5\s*ml/.test(all));
 const is5=/5\s*(?:mg|مجم)\s*\/\s*100\s*ml/.test(all)||(/5\s*(?:mg|مجم)/.test(all)&&/100\s*ml/.test(all));
 const k=is4?'4':(is5?'5':null); if(!k) return '';
 const C=window.DS_ZOL[k];
 const big=is4?'4 مجم في الوريد كل 3–4 أسابيع (أورام) — أو جرعة واحدة 4 مجم لفرط كالسيوم الدم':'5 مجم في الوريد مرة واحدة في السنة — لهشاشة العظام';
 const sub=is4?'الأورام: 4 مجم كل 3–4 أسابيع لمنع مضاعفات العظام في السرطانات المتقدمة<br>فرط كالسيوم الدم: جرعة واحدة 4 مجم<br>يُخفف في 100 مل ويُنقل في مدة لا تقل عن 15 دقيقة<br>معاه كالسيوم 500 مجم وفيتامين د 400 وحدة يوميًا · راقب الكرياتينين قبل كل جرعة · ترطيب كويس'
  :'هشاشة العظام (بعد سن اليأس، الرجال، والهشاشة من الكورتيزون): 5 مجم مرة واحدة في السنة<br>النقل في مدة لا تقل عن 15 دقيقة · جرعة واحدة ما تزيدش عن 5 مجم<br>ترطيب كويس قبل النقل (مهم لكبار السن ومدرات البول) · كالسيوم وفيتامين د باستمرار · راقب الكرياتينين قبل كل جرعة';
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">حمض زوليدرونيك وريد ${is4?'4 مجم/5 مل':'5 مجم/100 مل'} — ${is4?'مضاعفات العظام في الأورام / فرط كالسيوم':'هشاشة العظام'}</div>
 <div class="ds-dose-big">${esc(big)}</div>
 <div class="ds-dose-sub">${sub}</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_ESO={
 q:'Adults — Gastric antisecretory treatment when the oral route is not possible: Patients who cannot take oral medication may be treated parenterally with 20-40 mg once daily. Patients with reflux oesophagitis should be treated with 40 mg once daily. Patients treated symptomatically for reflux disease should be treated with 20 mg once daily. For healing of gastric ulcers associated with NSAID therapy, the usual dose is 20 mg once daily. For prevention of gastric and duodenal ulcers associated with NSAID therapy, patients at risk should be treated with 20 mg once daily. … Prevention of rebleeding of gastric and duodenal ulcers: Following therapeutic endoscopy for acute bleeding gastric or duodenal ulcers, 80 mg should be administered as a bolus infusion over 30 minutes, followed by a continuous intravenous infusion of 8 mg/h given over 3 days (72 hours).',
 src:'SmPC — Esomeprazole 40 mg powder for solution for injection/infusion — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/11259/smpc'};
function dsEsomeprazoleIvHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])esomeprazole([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/vial|فيال|amp|أمبول|امبول|inj|حقن|infus|i\.v|pd\.|powder/.test(all)) return '';
 if(/\b(oral|tablet|tab|capsule|cap)\b|قرص|كبسول/.test(all)) return '';
 const C=window.DS_ESO;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">إيزوميبرازول وريد 40 مجم — مثبط مضخة البروتون (لما الطريق الفموي مش ممكن)</div>
 <div class="ds-dose-big">20–40 مجم في الوريد مرة واحدة في اليوم — أو 80 مجم ثم 8 مجم/ساعة في نزيف القرحة</div>
 <div class="ds-dose-sub">التهاب مريء ارتجاعي: 40 مجم مرة يوميًا · أعراض ارتجاع: 20 مجم · قرحة أو وقاية مرتبطة بالمسكنات: 20 مجم<br>منع إعادة النزيف بعد المنظار: 80 مجم حقن وريدي خلال 30 دقيقة، وبعدها 8 مجم/ساعة لمدة 72 ساعة (3 أيام)<br>حوّل لأقراص بأسرع ما يمكن — الوريدي عادة فترة قصيرة<br>يُذاب حسب النشرة ويُعطى وريد ببطء أو حقن</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

window.DS_MAN={
 q:'The choice of the specific mannitol concentration, dosage and rate of administration depends on the age, weight, clinical and biological condition of the patient and concomitant therapy. … Acute renal failure: The general dose range is 50 to 200 g mannitol (500 ml to 2000 ml/day) in a 24 hour period, with a dosage limit of 50 g (500ml mannitol) on any one occasion. … The rate of administration is usually adjusted to maintain a urine flow of at least 30-50 ml/hour. … Patients with marked oliguria or suspected inadequate renal function should first receive a test dose of approximately 200 mg mannitol/kg bw (2ml/kg bw) over a period of 3 to 5 minutes. … Reduction of intracranial pressure, cerebral volume and intraocular pressure: The usual dose is 1.5 to 2g/kg bw (15 to 20 ml/kg bw), infused over 30 to 60 minutes.',
 src:'SmPC — Mannitol 10% Solution for Infusion BP — emc، UK (مرجع دولي)',url:'https://www.medicines.org.uk/emc/product/1839/smpc'};
function dsMannitolIvHtml(row){try{
 const a=String(row&&row.active||'').toLowerCase().trim();
 if(a.indexOf('+')>=0||a.indexOf(',')>=0) return '';
 if(!/(^|[^a-z])mannitol([^a-z]|$)/.test(a)) return '';
 if(a.length>30) return '';
 const en=String(row&&row.en||''), form=String(row&&row.form||''), st=String((row&&(row.strength||row.st))||'');
 const all=(en+' '+form+' '+st).toLowerCase();
 if(!/infus|i\.v|vial|فيال|soln|solution|ml/.test(all)) return '';
 if(/\b(oral|tablet|tab|capsule|cap|syrup|susp|drops)\b|قرص|كبسول|شراب|نقط/.test(all)) return '';
 const is10=/(^|[^0-9])10\s*%/.test(all), is20=/(^|[^0-9])20\s*%/.test(all);
 if(!is10&&!is20) return '';
 const pct=is10?'10%':'20%';
 const mlkg=is10?'15–20 مل/كجم':'7.5–10 مل/كجم';
 const test=is10?'70 كجم ≈ 140 مل من تركيز 10% (محسوب)':'70 كجم ≈ 70 مل من تركيز 20% (محسوب)';
 const C=window.DS_MAN;
 return '<!--DSF-->'+`<div class="ds-dose-big" style="font-size:17px;">مانيتول وريد ${pct} — خفض ضغط المخ/العين وسوائل الكلى</div>
 <div class="ds-dose-big">الجرعة بالوزن: 1.5–2 جم/كجم = ${mlkg} من تركيز ${pct} — تُنقل في 30–60 دقيقة</div>
 <div class="ds-dose-sub">خفض ضغط المخ أو العين: 1.5–2 جم/كجم (${mlkg} من تركيز ${pct}) في 30–60 دقيقة · قبل الجراحة بـ1–1.5 ساعة<br>قصور كلوي حاد: 50–200 جم في 24 ساعة (500–2000 مل من 10%) وبحد أقصى 50 جم (500 مل) في المرة<br>قلة البول: جرعة اختبار 200 مجم/كجم (2 مل/كجم) في 3–5 دقائق — ${test}<br>اضبط السرعة على بول 30–50 مل/ساعة · راقب الصوديوم ووظايف الكلى والضغط</div>
 <div class="ds-quote" style="margin-top:8px;">${esc(C.q)}</div>
 <div class="ds-src">${esc(C.src)} · <a href="${esc(C.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>`;
}catch(e){ return ''; }}

// ===== سطر فرق القوة (جرعة المرجع أعلى من قوة الصنف) — خطوة أخيرة على كل كارت =====
(function(){
  if(window.__dsStrengthGapWrapped) return;
  window.__dsStrengthGapWrapped=true;
  const _prevSG=dsResultHtml;
  dsResultHtml=function(row,who){
    let h=_prevSG(row,who);
    try{
      const t=String(h||'');
      if(t && t.indexOf('أعلى من قوة الصنف')<0 && t.indexOf('تحت المراجعة')<0 && t.indexOf('مفيش جرعة')<0 && t.indexOf('ds-quote')>=0){
        const g=dsStrengthGapNote(dsNormRow(row), t);
        if(g) h=t+g;
      }
    }catch(e){}
    return h;
  };
})();


// ===== تحذيرات الحمل الإلزامية — سطر تحذير على كارت أي مادة ليها تحذير تنظيمي =====
// مطابقة المادة بالكامل — مش أي جزء من الاسم. cilastatin/somatostatin مش ستاتينات.
window.DS_STATINS=['atorvastatin','simvastatin','rosuvastatin','pravastatin','lovastatin','fluvastatin','pitavastatin','cerivastatin','mevastatin'];
window.DS_SARTANS=['azilsartan','candesartan','eprosartan','irbesartan','losartan','olmesartan','telmisartan','valsartan','fimasartan'];
window.DS_PRILS=['enalapril','enalaprilat','lisinopril','ramipril','captopril','perindopril','cilazapril','fosinopril','imidapril','quinapril','trandolapril','benazepril','moexipril','zofenopril','spirapril','temocapril','delapril'];
window.DS_TOPRET_ACTS=['tretinoin','adapalene','adapalen','tazarotene','tazaroten','retinaldehyde','retinal','retinol'];
window.DS_ACT_WORD=function(a,list){
  const s=String(a||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').split(' ').filter(Boolean);
  const set=new Set(list);
  return s.some(w=>set.has(w));
};
window.DS_PREG_WARN={
 lvl1:{t:'ممنوع في الحمل — برنامج وقاية إلزامي: لازم اختبار حمل ووسيلة منع معتمدة قبل وأثناء العلاج.',src:'MHRA',url:'https://www.gov.uk/guidance/valproate-reproductive-risks'},
 valproate:{t:'تحذير حمل: فالبروات ممنوع في البنات والنساء القادرات على الإنجاب إلا بشروط برنامج الوقاية من الحمل (اختبار حمل ووسيلة منع معتمدة). خطر التشوهات الخلقية حوالي 1 من كل 9، واضطرابات النمو العصبي في 3–4 من كل 10. راجع/راجعي الطبيب المختص فورًا — متوقفيش الدواء من نفسك.',
   q:'Valproate must not be prescribed to any woman or girl able to have children unless the conditions of the Pregnancy Prevention Programme (PPP) are followed.',
   src:'MHRA — Valproate: reproductive risks (gov.uk)',url:'https://www.gov.uk/guidance/valproate-reproductive-risks'},
 arb:{t:'أوقف فورًا عند اكتشاف الحمل — خطر على كلى الجنين. ولو فيه خطة حمل، لازم التحويل لدواء تاني آمن في الحمل قبل الحمل.',
   q:'On diagnosis of pregnancy, treatment with an ACE inhibitor or angiotensin II receptor antagonist should be stopped as soon as possible, and, if appropriate, alternative treatment should be started',
   src:'MHRA — ACE inhibitors and ARBs: not for use in pregnancy',url:'https://www.gov.uk/drug-safety-update/ace-inhibitors-and-angiotensin-ii-receptor-antagonists-not-for-use-in-pregnancy'},
 ace:{t:'أوقف فورًا عند اكتشاف الحمل — خطر على كلى الجنين. ولو فيه خطة حمل، لازم التحويل لدواء تاني آمن في الحمل قبل الحمل.',
   q:'On diagnosis of pregnancy, treatment with an ACE inhibitor or angiotensin II receptor antagonist should be stopped as soon as possible, and, if appropriate, alternative treatment should be started',
   src:'MHRA — ACE inhibitors and ARBs: not for use in pregnancy',url:'https://www.gov.uk/drug-safety-update/ace-inhibitors-and-angiotensin-ii-receptor-antagonists-not-for-use-in-pregnancy'},
 statin:{t:'يُوقف عند اكتشاف الحمل — راجع الطبيب. (الستاتينات مش ممنوعة في الحمل، لكن بتتوقف عند اكتشافه.)',
   q:'We are asking for removal of the contraindication for use of statins in pregnancy.',
   src:'FDA — statins: removal of the strongest warning against use in pregnancy (2021)',url:'https://www.fda.gov/drugs/drug-safety-and-availability/fda-requests-removal-strongest-warning-against-using-cholesterol-lowering-statins-during-pregnancy'},
 thalidomide:{t:'ممنوع في الحمل — برنامج وقاية إلزامي (اختبار حمل ووسيلة منع معتمدة). مادة شديدة التشوه للجنين.',
   q:'THALOMID is contraindicated in females who are pregnant. THALOMID is a powerful human teratogen, inducing a high frequency of severe and life-threatening birth defects, even after a single dose',
   src:'DailyMed/FDA — THALOMID (thalidomide) label 4.1',url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=2eda833b-1357-4ed4-a093-194524fcb061'},
 lenalidomide:{t:'ممنوع في الحمل — برنامج وقاية إلزامي (اختبار حمل ووسيلة منع معتمدة). مادة شديدة التشوه للجنين.',
   q:'Lenalidomide capsules can cause fetal harm when administered to a pregnant female… lenalidomide is contraindicated in females who are pregnant',
   src:'DailyMed/FDA — lenalidomide label 4.1',url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=dffe719b-4f61-47e2-b71c-673322d487f5'},
 mycophenolate:{t:'ممنوع في الحمل — برنامج وقاية إلزامي (اختبار حمل ووسيلة منع معتمدة) للرجال والنساء.',
   src:'MHRA — mycophenolate: new pregnancy prevention advice',url:'https://www.gov.uk/drug-safety-update/mycophenolate-mofetil-mycophenolic-acid-new-pregnancy-prevention-advice-for-women-and-men'},
 ribavirin:{t:'ممنوع في الحمل — برنامج وقاية إلزامي (اختبار حمل ووسيلة منع معتمدة). مادة شديدة التشوه للجنين.',
   q:'Significant teratogenic and embryocidal effects have been demonstrated in all animal species exposed to ribavirin',
   src:'DailyMed/FDA — ribavirin label (boxed warning)',url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=35f99f76-f2ef-4a81-91ff-285419664be3'},
 misoprostol:{t:'ممنوع في الحمل — بيعمل انقباضات في الرحم وممكن يسبب إجهاض أو تشوهات. وممنوع كمان للست اللي ممكن تحمل من غير وسيلة منع فعّالة.',
   q:'Misoprostol is contraindicated: In women of childbearing potential who are not using effective contraception… In women who are pregnant, or in whom pregnancy has not been excluded, or who are planning a pregnancy as misoprostol increases uterine tone and contractions in pregnancy which may cause partial or complete expulsion of the products of conception',
   src:'SmPC — Cytotec (misoprostol) 4.3 — emc, UK',url:'https://www.medicines.org.uk/emc/product/1642/smpc'},
 warfarin:{t:'يُتجنّب في الحمل — بيسبب تشوهات معروفة (warfarin embryopathy) ونزيف للجنين. لازم خطة بديلة قبل الحمل — راجع الطبيب.',
   q:'Warfarin sodium exposure during pregnancy causes a recognized pattern of major congenital malformations (warfarin embryopathy and fetotoxicity), fatal fetal hemorrhage, and an increased risk of spontaneous abortion and fetal mortality',
   src:'DailyMed/FDA — warfarin label 5',url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=694e258d-86bd-440c-870b-a7d27fb1c467'},
 danazol:{t:'ممنوع في الحمل — مادة أندروجينية بتشوّه الأعضاء التناسلية للجنين. لازم وسيلة منع غير هرمونية أثناء العلاج.',
   q:'Use of danazol in pregnancy is contraindicated… a non-hormonal method of contraception should be used during therapy',
   src:'DailyMed/FDA — danazol label',url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=55ad6325-16f6-4f0c-a1dc-734847052d0b'},
 ulipristal:{t:'ممنوع في الحمل — الدوا ده لمنع الحمل الطارئ، مش لإنهاء حمل قائم.',
   q:'Known or suspected pregnancy',
   src:'DailyMed/FDA — ulipristal (ella) label 4',url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e5f09468-7ac8-40ba-a85b-758a32f586c3'},
 tetracycline:{t:'ممنوع في الحمل — بيلوّن أسنان الجنين بشكل دائم وبيأثر على نمو العظام. مش بيتستخدم في الحمل إلا لو ضروري جدًا.',
   q:'The use of drugs of the tetracycline-class during tooth development (last half of pregnancy, infancy and childhood to the age of 8 years) may cause permanent discoloration of the teeth (yellow-gray-brown). Tetracycline drugs should not be used during pregnancy unless absolutely necessary.',
   src:'ملصق TETRACYCLINE HYDROCHLORIDE CAPSULES (FDA/DailyMed) — Warnings',url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=32a409a0-fea6-411a-8218-c1c7df46d664'},
 doxycycline:{t:'ممنوع في الحمل — بيلوّن أسنان الجنين وبيأثر على نمو العظام (النشرة بتمنعه في الحمل).',
   q:'Doxycycline is contraindicated in pregnancy. It appears that the risks associated with the use of tetracyclines during pregnancy are predominantly due to effects on teeth and skeletal development.',
   src:'SmPC — Doxycycline 100 mg capsules 4.3 — emc, UK',url:'https://www.medicines.org.uk/emc/product/13082/smpc'},
 retinoid_top:{t:'ممنوع في الحمل — ريتينويد موضعي: النشرة بتمنعه في الحمل وفي الستات اللي بتخطط للحمل.',
   qs:['tretinoin'],
   q:'Contraindications: Pregnancy (see section 4.6) — Women planning a pregnancy',
   src:'SmPC — Treclin (tretinoin + clindamycin) 4.3 — emc, UK',url:'https://www.medicines.org.uk/emc/product/5371/smpc'},
 indomethacin:{t:'تحذير حمل — إندوميتاسين (مضاد التهاب غير ستيرويدي): في أول وتاني تلت مايتاخدش إلا لو ضروري جدًا، وفي التالت فيه خطر على قلب ورئة الجنين (غلق القناة الشريانية قبل موعدها) وكلى الجنين. راجع الطبيب قبل أي استخدام.',
   q:'During the first and second trimester of pregnancy, indometacin should not be given unless clearly necessary. During the third trimester of pregnancy, all prostaglandin synthesis inhibitors may expose the foetus to: cardiopulmonary toxicity (with premature closure of the ductus arteriosus and pulmonary hypertension); renal dysfunction, which may progress to renal failure with oligo-hydroamniosis',
   src:'تحذير فئوي لمضادات الالتهاب غير الستيرويدية (NSAIDs) — النص من SmPC إندوميتاسين (لبوس 100 مجم) 4.6 (emc, UK)، مش من نشرة شكل الصنف ده',url:'https://www.medicines.org.uk/emc/product/2946/smpc'},
 phenobarb:{t:'تحذير حمل — فينوباربيتون: يُتجنّب في الحمل (خصوصًا أول وتالت تلت) إلا لو الطبيب شايف إنه ضروري. بيعدي المشيمة وفيه خطر تشوهات أعلى، وممكن يحصل نزيف للطفل بعد الولادة (بيتوقى بفيتامين K للأم قبل الولادة). ممنوع توقف الدواء من نفسك.',
   q:'The use of phenobarbital in pregnancy, especially the first and third trimesters should be avoided unless it is considered to be essential. Phenobarbital can cross the placental barrier and there is an increased risk of teratogenicity. Neonatal bleeding may occur and prophylactic treatment with vitamin K1 for the mother before delivery (as well as for the neonate) is recommended.',
   src:'SmPC — Phenobarbital Tablets BP 30 mg, section 4.6 (UK/MHRA)',url:'https://assets.publishing.service.gov.uk/media/669fbc9049b9c0597fdb02eb/Phenobarbital_Tablets_BP_30mg_Clonmel_SmPC.pdf'},
 aed2:{t:'يُتجنّب في الحمل لو فيه بديل — ممنوع توقف الدواء من نفسك، لازم تتكلم مع طبيبك الأول. خطر تشوهات الجنين.',
   q:'Do not stop taking antiepileptic drugs without discussing it with your doctor',
   src:'MHRA — antiepileptic drugs in pregnancy',url:'https://www.gov.uk/drug-safety-update/antiepileptic-drugs-in-pregnancy-updated-advice-following-comprehensive-safety-review'},
 ari5:{t:'يُتجنّب في الحمل — ممنوع للستات الحامل أو اللي ممكن تحمل، وممنوع تلمس الأقراص المكسورة.',
   qs:['finasteride'],
   q:'Females who are or may potentially be pregnant… Females should not handle crushed or broken finasteride tablets when they are pregnant',
   src:'DailyMed/FDA — finasteride label 4',url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=61e6cbb8-ddd2-4e07-b182-6348f216858b'},
 lithium:{t:'يُتجنّب في الحمل — ممنوع إلا لو الطبيب شايف إنه ضروري، خصوصًا في أول 3 شهور. لازم متابعة مستوى الليثيوم.',
   q:'Lithium therapy should not be used during pregnancy, especially during the first trimester, unless considered essential.',
   src:'SmPC — Lithium carbonate prolonged-release tablets 4.6 — emc, UK',url:'https://www.medicines.org.uk/emc/product/13163/smpc'},
 acitretin:{t:'ممنوع في الحمل — ريتينويد جهازي: برنامج وقاية إلزامي (اختبار حمل ووسيلة منع معتمدة). مادة شديدة التشوه للجنين.',
   q:'Retinoids are contraindicated in pregnancy. Acitretin is highly teratogenic.',
   src:'تحذير فئوي للريتينويدات الجهازية — ممنوع في الحمل. النص من SmPC أيزوتريتينوين 4.3/4.6 (emc, UK) — مش من نشرة Acitretin',
   url:'https://www.medicines.org.uk/emc/product/10555/smpc'},
 isotretinoin:{t:'ممنوع في الحمل — برنامج وقاية إلزامي (اختبار حمل ووسيلة منع معتمدة). مادة شديدة التشوه للجنين.',
   src:'SmPC — isotretinoin (section 4.3/4.6)',url:'https://www.medicines.org.uk/emc/product/10555/smpc'}
};
window.dsPregKey=function(row){
 try{
  const a=String(row&&row.active||'').toLowerCase().replace(/sulph/g,'sulf');
  const f=String(row&&row.form||'')+' '+String(row&&row.en||'');
  const topical=/كريم|مرهم|جل|دهان|لوشن|موضعي|قطرة|cream|ointment|gel|lotion|topical/i.test(f);
  if(/valproat|valproic/.test(a)) return 'valproate';
  if(/thalidomide|lenalidomide|pomalidomide/.test(a)) return /lenalidomide|pomalidomide/.test(a)?'lenalidomide':'thalidomide';
  if(/mycophenolat/.test(a)) return 'mycophenolate';
  if(/ribavirin/.test(a)) return 'ribavirin';
  if(/misoprostol/.test(a)) return 'misoprostol';
  if(/warfarin/.test(a)) return 'warfarin';
  if(/danazol/.test(a)) return 'danazol';
  if(/ulipristal/.test(a)) return 'ulipristal';
  if(/acitretin/.test(a)) return 'acitretin';
  if(/isotretinoin|etretinat/.test(a)) return topical?'retinoid_top':'isotretinoin';
  if(DS_ACT_WORD(a,DS_TOPRET_ACTS)) return 'retinoid_top';
  if(/finasterid|dutasterid/.test(a)) return 'ari5';
  if(/lithium/.test(a)) return 'lithium';
  if(DS_ACT_WORD(a,DS_SARTANS)) return 'arb';
  if(DS_ACT_WORD(a,DS_PRILS)) return 'ace';
  if(DS_ACT_WORD(a,DS_STATINS)) return 'statin';
  if(/doxycyclin/.test(a)) return 'doxycycline';
  if(/tetracyclin|minocyclin|lymecyclin|oxytetracyclin/.test(a)) return 'tetracycline';
  if(/phenobarb|primidon/.test(a)) return 'phenobarb';
  if(/indomethacin|indometacin/.test(a)) return 'indomethacin';
  if(/carbamazepin|phenytoin|fosphenytoin|topiramat/.test(a)) return 'aed2';
  return '';
 }catch(e){ return ''; }
};
(function(){
 const _p=dsResultHtml;
 dsResultHtml=function(row,who){
  let h=_p(row,who);
  try{
   const t=String(h||'');
   if(t.indexOf('ds-preg')>=0) return h;
   const plain=t.replace(/<[^>]+>/g,' ');
   if(plain.indexOf('مش مستحضر دوائي')>=0||plain.indexOf('مفيش مادة فعالة')>=0||plain.indexOf('مالوش جرعة دوائية')>=0) return h;
   const k=window.dsPregKey(row); if(!k) return h;
   const W=window.DS_PREG_WARN[k]; if(!W) return h;
   const hasSrc=t.indexOf('ds-src')>=0;
   const review=t.indexOf('تحت المراجعة')>=0;
   const showQ=hasSrc && W.q && (!W.qs || W.qs.some(q=>String(row&&row.active||'').toLowerCase().indexOf(q)>=0));
   const srcCls=hasSrc?'ds-src':'ds-preg-src';
   const banner=`<div class="ds-preg" style="margin:0 0 8px;padding:8px 10px;border:1px solid #f0c36d;background:#fff8e6;border-radius:10px;">
     <div style="font-size:12.5px;font-weight:800;color:#8a5a00;line-height:1.6;">⚠ ${esc(W.t)}</div>
     ${showQ?`<div class="ds-quote" style="margin-top:6px;font-size:11px;">${esc(W.q)}</div>`:''}
     <div class="${srcCls}" style="margin-top:4px;">${esc(W.src)} · <a href="${esc(W.url)}" target="_blank" rel="noopener">افتح المصدر</a></div>
   </div>`;
   return banner+t;
  }catch(e){ return h; }
 };
})();

// ===== فالسارتان + هيدروكلوروثيازيد (Co-Diovan) — أقراص — SmPC 4.2 (emc, UK) =====
(function(){
  var CODV={
    src:'SmPC 4.2 — Co-Diovan (valsartan + hydrochlorothiazide) film-coated tablets — emc, UK',
    url:'https://www.medicines.org.uk/emc/product/5537/smpc',
    title:'قرص واحد مرة يوميًا',
    lines:[
      ['الجرعة المعتادة','قرص واحد مرة يوميًا (80/12.5 مجم) — والتعديل يكون بالتدريج على المكوّنات المنفردة'],
      ['لو الضغط مش متحكم','ممكن زيادة واحد من المكوّنين لحد أقصى 320 مجم فالسارتان / 25 مجم هيدروكلوروثيازيد'],
      ['الكلى (GFR)','أقل من 30 مل/دقيقة أو انقطاع البول: ممنوع'],
      ['الكبد','قصور متوسط بدون ركود صفراوي: الفالسارتان ما يزيدش عن 80 مجم · قصور شديد أو تليف صفراوي ركودي: ممنوع'],
      ['كبار السن','مفيش تعديل في الجرعة']
    ],
    cap:'السقف: 320 مجم فالسارتان / 25 مجم هيدروكلوروثيازيد في اليوم',
    extra:'بيتاخد مع الأكل أو من غيره، مع مية · التأثير بيظهر خلال أسبوعين وأقصاه 4 أسابيع',
    quote:'The recommended dose of Co-Diovan 80/12.5mg is one film-coated tablet once daily. Dose titration with the individual components is recommended. … if blood pressure remains uncontrolled, the dose may be increased by increasing either one of the components to a maximum dose of Co-Diovan 320 mg/25 mg.',
    kidTitle:'جرعة الأطفال',
    kidNote:'مش موصى به تحت 18 سنة — مفيش بيانات كافية عن السلامة والفاعلية.',
    kidQuote:'Co-Diovan is not recommended for use in children below the age of 18 years due to a lack of data on safety and efficacy.',
    ref:'منتج مركّب — تركيبة ثابتة (فالسارتان + هيدروكلوروثيازيد).'
  };
  ['80/12.5','160/12.5','160/25','320/12.5','320/25'].forEach(function(r){
    window.DS_COMBO_GROUPS['hydrochlorothiazide+valsartan|'+r+'|tab']=CODV;
  });
})();

// ===== ساكوبيتريل + فالسارتان (Entresto) — أقراص — SmPC 4.2 (emc, UK) =====
(function(){
  var ENT={
    src:'SmPC 4.2 — Entresto (sacubitril + valsartan) film-coated tablets — emc, UK',
    url:'https://www.medicines.org.uk/emc/product/7752/smpc',
    title:'قرص مرتين يوميًا — قصور القلب',
    lines:[
      ['البداية المعتادة','قرص 49/51 مجم مرتين يوميًا'],
      ['الوصول للجرعة المستهدفة','الجرعة بتتضاعف بعد 2–4 أسابيع لحد قرص 97/103 مجم مرتين يوميًا حسب التحمل'],
      ['مريض مش على ACE/ARB أو على جرعة صغيرة منهم','بداية 24/26 مجم مرتين يوميًا وتزويد بطيء (مضاعفة كل 3–4 أسابيع)'],
      ['ضغط الدم الانقباضي 100–110','يفضَّل البدء بـ24/26 مجم مرتين يوميًا'],
      ['قبل البدء','مايبدأش لو البوتاسيوم أكثر من 5.4 mmol/l أو الضغط الانقباضي أقل من 100'],
      ['مع ACE inhibitor','ممنوع مع بعض · ومايبدأش قبل 36 ساعة على الأقل من إيقاف الـACE inhibitor']
    ],
    cap:'السقف: قرص 97/103 مجم مرتين يوميًا',
    extra:'الفالسارتان اللي في Entresto امتصاصه أعلى من الفالسارتان في الأقراص التانية · لو فاتت جرعة، الجرعة اللي بعدها في وقتها',
    quote:'The recommended starting dose of Entresto is one tablet of 49 mg/51 mg twice daily, except in the situations described below. The dose should be doubled at 2‑4 weeks to the target dose of one tablet of 97 mg/103 mg twice daily, as tolerated by the patient.',
    quote2:'…a starting dose of 24 mg/26 mg twice daily and slow dose titration (doubling every 3‑4 weeks) are recommended in these patients.',
    kidTitle:'جرعة الأطفال',
    kidNote:'النشرة فيها جرعات أطفال بالوزن في جدول، والأقراص مش مناسبة لأقل من 40 كجم — الكارت ده للكبار، راجع النشرة لجرعة الطفل.',
    kidQuote:'Entresto film-coated tablets are not suitable for children weighing less than 40 kg. Entresto granules are available for these patients.',
    ref:'منتج مركّب — تركيبة ثابتة (ساكوبيتريل + فالسارتان).'
  };
  ['24/26','49/51','97/103'].forEach(function(r){
    window.DS_COMBO_GROUPS['sacubitril+valsartan|'+r+'|tab']=ENT;
  });
})();
// ===== أملوديبين + فالسارتان 5/80 — SmPC Exforge (EMA) 4.2 =====
(function(){
  var EXF80={
    src:'SmPC 4.2 — Exforge (amlodipine + valsartan) film-coated tablets — EMA, EU',
    url:'https://www.ema.europa.eu/en/documents/product-information/exforge-epar-product-information_en.pdf',
    title:'قرص واحد يوميًا',
    lines:[
      ['ضغط مش متحكم على أملوديبين 5 أو فالسارتان 80 لوحده','قرص 5/80 مرة واحدة يوميًا'],
      ['قصور كبدي متوسط بدون ركود صفراوي','أقصى جرعة فالسارتان 80 مجم'],
      ['كلى','مفيش تعديل في القصور المتوسط أو الخفيف — راقب البوتاسيوم والكرياتينين']
    ],
    cap:'السقف: قرص واحد يوميًا',
    extra:'بيتاخد مع الأكل أو من غيره، مع مية · يُفضّل ضبط جرعة كل مكوّن لوحده قبل التحويل للتركيبة الثابتة',
    quote:'The recommended dose of Exforge is one tablet per day. Exforge 5 mg/80 mg may be administered in patients whose blood pressure is not adequately controlled with amlodipine 5 mg or valsartan 80 mg alone.',
    kidTitle:'جرعة الأطفال',
    kidNote:'مش متأسسة تحت 18 سنة — مفيش بيانات.',
    kidQuote:'The safety and efficacy of Exforge in children aged below 18 years have not been established. No data are available.',
    ref:'منتج مركّب — تركيبة ثابتة (أملوديبين + فالسارتان).'
  };
  window.DS_COMBO_GROUPS['amlodipine+valsartan|5/80|tab']=EXF80;
})();

// ===== أملوديبين + فالسارتان 10/320 — SmPC 4.2 Amlodipine/Valsartan Krka (HPRA, IE) =====
(function(){
  var AV320={
    src:'SmPC 4.2 — Amlodipine/Valsartan Krka 10 mg / 320 mg film-coated tablets — HPRA, IE',
    url:'https://assets.hpra.ie/products/Human/26743/Licence_PA1347-055-005_26062025121841.pdf',
    title:'قرص واحد يوميًا',
    lines:[
      ['الجرعة','قرص واحد مرة يوميًا'],
      ['البداية','التركيبة الثابتة مش للبداية كعلاج أول — لازم ضبط جرعة كل مكوّن لوحده الأول'],
      ['كلى','مفيش تعديل في القصور الخفيف أو المتوسط — راقب البوتاسيوم والكرياتينين في المتوسط'],
      ['كبد','قصور كبدي شديد: ممنوع']
    ],
    cap:'السقف: قرص واحد يوميًا',
    extra:'ينفع مع الأكل أو من غيره · المريض اللي كان بياخد المكوّنين أقراص منفصلة ينفع يتحول لنفس الجرعة في القرص الواحد',
    quote:'The recommended dose of Amlodipine/Valsartan Krka is one tablet per day. … The fixed dose combination is not suitable for initial therapy. Individual dose titration with the components (i.e. amlodipine and valsartan) is recommended before changing to the fixed dose combination.',
    kidTitle:'جرعة الأطفال',
    kidNote:'مش متأسسة تحت 18 سنة — مفيش بيانات.',
    kidQuote:'The safety and efficacy of Amlodipine/Valsartan Krka in children and adolescents aged below 18 years have not been established. No data are available.',
    ref:'منتج مركّب — تركيبة ثابتة (أملوديبين + فالسارتان).'
  };
  window.DS_COMBO_GROUPS['amlodipine+valsartan|10/320|tab']=AV320;
})();
