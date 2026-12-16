import type { EkipGorevi, EkipUyesi, Kisi, PostaMesaji } from "./veri";

/*
 * Günlük "TRT Arabi News Staffing <gün> <17th Nov 2026>" postasından Next Day
 * ekibi (kullanıcı: Planlama'nın ekibini her gün elle girmek yerine düzenli
 * gelen postadan alsın). Saf: posta kayıtta (Posta'dan), okuma tarayıcıda;
 * gerçek adlar depoya girmez, testler kurgusal adla.
 *
 * Posta HTML tablolarından düz metne inmiş halde geliyor: her hücre bir
 * satır. Dört bölüm var, her biri başka düzende:
 * - PRESENTER: "05.00-15.00" saat, altında ad; program satırı
 *   ("20.00-20.25 - Program …") ve "SB" (yedek) ekibe girmez.
 * - NEWSROOM: grup başlığı ("EP TEAM", ardından tek başına "1"), sonra
 *   ünvan, saat ("0700-1800"), ad; saatsiz kişi de var ("Special", ad).
 * - NEWSGATHERING ve VISUAL TEAM: büyük harfli grup ("PLANNING"), sonra
 *   ünvan, ad, durum ("0900+", "A+0700", "OFF", "ANNUAL+", "COP31+");
 *   durumu yazılmamış satır da var.
 * Postada bütün personel yok, birimlerin üst kademesi var; ekibe yalnız
 * eşlemesi olan gruplar girer, öbür görevler plandaki gibi kalır.
 */

export type StaffingBolumu = "presenter" | "newsroom" | "newsgathering" | "visual";

export interface StaffingKaydi {
  bolum: StaffingBolumu;
  grup: string;
  unvan: string;
  ad: string;
  /** İşe başlama, İstanbul saati "SS:DD". */
  saat?: string;
  /** Vardiyanın bitişi ("16:00"), aralıktan okunduysa. */
  bitis?: string;
  /** Postadaki durum hücresi ("0900+Office", "OFF"…), varsa. */
  durum?: string;
  /** O gün vardiyası var: saatli ve izinde, raporda, telafide değil. */
  calisiyor: boolean;
}

const AYLAR = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Konudan günün tarihi ("…Staffing Tuesday 17th Nov 2026" → 2026-11-17); staffing postası değilse yok. */
export const staffingTarihi = (konu: string): string | undefined => {
  const m = konu.match(/news\s+staffing\b.*?\b(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3,9})\.?,?\s+(\d{4})/i);
  if (!m) return undefined;
  const ay = AYLAR.indexOf(m[2].slice(0, 3).toLowerCase());
  const gun = Number(m[1]);
  if (ay < 0 || gun < 1 || gun > 31) return undefined;
  return `${m[3]}-${String(ay + 1).padStart(2, "0")}-${String(gun).padStart(2, "0")}`;
};

/** O günün en son staffing postası (düzeltilmiş liste sonradan gelebilir). */
export const staffingPostasi = (mesajlar: PostaMesaji[] | undefined, tarih: string): PostaMesaji | undefined =>
  (mesajlar ?? [])
    .filter((m) => !m.giden && staffingTarihi(m.konu) === tarih)
    .sort((a, b) => b.zaman.localeCompare(a.zaman))[0];

