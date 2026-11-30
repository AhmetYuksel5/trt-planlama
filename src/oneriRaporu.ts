import { oneriPlanKaydi, oneriPlansizKabul } from "./oneriPlanlari";
import { gunEkle } from "./tarih";
import type { Durum, IcerikTuru, Kanal, Kisi, Oneri } from "./veri";
import { disMuhabirMi, icMuhabirMi } from "./yapi";

/*
 * Haftalık öneri raporu (kullanıcı: her Perşembe 15:00'te, haftanın bütün
 * önerileri, tablolar ve istatistikler, yöneticiler görsün). Rapor ve
 * performans gibi saklanmaz, kayıttan hesaplanır; yalnız bildirimi gitmiş
 * haftalar `Durum.oneriRaporlari`'nda.
 *
 * Hafta: önceki Perşembe 15:00 → bu Perşembe 15:00, İstanbul saati (UTC+3,
 * yaz saati yok). Haftanın kimliği bittiği Perşembe ("YYYY-AA-GG").
 *
 * Kullanıcının kararıyla karar süresi yok (gereksiz); muhabir performansı
 * ayrıntılı; bütün öneriler gönderildiği haliyle en sonda.
 */

const IST = 3 * 3600_000;
const SAAT = 15;

/** İstanbul'daki gün, "YYYY-AA-GG". */
export const istanbulGunu = (z: string | number) => new Date(new Date(z).getTime() + IST).toISOString().slice(0, 10);

/** Haftanın başı ve sonu (ISO, UTC), sonu verilen Perşembe 15:00. */
export const haftaAraligi = (persembe: string) => {
  const bit = new Date(`${persembe}T${String(SAAT).padStart(2, "0")}:00:00+03:00`).toISOString();
  const bas = new Date(new Date(bit).getTime() - 7 * 864e5).toISOString();
  return { bas, bit };
};

/** Saati gelmiş son rapor haftası: bu Perşembe 15:00 geçtiyse bu Perşembe, yoksa bir önceki. */
export const sonRaporHaftasi = (an = Date.now()) => {
  const ist = new Date(an + IST);
  const gun = ist.toISOString().slice(0, 10);
  // getUTCDay: 4 = Perşembe
  const geri = (ist.getUTCDay() - 4 + 7) % 7;
  let p = gunEkle(gun, -geri);
  if (geri === 0 && ist.getUTCHours() < SAAT) p = gunEkle(p, -7);
  return p;
};

/** Son n rapor haftası, yeniden eskiye. */
export const raporHaftalari = (n: number, an = Date.now()) => {
  const son = sonRaporHaftasi(an);
  return Array.from({ length: n }, (_, i) => gunEkle(son, -7 * i));
};

const aralikta = (z: string, a: { bas: string; bit: string }) => z >= a.bas && z < a.bit;

/* Takip satırı öneri değil (muhabirRaporu.ts gibi). */
const sayilir = (o: Oneri) => o.durum !== "takip" && !o.takipTuru;

export const kabulMu = (d: Durum, o: Oneri) => o.durum === "planaEklendi" || !!oneriPlanKaydi(d, o) || oneriPlansizKabul(d, o);

export type Sonuc = "kabul" | "ret" | "ertelendi" | "duzeltme" | "geriCekildi" | "bekliyor";
export const sonucu = (d: Durum, o: Oneri): Sonuc =>
  kabulMu(d, o) ? "kabul" : o.durum === "reddedildi" ? "ret" : o.durum === "sonra" ? "ertelendi" : o.durum === "duzeltme" ? "duzeltme" : o.durum === "geriCekildi" ? "geriCekildi" : "bekliyor";

export type KaynakGrubu = "muhabir" | "talimat" | "ajans" | "resmi" | "medya" | "kurum" | "diger";
export const kaynakGrubu = (o: Oneri): KaynakGrubu =>
  o.talimatVeren ? "talimat" : o.kaynakTuru && o.kaynakTuru !== "muhabir" ? o.kaynakTuru : o.muhabirId ? "muhabir" : "diger";

const paketleri = (d: Durum, o: Oneri) => d.paketler.filter((p) => p.oneriId === o.id || p.id === o.paketId);
const paketeDondu = (d: Durum, o: Oneri) => paketleri(d, o).length > 0;
const tamamlandi = (d: Durum, o: Oneri) => paketleri(d, o).some((p) => !!p.yayinlandi || p.durum === "tamamlandi");

export const raporMuhabirleri = (d: Durum): Kisi[] => d.kisiler.filter((k) => !k.pasif && (disMuhabirMi(k) || icMuhabirMi(k)));

