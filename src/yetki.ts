import { tercihAcik, zilOlayi } from "./bildirimTercihi";
import type { MasaBirimi } from "./programMasasi";
import {
  ADIM_ADI,
  adimTuru,
  parcaliMi,
  durakBul,
  kolSahibi,
  paketSahibi,
  sorumluBirimi,
} from "./akis";
import {
  VARSAYILAN_PLAN_YETKILERI,
  adimYetkilisi,
  altindaMi,
  izinBirimi,
  planYetkisi,
  ustBirim,
  varsayilanYapi,
  yapi,
  yerlesikBirim,
  type PlanAdimi,
  type Sorumlu,
  icMuhabirMi,
  muhabirEkraniMi,
} from "./yapi";
import type { Anahtar } from "./dil";
import { GERCEK } from "./kip";
import { bugun } from "./tarih";
import { SORULABILIR_DURUM, acikSoru, kabulSoru, oneriGorevPaketi, oneriSorulari, sonSoru } from "./masaSorusu";
import { acikGundemde, oneriKacti, oneriPlanKaydi } from "./oneriPlanlari";
import { muhasebeOkur } from "./depo/fark";
import { gfxAcik } from "./uretim";
import { MESAI_BIRIMLERI, birimBildirimAni } from "./mesai";
import {
  BIRIMLER,
  ICERIK_TURLERI,
  TAKIP_BICIMI,
  oneriBul,
  paketBul,
  anlik,
  type Birim,
  type BirimId,
  type Durum,
  type Faaliyet,
  type Gorev,
  type Gorevlendirme,
  type Is,
  type HaftalikPlan,
  type Hareket,
  type HareketTipi,
  type HesapYetkisi,
  type IcerikTuru,
  type Kisi,
  type NextDayPlan,
  type OzelYayin,
  type Oneri,
  type MetinParcasi,
  type Paket,
  masaPaketi,
  eskiOzelPaket,
  masaOnerisiGizli,
} from "./veri";

/**
 * Yetki ve görünürlük, tek tabloda.
 *
 * Rapor bölüm 9'daki üç katman:
 * 1. Birim: kim hangi işi yapar (aşağıdaki IZINLER ve akış adımlarının
 *    sahipleri).
 * 2. Rol: yönetici ile personel aynı şeyi aynı öncelikle görmüyor; plan
 *    onayı gibi işler yöneticide.
 * 3. Alan: kaydı görmek mali alanları görmek demek değil; ücret ayrıca
 *    yetkilendiriliyor.
 *
 * Ekranlar düğme göstermeden önce buraya soruyor; eylemler de kaydı
 * değiştirmeden önce aynı soruyu yeniden soruyor ki adres çubuğundan ya
 * da eski bir sekmeden gelen istek de geri dönsün. Proje planı
 * sayfasındaki yetki matrisi de bu tablodan çiziliyor; belge ile kod
 * ayrışmasın diye.
 */

interface Izin {
  ad: Anahtar;
  birimler: BirimId[];
  yalnizYonetici?: BirimId[];
}

export const IZINLER = {
  oneriGonder: { ad: "yOneriGonder", birimler: ["muhabir", "planlama"] },
  cagriHazirla: { ad: "yCagriHazirla", birimler: ["planlama"] },
  oneriDegerlendir: { ad: "yOneriDegerlendir", birimler: ["planlama"] },
  baslikYonet: { ad: "yBaslikYonet", birimler: ["planlama"] },
  planDuzenle: { ad: "yPlanDuzenle", birimler: ["planlama"] },
  geriDonus: { ad: "yGeriDonus", birimler: ["planlama"] },
  /* Plansız paket görevi: Planlama ileri tarihe de, Newsdesk yalnız o güne (gorevTarihiUygun). */
  paketGorevVer: { ad: "yPaketGorevVer", birimler: ["planlama", "newsdesk"] },
  /* Masalar görev talep ediyor; göreve Planlama'nın onayıyla dönüyor. */
  gorevTalebi: { ad: "yGorevTalebi", birimler: ["ekonomi", "program", "spor"] },
  operasyon: { ad: "yOperasyon", birimler: ["newsdesk"] },
  paketDegerlendir: { ad: "yPaketDegerlendir", birimler: ["planlama"] },
  /* Ücret Newsdesk'ten kalktı (kullanıcı: gerek yok); nitelik puanı da kalktı, yerine Newsdesk'in paket görüşü. */
  ucretGor: { ad: "yUcretGor", birimler: ["yonetim"] },
  profilDuzenle: {
    ad: "yProfilDuzenle",
    birimler: ["planlama", "newsgathering", "yonetim"],
  },
  /* Ayrıca kapsam soruluyor: talimatı yalnız Planlama'dan sorumlu müdür verir, müdahale yalnız kapsamdaki pakete. */
  talimatVer: { ad: "yTalimatVer", birimler: ["yonetim"] },
  mudahale: {
    ad: "yMudahale",
    birimler: [
      "planlama",
      "newsdesk",
      "newsgathering",
      "program",
      "ekonomi",
      "spor",
      "output",
      "media",
      "yonetim",
    ],
    yalnizYonetici: [
      "planlama",
      "newsdesk",
      "newsgathering",
      "program",
      "ekonomi",
      "spor",
      "output",
      "media",
    ],
  },
  /* Haftalık planı Planlama hazırlıyor; toplantıya götürme, karar ve kesinleştirme yapıda (planAdimiYapabilir). */
  haftalikDuzenle: { ad: "yHaftalikDuzenle", birimler: ["planlama"] },
  /*
   * Planlama takvimi: Planlama ve üst yönetim kayıt tutuyor; öbür masalarda
   * yalnız birim yöneticisi (kendi biriminin yaklaşan işini girsin diye).
   * Plana aktarmak ayrıca o planın yetkisini istiyor.
   */
  takvimDuzenle: {
    ad: "yTakvimDuzenle",
    birimler: [
      "planlama",
      "newsdesk",
      "newsgathering",
      "program",
      "ekonomi",
      "spor",
      "output",
      "scriptEditor",
      "media",
      "yonetim",
    ],
    yalnizYonetici: [
      "newsdesk",
      "newsgathering",
      "program",
      "ekonomi",
      "spor",
      "output",
      "scriptEditor",
      "media",
    ],
  },
} satisfies Record<string, Izin>;
export type Eylem = keyof typeof IZINLER;

export const yapabilir = (k: Kisi | undefined, e: Eylem): boolean => {
  if (!k) return false;
  const iz: Izin = IZINLER[e];
  const b = izinBirimi(k.birim);
  if (!iz.birimler.includes(b)) return false;
  if (iz.yalnizYonetici?.includes(b) && k.rol !== "yonetici") return false;
  return true;
};

/* --- Yöneticiler: kim hangi birimin işinden sorumlu --- */

/*
 * Müdürler yönetim biriminde ve birden fazla birimden sorumlu: Input
 * müdürü Planlama, Newsdesk, News Gathering ve muhabirlerden, Program
 * müdürü Program'dan. Paketlerde sorumluluk kola göre: haber kolu hangi
 * birimin masasında olursa olsun baştan sona Input'un. Birim yöneticisi
 * yalnız kendi biriminden, paketlerde yalnız şu an kendi masasında
 * olandan sorumlu. Unvanı tabloda olmayan yönetim üyesi her şeyi görür.
 */
export interface Kapsam {
  birimler: Birim[];
  kollar: IcerikTuru[];
  /** Birden fazla birimden sorumlu; birimlerin ekranına inebiliyor. */
  mudur: boolean;
  /** Paketlerde sorumluluk kola göre mi (müdür, Ekonomi), şu an kimin masasında olduğuna göre mi. */
  kolaGore: boolean;
}

/*
 * Kolun içeriğinden sorumlu birim: yöneticisi bütün kolun paketlerine bakar
 * (masasındakine de, başka birimin durağındakine de). Ekonomi ve Spor'un
 * artık kendi masası var (önce ekonomiyi Planlama'nın stok ekibi yürütüyordu).
 */
const KOL_BIRIMLERI: Partial<Record<Birim, IcerikTuru[]>> = {
  ekonomi: ["ekonomi"],
  spor: ["spor"],
};

export const MUDURLUKLER: Partial<
  Record<Gorev, Pick<Kapsam, "birimler" | "kollar">>
> = {
  inputMuduru: {
    birimler: ["planlama", "newsdesk", "newsgathering", "muhabir"],
    kollar: ["haber", "feature", "ekonomi", "ozel"],
  },
  programMuduru: { birimler: ["program"], kollar: ["program"] },
};

/* Kademedeki yöneticinin kolları altındaki birimlerden: Input'un altı haber, feature, ekonomi; Program'ın altı program. */
const BIRIM_KOLLARI: Partial<Record<Birim, IcerikTuru[]>> = {
  planlama: ["haber", "feature", "ozel"],
  newsdesk: ["haber"],
  newsgathering: ["haber"],
  muhabir: ["haber"],
  ekonomi: ["ekonomi"],
  program: ["program"],
  spor: ["spor"],
};

/*
 * Yönetim kademesindeki kişinin (grup düğümünde oturan müdür) sorumluluğu
 * ağaçtan: altındaki bütün birimler; en üstteki (koordinatör, kanalın
 * müdürü) her şey. Dış muhabirler ayrı kökte ama onları Planlama yönetiyor:
 * Planlama'yı kapsayan muhabirleri de kapsar (eski Input müdürü gibi).
 * Ekonomi'yi Output'un altına taşıyınca Output müdürü kendiliğinden görür.
 */
const kademeKapsami = (dugum: BirimId): Pick<Kapsam, "birimler" | "kollar"> => {
  const y = yapi();
  if (!ustBirim(dugum, y)) return { birimler: BIRIMLER.filter((b) => b !== "yonetim"), kollar: [...ICERIK_TURLERI] };
  const alt = y.birimler
    .filter((b) => b.id !== dugum && altindaMi(b.id, dugum, y))
    .map((b) => izinBirimi(b.id, y))
    .filter((b): b is Birim => yerlesikBirim(b) && b !== "yonetim");
  const birimler = [...new Set<Birim>([...alt, ...(alt.includes("planlama") ? (["muhabir"] as const) : [])])];
  return { birimler, kollar: [...new Set(birimler.flatMap((b) => BIRIM_KOLLARI[b] ?? []))] };
};

/** Yönetim kademesinde mi: eski Yönetim birimi ya da grup düğümü (yapi.ts → kademeMi). */
export const yonetimdeMi = (k: { birim: BirimId } | undefined) => !!k && izinBirimi(k.birim) === "yonetim";

export const kapsam = (k: Kisi | undefined): Kapsam | null => {
  if (!k) return null;
  if (yonetimdeMi(k))
    return {
      ...(k.birim !== "yonetim"
        ? kademeKapsami(k.birim)
        : (MUDURLUKLER[k.gorev as Gorev] ?? {
            birimler: BIRIMLER.filter((b) => b !== "yonetim"),
            kollar: [...ICERIK_TURLERI],
          })),
      mudur: true,
      kolaGore: true,
    };
  if (k.rol === "yonetici" && k.birim !== "muhabir") {
    const kol = KOL_BIRIMLERI[k.birim as Birim];
    return {
      birimler: [k.birim as Birim],
      kollar: kol ?? [...ICERIK_TURLERI],
      mudur: false,
      kolaGore: !!kol,
    };
  }
  return null;
};