const saatYaz = (s: string, d: string) => `${s.padStart(2, "0")}:${d}`;
/* "05.00-15.00", "0700-1800", "1345-0045": başlangıç ve bitiş saati. */
const ARALIK = /^(\d{1,2})[.:]?(\d{2})\s*[-–]\s*(\d{1,2})[.:]?(\d{2})$/;
const PROGRAM = /^\d{1,2}[.:]?\d{2}\s*[-–]\s*\d{1,2}[.:]?\d{2}\s+[-–]\s+\S/;
const GUN_ADI = /^(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?$/i;
const TARIH = /^(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{1,2}[\s-]+[a-z]{3,9}\.?)$/i;
const IZINLI = /\b(off|comp|sick|annual)\b/i;
/*
 * Rota tablosunda (kullanıcı: rota yanlış bilgilerle çekiliyordu): vardiya kısa da yazılabiliyor ("7-16"),
 * kısa yazılan kişi sessizce düşüyordu; izin kısaltmaları ve sözcükleri ("AL", "Holiday", "Training") kişi
 * adı sanılıyordu. Postanın kalıbı (ARALIK) değişmedi: postada sayı satırları var.
 */
const ROTA_ARALIK = /^(\d{1,2})(?:[.:]?(\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:]?(\d{2}))?$/;
const ROTA_IZIN = /\b(off|comp|sick|annual|leave|holiday|vacation|training|course|maternity|paternity|unpaid)\b|^(al|ul|ml|bh|toil)$/i;
/* Bir hücrede birden çok kişi: "Ad Bir / Ad İki", "Ad Bir & Ad İki" ya da alt alta. */
const hucreAdlari = (h: string) =>
  h
    .split(/\s*[/&،]\s*|\n/)
    .map((x) => x.trim())
    .filter(Boolean);
const sayiMi = (s: string) => /^\d+$/.test(s);
const durumMu = (s: string) => s.includes("+") || /^(off|comp|sick|annual)$/i.test(s) || /^\d{4}$/.test(s);
const buyukMu = (s: string) => /\p{L}/u.test(s) && s === s.toLocaleUpperCase("tr") && s === s.toUpperCase();

const ustBolum = (s: string, simdiki: StaffingBolumu | undefined): StaffingBolumu | undefined => {
  const u = s.toUpperCase();
  if (u === "PRESENTER" || u === "PRESENTERS") return "presenter";
  if (u === "NEWSROOM") return simdiki === "newsroom" ? undefined : "newsroom";
  // "NEWSGATHERING" bölümün içinde bir grubun da adı.
  if (u === "NEWSGATHERING") return simdiki === "newsgathering" ? undefined : "newsgathering";
  if (u === "VISUAL TEAM") return "visual";
  return undefined;
};

/** Postanın gövdesinden kişiler, postadaki sırasıyla. */
export const staffingCoz = (metin: string): StaffingKaydi[] => {
  const satirlar = metin
    .split(/\r?\n/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s && s !== "→" && !/^>+$/.test(s));
  const sonuc: StaffingKaydi[] = [];
  let bolum: StaffingBolumu | undefined;
  let grup = "";
  // Sıradaki hücrenin ne olduğu: ünvan mı, saat mi, ad mı, durum mu.
  let bekle: "unvan" | "saatYaAd" | "ad" | "durum" = "unvan";
  let unvan = "";
  let saat: string | undefined;
  let sonKayit: StaffingKaydi | undefined;

  const kaydet = (ad: string, s?: string) => {
    const k: StaffingKaydi = { bolum: bolum!, grup, unvan, ad, ...(s && { saat: s }), calisiyor: !!s };
    sonuc.push(k);
    sonKayit = k;
  };

  for (let i = 0; i < satirlar.length; i++) {
    const s = satirlar[i];
    const yeni = ustBolum(s, bolum);
    if (yeni) {
      bolum = yeni;
      grup = yeni === "presenter" ? "PRESENTER" : "";
      bekle = "unvan";
      continue;
    }
    if (!bolum) continue;
    if (GUN_ADI.test(s) || TARIH.test(s) || /^(position|names)$/i.test(s)) continue;

    if (bolum === "presenter") {
      // Saat → ad; program satırı ve "SB"nin adı ekibe girmez ama sırayı bozmasın.
      if (bekle === "ad") {
        kaydet(s, saat);
        bekle = "unvan";
        continue;
      }
      if (PROGRAM.test(s)) {
        grup = "PROGRAM";
        unvan = s;
        saat = undefined;
        bekle = "ad";
        continue;
      }
      const a = s.match(ARALIK);
      if (a) {
        grup = "PRESENTER";
        unvan = "Presenter";
        saat = saatYaz(a[1], a[2]);
        bekle = "ad";
        continue;
      }
      if (/^sb$/i.test(s)) {
        grup = "SB";
        unvan = s;
        saat = undefined;
        bekle = "ad";
      }
      continue;
    }

    if (bolum === "newsroom") {
      // Bölüm adı postada iki kez yazılıyor ("NEWSROOM", "NEWSROOM").
      if (sayiMi(s) || s.toUpperCase() === "NEWSROOM") continue;
      if (bekle === "unvan") {
        // Grup başlığının ardından tek başına "1" geliyor ("EP TEAM", "1"); "EP" ünvanı da büyük harfli olduğu için başka işaret yok.
        if (sayiMi(satirlar[i + 1] ?? "")) {
          grup = s;
          continue;
        }
        unvan = s;
        bekle = "saatYaAd";
        continue;
      }
      if (bekle === "saatYaAd") {
        const a = s.match(ARALIK);
        if (a) {
          saat = saatYaz(a[1], a[2]);
          bekle = "ad";
          continue;
        }
        kaydet(s);
        bekle = "unvan";
        continue;
      }
      kaydet(s, saat);
      saat = undefined;
      bekle = "unvan";
      continue;
    }

    // Newsgathering ve görsel ekip: ünvan, ad, (durum).
    if (bekle === "durum") {
      bekle = "unvan";
      if (durumMu(s)) {
        if (sonKayit) {
          const m = s.match(/(\d{2})(\d{2})/);
          sonKayit.durum = s;
          sonKayit.calisiyor = !!m && !IZINLI.test(s);
          if (m && sonKayit.calisiyor) sonKayit.saat = saatYaz(m[1], m[2]);
        }
        continue;
      }
    }
    if (bekle === "ad") {
      kaydet(s);
      bekle = "durum";
      continue;
    }
    if (durumMu(s)) continue;
    if (buyukMu(s)) {
      grup = s;
      continue;
    }
    unvan = s;
    bekle = "ad";
  }
  return sonuc;
};

const sade = (s: string) => s.toUpperCase().replace(/\s+/g, " ").trim();

/*
 * Postanın grubu → Next Day ekibindeki görev. Kurumun Next Day çıktısındaki
 * ekip: منتج تنفيذي (EP), منتج نشرات (haber programı editörleri), مذيعون,
 * قسم المراسلين (postanın NEWSDESK grubu; kullanıcı: PLANNING değil, Newsdesk
 * satırı), منتج مقابلات, مترجم. محرر (SCRIPT EDITOR) alınmaz, boş kalır (kullanıcı).
 * Programların (Political programs, Yeni Sabah…) ekibi Next Day'e girmiyor.
 */
export const staffingGorevi = (k: Pick<StaffingKaydi, "bolum" | "grup">): EkipGorevi | undefined => {
  const g = sade(k.grup);
  if (k.bolum === "presenter") return g === "PRESENTER" ? "sunucu" : undefined;
  if (k.bolum === "newsroom") {
    if (/^EP\b/.test(g)) return "yapimciSef";
    if (/^PE\b/.test(g) && !/POLITICAL|PROGRAM/.test(g)) return "bultenYapimcisi";
    if (/^INTERPRETER/.test(g)) return "tercuman";
    if (g === "INTERVIEW TEAM") return "roportajYapimcisi";
    // محرر rotadan alınmaz, boş kalır (kullanıcı: o satıra yazılanlar yanlıştı; doğrusu sonra verilecek).
    if (/^NEWS ?DESK\b/.test(g)) return "muhabirMasasi";
    return undefined;
  }
  return undefined;
};

/* Next Day'de vardiya GMT başlangıcı ("04G"); postadaki saat İstanbul'un (yıl boyu UTC+3). */
export const gmtVardiya = (saat: string) => {
  const [s, d] = saat.split(":").map(Number);
  return `${String((s + 21) % 24).padStart(2, "0")}:${String(d).padStart(2, "0")}`;
};

/* Türkçe ve aksanlı harfler Latin'e; parantez içi (eski ad) de parça sayılır. */
const latin = (s: string) =>
  s
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const parcalar = (s: string) => latin(s).split(/[^a-z]+/).filter((p) => p.length >= 2);
/*
 * Arapça yazılmış ad (kullanıcı: rotada eşleştirme bir yerden sonra tutmuyordu): eskiden yalnız Latin harfler
 * okunuyordu, Arapça yazılan ad ne kendiliğinden eşleşiyor ne de elle eşleştirmesi hatırlanıyordu. Hareke ve
 * tatvil düşer, elif/ye/te merbuta biçimleri tekleşir, baştaki "ال" sayılmaz ("الخطيب" ile "خطيب" aynı).
 */
const arapcaSade = (s: string) =>
  s
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي");
const arapcaParcalar = (s: string) =>
  arapcaSade(s)
    .split(/[^\u0621-\u064A]+/)
    .map((x) => (x.length > 3 ? x.replace(/^ال/, "") : x))
    .filter((x) => x.length >= 2);

/*
 * Ad parçalarının karşılaştırılması (kullanıcı: rota ekibi yanlış kişilerle çekiyordu). Eskiden yalnız ünsüz
 * iskeletine bakılıyordu (ünlüler atılıyordu): Mahmoud ile Mohamed ("mhmd"), Hassan ile Hussein ("hsn"), Omar ile
 * Amer, Samir ile Samar aynı sayılıyor, rotada kayıtlı olmayan biri sessizce başka birine yazılıyordu. Şimdi:
 * - Latin adla Latin ad: yazım ailesi (`latinBicim`) aynı olmalı. Ünlüler sınıfına iner (o/ou/oo → u, e/ee/ei → i),
 *   çift harf teke, sondaki okunmayan e düşer; Muhammad ve Ahmad ailelerinin a/e farkı tek biçim. Khaled/Khalid,
 *   Yasmin/Yasmine, Hasan/Hassan tutar; Mahmoud/Mohamed, Hassan/Hussein, Samir/Samar tutmaz.
 * - Kayıtta yalnız Arapça ad varsa (geçmiş plan yüklemesi, hesapsız kişi): ünsüz iskeleti aynı olmalı ve Arapçadaki
 *   uzun ünlü (و، ي) Latin yazımda aynı yerde bulunmalı (و için u/o/w, ي için i/e/y): محمود Mohamed'le, حسين
 *   Hassan'la tutmaz. Aynı sesin harfleri birleşir (ج/c/g/غ, ح/خ/h, س/ص/ث/ش/sh, ق/ك/k…).
 */
const AR_ISKELET: Record<string, string> = {
  ب: "b", ت: "t", ث: "s", ج: "j", ح: "h", خ: "h", د: "d", ذ: "z", ر: "r", ز: "z", س: "s", ش: "s", ص: "s", ض: "d",
  ط: "t", ظ: "z", غ: "j", ف: "f", ق: "k", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", پ: "b", چ: "j", گ: "j", ڤ: "f",
};
export const latinBicim = (p: string): string => {
  const s = latin(p);
  if (/^m[ou]h?amm?[ae]d$/.test(s)) return "muhammad";
  if (/^ahm[ae]d$/.test(s)) return "ahmad";
  return s
    .replace(/([^aeiou])e$/, "$1")
    .replace(/ou|oo/g, "u")
    .replace(/ee|ei|ey/g, "i")
    .replace(/o/g, "u")
    .replace(/e/g, "i")
    .replace(/(?<=.)y/g, "i")
    .replace(/(.)\1+/g, "$1");
};
/* Ünsüz iskeleti ve ünsüzlerin arasındaki ünlüler (bölümler): bölüm j, j. ünsüzden önceki harfler. */
interface AdYapisi {
  iskelet: string;
  bolumler: string[];
}
const latinYapisi = (p: string): AdYapisi => {
  const s = latin(p)
    .replace(/sh|ch/g, "s")
    .replace(/kh/g, "h")
    .replace(/gh|dj|dsch/g, "j")
    .replace(/ph/g, "f")
    .replace(/th/g, "s")
    .replace(/q/g, "k")
    .replace(/[cg]/g, "j")
    .replace(/x/g, "ks")
    .replace(/p/g, "b")
    .replace(/v/g, "f");
  const isk: string[] = [];
  const bolumler = [""];
  for (const h of s) {
    if (/[bdfhjklmnrstz]/.test(h)) {
      // Çift ünsüz (aralarında ünlü yoksa) tek: "Hassan", "Mohammed".
      if (isk.length && isk[isk.length - 1] === h && !bolumler[bolumler.length - 1]) continue;
      isk.push(h);
      bolumler.push("");
    } else if (/[a-z]/.test(h)) bolumler[bolumler.length - 1] += h;
  }
  return { iskelet: isk.join(""), bolumler };
};
const arapcaYapisi = (s: string): AdYapisi => {
  const isk: string[] = [];
  const bolumler = [""];
  [...s].forEach((h, i) => {
    const c = AR_ISKELET[h];
    if (c) {
      if (isk.length && isk[isk.length - 1] === c && !bolumler[bolumler.length - 1]) return;
      isk.push(c);
      bolumler.push("");
    } else if (i > 0 && h === "و") bolumler[bolumler.length - 1] += "u";
    else if (i > 0 && h === "ي") bolumler[bolumler.length - 1] += "i";
  });
  return { iskelet: isk.join(""), bolumler };
};
/* Latin parça Arapça adın (ya da bileşiğinin) yapısına uyuyor mu: iskelet aynı, Arapçanın uzun ünlüleri yerinde. */
const arapcaTutar = (l: AdYapisi, a: AdYapisi) =>
  // Tek ünsüzlü ad (علي) yalnız uzun ünlüsü de tutuyorsa.
  (l.iskelet.length >= 2 || (l.iskelet.length === 1 && a.bolumler.some(Boolean))) &&
  l.iskelet === a.iskelet &&
  a.bolumler.every((b, j) => (!b.includes("u") || /[uow]/.test(l.bolumler[j] ?? "")) && (!b.includes("i") || /[iey]/.test(l.bolumler[j] ?? "")));
/* Arapça adın parçaları ve bileşik okunuşları: "عبد الرحمن" postada "Abdurrahman", "Abdulrahman" diye geçer. */
const arapcaYapilari = (ad: string): AdYapisi[] => {
  const p = ad.split(/[\s\u200c-]+/).filter(Boolean);
  const sonuc = p.map(arapcaYapisi);
  for (let i = 0; i + 1 < p.length; i++) {
    const ikinci = p[i + 1].replace(/^ال/, "");
    sonuc.push(arapcaYapisi(p[i] + p[i + 1]), arapcaYapisi(p[i] + ikinci), arapcaYapisi(p[i] + "ل" + ikinci));
    if (p[i + 1].startsWith("ال")) sonuc.push(arapcaYapisi(ikinci));
  }
  return sonuc.filter((x) => x.iskelet.length >= 2 || (x.iskelet.length === 1 && x.bolumler.some(Boolean)));
};

interface KisiAdlari {
  /** Latin parçalar (Türkçe, İngilizce ad ve e-postaların yerel kısmı). */
  latin: Set<string>;
  /** Latin parçaların yazım aileleri. */
  bicim: Set<string>;
  /** Yalnız Arapça adı olan kişide adın yapıları (Latin adı olanda boş: Latin adı karşılaştırılır). */
  arapca: AdYapisi[];
  /** Arapça adın sade parçaları (rotada Arapça yazılan adla karşılaştırma). */
  arParca: Set<string>;
  /** Adın kaç parçası var (tutması gereken sayı ondan). */
  uzunluk: number;
}
const kisiAdlari = (k: Kisi): KisiAdlari => {
  const latinAdlar = typeof k.ad === "string" ? (/[\u0600-\u06ff]/.test(k.ad) ? [] : [k.ad]) : [k.ad.tr, k.ad.en];
  const arapca = typeof k.ad === "string" ? (/[\u0600-\u06ff]/.test(k.ad) ? k.ad : "") : k.ad.ar || "";
  const adParca = latinAdlar.filter((x): x is string => !!x).flatMap(parcalar);
  const postaParca = [k.eposta, k.kurumEposta]
    .filter((x): x is string => !!x && !/@giris\./.test(x))
    .flatMap((e) => parcalar(e.split("@")[0]));
  const arParca = arapca ? arapca.split(/\s+/).filter(Boolean) : [];
  const latinSet = new Set([...adParca, ...postaParca]);
  return {
    latin: latinSet,
    bicim: new Set([...latinSet].map(latinBicim)),
    arapca: arapca && !adParca.length ? arapcaYapilari(arapca) : [],
    arParca: new Set(arapca ? arapcaParcalar(arapca) : []),
    uzunluk: Math.max(new Set(adParca).size, arParca.length, 1),
  };
};
/** Öğrenilen eşleşmenin anahtarı: büyük-küçük harf, aksan ve noktalama yazımı değiştirmesin. */
export const staffingAdAnahtari = (ad: string) => parcalar(ad).join(" ") || arapcaParcalar(ad).join(" ");

const tutar = (parca: string, a: KisiAdlari) => {
  if (a.latin.has(parca) || a.bicim.has(latinBicim(parca))) return true;
  if (!a.arapca.length) return false;
  const l = latinYapisi(parca);
  return a.arapca.some((x) => arapcaTutar(l, x));
};

/**
 * Postadaki adı kayıtlı kişiyle eşleştirir (Latin yazım; kişinin Latin adı,
 * e-postası ya da Arapça adının iskeleti). En az iki parça tutmalı (tek
 * parçalı adda o parça) ve en iyisi tek olmalı; değilse eşleşmez, önizlemede
 * elle seçilir. Yanlış kişi sessizce ekibe girmesin. Eşit adaylardan yalnız
 * biri planın ekibindeyse, o da yoksa yalnız biri görevin kuralına uyuyorsa
 * (`uygun`) o seçilir. Daha önce elle seçilmiş kişi (`ogrenilen`) her şeyden önce.
 */
export const staffingKisisi = (
  ad: string,
  kisiler: Kisi[],
  oncelikli: ReadonlySet<string> = new Set(),
  ogrenilen: Record<string, string> = {},
  uygun: (k: Kisi) => boolean = () => true,
): { kisiId?: string; adaylar: string[]; ogrenildi?: boolean } => {
  const bilinen = ogrenilen[staffingAdAnahtari(ad)];
  if (bilinen && kisiler.some((k) => k.id === bilinen && !k.pasif)) return { kisiId: bilinen, adaylar: [bilinen], ogrenildi: true };
  // Latin harf yoksa Arapça yazım: kayıttaki Arapça adla parça parça.
  const arapcaYazim = !parcalar(ad).length;
  const p = [...new Set(arapcaYazim ? arapcaParcalar(ad) : parcalar(ad))];
  if (!p.length) return { adaylar: [] };
  const puanlar = kisiler
    .filter((k) => !k.pasif)
    .map((k) => {
      const a = kisiAdlari(k);
      return { k, sayi: p.filter((x) => (arapcaYazim ? a.arParca.has(x) : tutar(x, a))).length, kalan: a.uzunluk };
    })
    .filter((x) => x.sayi >= Math.min(2, p.length) && x.sayi >= Math.min(2, x.kalan))
    .sort((a, b) => b.sayi - a.sayi || a.kalan - b.kalan);
  const adaylar = puanlar.map((x) => x.k.id);
  if (!puanlar.length) return { adaylar };
  const ilk = puanlar[0];
  const esit = puanlar.filter((x) => x.sayi === ilk.sayi && x.kalan === ilk.kalan);
  if (esit.length === 1) return { kisiId: ilk.k.id, adaylar };
  const ekipte = esit.filter((x) => oncelikli.has(x.k.id));
  if (ekipte.length === 1) return { kisiId: ekipte[0].k.id, adaylar };
  const gorevde = esit.filter((x) => uygun(x.k));
  return gorevde.length === 1 ? { kisiId: gorevde[0].k.id, adaylar } : { adaylar };
};

export interface StaffingOnerisi extends StaffingKaydi {
  gorev: EkipGorevi;
  kisiId?: string;
  adaylar: string[];
  /** Kişi daha önce elle seçilmişti (öğrenilen eşleşme). */
  ogrenildi?: boolean;
  /** Ekibe yazılacak GMT vardiya. */
  vardiya: string;
}

/* Postadan ya da rota tablosundan çözülmüş kayıtlar: eşleme ve öğrenme ikisinde aynı. */
export const kayitlardanOneriler = (
  kayitlar: StaffingKaydi[],
  kisiler: Kisi[],
  ekip: EkipUyesi[] = [],
  ogrenilen: Record<string, string> = {},
  uygun: (k: Kisi, gorev: EkipGorevi) => boolean = () => true,
): StaffingOnerisi[] => {
  const oncelikli = new Set(ekip.map((e) => e.kisiId));
  return kayitlar.flatMap((k) => {
    const gorev = staffingGorevi(k);
    if (!gorev || !k.calisiyor || !k.saat) return [];
    return [{ ...k, gorev, vardiya: gmtVardiya(k.saat), ...staffingKisisi(k.ad, kisiler, oncelikli, ogrenilen, (x) => uygun(x, gorev)) }];
  });
};

/*
 * Rota tablosunun günü (kapı: worker/src/rota.ts → rotaGunu; kullanıcı: staffing'i
 * Google tablosundan çeksin). Her satır [A, B, günün hücresi]. A dolu, B ve hücre boşsa
 * grup başlığı ("EP TEAM", "PE EARLY TEAM", "Interpreter"); B vardiya ("0700-1800"),
 * hücre o vardiyadaki kişi ya da durum ("COMP", "OFF"). Gruplar postanın NEWSROOM
 * bölümüyle aynı adlarda: görev eşlemesi (staffingGorevi) ikisinde ortak.
 */
export const rotaKayitlari = (satirlar: [string, string, string][]): StaffingKaydi[] => {
  let grup = "";
  const sonuc: StaffingKaydi[] = [];
  for (const [a, b, h] of satirlar) {
    // Vardiyasız, A'sı dolu satır grup başlığı; gün hücresindeki not ("Training day") başlığı bozmasın (eskiden
    // bozuyordu, sonraki kişiler bir önceki gruba yazılıyordu).
    if (a && !b) {
      grup = a.trim();
      continue;
    }
    const m = b.trim().match(ROTA_ARALIK);
    const hucre = h.trim();
    if (!hucre) continue;
    const saat = m ? { saat: saatYaz(m[1], m[2] ?? "00"), bitis: saatYaz(m[3], m[4] ?? "00") } : {};
    if (ROTA_IZIN.test(hucre)) {
      sonuc.push({ bolum: "newsroom", grup, unvan: a.trim(), ad: "", ...saat, durum: hucre, calisiyor: false });
      continue;
    }
    for (const ad of hucreAdlari(hucre)) sonuc.push({ bolum: "newsroom", grup, unvan: a.trim(), ad, ...saat, calisiyor: !!m });
  }
  return sonuc.filter((k) => k.ad || k.durum);
};

/*
 * Sunucuların ayrı tablosu (kullanıcı: sunucular başka tablodan): A vardiya
 * ("05.00-15.00"), hücrede o günün sunucusu. Program satırları ("20.00-20.25 -
 * Wa Lana Waqfa"), izin, COMP ve yayın akışı vardiya biçiminde olmadığı için
 * girmez; yedek (SB) satırları tarih satırının üstünde, kapı onları göndermiyor.
 */
export const sunucuKayitlari = (satirlar: [string, string, string][]): StaffingKaydi[] =>
  satirlar.flatMap(([a, , h]) => {
    const m = a.trim().match(ROTA_ARALIK);
    if (!m) return [];
    return hucreAdlari(h)
      .filter((x) => !ROTA_IZIN.test(x))
      .map((ad) => ({ bolum: "presenter" as const, grup: "PRESENTER", unvan: "Presenter", ad, saat: saatYaz(m[1], m[2] ?? "00"), bitis: saatYaz(m[3], m[4] ?? "00"), calisiyor: true }));
  });

/*
 * Ekibin kaynağı: rota tablosu ya da staffing postası; sunucular tablosu varsa
 * sunucular yalnız ondan (öbür kaynağın sunucu satırları düşer).
 */
export const kayitlariBirlestir = (ana: StaffingKaydi[], sunucular: StaffingKaydi[] | null): StaffingKaydi[] =>
  sunucular ? [...ana.filter((k) => staffingGorevi(k) !== "sunucu"), ...sunucular] : ana;

/*
 * Rotadan ekip günde iki vakitte kendiliğinden yazılır (kullanıcı: plan her açılışta rotadan
 * çekip duruyordu; sabah 08:00 ve öğleden sonra 16:00, İstanbul). Vakit en son geçen
 * vakittir: 08'den önce dünün 16'sı. Plan işlediği vakti tutar, aynı vakitte ikinci yazış yok.
 */
export const ROTA_VAKITLERI = [8, 16] as const;
export const rotaVakti = (an: Date) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
      .formatToParts(an)
      .map((x) => [x.type, x.value]),
  );
  const gun = `${p.year}-${p.month}-${p.day}`;
  const saat = Number(p.hour);
  const gecen = [...ROTA_VAKITLERI].reverse().find((v) => saat >= v);
  if (gecen !== undefined) return `${gun}T${String(gecen).padStart(2, "0")}`;
  const dun = new Date(Date.parse(`${gun}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
  return `${dun}T${ROTA_VAKITLERI[ROTA_VAKITLERI.length - 1]}`;
};

/* Rotanın o günkü hali için kimlik: tablo değişince (düzeltilmiş rota) şerit yeniden çıkar. */
export const rotaKimligi = (tarih: string, satirlar: [string, string, string][]) => {
  let h = 0;
  for (const c of JSON.stringify(satirlar)) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0;
  return `rota-${tarih}-${(h >>> 0).toString(36)}`;
};

/** Ekibe yazış: postadaki görevlerin ekibi postadakiyle değişir, öbür görevler kalır. */
export const staffingEkibi = (ekip: EkipUyesi[], yeni: EkipUyesi[]): EkipUyesi[] => {
  const gorevler = new Set(yeni.map((u) => u.gorev));
  const kalan = ekip.filter((e) => !gorevler.has(e.gorev) && !yeni.some((u) => u.kisiId === e.kisiId));
  const tekil = yeni.filter((u, i) => yeni.findIndex((x) => x.kisiId === u.kisiId) === i);
  return [...kalan, ...tekil];
};

/*
 * Kurumun günlük staffing postasının kurgusal benzeri (kurumunki adları
 * gerçek): yarının planına Next Day'de "Staffing postası" şeridi çıksın.
 * Adlar örnek kişilerin Latin yazımı; biri kayıtta yok, önizlemede elle seçilir.
 * PLANNING ve SCRIPT EDITOR grubu ekibe girmez (قسم المراسلين NEWSDESK'ten).
 * Kimliği tarihten: eski demo kaydına açılış işi (demoStaffingPostasi) ekliyor.
 */
export const staffingOrnegi = (kisiler: Kisi[], an: string, tarih: string, P: string): PostaMesaji => {
  const ad = (id: string) => {
    const k = kisiler.find((x) => x.id === id);
    return k ? (typeof k.ad === "string" ? k.ad : k.ad.tr) : id;
  };
  const g = new Date(tarih + "T12:00:00");
  const gunAdi = g.toLocaleDateString("en-GB", { weekday: "long" });
  const ay = g.toLocaleDateString("en-GB", { month: "short" });
  const n = g.getDate();
  const ek = n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th";
  const govde = [
    `Here is the staff list for ${gunAdi.slice(0, 3)} ${n}${ek} ${ay} ${g.getFullYear()}`,
    "PRESENTER", `${n} ${ay}`, gunAdi.slice(0, 3),
    "06.00-15.00", ad("pr6"),
    "20.00-20.25 - Akşam programı (Live)", ad("pr6"),
    "NEWSROOM", "NEWSROOM", gunAdi,
    "EP TEAM", "1", "EP", "0700-1800", ad("nd1"),
    "PE EARLY TEAM", "1", "Programme Editor", "1100-2000", ad("nd4"), "Freelancer", "1300-2200", "Kerem Tunalı",
    "OP EARLY TEAM", "1", "Output Producer", "0700-1600", ad("ou1"),
    "Interpreter", "1", "Interpreter", "0900-1800", ad("ou6"),
    "NEWSDESK", "1", "News Editor", "0700-1815", ad("nd2"),
    "NEWSGATHERING", "POSITION", "NAMES", gunAdi.slice(0, 3).toUpperCase(),
    "PLANNING", "Planning Producer", ad("pl3").toLocaleUpperCase("tr"), "0700+", "Planning Producer", ad("pl2").toLocaleUpperCase("tr"), "OFF",
  ].join("\n\n");
  return {
    id: `pm-staffing-${tarih}`, konuKimligi: `ornek-staffing-${tarih}`, kimden: "coords@kurgu.example", kimdenAd: "Coordination", konu: `TRT Arabi News Staffing ${gunAdi} ${n}${ek} ${ay} ${g.getFullYear()}`,
    metin: govde, tamMetin: govde, zaman: an, ekler: [], kaynak: "posta", kime: [P], cc: [],
  };
};

