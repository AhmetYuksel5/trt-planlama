// Masa tek yoldan (kullanıcı: Stok'ta haberi programa çevirince görevlendirme postasının CC'si muhabirin ilk
// masasında kalıyordu; masayı nereden değiştirirsem değiştireyim hepsi aynı yola çıksın): eylemler.ts → masaYay
// öneriyi, kalemleri ve üretime girmemiş paketi birlikte çevirir; takdir.ts → stokGorevEpostasi CC'yi önerinin
// son masasından alır. Saf işlev; çalıştırma: node testler/masa-tek-yol.mjs (kökten). Adresler kurgusal.
import { createServer } from "vite";

const bos = () => {};
const depo = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: () => null, length: 0, clear: () => m.clear() }; };
globalThis.localStorage = depo();
globalThis.sessionStorage = depo();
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
const { masaYay } = await sunucu.ssrLoadModule("/src/eylemler.ts");
const { stokGorevEpostasi } = await sunucu.ssrLoadModule("/src/takdir.ts");
const { ORNEK: ornekDurum } = await sunucu.ssrLoadModule("/src/ornek.ts");

let gec = 0, kal = 0;
const dogrula = (ad, kosul, ek = "") => (kosul ? (gec++, console.log("✓", ad)) : (kal++, console.log("✗", ad, ek)));

const temel = typeof ornekDurum === "function" ? ornekDurum() : null;
if (!temel) {
  console.log("✗ örnek durum yüklenemedi");
  process.exit(1);
}
const muhabir = temel.kisiler.find((k) => k.birim === "muhabir" && !k.pasif);
const o = { id: "o-masa", muhabirId: muhabir.id, tur: "haber", durum: "planaEklendi", haberBasligi: "سوق الذهب", gelisme: "ارتفاع الأسعار", paketBasligi: "سوق الذهب", ulke: "turkiye", zaman: "2026-12-17T10:00:00Z", kanal: "sistem", sahaGerekli: false };
const k = { id: "hk-masa", oneriId: o.id, tur: "haber", metin: "ارتفاع الأسعار", paketBasligi: "سوق الذهب", bicimler: ["pkg"], muhabirler: [muhabir.id], karar: "kabul" };
const h = { id: "hf-masa", baslangic: "2026-12-12", durum: "kesinlesti", kalemler: [k] };
const pTaslak = { id: "p-t", oneriId: o.id, tur: "haber", durum: "taslak", baslik: "سوق الذهب" };
const pUretim = { id: "p-u", oneriId: o.id, tur: "haber", durum: "uretimde", baslik: "سوق الذهب", gorev: { veren: "pl1", zaman: "2026-12-17T10:00:00Z" } };
const sablon = { id: "stok-gorev", ad: "Stok", konu: "{strap}", govde: "{muhabir}", cc: "genel@kurgu.example", bcc: "", kollar: { haber: { cc: "haber@kurgu.example", bcc: "" }, program: { cc: "program@kurgu.example", bcc: "" } } };
const d0 = { ...temel, oneriler: [o, ...temel.oneriler], haftalik: [h, ...temel.haftalik], paketler: [pTaslak, pUretim, ...temel.paketler], geriBildirimSablonlari: [sablon] };

// 1. Öneriden değişti: kalem ve üretime girmemiş paket izler, üretimdeki paket kalır.
{
  const d = masaYay({ ...d0, oneriler: d0.oneriler.map((x) => (x.id === o.id ? { ...x, tur: "program" } : x)) }, o.id, "program");
  const kk = d.haftalik.find((x) => x.id === h.id).kalemler[0];
  dogrula("kalem programa geçti", kk.tur === "program", kk.tur);
  dogrula("taslak paket programa geçti", d.paketler.find((p) => p.id === "p-t").tur === "program");
  dogrula("üretimdeki paket yerinde", d.paketler.find((p) => p.id === "p-u").tur === "haber");
  const e = stokGorevEpostasi(d, kk, h.id);
  dogrula("CC programın", e.cc.includes("program@kurgu.example") && !e.cc.includes("haber@kurgu.example"), JSON.stringify(e.cc));
}
// 2. Kalemden değişti (kalemKaydet'in çağırdığı yol): öneri izler.
{
  const d1 = { ...d0, haftalik: d0.haftalik.map((x) => (x.id === h.id ? { ...x, kalemler: [{ ...k, tur: "program" }] } : x)) };
  const d = masaYay(d1, o.id, "program", k.id);
  dogrula("öneri programa geçti", d.oneriler.find((x) => x.id === o.id).tur === "program");
  const e = stokGorevEpostasi(d, d.haftalik.find((x) => x.id === h.id).kalemler[0], h.id);
  dogrula("CC programın (kalemden)", e.cc.includes("program@kurgu.example") && !e.cc.includes("haber@kurgu.example"), JSON.stringify(e.cc));
}
// 3. Eskiden ayrışmış kayıt (öneri program, kalem haber): posta önerinin masasıyla.
{
  const d = { ...d0, oneriler: d0.oneriler.map((x) => (x.id === o.id ? { ...x, tur: "program" } : x)) };
  const e = stokGorevEpostasi(d, k, h.id);
  dogrula("ayrışmışta CC önerinin masası", e.cc.includes("program@kurgu.example") && !e.cc.includes("haber@kurgu.example"), JSON.stringify(e.cc));
}
// 4. Geri: programdan habere.
{
  const d1 = masaYay({ ...d0, oneriler: d0.oneriler.map((x) => (x.id === o.id ? { ...x, tur: "program" } : x)) }, o.id, "program");
  const d = masaYay({ ...d1, oneriler: d1.oneriler.map((x) => (x.id === o.id ? { ...x, tur: "haber" } : x)) }, o.id, "haber");
  const kk = d.haftalik.find((x) => x.id === h.id).kalemler[0];
  dogrula("geri habere: kalem", kk.tur === "haber");
  const e = stokGorevEpostasi(d, kk, h.id);
  dogrula("geri habere: CC haberin", e.cc.includes("haber@kurgu.example") && !e.cc.includes("program@kurgu.example"), JSON.stringify(e.cc));
}

// 5. Programın adresleri programın kendi sekmesinde (kullanıcı: CC güncellenmemiş): program seçilince CC'de.
{
  const pr = (temel.programlar ?? [])[0];
  if (!pr) dogrula("örnekte program var", false);
  else {
    const s2 = { ...sablon, kollar: { haber: sablon.kollar.haber }, programlar: { [pr.id]: { cc: "tek-program@kurgu.example", bcc: "" } } };
    const taban = { ...d0, geriBildirimSablonlari: [s2], oneriler: d0.oneriler.map((x) => (x.id === o.id ? { ...x, tur: "program" } : x)) };
    const once = stokGorevEpostasi(taban, k, h.id);
    dogrula("program seçilmeden programın CC'si yok", !once.cc.includes("tek-program@kurgu.example"));
    const secili = { ...taban, oneriler: taban.oneriler.map((x) => (x.id === o.id ? { ...x, programId: pr.id } : x)) };
    const sonra = stokGorevEpostasi(secili, k, h.id);
    dogrula("program seçilince CC'de", sonra.cc.includes("tek-program@kurgu.example"), JSON.stringify(sonra.cc));
  }
}

await sunucu.close();
console.log(`${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
