/*
 * Çağrı şablonunun yer tutucuları (kullanıcı: konu 12 Aralık, postada 10 Aralık gitti). Kurumun postasından
 * yapıştırılan şablonda gün ve tarih yer tutucu yerine o günün değeriyle, süslü parantez içinde kalmıştı
 * ("{الخميس}", "{10.12.2026}"): yer tutucu sayılmadığı için her gün aynı gün ve tarih gidiyor, parantezler
 * Arapçada yazıyı bozuyordu. Parantez içindeki gün adı {gun}, tarih {tarih}, saat {saat} sayılır.
 * Bağımlılığı yok: kapı da aynısını kullanabilir, test doğrudan çağırır.
 */
const AR_GUNLER = ["الأحد", "الاحد", "الاثنين", "الإثنين", "الثلاثاء", "الأربعاء", "الاربعاء", "الخميس", "الجمعة", "السبت"];

export const ndYerTutuculari = (s: string) =>
  s.replace(/\{([^{}\n]{1,24})\}/g, (butun, ic: string) => {
    const x = ic.trim();
    if (AR_GUNLER.includes(x)) return "{gun}";
    if (/^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}$/.test(x)) return "{tarih}";
    if (/^\d{1,2}:\d{2}$/.test(x)) return "{saat}";
    return butun;
  });