export interface Sayilar {
  gelen: number;
  kabul: number;
  ret: number;
  ertelendi: number;
  duzeltme: number;
  geriCekildi: number;
  bekliyor: number;
  pakete: number;
  tamamlanan: number;
  degerlendirilen: number;
}

const say = (d: Durum, l: Oneri[]): Sayilar => {
  const s: Sayilar = { gelen: l.length, kabul: 0, ret: 0, ertelendi: 0, duzeltme: 0, geriCekildi: 0, bekliyor: 0, pakete: 0, tamamlanan: 0, degerlendirilen: 0 };
  for (const o of l) {
    s[sonucu(d, o)]++;
    if (paketeDondu(d, o)) s.pakete++;
    if (tamamlandi(d, o)) s.tamamlanan++;
    if (!["yeni", "teklif"].includes(o.durum)) s.degerlendirilen++;
  }
  return s;
};

/* Kabul oranı: kabul / (kabul + ret); karar yoksa null (muhabirRaporu.ts ile aynı). */
export const oran = (kabul: number, ret: number) => (kabul + ret ? kabul / (kabul + ret) : null);

export interface MuhabirSatiri {
  kisi: Kisi;
  gonderdi: number;
  onceki: number;
  /** Önceki dört haftanın ortalaması */
  ort4: number;
  kabul: number;
  pakete: number;
  tamamlanan: number;
  ret: number;
  ertelendi: number;
  /** Bu haftanın önerilerinden düzeltmeye gönderilme (tur sayısı) */
  duzeltme: number;
  kabulOrani: number | null;
  kollar: [IcerikTuru, number][];
  kanallar: Kanal[];
  aktifGun: number;
  /** Bu hafta dahil üst üste öneri göndermediği hafta (0: gönderdi) */
  sessizHafta: number;
  oneriler: Oneri[];
}

export interface Dikkat {
  tur: "sessiz" | "dusus" | "duzeltme" | "tekKol" | "hedefGecti" | "kolRet" | "duzeltmeBekliyor";
  sayi: number;
  kisiler?: string[];
  kol?: IcerikTuru;
  oran?: number;
}

export interface OneriRaporu {
  hafta: string;
  bas: string;
  bit: string;
  oneriler: Oneri[];
  bu: Sayilar;
  onceki: Sayilar;
  /** Önceki dört haftanın ortalaması (gelen, kabul, ret) */
  ort4: { gelen: number; kabul: number; ret: number };
  /** Gün gün (Perşembe 15:00'ten), 8 dilim: Per, Cum, Cmt, Paz, Pzt, Sal, Çar, Per (15:00'e kadar) */
  gunler: { gun: string; sayi: number }[];
  kollar: { kol: IcerikTuru; sayi: number; kabul: number; ret: number; pay4: number }[];
  kaynaklar: { kaynak: KaynakGrubu; sayi: number; kabul: number }[];
  kanallar: { kanal: Kanal; sayi: number }[];
  muhabirler: MuhabirSatiri[];
  muhabirSayisi: number;
  gonderenSayisi: number;
  gonderenOnceki: number;
  muhabirOnerisi: Sayilar;
  muhabirOnerisiOnceki: Sayilar;
  epostaPayi: number;
  duzeltmeyeGiden: number;
  duzeltmedenDonen: number;
  dikkat: Dikkat[];
  oneCikanlar: { tur: "enCok" | "enYuksekKabul" | "enCokTamamlanan" | "enCokArtis"; kisi: string; deger: number; onceki?: number }[];
  ret: Oneri[];
  bekleyen: Oneri[];
}