export const paketKapsamda = (k: Kisi | undefined, p: Paket): boolean => {
  const ks = kapsam(k);
  if (!k || !ks) return false;
  // Müdür kolundakinden ve şu an altındaki bir masada duran paketten sorumlu (Output'un kolu yok, masası var).
  const sahip = paketSahibi(p);
  return ks.kolaGore ? ks.kollar.includes(p.tur) || (ks.mudur && !!sahip && ks.birimler.includes(sahip as Birim)) : sahip === k.birim;
};

export const talimatVerebilir = (k: Kisi | undefined): boolean =>
  yapabilir(k, "talimatVer") && !!kapsam(k)?.birimler.includes("planlama");

/** Öncelik ve yönetici notu: kapsamdaki, henüz bitmemiş paket. */
export const mudahaleEdebilir = (k: Kisi | undefined, p: Paket): boolean =>
  yapabilir(k, "mudahale") &&
  paketKapsamda(k, p) &&
  p.durum !== "tamamlandi" &&
  p.durum !== "iptal";

/* --- Plan düzenleme: içerik Planlama'nın, devirden sonra operasyon Newsdesk'in --- */

/*
 * Plan onaylanana kadar içeriği Planlama düzenliyor. Onaylanan plan
 * Newsdesk'in kontrolüne geçer (kullanıcı: Next Day planlamadan çıkınca onu
 * güncellemek Newsdesk'in işi, ama Planlama yine müdahale edebilsin): onaylı
 * (ya da eski devralınmış) planın içeriğini Newsdesk de Planlama da düzenler.
 * Önce onaylı plan kilitliydi, devir kalkınca kimse güncelleyemiyordu.
 */
export const newsdeskteMi = (p: Pick<NextDayPlan, "durum">) => p.durum === "onayli" || p.durum === "devralindi";

export const planIcerikDuzenler = (k: Kisi | undefined, p: NextDayPlan) =>
  (yapabilir(k, "planDuzenle") && (p.durum === "taslak" || p.durum === "toplantida")) ||
  (newsdeskteMi(p) && (yapabilir(k, "planDuzenle") || yapabilir(k, "operasyon")));

export const planOperasyonDuzenler = (k: Kisi | undefined, p: NextDayPlan) => planIcerikDuzenler(k, p);

/* Newsdesk'e gelen paket: Newsdesk'in kontrolündeki (onaylı) planın paketi ya da üretimdeki paket. */
export const newsdeskPaketi = (d: Pick<Durum, "planlar">, p: Paket) =>
  p.durum === "uretimde" || (!!p.planId && d.planlar.some((x) => x.id === p.planId && newsdeskteMi(x)));

const newsdeskMi = (k: Kisi | undefined) => !!k && !k.pasif && (yapabilir(k, "operasyon") || !!k.hesapYoneticisi);

/*
 * PKG kararı (değerlendirmeye al, kabul, ret, plandan kaldır): Planlama her
 * zaman, Newsdesk kendi kontrolündeki planda (onaydan sonra eklenen PKG de
 * kararsız kalmasın).
 */
export const paketKararVerebilir = (k: Kisi | undefined, d: Pick<Durum, "planlar">, p: Paket) =>
  yapabilir(k, "paketDegerlendir") || (yapabilir(k, "operasyon") && !!p.planId && d.planlar.some((x) => x.id === p.planId && newsdeskteMi(x)));

/* Paketin TBC'si (yapılması kesin değil): karar veren, üretime girmemiş pakette. Özel yayının paketi kendi akışında. */
export const paketTbcDegisebilir = (k: Kisi | undefined, d: Pick<Durum, "planlar">, p: Paket) =>
  !!k && !p.ozelId && !p.isaret && !p.uretim && ["taslak", "degerlendiriliyor", "onaylandi"].includes(p.durum) && paketKararVerebilir(k, d, p);

/*
 * Muhabir atama (kullanıcı: Newsdesk'e gelen paketin muhabirini Newsdesk de
 * atayabilsin; TBC paket ya da muhabir değişikliği). Özel yayın ve masa
 * paketi kendi akışında; sonucu bildirilmiş (işaretli) pakette değişmez.
 */
export const paketMuhabirAtayabilir = (k: Kisi | undefined, d: Pick<Durum, "planlar">, p: Paket) =>
  !!k &&
  !k.pasif &&
  !p.ozelId &&
  !p.masaTakibi &&
  !p.isaret &&
  // In-house'ta görevlendiren Output (kullanıcı); muhabire çevirmek paketin formundan.
  !p.inhouse &&
  ["taslak", "degerlendiriliyor", "onaylandi", "uretimde"].includes(p.durum) &&
  (yapabilir(k, "paketDegerlendir") || !!k.hesapYoneticisi || (yapabilir(k, "operasyon") && newsdeskPaketi(d, p)));

/*
 * Planlanan ama yayınlanmayan paket Planlama'nın stoğuna döner (kullanıcı):
 * onaylı planın, henüz yayın izi olmayan, reddedilmemiş paketi. Newsdesk ve
 * Planlama yapar; stok, özel yayın ve masa paketi değil.
 */
export const paketStogaDonebilir = (k: Kisi | undefined, d: Pick<Durum, "planlar">, p: Paket) =>
  !!k &&
  !k.pasif &&
  (yapabilir(k, "operasyon") || yapabilir(k, "planDuzenle") || !!k.hesapYoneticisi) &&
  !!p.planId &&
  d.planlar.some((x) => x.id === p.planId && newsdeskteMi(x)) &&
  !p.stok &&
  !p.ozelId &&
  !p.masaTakibi &&
  !p.yayinlandi &&
  !p.newsdeskRed &&
  !p.yapilmadi &&
  ["onaylandi", "uretimde", "tamamlandi"].includes(p.durum);

/* Beklenen paketin teslim saati (zaman çizgisinden): Newsdesk'e gelen, sürmekte olan paket. */
export const paketTeslimSaatiDegisebilir = (k: Kisi | undefined, d: Pick<Durum, "planlar">, p: Paket) =>
  !!k && !k.pasif && (yapabilir(k, "operasyon") || yapabilir(k, "planDuzenle") || !!k.hesapYoneticisi) && newsdeskPaketi(d, p) && ["onaylandi", "uretimde"].includes(p.durum) && !p.ozelId && !p.masaTakibi;

/* Newsdesk teslim alınan paketi gerekçeyle reddeder (ödeme yapılmaz); geri alma da Newsdesk'te. */
export const newsdeskReddedebilir = (k: Kisi | undefined, p: Paket) =>
  newsdeskMi(k) && p.durum === "tamamlandi" && !p.yapilmadi && !p.newsdeskRed && !p.masaTakibi && !p.yayinlanmadi;
export const newsdeskReddiGeriAlabilir = (k: Kisi | undefined, p: Paket) => newsdeskMi(k) && !!p.newsdeskRed;

/* Newsdesk'in paket görüşü (nitelik puanının yerinde): görevi verilmiş pakete; okuyan ekip (asamaNotuGorur), muhabir değil. */
export const newsdeskGorusYazabilir = (k: Kisi | undefined, p: Paket) =>
  newsdeskMi(k) && ["onaylandi", "uretimde", "tamamlandi"].includes(p.durum);

/* --- Haftalık plan --- */

/** Kesinleşen plan kilitli; o haftanın kararı artık Next Day'lere ve kollara dağıldı. */
/*
 * Kesinleşmiş hafta da düzenleniyor (kullanıcı: haftalık program
 * güncellenebilmeli, toplantı bir durak; sonradan eklenen sonradan
 * onaylanır). Günlük plana ya da pakete geçmiş kalem kilitli
 * (haftalik.ts → kalemKilitli): yeri artık Next Day ya da paket.
 */
export const haftalikDuzenler = (k: Kisi | undefined, _h: HaftalikPlan) => yapabilir(k, "haftalikDuzenle");

/*
 * Planı gönder (planGonder.ts): yalnız son hali olan plan, onaylanan (ya da
 * devredilmiş) Next Day ve kesinleşen Weekly; planı hazırlayan yetki.
 */
export const planGonderebilir = (k: Kisi | undefined, tur: "nextday" | "haftalik" | "ozel", p: NextDayPlan | HaftalikPlan | OzelYayin) =>
  tur === "ozel"
    ? ozelDuzenler(k)
    : tur === "nextday"
    ? yapabilir(k, "planDuzenle") && (p.durum === "onayli" || p.durum === "devralindi")
    : yapabilir(k, "haftalikDuzenle") && p.durum === "kesinlesti";

/*
 * Planların akış adımları (toplantıya götürme, onay, devir, karar,
 * kesinleştirme): kim yapacağı sabit tabloda değil, yapıda; tam yönetici
 * Organizasyon › Plan yetkileri'nde değiştiriyor (yapi.ts → planYetkisi).
 */
export const planAdimiYapabilir = (
  k: Kisi | undefined,
  adim: PlanAdimi,
): boolean =>
  !!k && !k.pasif && (adimYetkilisi(k, planYetkisi(adim)) || (adim === "ndOnayGeri" && !!k.hesapYoneticisi));

/** Toplantının kararı: varsayılanda planlamacı kaydediyor, toplantıyı yöneten yönetici de verebiliyor. */
/*
 * Kalem kararı hazırlıkta da (kullanıcı: gün gündemine eklenen paket toplantıdan önce de onaylanabilsin):
 * karar kalemde durur, kesinleşmede işlenir; toplantıda yeniden ele alınmaz, değiştirilebilir.
 */
export const kararVerebilir = (k: Kisi | undefined, _h: HaftalikPlan) => planAdimiYapabilir(k, "hfKarar");

/* --- Üretim adımları: sahibi akıştan --- */

/*
 * Planlama'ya düşen üretim adımı (feature ve ekonomi kolunda görev verme,
 * Media Manager'a iletme, montaj kontrolü ve yükleme) feature/stok
 * ekibinin işi; Planlama'nın kalanı izliyor, yönetici her zaman yapabiliyor.
 */
const ekipte = (k: Kisi) =>
  k.birim !== "planlama" || k.gorev === "stokTakip" || k.rol === "yonetici";

/*
 * Durağın sorumlusu mu: belirli kişi, ünvan (istenirse bir birimde), birim
 * ya da kolun sahibi. Muhabir birimine düşen durak yalnız paketin
 * muhabirinin; birime düşen durak birimdekilerin (Planlama'da stok ekibi).
 */
export const sorumluMu = (k: Kisi, p: Paket, s: Sorumlu): boolean => {
  if (s.tur === "kisi") return s.kisiler.includes(k.id);
  if (s.tur === "unvan")
    return k.gorev === s.unvan && (!s.birim || k.birim === s.birim);
  const birim = s.tur === "birim" ? s.birim : kolSahibi(p.tur);
  if (birim === "muhabir") return k.birim === "muhabir" && p.muhabirId === k.id;
  return birim === k.birim && ekipte(k);
};

