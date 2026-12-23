// Ekonomi, Spor ve Programlar görev postası (kullanıcı: stok görevlendirmesinin şablonu, tablo yerine öbür bilgiler):
// Next Day paketi, günü olan ve günsüz Weekly kalemi, HTML biçimi. node testler/gorev-sablonu.mjs (kökten). Adresler kurgusal.
import { createServer } from "vite";

const bos = () => {};
const depo = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: () => null, length: 0, clear: () => m.clear() }; };
globalThis.localStorage = depo();
globalThis.sessionStorage = depo();
// Demoda çıktı arayüzün dilinde; kurumun postası Arapça.
globalThis.localStorage.setItem("trt-planlama-dil", "ar");
const taklit = () => new Proxy(function () {}, { get: (h, k) => (k === Symbol.toPrimitive ? () => "" : k in h ? h[k] : (h[k] = taklit())), apply: () => taklit() });
globalThis.document = taklit();
globalThis.window = globalThis;
globalThis.addEventListener = bos;
globalThis.removeEventListener = bos;
globalThis.history = taklit();
globalThis.matchMedia = () => ({ matches: false, addEventListener: bos, removeEventListener: bos });
globalThis.location = { hash: "", search: "", href: "http://localhost/", origin: "http://localhost", pathname: "/" };
const sunucu = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
// Örnek veri sonradan yüklenen parçada (main.tsx gibi takılır; yoksa kayıt istenince hata).
(await sunucu.ssrLoadModule("/src/veri.ts")).ornekVeriyiTak(await sunucu.ssrLoadModule("/src/ornekParcasi.ts"));
const { takdirEpostasi, kalemTakdirEpostasi, postaGovdesi } = await sunucu.ssrLoadModule("/src/takdir.ts");
const { ORNEK } = await sunucu.ssrLoadModule("/src/ornek.ts");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

const d = ORNEK();
d.geriBildirimSablonlari = [{ id: "takdir-bildirimi", ad: "x", konu: "PKG {strap}", govde: "PKG {strap}", cc: "", bcc: "", kollar: { ekonomi: { cc: "eko@kurgu.example", bcc: "" } } }];
const plan = d.planlar.find((x) => d.paketler.some((p) => p.planId === x.id && p.muhabirId));
const pk = { ...d.paketler.find((p) => p.planId === plan.id && p.muhabirId), oneriId: undefined, ozelId: undefined, gorev: undefined, programBolumu: undefined, masaTakibi: undefined, sonTarih: undefined, notlar: [], masraflar: undefined, baslik: "أسعار <الخبز>", aciklama: "ارتفاع أسعار الطحين", bicim: "feature" };
for (const [tur, soz] of [["ekonomi", "للاقتصاد"], ["spor", "للرياضة"], ["program", "للبرامج"]]) {
  const e = takdirEpostasi(d, { ...pk, tur });
  ok(e.konu === `تكليف تقرير ${soz} من فلسطين | أسعار <الخبز>` && !e.tablo, `${tur}: konu, tablosuz: ${e.konu}`);
  ok(["عنوان التقرير: ", "التفاصيل: ارتفاع", "يوم البث: ", "نوع التقرير: Feature"].every((x) => e.metin.includes(x)) && /موعد التسليم \d/.test(e.metin) && !/[{}]/.test(e.metin), `${tur}: bilgi satırları, teslim plan gününden`);
  ok(!/ملاحظات:|تكاليف/.test(e.metin), `${tur}: boş satır yok`);
  const g = postaGovdesi(e);
  ok(g.metin === e.metin && g.html.includes('<span style="font-weight:bold">التفاصيل:</span>') && g.html.includes(`>${soz}</span>`) && g.html.includes("&lt;الخبز&gt;"), `${tur}: HTML'de etiket kalın, yayın yeri renkli, kaçışlı`);
  ok(tur === "ekonomi" ? e.zorunluCc?.[0] === "eko@kurgu.example" && e.cc.includes("eko@kurgu.example") : !e.zorunluCc, `${tur}: CC`);
}
const pkg0 = { ...d, geriBildirimSablonlari: [{ id: "takdir-bildirimi", ad: "", konu: "تكليف تقرير من {sehir} | {strap}", govde: "{strap}", cc: "", bcc: "" }] };
for (const tur of ["haber", "feature"]) ok(takdirEpostasi(pkg0, { ...pk, tur, sehir: "beyrut", yer: "" }).konu === "تكليف تقرير للأخبار من لبنان | أسعار <الخبز>", tur + ": standart başlık, ülke paketin yerinden: " + takdirEpostasi(pkg0, { ...pk, tur, sehir: "beyrut", yer: "" }).konu);
ok(takdirEpostasi(pkg0, { ...pk, tur: "haber", inhouse: true }).konu === "تكليف تقرير للأخبار | أسعار <الخبز>", "in-house: ülkesiz başlık");
ok(/^تكليف تقرير للأخبار من \S+ \| /.test(kalemTakdirEpostasi(pkg0, { id: "k-h", tur: "haber", metin: "خبر", baslik: "خبر", muhabirler: [pk.muhabirId], bicimler: ["pkg"], karar: "kabul", tarih: "2026-12-28" }).konu), "günlü haber kalemi standart başlıkla");
const haber = takdirEpostasi(d, { ...pk, tur: "haber" });
ok(haber.konu.startsWith("PKG ") && postaGovdesi(haber).html === undefined, "haber: PKG geri bildirimi, düz metin");

