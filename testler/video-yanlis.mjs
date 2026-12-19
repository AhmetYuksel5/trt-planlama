// Kaldırılan video bağlantısı o pakete bir daha yazılmaz (kullanıcı: planlamacı "bu pakete ait değil" dedi;
// otomatik eşleşme ve geçmiş tarama aynı hatayı yapmasın): postaVideo.ts → postaVideoIncele. Saf işlev;
// çalıştırma: node testler/video-yanlis.mjs (kökten). Adresler kurgusal.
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
const { postaVideoIncele, videoBaglantilari } = await sunucu.ssrLoadModule("/src/postaVideo.ts");
// Örnek veri sonradan yüklenen parçada (main.tsx gibi takılır; yoksa kayıt istenince hata).
(await sunucu.ssrLoadModule("/src/veri.ts")).ornekVeriyiTak(await sunucu.ssrLoadModule("/src/ornekParcasi.ts"));
const { ORNEK } = await sunucu.ssrLoadModule("/src/ornek.ts");

let gec = 0, kal = 0;
const dogrula = (ad, kosul, ek = "") => (kosul ? (gec++, console.log("✓", ad)) : (kal++, console.log("✗", ad, ek)));

const temel = ORNEK();
const muhabir = { ...temel.kisiler.find((k) => k.birim === "muhabir" && !k.pasif), eposta: "kurgu.muhabir@kurgu.example" };
const z = "2026-12-18T15:00:00Z";
const url = "https://we.tl/t-kurguvideo1";
const paket = { id: "p-vy", kod: "TRTA_VY", baslik: "تقرير تجريبي", aciklama: "", sehir: "gazze", muhabirId: muhabir.id, tur: "haber", bicim: "pkg", durum: "onaylandi", notlar: [], olusturma: z, guncelleme: z, sonTarih: "2026-12-18" };
const gelen = { kimden: muhabir.eposta, konu: "Konu tutmayan posta", metin: `Merhaba\n${url}`, zaman: "2026-12-18T19:06:00Z" };
const durum = (p) => ({ ...temel, kisiler: temel.kisiler.map((k) => (k.id === muhabir.id ? muhabir : k)), paketler: [p] });

const r1 = postaVideoIncele(durum(paket), gelen);
dogrula("reddedilmemişken video bekleyen tek pakete gider", r1 && "eslesme" in r1 && r1.eslesme.paketId === "p-vy", JSON.stringify(r1));
const r2 = postaVideoIncele(durum({ ...paket, reddedilenVideolar: [url] }), gelen);
dogrula("kaldırılan bağlantı o pakete bir daha gitmez", r2 && !("eslesme" in r2), JSON.stringify(r2));
const r3 = postaVideoIncele(durum({ ...paket, reddedilenVideolar: [url] }), { ...gelen, metin: "https://we.tl/t-kurguvideo2" });
dogrula("aynı pakete başka bağlantı yine gelebilir", r3 && "eslesme" in r3 && r3.eslesme.paketId === "p-vy", JSON.stringify(r3));

// Postada yalnız fotoğraf adları geçiyorsa (WeTransfer'in kendi postası gibi) dosya adı görünmeyen aktarım video sayılmaz.
dogrula("fotoğraf adlı postada WeTransfer video değil", videoBaglantilari("Merhaba, fotoğraflar:\nIMG_2041.JPG\nIMG_2042.jpeg\nhttps://we.tl/t-kurgufoto").length === 0);
dogrula("video adı da geçince WeTransfer video", videoBaglantilari("saha.mp4 ve kapak.jpg\nhttps://we.tl/t-kurguvideo").length === 1);
dogrula("dosya adı yoksa WeTransfer eskisi gibi video", videoBaglantilari("Rapor hazır\nhttps://we.tl/t-kurguvideo").length === 1);
dogrula("Dropbox görseli zaten video değil", videoBaglantilari("https://www.dropbox.com/s/abc/kurgu.jpg?dl=0").length === 0);

await sunucu.close();
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
