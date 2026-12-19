// عرض جرعات WHO AWaRe 2022 (Table 50.1) داخل حاسبة الجرعات.
// القاعدة: صف autoc:true = حساب آلي بسقف مكتوب في الجدول. autoc:false = نص المرجع + «راجع النشرة» من غير أي رقم.
(function(){
  const PDF='https://iris.who.int/bitstream/handle/10665/365237/9789240062382-eng.pdf';
  function slug(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9+]+/g,'-').replace(/^-|-$/g,''); }
  let IDX=null;
  function build(){
    IDX={};
    const D=window.AWARE_DOSE||{};
    for(const k in D){
      const r=D[k];
      const keys=[slug(r.m)];
      const bare=String(r.m||'').replace(/\(.*?\)/g,'').trim();
      if(bare && bare!==r.m) keys.push(slug(bare));
      for(const s of keys){ (IDX[s]=IDX[s]||[]).push(r); }
    }
    return IDX;
  }
  function bases(active){
    return String(active||'').toLowerCase().replace(/sulph/g,'sulf').split(/[+/]/)
      .map(p=>p.split('(')[0].replace(/\b(hcl|hydrochloride|sodium|potassium|sulfate|sulphate|dihydrate|trihydrate|monohydrate|calcium)\b/g,'').replace(/\s+/g,' ').trim())
      .filter(Boolean);
  }
  function pick(active, form){
    if(!IDX) build();
    const b=bases(active);
    if(!b.length) return null;
    const key=b.join('+');
    const list=IDX[slug(key)];
    if(!list||!list.length) return null;
    const f=String(form||'');
    const wantsOral=/شراب|معلق|كبسول|أقراص|اقراص|قرص|لبوس فموي|susp|syrup|tab|caps|oral/i.test(f);
    const wantsIV=/أمبول|امبول|فيال|حقن|وريد|عضل|vial|amp|inj/i.test(f);
    const score=r=>{
      let s=0;
      if(wantsIV && /iv|im/i.test(r.form)) s+=2;
      if(wantsOral && /oral/i.test(r.form)) s+=2;
      if(r.autoc) s+=1;
      return s;
    };
    return list.slice().sort((a,b2)=>score(b2)-score(a))[0];
  }
  function capMg(row){
    const m=String(row.max||'').match(/(\d+(?:\.\d+)?)\s*(g|mg)\s*\/?\s*day/i);
    if(!m) return null;
    const v=parseFloat(m[1]);
    return /g/i.test(m[2]) ? v*1000 : v;
  }
  function parseDose(row){
    const t=String(row.dose||'');
    let mgKgDay=null, mgKgDose=null;
    let m=t.match(/(\d+(?:\.\d+)?)\s*(?:–|-|to)\s*(\d+(?:\.\d+)?)\s*mg\/kg\/day/i);
    if(m) mgKgDay=[parseFloat(m[1]),parseFloat(m[2])];
    if(!mgKgDay){ m=t.match(/(\d+(?:\.\d+)?)\s*mg\/kg\/day/i); if(m) mgKgDay=[parseFloat(m[1]),parseFloat(m[1])]; }
    m=t.match(/(\d+(?:\.\d+)?)\s*(?:–|-|to)?\s*(\d+(?:\.\d+)?)?\s*mg\/kg\/dose/i);
    if(m) mgKgDose=[parseFloat(m[1]), parseFloat(m[2]||m[1])];
    // صيغ IU بتكتب الجرعة بالمجم بين قوسين: «50 000 IU/kg/dose (30-45 mg/kg)» أو «50 000 IU (37.5 mg)/kg»
    if(!mgKgDose){
      m=t.match(/(\d+(?:\.\d+)?)\s*(?:–|-|to)\s*(\d+(?:\.\d+)?)\s*mg\/kg\b(?!\s*\/\s*day)/i);
      if(m) mgKgDose=[parseFloat(m[1]), parseFloat(m[2])];
    }
    if(!mgKgDose){
      m=t.match(/\(\s*(\d+(?:\.\d+)?)\s*mg\s*\)\s*\/\s*kg/i);
      if(m) mgKgDose=[parseFloat(m[1]), parseFloat(m[1])];
    }
    if(!mgKgDose){
      // «50 000 IU (approx 37.5 mg)/kg» — الرقم بالمجم جوه قوس مقفول قبل /kg
      m=t.match(/(\d+(?:\.\d+)?)\s*mg\s*\)?\s*\/\s*kg\b/i);
      if(m) mgKgDose=[parseFloat(m[1]), parseFloat(m[1])];
    }
    let times=null;
    m=t.match(/every\s*(\d+)\s*hours/i);
    if(m) times=24/parseInt(m[1],10);
    if(!times && /once daily/i.test(t)) times=1;
    if(!times && /every\s*12\s*hours/i.test(t)) times=2;
    // صيغة q6h / q8h / q12h / q24h / q48h (+ مدى زي q6-8h: ناخد الأطول = أقل عدد جرعات)
    if(!times){ m=t.match(/\bq\s*(\d+)\s*(?:-\s*(\d+))?\s*h\b/i); if(m) times=24/parseInt(m[2]||m[1],10); }
    if(!times && /single dose/i.test(t)) times=1;
    return {mgKgDay, mgKgDose, times};
  }
  function bandFor(row, kg){
    if(!kg) return null;
    const arr=row.bandsArr||[];
    for(const p of arr){ if(kg>=p.min && (p.max===null || kg<p.max)) return p; }
    return null;
  }
  function bandDose(band){
    if(!band) return null;
    const t=String(band.txt||'');
    const m=t.match(/(\d+(?:\.\d+)?)\s*mg/i);
    if(!m) return null;
    const mg=parseFloat(m[1]);
    let times=null;
    const q=t.match(/every\s*(\d+)\s*hours/i)||t.match(/\bq\s*(\d+)\s*(?:-\s*(\d+))?\s*h\b/i);
    if(q) times=24/parseInt(q[2]||q[1],10);
    if(!times && /once daily/i.test(t)) times=1;
    if(!times && /single dose/i.test(t)) times=1;
    return {mg, times, alt: (t.match(/or\s+([^;]+)$/i)||[])[1]||null};
  }
  function concLine(mg, ml){
    if(!(mg>0)||!(ml>0)) return '';
    const c=Math.round((mg/ml)*10)/10;
    return `<div class="ds-ml-sub" style="font-size:12px;color:var(--muted);font-weight:700;margin-top:2px;">التركيز ${c} مجم/مل — ${ml} مل = ${Math.round(mg*10)/10} مجم</div>`;
  }
  function timesTxt(n){
    if(n===1) return 'مرة واحدة يوميًا';
    if(n===2) return 'مرتين يوميًا';
    if(n>=3 && n<=10) return n+' مرات يوميًا';
    return n+' مرة يوميًا';
  }
  function srcLine(row){
    return `الجرعة والسقف من WHO AWaRe antibiotic book 2022 — ${row.src_ref||'Table 50.1'}${row.page? ' (ص '+row.page+')':''} · <a href="${PDF}" target="_blank" rel="noopener">افتح المرجع (PDF)</a>`;
  }
  function strengthOf(product){
    const st=String((product&&(product.st||product.strength))||'');
    const m=st.match(/(\d+(?:\.\d+)?)\s*mg\s*(?:\/\s*(\d+(?:\.\d+)?)\s*ml|\/\s*ml)/i);
    if(!m) return null;
    const mg=parseFloat(m[1]), ml=m[2]?parseFloat(m[2]):1;
    return (mg>0&&ml>0)? {mgPerMl:mg/ml, label:st} : null;
  }
  function mlLine(mg, times, product){
    const c=strengthOf(product);
    if(!c) return null;
    const ml=Math.round((mg/c.mgPerMl)*10)/10;
    return {ml, conc:c.label, times};
  }
  function splitPairs(row){
    const ind=String(row.ind||''), dose=String(row.dose||'');
    if(!/lower/i.test(dose) || !/higher/i.test(dose)) return null;
    const di=dose.split(/;\s*/).filter(x=>x.trim());
    const lo=di.find(x=>/^\s*lower/i.test(x)), hi=di.find(x=>/^\s*higher/i.test(x));
    if(!lo||!hi) return null;
    const indLo=(ind.match(/lower[^.]*:?\s*([^.]*)/i)||[])[1]||'Lower dose';
    const indHi=(ind.match(/higher[^.]*:?\s*([^.]*)/i)||[])[1]||'Higher dose';
    return [
      {label:'الجرعة الأقل — '+indLo.trim(), dose:lo.trim()},
      {label:'الجرعة الأعلى — '+indHi.trim(), dose:hi.trim()}
    ];
  }
  function html(row, product){
    const head=`<div class="ds-dose-big" style="font-size:16px;">جرعة الأطفال</div>`;
    if(!row.__pair){
      const pr=splitPairs(row);
      if(pr){
        let o=``;
        for(const x of pr){
          const rr=Object.assign({}, row, {dose:x.dose, ind:x.label, __pair:true});
          o+=`<div style="border:1px solid var(--border);border-radius:10px;padding:8px 10px;margin:8px 0;">
            <div style="font-size:13px;font-weight:800;color:var(--primary-dark);margin-bottom:4px;">${esc(x.label)}</div>
            ${html(rr, product)}</div>`;
        }
        return `<div class="ds-dose-big" style="font-size:16px;">جرعة الأطفال — حسب الاستطباب</div>`+o;
      }
    }
    if(!row.autoc){
      return `${head}
        <div style="display:flex;align-items:center;gap:8px;margin:4px 0 6px;">
          <span style="background:#FBEAE8;color:#B8443A;font-size:11px;font-weight:800;border-radius:12px;padding:3px 10px;">تحت المراجعة</span>
          <span style="font-size:12.5px;font-weight:700;color:var(--primary-dark);">${esc(row.status||'')}</span>
        </div>
        <div class="ds-quote">${esc(row.dose||'')}${row.bands? '<br>'+esc(row.bands):''}</div>
        ${row.note? `<div class="ds-ref">${esc(row.note)}</div>`:''}
        <div class="ds-ref">مفيش حساب آلي للمادة دي — راجع النشرة.</div>
        <div class="ds-src" style="margin-top:6px;">${srcLine(row)}</div>`;
    }
    const kg=(typeof dsWeight==='function')? (dsWeight().kg||null) : null;
    const p=parseDose(row);
    const cap=capMg(row);
    let out=`${head}`;
    if(row.ind) out+=`<div class="dg-kv"><span>الاستطباب</span><b dir="ltr" style="font-weight:600;font-size:12px;text-align:left;unicode-bidi:isolate;">${esc(row.ind)}</b></div>`;
    out+=`<div class="dg-kv"><span>الجرعة في الجدول</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(row.dose)}</b></div>`;
    if(cap && row.mode!=='band') out+=`<div class="dg-kv"><span>السقف اليومي</span><b dir="ltr" style="unicode-bidi:isolate;">${esc(row.max)}</b></div>`;
    if(row.mode==='band'){
      const arr=row.bandsArr||[];
      if(!kg){ out+=`<div class="ds-hint">اكتب الوزن عشان نختار نطاق الوزن المطبوع.</div>`; }
      else if(arr.length && kg<arr[0].min){ out+=`<div class="ds-hint">تحت ${arr[0].min} كجم مفيش band مطبوع — نص المرجع فقط.</div>`; }
      else {
        const band=bandFor(row,kg)||arr[arr.length-1];
        const bd=bandDose(band);
        out+=`<div class="dg-kv"><span>نطاق الوزن المطبوع</span><b dir="ltr" style="unicode-bidi:isolate;">${band.min}–${band.max===null? '+':band.max} كجم</b></div>`;
        out+=`<div class="ds-quote" style="margin-top:4px;">${esc(band.txt)}</div>`;
        if(bd && bd.times){
          const L=mlLine(bd.mg, bd.times, product);
          if(L) out+=`<div class="ds-dose-big" style="margin-top:6px;">${L.ml} مل · ${timesTxt(bd.times)}</div>${concLine(bd.mg, L.ml)}`;
          else out+=`<div class="ds-dose-big" style="margin-top:6px;">${Math.round(bd.mg)} مجم للجرعة · ${timesTxt(bd.times)}</div><div class="ds-hint">التركيز مش مسجل — اكتب تركيز الشراب من العلبة عشان يطلع بالمل.</div>`;
        } else {
          out+=`<div class="ds-hint">الـband المطبوع ده مكتوب بصيغة مش قابلة للحساب — راجع نص الجدول فوق.</div>`;
        }
        out+=`<div class="ds-hint">الجرعة من وزن band مطبوع — مفيش سقف يومي مستقل في المرجع.</div>`;
      }
      out+=`<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">حساب آلي من جدول AWaRe — راجع النشرة</span></div><div class="ds-src" style="margin-top:6px;">${srcLine(row)}</div>`;
      return out;
    }
    if(kg){
      const band=bandFor(row,kg);
      if(band){
        out+=`<div class="dg-kv"><span>نطاق الوزن</span><b dir="ltr" style="unicode-bidi:isolate;">${band.min}–${band.max===null? '+':band.max} كجم</b></div>`;
        out+=`<div class="ds-quote" style="margin-top:4px;">${esc(band.txt)}</div>`;
        const bd2=bandDose(band);
        if(bd2 && bd2.times){
          const L2=mlLine(bd2.mg, bd2.times, product);
          if(L2) out+=`<div class="ds-dose-big" style="margin-top:6px;">${L2.ml} مل · ${timesTxt(bd2.times)}</div>${concLine(bd2.mg, L2.ml)}`;
          else out+=`<div class="ds-dose-big" style="margin-top:6px;">${Math.round(bd2.mg)} مجم للجرعة · ${timesTxt(bd2.times)}</div><div class="ds-hint">التركيز مش مسجل — اكتب تركيز الشراب من العلبة عشان يطلع بالمل.</div>`;
        } else {
          out+=`<div class="ds-hint">الـband المطبوع ده مكتوب بصيغة مش قابلة للحساب — راجع نص الجدول فوق.</div>`;
        }
      } else if(row.sched && (row.sched.neonate||row.sched.child)){
        const ageM=(typeof dsAgeMonths==='function')? dsAgeMonths() : null;
        const sc=(ageM!=null && ageM<1)? row.sched.neonate : (row.sched.child||row.sched.neonate);
        if(!sc){ out+=`<div class="ds-hint">الجدول بيفرّق بين الوليد والطفل — اكتب السن الأول.</div>`; }
        else {
          const times=24/sc.everyH;
          let perDose=sc.mgKg*kg;
          if(cap) perDose=Math.min(perDose, cap/times);
          const lbl=(ageM!=null && ageM<1)? 'الوليد' : 'الطفل';
          const L=mlLine(perDose, times, product);
          if(L) out+=`<div class="ds-dose-big" style="margin-top:6px;">${L.ml} مل · ${timesTxt(times)}</div>${concLine(perDose, L.ml)}`;
          else out+=`<div class="ds-dose-big" style="margin-top:6px;">${Math.round(perDose)} مجم للجرعة · ${timesTxt(times)}</div><div class="ds-hint">التركيز مش مسجل للصنف ده — اكتب تركيز الشراب من العلبة عشان يطلع بالمل.</div>`;
          out+=`<div class="ds-hint">حساب ${lbl}: ${sc.mgKg} مجم/كجم كل ${sc.everyH} ساعة${cap? ' — السقف اليومي '+esc(row.max):''}.</div>`;
        }
      } else if(p.mgKgDay && p.times){
        const perDose=p.mgKgDay[1]*kg/p.times;
        const capped=cap? Math.min(perDose, cap/p.times) : perDose;
        { const L=mlLine(capped, p.times, product);
        if(L) out+=`<div class="ds-dose-big" style="margin-top:6px;">${L.ml} مل · ${timesTxt(p.times)}</div>${concLine(capped, L.ml)}`;
        else out+=`<div class="ds-dose-big" style="margin-top:6px;">${Math.round(capped)} مجم للجرعة · ${timesTxt(p.times)}</div><div class="ds-hint">التركيز مش مسجل — اكتب تركيز الشراب من العلبة عشان يطلع بالمل.</div>`; }
      } else if(p.mgKgDose && p.times){
        const perDose=p.mgKgDose[1]*kg;
        const capped=cap? Math.min(perDose, cap/p.times) : perDose;
        const isUpper=(p.mgKgDose[0]!==p.mgKgDose[1]);
        const tag=isUpper? ' <span style="font-size:12px;font-weight:700;color:var(--muted);">(أقصى الجرعة)</span>' : '';
        { const L=mlLine(capped, p.times, product);
        if(L) out+=`<div class="ds-dose-big" style="margin-top:6px;">${L.ml} مل · ${timesTxt(p.times)}${tag}</div>${concLine(capped, L.ml)}`;
        else out+=`<div class="ds-dose-big" style="margin-top:6px;">${Math.round(capped)} مجم للجرعة · ${timesTxt(p.times)}${tag}</div><div class="ds-hint">التركيز مش مسجل — اكتب تركيز الشراب من العلبة عشان يطلع بالمل.</div>`; }
        if(isUpper) out+=`<div class="ds-hint">الجدول أعطى مدى ${p.mgKgDose[0]}–${p.mgKgDose[1]} مجم/كجم/جرعة — الرقم فوق محسوب على أعلى المدى.</div>`;
      } else {
        out+=`<div class="ds-hint">الجرعة في الجدول موزّعة على نطاقات وزن — شوف نطاق الوزن في الجدول.</div>`;
      }
    } else {
      out+=`<div class="ds-hint">اكتب الوزن عشان نحسب الجرعة من نطاقات الجدول.</div>`;
    }
    if(row.note) out+=`<div class="ds-ref">${esc(row.note)}</div>`;
    out+=`<div class="dg-use-foot" style="margin-top:8px;"><span class="dg-src">حساب آلي من جدول AWaRe — راجع النشرة</span></div>
      <div class="ds-src" style="margin-top:6px;">${srcLine(row)}</div>`;
    return out;
  }
  window.AWARE_RENDER={for:pick, html:html};
})();
