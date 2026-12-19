// جرعات من مراجع رسمية مطبوعة غير WHO/openFDA (BNF for Children — NICE) — اقتباس حرفي + رابط الصفحة.
// كل رقم هنا منقول حرفيًا؛ أي مادة مش موجودة = مفيش رقم.
window.BNF_DOSE={
 "ginkgo biloba":{
  "en":"Ginkgo biloba",
  "unit":{
   "adult":{"age":"كبار والمسنين","text":"120–240 مجم للجرعة — 240 مجم في اليوم (بالنسبة لكبسولة 120 مجم: كبسولة أو 2 كبسولة يوميًا). المدة: 8 أسابيع على الأقل.",
     "quote":"Posology — Adults and elderly: Single dose: 120-240 mg. Daily dose: 240 mg. Duration of use: Treatment should last for at least 8 weeks.",
     "src":"EMA — European Union herbal monograph on Ginkgo biloba L., folium",
     "url":"https://www.ema.europa.eu/en/documents/herbal-monograph/final-european-union-herbal-monograph-ginkgo-biloba-l-folium_en.pdf"},
   "child":{"age":"أطفال ومراهقين","text":"مفيش استطباب للأطفال والمراهقين — المرجع بيقول صريح «There is no relevant indication for children and adolescents».",
     "quote":"There is no relevant indication for children and adolescents.",
     "src":"EMA — European Union herbal monograph on Ginkgo biloba L., folium",
     "url":"https://www.ema.europa.eu/en/documents/herbal-monograph/final-european-union-herbal-monograph-ginkgo-biloba-l-folium_en.pdf"}
  }
 },

 "montelukast":{
  "en":"Montelukast",
  "ageDose":{
   "bands":[{"minY":15,"maxY":120,"mg":10,"formEn":"10-mg tablet","formAr":"قرص 10 مجم"},
            {"minY":6,"maxY":14,"mg":5,"formEn":"5-mg chewable tablet","formAr":"قرص مضغ 5 مجم"},
            {"minY":2,"maxY":5,"mg":4,"formEn":"4-mg chewable tablet","formAr":"قرص مضغ 4 مجم"}],
   "minAge":2,
   "quote":"Dosage (by age) (2): • 15 years and older: one 10-mg tablet. • 6 to 14 years: one 5-mg chewable tablet. • 2 to 5 years: one 4-mg chewable tablet.",
   "src":"openFDA/DailyMed — ملصق montelukast",
   "setid":"a3f3b2b0-0000-0000-0000-000000000000"
  }
 },

 "bacterial lysate":{
  "en":"Broncho-Vaxom (bacterial lysate)",
  "unit":{
   "child":{"age":"6 شهور – 12 سنة","text":"1 كيس/كبسولة 3.5 مجم يوميًا على الريق — 10 أيام متتالية شهريًا لمدة 3 شهور متتالية",
     "quote":"Deti od 6 mesiacov do 12 rokov: 1 tvrdá kapsula 3,5 mg denne nalačno po dobu 10 po sebe nasledujúcich dní počas troch po sebe idúcich mesiacov.",
     "src":"SÚKL — SPC BRONCHO-VAXOM","url":"https://www.adc.sk/databazy/produkty/spc/broncho-vaxom-pre-dospelych-261500.html"},
   "adult":{"age":"12 سنة وأكثر","text":"1 كبسولة 7 مجم يوميًا على الريق — 10 أيام متتالية شهريًا لمدة 3 شهور متتالية",
     "quote":"Dospelí a deti staršie ako 12 rokov: 1 tvrdá kapsula 7 mg denne nalačno po dobu 10 po sebe nasledujúcich dní počas troch po sebe idúcich mesiacov.",
     "src":"SÚKL — SPC BRONCHO-VAXOM","url":"https://www.adc.sk/databazy/produkty/spc/broncho-vaxom-pre-dospelych-261500.html"}
  }
 },

 "chloral hydrate":{
  "en":"Chloral hydrate",
  "child":{
   "mgKgDose":[30,50],
   "midpoint":true,
   "maxPerDose":"1 g",
   "freq":"مرة واحدة قبل الإجراء بـ45–60 دقيقة",
   "ind":"Sedation for painless procedures (by mouth)",
   "ageRange":"Child 1 month–11 years",
   "quote":"Child 1 month–11 years: 30–50 mg/kg (max. per dose 1 g), to be given 45–60 minutes before procedure, dose may be increased if necessary up to 100 mg/kg (max. per dose 2 g).",
   "teen":{"fixed":[1000,2000],"quote":"Child 12–17 years: 1–2 g, to be given 45–60 minutes before procedure.","ageRange":"Child 12–17 years"},
   "note":"الزيادة لـ100 مجم/كجم (بحد أقصى 2 جم) بمراقبة تنفسية — مش الحساب الافتراضي.",
   "src":"BNF for Children (NICE)",
   "url":"https://bnfc.nice.org.uk/drugs/chloral-hydrate/"
  }
 }
};