export const adimYapabilir = (k: Kisi | undefined, p: Paket): boolean => {
  if (!k || p.durum !== "uretimde" || !p.adim) return false;
  const d = durakBul(p, p.adim);
  // Akışı silinmiş (eski sürümü bulunamayan) paket kolun sahibinde kalıyor; iş yarıda kalmasın.
  if (!d) return sorumluMu(k, p, { tur: "kol" });
  return sorumluMu(k, p, d.sorumlu) || (d.yardimci ?? []).includes(k.birim);
};

/*
 * Plansız onaylı paketi (haftalık toplantının kabulü) kolun sahibi üretime
 * alıyor; Planlama'da stok ekibi. Masa paketini (ekonomi, program, spor)
 * Next Day'den gelse de masası alıyor.
 */
export const uretimeAlabilir = (k: Kisi | undefined, p: Paket): boolean =>
  !!k &&
  p.durum === "onaylandi" &&
  (!p.planId || masaPaketi(p)) &&
  !p.ozelId &&
  !p.gorev &&
  paketSahibi(p) === k.birim &&
  ekipte(k);

/* --- Görünürlük --- */

/** Muhabir yalnız kendi işini görür; diğer birimler okur ama yalnız kendi eylemini yapar. */
export const paketGorebilir = (
  k: Kisi | undefined,
  p: Paket,
  d: Durum,
): boolean => {
  if (!k) return false;
  if (k.birim !== "muhabir") return true;
  // Özel yayının planlamadaki paketi muhabire onayla birlikte görev olarak düşüyor; öncesinde plan değişebilir.
  if (eskiOzelPaket(p) && (p.durum === "taslak" || p.ozelGorevBekliyor)) return false;
  // Görev talebi Planlama'nın onayına dek muhabire görev değil.
  if (p.gorevTalebi && p.durum !== "onaylandi" && !p.gorev) return false;
  return p.muhabirId === k.id || oneriBul(d, p.oneriId)?.muhabirId === k.id;
};

export const oneriGorebilir = (k: Kisi | undefined, o: Oneri): boolean =>
  !!k && (k.birim !== "muhabir" || (o.muhabirId === k.id && !masaOnerisiGizli(o)));
/** Masa (Programlar, Ekonomi, Spor) Planlama'ya öneri gönderir. */
export const masaOneriGonderebilir = (k: Kisi | undefined): boolean => !!k && !k.pasif && !!masaBirimi(k);

/*
 * Düzeltmeye gönderme yalnız muhabirin önerisinde: talimatı yönetici verdi,
 * ajansın ya da bakanlığın önerisini düzeltecek kimse yok. Elle girileni
 * (telefon, mesaj) muhabir uygulamadan düzeltip yeniden gönderebiliyor.
 */
export const oneriDuzeltmeyeGider = (k: Kisi | undefined, o: Oneri): boolean =>
  !!k &&
  yapabilir(k, "oneriDegerlendir") &&
  !!o.muhabirId &&
  !o.talimatVeren &&
  // Masanın önerisini muhabir yazmadı: düzeltme ona gitmez.
  !o.masa &&
  ["yeni", "degerlendiriliyor", "sonra"].includes(o.durum);

/*
 * Kendi adına öneri gönderen: dış muhabir ve iç muhabir (kullanıcı: iç muhabir formu doldurup gönderiyor, öneri hiçbir
 * yere gitmiyordu; izin birime bakıyor, iç muhabirin birimi Newsdesk ya da Program). Planlama başkasının adına girer.
 */
export const oneriGonderebilir = (k: Kisi | undefined): boolean => yapabilir(k, "oneriGonder") || (!!k && !k.pasif && muhabirEkraniMi(k));

/*
 * Muhabire doğrudan haber önermek: Planlama (onun "gibi" çalışan birim de) ve tam yönetici. Ayarlar'daki birim
 * seçimi kalktı (kullanıcı: havada kalıyordu); masalar muhabirle görev talebiyle çalışıyor.
 */
export const muhabireOneriGonderebilir = (
  k: Kisi | undefined,
  _d?: Durum,
): boolean =>
  !!k && k.birim !== "muhabir" && (!!k.hesapYoneticisi || izinBirimi(k.birim) === "planlama");

/*
 * Plansız paket görevi (kullanıcı): Planlama ve Newsdesk muhabire bir plana
 * eklemeden paket görevi verir; Newsdesk yalnız o gün için, Planlama ileri
 * tarihlere de. Masalar (ekonomi, program, spor) talep eder, talep yalnız
 * Planlama'nın onayıyla göreve döner.
 */
export const paketGorevVerebilir = (k: Kisi | undefined): boolean =>
  !!k && !k.pasif && !kisitliKisi(k) && (!!k.hesapYoneticisi || yapabilir(k, "paketGorevVer"));
/** Arşivdeki (plana alınmış) stok paketini yeniden stoka alma: Planlama ve tam yönetici. */
export const stokGeriAlabilir = (k: Kisi | undefined): boolean =>
  !!k && !k.pasif && !kisitliKisi(k) && (!!k.hesapYoneticisi || izinBirimi(k.birim) === "planlama");
/** İleri tarihe görev: Planlama ve tam yönetici; Newsdesk yalnız bugüne. */
export const ileriGorevVerebilir = (k: Kisi | undefined): boolean =>
  !!k && paketGorevVerebilir(k) && (!!k.hesapYoneticisi || izinBirimi(k.birim) === "planlama");
/*
 * Teslim günü (kullanıcı: stok ve feature zamana bağlı olmayabilir ama teslim
 * süresi mutlaka belirlenir): plansız, süren paket (stok, feature, masa, plansız
 * görev); ileri tarihe görev verebilen (Planlama, tam yönetici). Planı olan
 * paketin günü planın günü; özel yayın dosyasının son tarihi yayının kendi formunda.
 */
export const teslimGunuBelirleyebilir = (k: Kisi | undefined, p: Paket): boolean =>
  ileriGorevVerebilir(k) && !eskiOzelPaket(p) && !p.planId && (p.durum === "onaylandi" || p.durum === "uretimde");
export const gorevTarihiUygun = (k: Kisi | undefined, tarih: string): boolean =>
  !!tarih && tarih >= bugun() && (tarih === bugun() || ileriGorevVerebilir(k));
export const gorevTalebiVerebilir = (k: Kisi | undefined): boolean =>
  !!k && !k.pasif && !kisitliKisi(k) && !paketGorevVerebilir(k) && yapabilir(k, "gorevTalebi");
/** Talebi göreve çeviren ya da reddeden yalnız Planlama (ve tam yönetici). */
export const gorevTalebiKarariVerebilir = (k: Kisi | undefined, p: Paket): boolean =>
  !!p.gorevTalebi && !p.gorev && p.durum === "taslak" && ileriGorevVerebilir(k);
/** Talep eden, karar verilmeden talebini geri çeker. */
export const gorevTalebiGeriCekebilir = (k: Kisi | undefined, p: Paket): boolean =>
  !!k && p.gorevTalebi?.kisiId === k.id && !p.gorev && p.durum === "taslak";

/*
 * Muhabire gönderilen teklifte karar planlamacıda: muhabir reddedemez,
 * yazışmada konuşur; planlamacı değerlendirmeye alır ya da geri çeker.
 * Gönderen Planlama dışından olabilir (yöneticinin izin verdiği birim).
 */
export const teklifKarariVerebilir = (k: Kisi | undefined, o: Oneri): boolean =>
  !!k &&
  o.durum === "teklif" &&
  k.id !== o.muhabirId &&
  (yapabilir(k, "oneriDegerlendir") || k.id === o.giren);

/* Muhabir kendisine gelen teklife bir kez "tamam" der; reddetmek yok. */
export const teklifKabulEdebilir = (k: Kisi | undefined, o: Oneri): boolean =>
  !!k && !k.pasif && o.durum === "teklif" && o.muhabirId === k.id && !o.teklifKabul;

/*
 * Muhabir önerisini yalnız Planlama henüz dokunmadıysa geri çeker: durum
 * "yeni", düzeltme istenmemiş, Planlama onun adına girmemiş. Teklifi
 * planlamacı geri çeker.
 */
export const oneriGeriCekebilir = (k: Kisi | undefined, o: Oneri): boolean =>
  !!k &&
  (o.durum === "teklif"
    ? teklifKarariVerebilir(k, o)
    : o.durum === "yeni" &&
      o.muhabirId === k.id &&
      !o.giren &&
      !o.duzeltmeSayisi);

/* Takibe gelişme satırını yalnız muhabiri ekler; takip aşamasında ya da takip plana paketsiz girdikten sonra da. */
export const takipSatiriEkleyebilir = (
  k: Kisi | undefined,
  o: Oneri,
): boolean =>
  !!k &&
  !!o.muhabirId &&
  o.muhabirId === k.id &&
  (o.durum === "takip" ||
    (o.durum === "planaEklendi" && o.bicim === TAKIP_BICIMI));

/*
 * Öneriye tarihli gelişme satırı: muhabir kendi takibine; Planlama (öneriyi düzenleyebilen) ve tam yönetici
 * her güncel öneriye, gündemden topladığı parçalarla da.
 */
export const oneriSatiriEkleyebilir = (k: Kisi | undefined, o: Oneri): boolean =>
  takipSatiriEkleyebilir(k, o) ||
  ((oneriDuzenleyebilir(k, o) || (!!k?.hesapYoneticisi && o.durum !== "teklif")) && o.durum !== "reddedildi" && o.durum !== "geriCekildi");

/* Eş öneriyi birleştirmek ikisini de düzenleyebilen Planlama'da ve tam yöneticide. */
export const oneriBirlestirebilir = (k: Kisi | undefined, a: Oneri, b: Oneri): boolean =>
  !!k && (!!k.hesapYoneticisi || (oneriDuzenleyebilir(k, a) && oneriDuzenleyebilir(k, b)));

/* Arşivden geri çıkarma yetkiyle: tam yönetici ya da yetki verdiği kişi. */
export const arsivdenCikarabilir = (k: Kisi | undefined): boolean =>
  !!k && !k.pasif && hesapYetkisi(k, "arsivdenCikarma");
/* Aşamayı geri alma ve öneriyi izleriyle silme de dağıtılan yetki (tasarım 7. bölüm). */
export const geriAlabilir = (k: Kisi | undefined): boolean =>
  !!k && !k.pasif && hesapYetkisi(k, "geriAlma");
export const oneriSilebilir = (k: Kisi | undefined): boolean =>
  !!k && !k.pasif && hesapYetkisi(k, "oneriSilme");
export const baskaMuhabireVerebilir = (
  k: Kisi | undefined,
  p: Paket,
): boolean =>
  !!k &&
  !k.pasif &&
  hesapYetkisi(k, "baskaMuhabire") &&
  !eskiOzelPaket(p) &&
  !!p.muhabirId &&
  p.durum === "onaylandi" &&
  !p.isaret;

/*
 * Yapay zekanın haber değeri görüşü Planlama'nın iç tavsiyesi: muhabir kendi
 * önerisinin puanını görmüyor. Görüşü kimin alabileceğini (özelliğin açık
 * olduğu birimler) kapı denetliyor.
 */