export const oneriRaporu = (d: Durum, hafta: string): OneriRaporu => {
  const { bas, bit } = haftaAraligi(hafta);
  const haftaOnerileri = (p: string) => {
    const a = haftaAraligi(p);
    return d.oneriler.filter((o) => sayilir(o) && aralikta(o.zaman, a));
  };
  const oneriler = haftaOnerileri(hafta).sort((a, b) => a.zaman.localeCompare(b.zaman));
  const oncekiHaftalar = [1, 2, 3, 4].map((i) => haftaOnerileri(gunEkle(hafta, -7 * i)));
  const bu = say(d, oneriler);
  const onceki = say(d, oncekiHaftalar[0]);
  const dort = oncekiHaftalar.map((l) => say(d, l));
  const ort = (f: (s: Sayilar) => number) => dort.reduce((t, s) => t + f(s), 0) / 4;

  const gunler = Array.from({ length: 8 }, (_, i) => ({ gun: gunEkle(gunEkle(hafta, -7), i), sayi: 0 }));
  for (const o of oneriler) {
    const g = gunler.find((x) => x.gun === istanbulGunu(o.zaman));
    if (g) g.sayi++;
  }

  const dortHaftaTum = oncekiHaftalar.flat();
  const kolSet = [...new Set(oneriler.map((o) => o.tur))];
  const kollar = kolSet
    .map((kol) => {
      const l = oneriler.filter((o) => o.tur === kol);
      const s = say(d, l);
      return { kol, sayi: l.length, kabul: s.kabul, ret: s.ret, pay4: dortHaftaTum.length ? dortHaftaTum.filter((o) => o.tur === kol).length / dortHaftaTum.length : 0 };
    })
    .sort((a, b) => b.sayi - a.sayi);
  const kaynakSet = [...new Set(oneriler.map(kaynakGrubu))];
  const kaynaklar = kaynakSet
    .map((kaynak) => {
      const l = oneriler.filter((o) => kaynakGrubu(o) === kaynak);
      return { kaynak, sayi: l.length, kabul: say(d, l).kabul };
    })
    .sort((a, b) => b.sayi - a.sayi);
  const kanallar = [...new Set(oneriler.map((o) => o.kanal))].map((kanal) => ({ kanal, sayi: oneriler.filter((o) => o.kanal === kanal).length })).sort((a, b) => b.sayi - a.sayi);

  // Düzeltme turları: hareket kaydından (sınırlı ama bir haftaya yeter).
  const duzeltmeTuru = new Map<string, number>();
  for (const h of d.hareketler) if (h.tip === "oneriDuzeltmeIstendi" && h.oneriId && aralikta(h.zaman, { bas, bit })) duzeltmeTuru.set(h.oneriId, (duzeltmeTuru.get(h.oneriId) ?? 0) + 1);
  const yenidenGelen = new Set(d.hareketler.filter((h) => h.tip === "oneriYenidenGonderildi" && h.oneriId && aralikta(h.zaman, { bas, bit })).map((h) => h.oneriId!));

  const muhabirKisileri = raporMuhabirleri(d);
  const sessizlik = (id: string) => {
    let n = 0;
    for (let i = 0; i < 12; i++) {
      const l = i === 0 ? oneriler : i <= 4 ? oncekiHaftalar[i - 1] : haftaOnerileri(gunEkle(hafta, -7 * i));
      if (l.some((o) => o.muhabirId === id && kaynakGrubu(o) === "muhabir")) break;
      n++;
    }
    return n;
  };
  const muhabirin = (l: Oneri[], id: string) => l.filter((o) => o.muhabirId === id && kaynakGrubu(o) === "muhabir");
  const muhabirler: MuhabirSatiri[] = muhabirKisileri
    .map((kisi) => {
      const l = muhabirin(oneriler, kisi.id);
      const s = say(d, l);
      const kolSay = new Map<IcerikTuru, number>();
      for (const o of l) kolSay.set(o.tur, (kolSay.get(o.tur) ?? 0) + 1);
      return {
        kisi,
        gonderdi: l.length,
        onceki: muhabirin(oncekiHaftalar[0], kisi.id).length,
        ort4: oncekiHaftalar.reduce((t, h) => t + muhabirin(h, kisi.id).length, 0) / 4,
        kabul: s.kabul,
        pakete: s.pakete,
        tamamlanan: s.tamamlanan,
        ret: s.ret,
        ertelendi: s.ertelendi,
        duzeltme: l.reduce((t, o) => t + (duzeltmeTuru.get(o.id) ?? 0), 0),
        kabulOrani: oran(s.kabul, s.ret),
        kollar: [...kolSay.entries()].sort((a, b) => b[1] - a[1]),
        kanallar: [...new Set(l.map((o) => o.kanal))],
        aktifGun: new Set(l.map((o) => istanbulGunu(o.zaman))).size,
        sessizHafta: l.length ? 0 : sessizlik(kisi.id),
        oneriler: l,
      };
    })
    .sort((a, b) => b.gonderdi - a.gonderdi || b.kabul - a.kabul);

  const muhabirOnerileri = oneriler.filter((o) => kaynakGrubu(o) === "muhabir");
  const gonderen = muhabirler.filter((m) => m.gonderdi > 0);

  // Dikkat gerektirenler
  const dikkat: Dikkat[] = [];
  const sessiz = muhabirler.filter((m) => m.gonderdi === 0).sort((a, b) => b.sessizHafta - a.sessizHafta);
  if (sessiz.length) dikkat.push({ tur: "sessiz", sayi: sessiz.length, kisiler: sessiz.map((m) => m.kisi.id) });
  const dusus = muhabirler.filter((m) => m.ort4 >= 2 && m.gonderdi <= m.ort4 / 2);
  if (dusus.length) dikkat.push({ tur: "dusus", sayi: dusus.length, kisiler: dusus.map((m) => m.kisi.id) });
  const sikDuzeltme = muhabirler.filter((m) => m.duzeltme >= 2);
  if (sikDuzeltme.length) dikkat.push({ tur: "duzeltme", sayi: sikDuzeltme.length, kisiler: sikDuzeltme.map((m) => m.kisi.id) });
  const bugunIst = istanbulGunu(Date.now());
  const hedefGecti = oneriler.filter((o) => sonucu(d, o) === "bekliyor" && !!o.hedefTarih && o.hedefTarih < bugunIst);
  if (hedefGecti.length) dikkat.push({ tur: "hedefGecti", sayi: hedefGecti.length });
  const duzeltmeBekliyor = oneriler.filter((o) => o.durum === "duzeltme");
  if (duzeltmeBekliyor.length) dikkat.push({ tur: "duzeltmeBekliyor", sayi: duzeltmeBekliyor.length });
  const genelRet = oran(bu.ret, bu.kabul) ?? 0;
  for (const k of kollar) {
    const r = oran(k.ret, k.kabul);
    if (r !== null && k.ret >= 3 && r >= Math.max(0.4, genelRet * 1.5)) dikkat.push({ tur: "kolRet", sayi: k.ret, kol: k.kol, oran: r });
  }
  const tekKol = gonderen.filter((m) => m.gonderdi >= 3 && m.kollar.length === 1);
  if (tekKol.length) dikkat.push({ tur: "tekKol", sayi: tekKol.length, kisiler: tekKol.map((m) => m.kisi.id) });

  const oneCikanlar: OneriRaporu["oneCikanlar"] = [];
  const enCok = gonderen[0];
  if (enCok) oneCikanlar.push({ tur: "enCok", kisi: enCok.kisi.id, deger: enCok.gonderdi });
  const yuksek = gonderen.filter((m) => m.gonderdi >= 3 && m.kabulOrani !== null).sort((a, b) => b.kabulOrani! - a.kabulOrani!)[0];
  if (yuksek) oneCikanlar.push({ tur: "enYuksekKabul", kisi: yuksek.kisi.id, deger: yuksek.kabulOrani! });
  const tamam = [...gonderen].sort((a, b) => b.tamamlanan - a.tamamlanan)[0];
  if (tamam?.tamamlanan) oneCikanlar.push({ tur: "enCokTamamlanan", kisi: tamam.kisi.id, deger: tamam.tamamlanan });
  const artis = [...gonderen].sort((a, b) => b.gonderdi - b.ort4 - (a.gonderdi - a.ort4))[0];
  if (artis && artis.gonderdi - artis.ort4 >= 2) oneCikanlar.push({ tur: "enCokArtis", kisi: artis.kisi.id, deger: artis.gonderdi, onceki: artis.ort4 });

  return {
    hafta,
    bas,
    bit,
    oneriler,
    bu,
    onceki,
    ort4: { gelen: ort((s) => s.gelen), kabul: ort((s) => s.kabul), ret: ort((s) => s.ret) },
    gunler,
    kollar,
    kaynaklar,
    kanallar,
    muhabirler,
    muhabirSayisi: muhabirKisileri.length,
    gonderenSayisi: gonderen.length,
    gonderenOnceki: muhabirler.filter((m) => m.onceki > 0).length,
    muhabirOnerisi: say(d, muhabirOnerileri),
    muhabirOnerisiOnceki: say(d, oncekiHaftalar[0].filter((o) => kaynakGrubu(o) === "muhabir")),
    epostaPayi: muhabirOnerileri.length ? muhabirOnerileri.filter((o) => o.kanal === "eposta").length / muhabirOnerileri.length : 0,
    duzeltmeyeGiden: duzeltmeTuru.size,
    duzeltmedenDonen: [...duzeltmeTuru.keys()].filter((id) => yenidenGelen.has(id)).length,
    dikkat,
    oneCikanlar,
    ret: oneriler.filter((o) => sonucu(d, o) === "ret"),
    bekleyen: oneriler.filter((o) => ["bekliyor", "duzeltme"].includes(sonucu(d, o))),
  };
};

/** Raporu alacak yöneticiler: yönetici kapsamı olan ya da tam yönetici (kapsam yetki.ts'te; döngü olmasın diye burada verilir). */
export const raporAlicilari = (d: Durum, kapsamVar: (k: Kisi) => boolean) =>
  d.kisiler.filter((k) => !k.pasif && !k.hesapsiz && k.birim !== "muhabir" && (!!k.hesapYoneticisi || kapsamVar(k))).map((k) => k.id);
