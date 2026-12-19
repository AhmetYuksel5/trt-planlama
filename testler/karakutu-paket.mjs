// Kara kutu: paket satırları ve sistem işi (kullanıcı: 19.12.2026'da 51 özel yayın paketi silindi, izi yoktu).
// Paketin önemli alanı değişince satır (değişen alanlar `h`'de), sık değişen alanda satır yok; açılış işi
// sürerken yapan "sistem:<iş>". Saf işlev; çalıştırma: node testler/karakutu-paket.mjs (kökten).
import { createServer } from "vite";

const sunucu = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { paketSatirlari, sistemIsiyle, karakutuSatirlari } = await sunucu.ssrLoadModule("/src/karakutu.ts");

let gec = 0, kal = 0;
const dogrula = (ad, kosul, ek = "") => (kosul ? (gec++, console.log("✓", ad)) : (kal++, console.log("✗", ad, ek)));
const z = "2026-12-19T10:00:00Z";
const p = { id: "p-1", kod: "K1", baslik: "تقرير", aciklama: "", sehir: "istanbul", muhabirId: "m1", oneriId: "o1", tur: "haber", durum: "onaylandi", sahaGerekli: false, notlar: [], olusturma: z, guncelleme: z };
const D = (paketler) => ({ oneriler: [], hareketler: [], paketler });
const eski = D([p]);

dogrula("değişmeyen pakette satır yok", paketSatirlari(eski, D([p]), "u1").length === 0);
dogrula("yalnız sık değişen alan (adım) satır üretmez", paketSatirlari(eski, D([{ ...p, adim: "metin", guncelleme: "x" }]), "u1").length === 0);
const s1 = paketSatirlari(eski, D([{ ...p, durum: "tamamlandi", video: "https://kurgu.example/v" }]), "u1");
dogrula("durum ve video değişince satır", s1.length === 1 && s1[0].olay === "degisti" && s1[0].h === "durum,video" && s1[0].a === "paketler" && s1[0].b === "p-1", JSON.stringify(s1));
dogrula("satırda önerisi ve muhabiri", s1[0]?.o === "o1" && s1[0]?.m === "m1" && s1[0]?.k === "u1");
const s2 = paketSatirlari(D([]), D([p]), "u1");
dogrula("yeni paket eklendi satırı", s2.length === 1 && s2[0].olay === "eklendi");
const s3 = sistemIsiyle("yetimOzelKayitlariniTemizle", () => paketSatirlari(eski, D([{ ...p, durum: "iptal" }]), "u1"));
dogrula("açılış işinde yapan sistem", s3[0]?.k === "sistem:yetimOzelKayitlariniTemizle", JSON.stringify(s3));
dogrula("iş bitince yapan yine kişi", paketSatirlari(eski, D([{ ...p, durum: "iptal" }]), "u1")[0]?.k === "u1");
const o = { id: "o1", muhabirId: "m1", durum: "yeni" };
const s4 = sistemIsiyle("eskiOnerileriCevir", () => karakutuSatirlari({ oneriler: [o], hareketler: [] }, { oneriler: [{ ...o, durum: "x" }], hareketler: [] }, "u1"));
dogrula("öneri satırında da sistem işaretli", s4[0]?.k === "sistem:eskiOnerileriCevir", JSON.stringify(s4));

await sunucu.close();
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