export const yzGorusuGorur = (k: Kisi | undefined): boolean =>
  !!k && k.birim !== "muhabir";

/*
 * Onaylı paketi muhabiri kendisi "Tamamlandı" diye kapatıyor; hesapsız
 * muhabir giremediği için Planlama da onun adına kapatabiliyor. Eskiden
 * "Newsdesk sistemde" anahtarı açılınca bu kapanış kalkıyor, plan
 * devriyle bütün paketler Newsdesk'in akışına giriyordu. Anahtar kalktı
 * (kullanıcı: Newsdesk aktif değil diye bütün düzeni dondurmaya gerek
 * yok): paketin Newsdesk'ten geçip geçmeyeceği üretim balonunda (uretim.ts)
 * paket paket seçiliyor. Kayıttaki eski `newsdeskDevrede` okunmuyor.
 */
export const yalnizPlanlama = (_d: Durum) => true;
/*
 * Paketi plandan kaldırmanın tek kuralı (kullanıcı: stok, normal ve özel
 * yayın paketinin ekleme, çıkarma ve silmesi karışmasın; onaylı paket hiçbir
 * yoldan izsiz kaybolmasın):
 * - karar verilmemiş paket (öneri) silinir, kaydı gider;
 * - onaylı paket silinmez, iptal edilir: plandan düşer, kaydı tarihçede kalır,
 *   muhabire bildirim gider (eylemler.ts → paketDurum "iptal", önerinin
 *   "Plandan çıkar"ı da aynı yoldan);
 * - üretime ya da parçalı metne girmiş paket öneriyle birlikte çıkmaz.
 * Stok paketin "Plandan çıkar"ı ve "Sil"i ayrı (stokPaketiSil).
 */
export const paketSilinebilir = (p: Paket) => !p.stok && (p.durum === "taslak" || p.durum === "degerlendiriliyor");
export const paketPlandanKaldirilir = (p: Paket) => paketSilinebilir(p) || (p.durum === "onaylandi" && !p.uretim && !p.parcalar?.length);

export const paketTamamlayabilir = (
  k: Kisi | undefined,
  p: Paket,
  d: Durum,
): boolean =>
  eskiOzelPaket(p)
    ? ozelPaketTeslimEdebilir(k, p)
    : !!k &&
      // Plansız görev Newsdesk sistemdeyken de muhabirin işaretiyle kapanıyor (üretim akışına girmiyor).
      (yalnizPlanlama(d) || !!p.gorev) &&
      // Masa paketi (ekonomi, program, spor) muhabirin işaretiyle değil masanın akışıyla biter.
      !masaPaketi(p) &&
      p.durum === "onaylandi" &&
      // Masanın takibindeki paket de (kullanıcı: Spor'un görev paketi eski düzenle "Yayınlandı / Yayınlanmadı"
      // soruyordu) öbürleri gibi kapanıyor: muhabir ya da onun adına Planlama.
      ((k.birim === "muhabir" && p.muhabirId === k.id) || yapabilir(k, "paketDegerlendir"));

/*
 * Ek masraf (kullanıcı: muhabir girer, Planlama onaylar): onaylı ya da
 * üretimdeki paketin muhabiri, onun adına paketi değerlendiren (hesapsız
 * muhabir); masraf onaylanınca kimse değiştirmez.
 */
export const masrafGirebilir = (k: Kisi | undefined, p: Paket): boolean =>
  !!k && !k.pasif && !p.masrafOnayi && !eskiOzelPaket(p) && ["onaylandi", "uretimde"].includes(p.durum) && (p.muhabirId === k.id || yapabilir(k, "paketDegerlendir"));

/* Üretimden biten (işaretsiz kapanan) paketin masrafı ayrıca onaylanıyor; işaretle kapananınki onayla birlikte. */
export const masrafOnaylayabilir = (k: Kisi | undefined, p: Paket): boolean =>
  !!p.masraflar?.length && !p.masrafOnayi && p.durum === "tamamlandi" && !!k && !k.pasif && hesapYetkisi(k, "paketOnayi");

/*
 * Newsdesk yokken onaylı paketin sonucu muhabirden: "yapıldı" ya da
 * sebebiyle "yapılmadı" (hesapsız muhabirde Planlama onun adına). Onay
 * bekleyen işaret varken yenisi yok. Özel yayın paketi kendi teslim
 * akışında (paketTamamla).
 */
export const paketIsaretleyebilir = (
  k: Kisi | undefined,
  p: Paket,
  d: Durum,
): boolean => !eskiOzelPaket(p) && !p.isaret && paketTamamlayabilir(k, p, d);
/*
 * İşaretin onayı yetkiyle: tam yönetici ya da ona "paket onayı" verdiği kişi;
 * masanın takibindeki paketin işareti de.
 */
export const paketIsaretOnaylayabilir = (k: Kisi | undefined, _p?: Paket): boolean => !!k && !k.pasif && hesapYetkisi(k, "paketOnayi");

/* Paketi takip eden masa: masanın takibindeki ya da kolu masaya ait (ekonomi, program, spor) masa paketi. */
export const paketinMasasi = (p: Paket): BirimId | undefined => p.masaTakibi ?? (masaPaketi(p) ? kolSahibi(p.tur) : undefined);

/*
 * Paketi iptal edebilen (kullanıcı: herhangi bir aşamada; paket sayfasının
 * işlem menüsü): karar veren (Planlama, kendi planında Newsdesk), tam yönetici,
 * masanın takibindeki pakette masa. Biten paket ve özel yayın içeriği değil:
 * özel yayın kendi listesinden geri alınır (ozelIcerikGeriAl).
 */
/*
 * Değerlendirmedeki pakette Kabul et / Reddet kararı (kullanıcı: iki "reddet"
 * kafa karıştırıyordu). Reddet görünürken iptal gizlenir; iptal kabulden sonrası için.
 */
export const paketReddedilebilir = (k: Kisi | undefined, p: Paket): boolean =>
  !!k && !p.ozelId && ["taslak", "degerlendiriliyor"].includes(p.durum) && yapabilir(k, "paketDegerlendir");

export const paketIptalEdilebilir = (k: Kisi | undefined, d: Pick<Durum, "planlar">, p: Paket): boolean =>
  !!k &&
  !k.pasif &&
  !kisitliKisi(k) &&
  !["tamamlandi", "iptal"].includes(p.durum) &&
  !p.ozelId &&
  !paketReddedilebilir(k, p) &&
  (paketKararVerebilir(k, d, p) || !!k.hesapYoneticisi || (!!p.masaTakibi && masaUyesi(k, p.masaTakibi)));

/*
 * Üretimdeki paketin "yapılmadı"sı (kullanıcı): işaret yolu yalnız onaylı pakette, üretime girince kalkıyordu.
 * İptal edebilen söyler; ertelemek yeni teslim günü vermek olduğu için ileri tarihe görev verebilenin.
 */
export const uretimdeYapilmadiDiyebilir = (k: Kisi | undefined, d: Pick<Durum, "planlar">, p: Paket): boolean => p.durum === "uretimde" && !eskiOzelPaket(p) && paketIptalEdilebilir(k, d, p);
export const uretimdeErteleyebilir = (k: Kisi | undefined, d: Pick<Durum, "planlar">, p: Paket): boolean => uretimdeYapilmadiDiyebilir(k, d, p) && ileriGorevVerebilir(k);

/** Programlar'ın programlarını açar, düzenler, kaldırır; içeriği bölüme aktarır. */
export const programDuzenler = (k: Kisi | undefined): boolean => !!k && masaUyesi(k, "program");
export const icerikAktarabilir = (k: Kisi | undefined, p: Paket): boolean => !!k && paketinMasasi(p) === "program" && p.durum !== "iptal" && masaUyesi(k, "program");

/** Toplantıda kararın notu ve ek talebi: karar verebilen ya da kesinleşmeden önce planı düzenleyebilen. */
/*
 * Toplantının genel notları Planlama'ya ve yöneticilere (tam yönetici, kademe,
 * birim yöneticisi); muhabir ve onay bekleyen görmez (kullanıcı kararı).
 */
export const toplantiNotuGorur = (k: Kisi | undefined): boolean =>
  !!k && !kisitliKisi(k) && (!!k.hesapYoneticisi || izinBirimi(k.birim) === "planlama" || yonetimdeMi(k) || k.rol === "yonetici");

/* Ekibe özel aşama notu (aşama kutuları): muhabir ve onay bekleyen görmez; haber merkezinin geri kalanı görür ve yazar. */
export const asamaNotuGorur = (k: Kisi | undefined): boolean => !!k && !kisitliKisi(k) && !k.pasif;

export const kararNotuYazabilir = (
  k: Kisi | undefined,
  h: HaftalikPlan,
): boolean =>
  !!k &&
  (kararVerebilir(k, h) ||
    haftalikDuzenler(k, h) ||
    // Kesinleşince de (kullanıcı: notlar toplantı görünümünde düzenlenebilsin); çıktıya ve doğmuş pakete gitmiyor.
    (h.durum === "kesinlesti" && (yapabilir(k, "haftalikDuzenle") || planAdimiYapabilir(k, "hfKarar"))));

/** Düzeltme isteğini yalnız önerinin muhabiri karşılıyor. */
export const oneriYenidenGonderebilir = (
  k: Kisi | undefined,
  o: Oneri,
): boolean => !!k && o.durum === "duzeltme" && o.muhabirId === k.id;

/** Muhabir takvimi bütünüyle görmüyor: yalnız sorumlu muhabir olarak atandığı faaliyetleri. */
export const faaliyetGorebilir = (k: Kisi | undefined, f: Faaliyet): boolean =>
  !!k && (k.birim !== "muhabir" || f.muhabirId === k.id);

export const gorevlendirmeGorebilir = (
  k: Kisi | undefined,
  g: Gorevlendirme,
): boolean => !!k && (k.birim !== "muhabir" || g.kisiId === k.id);

/** Alan bazlı yetki: muhabir yalnız kendi ücretini, Newsdesk'te yetkili kişi ve yönetim hepsini görür. */
export const ucretGorebilir = (k: Kisi | undefined, p: Paket): boolean => {
  if (!k) return false;
  if (k.birim === "muhabir") return p.muhabirId === k.id;
  if (k.birim === "newsdesk") return !!k.ucretYetkisi || k.rol === "yonetici";
  return yapabilir(k, "ucretGor");
};

/**
 * Bildirim ayrıca saklanmıyor: hareket kaydı kimin önüne iş düşürdüyse
 * (veri.sahip) o birime, muhabirse kendi işindeki her harekete bildirim.
 * Kişilere özel olan (veri.kime, virgülle ayrılmış: talimatı veren
 * yönetici) yalnız onlara; yanında birim de yazılıysa o birime de.
 *
 * Bildirimin kişiye görünmeye başladığı an (ISO), null görünmez. Çoğunda hareketin anı; Script
 * Editor ve Newsdesk'e birim olarak düşende mesai kuralı (mesai.ts): yalnız o an mesaidekiler,
 * kimse yoksa ilk vardiyaya giren, vardiyası başlarken. Kişiye yazılan (`kime`) mesaiye bakmaz.
 */
