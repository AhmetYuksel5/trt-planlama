// Gelişmeye özel muhabir: pencerede bağlanan muhabir plan ekranında, belgede ve çıktıda paragrafın altında
const { chromium } = require(process.env.PW);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on("pageerror", (e) => console.log("HATA", String(e)));
  const B = "http://localhost:4173/"; await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await p.goto("about:blank"); await p.goto(B + "#/nextday/yarin"); await p.waitForTimeout(1200);
  await p.locator("details:not([open]) > summary").evaluateAll((s) => s.forEach((x) => x.click())); await p.waitForTimeout(300);
  // Muhabir formdan değil, gelişmenin "Bağla" penceresinden (nextday/Kutular.tsx).
  await p.locator("[data-gelisme-bag-dugme] button").first().click(); await p.waitForTimeout(300);
  const form = p.locator("[data-gelisme-bag-formu]");
  const secici = form.locator("select").filter({ has: p.locator("option", { hasText: "Muhabir ata" }) });
  const deger = await secici.locator("option").nth(1).getAttribute("value");
  await secici.selectOption(deger); await p.waitForTimeout(200);
  await form.locator(`[data-bag-muhabir="${deger}"] input:not([type=checkbox])`).fill("أنقرة");
  await form.locator(".form-alt button:not(.dugme-ikincil)").click(); await p.waitForTimeout(400);
  const e = await p.locator("[data-gelisme-muhabir]").count();
  await p.goto(B + "#/nextday/yarin/cikti"); await p.waitForTimeout(1000);
  const c = await p.locator("[data-gelisme-muhabir]").count();
  const metin = await p.locator("article.cikti").first().innerText();
  const unvan = /المراسل/.test(metin), yer = /أنقرة \/ /.test(metin);
  console.log("unvan", unvan, "yer satırı", yer);
  // Başlık muhabirinin plandaki yeri plan ekranında değişiyor
  await p.goto(B + "#/nextday/yarin"); await p.waitForTimeout(1000);
  await p.locator("details:not([open]) > summary").evaluateAll((s) => s.forEach((x) => x.click())); await p.waitForTimeout(300);
  const yg = p.locator("[data-muhabir-yer]").first();
  await yg.fill("غزة"); await yg.blur(); await p.waitForTimeout(400);
  const cipte = await p.locator(".cip", { hasText: "غزة /" }).count();
  console.log("çipte yer", cipte);
  console.log("plan ekranında", e, "çıktıda", c);
  await b.close(); process.exit(e && c && unvan && yer && cipte ? 0 : 1);
})();
