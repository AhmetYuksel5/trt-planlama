// Haritayı ilgilendirmeyen değişiklik (okundu, mesaj, hareket) haritayı baştan hesaplatmaz; ilgilendiren hesaplatır
// (kullanıcı: telefonda takılıyor). Aynı haberlerden kurulan olay aynı nesne kalır, haber değişince yenilenir. Tarayıcısız.
const { haritayaDokunmaz } = require("../src/ekranlar/harita/sakinVeri.ts");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const d = { kisiler: [1], paketler: [2], hareketler: [3], okundu: {}, mesajlar: [], planlar: [] };
ok(haritayaDokunmaz(d, d), "aynı kayıt");
for (const k of ["hareketler", "okundu", "mesajlar", "postaMesajlari", "kullanim"]) ok(haritayaDokunmaz(d, { ...d, [k]: [9] }), k + " haritayı uyandırmaz");
for (const k of ["kisiler", "paketler", "planlar", "oneriler", "faaliyetler", "bilinmeyenYeniAlan"]) ok(!haritayaDokunmaz(d, { ...d, [k]: [9] }), k + " haritayı yeniler");
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
