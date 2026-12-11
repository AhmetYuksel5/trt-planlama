// Çağrı şablonunun yer tutucuları (kullanıcı: konu 12 Aralık, postada 10 Aralık gitti; parantezler yazıyı bozuyordu):
// kurumun postasından yapıştırılıp gün ve tarihi süslü parantez içinde değeriyle kalan şablonda bunlar yer tutucu
// sayılır (src/cagriSablonu.ts). Tarayıcısız: saf işlev Node'da doğrudan.
const { ndYerTutuculari } = require("../src/cagriSablonu.ts");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const sablon = "نعمل على إعداد خطة اليوم التالي {الخميس} الموافق {10.12.2026}.\nآخر موعد للرد: {12:00}";
const n = ndYerTutuculari(sablon);
ok(n === "نعمل على إعداد خطة اليوم التالي {gun} الموافق {tarih}.\nآخر موعد للرد: {saat}", "gün, tarih ve saat yer tutucu oldu: " + n);
ok(ndYerTutuculari("{gun} {tarih} {saat}") === "{gun} {tarih} {saat}", "doğru yer tutucular olduğu gibi");
ok(ndYerTutuculari("{ الجمعة } {5/1/2027}") === "{gun} {tarih}", "boşluklu gün ve eğik çizgili tarih");
ok(ndYerTutuculari("{أي شيء آخر} {adres}") === "{أي شيء آخر} {adres}", "bilinmeyen parantez dokunulmaz");
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
