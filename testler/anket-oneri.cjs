// Ret anketinde "Anketten gelen öneriler" (kullanıcı): yeni gerekçe ayrı kutudan önerilir, oy vermeden de; listeye düşer,
// herkes oylar, önerenin oyu "kalsın". Kapı sahte yanıtla (page.route); adlar kurgusal. Önizleme açıkken: node testler/anket-oneri.cjs
const { chromium } = require(process.env.PW || "playwright");
(async () => {
  const b = await chromium.launch(); let gec=0,kal=0; const ok=(k,m)=>k?(gec++,console.log("✓",m)):(kal++,console.log("✗",m));
  for (const [w,dil] of [[1280,"tr"],[390,"ar"]]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  const hata=[]; p.on("pageerror",e=>hata.push(String(e)));
  let oneriler=[{id:"oabc123",metin:"يمثّل دعاية لجهة معيّنة",ad:"Kurgu Kişi",zaman:1}], oylar=[{ad:"Kurgu Kişi",secim:{},not:"",zaman:1,osecim:{oabc123:"kal"},benim:false}], son=null;
  await p.route("https://yz.plannersflow.net/**", async (r) => {
    if (r.request().method()==="POST") { son=JSON.parse(r.request().postData()); if (son.oneri && !son.secim) { oneriler.push({id:"oyeni12345",metin:son.oneri,ad:son.ad,zaman:2}); return r.fulfill({json:{tamam:true,oneri:"oyeni12345"}}); } return r.fulfill({json:{tamam:true}}); }
    r.fulfill({json:{oylar,oneriler}, headers:{"access-control-allow-origin":"*"}});
  });
  await p.goto(`http://localhost:4173/anket/ret.html?dil=${dil}`); await p.waitForTimeout(800);
  ok(await p.locator('[data-oneri="oabc123"]').count()===1, `${dil}: öneri listede`);
  ok((await p.locator('[data-oneri="oabc123"] .say').innerText()).includes("1"), `${dil}: önerinin oyu sayıldı`);
  ok(await p.locator("#oner").isDisabled(), `${dil}: ad yokken Öner kapalı`);
  await p.fill("#ad","Deneme Kişi"); await p.fill("#oneri","Kaynak gösterilmemiş");
  ok(!(await p.locator("#oner").isDisabled()), `${dil}: Öner açıldı`);
  await p.click("#oner"); await p.waitForTimeout(500);
  ok(son && son.oneri==="Kaynak gösterilmemiş" && !son.secim, `${dil}: öneri oysuz gitti`);
  ok(await p.locator('[data-oneri="oyeni12345"]').count()===1, `${dil}: yeni öneri listede`);
  ok((await p.locator('[data-oneri="oyeni12345"] button.kal').getAttribute("aria-pressed"))==="true", `${dil}: önerenin oyu kalsın`);
  ok((await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth))<=0, `${dil} ${w}px taşma yok`);
  ok(!hata.length, `${dil}: hata yok ${hata.join("|")}`);
  await p.close(); }
  console.log(gec,"geçti",kal,"kaldı"); await b.close(); process.exit(kal?1:0);
})();