/* Ön inceleme kalktı (kullanıcı: saçmaydı): eski hareketleri kayıtta ve hareket listesinde kalır, zile düşmez. */
const ESKI_ZIL_DISI = new Set(["onIncelemeyeGonderildi", "onIncelemeGorusu", "onIncelemedeReddedildi"]);

export const bildirimAni = (k: Kisi, h: Hareket, d: Durum): string | null => {
  if (h.kisiId === k.id || ESKI_ZIL_DISI.has(h.tip)) return null;
  // Kişinin kapattığı olay zile düşmez (bildirimTercihi.ts); tercih yalnız kendi tarayıcısında yüklü, başkası için varsayılan.
  const olay = zilOlayi(h);
  if (olay && !tercihAcik(d.bildirimTercihleri?.[k.id], olay, "zil")) return null;
  const kime = h.veri?.kime ? h.veri.kime.split(",") : [];
  if (kime.includes(k.id)) return h.zaman;
  if (k.birim === "muhabir") return !kime.length && muhabirBildirimi(k, h, d) ? h.zaman : null;
  // İç muhabir de kendi önerisinin ve paketinin sonucunu duyar; birimine düşenler ayrıca aşağıda.
  if (!kime.length && muhabirEkraniMi(k) && muhabirBildirimi(k, h, d)) return h.zaman;
  // "Gibi" çalışan birim (örnek aldığı yerleşik birim) ve kademedeki müdür de: işi yapabiliyor ama birime düşen bildirimi almıyordu.
  // Birden çok birim virgülle (yazışma: Planlama ve masa).
  const sahipler = h.veri?.sahip ? h.veri.sahip.split(",") : [];
  const benim = izinBirimi(k.birim);
  const eslesen = sahipler.filter((s) => s === k.birim || s === benim);
  if (!eslesen.length) return null;
  // Mesai kuralı dışındaki bir birim yoluyla da alıyorsa (yazışma) her zaman.
  if (eslesen.some((s) => !MESAI_BIRIMLERI.includes(s))) return h.zaman;
  const birim = eslesen[0];
  const alicilar = d.kisiler.filter((x) => !x.pasif && !x.hesapsiz && x.id !== h.kisiId && (x.birim === birim || izinBirimi(x.birim) === birim)).map((x) => x.id);
  return birimBildirimAni(d, k.id, alicilar, h);
};

/* Muhabirin önerisinde ona dönen karar ve yanıtlar; ara işler (paket önerisi, plan) değil. */
const MUHABIR_ONERI_BILDIRIMI: readonly HareketTipi[] = [
  "geriDonus",
  "oneriDegerlendirmede",
  "oneriPlanaEklendi",
  "oneriReddedildi",
  "oneriSonra",
  "oneriDuzeltmeIstendi",
  "oneriDuzenlendi",
  // Saha paketinden güncelleme istendi ya da Planlama paketi düzeltti (kullanıcı: muhabire dönüp güncelleme istensin).
  "sahaGuncellemeIstendi",
  "sahaPaketiDuzenlendi",
  "sahaPaketNotu",
  "sahaPaketiReddedildi",
  "sahaPaketiKabulEdildi",
  "sahaPaketiKabulGeriAlindi",
  "sahaPaketiRetGeriAlindi",
  "oneriMuhabireGonderildi",
  "oneriMuhabirAtandi",
  "oneriGeriCekildi",
  "oneriTakibeAlindi",
  "oneriAsamayaDondu",
  "oneriArsivdenCikarildi",
  "oneriMesaji",
  "tamamlamaGeriAlindi",
];
/*
 * Toplantının şartlı kabulü haber merkezinin iç işi (kullanıcı: şartı muhabire asla görünmesin, bildirim
 * gitmesin): şartı yalnız muhabir ekranı olmayan ve paketin muhabiri olmayan görür.
 */
export const sartGorur = (k: Kisi | undefined, p: { muhabirId?: string }) => !!k && !muhabirEkraniMi(k) && k.id !== p.muhabirId;

/* Muhabirin haberinde sonucu ona dokunan olaylar; sıra ona geçtiğinde ayrıca (sahip "muhabir"). Şartlı kabul yok (sartGorur). */
const MUHABIR_PAKET_BILDIRIMI: readonly HareketTipi[] = [
  "paketOncelikli",
  "paketIptal",
  "paketReddedildi",
  "paketGorevVerildi",
  "paketBaskaMuhabire",
  "paketIsaretOnaylandi",
  "paketIsaretGeriCevrildi",
  "masaYayinladi",
  "masaYayinlamadi",
  "paketOnaylandi",
  // Muhabir askıda kalmasın (kullanıcı): stand metni onaylandı (çekebilir), video kontrolü geçti.
  "parcaStandOnaylandi",
  "videoOnaylandi",
  "tamamlandi",
  "uretimKapatildi",
  "tamamlamaGeriAlindi",
];

/**
 * Muhabir yalnız kendisiyle ilgili bildirimi alıyor. Eskiden gördüğü
 * paket ve önerideki her hareket (metin kontrolü, Media'nın klip kodu,
 * not) ve her öneri çağrısı zile düşüyordu; şimdi:
 * - öneri çağrısı yalnız alıcısıysa (çağrının BCC listesi),
 * - kendi önerisinde ona dönen karar ve yanıtlar,
 * - kendi haberinde sıranın ona geçtiği adım (görev verildi, düzeltmeye
 *   döndü) ve sonucu (öncelik, iptal, yayın).
 */
const muhabirBildirimi = (k: Kisi, h: Hareket, d: Durum): boolean => {
  if (h.tip === "cagriHazirlandi") {
    const haftalik = !!h.veri?.hafta;
    const c = d.cagrilar.find(
      (x) => x.tarih === h.veri?.tarih && (x.tur === "haftalik") === haftalik,
    );
    return !!c?.bcc.includes(k.id);
  }
  const o = oneriBul(d, h.oneriId);
  if (o) return o.muhabirId === k.id && MUHABIR_ONERI_BILDIRIMI.includes(h.tip);
  const p = paketBul(d, h.paketId);
  if (p)
    return (
      p.muhabirId === k.id &&
      (h.veri?.sahip === "muhabir" || MUHABIR_PAKET_BILDIRIMI.includes(h.tip))
    );
  return false;
};

/**
 * E-posta değiştirme: hesapsız kişide kişi düzenleme yetkisi; etkin hesapta
 * davet de gerekiyor (aktivasyon davetle gidiyor). Yöneticinin ya da yetki
 * verilmiş kişinin adresini yalnız tam yönetici değiştiriyor: yeni hesap aynı
 * yetkilerle açılıyor (kural da yalnız tam yöneticinin davetine izin veriyor).
 */
export const epostaDegistirebilir = (ben: Kisi, k: Kisi): boolean => {
  if (!hesapYetkisi(ben, "kisiDuzenle")) return false;
  if (k.hesapsiz) return true;
  if ((k.hesapYoneticisi || k.yetkiler?.length) && !ben.hesapYoneticisi)
    return false;
  return hesapYetkisi(ben, "davet");
};

/*
 * Geri bildirim: kararı verilmiş muhabir önerisinde, Planlama'dan (yetki
 * "geriDonus"). Şablonları tam yönetici ve Planlama yöneticisi düzenliyor.
 * Takipteki haberi muhabir kendisi ya da Planlama "tamamlandı" yapıyor.
 */
export const geriBildirimGonderebilir = (
  ben: Kisi | undefined,
  o: Oneri,
): boolean =>
  !!ben &&
  yapabilir(ben, "geriDonus") &&
  !!o.muhabirId &&
  (o.durum === "planaEklendi" ||
    o.durum === "reddedildi" ||
    o.durum === "sonra");
export const geriBildirimSablonuDuzenler = (ben: Kisi | undefined): boolean =>
  !!ben &&
  (!!ben.hesapYoneticisi ||
    (ben.birim === "planlama" && ben.rol === "yonetici"));
/*
 * Planlama öneriyi her aşamada düzeltebiliyor (plana eklendikten sonra da). Muhabire
 * teklifi de (kullanıcı: Planlama önerisi teklif olarak gidiyor, planlamacı kendi
 * teklifini düzeltebilsin): kararı verebilen (teklifKarariVerebilir), muhabir değil.
 */
export const oneriDuzenleyebilir = (ben: Kisi | undefined, o: Oneri, d: Durum | null = anlik()): boolean =>
  !!ben &&
  (o.durum === "teklif" ? teklifKarariVerebilir(ben, o) : yapabilir(ben, "oneriDegerlendir") || (!!d && masaOneriyiDuzenler(ben, o, d)));

/*
 * Saha paketlerinin tek tek düzeltilmesi ve muhabirden güncelleme istenmesi (kullanıcı: plana ya da Stok'a
 * girdikten sonra da revize edilsin). Planlama önerinin düzenleme yetkisiyle; muhabir yalnız kendi önerisinde
 * ve yalnız güncelleme istenmiş pakette (önerinin durumu değişmez, kural da öyle istiyor).
 */
const sahaKapali = (o: Oneri) => !o.saha || o.durum === "reddedildi" || o.durum === "geriCekildi";
// Masanın kararı bekleyen önerisi muhabire görünmüyor (masaOnerisiGizli): ondan güncelleme istenmez.
export const sahaGuncellemeIsteyebilir = (ben: Kisi | undefined, o: Oneri, d: Durum | null = anlik()): boolean =>
  !sahaKapali(o) && !!o.muhabirId && !masaOnerisiGizli(o) && oneriDuzenleyebilir(ben, o, d);
export const sahaPaketiDuzenleyebilir = (ben: Kisi | undefined, o: Oneri, sira: number, d: Durum | null = anlik()): boolean =>
  !!ben &&
  !sahaKapali(o) &&
  !!o.saha?.paketler[sira] &&
  // Reddedilen paket düzenlenmez: önce ret geri alınır.
  !o.saha.paketler[sira].ret &&
  (oneriDuzenleyebilir(ben, o, d) || (o.muhabirId === ben.id && !masaOnerisiGizli(o) && !!o.saha.paketler[sira].istek));

/** Muhabirsiz girilmiş olay önerisi (kaynak ve talimat da yok); ret ve geri çekilmişte değil. */
export const oneriMuhabirAtanabilir = (ben: Kisi | undefined, o: Oneri): boolean =>
  !!ben && yapabilir(ben, "oneriDegerlendir") && !o.muhabirId && !o.kaynakTuru && !o.talimatVeren && o.durum !== "reddedildi" && o.durum !== "geriCekildi";

/* --- Önerinin masaya sorulması (masaSorusu.ts) --- */

/** Masanın üyesi: birimi (ya da "gibi" çalıştığı birim) o masa; tam yönetici her masa adına. */
export const masaUyesi = (ben: Kisi, birim: BirimId) => !kisitliKisi(ben) && !ben.pasif && (!!ben.hesapYoneticisi || izinBirimi(ben.birim) === birim);

