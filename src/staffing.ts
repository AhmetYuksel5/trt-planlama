import type { EkipGorevi, EkipUyesi, Kisi, PostaMesaji, StaffingSecimi } from "./veri";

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
/* Arapça yazımın sade biçimi (rotada ad Arapça yazılmışsa): hareke ve tatvil düşer, elif/ye/te merbuta biçimleri tek. */
const arapcaSade = (s: string) =>
  s
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
const arapcaParcalar = (s: string) => arapcaSade(s).split(/[^\u0621-\u064A]+/).filter(Boolean);

/*
 * Adın karşılaştırma biçimi: Latin harfliyse büyük-küçük harf, Türkçe harf ve aksan, noktalama ve boşluk farkı
 * düşer ("İMAD  ELTAVAŞİ" = "Imad Eltavasi"); Latin harf yoksa Arapça sade parçalar. Öğrenilen eşleşmenin
 * anahtarı da bu.
 */
export const staffingAdAnahtari = (ad: string) => parcalar(ad).join(" ") || arapcaParcalar(ad).join(" ");
/*
 * Önizlemede kaydedilen seçimin anahtarı (kullanıcı: yaptığım seçenekleri kaydet, bir dahakine kayıtlı şekilde
 * çıkart). Önek "s2:": eski öneksiz kayıtların bir kısmı pencerede satıra kayan seçimle yanlış yazılmıştı; onlar
 * okunmaz, ilk yazımda silinir (`eylemler.ts → ekipPostadanYaz`).
 */
export const SECIM_ONEKI = "s2:";
export const staffingSecimAnahtari = (ad: string) => {
  const a = staffingAdAnahtari(ad);
  return a ? SECIM_ONEKI + a : "";
};
/* Parçaların sırası sayılmaz ("Eltavasi Imad" da aynı kişi), parçaların kendisi birebir. */
const ayniAd = (x: string, y: string) => {
  const a = staffingAdAnahtari(x).split(" ").filter(Boolean).sort().join(" ");
  return !!a && a === staffingAdAnahtari(y).split(" ").filter(Boolean).sort().join(" ");
};
const kisiAdlari = (k: Kisi): string[] =>
  typeof k.ad === "string" ? [k.ad] : [k.ad.tr, k.ad.en, k.ad.ar].filter((x): x is string => !!x);

/**
 * Rotadaki (ya da staffing postasındaki) adı kayıtlı kişiyle eşleştirir (kullanıcı: rota karmaşık değil, herkesin
 * Türkçe tam adı belli; onu alıp sistemdeki Arapça adını yazacaksın). Tam ad birebir aynı olmalı (yukarıdaki
 * biçimde); benzetme yok, tahminle yanlış kişi ekibe girmesin. Önizlemede kaydedilmiş seçim (`ogrenilen`,
 * `staffingSecimAnahtari`) her şeyden önce; tutmayan ad "bulunamadı", elle seçilir ve kaydedilir. Aynı tam adlı iki kişiden yalnız biri planın ekibindeyse, o da yoksa
 * yalnız biri görevin kuralına uyuyorsa (`uygun`) o seçilir.
 */
