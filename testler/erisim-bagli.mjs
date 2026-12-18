// Paketin (ya da önerinin) muhabiri değişince bağlı hareket ve mesajın erişim listesi aynı yazışta
// tazeleniyor mu (src/depo/fark.ts → bagliDegisenler). Saf işlev: tarayıcısız, Vite'ın modül yükleyicisiyle.
// Çalıştırma: node testler/erisim-bagli.mjs (kökten). Adlar kurgusal.
import { createServer } from "vite";

// Uygulama modülleri yüklenirken tarayıcıya dokunuyor (dil, kayıt): en yalın taklit yetiyor.
const bos = () => {};
const depo = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: () => null, length: 0, clear: () => m.clear() }; };
globalThis.localStorage = depo();
globalThis.sessionStorage = depo();
// Her erişimde çağrılabilir boş nesne: modüller yüklenirken document'tan ne isterse.
const taklit = () => new Proxy(function () {}, { get: (h, k) => (k === Symbol.toPrimitive ? () => "" : k in h ? h[k] : (h[k] = taklit())), apply: () => taklit() });
globalThis.document = taklit();
globalThis.window = globalThis;
globalThis.addEventListener = bos;
globalThis.removeEventListener = bos;
globalThis.location = { hash: "", search: "", href: "http://localhost/", origin: "http://localhost", pathname: "/" };
const sunucu = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { farkCikar } = await sunucu.ssrLoadModule("/src/depo/fark.ts");

let gec = 0, kal = 0;
const dogrula = (ad, kosul, ek = "") => (kosul ? (gec++, console.log("✓", ad)) : (kal++, console.log("✗", ad, ek)));

const oneri = { id: "o1", muhabirId: "mA", durum: "onaylandi" };
const paket = { id: "p1", muhabirId: "mA", oneriId: "o1", durum: "onaylandi" };
const hareket = { id: "h1", tip: "paketOnaylandi", kisiId: "pl1", paketId: "p1", veri: {} };
const mesaj = { id: "ms1", kisiId: "pl1", paketId: "p1", metin: "x" };
const baska = { id: "h2", tip: "notEklendi", kisiId: "pl1", paketId: "p9", veri: {} };
const eski = { oneriler: [oneri], paketler: [paket], hareketler: [hareket, baska], mesajlar: [mesaj] };
const sira = (l) => new Map(l.map((o, i) => [o.id, i]));
const siralar = { oneriler: sira(eski.oneriler), paketler: sira(eski.paketler), hareketler: sira(eski.hareketler), mesajlar: sira(eski.mesajlar) };
const m = (islemler, koleksiyon, id) => islemler.find((i) => i.koleksiyon === koleksiyon && i.id === id)?.veri?.m;

// 1. Paketin muhabiri değişti: hareket ve mesaj yeniden yazılır, ilgisiz hareket yazılmaz.
{
  const yeni = { ...eski, paketler: [{ ...paket, muhabirId: "mB" }] };
  const { islemler } = farkCikar(eski, yeni, siralar, true);
  dogrula("paket yazıldı, listede yeni muhabir", JSON.stringify(m(islemler, "paketler", "p1")) === JSON.stringify(["mA", "mB"]), JSON.stringify(m(islemler, "paketler", "p1")));
  dogrula("hareket yeni listeyle yazıldı", (m(islemler, "hareketler", "h1") ?? []).includes("mB"));
  dogrula("mesaj yeni listeyle yazıldı", (m(islemler, "mesajlar", "ms1") ?? []).includes("mB"));
  dogrula("ilgisiz hareket yazılmadı", !islemler.some((i) => i.id === "h2"));
  const k = farkCikar(eski, yeni, siralar, false).islemler;
  dogrula("kısıtlı tarayıcıda bağlılar yazılmaz", k.length === 1 && k[0].koleksiyon === "paketler");
}
// 2. Önerinin muhabiri değişti: paket (kendisi değişmeden) ve bağlıları yeniden yazılır.
{
  const yeni = { ...eski, oneriler: [{ ...oneri, muhabirId: "mC" }] };
  const { islemler } = farkCikar(eski, yeni, siralar, true);
  dogrula("paket önerinin yeni muhabiriyle yazıldı", (m(islemler, "paketler", "p1") ?? []).includes("mC"));
  dogrula("paketin hareketi de", (m(islemler, "hareketler", "h1") ?? []).includes("mC"));
}
// 3. Listeyi değiştirmeyen düzenleme bağlıları yazmaz.
{
  const yeni = { ...eski, paketler: [{ ...paket, baslik: "yeni" }] };
  const { islemler } = farkCikar(eski, yeni, siralar, true);
  dogrula("yalnız paket yazıldı", islemler.length === 1 && islemler[0].id === "p1", JSON.stringify(islemler.map((i) => i.id)));
}

await sunucu.close();
console.log(`${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