/** Planlama karar aşamasındaki muhabir önerisini masaya sorar; açık sorusu ya da görevi olmayanı. */
export const masayaSorabilir = (ben: Kisi | undefined, o: Oneri, d: Durum): boolean =>
  !!ben && (yapabilir(ben, "oneriDegerlendir") || !!ben.hesapYoneticisi) && !!o.muhabirId && !o.talimatVeren && SORULABILIR_DURUM.includes(o.durum) && !acikSoru(d, o.id) && !oneriGorevPaketi(d, o.id);

/** Günlük planı kaçıran öneri sonraki güne alınır (oneriPlanlari.ts → oneriKacti); öneriyi değerlendiren alır. */
export const oneriSonrakiGuneAlinabilir = (ben: Kisi | undefined, o: Oneri, d: Durum): boolean =>
  !!ben && yapabilir(ben, "oneriDegerlendir") && oneriKacti(d, o);

/** Açık soruyu masanın üyesi yanıtlar. */
export const masaYanitlar = (ben: Kisi | undefined, o: Oneri, d: Durum): boolean => {
  const s = acikSoru(d, o.id);
  return !!ben && !!s && SORULABILIR_DURUM.includes(o.durum) && masaUyesi(ben, s.birim);
};

/** Masa öneriyi sorulduğundan görevlendirilene dek düzenler (kullanıcı: "öneriye bizzat kendileri editleyerek"). */
export const masaOneriyiDuzenler = (ben: Kisi, o: Oneri, d: Durum): boolean => {
  const s = sonSoru(d, o.id);
  return !!s && (!s.cevap || s.cevap.kabul) && SORULABILIR_DURUM.includes(o.durum) && !oneriGorevPaketi(d, o.id) && masaUyesi(ben, s.birim);
};

/** Masanın aldığı öneride muhabiri Planlama görevlendirir (ileri tarihe de). */
// Birimin yanıtı beklenmez (kullanıcı: Ekonomi'ye sorulmuş, yanıtsız öneriyi görevlendiremiyordu); görev soruyu geçer.
export const oneriGorevlendirebilir = (ben: Kisi | undefined, o: Oneri, d: Durum): boolean =>
  ileriGorevVerebilir(ben) && !!o.muhabirId && SORULABILIR_DURUM.includes(o.durum) && !!(kabulSoru(d, o.id) || acikSoru(d, o.id)) && !oneriGorevPaketi(d, o.id);

/*
 * Muhabirin önerisinden plana eklemeden doğrudan görev (kullanıcı): karar
 * aşamasında, masaya sorulmamış, planda ve açık haftanın gündeminde olmayan
 * öneri. Canlı ve takip paket değil. Paket plansız onaylı görev paketi;
 * öneri plana eklenince o paket onaylı PKG olarak plana girer.
 */
export const oneriDogrudanGorevlendirebilir = (ben: Kisi | undefined, o: Oneri, d: Durum): boolean =>
  ileriGorevVerebilir(ben) &&
  yapabilir(ben!, "oneriDegerlendir") &&
  !!o.muhabirId &&
  SORULABILIR_DURUM.includes(o.durum) &&
  o.bicim !== "canli" &&
  o.bicim !== TAKIP_BICIMI &&
  !oneriGorevPaketi(d, o.id) &&
  !acikSoru(d, o.id) &&
  !kabulSoru(d, o.id) &&
  !oneriPlanKaydi(d, o) &&
  !acikGundemde(d, o);

/** Masaya sorulmuş öneri, öneriler sayfası menüsünde olmayan masaya da açık. */
export const masaOneriyiGorur = (ben: Kisi | undefined, o: Oneri, d: Durum): boolean =>
  !!ben && ((!!o.masa && masaUyesi(ben, o.masa)) || oneriSorulari(d, o.id).some((s) => masaUyesi(ben, s.birim)));
/** Planlama görevlerini ve iş taksimini Planlama yöneticisi ve tam yönetici düzenliyor; iş ekleme görevleri gören herkeste. */
export const gorevleriDuzenler = (ben: Kisi | undefined): boolean =>
  !!ben &&
  (!!ben.hesapYoneticisi ||
    (ben.birim === "planlama" && ben.rol === "yonetici"));
export const isEkleyebilir = (ben: Kisi | undefined): boolean =>
  !!ben && (sayfaGorebilir(ben, "gorevler") || !!kapsam(ben));
export const isDegistirebilir = (ben: Kisi | undefined, x: Is): boolean =>
  !!ben &&
  // Talimatı yalnız veren ve sorumlular değiştirir; birim bilgi alır (talimat.ts).
  (x.talimat
    ? x.olusturan === ben.id || !!x.sorumlular?.includes(ben.id) || (!x.sorumlular && x.kisiler.includes(ben.id)) || !!ben.hesapYoneticisi
    : x.kisiler.includes(ben.id) || !!x.birimler?.includes(ben.birim) || x.olusturan === ben.id || gorevleriDuzenler(ben));
/** Yöneticinin görev verebileceği ekipler: kapsamındaki birimler (dış muhabir hariç). */
export const isVerilebilecekBirimler = (ben: Kisi | undefined): BirimId[] =>
  (kapsam(ben)?.birimler ?? []).filter((b) => b !== "muhabir");
/** İş verilebilecek kişi: Planlama içinde Planlama'yı gören herkes birbirine; yönetici kapsamındaki birimlerin kişilerine. */
export const isAlabilir = (ben: Kisi | undefined, k: Kisi): boolean =>
  !!ben &&
  !k.pasif &&
  k.birim !== "muhabir" &&
  ((k.birim === "planlama" && sayfaGorebilir(ben, "gorevler")) ||
    isVerilebilecekBirimler(ben).includes(k.birim as BirimId));
/** Kayıt temizliği (deneme kayıtlarını izleriyle silmek) yalnız tam yöneticide: geri alınamıyor. */
export const kayitTemizleyebilir = (ben: Kisi | undefined): boolean =>
  !!ben?.hesapYoneticisi && !ben.pasif;
/*
 * Yanlışlıkla onaylanmış "Yapıldı" geri açılır. Paket onayla kapandığı için
 * yalnız onay yetkilisi açar, muhabir onaylanmış sonucu bozamaz. Özel yayın
 * paketi kendi aşama listesinde geri alınıyor; Newsdesk devredeyken paket
 * üretimde kapanıyor, o yol değil.
 */
/*
 * Üretimdeki paketi yol bitmeden "Yapıldı" olarak kapatmak: yol yanlış verilmiş
 * ya da durağın birimi sistemde değil, iş dışarıda bitmiş. "Yapıldı"yı
 * onaylayan yetki (paketOnayi); masanın takibindeki pakette karar masada.
 */
export const uretimiKapatabilir = (k: Kisi | undefined, p: Paket): boolean =>
  p.durum === "uretimde" && !eskiOzelPaket(p) && !p.masaTakibi && paketIsaretOnaylayabilir(k, p);

export const tamamlamaGeriAlabilir = (
  ben: Kisi | undefined,
  d: Durum,
  p: Paket,
): boolean =>
  !!ben &&
  p.durum === "tamamlandi" &&
  !eskiOzelPaket(p) &&
  ((!!p.masaTakibi && masaUyesi(ben, p.masaTakibi)) || ((yalnizPlanlama(d) || !!p.masaTakibi) && paketIsaretOnaylayabilir(ben)));

/** Profil: kişi kendi profilini, Planlama, News Gathering ve Yönetim herkesinkini düzenler. */
export const profilDuzenler = (k: Kisi | undefined, kisi: Kisi): boolean =>
  !!k && (k.id === kisi.id || yapabilir(k, "profilDuzenle"));

/*
 * Performans göstergeleri alan bazlı: muhabir yalnız kendisininkini, işi
 * planlayan ve dağıtan birimler herkesinkini görür; Output ve Media
 * kayıtları işler ama kişi değerlendirmesi onların masası değil.
 */
export const performansGorebilir = (k: Kisi | undefined, kisi: Kisi): boolean =>
  !!k &&
  (k.id === kisi.id ||
    ["planlama", "newsdesk", "newsgathering", "yonetim"].includes(izinBirimi(k.birim)));

/* --- Sayfalar --- */

/* Muhasebenin sayfası yalnız kendisi (kullanıcı: tamamen kendilerine özel); masa sayfaları ona açık değil. */
const MASA: Birim[] = BIRIMLER.filter((b) => b !== "muhabir" && b !== "muhasebe");
/*
 * Program, Ekonomi ve Spor masaları kendi sayfalarıyla çalışıyor (kullanıcı:
 * menüleri kendi işlerine özel; bütün muhabirlere ulaşmasınlar, çalıştıkları
 * muhabire iş kartından ulaşsınlar). Haber merkezinin havuzları (muhabir ve
 * personel listesi, feature, stok, başlıklar) onlara kapalı.
 */
const MASA_SAYFALI: Birim[] = ["program", "ekonomi", "spor"];
const HABER_MERKEZI: Birim[] = MASA.filter((b) => !MASA_SAYFALI.includes(b));
/* Her birime açık sayfa; yöneticinin sonradan açtığı birime de (listede adı olmasa da). */
const HERKES: readonly BirimId[] = ["*"];

/*
 * Kurum yöneticisi işleyişe girmez (kullanıcı: WhatsApp ve benzeri operasyon sayfaları yönetime kapalı; yönetim
 * kurumu bilgi olarak izler, salondan). Aşağıdaki işleyiş sayfalarında "yonetim" yok; hesap yöneticisi (admin)
 * birimi ne olursa olsun bunları görür. Görevler ve Hareketler açık: yöneticinin verdiği görevler ve bildirim oraya.
 */
const ISLEYIS_SAYFALARI = new Set(["whatsapp", "posta", "stok", "uretim", "metinkontrol", "video", "seyahat", "talepler"]);