export const staffingKisisi = (
  ad: string,
  kisiler: Kisi[],
  oncelikli: ReadonlySet<string> = new Set(),
  ogrenilen: Record<string, string> = {},
  uygun: (k: Kisi) => boolean = () => true,
): { kisiId?: string; adaylar: string[]; ogrenildi?: boolean } => {
  // Kaydedilmiş seçim her şeyden önce (kullanıcı: yaptığım seçenekleri kaydet, bir dahakine kayıtlı çıkart).
  const bilinen = ogrenilen[staffingSecimAnahtari(ad)];
  if (bilinen && kisiler.some((k) => k.id === bilinen && !k.pasif)) return { kisiId: bilinen, adaylar: [bilinen], ogrenildi: true };
  const tutan = kisiler.filter((k) => !k.pasif && kisiAdlari(k).some((x) => ayniAd(ad, x)));
  const adaylar = tutan.map((k) => k.id);
  if (tutan.length === 1) return { kisiId: tutan[0].id, adaylar };
  const ekipte = tutan.filter((k) => oncelikli.has(k.id));
  if (ekipte.length === 1) return { kisiId: ekipte[0].id, adaylar };
  const gorevde = tutan.filter(uygun);
  return gorevde.length === 1 ? { kisiId: gorevde[0].id, adaylar } : { adaylar };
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

/* Rotanın o günkü hali için kimlik: tablo değişince (düzeltilmiş rota) şerit yeniden çıkar. */
export const rotaKimligi = (tarih: string, satirlar: [string, string, string][]) => {
  let h = 0;
  for (const c of JSON.stringify(satirlar)) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0;
  return `rota-${tarih}-${(h >>> 0).toString(36)}`;
};

/*
 * Günün seçimi planda saklanır (kullanıcı: rotadan alacağımız personeli ayarlıyoruz, aynı gün yeniden çekince başa
 * dönüyor). Rotada saat değişince satırın kimliği de değişir: o görevde o ad tekse eski seçimi geçerli kalır.
 */
export const satirAnahtari = (o: Pick<StaffingOnerisi, "gorev" | "ad" | "saat" | "unvan">) => `${o.gorev}|${o.ad}|${o.saat ?? ""}|${o.unvan}`;
export const satirSecimi = (secimler: StaffingSecimi[] | undefined, o: StaffingOnerisi, hepsi: StaffingOnerisi[]): StaffingSecimi | undefined => {
  const tam = secimler?.find((s) => s.id === satirAnahtari(o));
  if (tam || !secimler?.length) return tam;
  const on = `${o.gorev}|${o.ad}|`;
  if (hepsi.filter((x) => x.gorev === o.gorev && x.ad === o.ad).length !== 1) return undefined;
  return [...secimler].reverse().find((s) => s.id.startsWith(on));
};
/* Yazılacak üye: ekipte elle düzeltilen görev ve saat kalır; saat rotada da değiştiyse rotanınki. */
export const yazilacakUye = (ekip: EkipUyesi[], o: StaffingOnerisi, kisiId: string, s: StaffingSecimi | undefined): EkipUyesi => {
  const m = s?.yazilan?.kisi === kisiId ? ekip.find((e) => e.kisiId === kisiId) : undefined;
  return { kisiId, gorev: m?.gorev ?? o.gorev, vardiya: m && s!.yazilan!.vardiya === o.vardiya ? m.vardiya : o.vardiya };
};
/* Ekipte elle yapılan değişiklik seçime de işlenir: çıkarılan kişi yeniden çekince işaretli gelmesin. */
export const secimIsle = (secimler: StaffingSecimi[] | undefined, kisiId: string, g: Partial<Pick<StaffingSecimi, "kisi" | "secili">>) =>
  secimler?.some((s) => s.kisi === kisiId) ? { staffingSecim: secimler.map((s) => (s.kisi === kisiId ? { ...s, ...g, ...(g.kisi && s.yazilan && { yazilan: { ...s.yazilan, kisi: g.kisi } }) } : s)) } : {};

/**
 * Ekibe yazış: postadaki görevlerin ekibi postadakiyle değişir, öbür görevler kalır. O gün daha önce yazıldıysa
 * (`secimler`te `yazilan`) sonradan elle eklenen kişi de kalır, işareti kaldırılan çıkar.
 */
export const staffingEkibi = (ekip: EkipUyesi[], yeni: EkipUyesi[], secimler: StaffingSecimi[] = []): EkipUyesi[] => {
  const gorevler = new Set(yeni.map((u) => u.gorev));
  const yazildi = secimler.some((s) => s.yazilan);
  const bilinen = new Set(secimler.flatMap((s) => [s.kisi, s.yazilan?.kisi]));
  const cikan = new Set(secimler.filter((s) => !s.secili && s.yazilan).map((s) => s.yazilan!.kisi));
  const elle = (e: EkipUyesi) => yazildi && !e.onceki && !bilinen.has(e.kisiId);
  const kalan = ekip.filter((e) => (!gorevler.has(e.gorev) || elle(e)) && !cikan.has(e.kisiId) && !yeni.some((u) => u.kisiId === e.kisiId));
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