const muh = pk.muhabirId;
const kalem = { id: "k-t", tur: "spor", metin: "نهائي الكأس", baslik: "نهائي", muhabirler: [muh], bicimler: ["pkg"], karar: "kabul", tarih: "2026-12-28" };
const gunlu = kalemTakdirEpostasi(d, kalem);
ok(!gunlu.tablo && gunlu.konu.includes("للرياضة") && gunlu.metin.includes("يوم البث:"), "günü olan Weekly kalemi bilgi satırlarıyla");
const gunsuz = kalemTakdirEpostasi(d, { ...kalem, tarih: undefined, teslimGunu: "2026-12-28" });
ok(!!gunsuz.tablo && gunsuz.metin.includes("{tablo}") && postaGovdesi(gunsuz).html.includes("<table"), "günsüz (stok) kalemde tablo duruyor");
const yersiz = takdirEpostasi({ ...d, geriBildirimSablonlari: [{ id: "stok-gorev", ad: "", konu: "{ulke} | {strap}", govde: "مرحبا\n\nتحياتي", cc: "", bcc: "" }], kisiler: d.kisiler.map((k) => (k.id === muh ? { ...k, sehir: undefined } : k)) }, { ...pk, tur: "spor", sehir: "", yer: "" });
ok(yersiz.konu.endsWith("أسعار <الخبز>") && yersiz.konu.trim() !== "", "yeri bilinmeyen muhabirde konu boş kalmıyor: " + yersiz.konu);
ok(yersiz.metin.includes("عنوان التقرير:") && yersiz.metin.endsWith("تحياتي"), "şablonda {tablo} yoksa bilgiler kapanıştan önce");
const SABLON = { id: "stok-gorev", ad: "", konu: "{ulke} | تكليف مقترح تقرير {jiha} حول {strap}", govde: "{tablo}", cc: "", bcc: "", kollar: { ekonomi: { cc: "", bcc: "", konu: "{ulke} | تكليف مقترح تقرير {jiha} حول {strap}" }, spor: { cc: "", bcc: "", konu: "خاص {strap}" } } };
const kayitli = (tur, ek = {}) => takdirEpostasi({ ...d, ...ek, geriBildirimSablonlari: [SABLON] }, { ...pk, tur, ...(ek.kisiler && { sehir: "", yer: "" }) }).konu;
ok(["ekonomi", "program"].every((x) => /^تكليف تقرير \S+ من فلسطين \| أسعار/.test(kayitli(x))), "eski varsayılan konuyla kaydedilmiş şablon yeni başlıkla: " + kayitli("ekonomi"));
ok(kayitli("spor") === "خاص أسعار <الخبز>", "elle yazılmış konu duruyor");
const bosUlke = { kisiler: d.kisiler.filter((k) => k.id !== muh) };
ok(kayitli("ekonomi", bosUlke) === "تكليف تقرير للاقتصاد | أسعار <الخبز>", "ülke yoksa ayıraç kalır: " + kayitli("ekonomi", bosUlke));
// Şehri kayıtta tanımsız kalan paket: Türkiye yazılmaz (tanınmayan şehrin ülkesi eskiden Türkiye sayılıyordu).
const taninmayan = takdirEpostasi({ ...d, geriBildirimSablonlari: [SABLON] }, { ...pk, tur: "ekonomi", sehir: "sehir-kayip-01", yer: "" }).konu;
ok(!/تركيا/.test(taninmayan) && /\| أسعار/.test(taninmayan), "tanınmayan şehirde konuya ülke yazılmaz: " + taninmayan);
console.log(`\n${gec} geçti, ${kal} kaldı`);
await sunucu.close();
process.exit(kal ? 1 : 0);