export const SAYFA_IZNI: Record<string, readonly BirimId[]> = {
  // Herkesin kendi ana sayfası: örneği seçilmemiş yeni birimdeki kişi (AnaSayfa → GenelAna) de girince kapıda kalmasın.
  ana: HERKES,
  nextday: MASA,
  // Dünya masası (harita.ts): planı ve muhabirleri izleyen masalar; olay katmanı ayrıca gündem iznine bağlı.
  harita: ["planlama", "newsdesk", "newsgathering", "yonetim"],
  haftalik: ["planlama", "newsdesk", "program", "ekonomi", "spor", "yonetim"],
  aylik: ["planlama", "program", "yonetim"],
  // Yıllık plan aylığın kalıbı: aynı birimler (yönetici takvimi ikisinden okur).
  yillik: ["planlama", "program", "yonetim"],
  ozel: [
    "planlama",
    "newsdesk",
    "newsgathering",
    "program",
    "output",
    "yonetim",
  ],
  muhabirler: HABER_MERKEZI,
  editorler: HABER_MERKEZI,
  personel: HABER_MERKEZI,
  izinler: ["planlama", "newsdesk", "newsgathering", "program", "yonetim"],
  // Muhabir hareketleri (kullanıcı): Planlama bugün giriyor, News Gathering etkinleşince onun alanı.
  hareketler: ["planlama", "newsgathering", "yonetim"],
  oneriler: ["planlama", "yonetim", "muhabir"],
  // Muhabirin takipleri: muhabir kendisininkini, Planlama ve Yönetim hepsini.
  takipler: ["planlama", "yonetim", "muhabir"],
  // Muhabirin yapılacakları: yalnız kendi paket görevleri (yapilacaklar.ts).
  yapilacaklar: ["muhabir"],
  // Script Editor'ün son yedi günü (dilGecmisi.ts); dil denetmeninin birimi eski yapıda Output.
  dil: ["scriptEditor", "output"],
  // Planlama görevleri ve iş taksimi: birimin kendi düzeni; Yönetim izliyor.
  gorevler: ["planlama", "yonetim"],
  // Talimat sayfası herkese açık; içeriği talimatı görebilene (talimat.ts → talimatiGorebilir).
  talimat: HERKES,
  // Verilen ve alınan talimatlar tek yerde (kullanıcı: bir daha bulamıyorum); kişi yalnız gördüklerini görür.
  talimatlar: HERKES,
  // Gelen posta sohbeti: dış muhabirler hariç haber merkezi (route postaGorebilir soruyor).
  posta: MASA.filter((b) => b !== "yonetim"),
  // WhatsApp grup yazışmaları (whatsapp.ts): planlamayı yapanlar; muhabir ve masalar değil.
  whatsapp: ["planlama", "newsdesk"],
  // Kişiden kişiye mesaj (dogrudanMesaj.ts): herkes kendi konuşmalarını görür.
  mesajlar: HERKES,
  // Anmalar: notlarda anılma ve işlerin yazışmaları (mesajlasma.ts); herkes kendi katıldıklarını.
  anmalar: HERKES,
  basliklar: ["planlama", "newsdesk", "yonetim"],
  paketler: HERKES,
  feature: HABER_MERKEZI,
  // Ekonomi masasının paketleri (önce feature ile tek sayfadaydı; kullanıcı: ekonomi ayrı birim).
  ekonomi: ["ekonomi", "planlama", "yonetim"],
  programlar: ["planlama", "program", "yonetim"],
  spor: ["spor", "planlama", "yonetim"],
  stok: ["planlama", "newsdesk"],
  saha: ["newsgathering", "planlama", "yonetim", "muhabir"],
  seyahat: ["newsgathering", "planlama"],
  talepler: ["newsgathering", "planlama"],
  // Masası olan birimler (ekonomi, program, spor) üretimi Newsdesk gibi izliyor.
  uretim: ["newsdesk", "output", "scriptEditor", "media", "planlama", "program", "ekonomi", "spor"],
  metinkontrol: ["output", "scriptEditor", "newsdesk", "planlama"],
  video: ["newsdesk", "media", "planlama"],
  // Gelen paket videolarının vitrini (vitrin.ts): paketin üretimini izleyen birimler; muhabir yalnız kendi
  // paketlerinin videosunu görür (kullanıcı: muhabir kendi videosunun önizlemesini görsün; vitrinVideolari süzer).
  videolar: ["muhabir", "newsdesk", "output", "scriptEditor", "media", "planlama", "program", "ekonomi", "spor", "yonetim"],
  // Newsdesk'in masa kalıbındaki sayfası ("#/newsdesk/<bölüm>"; ekranlar/ana/Newsdesk.tsx).
  newsdesk: ["newsdesk", "planlama", "yonetim"],
  // Muhasebe: route ayrıca muhasebeGorebilir soruyor (kuraldaki kişiler).
  muhasebe: ["muhasebe", "yonetim"],
  raporlar: [
    "planlama",
    "newsdesk",
    "newsgathering",
    "program",
    "ekonomi",
    "spor",
    "yonetim",
  ],
  ayarlar: HERKES,
  profil: HERKES,
  plan: HERKES,
  takvim: HERKES,
  ortam: HERKES,
};

/* Kurumun yapısı (birim, ünvan, iş akışı) yalnız tam yöneticide; firestore.rules da öyle. */
export const yapiDuzenleyebilir = (k: Kisi | undefined) => !!k?.hesapYoneticisi;

/* Hesap işleri: tam yönetici hepsini yapar, öbürü yalnız kendisine verileni (firestore.rules → yetkiVar ile aynı). */
export const hesapYetkisi = (k: Kisi | undefined, y: HesapYetkisi) =>
  !!k && (!!k.hesapYoneticisi || !!k.yetkiler?.includes(y));

/* Hesaplar sayfasını açan yetkiler: muhasebe yetkisi hesap işi değil (yalnız Muhasebe sayfasını açar). */
const hesapIsiYetkisi = (k: Kisi) => !!k.yetkiler?.some((y) => y !== "muhasebe");

/*
 * Sonradan yapılmış paket (Paket.sonradan): yalnız Planlama girer, muhabir hiç giremez (kullanıcı: beyan
 * sistemden gelirse iş sulandırılır; muhabir sözlü ya da yazışmayla bildirir). Önerinin muhabiri olmalı.
 */
export const yapilmisPaketEkleyebilir = (k: Kisi | undefined, o: Pick<Oneri, "muhabirId">): boolean =>
  !!k && !k.pasif && k.birim !== "muhabir" && !kisitliKisi(k) && yapabilir(k, "oneriDegerlendir") && !!o.muhabirId;

/* Yayına hazırlık (Paket.hazirlaniyor): haber merkezinin iç işi, Newsdesk ve Planlama; muhabir görmez. */
export const yayinHazirligiYapabilir = (k: Kisi | undefined): boolean =>
  !!k && !k.pasif && !kisitliKisi(k) && (!!k.hesapYoneticisi || ["newsdesk", "planlama"].includes(izinBirimi(k.birim)));
/* Teknik iade (kullanıcı): Newsdesk yapar; Media Manager sistemde değil. */
export const teknikIadeEdebilir = (k: Kisi | undefined): boolean =>
  !!k && !k.pasif && !kisitliKisi(k) && (!!k.hesapYoneticisi || izinBirimi(k.birim) === "newsdesk");

/* Yönetici paneli birime değil kişiye bağlı: müdürler ve birim yöneticileri. */
export const sayfaGorebilir = (k: Kisi | undefined, sayfa: string): boolean =>
  !!k &&
  (sayfa === "plan"
    ? // Proje planı kurumun iç tartışma notları (açık sorular, altyapı, yol haritası): demo şifresiz ve herkese açık, orada yok.
      GERCEK
    : sayfa === "karakutu"
    ? // Gizli sayfa (karakutu.ts): menüde yok, yalnız tam yönetici; kural da yalnız ona okutuyor.
      GERCEK && !k.pasif && !!k.hesapYoneticisi
    : sayfa === "olcum"
    ? // Kullanım ölçümü (olcum.ts): yalnız tam yönetici; kural da yalnız ona okutuyor.
      !k.pasif && !!k.hesapYoneticisi
    : sayfa === "oneri-raporu"
    ? // Haftalık öneri raporu (oneriRaporu.ts): yönetici kapsamı olan ya da tam yönetici.
      !k.pasif && k.birim !== "muhabir" && (!!kapsam(k) || !!k.hesapYoneticisi)
    : sayfa === "planlar"
    ? // Planların okunur hali (PlanOkuma.tsx): iç muhabir; dış muhabire planların kaydı sunucudan da verilmiyor.
      icMuhabirMi(k) && !k.pasif && !kisitliKisi(k)
    : sayfa === "yapilacaklar"
    ? // Muhabir ekranının sayfası: iç muhabir de (yapi.ts → muhabirEkraniMi).
      muhabirEkraniMi(k)
    : (sayfa === "oneriler" || sayfa === "takipler" || sayfa === "videolar") && muhabirEkraniMi(k)
    ? // İç muhabirin Önerilerim, Takiplerim ve Videolarım'ı (kendi kayıtları; MuhabirOnerilerim ve vitrin.ts süzer).
      true
    : sayfa === "panel" || sayfa === "salon"
    ? !!kapsam(k)
    : sayfa === "muhasebe"
        ? muhasebeGorebilir(k)
      : sayfa === "gundem"
        ? gundemGorebilir(anlik(), k)
        : // Eski Hesaplar adresi (#/kullanicilar) Organizasyon › Kişiler'i açıyor, izni de onun.
          sayfa === "organizasyon" || sayfa === "kullanicilar"
          ? yapiDuzenleyebilir(k) ||
            hesapYetkisi(k, "kisiDuzenle") ||
            (GERCEK && hesapIsiYetkisi(k))
          : SAYFA_IZNI[sayfa] === HERKES ||
            !!SAYFA_IZNI[sayfa]?.includes(izinBirimi(k.birim)) ||
            (!!k.hesapYoneticisi && !k.pasif && ISLEYIS_SAYFALARI.has(sayfa)));

/** Dünya masasında olayın yerini düzeltmek: masayı görebilen herkes (düzeltme herkeste geçer, geri alınır). */
export const haritaYeriDuzeltebilir = (k: Kisi | undefined): boolean => sayfaGorebilir(k, "harita");

/* Muhabir hareketini ekler, düzeltir, siler: sayfayı gören (muhabir değil) ve tam yönetici. */
export const hareketDuzenleyebilir = (k: Kisi | undefined): boolean =>
  !!k && !k.pasif && k.birim !== "muhabir" && (!!k.hesapYoneticisi || sayfaGorebilir(k, "hareketler"));

/* --- Proje planı için matris: tablolardan üretiliyor, elle yazılmıyor --- */

export interface MatrisSatiri {
  ad: Anahtar;
  birimler: BirimId[];
  yonetici: BirimId[];
}

export const yetkiMatrisi = (): MatrisSatiri[] => [
  ...Object.values(IZINLER).map((iz: Izin) => ({
    ad: iz.ad,
    birimler: iz.birimler,
    yonetici: iz.yalnizYonetici ?? [],
  })),
  // Plan adımları yapıda; proje planı varsayılan kuralı anlatıyor (birim satırları, kişiye özel kural yok).
  ...(
    [
      ["yPlanOnayla", "ndOnay"],
      ["yHaftalikKesinlestir", "hfKesinlestir"],
    ] as const
  ).map(([ad, adim]) => {
    const satirlar = VARSAYILAN_PLAN_YETKILERI[adim].satirlar.filter(
      (x) => x.birim,
    );
    return {
      ad,
      birimler: satirlar.map((x) => x.birim!),
      yonetici: satirlar.filter((x) => x.yonetici).map((x) => x.birim!),
    };
  }),
  // Proje planı raporun akışını anlatıyor: koddaki varsayılan akıştan, yöneticinin düzeninden değil.
  ...varsayilanYapi().akislar[0].duraklar.flatMap((d) =>
    d.tur === "is"
      ? []
      : [
          {
            ad: ADIM_ADI[d.tur],
            birimler: [
              ...new Set([
                sorumluBirimi(d.sorumlu, "haber", varsayilanYapi()),
                ...(d.yardimci ?? []),
              ]),
            ],
            yonetici: [],
          },
        ],
  ),
];

/** Paketin şimdiki sahibi kişiye düşüyor mu ("Senin sıran" kutusu); plansız onaylı pakette üretime alacak olana. */
export const siramMi = (k: Kisi, p: Paket) =>
  eskiOzelPaket(p)
    ? (ozelPaketTeslimEdebilir(k, p) &&
        (p.muhabirId === k.id || p.hazirlayanId === k.id)) ||
      (!p.hazirlayanId && ozelPaketDagitabilir(k, p))
    : p.durum === "uretimde"
      ? adimYapabilir(k, p)
      : p.durum === "onaylandi" && !p.planId
        ? uretimeAlabilir(k, p)
        : paketSahibi(p) === k.birim && k.birim === "planlama";

/* --- Özel yayın --- */

/*
 * Özel yayını Planlama hazırlıyor (planDuzenle); onayı yapıdaki kural
 * (Plan yetkileri › ozOnay). Onaydan sonra da kalemlerin durumu ve notu
 * işleniyor: süreç yayına kadar sürüyor.
 */
export const ozelDuzenler = (k: Kisi | undefined): boolean =>
  yapabilir(k, "planDuzenle");
/* Özel yayını izleriyle silmek (kullanıcı: silinemiyordu): planı düzenleyen ya da tam yönetici. */
export const ozelSilebilir = (k: Kisi | undefined): boolean => !!k && !k.pasif && (ozelDuzenler(k) || !!k.hesapYoneticisi);

/*
 * In-house paketi Planlama'nın stok ekibi dağıtıyor (kullanıcı: özel yayının
 * dosya paketlerini stok ekibi takip etsin; önce Output'un yöneticisiydi).
 * Planlama yöneticisi ve tam yönetici de.
 */
export const ozelPaketDagitabilir = (k: Kisi | undefined, p: Paket): boolean =>
  !!k &&
  eskiOzelPaket(p) &&
  p.ozelKaynak === "inhouse" &&
  p.durum === "onaylandi" &&
  (!!k.hesapYoneticisi || (izinBirimi(k.birim) === "planlama" && (k.gorev === "stokTakip" || k.rol === "yonetici")));

/** Teslimi işi yapan (dış muhabir, Output'un görevlendirdiği kişi) ya da Planlama işliyor. Newsdesk henüz bu akışta yok. */
export const ozelPaketTeslimEdebilir = (
  k: Kisi | undefined,
  p: Paket,
): boolean =>
  !!k &&
  eskiOzelPaket(p) &&
  p.durum === "onaylandi" &&
  !p.ozelGorevBekliyor &&
  (p.muhabirId === k.id || p.hazirlayanId === k.id || ozelDuzenler(k));

/* --- Takipler --- */

/** Takibi muhabir kendisi girer: izlediği konu onun sahası. */
/*
 * Gerçek kipte kayıttan yalnız kendi parçasını gören kişi: dış muhabir ve
 * yönetici onayı bekleyen kayıt. Firestore kuralı aynı ölçüyü kişi
 * kaydının metninden okuyor (depo/fark.ts → kisitliJson).
 */
/*
 * Gündem takibi tam yöneticinin; paylaştığı birim (alt birimleriyle) ve kişiler de görür.
 * Kısıtlı kişi (muhabir) görmez: kapı da onu geri çevirir.
 */
export const gundemGorebilir = (d: Durum | null | undefined, k: Kisi | undefined): boolean => {
  if (!k) return false;
  if (k.hesapYoneticisi) return true;
  const p = d?.gundemPaylasim;
  if (!p || kisitliKisi(k)) return false;
  return p.kisiler.includes(k.id) || p.birimler.some((b) => altindaMi(k.birim, b));
};

export const kisitliKisi = (k: Kisi): boolean =>
  k.birim === "muhabir" || !!k.kontrolBekliyor;

/*
 * Kişinin masası (Program, Ekonomi, Spor): menüsü ve ana sayfası masanın
 * sayfası. Tam yönetici ve kademedeki müdür (izinlerde "yonetim") geniş menüde.
 */
export const masaBirimi = (k: Kisi): MasaBirimi | undefined => {
  if (k.hesapYoneticisi || kisitliKisi(k)) return undefined;
  const b = izinBirimi(k.birim);
  return b === "program" || b === "ekonomi" || b === "spor" ? (b as MasaBirimi) : undefined;
};
/* Newsdesk'in masa kalıbındaki menüsü ve alt çubuğu: birimi (ya da onun "gibi" çalışan birimi) Newsdesk olan, tam yönetici değil. */
export const newsdeskMasasi = (k: Kisi): boolean => !k.hesapYoneticisi && !kisitliKisi(k) && izinBirimi(k.birim) === "newsdesk";
/* Gelen posta: dış muhabirler (ve onay bekleyen) hariç haber merkezinin herkesi;
   her birim kendi grup adresiyle kendi yazışmalarını görür (worker da aynı kuralla). */
export const postaGorebilir = (k: Kisi | undefined): boolean => !!k && !kisitliKisi(k);
/* Fikra (fikra.ts): Planlama gönderir (öneriyi değerlendiren), tam yönetici de; muhabir yalnız kendine geleni cevaplar. */
export const fikraGonderebilir = (k: Kisi | undefined): boolean => !!k && !k.pasif && !kisitliKisi(k) && (!!k.hesapYoneticisi || yapabilir(k, "oneriDegerlendir"));

export const takipEkleyebilir = (k: Kisi | undefined): boolean =>
  !!k && muhabirEkraniMi(k) && !k.hesapsiz;

/*
 * Dil denetmeni sistemde tek iş görüyor: sırası gelen metni düzeltip
 * göndermek. Ana sayfası, menüsü ve çubukları o işe indirgenmiş sade düzen
 * (muhabirinki gibi); Output'un öbür personeli ve yöneticisi bunun dışında.
 */
/*
 * Muhasebe (News Gathering'in alt birimi): anlaşmaları, aylık dökümü ve
 * ödemeleri görür. Kayıtları gizli (firestore.rules → muhasebeci): yalnız
 * birimin kendisi, tam yönetici, muhasebe hesap yetkisi verilen ve kademedeki
 * müdürler. Kural ve tarayıcı aynı kuralı soruyor (depo/fark.ts → muhasebeOkur).
 */
export const muhasebeGorebilir = (k: Kisi | undefined): boolean => !!k && !kisitliKisi(k) && muhasebeOkur(k);
/* Muhasebe çalışanının ekranı en sade hali (dil denetmeni gibi): ana sayfası Muhasebe, menüde yalnız o ve Ayarlar. */
export const muhasebeciMi = (k: Kisi): boolean => k.birim === "muhasebe" && !k.hesapYoneticisi;
/* Sade ekranlılar: kendi sayfası ve Ayarlar; sekme, kısayol, birim kartı yok. */
export const sadeEkranMi = (k: Kisi): boolean => dilDenetmeniMi(k) || muhasebeciMi(k);
/* Canlı yayının yapıldığını Newsdesk işaretler (kullanıcı); muhasebe onu sayar. */
export const canliSonucIsaretleyebilir = (k: Kisi | undefined): boolean => !!k && (!!k.hesapYoneticisi || izinBirimi(k.birim) === "newsdesk");

/*
 * Pakete tıklayınca önce standart kart (kullanıcı: Special Coverage'daki kart her yerde; düzenleme yayınla
 * ilgili, ayrıntıya kartın kutusundan). Planlamacı ve yönetici için; muhabir ve sade ekranlı (dil
 * denetmeni) doğrudan paketin sayfasına, onların derdi teslim ve metin.
 */
export const paketKartiylaAcar = (k: Kisi): boolean =>
  !muhabirEkraniMi(k) && !sadeEkranMi(k) && (izinBirimi(k.birim) === "planlama" || k.rol === "yonetici" || !!k.hesapYoneticisi);

export const dilDenetmeniMi = (k: Kisi): boolean => k.gorev === "dilDenetmeni" && k.rol !== "yonetici" && !k.hesapYoneticisi;

/** Dil denetmeninin sırası: dil durağındaki, yapabileceği metinler (sayfası ve menü sayısı aynı kuraldan). */
export const dilSirasi = (d: Durum, k: Kisi) => d.paketler.filter((p) => p.durum === "uretimde" && adimTuru(p) === "dil" && adimYapabilir(k, p));

/*
 * Parçalı metinde her parçanın işi sırası geldiği elde: muhabirde yazan
 * (sorumlusu metin durağının sorumlusu), Newsdesk'te kolun sahibi, dil
 * aşamasında Script Editor. Yardımcı birim yok: Newsdesk muhabirin parçasını
 * yazamasın, Script Editor yalnız düzeltip ilerletsin.
 */
export const parcaYapabilir = (k: Kisi | undefined, p: Paket, asama: MetinParcasi["asama"]): boolean => {
  if (!k || p.durum !== "uretimde" || adimTuru(p) !== "metin" || !parcaliMi(p)) return false;
  const d = durakBul(p, p.adim);
  if (asama === "muhabir") return !!d && sorumluMu(k, p, d.sorumlu);
  // Üretim balonunda editoryal kontrolün ve dil denetiminin masası seçiliyor (uretim.ts).
  if (asama === "newsdesk") return sorumluMu(k, p, p.uretim ? { tur: "birim", birim: p.uretim.yol.editoryal } : { tur: "kol" });
  if (asama === "dil") return sorumluMu(k, p, { tur: "birim", birim: p.uretim?.yol.dil ?? "scriptEditor" });
  return false;
};

/*
 * Üretim balonu: onaylı paketin yolunu Planlama (paket değerlendiren) ve tam
 * yönetici belirler; plansız paketi üretime alabilen masa da (bugünkü
 * "Üretime al"ın yerinde). Özel yayın paketi kendi aşamalarıyla, masanın
 * takibindeki paket masanın kararıyla ilerliyor: balona girmez. Üretimdeki
 * paketin yolunu (kalan aşamalar) yalnız Planlama ve tam yönetici değiştirir.
 */
export const uretimYoluBelirleyebilir = (k: Kisi | undefined, p: Paket): boolean =>
  !!k &&
  !kisitliKisi(k) &&
  !eskiOzelPaket(p) &&
  !p.masaTakibi &&
  !p.isaret &&
  ((p.durum === "onaylandi" && (k.hesapYoneticisi || yapabilir(k, "paketDegerlendir") || uretimeAlabilir(k, p))) ||
    (p.durum === "uretimde" && !!p.uretim && (!!k.hesapYoneticisi || yapabilir(k, "paketDegerlendir"))));

/** Gfx'i yolda grafiği yapan masa bitirir; sırası gelince (gfxAcik). */
export const gfxYapabilir = (k: Kisi | undefined, p: Paket): boolean =>
  !!k && !!p.uretim && gfxAcik(p) && sorumluMu(k, p, { tur: "birim", birim: p.uretim.yol.grafik as BirimId });

/** Script Editor'ün sırası: dil aşamasındaki parçalar (yeni yol) ve eski yolda dil durağındaki paketler. */
export const dilParcaSirasi = (d: Durum, k: Kisi): { p: Paket; parca: MetinParcasi }[] =>
  d.paketler.flatMap((p) => (p.parcalar ?? []).filter((x) => x.asama === "dil" && parcaYapabilir(k, p, "dil")).map((parca) => ({ p, parca })));
