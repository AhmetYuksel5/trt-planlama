import { vurguYaz, type MetinVurgusu } from "./metinVurgu";
import { bagsizMuhabirler, baslikGelismeleri, dosyaBos, dosyaGelismeleri, programKat, programTemiz, teamAnahtari, teamKat, type BagTuru } from "./planBag";
import { youtubeMu } from "./vitrin";
import { ciktiDili } from "./ornekDili";
import { parcaTuru } from "./paketMetni";
import { kisiyeBildir, mesajBildir, oneriBildir, telefonTercihiniKapiyaYaz, type KisiOlayi } from "./bildirim";
import { HAFIZA_BOY, HAFIZA_EN_COK, hafizaMetni } from "./asistanHafizasi";
import { telefonTercihi, type BildirimKanali, type TercihOlayi } from "./bildirimTercihi";
import { girisAdi, postaAdresi } from "./girisKodu";
import { SECIM_ONEKI, secimIsle, staffingEkibi, staffingOrnegi, staffingPostasi, staffingSecimAnahtari } from "./staffing";
import { adiylaBaslik } from "./baslikSecimi";
import { kayipBasliklar, kayipMuhabirleri, type KayipGrup } from "./kayipKayitlar";
import { turet } from "./turet";
import { adimAdi, adimTuru, paketAkisi, parcaliMi, parcalarHazir, akisDamgasi, durakSahibi, geriHedefi, kolSahibi, ilkAdim, paketSahibi, sonrakiAdim, hazirSecilebilir, baskaPlandaHazir, asamaListesi, sadeAkis, type UretimAdimi } from "./akis";
import { ORNEK_PLANLAMA_ADRESI, bosYanitMi, postaMetniSadelestir, cagriKonulari, cagriyiBul, etiketBul, gondereniBul, postaKonuCekirdegi, yanittanOneriTaslagi, yeniMetin, type GelenEposta } from "./eposta";
import { konuAnahtari, konuBasligi, konuKatilimcisi, mesajAlicilari, type MesajKonusu } from "./mesajlasma";
import { imlaKimligi, sozcukDegistir, type ImlaOnerisi } from "./imla";
import { dosyaMasasi } from "./masaDosyasi";
import { dosyaGorevPaketleri, gorevAsilGelismesi, gorevliMuhabirYeri } from "./haftaMasa";
import { gundemde, kararAlir, gunsuzHaberler, kalemKesin, stokKararBekleyenler, stokPlanDurumu, planlamaciEksikleri, planlamaciMasaIsi, haftaGunleri, isDogurur, kalemIcerigiVar, paketDogurur, paketIsi, haftaSonu, kalemAdi, kalemKilitli, kararBekleyenler, kendiligindenKarar, nextDayeGider, teslimGunuSorulur, kalemTeslimGunu, topluKabulAdaylari, kalemPaketli, gelismeKalemi, kalemMuhabiri, kalemOneriId, kalemPaketBekler } from "./haftalik";
import { GERCEK, sunucuyaEsitMi } from "./kip";
import { ajandaBirlestir, ajandaListesi } from "./ajanda";
import { izlemede } from "./izleme";
import { kapanisBul, kapanisKimligi, muhabirIsleri, ay as muhasebeAyi, type AnlasmaSatiri } from "./muhasebe";
import { ILK_TABAN_SAAT, budanmis, gorunenPostalar, okunduYap, okunmadiYap, outlookOkunmamisYaz, type PostaOkuma } from "./postaOkuma";
import type { MuhabirTaslagi } from "./iceAktar";
import { bosAlan } from "./epostaEslestir";
import { farkCikar, geriUygula, geriyeEkle, ileriAdimiAl, ileriyeEkle, sessizce, sonAdimiAl } from "./geriAl";
import { arSade, planTaslagi, type PlanTaslagi } from "./planAktar";
import { PROGRAM_GOREV_SABLONU, SABIT_SABLONLAR, VARSAYILAN_SABLONLAR, sablonlar } from "./geriBildirim";
import { PLAN_GONDER_SABLONU, VARSAYILAN_PLAN_GONDER, type PlanGonderTuru } from "./planGonder";
import { VARSAYILAN_OZEL_GOREV, VARSAYILAN_STOK_GOREV, VARSAYILAN_TAKDIR } from "./takdir";
import { anaVideoSec, ayniIsinSlugu, ayriPaket, postadakiMukaddimeler, postadakiVideolar, postaninPaketi, postaParcalari, slugAyikla, slugGunu, postaTaramaAcik, videoBaglantisininPaketi, postaVideoEslesmesi, postaVideoIncele, videoBaglantilari, type PostaVideoEslesmesi, type PostaVideoNedeni } from "./postaVideo";
import { transferCoz } from "./transfer";
import { metin, yaz, type Yazi } from "./dil";
import { muhabirEkraniMi, birimAdiDilde, izinBirimi, birimeUygunUnvan, ayniYapi, grupMu, icMuhabirMi, kademeHedefi, birimUnvanlari, birimdenUnvanCikar, birimeUnvanEkle, disMuhabirMi, ekipGorevleri, guncelYapi, tamamla, muhabirYerUnvani, otomatikMuhabirUnvaniMi, sehirMuhabirUnvaniId, unvanListesi, unvandanRol, unvanYoneticiMi, yerUnvaniUygula, varsayilanYapi, type Yapi } from "./yapi";
import { KISAYOL_EN_COK, kisayolGorebilir } from "./kisayol";
import { BOLME_EN_COK, ORTAM_EN_COK, bolmeyeGirer, kisininOrtamlari, varsayilanDuzen, yolTemizle } from "./ortam";
import { TAKVIM_KAYNAGI } from "./takvim";
import { temizle, type TemizlikSecimi } from "./temizlik";
import { bitmisMi } from "./bitmisPaket";
import { hatirlatilacaklar } from "./sonucHatirlatma";
import { fikraBitisi, fikraEngeli, fikraSilinir, fikraTelefonSaati, type FikraSuresi } from "./fikra";
import { planCiftleriniBirlestir } from "./planCiftleri";
import { TBC, kisiAr, satir, sehirAdi, sehirAr, sehirListesi, sehirUlkesi } from "./etiketler";
import { gecisOnizlemesi, gecisUygula } from "./gecis";
import { kayipPlanlar } from "./kayipPlanlar";
import { teklifHaftasi } from "./stokTablosu";
import { plansizHaberGorevi } from "./plansizGorev";
import { oneriYapildi, DEVREDEN_DURUMLAR, oneriBekleyenGorevPaketi, oneriPlanKaydi, baglanabilirKayitlar, acikGundemde, oneriArsivde, oneriGeriHedefleri, oneriHaftada, oneriPaketBasligi, oneriPlanaGore, oneriSonGunu, oneriSonrakiGunu, oneriYeri, TAKIP_SILME_GUNU, takibinOnerisi, plandanDonmus, ayniIcerik, oneriIcerigi, type OneriGeriHedefi } from "./oneriPlanlari";
import { donemAnahtari, gorevListesi, isListesi } from "./gorevler";
import { kullanimIziKur, type KullanimCihazi, type KullanimKanali } from "./kullanim";
import { bugun, gecerliGun, girdidenIso, gunEkle, gunFarki, haftaBasi, saatCoz, simdi, yerelGirdi, yerelGun, zaman } from "./tarih";
import { demoHaberleri, type Haber } from "./gundem";
import { KURAL_SURUMU, adayTemizligi, haberAdaylari, yeniAdaylar } from "./takvimBotu";
import { ozelGunPlanDisi, ozelGunPlani, ozelGunProgrami, ozelOnayli, ozelPaketAsamasi, yayinGunleri } from "./ozel";
import { dahaTamAd, kartLatinAdi } from "./postaKisileri";
import { olayAyi, olayBaglantilari, olayHareketleri, olayKalemGunleri, olaydanKalem, olaydanOzele, AYLIK_ALANLAR, alanAyni, alaniAl, haricSuz, uclu, type AylikAlan, type AylikParca, type OlayKalemi } from "./aylik";
import { dmAnahtari, dmYazabilir } from "./dogrudanMesaj";
import { yeniAnilanlar } from "./bahsetme";
import {
  ORTAM_DUZENLERI,
  ULKE_BOLGESI,
  cagriTuru,
  faaliyetBul,
  getir,
  haftaBul,
  kaydet,
  kimlik,
  kisiBul,
  yeniKisi,
  SISTEM,
  oncekiPlan,
  oneriBul,
  paketBul,
  planBul,
  type Birim,
  type EkipGoreviId,
  type BirimId,
  type GorevId,
  type Mesaj,
  type DogrudanMesaj,
  type MesajTepkisi,
  type YzGorus,
  type PlanAdi,
  type BolmeEkseni,
  type CanliYayin,
  type AylikPlan,
  type AylikOlay,
  type Durum,
  type EkipUyesi,
  type Faaliyet,
  type FaaliyetBaglantisi,
  type Oncelik,
  type Ortam,
  type OrtamDuzeni,
  type FaaliyetDurum,
  type Potansiyel,
  type GeriBildirimSablonu,
  type Gelisme,
  type Gorevlendirme,
  type HareketTuru,
  type GorevTanimi,
  type Is,
  type IsDurumu,
  type Hareket,
  type IcerikTuru,
  type Bicim,
  type Cagri,
  type CagriTuru,
  type HaftalikKalem,
  type HaftaCanli,
  type HaftaNafize,
  type HaftaDosyasi,
  type RotaProgrami,
  type StaffingSecimi,
  type ProgramSatiri,
  type HaftalikPlan,
  type Kanal,
  type KaynakTuru,
  type Karar,
  type RetNedeni,
  type HesapYetkisi,
  type Kisi,
  type Rol,
  type NextDayPlan,
  type SerbestBelge,
  type PlanNafize,
  type NafizeSunucusu,
  type NafizeKonugu,
  nafizeSunuculari,
  nafizeKonuklari,
  type Oneri,
  type SahaTalebi,
  type OneriGorseli,
  GORSEL_SINIRI,
  type MasaSorusu,
  type ToplantiNotu,
  type AsamaNotu,
  type OneriGorunumu,
  type Paket,
  type YapilmamaNedeni,
  type MetinParcasi,
  type Masraf,
  type ParcaTuru,
  type OzelYayin,
  type OzelEkipGorevi,
  type OzelSunucu,
  type OzelMalzeme,
  OZEL_MALZEMELERI,
  type OzelIz,
  type OzelDurum,
  type TalimatAdimi,
  type TalimatBagi,
  type Konuk,
  type OzelMadde,
  type OzelPaketOnerisi,
  type PlanBasligi,
  type Bahsetme,
  type Fikra,
  type FikraCevabi,
  type PlanDurum,
  type PlanMuhabiri,
  type Sehir,
  type TakipTuru,
  type Ulke,
  type PostaMesaji,
  type Yanit,
  type YanitDurum,
  paketBicimi,
  baslikBul,
  gelismeMuhabirleri,
  type GelismeMuhabiri,
  type TeamUyesi,
  TAKIP_BICIMI,
  oneriSinirIcinde,
  oneriEnAzIcinde,
  baglantiAyikla,
  BAGLANTI_SINIRI,
  MASRAF_TURLERI,
  ONERI_SINIRI,
  MASA_KOLLARI,
  masaPaketi,
  type OneriBicimi,
  type GundemKaynagi,
  type GundemNotu,
  type AjandaKaydi,
  type SepetParcasi,
  type MuhasebeAnlasmasi,
  type MuhasebeKapanisi,
  type MuhasebeTanimi,
  eskiOzelPaket,
  ozelIcerikMi,
} from "./veri";
import { serbestBelgeBul, serbestBelgeKimligi, serbestVarlikKimligi } from "./serbestBelge";
import type { Islem as SerbestIslem } from "./serbestBag";
import type { HaftaIslemi } from "./serbestHaftaBag";
import { newsdeskteMi,
  adimYapabilir,
  parcaYapabilir,
  uretimYoluBelirleyebilir,
  gfxYapabilir,
  haftalikDuzenler,
  hesapYetkisi,
  epostaDegistirebilir,
  geriBildirimGonderebilir,
  geriBildirimSablonuDuzenler,
  planGonderebilir,
  tamamlamaGeriAlabilir,
  yalnizPlanlama,
  kararVerebilir,
  mudahaleEdebilir,
  muhabireOneriGonderebilir,
  oneriDuzeltmeyeGider,
  arsivdenCikarabilir,
  oneriSatiriEkleyebilir,
  oneriBirlestirebilir,
  geriAlabilir,
  oneriSilebilir,
  baskaMuhabireVerebilir,
  paketIsaretleyebilir,
  uretimdeErteleyebilir,
  uretimdeYapilmadiDiyebilir,
  paketIsaretOnaylayabilir,
  uretimiKapatabilir,
  oneriGeriCekebilir,
  oneriMuhabirAtanabilir,
  teklifKarariVerebilir,
  teklifKabulEdebilir,
  oneriYenidenGonderebilir,
  paketGorebilir,
  planIcerikDuzenler,
  hareketDuzenleyebilir,
  paketPlandanKaldirilir,
  paketSilinebilir,
  planOperasyonDuzenler,
  paketKararVerebilir,
  paketTbcDegisebilir,
  paketIptalEdilebilir,
  paketTeslimSaatiDegisebilir,
  paketMuhabirAtayabilir,
  paketStogaDonebilir,
  newsdeskReddedebilir,
  newsdeskReddiGeriAlabilir,
  newsdeskGorusYazabilir,
  profilDuzenler,
  sayfaGorebilir,
  oneriGonderebilir,
  takipEkleyebilir,
  fikraGonderebilir,
  talimatVerebilir,
  yapabilir,
  yapiDuzenleyebilir,
  kayitTemizleyebilir,
  gorevleriDuzenler,
  isDegistirebilir,
  isEkleyebilir,
  isAlabilir,
  isVerilebilecekBirimler,
  oneriDuzenleyebilir,
  sahaGuncellemeIsteyebilir,
  sahaPaketiDuzenleyebilir,
  yzGorusuGorur,
  kararNotuYazabilir,
  toplantiNotuGorur,
  asamaNotuGorur,
  paketTamamlayabilir,
  planAdimiYapabilir,
  ozelDuzenler,
  ozelSilebilir,
  ozelPaketDagitabilir,
  ozelPaketTeslimEdebilir,
  gundemGorebilir,
  kisitliKisi,
  yapilmisPaketEkleyebilir,
  yayinHazirligiYapabilir,
  teknikIadeEdebilir,
  muhasebeGorebilir,
  canliSonucIsaretleyebilir,
  paketGorevVerebilir,
  gorevTarihiUygun,
  ileriGorevVerebilir,
  gorevTalebiVerebilir,
  gorevTalebiKarariVerebilir,
  gorevTalebiGeriCekebilir,
  masayaSorabilir,
  oneriSonrakiGuneAlinabilir,
  masaYanitlar,
  oneriGorevlendirebilir,
  oneriDogrudanGorevlendirebilir,
  programDuzenler,
  icerikAktarabilir,
  masrafGirebilir,
  masrafOnaylayabilir,
  postaGorebilir,
  teslimGunuBelirleyebilir,
  masaBirimi,
  masaOneriGonderebilir,
  stokGeriAlabilir,
} from "./yetki";
import { kapsam as yoneticiKapsami } from "./yetki";
import { raporAlicilari, sonRaporHaftasi } from "./oneriRaporu";
import { SORU_MASALARI, SORULABILIR_DURUM, acikSoru, kabulSoru } from "./masaSorusu";
import { programGunuMu } from "./programMasasi";
import { ADIM_ROLU, hareketlerdenKunye, kunyeYaz } from "./kunye";
import { baskasiUstlendi, parcaDevralabilir } from "./parcaUstlenme";
import { URETIM_ASAMALARI, VARSAYILAN_URETIM_SABLONLARI, uretimAkisi, gecenAsamalar, gorevVerilmis, ilkDurak, yeniDurak, gfxAcik, gfxBekliyor, parcaDilSonrasi, parcaIlkAsama, type UretimParcalari, type UretimSablonu, type UretimYolHaritasi, type UretimYolu } from "./uretim";
import { acilacakSahaPaketleri, gunlukTutar, sahaGorevlendirmesi, sahaIsAlanlari, sahaIsleri, sahaPaketiYaz, sahaTemiz, type SahaPaketMetni } from "./saha";
import type { SahaPaketi } from "./veri";
import { planCanliSirasi, yerineTasi } from "./beklenenSira";
import { ayaDuser, aylikKarsiligi, yillikOlaydanAylik } from "./yillik";
import { adimHali, adimKoyabilir, adimSilebilir, ayniBag, talimatAdimlari, hatirlatmalar, talimatSorumlulari, talimatSorumlusuMu, varsayilanSorumlular } from "./talimat";
import type { YillikOlay, YillikPlan } from "./veri";

/**
 * Eylemler: kaydı değiştiren her şey buradan geçiyor.
 *
 * Her eylem önce yetkiyi yeniden soruyor (düğme gizli olsa bile eski bir
 * sekmeden gelen istek geri dönsün), sonra kaydı değiştirip hareket
 * geçmişine yazıyor. Hareketin `veri.sahip` alanı işin kimin önüne
 * düştüğünü tutuyor; bildirimler oradan çıkıyor. Yetkisi olmayan çağrı
 * sessizce hiçbir şey yapmıyor ve false dönüyor.
 */

const EN_COK_HAREKET = 2000;

/** `id` verilirse o: aynı işi aynı anda yapan iki tarayıcı (sistemin planı) aynı hareketi yazsın, çift kayıt doğmasın. */
const hareketYaz = (d: Durum, h: Omit<Hareket, "id" | "zaman">, id?: string): Durum => ({
  ...d,
  hareketler: [{ id: id ?? kimlik("h"), zaman: simdi(), ...h }, ...d.hareketler.filter((x) => !id || x.id !== id)].slice(0, EN_COK_HAREKET),
});

/*
 * Sistemin açtığı günün planının kimliği tarihten: gün dönünce açık duran
 * her tarayıcı yarının planını yokluyor ve gerçek kipte öbürünün açtığı
 * plan ona geç ulaşıyor. Rastgele kimlikle her biri ayrı plan açıyordu
 * (aynı güne birden çok plan); kimlik aynı olunca aynı belgeyi yazıyorlar.
 * Planın içindeki kayıtların kimliği de kaynağından türüyor, yoksa aynı
 * plana iki kopya içerik düşerdi.
 */
export const gunPlaniKimligi = (tarih: string) => `nd-${tarih}`;


const planGuncelle = (d: Durum, id: string, f: (p: NextDayPlan) => NextDayPlan): Durum => ({
  ...d,
  planlar: d.planlar.map((p) => (p.id === id ? f(p) : p)),
});

const paketGuncelle = (d: Durum, id: string, f: (p: Paket) => Paket): Durum => ({
  ...d,
  paketler: d.paketler.map((p) => (p.id === id ? { ...f(p), guncelleme: simdi() } : p)),
});

const yeniKod = (d: Durum): [string, Durum] => {
  const sayac = d.sayac + 1;
  return [`TRT-AR-${new Date().getFullYear()}-${String(sayac).padStart(4, "0")}`, { ...d, sayac }];
};

/* --- Öneri çağrısı ve öneriler --- */

/*
 * Çağrı kaydı: gönderim planlamacının kendi e-postasından (Outlook taslağı
 * ya da telefon), uygulama göndermiyor. Kayıt muhabir ekranına açık çağrı
 * düşürüyor ve gelen yanıtların eşleşeceği etiketi ve BCC listesini tutuyor.
 */
/*
 * Çağrı listesi (kullanıcı: muhabirlere giden çağrının BCC'si programdan
 * güncellenebilsin): listeden çıkarılan muhabirler kalıcı, elle çağrının
 * varsayılanı ve otomatik çağrı bundan. İzin ve pasiflik ayrıca düşer.
 */
export const cagriListesiKaydet = (ben: Kisi, disi: string[]) => {
  if (!yapabilir(ben, "cagriHazirla")) return false;
  const d = getir();
  const muh = new Set(d.kisiler.filter((k) => k.birim === "muhabir").map((k) => k.id));
  const yeni = [...new Set(disi)].filter((id) => muh.has(id)).sort();
  if (JSON.stringify(yeni) === JSON.stringify([...(d.cagriDisi ?? [])].sort())) return true;
  return kaydet({ ...d, cagriDisi: yeni.length ? yeni : undefined }) !== false;
};

export const cagriKaydet = (
  ben: Kisi,
  g: { tur: CagriTuru; tarih: string; metin: string; sonSaat: string; kime: string; bcc: string[]; etiket: string },
) => {
  if (!yapabilir(ben, "cagriHazirla") || !g.kime.trim()) return false;
  let d = getir();
  /* Aynı plan için ikinci kez açılırsa yeni çağrı değil güncelleme: yanıtlar tek etikete bağlanıyor. */
  const var_ = d.cagrilar.find((c) => c.etiket === g.etiket);
  if (var_) {
    kaydet({ ...d, cagrilar: d.cagrilar.map((c) => (c.id === var_.id ? { ...c, ...g } : c)) });
    return true;
  }
  const id = kimlik("c");
  d = { ...d, cagrilar: [{ id, olusturan: ben.id, zaman: simdi(), ...g }, ...d.cagrilar] };
  const haftaId = g.tur === "haftalik" ? d.haftalik.find((h) => h.baslangic === g.tarih)?.id : undefined;
  kaydet(
    hareketYaz(d, {
      kisiId: ben.id,
      tip: "cagriHazirlandi",
      haftaId,
      veri: { tarih: g.tarih, sahip: "muhabir", ...(g.tur === "haftalik" ? { hafta: "1" } : {}) },
    }),
  );
  return true;
};


/* Çağrının altına gönderilen hatırlatma (haftalik/Cagri.tsx → HatirlatmaPenceresi): kim, ne zaman, kaç muhabire. */
export const cagriHatirlatildi = (ben: Kisi, cagriId: string, alici: number) => {
  if (!yapabilir(ben, "cagriHazirla")) return false;
  const d = getir();
  if (!d.cagrilar.some((c) => c.id === cagriId)) return false;
  kaydet({ ...d, cagrilar: d.cagrilar.map((c) => (c.id === cagriId ? { ...c, hatirlatmalar: [...(c.hatirlatmalar ?? []), { kisiId: ben.id, zaman: simdi(), alici }] } : c)) });
  return true;
};

/*
 * Kapının otomatik gönderdiği çağrılar (src/otoCagri.ts) kayda burada girer:
 * uygulamayı ilk açan planlamacının tarayıcısı yazar, postaları çekmeden önce
 * de; yanıt ND-/HP- etiketiyle bu kayda bağlanıyor. Kimlik etiketten: iki
 * tarayıcı aynı anda yazarsa aynı belgeyi yazsın, çağrı çoğalmasın.
 */
export const otoCagrilariKaydet = (
  ben: Kisi,
  kayitlar: { etiket: string; tur: CagriTuru; tarih: string; zaman: string; uid: string; kime: string; bccIdler: string[]; metin: string; sonSaat: string; tamam: boolean }[],
) => {
  if (!yapabilir(ben, "cagriHazirla")) return 0;
  let d = getir();
  const yeni = kayitlar.filter((k) => k.tamam && k.etiket && !d.cagrilar.some((c) => c.etiket === k.etiket));
  if (!yeni.length) return 0;
  for (const k of yeni) {
    const olusturan = d.kisiler.some((x) => x.id === k.uid) ? k.uid : ben.id;
    d = { ...d, cagrilar: [{ id: `oc-${k.etiket}`, tur: k.tur, tarih: k.tarih, metin: k.metin, sonSaat: k.sonSaat, kime: k.kime, bcc: k.bccIdler, etiket: k.etiket, olusturan, zaman: k.zaman }, ...d.cagrilar] };
    const haftaId = k.tur === "haftalik" ? d.haftalik.find((h) => h.baslangic === k.tarih)?.id : undefined;
    d = hareketYaz(d, { kisiId: olusturan, tip: "cagriHazirlandi", haftaId, veri: { tarih: k.tarih, sahip: "muhabir", ...(k.tur === "haftalik" ? { hafta: "1" } : {}) } });
  }
  kaydet(d);
  return yeni.length;
};

export interface OneriGirdisi {
  /** Muhabir adına girilende muhabir; muhabir dışı kaynakta boş, kaynakTuru dolu. */
  muhabirId?: string;
  /** Planlama'nın olay önerisi: muhabir sonra atanacak, kaynak da yok (oneriMuhabirAta). */
  muhabirSonra?: boolean;
  /** Planlama'nın kendi önerisi: muhabir yalnız yapacak kişi, öneri ona teklif (muhabire öneri gibi). */
  planlama?: boolean;
  kaynakTuru?: KaynakTuru;
  kaynakAdi?: string;
  ulke: Ulke;
  haberBasligi: string;
  gelisme: string;
  paketBasligi?: string;
  islemeFikri?: string;
  gorselIsleme?: string;
  teslimTahmini?: string;
  ekMasraf?: string;
  gorseller?: OneriGorseli[];
  programId?: string;
  masraflar?: OneriMasrafGirdisi[];
  baglantilar?: string[];
  programAdaylari?: string[];
  tur: IcerikTuru;
  bicim?: OneriBicimi;
  /** "Takip" türünde muhabirin takibine giden tür; boşsa "diğer". */
  takipTuru?: TakipTuru;
  sahaGerekli: boolean;
  /** Saha görevi: mekan, uzaklık, tarihler, en az dört paket (saha.ts); verilip geçersizse öneri gönderilmez. */
  saha?: SahaTalebi;
  kanal: Kanal;
  /** Biri dolu: önerinin günü (muhabirin formu, Next Day ekranı) ya da haftalık ekrandan girilende haftanın Cumartesi'si. */
  hedefTarih?: string;
  /** Çok günlü etkinlikte son gün (hedefTarih'ten sonra); boşsa tek gün. */
  bitisTarih?: string;
  hafta?: string;
  /** Haftalık öneride muhabirin haberi yapacağı gün (haftanın içinde); boşsa zamana bağlı değil. */
  haftaGunu?: string;
}


/* Formdaki masraf kalemi: kimlik ve kişi kayıtta, eylemde veriliyor. */
export type OneriMasrafGirdisi = Pick<Masraf, "tur" | "tutar" | "para" | "aciklama"> & Partial<Pick<Masraf, "id" | "kisiId" | "zaman" | "gunluk" | "gun">>;

/* Paketin masraf eylemiyle aynı kural: tutar artı, para birimi dolu, "diğer"de açıklama; en çok on kalem. */
/* Günlük kalemde tutar günlük × gün (formdaki hesaba güvenilmez, burada yeniden). Gün 1–366. */
const gunlukSurer = (m: Pick<Masraf, "gunluk" | "gun">) => !!m.gunluk && m.gunluk > 0 && Number.isInteger(m.gun) && m.gun! >= 1 && m.gun! <= 366;
const gunlukUygula = <T extends Pick<Masraf, "tutar" | "gunluk" | "gun">>(m: T): T =>
  gunlukSurer(m) ? { ...m, tutar: gunlukTutar(m.gunluk!, m.gun!) } : { ...m, gunluk: undefined, gun: undefined };
const temizMasraflar = (l: OneriMasrafGirdisi[] | undefined, kisiId: string): Masraf[] =>
  (l ?? [])
    .map(gunlukUygula)
    .filter((m) => MASRAF_TURLERI.includes(m.tur) && Number.isFinite(m.tutar) && m.tutar > 0 && !!m.para?.trim() && (m.tur !== "diger" || !!m.aciklama?.trim()))
    .slice(0, 10)
    .map((m) => ({
      id: m.id || kimlik("ms"),
      tur: m.tur,
      tutar: Math.round(m.tutar * 100) / 100,
      para: m.para.trim(),
      ...(m.aciklama?.trim() && { aciklama: m.aciklama.trim() }),
      ...(m.gunluk && { gunluk: Math.round(m.gunluk * 100) / 100, gun: m.gun }),
      kisiId: m.kisiId || kisiId,
      zaman: m.zaman || simdi(),
    }));

/* Bağlantılar: yalnız http(s), çoğalmaz, en çok beş. */
const temizBaglantilar = (l: string[] | undefined) => baglantiAyikla((l ?? []).join(" ")).slice(0, BAGLANTI_SINIRI);

/*
 * Önerinin ek bilgileri (kullanıcı: kalemli masraf, bağlantı, birden çok
 * program adayı). Yeni öneride boşlar yazılmaz; düzenlemede alan formda yoksa
 * (undefined) dokunulmaz, boş liste siler. Takipte masraf ve program sorulmuyor.
 */
const oneriEkleri = (g: Pick<OneriGirdisi, "masraflar" | "baglantilar" | "programAdaylari">, takip: boolean, kisiId: string): Partial<Oneri> => {
  const masraflar = takip ? [] : temizMasraflar(g.masraflar, kisiId);
  const baglantilar = temizBaglantilar(g.baglantilar);
  const programAdaylari = takip ? [] : [...new Set(g.programAdaylari ?? [])];
  return { ...(masraflar.length && { masraflar }), ...(baglantilar.length && { baglantilar }), ...(programAdaylari.length && { programAdaylari }) };
};
const oneriEkGuncelle = (g: Pick<OneriGirdisi, "masraflar" | "baglantilar" | "programAdaylari" | "gorseller">, takip: boolean, kisiId: string): Partial<Oneri> => {
  const e = oneriEkleri(g, takip, kisiId);
  return {
    // Görsel takipte de kalır: yeni öneri formu da takipte görsel alıyor.
    ...(g.gorseller !== undefined && { gorseller: g.gorseller.length ? g.gorseller.slice(0, GORSEL_SINIRI) : undefined }),
    ...(g.masraflar !== undefined && { masraflar: e.masraflar }),
    ...(g.baglantilar !== undefined && { baglantilar: e.baglantilar }),
    ...(g.programAdaylari !== undefined && { programAdaylari: e.programAdaylari }),
  };
};

/*
 * Önerinin masrafı pakete (kullanıcı: masraf teklif onaylanırken onaya tabi):
 * Planlama öneriyi plana eklerken ya da görevlendirirken "masrafı da onayla"
 * dediyse, toplantıda kabul edilen Weekly kaleminde her zaman. Aynı kalemler
 * önerinin başka bir paketine geçmişse ikinci kez geçmez: Muhasebe iki kez saymasın.
 */
const oneriMasrafi = (d: Durum, oneriId: string | undefined, onay = true): Partial<Paket> => {
  const o = onay && oneriId ? oneriBul(d, oneriId) : undefined;
  if (!o?.masraflar?.length) return {};
  const ids = new Set(o.masraflar.map((m) => m.id));
  if (d.paketler.some((p) => p.oneriId === o.id && p.durum !== "iptal" && p.masraflar?.some((m) => ids.has(m.id)))) return {};
  return { masraflar: o.masraflar };
};

/*
 * Önerinin teslim tahmini (kullanıcı: önerideki teslim süresi akışta havada
 * kalmasın): öneriden doğan paketin teslim günü olur, paketin günü yoksa.
 * Yapılacaklar, Stok'un teslim satırı ve PKG geri bildiriminin "موعد التسليم"i
 * paketin `sonTarih`'inden okuyor.
 */
const oneriTeslimi = (d: Durum, oneriId: string | undefined): Partial<Paket> => {
  const t = oneriId ? oneriBul(d, oneriId)?.teslimTahmini : undefined;
  return t ? { sonTarih: t } : {};
};

export const oneriGonder = (ben: Kisi, g: OneriGirdisi): string | null => {
  // Gündem takibini kullanan (tam yönetici ya da paylaştığı) hangi birimde olursa olsun muhabir dışı
  // kaynaktan öneri girer: gündemdeki fırsat öneriye çevriliyor.
  if (!(oneriGonderebilir(ben) || (gundemGorebilir(getir(), ben) && !g.muhabirId && g.kaynakTuru && g.kaynakTuru !== "muhabir")) || (!g.hafta && !g.hedefTarih)) return null;
  // İç muhabir de kendi önerisini kendi adına açar (muhabir ekranı).
  const muhabir = muhabirEkraniMi(ben);
  const takip = g.bicim === TAKIP_BICIMI;
  // Muhabirin önerisinde header, gelişme ve strap zorunlu (formdaki kuralın aynısı); takipte paket önerilmiyor.
  // Formda Header sorulmuyor (1. alan strap; takipte takibin başlığı), Header ondan; sınırlar formdakiyle aynı.
  if (muhabir && (!(g.haberBasligi?.trim() || g.paketBasligi?.trim()) || !g.gelisme?.trim() || (!takip && !g.paketBasligi?.trim()) || !oneriSinirIcinde(g) || !oneriEnAzIcinde(g, takip))) return null;
  /*
   * Muhabir yalnız kendi adına gönderir. Planlama sistem dışından geleni
   * elle girer: ya bir muhabir adına (telefon, mesaj) ya da muhabir dışı
   * bir kaynaktan (ajans, resmî duyuru, başka birim); ikisi birden değil.
   */
  const muhabirId = muhabir ? ben.id : g.muhabirId || undefined;
  const kaynakTuru = muhabir || muhabirId ? undefined : g.kaynakTuru;
  const sonra = !muhabir && !muhabirId && !!g.muhabirSonra;
  if (!muhabirId && !sonra && (!kaynakTuru || kaynakTuru === "muhabir")) return null;
  // Takip muhabirin takiplerine giriyor; muhabiri olmayan kaynakta takip yok.
  if (takip && !muhabirId) return null;
  /*
   * Planlama'nın kendi önerisi (kullanıcı: muhabir adına girmek mantıksızdı):
   * "muhabire teklif" yoluyla aynı kayıt; muhabirin önerisi sayılmaz, künyede
   * öneren planlamacı, muhabir "Tamam, yaparım" der, karar Planlama'da.
   * Takip muhabirin kendi gelişmesi, teklif olmaz.
   */
  const planlama = !muhabir && !!muhabirId && !takip && !!g.planlama;
  // Saha görevi istenmişse eksiksiz (mekan, tarih, en az dört paket); takipte saha yok.
  const saha = !takip && g.saha ? sahaTemiz(g.saha) : null;
  if (!takip && g.saha && !saha) return null;
  const kanal: Kanal = muhabir || planlama ? "sistem" : g.kanal;
  let d = getir();
  if (!muhabir && muhabirId && kisiBul(d, muhabirId)?.birim !== "muhabir") return null;
  // Çağrı muhabirlere gidiyor; ajanstan ya da bakanlıktan gelen öneri ona verilmiş yanıt değil.
  // Günü (aralığı) olan öneri önce o günün Next Day çağrısına, yoksa haftasının haftalık çağrısına bağlanıyor.
  const bitis = !g.hafta && g.hedefTarih && g.bitisTarih && g.bitisTarih > g.hedefTarih ? g.bitisTarih : undefined;
  const son = bitis ?? g.hedefTarih ?? "";
  // Takip bir çağrıya verilen yanıt değil, muhabirin bölgesindeki süren gelişme.
  const cagri = !muhabirId || takip || planlama
    ? undefined
    : g.hafta
      ? d.cagrilar.find((c) => cagriTuru(c) === "haftalik" && c.tarih === g.hafta)
      : (d.cagrilar.find((c) => cagriTuru(c) === "nextday" && c.tarih >= g.hedefTarih! && c.tarih <= son) ??
        d.cagrilar.find((c) => cagriTuru(c) === "haftalik" && c.tarih <= son && gunEkle(c.tarih, 6) >= g.hedefTarih!));
  /*
   * Muhabir aynı öneriyi önce çağrı postasına yanıt olarak yazdıysa (kullanıcı: ikisinden
   * de gönderen var, liste çift doluyordu) postanın açtığı öneri, Planlama henüz
   * dokunmamışsa, sistemden gelenle yer değiştirir: kimliği ve postası kalır, ikinci
   * kart düşmez. Plana alınmış ya da değerlendirmeye girmiş postayla eş öneri kuralı sürer.
   */
  const icerik = oneriIcerigi({ haberBasligi: g.haberBasligi, paketBasligi: g.paketBasligi, gelisme: g.gelisme });
  const postada = muhabir && cagri && !takip
    ? d.oneriler.find((o) => {
        if (o.muhabirId !== ben.id || o.kanal !== "eposta" || o.cagriId !== cagri.id || o.durum !== "yeni" || o.satirlar?.length || oneriArsivde(o)) return false;
        const y = d.yanitlar.find((x) => x.id === o.yanitId);
        return ayniIcerik(y ? yanitSade(y, ben) : o.gelisme, icerik);
      })
    : undefined;
  const id = postada?.id ?? kimlik("o");
  let oneri: Oneri = {
    id,
    ...(postada?.yanitId && { yanitId: postada.yanitId }),
    muhabirId,
    kaynakTuru: sonra ? undefined : kaynakTuru,
    kaynakAdi: kaynakTuru && !sonra ? g.kaynakAdi?.trim() || undefined : undefined,
    giren: muhabir ? undefined : ben.id,
    ulke: g.ulke,
    haberBasligi: g.haberBasligi.trim() || g.paketBasligi?.trim() || "",
    gelisme: g.gelisme,
    paketBasligi: g.paketBasligi || undefined,
    ...(!takip && g.islemeFikri?.trim() && { islemeFikri: g.islemeFikri.trim() }),
    ...(!takip && g.gorselIsleme?.trim() && { gorselIsleme: g.gorselIsleme.trim() }),
    ...(!takip && g.teslimTahmini && { teslimTahmini: g.teslimTahmini }),
    ...(!takip && g.ekMasraf?.trim() && { ekMasraf: g.ekMasraf.trim() }),
    ...(g.gorseller?.length && { gorseller: g.gorseller.slice(0, GORSEL_SINIRI) }),
    ...(!takip && g.programId && { programId: g.programId }),
    ...oneriEkleri(g, takip, muhabirId ?? ben.id),
    tur: g.tur,
    bicim: g.bicim,
    sahaGerekli: g.sahaGerekli || !!saha,
    ...(saha && { saha }),
    zaman: simdi(),
    kanal,
    hedefTarih: g.hafta ? undefined : g.hedefTarih,
    ...(bitis && { bitisTarih: bitis }),
    hafta: g.hafta,
    ...(g.hafta && g.haftaGunu && g.haftaGunu >= g.hafta && g.haftaGunu <= gunEkle(g.hafta, 6) && { haftaGunu: g.haftaGunu }),
    // Yalnız gelişme bildiren gönderi doğrudan Takip aşamasında; paket önerilmiyor.
    durum: takip ? "takip" : planlama ? "teklif" : "yeni",
    ...(planlama && { yon: "muhabire" as const }),
    ...(takip && { paketBasligi: undefined, takipTuru: g.takipTuru ?? "diger" }),
    cagriId: cagri?.id,
  };
  d = { ...d, oneriler: [oneri, ...d.oneriler.filter((o) => o.id !== id)] };
  // Elle girilende hareketi yapan giren kişi; geçmişte "gönderdi" değil "girdi" okunsun.
  const veri: Record<string, string> = takip ? (muhabir ? { sahip: "planlama" } : { kime: muhabirId! }) : { sahip: "planlama", ...(muhabir ? {} : { elle: "1" }) };
  if (planlama) return kaydet(hareketYaz(d, { kisiId: ben.id, tip: "oneriMuhabireGonderildi", oneriId: id, veri: { kime: muhabirId!, muhabir: muhabirId! } })) ? id : null;
  const yazildi = kaydet(hareketYaz(d, { kisiId: ben.id, tip: takip ? "takipEklendi" : "oneriGeldi", oneriId: id, veri }));
  // Yeni öneri öbür cihazlara bildirim olarak (bildirim.ts; genel anahtar kapalıysa kapı göndermez). Takip değil.
  if (yazildi && !takip) oneriBildir({ id, baslik: oneri.paketBasligi || oneri.haberBasligi, kaynak: (muhabirId && kisiAr(kisiBul(d, muhabirId))) || oneri.kaynakAdi || "" });
  // Yazılmadıysa kimlik dönmez: form "gönderildi" deyip kapanmasın, metin yerinde kalsın.
  return yazildi ? id : null;
};

/*
 * Masanın önerisi (kullanıcı: Programlar'dan gelen öneri doğrudan görev talebi
 * gibi geliyordu; muhabirin önerisi gibi, masanın etiketiyle gelsin): kurumun dört
 * alanı, gün ve isteğe bağlı muhabir. Planlama'nın "Karar bekleyen"ine düşer,
 * kolu masanın; muhabir seçilmediyse kaynağı kurum içi, masanın adıyla.
 */
export interface MasaOneriGirdisi {
  muhabirId?: string;
  /** Saha görevi (saha.ts): verilip eksikse öneri gönderilmez. */
  saha?: SahaTalebi;
  paketBasligi: string;
  gelisme: string;
  islemeFikri?: string;
  gorselIsleme?: string;
  teslimTahmini?: string;
  ekMasraf?: string;
  programId?: string;
  masraflar?: OneriMasrafGirdisi[];
  baglantilar?: string[];
  programAdaylari?: string[];
  bicim: OneriBicimi;
  /** Olaylı öneride günü; zamana bağlı olmayanda boş, `hafta` teslim gününün haftası. */
  hedefTarih?: string;
  bitisTarih?: string;
  hafta?: string;
}

export const masaOneriGonder = (ben: Kisi, g: MasaOneriGirdisi): string | null => {
  const masa = masaBirimi(ben);
  if (!masa || !masaOneriGonderebilir(ben) || !g.paketBasligi.trim() || !g.gelisme.trim() || !(g.hedefTarih || g.hafta) || !oneriSinirIcinde(g)) return null;
  // Saha görevi muhabirin formundaki kuralla (en az dört paket); muhabiri yoksa görevlendirme talebi Planlama muhabiri atayınca.
  const saha = g.saha ? sahaTemiz(g.saha) : null;
  if (g.saha && !saha) return null;
  let d = getir();
  const muhabir = g.muhabirId ? kisiBul(d, g.muhabirId) : undefined;
  if (g.muhabirId && muhabir?.birim !== "muhabir") return null;
  const id = kimlik("o");
  const oneri: Oneri = {
    id,
    muhabirId: muhabir?.id,
    ...(!muhabir && { kaynakTuru: "kurum" as const, kaynakAdi: birimAdiDilde(masa, ciktiDili()) }),
    giren: ben.id,
    masa,
    ulke: muhabir ? ulkesi(muhabir.sehir) : "turkiye",
    haberBasligi: g.paketBasligi.trim(),
    gelisme: g.gelisme.trim(),
    paketBasligi: g.paketBasligi.trim(),
    ...(g.islemeFikri?.trim() && { islemeFikri: g.islemeFikri.trim() }),
    ...(g.gorselIsleme?.trim() && { gorselIsleme: g.gorselIsleme.trim() }),
    ...(g.teslimTahmini && { teslimTahmini: g.teslimTahmini }),
    ...(g.ekMasraf?.trim() && { ekMasraf: g.ekMasraf.trim() }),
    ...(g.programId && { programId: g.programId }),
    ...oneriEkleri(g, false, muhabir?.id ?? ben.id),
    tur: masa,
    bicim: g.bicim === TAKIP_BICIMI ? "pkg" : g.bicim,
    sahaGerekli: !!saha,
    ...(saha && { saha }),
    zaman: simdi(),
    kanal: "sistem",
    // Zamana bağlı olmayan öneri günsüz, teslim gününün haftasında (Weekly › Stok ve programlar).
    ...(g.hedefTarih ? { hedefTarih: g.hedefTarih } : { hafta: g.hafta }),
    ...(g.hedefTarih && g.bitisTarih && g.bitisTarih > g.hedefTarih && { bitisTarih: g.bitisTarih }),
    durum: "yeni",
  };
  d = { ...d, oneriler: [oneri, ...d.oneriler] };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "oneriGeldi", oneriId: id, veri: { sahip: "planlama", masa } }));
  return id;
};

/*
 * Yöneticinin haber talimatı: "şunun haberini yapalım". Ayrı bir akış
 * kurulmuyor; Planlama'nın önüne öneri gibi düşüyor ama reddedilemiyor,
 * plana eklenince doğan paket öncelikli. Muhabiri Planlama atıyor.
 */
export interface TalimatGirdisi {
  haberBasligi: string;
  aciklama: string;
  ulke: Ulke;
  hedefTarih: string;
  /** Sorumlu Planlama kişileri; boşsa Planlama'nın yöneticisi (talimat.ts → varsayilanSorumlular). */
  kisiler?: string[];
  acil?: boolean;
}

export const talimatVer = (ben: Kisi, g: TalimatGirdisi): string | null => {
  if (!talimatVerebilir(ben) || !g.haberBasligi.trim()) return null;
  let d = getir();
  const id = kimlik("o");
  const baslik = g.haberBasligi.trim();
  d = {
    ...d,
    oneriler: [
      {
        id,
        talimatVeren: ben.id,
        ulke: g.ulke,
        haberBasligi: baslik,
        gelisme: g.aciklama.trim() || baslik,
        paketBasligi: baslik,
        tur: "haber",
        sahaGerekli: false,
        zaman: simdi(),
        kanal: "sistem",
        hedefTarih: g.hedefTarih,
        durum: "yeni",
      },
      ...d.oneriler,
    ],
  };
  /*
   * Haber talimatı da görev talimatı gibi izlenir (kullanıcı: "haber talimatını da aynı şekilde"): öneriye
   * bağlı talimat kaydı; sorumlu, okundu, teslim ve onay, şerit, hatırlatma talimat.ts'ten. Planlama'ya
   * bildirim öneriyle (talimatVerildi) talimatın sayfasına iner; sorumluya ayrıca kişisel bildirim.
   */
  const kisiler = (g.kisiler ?? []).filter((k) => d.kisiler.some((x) => x.id === k && !x.pasif && x.birim === "planlama"));
  const isId = kimlik("is");
  const is: Is = {
    id: isId,
    talimat: true,
    haberOneriId: id,
    baslik,
    ...(g.aciklama.trim() ? { aciklama: g.aciklama.trim() } : {}),
    etiketler: [],
    kisiler,
    birimler: ["planlama"],
    sonTarih: g.hedefTarih,
    durum: "yapilacak",
    olusturan: ben.id,
    zaman: simdi(),
    ...(g.acil ? { acil: true as const } : {}),
  };
  is.sorumlular = varsayilanSorumlular(d, is);
  d = { ...d, isler: [is, ...isListesi(d)] };
  d = hareketYaz(d, { kisiId: ben.id, tip: "talimatVerildi", oneriId: id, veri: { sahip: "planlama", isId, baslik } });
  for (const k of is.sorumlular.filter((k) => k !== ben.id))
    d = hareketYaz(d, { kisiId: ben.id, tip: "isAtandi", veri: { baslik, kime: k, isId, talimat: "sorumlu", ...(g.acil ? { acil: "1" } : {}) } });
  kaydet(d);
  return id;
};

export const oneriDurum = (ben: Kisi, id: string, yeni: "degerlendiriliyor" | "sonra" | "reddedildi" | "takip", gerekce = "", retNedeni?: RetNedeni) => {
  let d = getir();
  const o = oneriBul(d, id);
  if (!o || o.durum === "planaEklendi" || o.durum === "geriCekildi") return false;
  if (yeni !== "degerlendiriliyor" && acikGundemde(d, o)) return false;
  // Teklifte karar gönderende (Planlama dışından da olabilir); reddedilmez: değerlendirmeye ya da takibe alınır, geri çekilir.
  if (o.durum === "teklif" ? !teklifKarariVerebilir(ben, o) || yeni === "reddedildi" || yeni === "sonra" : !yapabilir(ben, "oneriDegerlendir")) return false;
  // Talimat reddedilmez ve ertelenmez; yalnız değerlendirmeye alınıp plana eklenir.
  if (o.talimatVeren && yeni !== "degerlendiriliyor") return false;
  // Takip muhabirin bölgesindeki süren gelişme: muhabiri olmayan (ajans, kurum) öneri takibe alınmaz.
  if (yeni === "takip" && !o.muhabirId) return false;
  // Retin hazır nedeni (rapor sınıflandırıyor); "diğer"de gerekçe metni şart. Retten dönen öneride neden kalkar.
  if (yeni === "reddedildi" && retNedeni === "diger" && !gerekce.trim()) return false;
  d = {
    ...d,
    oneriler: d.oneriler.map((x) =>
      x.id === id ? { ...x, durum: yeni, gerekce: gerekce || x.gerekce, retNedeni: yeni === "reddedildi" ? (retNedeni ?? x.retNedeni) : undefined } : x,
    ),
  };
  const tip = yeni === "degerlendiriliyor" ? "oneriDegerlendirmede" : yeni === "sonra" ? "oneriSonra" : yeni === "takip" ? "oneriTakibeAlindi" : "oneriReddedildi";
  kaydet(hareketYaz(d, { kisiId: ben.id, tip, oneriId: id, veri: yeni === "takip" ? { kime: o.muhabirId! } : gerekce ? { gerekce } : undefined }));
  return true;
};

/**
 * Öneriyi neyin değişmesi gerektiğini yazarak muhabire geri gönderir. Not
 * zorunlu: muhabir ne yapacağını bilmeden geri dönen öneri bir tur daha
 * kaybettirir. Hareketin sahibi yok; muhabir kendi işindeki hareketten
 * bildirimi zaten alıyor.
 */
export const oneriDuzeltmeIste = (ben: Kisi, id: string, not: string) => {
  const metin = not.trim();
  let d = getir();
  const o = oneriBul(d, id);
  if (!o || !metin || !oneriDuzeltmeyeGider(ben, o) || acikGundemde(d, o)) return false;
  d = {
    ...d,
    oneriler: d.oneriler.map((x) => (x.id === id ? { ...x, durum: "duzeltme" as const, duzeltmeNotu: metin, duzeltmeSayisi: (x.duzeltmeSayisi ?? 0) + 1 } : x)),
  };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "oneriDuzeltmeIstendi", oneriId: id, veri: { not: metin } }));
  return true;
};

/*
 * Muhabir düzeltilen öneriyi yeniden gönderir; öneri aynı kayıt kalır
 * (geçmiş, çağrı ve hedef plan kopmasın), Planlama'nın önüne yeniden
 * "yeni" olarak düşer. Önceki hal hareketin verisinde: önerinin
 * gönderildiği hal böylece kaybolmuyor.
 */
export const oneriYenidenGonder = (ben: Kisi, id: string, g: YanitOneriGirdisi) => {
  let d = getir();
  const o = oneriBul(d, id);
  const takipte = g.bicim === TAKIP_BICIMI;
  if (!o || !oneriYenidenGonderebilir(ben, o) || !g.haberBasligi.trim() || !g.gelisme.trim() || (!takipte && !g.paketBasligi?.trim()) || !oneriSinirIcinde(g) || !oneriEnAzIcinde(g, takipte)) return false;
  const saha = sahaGuncelle(g, o);
  if (!saha) return false;
  const onceki: Record<string, string> = { haberBasligi: o.haberBasligi, gelisme: o.gelisme };
  if (o.paketBasligi) onceki.paketBasligi = o.paketBasligi;
  if (o.islemeFikri) onceki.islemeFikri = o.islemeFikri;
  if (o.gorselIsleme) onceki.gorselIsleme = o.gorselIsleme;
  let yeni: Oneri = {
    ...o,
    haberBasligi: g.haberBasligi.trim(),
    gelisme: g.gelisme.trim(),
    paketBasligi: g.paketBasligi?.trim() || undefined,
    islemeFikri: (!takipte && g.islemeFikri?.trim()) || undefined,
    gorselIsleme: (!takipte && g.gorselIsleme?.trim()) || undefined,
    ...(g.teslimTahmini !== undefined && { teslimTahmini: (!takipte && g.teslimTahmini) || undefined }),
    ...(g.ekMasraf !== undefined && { ekMasraf: (!takipte && g.ekMasraf.trim()) || undefined }),
    ...(g.programId !== undefined && { programId: (!takipte && g.programId) || undefined }),
    ...oneriEkGuncelle(g, takipte, o.muhabirId ?? ben.id),
    tur: g.tur,
    bicim: g.bicim,
    ...saha,
    durum: "yeni",
  };
  d = { ...d, oneriler: d.oneriler.map((x) => (x.id === id ? yeni : x)) };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "oneriYenidenGonderildi", oneriId: id, veri: { sahip: "planlama", ...onceki } }));
  return true;
};

/**
 * Öneriyi plana ekler. Öneri mevcut bir başlığa bağlanır ya da havuza yeni
 * başlık açar; gelişme o planın başlığı altına düşer, paket başlığı
 * önerilmişse "değerlendiriliyor" durumunda bir paket önerisi doğar.
 * Önerinin kendisi (muhabirin yazdığı metin) değişmez; yalnız durumu ve
 * bağlantıları güncellenir.
 */
/*
 * Öneri plana girince "YER /" ardından yazılan: önerinin gelişme/açıklama
 * metni. Önce Header yazılıyordu; producer'lar planda gelişmeyi görüp
 * kendileri kısaltmak istedi. Açıklaması boşsa Header.
 */
export const planMetni = (o: Oneri) => o.gelisme.trim() || o.haberBasligi;

/*
 * Onaylı ya da devredilmiş plana sonradan eklenen paket (kullanıcı: muhabire görev olarak düşmüyordu): plan onayının
 * toplu kararı o an çalışmış, sonradan gelen "taslak/değerlendiriliyor" paketi biri tek tek kabul etmedikçe muhabire
 * gitmiyordu. Onaylı planda paket onaylı açılır ve muhabire görev bildirimi gider (planDurum'un onay kalıbı);
 * devredilmiş planda üretime de alınır (devir kalıbı). Şartlı paket, TBC paket ve Weekly'nin "Next Day'de karar"ı bekler.
 */
const plandakiKarar = (d: Durum, ben: Kisi, paketId: string | undefined): Durum => {
  const p = paketBul(d, paketId);
  const plan = planBul(d, p?.planId);
  if (!p || !plan || p.kosul || p.yapimTbc || (plan.durum !== "onayli" && plan.durum !== "devralindi") || (p.durum !== "taslak" && p.durum !== "degerlendiriliyor")) return d;
  d = paketGuncelle(d, p.id, (x) => kunyeYaz({ ...x, durum: "onaylandi" }, "gorevlendiren", ben.id, simdi()));
  d = hareketYaz(d, { kisiId: ben.id, tip: "paketOnaylandi", paketId: p.id, planId: plan.id, veri: p.muhabirId ? { kime: p.muhabirId } : {} });
  return devirdekiPaket(d, ben.id, p.id);
};

/* Devredilmiş plana giren onaylı paket devirdeki gibi üretime (plandakiKarar'ın devir kalıbı). */
const devirdekiPaket = (d: Durum, kisiId: string, paketId: string | undefined): Durum => {
  const p = paketBul(d, paketId);
  const plan = planBul(d, p?.planId);
  if (!p || plan?.durum !== "devralindi" || p.durum !== "onaylandi" || p.kosul) return d;
  const adim = ilkAdim(p);
  const akis = akisDamgasi(p);
  d = paketGuncelle(d, p.id, (x) => ({ ...x, durum: "uretimde", adim, akis }));
  const sahip = paketSahibi({ ...p, durum: "uretimde", adim, akis });
  return hareketYaz(d, { kisiId, tip: "planDevralindi", paketId: p.id, planId: plan.id, veri: { adim, sahip: sahip ?? "" } });
};

/*
 * Plana ya da gündeme yalnız karar bekleyen öneri girer. Yetki yalnız düğmede
 * soruluyordu: reddedilen, geri çekilen, düzeltmede bekleyen ya da arşive
 * düşmüş öneri eylemle plana girebiliyordu. Muhabire giden teklif girer
 * (kullanıcı): kararı zaten Planlama'da, muhabir reddedemiyor.
 */
const plandaKarara = (o: Oneri) => !["reddedildi", "geriCekildi", "duzeltme"].includes(o.durum) && !oneriArsivde(o);

export const oneriPlanaEkle = (
  ben: Kisi,
  oneriId: string,
  g: { planId: string; baslikId?: string; yeniBaslik?: string; paketOlustur: boolean; muhabirId?: string; isleme?: boolean; gorsel?: boolean; /** Önerinin ek masrafı da onaylansın, pakete geçsin (varsayılan evet). */ masraf?: boolean },
): boolean => {
  let d = getir();
  const o = oneriBul(d, oneriId);
  const plan = planBul(d, g.planId);
  if (!o || !plan || !yapabilir(ben, "oneriDegerlendir") || !planIcerikDuzenler(ben, plan)) return false;
  // Doğrudan görevlendirilmiş öneri "plana eklendi"de bekliyor (plansız kabul); plana girince görev paketi o başlığa yerleşir.
  const gorevli = oneriBekleyenGorevPaketi(d, o);
  if (gorevli && oneriPlanKaydi(d, o)) return false;
  // Görevi verilmiş iş öneri arşive düşse de plana girer: karar verilmiş, yalnız yeri belli değildi.
  if (gorevli ? ["reddedildi", "geriCekildi", "duzeltme"].includes(o.durum) : !plandaKarara(o)) return false;
  // Haftalık gündemdeki öneri Next Day'e ayrıca girmez: kesinleşince haftalıktan aktarılıyor, iki kez düşerdi.
  // Kesinleşmiş haftanın kalemi yalnız kayıt: Next Day'den çıkarılan öneri yeniden eklenebiliyor.
  if ((o.durum === "planaEklendi" && !gorevli) || d.haftalik.some((h) => h.durum !== "kesinlesti" && h.kalemler.some((k) => k.oneriId === o.id))) return false;
  // Talimatın ve muhabir dışı kaynağın muhabiri yok; Planlama burada atıyor. Önerinin kendisi değişmiyor.
  const muhabirId = o.muhabirId ?? (g.muhabirId || undefined);

  let baslikId = g.baslikId;
  // Yeni yazılan ad havuzda varsa o başlık: aynı dosya ikinci kez açılmasın, plandaki başlığa girsin.
  if (!baslikId && g.yeniBaslik?.trim()) [baslikId, d] = dosyaAc(d, g.yeniBaslik, o.ulke);
  if (!baslikId) return false;

  let pb = plan.basliklar.find((b) => b.baslikId === baslikId);
  if (!pb) pb = { id: kimlik("pb"), baslikId, muhabirler: [] };
  const pbId = pb.id;
  const yeniPb = {
    ...pb,
    muhabirler: !muhabirId || pb.muhabirler.some((m) => m.kisiId === muhabirId) ? pb.muhabirler : [...pb.muhabirler, { kisiId: muhabirId }],
  };
  d = planGuncelle(d, plan.id, (p) => ({
    ...p,
    basliklar: p.basliklar.some((b) => b.id === pbId) ? p.basliklar.map((b) => (b.id === pbId ? yeniPb : b)) : [...p.basliklar, yeniPb],
  }));

  /*
   * Kurumun düzeni: dosyanın altında "YER / gelişme" (yer muhabirin şehri,
   * ekranda ve çıktıda gelişmenin yeri), paket önerisiyse "PKG" altında
   * "YER / strap / muhabir". Gelişme satırına önerinin açıklaması yazılıyor
   * (planMetni); producer'lar onu planda kısaltıp düzeltiyor.
   */
  // Yalnız takip paketi dışlıyor: paket istenmedi, muhabir konuyu izliyor.
  // "Live" haber paket değil, planın canlı yayını: çıktıda "مباشر" bölümünde; paket önerisi doğsaydı orada hiç görünmüyordu.
  const canliMi = o.bicim === "canli";
  // Takip paketsiz girer; planlamacı paket önerisiyle almak isterse başlığı takibin konusu.
  const strap = oneriPaketBasligi(o) ?? (g.paketOlustur && (o.bicim === TAKIP_BICIMI || o.durum === "takip") ? o.haberBasligi : undefined);
  const paketli = g.paketOlustur && !!strap && !canliMi;
  const canliAc = g.paketOlustur && canliMi;
  const gelisme: Gelisme = {
    id: kimlik("g"),
    planId: plan.id,
    planBaslikId: pbId,
    metin: planMetni(o),
    // Gelişmenin kaynağı önerinin kaynağı: ajanstan girilen öneri planda da ajans olarak görünsün.
    kaynakTuru: o.talimatVeren ? "diger" : (o.kaynakTuru ?? "muhabir"),
    kaynakAdi: o.kaynakAdi ?? "",
    tarih: o.zaman,
    onerenId: muhabirId,
    oneriId: o.id,
  };
  d = { ...d, gelismeler: [...d.gelismeler, gelisme] };

  let paketId: string | undefined;
  // İşleme fikri ve görsel işleme yalnız istenirse ve pakette (PKG satırının altında basılıyor).
  const planNotlari = {
    ...(g.isleme && o.islemeFikri?.trim() && { planIsleme: o.islemeFikri.trim() }),
    ...(g.gorsel && o.gorselIsleme?.trim() && { planGorsel: o.gorselIsleme.trim() }),
  };
  if (gorevli) {
    // Görev paketi yeni PKG açılmadan planın başlığına onaylı olarak girer; stoktan çıkar (planın paketi).
    paketId = gorevli.id;
    d = {
      ...d,
      paketler: d.paketler.map((x) => {
        if (x.id !== gorevli.id) return x;
        const { stok: _stok, ...y } = x;
        return { ...y, ...(!y.masraflar?.length && oneriMasrafi(d, o.id, g.masraf !== false)), ...planNotlari, planId: plan.id, planBaslikId: pbId, gelismeId: gelisme.id, guncelleme: simdi() };
      }),
    };
  } else if (paketli) {
    const muhabir = kisiBul(d, muhabirId);
    let kod: string;
    [kod, d] = yeniKod(d);
    paketId = kimlik("p");
    const paket: Paket = {
      id: paketId,
      kod,
      planId: plan.id,
      planBaslikId: pbId,
      /*
       * Paket önerinin gelişmesinin altında: Weekly aktarımı ve Next Day formu da gelişmeye bağlıyor (kullanıcı:
       * gelişmenin içinde görevlendirilen paket); bağsız paket başlığın PKG bölümüne düşüyor, gelişme başka
       * başlığa taşınınca da onunla gitmiyordu.
       */
      gelismeId: gelisme.id,
      baslik: strap ?? "",
      sehir: muhabir?.sehir ?? "istanbul",
      muhabirId,
      aciklama: o.gelisme,
      tur: o.tur,
      bicim: paketBicimi(o.bicim),
      durum: "degerlendiriliyor",
      sahaGerekli: o.sahaGerekli,
      oneriId: o.id,
      oncelikli: o.talimatVeren ? true : undefined,
      ...planNotlari,
      ...oneriMasrafi(d, o.id, g.masraf !== false),
      ...oneriTeslimi(d, o.id),
      notlar: [],
      olusturma: simdi(),
      guncelleme: simdi(),
    };
    d = { ...d, paketler: [paket, ...d.paketler] };
  }
  /*
   * Saha görevi: öneri plana girince muhabire mekan ve tarihlerle görevlendirme talebi (Talepler'de onaylanır;
   * öneri başına bir kez). Saha paketleri öneride kalır, plana blok olarak girmez (kullanıcı: paketler tek tek ele
   * alınır, farklı yer ve zamanda kullanılabilir; "en az dört" saha görevinin şartı).
   */
  const sahaTalebi = sahaGorevlendirmesi(d, o, muhabirId, kimlik("gr"));
  if (sahaTalebi) d = { ...d, gorevlendirmeler: [sahaTalebi, ...d.gorevlendirmeler] };
  if (canliAc) {
    const canli: CanliYayin = {
      id: kimlik("cy"),
      planId: plan.id,
      planBaslikId: pbId,
      konu: o.paketBasligi?.trim() || o.haberBasligi,
      aciklama: "",
      tarih: plan.tarih,
      // Saat öneride yok; çıktıda "TBC", Planlama sonra yazıyor.
      saatGmt: "",
      yer: sehirAr(kisiBul(d, muhabirId)?.sehir),
      muhabirId,
      notlar: "",
      oneriId: o.id,
      ekleyen: { kisiId: ben.id, zaman: simdi() },
    };
    d = { ...d, canliYayinlar: [...d.canliYayinlar, canli] };
  }

  d = {
    ...d,
    oneriler: d.oneriler.map((x) =>
      x.id === o.id ? { ...x, durum: "planaEklendi", baslikId, planId: plan.id, planTarihi: plan.tarih, paketId } : x,
    ),
  };
  kaydet(plandakiKarar(
    hareketYaz(d, {
      kisiId: ben.id,
      tip: "oneriPlanaEklendi",
      oneriId: o.id,
      paketId,
      planId: plan.id,
      // Talimat plana girince talimatı veren yönetici haberdar oluyor.
      // Paketsiz giren muhabir haberi: muhabire "takip olarak plana eklendi" (paket beklenmiyor) bildirimi.
      veri: { ...(o.talimatVeren ? { tarih: plan.tarih, kime: o.talimatVeren } : { tarih: plan.tarih }), ...(oneriPaketsizGirer(o, { paketli: paketli || !!gorevli, canli: canliAc, muhabirId }) && { takip: "1" }) },
    }),
    ben,
    paketli && !gorevli ? paketId : undefined,
  ));
  return true;
};

/*
 * Plana paketsiz girmiş öneriye sonradan PKG: haber gelişince planlamacı
 * paket istemeye karar verebiliyor. Paket önerinin gelişmesinin başlığına,
 * "Plana ekle"deki PKG'nin aynısı (değerlendirmede, muhabire görev plan
 * onayında); öneri paketine bağlanır, "Plandan çıkar" onu da kaldırır.
 */
export const oneriyePaketEklenebilir = (ben: Kisi, d: Durum, o: Oneri): boolean => {
  const plan = o.durum === "planaEklendi" ? planBul(d, o.planId) : undefined;
  if (!plan || o.bicim === "canli" || !yapabilir(ben, "oneriDegerlendir") || !planIcerikDuzenler(ben, plan)) return false;
  if (!d.gelismeler.some((g) => g.planId === plan.id && g.oneriId === o.id)) return false;
  return !d.paketler.some((p) => p.oneriId === o.id && p.planId === plan.id && p.durum !== "iptal");
};

export const oneriyePaketEkle = (ben: Kisi, oneriId: string, strap: string): boolean => {
  let d = getir();
  const o = oneriBul(d, oneriId);
  if (!o || !strap.trim() || !oneriyePaketEklenebilir(ben, d, o)) return false;
  const plan = planBul(d, o.planId)!;
  const g = d.gelismeler.find((x) => x.planId === plan.id && x.oneriId === o.id)!;
  const muhabirId = o.muhabirId ?? g.onerenId;
  let kod: string;
  [kod, d] = yeniKod(d);
  const paketId = kimlik("p");
  const paket: Paket = {
    id: paketId,
    kod,
    planId: plan.id,
    planBaslikId: g.planBaslikId,
    // "Plana ekle"deki PKG gibi önerinin gelişmesinin altında.
    gelismeId: g.planBaslikId ? g.id : undefined,
    baslik: strap.trim(),
    sehir: kisiBul(d, muhabirId)?.sehir ?? "istanbul",
    muhabirId,
    aciklama: o.gelisme,
    tur: o.tur,
    bicim: paketBicimi(o.bicim === TAKIP_BICIMI ? "pkg" : o.bicim),
    durum: "degerlendiriliyor",
    sahaGerekli: o.sahaGerekli,
    oneriId: o.id,
    oncelikli: o.talimatVeren ? true : undefined,
    ...oneriMasrafi(d, o.id),
    ...oneriTeslimi(d, o.id),
    notlar: [],
    olusturma: simdi(),
    guncelleme: simdi(),
  };
  d = { ...d, paketler: [paket, ...d.paketler], oneriler: d.oneriler.map((x) => (x.id === o.id ? { ...x, paketId } : x)) };
  kaydet(plandakiKarar(hareketYaz(d, { kisiId: ben.id, tip: "paketOlusturuldu", paketId, planId: plan.id, oneriId: o.id }), ben, paketId));
  return true;
};

/** Plana paketsiz (canlısız) giren muhabir haberi: bildirim ve onay sorusu "takip olarak" diyor. */
export const oneriPaketsizGirer = (o: Oneri, g: { paketli: boolean; canli: boolean; muhabirId?: string }) => !g.paketli && !g.canli && !!g.muhabirId && !o.talimatVeren;

/*
 * Plandan çıkan öneri yeniden öneri olur. Önerinin gelişmesi ve paketi
 * plandan silinince öneri "plana eklendi"de kalıyor, listede kararı da
 * açılmıyordu. Yalnız az önce silinen kayda bağlı öneriler bakılıyor: eski
 * kayıtta gelişmesi zaten olmayan öneri her silişte geri dönmesin.
 */
/*
 * Plandaki kaydı silinen (PKG, gelişme, canlı, başlık) öneri değerlendirmeye döner. `ben` verilince (kişinin
 * eylemi) her dönen öneriye "plandan çıkarıldı" hareketi yazılır (kullanıcı: öneri geçmişinde "plana ekledi"
 * görünüyor ama planda yok, karar alınmamış; PKG silinip başlık çıkarılınca öneri iz bırakmadan dönüyordu).
 */
const oneriBaglariniTazele = (d: Durum, oneriIdleri: (string | undefined)[], ben?: Kisi): Durum => {
  const ids = new Set(
    oneriIdleri.filter((id): id is string => {
      const o = id ? oneriBul(d, id) : undefined;
      return (
        !!o &&
        o.durum === "planaEklendi" &&
        !d.gelismeler.some((g) => g.oneriId === o.id && g.planId === o.planId) &&
        !d.paketler.some((p) => p.oneriId === o.id && p.planId === o.planId && p.durum !== "iptal") &&
        !d.canliYayinlar.some((c) => c.oneriId === o.id && c.planId === o.planId)
      );
    }),
  );
  if (!ids.size) return d;
  let y: Durum = { ...d, oneriler: d.oneriler.map((o) => (ids.has(o.id) ? plandanDonmus(o) : o)) };
  if (ben)
    for (const id of ids) {
      const o = oneriBul(d, id)!;
      const plan = planBul(d, o.planId);
      y = hareketYaz(y, { kisiId: ben.id, tip: "oneriPlandanCikarildi", oneriId: id, ...(plan ? { planId: plan.id } : {}), veri: { tarih: plan?.tarih ?? o.planTarihi ?? "", sahip: "planlama" } });
    }
  return y;
};

/**
 * Öneriyi girdiği plandan çıkarır, öneri yeniden "değerlendiriliyor":
 * Next Day'de gelişmesi ve paketi (ileri gitmemişse) silinir, başlığa
 * onunla gelen muhabir başka işi yoksa çıkar, başlık boş kaldıysa o da;
 * haftalıkta gündemdeki kalemi (hafta kesinleşmemişse). Paketi üretime
 * girmişse "paketIlerledi": geçmişi kalsın, paket ekranından iptal edilir.
 */
/*
 * Önerinin plandaki ve gündemdeki izini kaldırır (kaydetmez): plandan
 * çıkarma ve aşamaya geri alma aynı kuralla çalışsın. Yazılacak hareketin
 * plan ya da hafta bağı da döner.
 */
// `geriAlmaYetkisi`: aşamayı geri alma yetkisi olan (tam yönetici ya da yetki verdiği) planı düzenleyemese de geri alır.
/* Plansız görev paketini geri alır: iptal, iz tarihçede; muhabire ve masaya haber. */
const gorevPaketiniIptal = (d: Durum, kisiId: string, p: Paket): Durum => {
  const { isaret: _i, ...kalan } = p;
  d = { ...d, paketler: d.paketler.map((x) => (x.id === p.id ? { ...kalan, durum: "iptal" as const, adim: undefined, guncelleme: simdi() } : x)) };
  return hareketYaz(d, { kisiId, tip: "paketIptal", paketId: p.id, veri: { ...(p.muhabirId && { kime: p.muhabirId }), ...(p.masaTakibi && { sahip: p.masaTakibi }) } });
};

const plandanCikarilmis = (
  d: Durum,
  ben: Kisi,
  o: Oneri,
  geriAlmaYetkisi = false,
): { d: Durum; bag: Pick<Hareket, "planId" | "haftaId" | "veri"> | null } | "yetkisiz" | "paketIlerledi" => {
  /*
   * Plana girmeden görevlendirilmiş öneri (doğrudan görev ya da masa için görev):
   * planda yeri yok ama görev paketi var. Geri alınınca paket de geri alınır
   * (kullanıcı: geri aldım, "Programlar · Görevlendirildi" kalktı mı, yeniden
   * görevlendiremiyorum; paket canlı kaldığı için öneri görevli sayılıyordu).
   * Başlamamış paket iptal, muhabire ve masaya haber; üretime ya da sonuca girmişse durur.
   */
  const gorevli = d.paketler.find((p) => p.oneriId === o.id && !p.planId && !!p.gorev && p.durum !== "iptal");
  if (gorevli) {
    if (gorevli.isaret || !paketPlandanKaldirilir(gorevli)) return "paketIlerledi";
    d = gorevPaketiniIptal(d, ben.id, gorevli);
  }
  const yer = oneriYeri(d, o);
  if (!yer) return { d, bag: null };
  // Kesinleşmiş haftadan Next Day'e geçmiş öneri planından çıkıyor; haftanın kalemi kayıt olarak kalıyor.
  const haftadan = !!yer.hafta && yer.hafta.durum === "kesinlesti" && yer.planda;
  if (yer.hafta && !haftadan && (yer.hafta.durum === "kesinlesti" || (!geriAlmaYetkisi && !haftalikDuzenler(ben, yer.hafta)))) return "yetkisiz";
  if (yer.planda && (!yer.plan || (!geriAlmaYetkisi && !planIcerikDuzenler(ben, yer.plan)))) return "yetkisiz";
  if (yer.planda && yer.plan) {
    const plan = yer.plan;
    const paketler = d.paketler.filter((p) => p.oneriId === o.id && p.planId === plan.id);
    if (paketler.some((p) => p.durum !== "iptal" && !paketPlandanKaldirilir(p))) return "paketIlerledi";
    const gidenG = new Set(d.gelismeler.filter((g) => g.oneriId === o.id && g.planId === plan.id).map((g) => g.id));
    const gidenC = new Set(d.canliYayinlar.filter((c) => c.oneriId === o.id && c.planId === plan.id).map((c) => c.id));
    /*
     * Ertesi günün planına taşınan kopya öneriyle bağını taşımıyor (yarinPlaniniAc);
     * dokunulmamış kopya (`devir`) plandan çıkmayınca bağsız kaldı, "Bu öneriye bağla"
     * listesine düşüyordu (kullanıcı: kaldırdığım öneri bağlama listesinde duruyor).
     * Kopyanın kimliği kaynaktan türetildiği için zincir izlenir; düzenlenmiş kopya
     * planlamacınındır, kalır.
     */
    for (const [liste, giden] of [[d.gelismeler, gidenG], [d.canliYayinlar, gidenC]] as const) {
      let yeni = [...giden];
      while (yeni.length) {
        const kaynaklar = yeni;
        yeni = liste.filter((x) => x.devir && !giden.has(x.id) && kaynaklar.some((k) => turet(x.planId ?? "", k) === x.id)).map((x) => x.id);
        for (const id of yeni) giden.add(id);
      }
    }
    // Karar verilmemiş paket gider; onaylı paket iptal edilip tarihçede kalır, muhabiri duyar (yetki.ts → paketSilinebilir).
    const gidenP = new Set(paketler.filter((p) => p.durum !== "onaylandi").map((p) => p.id));
    const iptaller = paketler.filter((p) => p.durum === "onaylandi");
    const iptalIdler = new Set(iptaller.map((p) => p.id));
    const z = simdi();
    d = {
      ...d,
      gelismeler: d.gelismeler.filter((g) => !gidenG.has(g.id)),
      paketler: d.paketler
        .filter((p) => !gidenP.has(p.id))
        .map((p) => {
          if (!iptalIdler.has(p.id)) return p;
          const { isaret: _i, ...kalan } = p;
          return { ...kalan, durum: "iptal" as const, adim: undefined, guncelleme: z };
        }),
      canliYayinlar: d.canliYayinlar.filter((c) => !gidenC.has(c.id)),
    };
    for (const p of iptaller) d = hareketYaz(d, { kisiId: ben.id, tip: "paketIptal", paketId: p.id, planId: plan.id, ...(p.muhabirId && { veri: { kime: p.muhabirId } }) });
    const muhabirId = o.muhabirId;
    const pbIdler = new Set(plan.basliklar.filter((b) => b.baslikId === o.baslikId).map((b) => b.id));
    const isVar = (pbId: string, kisiId?: string) =>
      d.gelismeler.some((g) => g.planBaslikId === pbId && (!kisiId || g.onerenId === kisiId)) ||
      d.paketler.some((p) => p.planBaslikId === pbId && p.durum !== "iptal" && (!kisiId || p.muhabirId === kisiId)) ||
      (!kisiId && d.canliYayinlar.some((c) => c.planBaslikId === pbId));
    if (pbIdler.size)
      d = planGuncelle(d, plan.id, (p) => ({
        ...p,
        basliklar: p.basliklar
          .map((b) => (pbIdler.has(b.id) && muhabirId && !isVar(b.id, muhabirId) ? { ...b, muhabirler: b.muhabirler.filter((m) => m.kisiId !== muhabirId) } : b))
          .filter((b) => !pbIdler.has(b.id) || b.muhabirler.length > 0 || !!b.teams?.length || !!b.program?.length || isVar(b.id)),
      }));
  }
  if (yer.hafta && yer.kalem && !haftadan) {
    const kalemId = yer.kalem.id;
    d = haftaGuncelle(d, yer.hafta.id, (x) => ({ ...x, kalemler: x.kalemler.filter((k) => k.id !== kalemId) }));
  }
  // Saha görevinin onaylanmamış görevlendirme talebi de geri çekilir (onaylanmışı Talepler'den yönetilir).
  d = { ...d, gorevlendirmeler: d.gorevlendirmeler.filter((g) => !(g.oneriId === o.id && g.durum === "talep")) };
  d = { ...d, oneriler: d.oneriler.map((x) => (x.id === o.id ? plandanDonmus(x) : x)) };
  const bag = yer.planda && yer.plan ? { planId: yer.plan.id, veri: { tarih: yer.plan.tarih } } : { haftaId: yer.hafta?.id, veri: { tarih: yer.hafta?.baslangic ?? "" } };
  return { d, bag };
};

export const oneriPlandanCikar = (ben: Kisi, oneriId: string): "tamam" | "yetkisiz" | "paketIlerledi" => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  if (!o || !oneriYeri(d, o) || !yapabilir(ben, "oneriDegerlendir")) return "yetkisiz";
  const r = plandanCikarilmis(d, ben, o);
  if (typeof r === "string") return r;
  kaydet(hareketYaz(r.d, { kisiId: ben.id, tip: "oneriPlandanCikarildi", oneriId: o.id, ...r.bag }));
  return "tamam";
};

/*
 * Geri alma: planlamacı bir kararı geri alınca önerinin hangi aşamaya
 * döneceğini seçer; yalnız geçerli önceki aşamalar sunulur
 * (oneriPlanlari.ts → oneriGeriHedefleri). Plandaysa plandaki kayıtları
 * plandan çıkarmayla aynı kuralla kalkar; hepsi tek hareket, muhabire
 * bildirim. Ret gerekçesi kalkar (hareket geçmişinde duruyor).
 */
export const oneriAsamayaDon = (ben: Kisi, oneriId: string, hedef: OneriGeriHedefi): "tamam" | "yetkisiz" | "paketIlerledi" => {
  const d0 = getir();
  const o = oneriBul(d0, oneriId);
  if (!o || !geriAlabilir(ben) || !oneriGeriHedefleri(d0, o).includes(hedef)) return "yetkisiz";
  const r = plandanCikarilmis(d0, ben, o, true);
  if (typeof r === "string") return r;
  let d = r.d;
  d = {
    ...d,
    oneriler: d.oneriler.map((x) => {
      if (x.id !== o.id) return x;
      const { gerekce: _, ...y } = x;
      return { ...y, durum: hedef };
    }),
  };
  kaydet(
    hareketYaz(d, {
      kisiId: ben.id,
      tip: "oneriAsamayaDondu",
      oneriId: o.id,
      ...(r.bag && { planId: r.bag.planId, haftaId: r.bag.haftaId }),
      veri: { sonuc: hedef, onceki: o.durum, ...(o.muhabirId && { kime: o.muhabirId }) },
    }),
  );
  return "tamam";
};

/*
 * Öneri ikinci bir plana girecekse çoğaltılır: kopya baştan,
 * değerlendirmeden başlar; asıl öneri ilk planında kalır. İkisi birbirine
 * bağlı görünür (kopyaKaynagi). Takip, satırlar, arşiv ve geri bildirim
 * kopyaya geçmez: o ayrı bir haber.
 */
export const oneriKopyala = (ben: Kisi, oneriId: string): string | null => {
  let d = getir();
  const o = oneriBul(d, oneriId);
  if (!o || !yapabilir(ben, "oneriDegerlendir") || !oneriYeri(d, o)) return null;
  const id = kimlik("o");
  const {
    planId: _p,
    planTarihi: _t,
    paketId: _k,
    baslikId: _b,
    gerekce: _g,
    arsiv: _a,
    arsivdenCikti: _ac,
    takip: _tk,
    takipBitis: _tb,
    takipBitiren: _tr,
    yalnizTakip: _y,
    geriBildirim: _gb,
    geriDonus: _gd,
    satirlar: _s,
    // Takip, e-posta yanıtı ve düzeltme turu asılın geçmişi; kopya yeni karar (belgeler/kurallar/oneriler.md: "geçmez").
    takipId: _ti,
    yanitId: _yi,
    duzeltmeNotu: _dn,
    duzeltmeSayisi: _ds,
    // Kopya yeni karar: asılın Weekly'deki "paket bekleniyor"u ona geçmez.
    paketBekleniyor: _pb,
    ...ic
  } = o;
  const kopya: Oneri = { ...ic, id, zaman: simdi(), durum: "degerlendiriliyor", kopyaKaynagi: o.id };
  d = { ...d, oneriler: [kopya, ...d.oneriler] };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "oneriKopyalandi", oneriId: id, veri: { asil: o.id } }));
  return id;
};

/**
 * Kayıt temizliği: tam yönetici deneme sürecinde girilenleri izleriyle
 * siliyor (temizlik.ts). Silinen sayısı döner; temizliğin kendisi tek
 * hareket olarak kalıyor: kimin ne zaman sildiği izlensin.
 */
export const kayitlariTemizle = (ben: Kisi, secim: TemizlikSecimi): number | null => {
  if (!kayitTemizleyebilir(ben) || !secim.turler.length) return null;
  const { yeni, toplam } = temizle(getir(), secim);
  if (!toplam) return 0;
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "kayitTemizlendi", veri: { sayi: String(toplam) } }));
  return toplam;
};

/**
 * Tek öneriyi izleriyle silmek (öneri sayfasında "İzleriyle sil"): toplu
 * temizlikle aynı kural. Hareket silinen öneriye bağlanmıyor (o da iz
 * sayılıp giderdi); başlığı verisinde kalıyor.
 */
export const oneriSil = (ben: Kisi, id: string): number | null => {
  const d = getir();
  const o = oneriBul(d, id);
  if (!o || !oneriSilebilir(ben)) return null;
  const { yeni, toplam } = temizle(d, { turler: ["oneriler"], idler: [id] });
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "oneriSilindi", veri: { baslik: o.haberBasligi, sayi: String(toplam) } }));
  return toplam;
};

/*
 * E-posta yanıtından doğmuş, karara girmemiş öneri planlamacının tek
 * basışıyla izsiz silinir (kullanıcı: muhabir "günaydın" yazınca öneri
 * oluyordu). Plana girmiş, reddedilmiş, takipteki öneriye dokunulmaz.
 */
export const epostaOnerisiSilinir = (ben: Kisi | undefined, d: Durum, o: Oneri) =>
  !!ben && !ben.pasif && (yapabilir(ben, "oneriDegerlendir") || oneriSilebilir(ben)) && o.kanal === "eposta" && (o.durum === "yeni" || o.durum === "degerlendiriliyor") && !oneriPlanKaydi(d, o);

export const epostaOnerisiSil = (ben: Kisi, id: string) => {
  const d = getir();
  const o = oneriBul(d, id);
  if (!o || !epostaOnerisiSilinir(ben, d, o)) return false;
  // Öneri, yazışması ve hareketleri gider; ayrıca "silindi" hareketi yazılmaz.
  const { yeni } = temizle(d, { turler: ["oneriler"], idler: [id] });
  // E-postanın kendisi (yanıt kaydı) kalır, "önerisi yok" sayılır: Gelen yanıtlar'da kopuk bağ kalmasın.
  kaydet({ ...yeni, yanitlar: yeni.yanitlar.map((y) => (y.id === o.yanitId ? { ...y, durum: "oneriYok" as const } : y)) });
  return true;
};

/** Yapay zekanın haber değeri görüşü öneriye bağlı ayrı kayıtta; öneri başına bir tane, yenisi eskisinin yerine. */
export const yzGorusKaydet = (ben: Kisi, oneriId: string, g: Pick<YzGorus, "genel" | "ozet" | "kriterler">) => {
  const d = getir();
  if (!oneriBul(d, oneriId) || !yzGorusuGorur(ben)) return false;
  const id = `yzg-${oneriId}`;
  const yeni: YzGorus = { id, oneriId, kisiId: ben.id, zaman: simdi(), ...g };
  const eski = d.yzGorusleri ?? [];
  kaydet({ ...d, yzGorusleri: eski.some((x) => x.id === id) ? eski.map((x) => (x.id === id ? yeni : x)) : [...eski, yeni] });
  return true;
};

/**
 * Muhabire geri bildirim gönderildi (e-postayı ekran şablondan kuruyor,
 * kişi Outlook'ta ya da telefonda gönderiyor). Kayıtta zamanı ve şablonu.
 */
export const geriBildirimKaydet = (ben: Kisi, oneriId: string, g: { sablonId?: string }) => {
  let d = getir();
  const o0 = oneriBul(d, oneriId);
  // Karar plandaki kayda göre; kaymış kopya da bu yazışla düzeliyor.
  const o = o0 && oneriPlanaGore(d, o0);
  if (!o || !geriBildirimGonderebilir(ben, o)) return false;
  const z = simdi();
  d = {
    ...d,
    oneriler: d.oneriler.map((x) =>
      x.id === o.id ? { ...o, geriDonus: true, geriBildirim: { zaman: z, kisiId: ben.id, ...(g.sablonId ? { sablonId: g.sablonId } : {}) } } : x,
    ),
  };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "geriDonus", oneriId: o.id, planId: o.planId, veri: { sonuc: o.durum, kime: o.muhabirId ?? "" } }));
  return true;
};

/*
 * "Tamamlandı" geri alınıyor (yanlışlıkla onaylanmış): paket yeniden onaylı.
 * Paket yalnız onayla kapandığı için onu yalnız onay yetkilisi açıyor
 * (muhabir onaylanmış sonucu bozamasın). Muhabirin teslim zamanı yalnız bu
 * kapanışta yazıldıysa
 * siliniyor (ölçüme yanlış teslim girmesin).
 */
export const tamamlamaGeriAl = (ben: Kisi, hedef: { paketId?: string }) => {
  const d = getir();
  const p = paketBul(d, hedef.paketId);
  if (!p || !tamamlamaGeriAlabilir(ben, d, p)) return false;
  const z = simdi();
  let yeni: Durum = d;
  // Onayla kapanan pakette teslim zamanı o kapanışın (işaretin anı): geri alınınca o da gidiyor.
  const onaylaKapandi = !!p && d.hareketler.some((h) => h.tip === "paketIsaretOnaylandi" && h.paketId === p.id && h.veri?.tur === "yapildi");
  if (p.durum === "tamamlandi" && !eskiOzelPaket(p) && (yalnizPlanlama(d) || p.masaTakibi))
    yeni = paketGuncelle(yeni, p.id, (x) => {
      // Masanın yayın kararı da geri alınıyor: paket yeniden masanın takibinde, onaylı.
      const { muhabirTeslimi, ...kalan } = x;
      // Üretim bitmeden kapatılmışsa kaldığı durağa döner.
      if (x.uretim?.kapandi) {
        const { kapandi, ...uretim } = x.uretim;
        return { ...kalan, ...(muhabirTeslimi && { muhabirTeslimi }), durum: "uretimde", adim: kapandi.adim, uretim, guncelleme: z };
      }
      if (x.masaTakibi) {
        delete kalan.yayinlandi;
        delete kalan.yayinlanmadi;
      }
      return { ...kalan, durum: "onaylandi", guncelleme: z, ...(muhabirTeslimi && muhabirTeslimi !== x.guncelleme && !onaylaKapandi ? { muhabirTeslimi } : {}) };
    });
  const muhabirId = p.muhabirId;
  kaydet(
    hareketYaz(yeni, {
      kisiId: ben.id,
      tip: "tamamlamaGeriAlindi",
      ...(p.oneriId && { oneriId: p.oneriId }),
      paketId: p.id,
      ...(p.planId && { planId: p.planId }),
      veri: ben.id === muhabirId ? { sahip: "planlama" } : { kime: muhabirId ?? "" },
    }),
  );
  return true;
};

/* Şablonlar ve ayar: yalnız tam yönetici ve Planlama yöneticisi. Kayıtta şablon yoksa varsayılanlardan başlanıyor. */
export const geriBildirimSablonuKaydet = (ben: Kisi, s: GeriBildirimSablonu) => {
  if (!geriBildirimSablonuDuzenler(ben) || !s.ad.trim() || !s.konu.trim() || !s.govde.trim()) return false;
  const d = getir();
  const l = sablonlar(d);
  const yeni = l.some((x) => x.id === s.id) ? l.map((x) => (x.id === s.id ? s : x)) : [...l, s];
  kaydet({ ...d, geriBildirimSablonlari: [...yeni, ...takdirKaydi(d)] });
  return true;
};

export const geriBildirimSablonuSil = (ben: Kisi, id: string) => {
  if (!geriBildirimSablonuDuzenler(ben)) return false;
  const d = getir();
  kaydet({ ...d, geriBildirimSablonlari: [...sablonlar(d).filter((x) => x.id !== id), ...takdirKaydi(d)] });
  return true;
};

/* Sabit kimlikli şablonlar (takdir, planı gönder) aynı koleksiyonda; geri bildirim şablonu yazılırken düşmesin. */
const takdirKaydi = (d: Durum) => (d.geriBildirimSablonlari ?? []).filter((x) => SABIT_SABLONLAR.has(x.id));

/* Sabit kimlikli şablonu yazar; öbür şablonlar yerinde kalır. */
const sabitSablonYaz = (d: Durum, kayit: GeriBildirimSablonu) => {
  const oteki = (d.geriBildirimSablonlari ?? []).filter((x) => x.id !== kayit.id);
  // Kayıtta geri bildirim şablonu yokken yalnız sabiti yazmak varsayılanları silmesin diye onlar da yazılır.
  const liste = oteki.filter((x) => !SABIT_SABLONLAR.has(x.id));
  kaydet({ ...d, geriBildirimSablonlari: [...(liste.length ? liste : VARSAYILAN_SABLONLAR), ...oteki.filter((x) => SABIT_SABLONLAR.has(x.id)), kayit] });
};

/* Takdir bildiriminin şablonu (Ayarlar): geri bildirim şablonlarıyla aynı yetki. */
export const takdirSablonuKaydet = (ben: Kisi, s: Pick<GeriBildirimSablonu, "konu" | "govde" | "cc" | "bcc" | "kollar" | "kolAdresleri" | "programlar">) => {
  if (!geriBildirimSablonuDuzenler(ben) || !s.konu.trim() || !s.govde.trim()) return false;
  // Eski adı (kolAdresleri) kaydedilirken kollar'a geçer, alan düşer (undefined yazılmaz).
  const { kolAdresleri, ...x } = { ...VARSAYILAN_TAKDIR, ...s };
  sabitSablonYaz(getir(), { ...x, ...((x.kollar ?? kolAdresleri) && { kollar: x.kollar ?? kolAdresleri }) });
  return true;
};

/* Stok, Ekonomi, Spor ve Programlar görevinin postası (Ayarlar): PKG geri bildirimiyle aynı yetki ve kollar. */
export const stokGorevSablonuKaydet = (ben: Kisi, s: Pick<GeriBildirimSablonu, "konu" | "govde" | "cc" | "bcc" | "kollar" | "programlar">) => {
  if (!geriBildirimSablonuDuzenler(ben) || !s.konu.trim() || !s.govde.trim()) return false;
  // Kaldırılan Programlar şablonunun CC/BCC'si formda bu şablonun Program sekmesine alındı; eski kayıt düşer.
  const d = getir();
  sabitSablonYaz({ ...d, geriBildirimSablonlari: (d.geriBildirimSablonlari ?? []).filter((y) => y.id !== PROGRAM_GOREV_SABLONU) }, { ...VARSAYILAN_STOK_GOREV, ...s, id: VARSAYILAN_STOK_GOREV.id, ad: VARSAYILAN_STOK_GOREV.ad });
  return true;
};

/* Özel yayın görevinin kalıp postası (Ayarlar): PKG geri bildirimiyle aynı yetki. */
export const ozelGorevSablonuKaydet = (ben: Kisi, s: Pick<GeriBildirimSablonu, "konu" | "govde" | "cc" | "bcc">) => {
  if (!geriBildirimSablonuDuzenler(ben) || !s.konu.trim() || !s.govde.trim()) return false;
  sabitSablonYaz(getir(), { ...VARSAYILAN_OZEL_GOREV, ...s });
  return true;
};

/* Planı gönder şablonu (planGonder.ts): konu zorunlu, metin isteğe bağlı (plan zaten gövde). */
export const planGonderSablonuKaydet = (ben: Kisi, tur: PlanGonderTuru, s: Pick<GeriBildirimSablonu, "konu" | "govde" | "kime" | "gonderen" | "cc" | "bcc" | "ek">) => {
  if (!geriBildirimSablonuDuzenler(ben) || !s.konu.trim()) return false;
  sabitSablonYaz(getir(), { ...VARSAYILAN_PLAN_GONDER[tur], ...s, id: PLAN_GONDER_SABLONU[tur] });
  return true;
};

/*
 * Plan postayla gönderildi: planın üstünde işaret (zarfın yanında saat), hareket
 * yok (posta Posta'da giden balon). Gönderimi kapı yapar; bu yalnız iz.
 * Onaylı Next Day plan içeriği düzenlenemediği için yetki planDuzenle'den.
 */
export const planGonderildi = (ben: Kisi, tur: PlanGonderTuru, id: string) => {
  const d = getir();
  const iz = { zaman: new Date().toISOString(), kisiId: ben.id };
  if (tur === "nextday") {
    const plan = planBul(d, id);
    if (!plan || !planGonderebilir(ben, "nextday", plan)) return false;
    kaydet(planGuncelle(d, id, (p) => ({ ...p, gonderildi: iz })));
    return true;
  }
  const h = d.haftalik.find((x) => x.id === id);
  if (!h || !planGonderebilir(ben, "haftalik", h)) return false;
  kaydet(haftaGuncelle(d, id, (x) => ({ ...x, gonderildi: iz })));
  return true;
};

/*
 * Takdir postası gitti: paket işaretlenir (sayfada "gönderildi", ikinci kez
 * seçili gelmez), hareket kaydına düşer. Postayı kapı gönderiyor; bu yalnız iz.
 */
/** Gönderilen postanın konusu ve metni izde kalıyor: görevlendirme kartı onu gösteriyor. */
const postaIzi = (ben: Kisi, e?: { konu: string; metin: string }) => ({ zaman: simdi(), kisiId: ben.id, ...(e && { konu: e.konu, metin: e.metin }) });

export const takdirBildirildi = (ben: Kisi, paketId: string, e?: { konu: string; metin: string }) => {
  const d = getir();
  const p = paketBul(d, paketId);
  if (!p || !yapabilir(ben, "planDuzenle")) return false;
  const yeni = paketGuncelle(d, paketId, (x) => ({ ...x, takdirBildirimi: postaIzi(ben, e) }));
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "takdirBildirildi", paketId, planId: p.planId, ...(p.oneriId && { oneriId: p.oneriId }) }));
  return true;
};

/*
 * Weekly'nin kabul edilen paketine görevlendirme postası gitti: iz kalemde ve
 * (doğmuşsa) paketlerinde. Next Day'in bildirim sayfası aynı paketi bir daha önermesin.
 */
export const haftalikTakdirBildirildi = (ben: Kisi, haftaId: string, kalemId: string, e?: { konu: string; metin: string }) => {
  let d = getir();
  const k = haftaBul(d, haftaId)?.kalemler.find((x) => x.id === kalemId);
  if (!k || !yapabilir(ben, "haftalikDuzenle")) return false;
  const iz = postaIzi(ben, e);
  d = kalemGuncelle(d, haftaId, kalemId, (x) => ({ ...x, takdirBildirimi: iz }));
  if (d.paketler.some((p) => p.haftalikKalemId === kalemId))
    d = { ...d, paketler: d.paketler.map((p) => (p.haftalikKalemId === kalemId ? { ...p, takdirBildirimi: iz } : p)) };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "takdirBildirildi", haftaId, ...(k.oneriId && { oneriId: k.oneriId }) }));
  return true;
};

/* --- Haftalık plan --- */

/*
 * Görev postası gitmiş kalemin muhabiri değişirse iz düşer: posta eski muhabirdeydi, yenisi "gönderildi" görünüp
 * postasız kalırdı. Muhabir kalemde, bağlı gelişmede ya da dosyada değişebildiği için tek yerde bakılıyor.
 */
const eskiPostaIziniDus = (eski: HaftalikPlan, yeni: HaftalikPlan): HaftalikPlan => {
  const dusen = new Set(
    yeni.kalemler
      .filter((k) => {
        if (!k.takdirBildirimi || kalemKilitli(yeni, k)) return false;
        const o = eski.kalemler.find((x) => x.id === k.id);
        return !!o && o.takdirBildirimi === k.takdirBildirimi && kalemMuhabiri(eski, o) !== kalemMuhabiri(yeni, k);
      })
      .map((k) => k.id),
  );
  return dusen.size ? { ...yeni, kalemler: yeni.kalemler.map((k) => (dusen.has(k.id) ? { ...k, takdirBildirimi: undefined } : k)) } : yeni;
};

const haftaGuncelle = (d: Durum, id: string, f: (h: HaftalikPlan) => HaftalikPlan): Durum => ({
  ...d,
  haftalik: d.haftalik.map((h) => (h.id === id ? eskiPostaIziniDus(h, f(h)) : h)),
});

const kalemGuncelle = (d: Durum, haftaId: string, kalemId: string, f: (k: HaftalikKalem) => HaftalikKalem): Durum =>
  haftaGuncelle(d, haftaId, (h) => ({ ...h, kalemler: h.kalemler.map((k) => (k.id === kalemId ? f(k) : k)) }));

/** Verilen günü içeren haftanın planı; aynı hafta için ikinci plan açılmıyor. */
export const haftalikOlustur = (ben: Kisi, gun: string): { id: string; vardi: boolean } | null => {
  if (!yapabilir(ben, "haftalikDuzenle")) return null;
  const baslangic = haftaBasi(gun);
  let d = getir();
  const var_ = d.haftalik.find((h) => h.baslangic === baslangic);
  if (var_) return { id: var_.id, vardi: true };
  // Kimlik haftadan (Next Day'deki gunPlaniKimligi gibi): bayat görüntüyle iki tarayıcı aynı haftayı açarsa aynı belgeyi yazsın, iki plan doğmasın.
  const id = `hf-${baslangic}`;
  const plan: HaftalikPlan = { id, baslangic, durum: "hazirlik", anaKonular: [], kalemler: [], olusturan: ben.id, olusturma: simdi() };
  d = { ...d, haftalik: [plan, ...d.haftalik] };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "haftalikOlusturuldu", haftaId: id, veri: { tarih: baslangic } }));
  return { id, vardi: false };
};

/** Hazırlık ile toplantı arasında gidip gelebiliyor; kesinleştirme ayrı eylem. */
export const haftalikDurum = (ben: Kisi, id: string, yeni: "hazirlik" | "toplantida") => {
  let d = getir();
  const h = haftaBul(d, id);
  if (!h || h.durum === "kesinlesti" || !planAdimiYapabilir(ben, "hfToplanti") || h.durum === yeni) return false;
  d = haftaGuncelle(d, id, (x) => ({ ...x, durum: yeni }));
  const tip = yeni === "toplantida" ? "haftalikToplantida" : "haftalikHazirliga";
  kaydet(hareketYaz(d, { kisiId: ben.id, tip, haftaId: id, veri: { tarih: h.baslangic, sahip: yeni === "toplantida" ? "yonetim" : "" } }));
  return true;
};

/*
 * Belge görünümünde sıra belgedeki sıra: satır yalnız kendi grubundaki
 * komşusuyla yer değiştiriyor (aynı başlık, aynı gün ve dosya…), dizideki
 * öbür kayıtlar yerinde kalıyor. Uçtaysa null.
 */
const komsuylaDegis = <T>(dizi: T[], secili: (x: T) => boolean, grup: (x: T) => boolean, yon: -1 | 1): T[] | null => {
  const i = dizi.findIndex(secili);
  if (i < 0) return null;
  let j = i + yon;
  while (j >= 0 && j < dizi.length && !grup(dizi[j])) j += yon;
  if (j < 0 || j >= dizi.length) return null;
  const yeni = [...dizi];
  [yeni[i], yeni[j]] = [yeni[j], yeni[i]];
  return yeni;
};

/* "Altına ekle": yeni kayıt belgede basılan satırın hemen arkasına giriyor; satır yoksa yeri değişmiyor. */
const arkasina = <T>(dizi: T[], kimi: (x: T) => string, id: string, sonra?: string): T[] => {
  const x = dizi.find((y) => kimi(y) === id);
  if (!x || !sonra || sonra === id) return dizi;
  const kalan = dizi.filter((y) => kimi(y) !== id);
  const i = kalan.findIndex((y) => kimi(y) === sonra);
  return i < 0 ? dizi : [...kalan.slice(0, i + 1), x, ...kalan.slice(i + 1)];
};
const kimlikOf = (x: { id: string }) => x.id;
/*
 * Sürükle-bırak: öğe bırakıldığı öğenin yerine geçer (aynı listede aşağı inerken
 * arkasına, yukarı çıkarken önüne; başka listeden gelen önüne). Başlık
 * sıralamasıyla (planBaslikYerine) aynı kural.
 */
const yerineKoy = <T>(dizi: T[], kimi: (x: T) => string, id: string, hedef: string): T[] => {
  const i = dizi.findIndex((x) => kimi(x) === id);
  const j = dizi.findIndex((x) => kimi(x) === hedef);
  if (i < 0 || j < 0 || i === j) return dizi;
  const yeni = [...dizi];
  const [x] = yeni.splice(i, 1);
  yeni.splice(j, 0, x);
  return yeni;
};

/* İçerik düzenlemeleri aynı kalıpta: yetki ve kilit tek yerde. */
const haftaIcerik = (ben: Kisi, id: string, f: (h: HaftalikPlan) => HaftalikPlan | null) => {
  const d = getir();
  const h = haftaBul(d, id);
  if (!h || !haftalikDuzenler(ben, h)) return false;
  const yeni = f(h);
  if (!yeni) return false;
  kaydet(haftaGuncelle(d, id, () => yeni));
  return true;
};

export interface AnaKonuGirdisi {
  id?: string;
  /** Havuzdaki başlık. */
  baslikId?: string;
  /** Havuzda yoksa açılan yeni başlık (kalemdeki gibi havuza giriyor). */
  yeniBaslik?: string;
  metin: string;
}

/*
 * Ana dosyanın başlığı havuzdan seçiliyor ya da yeni açılıyor; ikisi de
 * yoksa (belgede yalnız durum özeti düzeltildi) eski başlık yerinde kalıyor.
 */
export const anaKonuKaydet = (ben: Kisi, haftaId: string, g: AnaKonuGirdisi, sonra?: string) => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  if (!h || !haftalikDuzenler(ben, h)) return false;
  const eski = g.id ? h.anaKonular.find((a) => a.id === g.id) : undefined;
  if (g.id && !eski) return false;
  let baslikId = g.baslikId || undefined;
  if (!baslikId && g.yeniBaslik?.trim()) {
    if (!yapabilir(ben, "baslikYonet")) return false;
    // Aynı adla havuzda varsa o (dosyaAc): havuz ikiye bölünmesin.
    [baslikId, d] = dosyaAc(d, g.yeniBaslik);
  }
  const havuz = baslikId ? baslikBul(d, baslikId) : undefined;
  if (baslikId && !havuz) return false;
  const baslik = havuz ? { baslik: havuz.ad, baslikId: havuz.id } : eski ? { baslik: eski.baslik, ...(eski.baslikId && { baslikId: eski.baslikId }) } : undefined;
  if (!baslik) return false;
  const alanlar = { ...baslik, metin: g.metin.trim() };
  if (eski && eski.baslik === alanlar.baslik && eski.baslikId === alanlar.baslikId && eski.metin === alanlar.metin) return true;
  d = haftayaDosya(d, haftaId, baslikId);
  kaydet(
    haftaGuncelle(d, haftaId, (x) => {
      if (eski) return { ...x, anaKonular: x.anaKonular.map((a) => (a.id === eski.id ? { id: a.id, ...alanlar } : a)) };
      const id = kimlik("ak");
      return { ...x, anaKonular: arkasina([...x.anaKonular, { id, ...alanlar }], kimlikOf, id, sonra) };
    }),
  );
  return true;
};

export const anaKonuSil = (ben: Kisi, haftaId: string, id: string) =>
  haftaIcerik(ben, haftaId, (h) => ({ ...h, anaKonular: h.anaKonular.filter((a) => a.id !== id) }));

export const anaKonuTasi = (ben: Kisi, haftaId: string, id: string, yon: -1 | 1) =>
  haftaIcerik(ben, haftaId, (h) => {
    const i = h.anaKonular.findIndex((a) => a.id === id);
    const j = i + yon;
    if (i < 0 || j < 0 || j >= h.anaKonular.length) return null;
    const yeni = [...h.anaKonular];
    [yeni[i], yeni[j]] = [yeni[j], yeni[i]];
    return { ...h, anaKonular: yeni };
  });

export interface KalemGirdisi {
  id?: string;
  tarih?: string;
  baslikId?: string;
  /** Dosya havuzda yoksa açılıyor. */
  yeniBaslik?: string;
  baslik?: string;
  yer?: string;
  metin: string;
  tur: IcerikTuru;
  bicimler: Bicim[];
  paketBasligi?: string;
  /** "Paket iste": Strap'siz paket önerisi (HaftalikKalem.paketIstendi). */
  paketIstendi?: boolean;
  muhabirler: string[];
  muhabirTbc?: boolean;
  /** Paketin yapılması kesin değil (HaftalikKalem.yapimTbc); verilmezse kalemdeki değer kalır. */
  yapimTbc?: boolean;
  /* In-house PKG (HaftalikKalem.inhouse); verilmezse kalemdeki değer kalır. */
  inhouse?: boolean;
  muhabirAdi?: string;
  kararNotu?: string;
  ekTalep?: string;
  not?: string;
  aylikOlayId?: string;
  /** "Stok ve programlar" kaleminin teslim günü (haftalik.ts → teslimGunuSorulur). */
  teslimGunu?: string;
  /** Paket kaleminin bağlandığı gelişme kalemi (aynı gün ve dosya); boş değer bağı kaldırır, verilmezse kalır. */
  gelismeKalemId?: string;
  /* Next Day gelişmesinin alanları; düzeltmede verilmeyen (undefined) alan kalır, boş değer siler. */
  saat?: string;
  program?: ProgramSatiri[];
  teams?: HaftalikKalem["teams"];
  muhabirYerleri?: Record<string, string>;
  kaynakTuru?: KaynakTuru;
  kaynakAdi?: string;
  onerenId?: string;
  ulaySot?: boolean;
  inhouseTakip?: boolean;
  /* Metnin ve Strap'in biçimleri; verilmezse eskisi yeni metne taşınır (metinVurgu.ts → vurguYaz). */
  vurgu?: MetinVurgusu[];
  strapVurgu?: MetinVurgusu[];
  teslim?: string;
  yayinSaati?: string;
  slug?: string;
  sahaGerekli?: boolean;
}

/*
 * Yeni dosya havuza giriyor: Next Day'de de aynı başlık kullanılacak. Haftanın
 * dosya listesi her hafta boş başladığı için eski başlık yeniden yazılıyor;
 * aynı adlı başlık havuzda varsa o (pasifse yeniden etkin), havuz ikiye bölünmesin.
 */
const dosyaAc = (d: Durum, ad?: string, ulke?: Ulke): [string | undefined, Durum] => {
  const temiz = ad?.trim();
  if (!temiz) return [undefined, d];
  const var_ = adiylaBaslik(d, temiz);
  if (var_) return [var_.id, var_.aktif ? d : { ...d, basliklar: d.basliklar.map((b) => (b.id === var_.id ? { ...b, aktif: true } : b)) }];
  const id = kimlik("b");
  return [id, { ...d, basliklar: [...d.basliklar, { id, ad: temiz, ...(ulke && { ulke }), aktif: true }] }];
};

/** Dosya bu haftanın listesine giriyor; kalemi silinse de o hafta seçilebilir kalıyor. */
const haftayaDosya = (d: Durum, haftaId: string, baslikId?: string): Durum => {
  const h = baslikId ? haftaBul(d, haftaId) : undefined;
  if (!h || !baslikId || h.dosyalar?.includes(baslikId)) return d;
  return haftaGuncelle(d, haftaId, (x) => ({ ...x, dosyalar: [...(x.dosyalar ?? []), baslikId] }));
};

/*
 * Günün dosyası Next Day'in başlığı gibi (kullanıcı: haftalıktaki gün gündemi Next Day'in
 * başlık altıyla birebir aynı olsun): başlığın muhabirleri (yer, muhabire not), TBC, LIVE.
 * Dosyanın bir kalemi Next Day'e geçtiyse bilgi de geçti, değişikliği oraya gitmez: kilitli.
 */
export const haftaDosyasi = (h: HaftalikPlan, tarih: string, baslikId: string): HaftaDosyasi =>
  h.dosyaBilgileri?.find((x) => x.tarih === tarih && x.baslikId === baslikId) ?? { tarih, baslikId, muhabirler: [] };
export const haftaDosyasiKilitli = (h: HaftalikPlan, tarih: string, baslikId: string) =>
  h.kalemler.some((k) => (k.tarih ?? "") === tarih && k.baslikId === baslikId && !!k.aktarim?.planId);

export const haftaDosyasiDegistir = (ben: Kisi, haftaId: string, tarih: string, baslikId: string, f: (x: HaftaDosyasi) => HaftaDosyasi) =>
  haftaIcerik(ben, haftaId, (h) => {
    if (!baslikId || haftaDosyasiKilitli(h, tarih, baslikId)) return null;
    const yeni = f(haftaDosyasi(h, tarih, baslikId));
    const bos = dosyaBos(yeni);
    const digerleri = (h.dosyaBilgileri ?? []).filter((x) => !(x.tarih === tarih && x.baslikId === baslikId));
    return { ...h, dosyaBilgileri: bos ? digerleri : [...digerleri, yeni] };
  });

/* Çıkarılan muhabir bağlı olduğu gelişmelerden de çıkar; yeri değişince gelişmedeki yeri de (çıktı orada yazıyor). */
export const haftaDosyaMuhabiri = (ben: Kisi, haftaId: string, tarih: string, baslikId: string, kisiId: string, g: { yer?: string; saat?: string; not?: string } | null) =>
  haftaIcerik(ben, haftaId, (h) => {
    if (!baslikId || haftaDosyasiKilitli(h, tarih, baslikId)) return null;
    const x = haftaDosyasi(h, tarih, baslikId);
    const m = { kisiId, ...(g?.yer?.trim() && { yer: g.yer.trim() }), ...(/^\d{2}:\d{2}$/.test(g?.saat ?? "") && { saat: g!.saat }), ...(g?.not?.trim() && { not: g.not.trim() }) };
    const var_ = x.muhabirler.some((y) => y.kisiId === kisiId);
    // Muhabir atanınca TBC kalkar (Next Day'deki gibi).
    const yeni: HaftaDosyasi = !g
      ? { ...x, muhabirler: x.muhabirler.filter((y) => y.kisiId !== kisiId) }
      : { ...x, muhabirTbc: undefined, muhabirler: var_ ? x.muhabirler.map((y) => (y.kisiId === kisiId ? m : y)) : [...x.muhabirler, m] };
    const bagli = new Set(dosyaGelismeleri(h, tarih, baslikId).filter((k) => k.muhabirler.includes(kisiId) && !kalemKilitli(h, k)).map((k) => k.id));
    const y = dosyaYaz(h, yeni);
    return bagli.size && (!g || var_ || "yer" in g) ? { ...y, kalemler: y.kalemler.map((k) => (bagli.has(k.id) ? (g ? kalemMuhabirYeri(k, kisiId, m.yer) : kalemdenMuhabir(k, kisiId)) : k)) } : y;
  });
/*
 * Haftalıkta muhabirin şehri her hâlükârda değişir (kullanıcı): dosyanın kendi muhabirinde, paketten gelende (kalemin
 * ya da masanın görevli paketinin) ve Next Day'e geçmiş, öbür alanları kilitli dosyada. Muhabirle aynı yeri gösteren
 * paket satırı da değişir; paket bilerek başka yerdeyse onun yeri kalır. Geçmiş günün planındaki başlığa da yazılır.
 */
export const haftaMuhabirSehri = (ben: Kisi, haftaId: string, tarih: string, baslikId: string, kisiId: string, yazilan: string): boolean => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  if (!h || !haftalikDuzenler(ben, h)) return false;
  const sehir = sehirAr(kisiBul(d, kisiId)?.sehir);
  const yer = yazilan.trim() === sehir ? "" : yazilan.trim();
  const dosya = haftaDosyasi(h, tarih, baslikId);
  const kalemler = h.kalemler.filter((k) => (k.tarih ?? "") === tarih && (k.baslikId ?? "") === baslikId && k.muhabirler.includes(kisiId));
  const gorevli = dosyaGorevPaketleri(d, h, tarih, baslikId).filter((p) => p.muhabirId === kisiId);
  const kutuda = dosya.muhabirler.find((m) => m.kisiId === kisiId);
  const eski = kutuda?.yer || kalemler.map((k) => k.muhabirYerleri?.[kisiId]).find(Boolean) || gorevliMuhabirYeri(gorevli, kisiId) || sehir;
  if ((yer || sehir) === eski) return true;
  const kalemIdleri = new Set(kalemler.map((k) => k.id));
  d = haftaGuncelle(d, haftaId, (x) => {
    const y = kutuda ? dosyaYaz(x, { ...dosya, muhabirler: dosya.muhabirler.map((m) => { if (m.kisiId !== kisiId) return m; const { yer: _y, ...r } = m; return { ...r, ...(yer && { yer }) }; }) }) : x;
    return {
      ...y,
      kalemler: y.kalemler.map((k) => {
        if (!kalemIdleri.has(k.id)) return k;
        const z = kalemMuhabirYeri(k, kisiId, yer);
        return kalemPaketli(k) && k.muhabirler[0] === kisiId && k.yer?.trim() === eski ? { ...z, yer: yer || sehir } : z;
      }),
    };
  });
  const dogan = new Set([...gorevli.map((p) => p.id), ...kalemler.flatMap((k) => k.aktarim?.paketId ?? [])]);
  d = { ...d, paketler: d.paketler.map((p) => ((dogan.has(p.id) || (!!p.haftalikKalemId && kalemIdleri.has(p.haftalikKalemId))) && p.muhabirId === kisiId && !p.inhouse && (p.yer || sehirAr(p.sehir)) === eski ? paketeYer(p, yer || sehir) : p)) };
  kaydet(d);
  for (const planId of new Set(h.kalemler.filter((k) => (k.tarih ?? "") === tarih && (k.baslikId ?? "") === baslikId).flatMap((k) => k.aktarim?.planId ?? []))) {
    const pb = planBul(d, planId)?.basliklar.find((b) => b.baslikId === baslikId);
    if (pb) planMuhabirGuncelle(ben, planId, pb.id, kisiId, { yer: yer || undefined });
  }
  return true;
};
const dosyaYaz = (h: HaftalikPlan, yeni: HaftaDosyasi): HaftalikPlan => {
  const digerleri = (h.dosyaBilgileri ?? []).filter((x) => !(x.tarih === yeni.tarih && x.baslikId === yeni.baslikId));
  return { ...h, dosyaBilgileri: dosyaBos(yeni) ? digerleri : [...digerleri, yeni] };
};
const kalemMuhabirYeri = (k: HaftalikKalem, kisiId: string, yer?: string): HaftalikKalem => {
  const { [kisiId]: _, ...yerler } = k.muhabirYerleri ?? {};
  const y = yer?.trim() ? { ...yerler, [kisiId]: yer.trim() } : yerler;
  return { ...k, muhabirYerleri: Object.keys(y).length ? y : undefined };
};
const kalemdenMuhabir = (k: HaftalikKalem, kisiId: string): HaftalikKalem => ({ ...kalemMuhabirYeri(k, kisiId), muhabirler: k.muhabirler.filter((x) => x !== kisiId) });

/*
 * Weekly'de kutular arası bağ (planBag.ts; Next Day'deki planBagTasi'nın eşi): dosyanın kutusundaki muhabir, ekip
 * üyesi, Schedule ya da canlı gelişmeye bağlanır, başka gelişmeye geçer ya da bağı kalkıp kutuya döner. Kayıt silinmez.
 */
export interface HaftaBagYeri {
  tarih: string;
  baslikId: string;
  gelismeId?: string;
}
export const haftaBagTasi = (ben: Kisi, haftaId: string, tur: BagTuru, id: string, kaynak: HaftaBagYeri, hedef: HaftaBagYeri) =>
  haftaIcerik(ben, haftaId, (h) => {
    const kalem = (gid?: string) => (gid ? h.kalemler.find((k) => k.id === gid && !kalemPaketli(k)) : undefined);
    const kg = kalem(kaynak.gelismeId);
    const hg = kalem(hedef.gelismeId);
    if ((kaynak.gelismeId && !kg) || (hedef.gelismeId && !hg) || (kg && kalemKilitli(h, kg)) || (hg && kalemKilitli(h, hg))) return null;
    const yer = hg ? { tarih: hg.tarih ?? "", baslikId: hg.baslikId ?? "" } : { tarih: hedef.tarih, baslikId: hedef.baslikId };
    const ayniYer = yer.tarih === kaynak.tarih && yer.baslikId === kaynak.baslikId;
    if (ayniYer && kg === hg && !(tur === "canli")) return null;
    // Dosyasız gelişmenin kutusu yok: yalnız oradan bir dosyaya ya da gelişmeye taşınır.
    if (!hg && !yer.baslikId) return null;
    const kilitli = (t: string, b: string) => !!b && haftaDosyasiKilitli(h, t, b);
    let y = h;
    const kalemYaz = (gid: string, f: (k: HaftalikKalem) => HaftalikKalem) => (y = { ...y, kalemler: y.kalemler.map((k) => (k.id === gid ? f(k) : k)) });
    const dosya = (t: string, b: string, f: (x: HaftaDosyasi) => HaftaDosyasi) => (y = dosyaYaz(y, f(haftaDosyasi(y, t, b))));
    if (tur === "canli") {
      const c = h.canlilar?.find((x) => x.id === id);
      if (!c || c.aktarim || !yer.baslikId || (c.gelismeKalemId === hg?.id && ayniYer)) return null;
      const { gelismeKalemId: _, ...yalin } = c;
      return { ...h, canlilar: h.canlilar!.map((x) => (x.id === id ? { ...yalin, tarih: yer.tarih, baslikId: yer.baslikId, ...(hg && { gelismeKalemId: hg.id }) } : x)) };
    }
    const kaynakta = haftaDosyasi(h, kaynak.tarih, kaynak.baslikId);
    // Kutunun kendisi değişecekse dosyanın kilidine bakılır (Next Day'e geçmiş dosyanın bilgisi oraya gitmezdi).
    if ((!kg && !(tur === "muhabir" && ayniYer) && kilitli(kaynak.tarih, kaynak.baslikId)) || (!hg && kilitli(yer.tarih, yer.baslikId))) return null;
    if (tur === "muhabir") {
      const m = kaynakta.muhabirler.find((x) => x.kisiId === id) ?? [kg, ...dosyaGelismeleri(h, kaynak.tarih, kaynak.baslikId)].filter((k) => k?.muhabirler.includes(id)).map((k) => ({ kisiId: id, ...(k!.muhabirYerleri?.[id] && { yer: k!.muhabirYerleri[id] }) }))[0];
      if (!m) return null;
      if (kg) kalemYaz(kg.id, (k) => kalemdenMuhabir(k, id));
      if (hg) kalemYaz(hg.id, (k) => (k.muhabirler.includes(id) ? k : kalemMuhabirYeri({ ...k, muhabirTbc: undefined, muhabirler: [...k.muhabirler, id] }, id, m.yer)));
      if (yer.baslikId && !kilitli(yer.tarih, yer.baslikId)) dosya(yer.tarih, yer.baslikId, (x) => (x.muhabirler.some((z) => z.kisiId === id) ? x : { ...x, muhabirTbc: undefined, muhabirler: [...x.muhabirler, m] }));
      // Başka dosyaya geçtiyse eski kutusundan çıkar; orada başka gelişmeye bağlıysa kalır.
      if (!ayniYer && kaynak.baslikId && !kilitli(kaynak.tarih, kaynak.baslikId) && !dosyaGelismeleri(y, kaynak.tarih, kaynak.baslikId).some((k) => k.muhabirler.includes(id))) dosya(kaynak.tarih, kaynak.baslikId, (x) => ({ ...x, muhabirler: x.muhabirler.filter((z) => z.kisiId !== id) }));
      return y;
    }
    if (tur === "team") {
      const t = (kg ? kg.teams : kaynakta.teams)?.find((x) => teamAnahtari(x) === id);
      if (!t) return null;
      const cikar_ = (l?: TeamUyesi[]) => teamKat(l?.filter((x) => teamAnahtari(x) !== id));
      if (kg) kalemYaz(kg.id, (k) => ({ ...k, teams: cikar_(k.teams) }));
      else dosya(kaynak.tarih, kaynak.baslikId, (x) => ({ ...x, teams: cikar_(x.teams) }));
      if (hg) kalemYaz(hg.id, (k) => ({ ...k, teams: teamKat(k.teams, [t]) }));
      else dosya(yer.tarih, yer.baslikId, (x) => ({ ...x, teams: teamKat(x.teams, [t]) }));
      return y;
    }
    const p = programTemiz(kg ? kg.program : kaynakta.program);
    if (!p) return null;
    if (kg) kalemYaz(kg.id, (k) => ({ ...k, program: undefined }));
    else dosya(kaynak.tarih, kaynak.baslikId, (x) => ({ ...x, program: undefined }));
    if (hg) kalemYaz(hg.id, (k) => ({ ...k, program: programKat(k.program, p) }));
    else dosya(yer.tarih, yer.baslikId, (x) => ({ ...x, program: programKat(x.program, p) }));
    return y;
  });

/** Gelişmenin bağlarının tek kayıtta yazılması ("Bağla" penceresi). Bağı kalkan ekip üyesi ve Schedule dosyanın kutusuna döner. */
export const haftaGelismeBagYaz = (ben: Kisi, haftaId: string, kalemId: string, g: GelismeBagi) =>
  haftaIcerik(ben, haftaId, (h) => {
    const k = h.kalemler.find((x) => x.id === kalemId);
    if (!k || kalemPaketli(k) || kalemKilitli(h, k)) return null;
    const yerler = Object.fromEntries(g.muhabirler.filter((m) => m.yer?.trim()).map((m) => [m.kisiId, m.yer!.trim()]));
    const program = programTemiz(g.program);
    const yeni: HaftalikKalem = {
      ...k,
      muhabirler: g.muhabirler.map((m) => m.kisiId),
      muhabirYerleri: Object.keys(yerler).length ? yerler : undefined,
      muhabirTbc: !g.muhabirler.length && (g.muhabirTbc ?? k.muhabirTbc) ? true : undefined,
      teams: teamKat(g.teams),
      program,
    };
    const y = { ...h, kalemler: h.kalemler.map((x) => (x.id === kalemId ? yeni : x)) };
    const tarih = k.tarih ?? "";
    if (!k.baslikId) return y;
    const canlilar = h.canlilar?.map((c) => {
      if (c.aktarim || c.tarih !== tarih || c.baslikId !== k.baslikId || g.canlilar.includes(c.id) === (c.gelismeKalemId === kalemId)) return c;
      const { gelismeKalemId: _, ...yalin } = c;
      return g.canlilar.includes(c.id) ? { ...yalin, gelismeKalemId: kalemId } : yalin;
    });
    const son = { ...y, ...(canlilar && { canlilar }) };
    if (haftaDosyasiKilitli(h, tarih, k.baslikId)) return son;
    const x = haftaDosyasi(h, tarih, k.baslikId);
    const kutu = kutudanBag({ muhabirler: x.muhabirler, teams: x.teams, program: x.program }, { muhabirler: k.muhabirler.map((kisiId) => ({ kisiId, ...(k.muhabirYerleri?.[kisiId] && { yer: k.muhabirYerleri[kisiId] }) })), teams: k.teams, program: k.program }, g);
    return dosyaYaz(son, { ...x, ...kutu, ...(kutu.muhabirler.length && { muhabirTbc: undefined }) });
  });

/** Dosyanın kendi ekibi ve Schedule'u (kutudan ekleme, düzeltme, silme). */
export const haftaDosyaEkip = (ben: Kisi, haftaId: string, tarih: string, baslikId: string, g: { teams?: TeamUyesi[]; program?: ProgramSatiri[] }) =>
  haftaDosyasiDegistir(ben, haftaId, tarih, baslikId, (x) => ({ ...x, ...("teams" in g && { teams: teamKat(g.teams) }), ...("program" in g && { program: programTemiz(g.program) }) }));

/** Bir gelişmeye bağlanacakların tamamı ("Bağla" penceresinin kaydı). */
export interface GelismeBagi {
  muhabirler: GelismeMuhabiri[];
  teams: TeamUyesi[];
  program: ProgramSatiri[];
  canlilar: string[];
  /** Weekly gelişmesinin "muhabir belli değil"i; verilmezse kayıttaki kalır. */
  muhabirTbc?: boolean;
}
/* Pencereden sonra kutunun hali: gelişmeye alınan ekip kutudan çıkar, gelişmeden çıkarılan kutuya döner; muhabir hep kutuda. */
const kutudanBag = (kutu: { muhabirler: PlanMuhabiri[]; teams?: TeamUyesi[]; program?: ProgramSatiri[] }, eski: { muhabirler: GelismeMuhabiri[]; teams?: TeamUyesi[]; program?: ProgramSatiri[] }, g: GelismeBagi) => {
  const alinan = new Set(g.teams.map(teamAnahtari));
  const muhabirler = [...kutu.muhabirler];
  for (const m of [...eski.muhabirler, ...g.muhabirler]) if (!muhabirler.some((x) => x.kisiId === m.kisiId)) muhabirler.push(m);
  const yeniProgram = programTemiz(g.program);
  return {
    muhabirler,
    teams: teamKat(kutu.teams?.filter((x) => !alinan.has(teamAnahtari(x))), eski.teams?.filter((x) => !alinan.has(teamAnahtari(x)))),
    // Kutudaki Schedule satırı pencerede gelişmeye alındıysa kutuda kalmaz; gelişmenin Schedule'u kapatıldıysa kutuya döner.
    program: programKat(kutu.program?.filter((x) => !yeniProgram?.some((y) => y.saat === x.saat && y.olay === x.olay.trim())), yeniProgram ? undefined : eski.program),
  };
};


/*
 * Dosyayı günden çıkarır (Next Day'in "Plandan çıkar"ı, planBaslikCikar): gelişmeleri, canlı ve nafizeleri, muhabir
 * bilgisi gider; öneriden gelen yeniden değerlendirmeye döner (kalemSil gibi). Paketi olan ya da bir kaydı Next Day'e
 * geçmiş dosya çıkmaz.
 */
export const haftaDosyaCikarilabilir = (h: HaftalikPlan, tarih: string, baslikId: string) => {
  const ayni = (x: { tarih?: string; baslikId?: string }) => (x.tarih ?? "") === tarih && x.baslikId === baslikId;
  return !!baslikId && !h.kalemler.some((k) => ayni(k) && (kalemPaketli(k) || kalemKilitli(h, k))) && ![...(h.canlilar ?? []), ...(h.nafizeler ?? [])].some((x) => ayni(x) && !!x.aktarim);
};
export const haftaDosyaCikar = (ben: Kisi, haftaId: string, tarih: string, baslikId: string) => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  if (!h || !haftalikDuzenler(ben, h) || !haftaDosyaCikarilabilir(h, tarih, baslikId)) return false;
  const ayni = (x: { tarih?: string; baslikId?: string }) => (x.tarih ?? "") === tarih && x.baslikId === baslikId;
  const oneriler = new Set(h.kalemler.filter((k) => ayni(k) && k.oneriId).map((k) => k.oneriId));
  d = haftaGuncelle(d, haftaId, (x) => ({
    ...x,
    kalemler: x.kalemler.filter((k) => !ayni(k)),
    ...(x.canlilar && { canlilar: x.canlilar.filter((c) => !ayni(c)) }),
    ...(x.nafizeler && { nafizeler: x.nafizeler.filter((n) => !ayni(n)) }),
    ...(x.dosyaBilgileri && { dosyaBilgileri: x.dosyaBilgileri.filter((b) => !ayni(b)) }),
  }));
  if (oneriler.size) d = { ...d, oneriler: d.oneriler.map((o) => (oneriler.has(o.id) ? { ...o, durum: "degerlendiriliyor" } : o)) };
  kaydet(d);
  return true;
};

/*
 * Dosyayı aynı günün başka dosyasına katar (Next Day'in "Başka başlığa kat"ı):
 * kalemler, canlı ve nafizeler, muhabirler hedefe geçer. Next Day'e geçmiş kayıt kalır.
 */
export const haftaDosyaKat = (ben: Kisi, haftaId: string, tarih: string, kaynak: string, hedef: string) =>
  haftaIcerik(ben, haftaId, (h) => {
    if (!kaynak || !hedef || kaynak === hedef) return null;
    const ayni = (x: { tarih?: string; baslikId?: string }) => (x.tarih ?? "") === tarih && x.baslikId === kaynak;
    const k = haftaDosyasi(h, tarih, kaynak);
    const hd = haftaDosyasi(h, tarih, hedef);
    const birlesik: HaftaDosyasi = {
      ...hd,
      muhabirler: [...hd.muhabirler, ...k.muhabirler.filter((m) => !hd.muhabirler.some((y) => y.kisiId === m.kisiId))],
      ...((hd.live || k.live) && { live: true as const }),
      teams: teamKat(hd.teams, k.teams),
      program: programKat(hd.program, k.program),
    };
    if (birlesik.muhabirler.length) delete birlesik.muhabirTbc;
    else if (hd.muhabirTbc || k.muhabirTbc) birlesik.muhabirTbc = true;
    const dosyalar = (h.dosyaBilgileri ?? []).filter((x) => !(x.tarih === tarih && (x.baslikId === kaynak || x.baslikId === hedef)));
    /*
     * Next Day'e geçmiş dosyanın bilgisi kilitli (haftaDosyasiDegistir'in kuralı): kaynağın aktarılmış
     * kalemleri yerinde kalırken muhabirleri silinip hedefe yazılıyor, hedef aktarılmışsa kilitli bilgisi
     * değişiyordu. O durumda muhabir/TBC/LIVE yerinde kalır, yalnız açık kayıtlar geçer.
     */
    const kilit = haftaDosyasiKilitli(h, tarih, kaynak) || haftaDosyasiKilitli(h, tarih, hedef);
    return {
      ...h,
      kalemler: h.kalemler.map((x) => (ayni(x) && !x.aktarim?.planId ? { ...x, baslikId: hedef } : x)),
      canlilar: h.canlilar?.map((x) => (ayni(x) && !x.aktarim ? { ...x, baslikId: hedef } : x)),
      nafizeler: h.nafizeler?.map((x) => (ayni(x) && !x.aktarim ? { ...x, baslikId: hedef } : x)),
      dosyaBilgileri: kilit ? h.dosyaBilgileri : dosyaBos(birlesik) ? dosyalar : [...dosyalar, birlesik],
      dosyalar: h.dosyalar?.includes(hedef) ? h.dosyalar : [...(h.dosyalar ?? []), hedef],
    };
  });

/** Kalemi ekler ya da düzeltir; karar, ön inceleme ve öneri bağı düzeltmede korunuyor. */
/*
 * Masa tek yoldan (kullanıcı: masayı nereden değiştirirsem değiştireyim hepsi aynı yola çıksın; Stok'ta
 * haberi programa çevirince görevlendirme postasının CC'si muhabirin ilk masasında kalıyordu). Öneri,
 * Weekly/Stok kalemleri ve paketi aynı masayı taşır. Paket yalnız üretime girmeden (taslak, değerlendirmede,
 * görevsiz onaylı) değişir: üretimdeki paketin akışı masaya bağlı (oneriDuzenle'deki kural).
 */
export const masaYay = (d: Durum, oneriId: string | undefined, yeni: IcerikTuru, kalemHaric?: string): Durum => {
  if (!oneriId) return d;
  const o = oneriBul(d, oneriId);
  // Saha görevinin ayrı işi kendi masasını taşır, önerininkini izlemez.
  const paketDegisir = (p: Paket) => p.oneriId === oneriId && !p.sahaNo && p.tur !== yeni && p.tur !== "ozel" && (p.durum === "taslak" || p.durum === "degerlendiriliyor" || (p.durum === "onaylandi" && !p.gorev));
  return {
    ...d,
    oneriler: o && o.tur !== yeni ? d.oneriler.map((x) => (x.id === oneriId ? { ...x, tur: yeni } : x)) : d.oneriler,
    haftalik: d.haftalik.some((h) => h.kalemler.some((k) => k.oneriId === oneriId && k.id !== kalemHaric && k.tur !== yeni))
      ? d.haftalik.map((h) => (h.kalemler.some((k) => k.oneriId === oneriId && k.id !== kalemHaric && k.tur !== yeni) ? { ...h, kalemler: h.kalemler.map((k) => (k.oneriId === oneriId && k.id !== kalemHaric && k.tur !== yeni ? { ...k, tur: yeni } : k)) } : h))
      : d.haftalik,
    paketler: d.paketler.some(paketDegisir) ? d.paketler.map((p) => (paketDegisir(p) ? { ...p, tur: yeni, guncelleme: simdi() } : p)) : d.paketler,
  };
};

export const kalemKaydet = (ben: Kisi, haftaId: string, g: KalemGirdisi, sonra?: string): string | null => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  // Strap'siz paketin gelişmesi çıkarılınca kalem paket isteği olarak kalır.
  if (!h || !haftalikDuzenler(ben, h) || !(kalemIcerigiVar(g) || (g.id && g.paketIstendi && g.bicimler.some((b) => b !== "canli")))) return null;
  if (g.tarih && (g.tarih < h.baslangic || g.tarih > haftaSonu(h.baslangic))) return null;
  let baslikId = g.baslikId || undefined;
  if (!baslikId && g.yeniBaslik?.trim()) {
    if (!yapabilir(ben, "baslikYonet")) return null;
    [baslikId, d] = dosyaAc(d, g.yeniBaslik);
  }
  d = haftayaDosya(d, haftaId, baslikId);
  const alanlar = {
    tarih: g.tarih || undefined,
    baslikId,
    baslik: g.baslik?.trim() || undefined,
    yer: g.yer?.trim() || undefined,
    metin: g.metin.trim(),
    tur: g.tur,
    bicimler: g.bicimler,
    paketBasligi: g.bicimler.some((b) => b !== "canli") ? g.paketBasligi?.trim() || undefined : undefined,
    paketIstendi: g.paketIstendi && g.bicimler.some((b) => b !== "canli") ? (true as const) : undefined,
    // In-house PKG'de muhabir ve TBC yok (görevlendiren Output); yalnız paketli kalemde anlamlı.
    muhabirler: g.inhouse ? [] : g.muhabirler,
    // TBC yalnız muhabir seçilmemişken: atanınca belirsizlik kalmadı.
    muhabirTbc: g.muhabirTbc && !g.inhouse && !g.muhabirler.length ? (true as const) : undefined,
    ...(g.yapimTbc !== undefined && { yapimTbc: g.yapimTbc && g.bicimler.some((b) => b !== "canli") ? (true as const) : undefined }),
    ...(g.inhouse !== undefined && {
      inhouse: g.inhouse && g.bicimler.some((b) => b !== "canli") ? (true as const) : undefined,
      muhabirAdi: g.inhouse ? g.muhabirAdi?.trim() || undefined : undefined,
    }),
    kararNotu: g.kararNotu?.trim() || undefined,
    ekTalep: g.ekTalep?.trim() || undefined,
    not: g.not?.trim() || undefined,
    ...(g.aylikOlayId && { aylikOlayId: g.aylikOlayId }),
    // Kalem bir güne geçince (ya da paketsiz kalınca) teslim günü düşer: paketin günü artık kalemin günü.
    teslimGunu: teslimGunuSorulur({ tarih: g.tarih || undefined, bicimler: g.bicimler }) ? gecerliGun(g.teslimGunu) : undefined,
    ...(g.saat !== undefined && { saat: /^\d{2}:\d{2}$/.test(g.saat) ? g.saat : undefined }),
    ...(g.program !== undefined && { program: g.program.filter((x) => x.olay.trim()).length ? g.program.filter((x) => x.olay.trim()).map((x) => ({ saat: x.saat, olay: x.olay.trim() })) : undefined }),
    ...(g.teams !== undefined && { teams: g.teams.length ? g.teams : undefined }),
    // Yer yalnız kalemin muhabirleri için ve doluysa.
    ...(g.muhabirYerleri !== undefined && {
      muhabirYerleri: (() => {
        const y = Object.fromEntries(Object.entries(g.muhabirYerleri).filter(([id, x]) => g.muhabirler.includes(id) && x.trim()).map(([id, x]) => [id, x.trim()]));
        return Object.keys(y).length ? y : undefined;
      })(),
    }),
    ...(g.kaynakTuru !== undefined && { kaynakTuru: g.kaynakTuru || undefined }),
    ...(g.kaynakAdi !== undefined && { kaynakAdi: g.kaynakAdi.trim() || undefined }),
    ...(g.gelismeKalemId !== undefined && { gelismeKalemId: g.gelismeKalemId || undefined }),
    ...(g.onerenId !== undefined && { onerenId: g.onerenId || undefined }),
    ...(g.ulaySot !== undefined && { ulaySot: g.ulaySot ? (true as const) : undefined }),
    ...(g.inhouseTakip !== undefined && { inhouseTakip: g.inhouseTakip ? (true as const) : undefined }),
    ...(g.teslim !== undefined && { teslim: g.teslim || undefined }),
    ...(g.yayinSaati !== undefined && { yayinSaati: /^\d{2}:\d{2}$/.test(g.yayinSaati) ? g.yayinSaati : undefined }),
    ...(g.slug !== undefined && { slug: g.slug.trim() || undefined }),
    ...(g.sahaGerekli !== undefined && { sahaGerekli: g.sahaGerekli ? (true as const) : undefined }),
  };
  // Kalemin notları (sarı not, karar notu, ek talep) tek metin gibi: anılan yeni kişiye bildirim.
  const notlar = (k: { not?: string; kararNotu?: string; ekTalep?: string }) => [k.not, k.kararNotu, k.ekTalep].filter(Boolean).join("\n");
  const anma = (yd: Durum, eski = "") => bahset(yd, ben, notlar(alanlar), { yol: `#/haftalik/${haftaId}`, baslik: alanlar.baslik || satir(alanlar.yer, alanlar.metin) }, eski);
  /*
   * Kesinleşmiş haftada karar gerektirmeyen kalem kendi kararını alıp kesinleşmenin yaptığını yapar (sonradanKarar):
   * günün planı açıksa hemen oraya geçer. Yoksa "bekliyor"da takılıyor, Next Day'e hiç gitmiyordu (kullanıcı).
   */
  const kesinse = (yd: Durum, id: string) => {
    const hk = haftaBul(yd, haftaId);
    const k = hk?.kalemler.find((x) => x.id === id);
    const karar = hk && k && kalemKesin(hk, k) ? kendiligindenKarar(k) : null;
    return karar ? sonradanKarar(kalemGuncelle(yd, haftaId, id, (x) => ({ ...x, karar })), ben, haftaId, id) : yd;
  };
  if (g.id) {
    const id = g.id;
    const eski = h.kalemler.find((k) => k.id === id);
    if (!eski || kalemKilitli(h, eski)) return null;
    let yd = kalemGuncelle(d, haftaId, id, (k) => kararSifirla(k, { ...k, ...alanlar, vurgu: vurguYaz(k.metin, k.vurgu, alanlar.metin, g.vurgu), strapVurgu: vurguYaz(k.paketBasligi ?? "", k.strapVurgu, alanlar.paketBasligi ?? "", g.strapVurgu) }));
    if (eski.tur !== g.tur) yd = masaYay(yd, eski.oneriId, g.tur, id);
    kaydet(kesinse(anma(yd, notlar(eski)), id));
    return id;
  }
  const id = kimlik("hk");
  kaydet(kesinse(anma(haftaGuncelle(d, haftaId, (x) => ({ ...x, kalemler: arkasina([...x.kalemler, { id, ...alanlar, vurgu: vurguYaz(alanlar.metin, undefined, alanlar.metin, g.vurgu), strapVurgu: vurguYaz(alanlar.paketBasligi ?? "", undefined, alanlar.paketBasligi ?? "", g.strapVurgu), karar: "bekliyor" as const }], kimlikOf, id, sonra) }))), id));
  return id;
};

/*
 * Weekly serbest belgesinin satırlarından haftaya (4. aşama; kural serbestHaftaBag.ts): dosya, kalemin gelişmesi
 * ve PKG'si, dosyanın muhabiri. Önce yetki (haftalikDuzenler), sonra tek kayıt; Next Day'e aktarılmış kalem ve
 * kilitli dosya bilgisi değişmez. Kesinleşmiş haftaya satırdan giren kalem kalemKaydet'teki gibi kendi kararını
 * alıp Next Day'e geçer (yoksa "bekliyor"da takılırdı).
 */
/*
 * Gelişme pakete (ya da paket gelişmeye) dönünce kararı sıfırlanır: gelişmenin "kabul"ü pakete geçerse paket kimse
 * karar vermeden kabul edilmiş oluyor, kesinleşince muhabire görev gidiyordu.
 */
const kararSifirla = (eski: HaftalikKalem, yeni: HaftalikKalem): HaftalikKalem =>
  yeni.karar !== "bekliyor" && kararAlir(eski) !== kararAlir(yeni) ? { ...yeni, karar: "bekliyor", kosul: undefined, kosulSon: undefined, retNedeni: undefined } : yeni;
export const serbestHaftaEsitle = (ben: Kisi, haftaId: string, islemler: HaftaIslemi[]) => {
  let d = getir();
  const h0 = haftaBul(d, haftaId);
  if (!h0 || !haftalikDuzenler(ben, h0) || !islemler.length) return false;
  const yeniler: string[] = [];
  const dosyaDegistir = (tarih: string, baslikId: string, f: (x: HaftaDosyasi) => HaftaDosyasi) => {
    d = haftaGuncelle(d, haftaId, (h) => {
      if (!baslikId || haftaDosyasiKilitli(h, tarih, baslikId)) return h;
      const yeni = f(haftaDosyasi(h, tarih, baslikId));
      const bos = dosyaBos(yeni);
      const digerleri = (h.dosyaBilgileri ?? []).filter((x) => !(x.tarih === tarih && x.baslikId === baslikId));
      return { ...h, dosyaBilgileri: bos ? digerleri : [...digerleri, yeni] };
    });
  };
  for (const x of islemler) {
    const h = haftaBul(d, haftaId)!;
    if (x.tur === "dosya") {
      if (!baslikBul(d, x.baslikId)) {
        if (!yapabilir(ben, "baslikYonet")) continue;
        d = { ...d, basliklar: [...d.basliklar, { id: x.baslikId, ad: x.ad.trim(), aktif: true }] };
      }
      d = haftayaDosya(d, haftaId, x.baslikId);
    } else if (x.tur === "kalemEkle") {
      if (h.kalemler.some((k) => k.id === x.id) || x.tarih < h.baslangic || x.tarih > haftaSonu(h.baslangic)) continue;
      const k: HaftalikKalem = {
        ...(x.eski ?? { tur: "haber" as const, bicimler: [], muhabirler: [], karar: "bekliyor" as const }),
        id: x.id,
        tarih: x.tarih,
        baslikId: x.baslikId,
        yer: x.yer,
        metin: x.metin,
        ...(x.eski ? {} : { karar: "bekliyor" as const }),
      };
      d = haftayaDosya(d, haftaId, x.baslikId);
      d = haftaGuncelle(d, haftaId, (y) => ({ ...y, kalemler: [...y.kalemler, k] }));
      if (!x.eski) yeniler.push(x.id);
    } else if (x.tur === "kalemGuncelle") {
      const k = h.kalemler.find((y) => y.id === x.id);
      if (!k || kalemKilitli(h, k)) continue;
      const tarih = x.alanlar.tarih;
      if (tarih && (tarih < h.baslangic || tarih > haftaSonu(h.baslangic))) continue;
      d = haftayaDosya(d, haftaId, x.alanlar.baslikId);
      d = kalemGuncelle(d, haftaId, x.id, (y) => kararSifirla(y, { ...y, ...x.alanlar }));
    } else if (x.tur === "kalemSil") {
      const k = h.kalemler.find((y) => y.id === x.id);
      if (!k || kalemKilitli(h, k)) continue;
      d = kalemiCikar(d, haftaId, k);
    } else if (x.tur === "muhabirEkle" || x.tur === "muhabirYer") {
      const m = { kisiId: x.kisiId, ...(x.yer?.trim() && { yer: x.yer.trim() }) };
      dosyaDegistir(x.tarih, x.baslikId, (f) => ({
        ...f,
        muhabirTbc: undefined,
        muhabirler: f.muhabirler.some((y) => y.kisiId === x.kisiId) ? f.muhabirler.map((y) => (y.kisiId === x.kisiId ? { ...y, ...m } : y)) : [...f.muhabirler, m],
      }));
    } else if (x.tur === "muhabirCikar") {
      dosyaDegistir(x.tarih, x.baslikId, (f) => ({ ...f, muhabirler: f.muhabirler.filter((y) => y.kisiId !== x.kisiId) }));
    }
  }
  for (const id of yeniler) {
    const hk = haftaBul(d, haftaId);
    const k = hk?.kalemler.find((y) => y.id === id);
    const karar = hk && k && kalemKesin(hk, k) ? kendiligindenKarar(k) : null;
    if (karar) d = sonradanKarar(kalemGuncelle(d, haftaId, id, (y) => ({ ...y, karar })), ben, haftaId, id);
  }
  kaydet(d);
  return true;
};

/** Kalem aynı gün ve aynı dosyanın içinde yer değiştiriyor; başka güne gitmesi formdan (tarih). */
export const kalemTasi = (ben: Kisi, haftaId: string, kalemId: string, yon: -1 | 1) =>
  haftaIcerik(ben, haftaId, (h) => {
    const k = h.kalemler.find((x) => x.id === kalemId);
    if (!k) return null;
    const yeni = komsuylaDegis(h.kalemler, (x) => x.id === kalemId, (x) => x.tarih === k.tarih && x.baslikId === k.baslikId && gundemde(x) && x.karar !== "ret", yon);
    return yeni ? { ...h, kalemler: yeni } : null;
  });

/*
 * Kalemi sürükle-bırak (kullanıcı: Next Day'deki gibi Weekly'de de): başka
 * kalemin üstüne bırakılınca onun gününü ve dosyasını alıp yerine geçer; dosya
 * grubuna bırakılınca o gün ve dosyanın sonuna; günün kendisine bırakılınca
 * dosyası kalır, gün değişir; "Stok ve programlar"a bırakılınca günsüz. Teslim
 * günü yalnız günsüz paketli kalemde kalır (kalemKaydet'in kuralı).
 */
export const kalemSurukle = (ben: Kisi, haftaId: string, kalemId: string, hedef: { tarih?: string; baslikId?: string | null; yerine?: string }) => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  const k = h?.kalemler.find((x) => x.id === kalemId);
  if (!h || !k || !haftalikDuzenler(ben, h) || !gundemde(k) || kalemKilitli(h, k)) return false;
  const y = hedef.yerine ? h.kalemler.find((x) => x.id === hedef.yerine && x.id !== kalemId) : undefined;
  if (hedef.yerine && !y) return false;
  const tarih = y ? y.tarih : hedef.tarih || undefined;
  // null: dosyasız (متابعات); undefined: dosyası kalır.
  const baslikId = y ? y.baslikId : hedef.baslikId === null ? undefined : (hedef.baslikId ?? k.baslikId);
  if (tarih && (tarih < h.baslangic || tarih > haftaSonu(h.baslangic))) return false;
  /*
   * PKG gelişmenin üstüne bırakılınca o gelişmenin paketi olur (kullanıcı: Next Day'deki gibi sürükleyip
   * gelişmenin altına); kendi gelişmesi olan (metinli) paketli kalem bağlanmaz, yer değiştirir. Başka yere
   * bırakılan bağlı paket bağsız kalır (dosyanın PKG bölümüne).
   */
  const pkg = kalemPaketli(k) && !(k.metin.trim() || k.baslik);
  const bagla = pkg && !!y && gelismeKalemi(y) ? y.id : undefined;
  const bag = pkg || k.gelismeKalemId ? bagla : k.gelismeKalemId;
  const yer = tarih !== k.tarih || baslikId !== k.baslikId;
  if (!yer && !y && bag === k.gelismeKalemId) return false;
  const yeni: HaftalikKalem = {
    ...(yer ? { ...k, tarih, baslikId, teslimGunu: teslimGunuSorulur({ tarih, bicimler: k.bicimler }) ? k.teslimGunu : undefined } : k),
    gelismeKalemId: bag,
  };
  if (!yeni.gelismeKalemId) delete yeni.gelismeKalemId;
  d = haftayaDosya(d, haftaId, baslikId);
  d = haftaGuncelle(d, haftaId, (x) => {
    let ks = x.kalemler.map((z) => (z.id === kalemId ? yeni : z));
    // Hedef kalem yoksa grubun sonuna: dizinin sonu, dosya grubunun sırası ilk geçtiği yerden.
    // Gelişmeye bağlanan paket gelişmenin yerine geçmez, gelişmenin ardına (dizide); sıra yine dizinin sırası.
    ks = bagla ? arkasina(ks.filter((z) => z.id !== kalemId).concat(yeni), kimlikOf, kalemId, bagla) : y ? yerineKoy(ks, kimlikOf, kalemId, y.id) : yer ? [...ks.filter((z) => z.id !== kalemId), yeni] : ks;
    return { ...x, kalemler: ks };
  });
  if (yer && !kalemPaketli(k)) d = haftaGuncelle(d, haftaId, (x) => gelismeninBaglariTasi(x, k, tarih ?? "", baslikId));
  kaydet(d);
  return true;
};
/*
 * Gelişme başka güne ya da dosyaya gidince bağlı canlısı ve muhabiri de (planBag.ts): muhabir eski dosyanın kutusunda
 * kalsa orada bağsız, dosyanın muhabiri gibi yazılırdı. Eski dosyada başka gelişmeye bağlıysa orada da kalır.
 */
const gelismeninBaglariTasi = (h: HaftalikPlan, k: HaftalikKalem, tarih: string, baslikId: string | undefined): HaftalikPlan => {
  h = {
    ...h,
    ...(h.canlilar && { canlilar: h.canlilar.map((c) => { if (c.gelismeKalemId !== k.id || c.aktarim) return c; const { gelismeKalemId: _, ...yalin } = c; return baslikId && tarih ? { ...c, tarih, baslikId } : yalin; }) }),
  };
  const eskiTarih = k.tarih ?? "";
  if (!k.baslikId || !k.muhabirler.length || haftaDosyasiKilitli(h, eskiTarih, k.baslikId)) return h;
  const eski = haftaDosyasi(h, eskiTarih, k.baslikId);
  const giden = eski.muhabirler.filter((m) => k.muhabirler.includes(m.kisiId) && !dosyaGelismeleri(h, eskiTarih, k.baslikId!).some((x) => x.muhabirler.includes(m.kisiId)));
  if (!giden.length) return h;
  h = dosyaYaz(h, { ...eski, muhabirler: eski.muhabirler.filter((m) => !giden.includes(m)) });
  if (!baslikId || haftaDosyasiKilitli(h, tarih, baslikId)) return h;
  const yeni = haftaDosyasi(h, tarih, baslikId);
  return dosyaYaz(h, { ...yeni, muhabirTbc: undefined, muhabirler: [...yeni.muhabirler, ...giden.filter((m) => !yeni.muhabirler.some((x) => x.kisiId === m.kisiId))] });
};

/**
 * Günün dosyası başlığıyla birlikte (kullanıcı): o gün o dosyadaki gündemdeki, kilitsiz kalemler
 * hedef güne; `onceBaslikId` verilirse o dosyanın o gündeki ilk kaleminin önüne (dosya sırası ilk
 * geçtiği yerden), yoksa sona. Hedef günde aynı dosya varsa birleşir.
 */
export const dosyaSurukle = (ben: Kisi, haftaId: string, kaynak: { tarih: string; baslikId: string }, hedef: { tarih: string; onceBaslikId?: string }) => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  if (!h || !haftalikDuzenler(ben, h) || !kaynak.baslikId) return false;
  if (hedef.tarih < h.baslangic || hedef.tarih > haftaSonu(h.baslangic)) return false;
  if (hedef.onceBaslikId === kaynak.baslikId && hedef.tarih === kaynak.tarih) return false;
  const tasinan = h.kalemler.filter((k) => k.tarih === kaynak.tarih && k.baslikId === kaynak.baslikId && gundemde(k) && !kalemKilitli(h, k));
  if (!tasinan.length) return false;
  const ids = new Set(tasinan.map((k) => k.id));
  const yeni = tasinan.map((k) =>
    k.tarih === hedef.tarih ? k : { ...k, tarih: hedef.tarih, teslimGunu: teslimGunuSorulur({ tarih: hedef.tarih, bicimler: k.bicimler }) ? k.teslimGunu : undefined },
  );
  d = haftaGuncelle(d, haftaId, (x) => {
    const kalan = x.kalemler.filter((k) => !ids.has(k.id));
    const i = hedef.onceBaslikId ? kalan.findIndex((k) => k.tarih === hedef.tarih && k.baslikId === hedef.onceBaslikId && gundemde(k)) : -1;
    return dosyaBilgisiTasi({ ...x, kalemler: i < 0 ? [...kalan, ...yeni] : [...kalan.slice(0, i), ...yeni, ...kalan.slice(i)] }, kaynak.baslikId, kaynak.tarih, hedef.tarih);
  });
  kaydet(d);
  return true;
};

/* Dosya başka güne geçince kutuları da gider (muhabir, ekip, Schedule, canlı, nafize): eski günde boş dosya ve kopuk bağ kalmasın. */
const dosyaBilgisiTasi = (h: HaftalikPlan, baslikId: string, eski: string, yeni: string): HaftalikPlan => {
  if (eski === yeni || haftaDosyasiKilitli(h, eski, baslikId) || haftaDosyasiKilitli(h, yeni, baslikId)) return h;
  const k = haftaDosyasi(h, eski, baslikId);
  const y = haftaDosyasi(h, yeni, baslikId);
  const muhabirler = [...y.muhabirler, ...k.muhabirler.filter((m) => !y.muhabirler.some((x) => x.kisiId === m.kisiId))];
  const tasi = <T extends { tarih: string; baslikId?: string; aktarim?: unknown }>(l?: T[]) => l?.map((x) => (x.tarih === eski && x.baslikId === baslikId && !x.aktarim ? { ...x, tarih: yeni } : x));
  h = dosyaYaz(h, { tarih: eski, baslikId, muhabirler: [] });
  return {
    ...dosyaYaz(h, { ...y, muhabirler, muhabirTbc: !muhabirler.length && (k.muhabirTbc || y.muhabirTbc) ? true : undefined, ...((k.live || y.live) && { live: true as const }), teams: teamKat(y.teams, k.teams), program: programKat(y.program, k.program) }),
    ...(h.canlilar && { canlilar: tasi(h.canlilar) }),
    ...(h.nafizeler && { nafizeler: tasi(h.nafizeler) }),
  };
};

/** Ana dosya başka ana dosyanın üstüne bırakılınca onun yerine geçer. */
export const anaKonuYerine = (ben: Kisi, haftaId: string, id: string, hedef: string) =>
  haftaIcerik(ben, haftaId, (h) => {
    const yeni = yerineKoy(h.anaKonular, kimlikOf, id, hedef);
    return yeni === h.anaKonular ? null : { ...h, anaKonular: yeni };
  });

/** Kalem silinince öneri yeniden değerlendirmeye dönüyor; önerinin kendisi kalıyor. */
/*
 * Kalemi haftadan çıkarır. Ona bağlı PKG'ler planda kalır (kullanıcı); muhabirini ve önerisini gelişmeden
 * aldıkları için ikisi onlara geçer. Öneri tek kalemde durur (kesinleşme kalemi önerisinden buluyor): ilk PKG
 * alır, öbürleri ona bağlanır (kalemOneriId). Öneri kimseye geçmediyse yeniden açık.
 */
const kalemiCikar = (d: Durum, haftaId: string, k: HaftalikKalem): Durum => {
  const bagli = (haftaBul(d, haftaId)?.kalemler ?? []).filter((x) => x.gelismeKalemId === k.id);
  const alan = k.oneriId ? bagli.find((x) => !x.oneriId && x.karar !== "ret") : undefined;
  const m = k.muhabirler[0];
  const geri = !!k.oneriId && !alan;
  d = haftaGuncelle(d, haftaId, (h) => ({
    ...h,
    ...(geri && !kararAlir(k) && { acikKalanlar: [...new Set([...(h.acikKalanlar ?? []), k.oneriId!])] }),
    kalemler: h.kalemler
      .filter((x) => x.id !== k.id)
      .map((x) =>
        x.gelismeKalemId !== k.id
          ? x
          : {
              ...x,
              ...(m && !x.muhabirler.length && !x.inhouse && !x.muhabirTbc && { muhabirler: [m], ...(k.muhabirYerleri?.[m] && { muhabirYerleri: { [m]: k.muhabirYerleri[m] } }) }),
              ...(alan && (x.id === alan.id ? { oneriId: k.oneriId } : { gelismeKalemId: alan.id })),
            },
      ),
  }));
  // Next Day'deki gelismeSil gibi: elle eklenen gelişmenin bağlı muhabiri, ekibi ve Schedule'u dosyanın kutusuna döner.
  if (k.baslikId && !k.oneriId && !kalemPaketli(k) && (k.muhabirler.length || k.teams?.length || k.program?.length))
    d = haftaGuncelle(d, haftaId, (h) => {
      if (haftaDosyasiKilitli(h, k.tarih ?? "", k.baslikId!)) return h;
      const x = haftaDosyasi(h, k.tarih ?? "", k.baslikId!);
      return dosyaYaz(h, {
        ...x,
        ...kutudanBag(x, { muhabirler: k.muhabirler.map((kisiId) => ({ kisiId, ...(k.muhabirYerleri?.[kisiId] && { yer: k.muhabirYerleri[kisiId] }) })), teams: k.teams, program: k.program }, { muhabirler: [], teams: [], program: [], canlilar: [] }),
      });
    });
  return geri ? { ...d, oneriler: d.oneriler.map((o) => (o.id === k.oneriId ? { ...o, durum: "degerlendiriliyor" } : o)) } : d;
};
export const kalemSil = (ben: Kisi, haftaId: string, kalemId: string) => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  const k = h?.kalemler.find((x) => x.id === kalemId);
  // Gelişmeyi toplantıda karar veren de çıkarır: ret düğmesi yok, çıkarmak onun yerine.
  if (!h || !k || !(haftalikDuzenler(ben, h) || (!kararAlir(k) && kararVerebilir(ben, h))) || kalemKilitli(h, k)) return false;
  d = kalemiCikar(d, haftaId, k);
  kaydet(d);
  return true;
};

/** Haftalık öneriyi gündeme alır: bir güne ya da zamana bağlı olmayan dosyaya, bir dosyanın altına. */
export const oneriGundemeEkle = (
  ben: Kisi,
  haftaId: string,
  oneriId: string,
  g: { tarih?: string; baslikId?: string; yeniBaslik?: string; teslimGunu?: string },
): string | null => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  const o = oneriBul(d, oneriId);
  // Haftalık öneri ya da günü (aralığı) bu haftaya düşen öneri.
  if (!h || !o || !oneriHaftada(o, h) || !haftalikDuzenler(ben, h) || !yapabilir(ben, "oneriDegerlendir") || !plandaKarara(o)) return null;
  if (d.haftalik.some((x) => x.kalemler.some((k) => k.oneriId === o.id)) || o.durum === "reddedildi" || o.durum === "planaEklendi") return null;
  if (g.tarih && (g.tarih < h.baslangic || g.tarih > haftaSonu(h.baslangic))) return null;
  let baslikId = g.baslikId || undefined;
  if (!baslikId && g.yeniBaslik?.trim()) [baslikId, d] = dosyaAc(d, g.yeniBaslik);
  d = haftayaDosya(d, haftaId, baslikId);
  const id = kimlik("hk");
  /*
   * Kurumun düzeni: dosyanın altında "YER / gelişme" (yer muhabirin şehri,
   * metin önerinin açıklaması, planMetni), paket önerisiyse altında "PKG"
   * ve "YER / strap / muhabir".
   */
  const muhabir = kisiBul(d, o.muhabirId);
  const kalem: HaftalikKalem = {
    id,
    tarih: g.tarih || undefined,
    baslikId,
    ...(muhabir && { yer: sehirAr(muhabir.sehir) }),
    metin: planMetni(o),
    tur: o.tur,
    bicimler: paketBicimi(o.bicim) ? [paketBicimi(o.bicim)!] : [],
    ...(o.paketBasligi && paketBicimi(o.bicim) && { paketBasligi: o.paketBasligi }),
    // Paket olarak gönderilen öneri Strap'siz de paket isteğidir (Strap yerinde TBC).
    ...(paketBicimi(o.bicim) && { paketIstendi: true as const }),
    muhabirler: o.muhabirId ? [o.muhabirId] : [],
    oneriId: o.id,
    karar: "bekliyor",
    ...(kalemKesin(h, { tarih: g.tarih || undefined }) && { sonradan: true as const }),
  };
  if (teslimGunuSorulur(kalem) && gecerliGun(g.teslimGunu)) kalem.teslimGunu = g.teslimGunu;
  d = haftaGuncelle(d, haftaId, (x) => ({ ...x, kalemler: [...x.kalemler, kalem] }));
  const sahaTalebi = sahaGorevlendirmesi(d, o, o.muhabirId, kimlik("gr"));
  if (sahaTalebi) d = { ...d, gorevlendirmeler: [sahaTalebi, ...d.gorevlendirmeler] };
  d = { ...d, oneriler: d.oneriler.map((x) => (x.id === o.id ? { ...x, durum: "degerlendiriliyor", baslikId: baslikId ?? x.baslikId } : x)) };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "oneriDegerlendirmede", oneriId: o.id, haftaId }));
  return id;
};

/* --- Toplantı kararı ve kesinleştirme --- */

// Şartlı kabul koşulsuz verilmez: koşul kesinleşince pakete ve muhabirin ön bilgisine gidiyor. Başka karar koşulu siler.
export const kalemKarar = (ben: Kisi, haftaId: string, kalemId: string, karar: Karar, kosul?: string, kosulSon?: string, retNedeni?: RetNedeni) => {
  const d = getir();
  const h = haftaBul(d, haftaId);
  const k = h?.kalemler.find((x) => x.id === kalemId);
  if (!h || !k || !gundemde(k) || !kararVerebilir(ben, h) || kalemKilitli(h, k)) return false;
  // Gelişme karar almaz (haftalik.ts → kararAlir); yalnız eskiden verilmiş kararı kaldırılabilir.
  if (!kararAlir(k) && karar !== "bekliyor") return false;
  if (karar === "sartli" && !kosul?.trim()) return false;
  let yd = kalemGuncelle(d, haftaId, kalemId, (x) => ({
    ...x,
    karar,
    kosul: karar === "sartli" ? kosul!.trim() : undefined,
    kosulSon: karar === "sartli" && kosulSon ? kosulSon : undefined,
    retNedeni: karar === "ret" ? (retNedeni ?? x.retNedeni) : undefined,
  }));
  // Kesinleşmiş haftaya sonradan eklenen kalem (kullanıcı: toplantı bir durak, sonradan eklenen sonradan onaylanır):
  // karar kesinleşmedeki gibi hemen işlenir.
  // Günsüz kalem Stok'un kesinleşmesine bağlı (stokPlanDurumu), günü olan Weekly'ninkine.
  if (kalemKesin(h, k)) yd = sonradanKarar(yd, ben, haftaId, kalemId);
  kaydet(yd);
  return true;
};

/*
 * Kesinleşmiş haftada verilen karar, kesinleşmenin o kaleme yaptığını yapar:
 * kabul (ve şartlı) günü olan haberi o günün açık Next Day planına geçirir
 * (plan henüz yoksa açılınca çekilir, yarinPlaniniAc), öbürünün paketini
 * açar; ret kalemi plandan çıkarır, öneriyi gerekçesiyle reddeder.
 */
/*
 * Plandan kaldırılan önerinin muhabirine zil (kullanıcı: yalnız uygulama içinde; posta ve telefon bildirimi yok). Karar
 * toplantıda değişebildiği için kesinleşince, sebebiyle. Zaten reddedilmiş öneri ikinci kez bildirilmez.
 */
const retleriBildir = (once: Durum, d: Durum, ben: Kisi, haftaId: string, kalemler: HaftalikKalem[]): Durum => {
  for (const id of new Set(kalemler.filter((k) => k.karar === "ret" && k.oneriId).map((k) => k.oneriId!))) {
    const o = oneriBul(d, id);
    if (o?.durum !== "reddedildi" || !o.muhabirId || oneriBul(once, id)?.durum === "reddedildi") continue;
    d = hareketYaz(d, { kisiId: ben.id, tip: "oneriReddedildi", oneriId: id, haftaId, ...(o.gerekce && { veri: { gerekce: o.gerekce } }) });
  }
  return d;
};
const sonradanKarar = (d: Durum, ben: Kisi, haftaId: string, kalemId: string): Durum => {
  const k = haftaBul(d, haftaId)?.kalemler.find((x) => x.id === kalemId);
  if (!k) return d;
  if (k.karar === "ret") {
    d = haftaGuncelle(d, haftaId, (x) => ({ ...x, kalemler: x.kalemler.filter((y) => y.id !== kalemId) }));
    return k.oneriId ? retleriBildir(d, { ...d, oneriler: d.oneriler.map((o) => (o.id === k.oneriId ? { ...o, durum: "reddedildi", gerekce: k.kararNotu || k.onInceleme?.gerekce || o.gerekce, retNedeni: k.retNedeni ?? o.retNedeni } : o)) }, ben, haftaId, [k]) : d;
  }
  if (!isDogurur(k)) return d;
  if (k.tur === "haber" && k.tarih) {
    const plan = d.planlar.find((p) => p.tarih === k.tarih);
    if (plan && haftaAktarimaAcik(plan)) d = haftaliktanAktar(d, ben.id, haftaId, k, plan);
  } else if (paketDogurur(k) && paketIsi(d, haftaBul(d, haftaId), k)) d = haftaliktanPaket(d, ben, haftaId, k);
  return k.oneriId ? { ...d, oneriler: d.oneriler.map((o) => (o.id === k.oneriId ? { ...o, durum: "planaEklendi" } : o)) } : d;
};

/*
 * Toplantıda kararla birlikte söylenen not ve ek talep; karardan ayrı
 * kaydediliyor ki karar düğmesine basmak notu silmesin. Boş metin siler.
 */
export const kalemKararNotu = (ben: Kisi, haftaId: string, kalemId: string, g: { kararNotu: string; ekTalep: string }) => {
  const d = getir();
  const h = haftaBul(d, haftaId);
  const k = h?.kalemler.find((x) => x.id === kalemId);
  if (!h || !k || !kararNotuYazabilir(ben, h)) return false;
  const yd = kalemGuncelle(d, haftaId, kalemId, (x) => ({ ...x, kararNotu: g.kararNotu.trim() || undefined, ekTalep: g.ekTalep.trim() || undefined }));
  kaydet(bahset(yd, ben, `${g.kararNotu}\n${g.ekTalep}`, { yol: `#/haftalik/${haftaId}`, baslik: kalemAdi(k) }, `${k.kararNotu ?? ""}\n${k.ekTalep ?? ""}`));
  return true;
};

/*
 * Next Day toplantısında paketin karar notu ve ek talebi (Weekly kalemindeki
 * gibi): yalnız toplantı görünümünde, çıktıya girmez. Onaydan sonra da düzelir.
 */
export const paketKararNotu = (ben: Kisi, paketId: string, g: { kararNotu: string; ekTalep: string }) => {
  const d = getir();
  const p = paketBul(d, paketId);
  if (!p || !p.planId || !(yapabilir(ben, "planDuzenle") || yapabilir(ben, "paketDegerlendir"))) return false;
  const yd = paketGuncelle(d, paketId, (x) => ({ ...x, kararNotu: g.kararNotu.trim() || undefined, ekTalep: g.ekTalep.trim() || undefined }));
  kaydet(bahset(yd, ben, `${g.kararNotu}\n${g.ekTalep}`, { yol: `#/nextday/${p.planId}/toplanti`, baslik: p.baslik }, `${p.kararNotu ?? ""}\n${p.ekTalep ?? ""}`));
  return true;
};

/*
 * Toplantı sahnesinde gösterilen madde (harita.md › Toplantı sahnesi). İçerik
 * değil, gösterim: hareket kaydı yazılmaz (her ileri-geri bir hareket olurdu).
 * Aynı madde yeniden yazılmaz.
 */
export const sahneSec = (ben: Kisi, planId: string, ogeId: string) => {
  const d = getir();
  const p = planBul(d, planId);
  if (!p || !(yapabilir(ben, "planDuzenle") || yapabilir(ben, "paketDegerlendir"))) return false;
  if (p.sahne?.ogeId === ogeId) return true;
  kaydet(planGuncelle(d, planId, (x) => ({ ...x, sahne: { ogeId, kisiId: ben.id, zaman: simdi() } })));
  return true;
};

/** Toplantının sonunda kalan kalemlerin hepsine kabul. */
export const kalanlariKabulEt = (ben: Kisi, haftaId: string): number => {
  const d = getir();
  const h = haftaBul(d, haftaId);
  // Toplu kabul toplantının işi; kesinleşmiş haftada sonradan eklenen tek tek karar alır.
  if (!h || h.durum !== "toplantida" || !kararVerebilir(ben, h)) return 0;
  const kalan = new Set(topluKabulAdaylari(h).map((k) => k.id));
  if (!kalan.size) return 0;
  kaydet(haftaGuncelle(d, haftaId, (x) => ({ ...x, kalemler: x.kalemler.map((k) => (kalan.has(k.id) ? { ...k, karar: "kabul" } : k)) })));
  return kalan.size;
};

/*
 * Haftalıktan Next Day'e aktarım tek yerde: hem kesinleştirmede (o günün
 * planı açıksa) hem plan sonradan açılınca. Dosya o planın başlığı oluyor,
 * muhabirleri başlığın altına, metni gelişme olarak düşüyor; muhabiri ve
 * paket biçimi olan kalemde onaylı paket doğuyor. Yalnız canlı bağlantıysa
 * paket yok, muhabir başlığın altında. Dosyası olmayan kalem takiplere.
 */
/* Toplantının karar notu ve ek talebi pakete geçiyor: muhabir işi neyle yapacağını paketinde görüyor. */
/*
 * Pakete giden başlık strap: kalemde yoksa önerisininki, o da yoksa dosyanın
 * (başlık havuzundaki) adı, sonra olayın adı. Kalemin metni açıklama; o
 * başlığa yazılınca Next Day'de gelişmenin aynısı PKG satırında da
 * görünüyordu. Metin yalnız başka hiçbir şey yoksa.
 */
const kalemStrapi = (d: Durum, k: HaftalikKalem) =>
  k.paketBasligi || oneriBul(d, k.oneriId)?.paketBasligi || (k.baslikId ? baslikBul(d, k.baslikId)?.ad : undefined) || k.baslik || undefined;
/* Strap'siz "Paket iste": paketin başlığı TBC, Strap Next Day'de yazılır (dosya adı ya da metin Strap sanılmasın). */
const strapBekleniyor = (d: Durum, k: HaftalikKalem) =>
  !!k.paketIstendi && !k.paketBasligi?.trim() && !oneriBul(d, k.oneriId)?.paketBasligi?.trim();
const kalemPaketBasligi = (d: Durum, k: HaftalikKalem) => (strapBekleniyor(d, k) ? TBC : kalemStrapi(d, k) || k.metin);
/* Gün gündeminde paketin Strap'i: kalemin ya da önerisinin (dosya adı paket sayılmaz); "Paket iste"de TBC. */
const kalemStrapPaketi = (d: Durum, k: HaftalikKalem) =>
  k.paketBasligi?.trim() || oneriBul(d, k.oneriId)?.paketBasligi?.trim() || (k.paketIstendi && k.bicimler.some((b) => b !== "canli") ? TBC : undefined);

/* Kalemde elle yazılan yer muhabirin şehri değilse pakete taşınıyor (muhabir başka yerden yapıyor). */
const kalemPaketYeri = (k: HaftalikKalem, sehir: Sehir) => (k.yer?.trim() && k.yer.trim() !== sehirAr(sehir) ? { yer: k.yer.trim() } : {});

/* Weekly'nin paket formunda (Next Day'inkiyle aynı) yazılan teslim, yayın saati ve slug doğan pakete. */
const paketFormundan = (k: HaftalikKalem): Partial<Paket> => ({
  ...(k.teslim ? { teslim: k.teslim } : {}),
  ...(k.yayinSaati && k.tarih ? { yayin: zaman(k.tarih, k.yayinSaati) } : {}),
  ...(k.slug ? { slug: k.slug } : {}),
});

const toplantidan = (k: HaftalikKalem) => ({ ...(k.kararNotu ? { kararNotu: k.kararNotu } : {}), ...(k.ekTalep ? { ekTalep: k.ekTalep } : {}) });

/*
 * Şartlı kabulde paket taslakta ve koşullu doğuyor (Next Day'de "PKG
 * PROPOSAL"); görev ve künyenin görevlendireni ancak Planlama onaylayınca.
 * Muhabire ön bilgi koşuluyla gidiyor, iş olarak değil.
 */
const sartliMi = (k: HaftalikKalem) => k.karar === "sartli";
/* "Next Day'de karar ver": paket değerlendirmede, PKG PROPOSAL; kabul, ret ya da paketsiz bırakmak o günün planında. */
const ndKarari = (k: HaftalikKalem) => k.karar === "nextday";
/* TBC kalemin paketi kabul edilse de PKG PROPOSAL'da bekler: yapılıp yapılmayacağı belli değil (Paket.yapimTbc). */
const kalemPaketDurumu = (k: HaftalikKalem) => ({ ...kararinDurumu(k), ...(k.yapimTbc ? { yapimTbc: true as const } : {}) });
const kararinDurumu = (k: HaftalikKalem) =>
  sartliMi(k) ? { durum: "taslak" as const, kosul: k.kosul || "—", ...(k.kosulSon ? { kosulSon: k.kosulSon } : {}) } : ndKarari(k) || k.yapimTbc ? { durum: "degerlendiriliyor" as const } : { durum: "onaylandi" as const };
/* Görev yalnız kabulle gidiyor: şartlı ve Next Day'e bırakılan karar beklerken künyeye görevlendiren yazılmaz. */
const kalemGoreviVar = (k: HaftalikKalem) => k.karar === "kabul" && !k.yapimTbc;
const tbcKabul = (k: HaftalikKalem) => k.karar === "kabul" && !!k.yapimTbc;

const planAktarimaAcik = (p: NextDayPlan) => p.durum === "taslak" || p.durum === "toplantida" || p.durum === "onayli";
/*
 * Haftanın kalemi bugünkü devredilmiş plana da geçer (kullanıcı: tutarlılık raporu): sonradan kabul edilen
 * kalem o gün ne plana geçiyor ne paket açıyordu, muhabire hiçbir şey düşmüyordu. Paketi devir kuralıyla
 * üretime girer (haftaliktanAktar). Geçmiş günün devredilmiş planına ve öbür onarımlara dokunulmaz.
 */
const haftaAktarimaAcik = (p: NextDayPlan) => planAktarimaAcik(p) || (p.durum === "devralindi" && p.tarih >= bugun());

/*
 * Haftanın canlı ve nafizeleri o günün Next Day planına (kesinleşmiş haftada).
 * Kimlikler plandan ve kayıttan: iki tarayıcı aynı anda geçirirse aynı belge
 * yazılır. Geçen kayıt haftada işaretlenir, ikinci kez geçmez.
 */
/*
 * Plandaki başlık: aynı dosya, yoksa aynı adlısı. Havuzda aynı adla birkaç dosya birikmiş; Weekly birini, plan
 * öbürünü kullanınca planda aynı başlık iki kez açılıyordu (kullanıcı: "الأجندة التركية").
 */
const plandakiBaslik = (d: Durum, plan: NextDayPlan | undefined, baslikId: string): PlanBasligi | undefined => {
  const sade = (id: string) => (baslikBul(d, id)?.ad ?? "").replace(/\s+/g, " ").trim();
  const ad = sade(baslikId);
  return plan?.basliklar.find((b) => b.baslikId === baslikId) ?? (ad ? plan?.basliklar.find((b) => sade(b.baslikId) === ad) : undefined);
};
const planBasligiSagla = (d: Durum, plan: NextDayPlan, baslikId: string): [Durum, string] => {
  const var_ = plandakiBaslik(d, planBul(d, plan.id), baslikId);
  if (var_) return [d, var_.id];
  const pb = { id: turet(plan.id, baslikId), baslikId, muhabirler: [] };
  return [planGuncelle(d, plan.id, (p) => ({ ...p, basliklar: [...p.basliklar, pb] })), pb.id];
};

const haftaCanliNafizeAktar = (d: Durum, kisiId: string, haftaId: string, plan: NextDayPlan): Durum => {
  const h = haftaBul(d, haftaId);
  if (!h || h.durum !== "kesinlesti" || !planAktarimaAcik(plan)) return d;
  const canlilar = (h.canlilar ?? []).filter((c) => c.tarih === plan.tarih && !c.aktarim);
  const nafizeler = (h.nafizeler ?? []).filter((n) => n.tarih === plan.tarih && !n.aktarim);
  if (!canlilar.length && !nafizeler.length) return d;
  for (const c of canlilar) {
    let pbId: string | undefined;
    if (c.baslikId) {
      [d, pbId] = planBasligiSagla(d, plan, c.baslikId);
      // Yalnız canlısı olan dosyanın ekibi ve Schedule'u da geçsin: onları taşıyan kalem yok.
      const dosya = haftaDosyasi(h, c.tarih, c.baslikId);
      const hedefPb = pbId;
      const pb = planBul(d, plan.id)!.basliklar.find((b) => b.id === hedefPb)!;
      const ek = dosyaEkibi(d, pb, dosya);
      if (ek.teams || ek.program) d = planGuncelle(d, plan.id, (p) => ({ ...p, basliklar: p.basliklar.map((b) => (b.id === hedefPb ? { ...b, ...ek } : b)) }));
    }
    const id = `cy-${turet(plan.id, c.id)}`;
    if (d.canliYayinlar.some((x) => x.id === id)) continue;
    d = {
      ...d,
      canliYayinlar: [
        ...d.canliYayinlar,
        { id, planId: plan.id, planBaslikId: pbId, ...(c.gelismeKalemId && { gelismeId: turet(plan.id, c.gelismeKalemId) }), konu: c.konu, aciklama: c.aciklama ?? "", tarih: plan.tarih, saatGmt: c.saat ?? "", yer: c.yer, muhabirId: c.muhabirId, notlar: c.notlar ?? "", ekleyen: { kisiId, zaman: simdi() } },
      ],
    };
  }
  for (const n of nafizeler) {
    let pbId: string;
    [d, pbId] = planBasligiSagla(d, plan, n.baslikId);
    const id = turet(plan.id, n.id);
    d = planGuncelle(d, plan.id, (p) =>
      (p.nafizeler ?? []).some((x) => x.id === id) ? p : { ...p, nafizeler: [...(p.nafizeler ?? []), { id, planBaslikId: pbId, saat: n.saat, ...(n.bitis ? { bitis: n.bitis } : {}), yer: n.yer, sunucular: nafizeSunuculari(n), ...(n.muhabirler?.length ? { muhabirler: n.muhabirler } : {}), konuklar: nafizeKonuklari(n) }] },
    );
  }
  const gecen = new Set([...canlilar, ...nafizeler].map((x) => x.id));
  const isaret = <T extends { id: string }>(l?: T[]) => l?.map((x) => (gecen.has(x.id) ? { ...x, aktarim: { planId: plan.id } } : x));
  return haftaGuncelle(d, haftaId, (x) => ({ ...x, canlilar: isaret(x.canlilar), nafizeler: isaret(x.nafizeler) }));
};

/* Kesinleşmiş haftanın bütün günleri: açık planı olan güne canlı ve nafizeler geçer. */
const haftaninCanliNafizeleriniAktar = (d: Durum, kisiId: string, haftaId: string): Durum => {
  const h = haftaBul(d, haftaId);
  if (!h) return d;
  const gunler = new Set([...(h.canlilar ?? []), ...(h.nafizeler ?? [])].filter((x) => !x.aktarim).map((x) => x.tarih));
  for (const g of gunler) {
    const plan = d.planlar.find((p) => p.tarih === g);
    if (plan) d = haftaCanliNafizeAktar(d, kisiId, haftaId, plan);
  }
  return d;
};

/* Weekly'de günün canlısı ve nafizesi: haftalık düzenleyen; Next Day'e geçmiş kayıt değişmez. */
export const haftaCanliKaydet = (ben: Kisi, haftaId: string, c: Omit<HaftaCanli, "id" | "aktarim"> & { id?: string }, yeniDosya?: string) => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  if (!h || !haftalikDuzenler(ben, h) || !c.konu.trim() || !haftaGunleri(h.baslangic).includes(c.tarih)) return false;
  if (yeniDosya?.trim()) [c.baslikId, d] = dosyaAc(d, yeniDosya);
  const temiz = { ...c, konu: c.konu.trim(), yer: c.yer.trim(), saat: c.saat || undefined, baslikId: c.baslikId || undefined, muhabirId: c.muhabirId || undefined, aciklama: c.aciklama?.trim() || undefined, notlar: c.notlar?.trim() || undefined };
  if (c.id) {
    const eski = h.canlilar?.find((x) => x.id === c.id);
    if (!eski || eski.aktarim) return false;
    d = haftaGuncelle(d, haftaId, (x) => ({ ...x, canlilar: (x.canlilar ?? []).map((y) => (y.id === c.id ? { ...temiz, ...(y.gelismeKalemId && { gelismeKalemId: y.gelismeKalemId }), id: y.id } : y)) }));
  } else d = haftaGuncelle(d, haftaId, (x) => ({ ...x, canlilar: [...(x.canlilar ?? []), { ...temiz, id: kimlik("hc") }] }));
  if (temiz.baslikId) d = haftayaDosya(d, haftaId, temiz.baslikId);
  kaydet(haftaninCanliNafizeleriniAktar(d, ben.id, haftaId));
  return true;
};

export const haftaNafizeleriEkle = (ben: Kisi, haftaId: string, kayitlar: Omit<HaftaNafize, "id" | "aktarim">[], yeniDosya?: string) => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  if (yeniDosya?.trim()) {
    let id: string | undefined;
    [id, d] = dosyaAc(d, yeniDosya);
    kayitlar = kayitlar.map((n) => ({ ...n, baslikId: id ?? "" }));
  }
  const temiz = kayitlar.filter(nafizeDolu);
  if (!h || !haftalikDuzenler(ben, h) || !temiz.length || temiz.some((n) => !n.baslikId || !haftaGunleri(h.baslangic).includes(n.tarih))) return false;
  d = haftaGuncelle(d, haftaId, (x) => ({ ...x, nafizeler: [...(x.nafizeler ?? []), ...temiz.map((n) => ({ ...n, yer: n.yer.trim(), id: kimlik("hn") }))] }));
  for (const n of temiz) d = haftayaDosya(d, haftaId, n.baslikId);
  kaydet(haftaninCanliNafizeleriniAktar(d, ben.id, haftaId));
  return true;
};

export const haftaNafizeKaydet = (ben: Kisi, haftaId: string, n: Omit<HaftaNafize, "aktarim">, yeniDosya?: string) => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  if (yeniDosya?.trim()) {
    let id: string | undefined;
    [id, d] = dosyaAc(d, yeniDosya);
    n = { ...n, baslikId: id ?? "" };
  }
  const eski = h?.nafizeler?.find((x) => x.id === n.id);
  if (!h || !haftalikDuzenler(ben, h) || !eski || eski.aktarim || !n.baslikId) return false;
  d = haftaGuncelle(d, haftaId, (x) => ({ ...x, nafizeler: (x.nafizeler ?? []).map((y) => (y.id === n.id ? { ...n, yer: n.yer.trim() } : y)) }));
  kaydet(haftaninCanliNafizeleriniAktar(haftayaDosya(d, haftaId, n.baslikId), ben.id, haftaId));
  return true;
};

export const haftaCanliNafizeSil = (ben: Kisi, haftaId: string, id: string) => {
  const d = getir();
  const h = haftaBul(d, haftaId);
  const kayit = [...(h?.canlilar ?? []), ...(h?.nafizeler ?? [])].find((x) => x.id === id);
  if (!h || !haftalikDuzenler(ben, h) || !kayit || kayit.aktarim) return false;
  kaydet(haftaGuncelle(d, haftaId, (x) => ({ ...x, canlilar: x.canlilar?.filter((y) => y.id !== id), nafizeler: x.nafizeler?.filter((y) => y.id !== id) })));
  return true;
};

/*
 * Sistemin açılış işi: kesinleşmiş haftanın kabul edilen, günü olan haberi
 * o günün açık planına henüz geçmemişse geçiriyor. Aktarım iki anda
 * yapılıyordu (kesinleşme, planın açılışı); ikisini de kaçıran (plan o an
 * devredilemeyecek durumdaydı, plan başka yoldan açıldı) haber hiç gelmiyordu.
 */
export const haftalikAktarimlariniTamamla = (): boolean => {
  let d = getir();
  const once = d;
  for (const hk of d.haftalik.filter((x) => x.durum === "kesinlesti")) {
    // Kesinleştikten sonra eklenip "bekliyor"da takılmış, karar gerektirmeyen kalem (kalemKaydet'in kuralından önce): kararını alır.
    if (hk.kalemler.some((k) => kendiligindenKarar(k))) d = haftaGuncelle(d, hk.id, (x) => ({ ...x, kalemler: x.kalemler.map((k) => { const karar = kendiligindenKarar(k); return karar ? { ...k, karar } : k; }) }));
    const h = haftaBul(d, hk.id)!;
    for (const k of h.kalemler.filter((x) => nextDayeGider(x) && !x.aktarim?.planId)) {
      const plan = d.planlar.find((p) => p.tarih === k.tarih);
      if (plan && haftaAktarimaAcik(plan)) d = haftaliktanAktar(d, SISTEM, h.id, k, plan);
      // Planı henüz açılmamış gün: paket şimdiden (muhabire görev düşsün); bu kuraldan önce kesinleşmiş haftalar da.
      else if (!plan) d = erkenKalemPaketi(d, SISTEM, h.id, k);
    }
    for (const k of h.kalemler.filter((x) => nextDayeGider(x) && x.aktarim?.planId && !x.aktarim.paketId)) d = eksikKalemPaketi(d, h.id, k);
    d = haftaninCanliNafizeleriniAktar(d, SISTEM, h.id);
  }
  d = basliksizKalemPaketleriniBagla(d);
  d = kalemPaketleriniOneriyeBagla(d);
  d = gelismePaketMuhabirleriniYaz(d);
  d = paketPlanGunleriniYaz(d);
  d = paketBekleyenOnerileriIsaretle(d);
  if (d === once) return false;
  kaydet(d);
  return true;
};

/*
 * Weekly kaleminden Next Day paketi. Paket yalnız Strap'li (PKG) kalemden: gelişme Next Day'de gelişme
 * kalır, muhabiri başlığa geçer (kullanıcı: Weekly'de başlık tek paketin işi gibiydi; muhabirli gelişme
 * Strap'siz paket açıyordu). Görevlendirme postası gitmiş kalem Strap'siz de paket (kullanıcı: muhabire
 * Weekly'den paket görevi gitti ama Next Day'de paket yoktu): "Kabul edilen paketler" muhabirli her
 * kabulü paket sayıp postasını gönderiyor, muhabir o işi paket diye biliyor. Muhabiri TBC olan kalemin
 * paketi de girer: "YER / strap / TBC", muhabir sonra atanır.
 */
/*
 * Paketin muhabiri: kalemin, yoksa dosyanın tek muhabiri, yoksa TBC (kullanıcı: Weekly'de muhabir dosyaya
 * yazılıp PKG dosyanın altına eklenince kalemde muhabir yoktu, paket Next Day'e hiç geçmiyordu). Strap'li
 * kalem muhabirsiz de TBC paketle geçer: PKG satırı Weekly'de görünüp Next Day'de kayboluyordu.
 */
const kalemPaketMuhabiri = (d: Durum, haftaId: string, k: HaftalikKalem): { muhabirId?: string; tbc: boolean } | null => {
  // In-house PKG muhabirsiz geçer (TBC değil): görevlendiren Output.
  if (k.inhouse) return { tbc: false };
  const h = haftaBul(d, haftaId);
  // Gelişmeye bağlı PKG'nin muhabiri yoksa gelişmeninki (kullanıcı: gelişmenin içinde görevlendirilen paket muhabire
  // iş olarak düşmüyordu; dosyada birden çok muhabir varken paket TBC açılıyordu).
  const muhabirId = h ? kalemMuhabiri(h, k) : k.muhabirler[0];
  if (muhabirId) return { muhabirId, tbc: false };
  const dosya = h && k.baslikId ? haftaDosyasi(h, k.tarih ?? "", k.baslikId) : undefined;
  return k.muhabirTbc || dosya?.muhabirTbc || dosya?.muhabirler.length || kalemStrapPaketi(d, k) ? { tbc: true } : null;
};

const kalemPaketAcar = (d: Durum, haftaId: string, k: HaftalikKalem) => {
  const bicim = k.bicimler.length ? k.bicimler.find((b) => b !== "canli") : "pkg";
  return paketIsi(d, haftaBul(d, haftaId), k) && !!kalemPaketMuhabiri(d, haftaId, k) && !!bicim && paketDogurur(k) && (!!kalemStrapPaketi(d, k) || !!k.takdirBildirimi);
};

/*
 * Plan yoksa (kullanıcı: Weekly'de paketle görevlendirilen muhabire görev düşmüyordu; paket o günün Next Day planı
 * açılınca doğuyordu, plan yalnız yarına açılıyor) paket planı olmadan, teslim günü kalemin günü olarak açılır:
 * muhabire o an görev ve bildirim. Plan açılınca aynı paket plana bağlanır (ikinci paket açılmaz).
 */
/* Önerisinden ayrıca görevlendirilmiş (oneriGorevlendir) ama kaleme bağlanmamış eski görev paketi: kalemin paketi odur, ikincisi açılmasın. */
const goreviKalemeBagla = (d: Durum, k: HaftalikKalem): Durum => {
  const oid = kalemOneriId(d, k);
  if (!oid || d.paketler.some((x) => x.haftalikKalemId === k.id && x.durum !== "iptal")) return d;
  const p = d.paketler.find((x) => x.oneriId === oid && !!x.gorev && !x.haftalikKalemId && !x.planId && !x.ozelId && x.durum !== "iptal");
  return p ? { ...d, paketler: d.paketler.map((x) => (x.id === p.id ? { ...x, haftalikKalemId: k.id } : x)) } : d;
};
const kalemPaketiAc = (d: Durum, kisiId: string, haftaId: string, k: HaftalikKalem, plan: NextDayPlan | undefined, pbId: string | undefined, gelismeId?: string): [Durum, string | undefined] => {
  d = goreviKalemeBagla(d, k);
  const erken = d.paketler.find((x) => x.haftalikKalemId === k.id && !x.planId && x.durum !== "iptal");
  if (erken) {
    if (!plan) return [d, erken.id];
    return [{ ...d, paketler: d.paketler.map((x) => (x.id === erken.id ? { ...x, planId: plan.id, planBaslikId: pbId, ...(gelismeId && pbId && { gelismeId }), guncelleme: simdi() } : x)) }, erken.id];
  }
  const kim = kalemPaketMuhabiri(d, haftaId, k);
  if (!kim || !kalemPaketAcar(d, haftaId, k)) return [d, undefined];
  const kok = plan?.id ?? haftaId;
  const paketId = `p-${turet(kok, k.id)}`;
  /*
   * Kimlik kalemden: aynı kalem yeniden aktarılırsa (kalemin "aktarıldı" izi başka bir tarayıcının eski
   * yazışıyla düşmüştü) var olan paket ezilmez. Ezilince "yapılmadı" diye kapanmış paket yeniden "onaylandı"
   * oluyor, geçmişi yerinde olduğu halde yine "Yapıldı / Yapılmadı" soruluyordu (kullanıcı).
   */
  if (d.paketler.some((x) => x.id === paketId)) return [d, paketId];
  const muhabirId = kim.muhabirId;
  const bicim = (k.bicimler.length ? k.bicimler.find((b) => b !== "canli") : "pkg")!;
  let kod: string;
  [kod, d] = yeniKod(d);
  const paket: Paket = {
    id: paketId,
    kod,
    ...(plan ? { planId: plan.id, planBaslikId: pbId, ...(gelismeId && pbId && { gelismeId }) } : k.tarih ? { sonTarih: k.tarih } : {}),
    baslik: kalemPaketBasligi(d, k),
    sehir: kisiBul(d, muhabirId)?.sehir ?? "istanbul",
    ...kalemPaketYeri(k, kisiBul(d, muhabirId)?.sehir ?? "istanbul"),
    muhabirId,
    ...(!muhabirId && kim.tbc ? { muhabirTbc: true as const } : {}),
    ...(k.inhouse ? { inhouse: true as const, ...(k.muhabirAdi ? { muhabirAdi: k.muhabirAdi } : {}) } : {}),
    ...toplantidan(k),
    ...paketFormundan(k),
    aciklama: k.metin,
    ...(k.vurgu && { aciklamaVurgu: k.vurgu }),
    ...(k.strapVurgu && { vurgu: k.strapVurgu }),
    tur: k.tur,
    bicim,
    ...kalemPaketDurumu(k),
    sahaGerekli: !!k.sahaGerekli,
    // PKG kaleminin önerisi bağlandığı gelişme kaleminde (kalemOneriId).
    oneriId: kalemOneriId(d, k),
    haftalikKalemId: k.id,
    ...oneriMasrafi(d, kalemOneriId(d, k)),
    ...oneriTeslimi(d, kalemOneriId(d, k)),
    ...(k.takdirBildirimi ? { takdirBildirimi: k.takdirBildirimi } : {}),
    notlar: [],
    olusturma: simdi(),
    guncelleme: simdi(),
  };
  // Görev haftalığın kesinleşmesiyle gidiyor; sistemin sonradan yaptığı aktarımda (SISTEM) künyeye yazılmaz.
  d = { ...d, paketler: [kalemGoreviVar(k) ? kunyeYaz(paket, "gorevlendiren", kisiId, simdi()) : paket, ...d.paketler.filter((x) => x.id !== paketId)] };
  // Paket ancak günlük plan açılınca da doğabiliyor (kesinleşmeden sonra); muhabir o an haberdar oluyor. Kimlik plandan: iki tarayıcı tek bildirim.
  // Next Day'e bırakılan paket için bildirim yok: görev o günün planında verilecek.
  if (muhabirId && !ndKarari(k) && !tbcKabul(k))
    d = sartliMi(k)
      ? // Şartlı kabul muhabire gitmez (kullanıcı: haber merkezinin iç işi; yetki.ts → sartGorur).
        hareketYaz(d, { kisiId, tip: "paketSartliKabul", paketId, haftaId, ...(plan && { planId: plan.id }), veri: { not: k.kosul ?? "" } }, `po-${turet(kok, k.id)}`)
      : hareketYaz(d, { kisiId, tip: "paketOnaylandi", paketId, haftaId, ...(plan && { planId: plan.id }), veri: { kime: muhabirId } }, `po-${turet(kok, k.id)}`);
  return [d, paketId];
};

/*
 * Kalemin Next Day'deki başlığı: önce aktarılan gelişmesinin durduğu başlık (aktarımdan sonra başlık
 * birleştirilmiş, taşınmış ya da dosyasız kalem önerinin Header'ıyla açılmış olabilir), yoksa kalemin
 * dosyası. Dosyanın kimliğiyle arayınca paket başlıksız kalıyor, beklenenlerde görünüp başlığın
 * altında görünmüyordu (kullanıcı).
 */
const kalemPlanBasligi = (d: Durum, plan: NextDayPlan, k: HaftalikKalem) => {
  const gelisme = d.gelismeler.find((g) => g.planId === plan.id && g.haftalikKalemId === k.id && g.planBaslikId);
  const guncel = planBul(d, plan.id) ?? plan;
  if (gelisme?.planBaslikId && guncel.basliklar.some((b) => b.id === gelisme.planBaslikId)) return gelisme.planBaslikId;
  // Masanın dosyasındaki kalem (masaDosyasi.ts) eskiden önerisinin başlığıyla geçmiş olabilir: ikisine de bakılır.
  const bul = (baslikId?: string) => (baslikId ? guncel.basliklar.find((b) => b.baslikId === baslikId)?.id : undefined);
  return bul(k.baslikId) ?? (!k.baslikId || dosyaMasasi(k.baslikId) ? bul(oneriBul(d, k.oneriId)?.baslikId) : undefined);
};

/* Kalemden doğmuş ama başlığa bağlanamamış paket (bir önceki düzeltmenin açtıkları): kalemin başlığına bağlanır. */
const basliksizKalemPaketleriniBagla = (d: Durum): Durum => {
  let degisti = false;
  const paketler = d.paketler.map((p) => {
    if (!p.haftalikKalemId || !p.planId || p.durum === "iptal") return p;
    const plan = planBul(d, p.planId);
    if (!plan || plan.basliklar.some((b) => b.id === p.planBaslikId)) return p;
    /*
     * Kalemin gelişmesi bu planda başlıksız (متابعات) duruyorsa paket onunla oraya taşınmıştır
     * (gelismeBasligaTasi, gelismeSurukle): planlamacının taşıması; yoksa her açılışta paket eski
     * başlığa geri bağlanıyordu.
     */
    if (d.gelismeler.some((g) => g.planId === plan.id && g.haftalikKalemId === p.haftalikKalemId && !g.planBaslikId)) return p;
    const k = d.haftalik.flatMap((h) => h.kalemler).find((x) => x.id === p.haftalikKalemId);
    const pbId = k && kalemPlanBasligi(d, plan, k);
    if (!pbId) return p;
    degisti = true;
    return { ...p, planBaslikId: pbId, guncelleme: simdi() };
  });
  return degisti ? { ...d, paketler } : d;
};

/*
 * Görevlendirme postası gitmiş ama Next Day'e Strap'siz geçtiği için paketi açılmamış kalem (bu kuraldan
 * önce): aktarıldığı planda paketi açılır. Kalem aktarılınca Weekly'de kilitleniyor, düzeltilemiyordu.
 */
const eksikKalemPaketi = (d: Durum, haftaId: string, k: HaftalikKalem): Durum => {
  const plan = k.aktarim?.planId ? planBul(d, k.aktarim.planId) : undefined;
  if (!plan || k.aktarim?.paketId || !planAktarimaAcik(plan) || !kalemPaketAcar(d, haftaId, k) || d.paketler.some((p) => p.haftalikKalemId === k.id)) return d;
  let paketId: string | undefined;
  // Bağlandığı gelişme planda varsa paket onun altında.
  const gid = k.gelismeKalemId && turet(plan.id, k.gelismeKalemId);
  [d, paketId] = kalemPaketiAc(d, SISTEM, haftaId, k, plan, kalemPlanBasligi(d, plan, k), gid && d.gelismeler.some((g) => g.id === gid) ? gid : undefined);
  if (!paketId) return d;
  d = kalemGuncelle(d, haftaId, k.id, (x) => ({ ...x, aktarim: { planId: plan.id, paketId } }));
  return oneriyePaketYaz(d, k, paketId);
};

/*
 * Önerinin paketi: kalem öneriden geldiyse yazılır. Gelişmeye bağlı PKG kaleminde öneri gelişme kaleminin;
 * önerinin paketi o zaman boşsa yazılır (gelişmenin kendi paketi varsa ezilmez).
 */
const oneriyePaketYaz = (d: Durum, k: HaftalikKalem, paketId: string | undefined): Durum => {
  const oid = kalemOneriId(d, k);
  if (!oid || !paketId) return d;
  // Paket doğdu: Weekly'nin "paket bekleniyor" işareti kalkar.
  return {
    ...d,
    oneriler: d.oneriler.map((o) => {
      if (o.id !== oid || !(k.oneriId || !o.paketId || !d.paketler.some((p) => p.id === o.paketId && p.durum !== "iptal"))) return o;
      const { paketBekleniyor: _pb, ...x } = o;
      return { ...x, paketId };
    }),
  };
};

/*
 * Onarım: gelişmeye bağlı PKG kaleminden öneriye bağlanmadan açılmış paket (kalemOneriId'den önce). Muhabir Weekly'yi
 * okuyamıyor; bağ paketin kendisinde olmalı, yoksa haberi "paketsiz" görünüyor. İptal paketlere dokunulmaz.
 */
/*
 * Onarım: gelişmeye bağlı PKG kaleminden muhabirsiz (TBC) açılmış paket, gelişmenin muhabiri biliniyorsa ona
 * verilir; onaylıysa muhabire görev bildirimi (kalemPaketMuhabiri'nin gelişme kuralından önce).
 */
const gelismePaketMuhabirleriniYaz = (d: Durum): Durum => {
  for (const h of d.haftalik)
    for (const k of h.kalemler) {
      if (!k.gelismeKalemId || k.muhabirler[0]) continue;
      const m = h.kalemler.find((x) => x.id === k.gelismeKalemId)?.muhabirler[0];
      if (!m) continue;
      const p = d.paketler.find((x) => x.haftalikKalemId === k.id && !x.muhabirId && x.durum !== "iptal" && x.durum !== "tamamlandi");
      if (!p) continue;
      d = { ...d, paketler: d.paketler.map((x) => (x.id === p.id ? { ...x, muhabirId: m, muhabirTbc: undefined, sehir: kisiBul(d, m)?.sehir ?? x.sehir, guncelleme: simdi() } : x)) };
      if (p.durum === "onaylandi" && !sartliMi(k) && !ndKarari(k)) d = hareketYaz(d, { kisiId: SISTEM, tip: "paketOnaylandi", paketId: p.id, haftaId: h.id, ...(p.planId && { planId: p.planId }), veri: { kime: m } }, `pm-${p.id}`);
    }
  return d;
};

/* Onarım: planGunu kopyasından önce açılmış süren paketler (yazış kuralı yalnız değişen paketi işliyor). */
const paketPlanGunleriniYaz = (d: Durum): Durum => {
  const gun = new Map(d.planlar.map((p) => [p.id, p.tarih]));
  const eksik = (p: Paket) => (p.durum === "onaylandi" || p.durum === "uretimde") && !!p.planId && !!gun.get(p.planId) && p.planGunu !== gun.get(p.planId);
  if (!d.paketler.some(eksik)) return d;
  return { ...d, paketler: d.paketler.map((p) => (eksik(p) ? { ...p, planGunu: gun.get(p.planId!) } : p)) };
};

const kalemPaketleriniOneriyeBagla = (d: Durum): Durum => {
  const kalemler = new Map(d.haftalik.flatMap((h) => h.kalemler).map((k) => [k.id, k] as const));
  let degisti = false;
  const paketler = d.paketler.map((p) => {
    const k = !p.oneriId && p.haftalikKalemId ? kalemler.get(p.haftalikKalemId) : undefined;
    const oid = k && kalemOneriId(d, k);
    if (!oid || p.durum === "iptal" || !d.oneriler.some((o) => o.id === oid)) return p;
    degisti = true;
    return { ...p, oneriId: oid, guncelleme: simdi() };
  });
  if (!degisti) return d;
  d = { ...d, paketler };
  for (const p of paketler) {
    const k = p.haftalikKalemId ? kalemler.get(p.haftalikKalemId) : undefined;
    if (k && !k.oneriId && p.oneriId && p.durum !== "iptal") d = oneriyePaketYaz(d, k, p.id);
  }
  return d;
};

/*
 * Günü gelmemiş (planı açılmamış) Next Day kaleminin paketi planı olmadan (kalemPaketiAc): muhabire görev şimdi.
 * Kalemin izi yalnız paket; planId plan açılınca aktarımla yazılır, aktarım bu paketi plana bağlar.
 */
const erkenKalemPaketi = (d: Durum, kisiId: string, haftaId: string, k: HaftalikKalem): Durum => {
  if (k.aktarim?.paketId || !k.tarih || k.tarih <= bugun() || d.planlar.some((p) => p.tarih === k.tarih)) return d;
  let paketId: string | undefined;
  [d, paketId] = kalemPaketiAc(d, kisiId, haftaId, k, undefined, undefined);
  if (!paketId) return d;
  d = kalemGuncelle(d, haftaId, k.id, (x) => ({ ...x, aktarim: { ...x.aktarim, paketId } }));
  return oneriyePaketYaz(d, k, paketId);
};

/* Onarım: işaretten önce kesinleşmiş haftanın paketli kabul edilen önerisi (paketi henüz doğmamış) işaretlenir. */
const paketBekleyenOnerileriIsaretle = (d: Durum): Durum => {
  const bekleyen = new Set<string>();
  // Paketi doğmuş öneri işaretlenmez: oneriyePaketYaz işareti kaldırıyor, onarım geri koymasın.
  const paketli = new Set(d.paketler.filter((p) => p.oneriId && p.durum !== "iptal").map((p) => p.oneriId!));
  for (const h of d.haftalik.filter((x) => x.durum === "kesinlesti"))
    for (const k of h.kalemler) if (k.oneriId && k.tarih && kalemPaketBekler(h, k) && !paketli.has(k.oneriId)) bekleyen.add(k.oneriId);
  if (!d.oneriler.some((o) => bekleyen.has(o.id) && o.durum === "planaEklendi" && !o.paketBekleniyor)) return d;
  return { ...d, oneriler: d.oneriler.map((o) => (bekleyen.has(o.id) && o.durum === "planaEklendi" && !o.paketBekleniyor ? { ...o, paketBekleniyor: true } : o)) };
};

/*
 * Dosyanın gelişmeye bağlanmamış ekibi ve Schedule'u başlığa. Dosyanın her kalemi ayrı aktarıldığı için yinelenir:
 * başlıkta ya da gelişmelerinden birinde olan (Next Day'de bağlanmış) ikinci kez eklenmez.
 */
const dosyaEkibi = (d: Durum, pb: PlanBasligi, dosya: HaftaDosyasi | undefined): Partial<PlanBasligi> => {
  if (!dosya?.teams?.length && !dosya?.program?.length) return {};
  const gl = baslikGelismeleri(d, pb.id);
  const ekipte = new Set(gl.flatMap((g) => (g.teams ?? []).map(teamAnahtari)));
  const satirda = new Set(gl.flatMap((g) => (g.program ?? []).map((x) => `${x.saat}|${x.olay.trim()}`)));
  return {
    teams: teamKat(pb.teams, dosya.teams?.filter((x) => !ekipte.has(teamAnahtari(x)))),
    program: programKat(pb.program, dosya.program?.filter((x) => !satirda.has(`${x.saat}|${x.olay.trim()}`))),
  };
};

const haftaliktanAktar = (d: Durum, kisiId: string, haftaId: string, k: HaftalikKalem, plan: NextDayPlan): Durum => {
  let pbId: string | undefined;
  /*
   * Dosyasız kalem (gündeme dosya seçilmeden eklenen öneri) önerinin
   * başlığına, yoksa Header'ıyla açılan başlığa giriyor: başlıksız gidince
   * gelişme ve PKG "متابعات"e düşüyordu, haberin dosyası görünmüyordu.
   */
  const kaynakOneri = oneriBul(d, k.oneriId);
  let baslikId = k.baslikId ?? kaynakOneri?.baslikId;
  if (!baslikId && kaynakOneri?.haberBasligi.trim()) [baslikId, d] = dosyaAc(d, kaynakOneri.haberBasligi, kaynakOneri.ulke);
  if (baslikId) {
    const var_ = plandakiBaslik(d, plan, baslikId);
    // Kimlikler plandan ve kalemden: aktarım iki tarayıcıda aynı anda olursa aynı kayıtlar yazılsın.
    const pb = var_ ?? { id: turet(plan.id, baslikId), baslikId, muhabirler: [] };
    pbId = pb.id;
    // Dosyanın muhabirleri (yer ve notuyla), sonra kalemin muhabirleri (kalemde yazılan yerle); gelişmeninki gelişmesine de bağlı.
    const hafta = haftaBul(d, haftaId);
    const dosya = hafta && haftaDosyasi(hafta, k.tarih ?? "", baslikId);
    const gelen = [...(dosya?.muhabirler ?? []), ...k.muhabirler.map((kisiId) => ({ kisiId, ...(k.muhabirYerleri?.[kisiId] && { yer: k.muhabirYerleri[kisiId] }) }))];
    const muhabirler = [...pb.muhabirler];
    for (const m of gelen) if (!muhabirler.some((x) => x.kisiId === m.kisiId)) muhabirler.push(m);
    // Kalemin ya da dosyanın TBC'si muhabirsiz başlığa geçiyor; başlıkta muhabir varsa belirsizlik yok.
    const yeniPb = {
      ...pb,
      muhabirler,
      ...((k.muhabirTbc || dosya?.muhabirTbc) && !muhabirler.length ? { muhabirTbc: true as const } : {}),
      ...(dosya?.live && { live: true as const }),
      ...dosyaEkibi(d, pb, dosya),
    };
    if (muhabirler.length) delete yeniPb.muhabirTbc;
    d = planGuncelle(d, plan.id, (p) => ({ ...p, basliklar: var_ ? p.basliklar.map((b) => (b.id === pb.id ? yeniPb : b)) : [...p.basliklar, yeniPb] }));
  }
  const muhabirId = k.muhabirler[0];
  // Kalem bir öneriden geldiyse gelişmenin kaynağı o önerinin kaynağı (muhabir, ajans, resmî duyuru…).
  const oneri = oneriBul(d, k.oneriId);
  const gelismeMetni = satir(k.baslik?.trim(), k.metin.trim());
  const kaynakHafta = haftaBul(d, haftaId);
  const dosyaMuhabiri = (id: string) => (kaynakHafta && k.baslikId ? haftaDosyasi(kaynakHafta, k.tarih ?? "", k.baslikId).muhabirler.find((m) => m.kisiId === id) : undefined);
  const gelisme: Gelisme = {
    id: turet(plan.id, k.id),
    planId: plan.id,
    planBaslikId: pbId,
    yer: k.yer,
    metin: gelismeMetni,
    ...(k.vurgu && { vurgu: vurguYaz(k.metin, k.vurgu, gelismeMetni) }),
    kaynakTuru: k.kaynakTuru ?? (oneri ? (oneri.kaynakTuru ?? (oneri.muhabirId ? "muhabir" : "diger")) : "diger"),
    kaynakAdi: k.kaynakAdi ?? oneri?.kaynakAdi ?? "",
    tarih: simdi(),
    onerenId: k.onerenId ?? oneri?.muhabirId,
    oneriId: k.oneriId,
    haftalikKalemId: k.id,
    ...(k.ulaySot && { ulaySot: true as const }),
    // Weekly'de gelişmeye bağlanan muhabir Next Day'de de ona bağlı (planBag.ts); paketli kalemin muhabiri paketin.
    ...(!!k.muhabirler.length &&
      (k.ulaySot || !kalemPaketli(k)) && {
        muhabirler: k.muhabirler.map((id) => {
          const m = dosyaMuhabiri(id);
          const yer = k.muhabirYerleri?.[id] ?? m?.yer;
          return { kisiId: id, ...(yer && { yer }), ...(m?.saat && { saat: m.saat }) };
        }),
      }),
    ...(k.inhouseTakip && { inhouse: true as const }),
    ...(k.saat && { saat: k.saat }),
    ...(k.program?.length && { program: k.program }),
    ...(k.teams?.length && { teams: k.teams }),
    ...(k.not?.trim() && { not: k.not.trim() }),
  };
  // Yalnız PKG'si olan kalem (dosyanın altına eklenen ikinci, üçüncü paket) Next Day'e boş gelişme bırakmasın;
  // bir gelişmeye bağlı paket kaleminin metni paketin açıklaması, ayrı gelişme değil.
  const kendiGelismesi = !!gelismeMetni && !k.gelismeKalemId;
  if (kendiGelismesi && !d.gelismeler.some((g) => g.id === gelisme.id)) d = { ...d, gelismeler: [...d.gelismeler, gelisme] };
  // "LIVE" işaretli kalem Next Day'de başlığın canlı yayını; yalnız biçimdeydi, çıktının "مباشر" bölümüne girmiyordu.
  if (k.bicimler.includes("canli")) {
    const canli: CanliYayin = {
      id: `cy-${turet(plan.id, k.id)}`,
      planId: plan.id,
      planBaslikId: pbId,
      konu: k.baslik?.trim() || k.paketBasligi?.trim() || baslikBul(d, k.baslikId)?.ad || k.metin,
      aciklama: "",
      tarih: plan.tarih,
      saatGmt: "",
      yer: k.yer?.trim() || sehirAr(kisiBul(d, muhabirId)?.sehir),
      muhabirId,
      notlar: "",
      oneriId: k.oneriId,
      haftalikKalemId: k.id,
      ...(kisiId !== SISTEM && { ekleyen: { kisiId, zaman: simdi() } }),
    };
    if (!d.canliYayinlar.some((c) => c.id === canli.id)) d = { ...d, canliYayinlar: [...d.canliYayinlar, canli] };
  }

  let paketId: string | undefined;
  /*
   * Paket Next Day'de gelişmesinin altında (kullanıcı: Weekly'de de gelişme–paket bağı): bağlı paket
   * kalemi bağlandığı kalemin gelişmesine (kimliği plandan ve kalemden, gelişme sonra aktarılsa da aynı).
   * Metni olan eski (bağsız) paketli kalem eskisi gibi başlığın PKG'sinde: kayıtlar ve görünüm çevrilmez.
   */
  // Gelişmesi plandan çıkarılmış paket (kalemiCikar) olmayan gelişmeye bağlanmaz, başlığın PKG'sinde durur.
  const gelismesi = k.gelismeKalemId ? haftaBul(d, haftaId)?.kalemler.find((x) => x.id === k.gelismeKalemId) : undefined;
  const gelismeId = gelismesi && gelismeKalemi(gelismesi) ? turet(plan.id, gelismesi.id) : undefined;
  [d, paketId] = kalemPaketiAc(d, kisiId, haftaId, k, plan, pbId, gelismeId);
  if (plan.durum === "devralindi") d = devirdekiPaket(d, kisiId, paketId);
  d = kalemGuncelle(d, haftaId, k.id, (x) => ({ ...x, aktarim: { planId: plan.id, paketId } }));
  if (k.oneriId) d = { ...d, oneriler: d.oneriler.map((o) => (o.id === k.oneriId ? { ...o, planId: plan.id, planTarihi: plan.tarih, paketId: paketId ?? o.paketId } : o)) };
  else d = oneriyePaketYaz(d, k, paketId);
  return hareketYaz(d, { kisiId, tip: "haftaliktanAktarildi", haftaId, planId: plan.id, paketId, veri: { tarih: plan.tarih, kalem: k.id } }, `h-${turet(plan.id, k.id)}`);
};

/* Next Day'e gitmeyen kabul: plansız, onaylı paket; kolun sahibi (stok ekibi, Program) üretime alıyor. */
const haftaliktanPaket = (d: Durum, ben: Kisi, haftaId: string, k: HaftalikKalem): Durum => {
  const o = oneriBul(d, kalemOneriId(d, k));
  const siralar = k.takdirBildirimi ? [] : acilacakSahaPaketleri(d, o);
  // Kabul edilen saha paketlerinin işleri açılmışsa görevin tek paketi ayrıca açılmaz.
  if (!siralar.length) return sahaIsleri(d, o?.id).length ? d : kalemdenPaket(d, ben, haftaId, k);
  for (const i of siralar) {
    const oneri = oneriBul(d, o!.id)!;
    const x = sahaIsAlanlari(oneri, i);
    const { slug: _s, paketIstendi: _p, vurgu: _v, strapVurgu: _sv, ...temel } = k;
    d = kalemdenPaket(d, ben, haftaId, { ...temel, oneriId: oneri.id, paketBasligi: x.baslik, metin: x.aciklama, tur: x.tur, bicimler: [x.bicim ?? "pkg"], yer: oneri.saha!.mekan.trim() || k.yer }, i + 1);
    d = sahaPaketiniDegistir(d, oneriBul(d, oneri.id)!, i, (p) => ({ ...p, paketId: oneriBul(d, oneri.id)!.paketId }));
  }
  // Kalemin ve önerinin gösterdiği paket görevin ilk işi.
  const ilk = sahaIsleri(d, o!.id).find((p) => p.durum !== "iptal")!;
  d = kalemGuncelle(d, haftaId, k.id, (x) => ({ ...x, aktarim: { paketId: ilk.id } }));
  return { ...d, oneriler: d.oneriler.map((x) => (x.id === o!.id ? { ...x, paketId: ilk.id } : x)) };
};
/* `sahaNo`: saha görevinin ayrı işe dönüşen paketi (haftaliktanPaket). */
const kalemdenPaket = (d: Durum, ben: Kisi, haftaId: string, k: HaftalikKalem, sahaNo?: number): Durum => {
  const kim = kalemPaketMuhabiri(d, haftaId, k) ?? { tbc: !!k.muhabirTbc };
  const muhabirId = kim.muhabirId;
  /*
   * Kimlik kalemden: iki tarayıcı aynı anda kesinleştirince (ya da sonradan karar iki kez verilince) aynı
   * belge yazılsın, iki paket doğmasın; Next Day yolu da böyle (kalemPaketiAc). Var olan açık paket yeniden
   * açılmaz; iptal edilmişse yenisi kendi kimliğiyle.
   */
  const turetilen = `ph-${turet(haftaId, sahaNo ? `${k.id}-s${sahaNo}` : k.id)}`;
  if (!sahaNo) d = goreviKalemeBagla(d, k);
  // Görevi öneriden verilmiş paket (kaleme bağlı) da kalemin paketi.
  const onceki = (!sahaNo && d.paketler.find((x) => x.haftalikKalemId === k.id && !!x.gorev && !x.planId && x.durum !== "iptal")) || d.paketler.find((x) => x.id === turetilen);
  if (onceki && onceki.durum !== "iptal") return oneriyePaketYaz(kalemGuncelle(d, haftaId, k.id, (x) => ({ ...x, aktarim: { paketId: onceki.id } })), k, onceki.id);
  let kod: string;
  [kod, d] = yeniKod(d);
  const paketId = onceki ? kimlik("p") : turetilen;
  const paket: Paket = {
    id: paketId,
    kod,
    baslik: kalemPaketBasligi(d, k),
    sehir: kisiBul(d, muhabirId)?.sehir ?? "istanbul",
    ...kalemPaketYeri(k, kisiBul(d, muhabirId)?.sehir ?? "istanbul"),
    muhabirId,
    ...(!muhabirId && kim.tbc ? { muhabirTbc: true as const } : {}),
    ...(k.inhouse ? { inhouse: true as const, ...(k.muhabirAdi ? { muhabirAdi: k.muhabirAdi } : {}) } : {}),
    ...toplantidan(k),
    ...paketFormundan(k),
    aciklama: k.metin,
    ...(k.vurgu && { aciklamaVurgu: k.vurgu }),
    ...(k.strapVurgu && { vurgu: k.strapVurgu }),
    tur: k.tur,
    bicim: k.bicimler[0],
    ...kalemPaketDurumu(k),
    // Teslim günü: "Stok ve programlar" kaleminde toplantının verdiği gün, günü olan kalemde (feature, ekonomi…) o gün;
    // ikisi de yoksa önerinin teslim tahmini.
    ...oneriTeslimi(d, kalemOneriId(d, k)),
    ...((k.teslimGunu ?? k.tarih ?? kalemTeslimGunu(d, k)) && { sonTarih: k.teslimGunu ?? k.tarih ?? kalemTeslimGunu(d, k) }),
    sahaGerekli: !!k.sahaGerekli,
    // Masa kolları (ekonomi, program, spor) kendi birimine gidiyor; feature bitince stokta bekliyor. Günsüz haber buraya yalnız saha görevinden gelir (gunsuzHaberler): o da stokta takip edilir.
    stok: !MASA_KOLLARI.includes(k.tur) && (k.tur !== "haber" || !!oneriBul(d, kalemOneriId(d, k))?.saha) ? true : undefined,
    ...(sahaNo && { sahaNo }),
    oneriId: kalemOneriId(d, k),
    haftalikKalemId: k.id,
    ...oneriMasrafi(d, kalemOneriId(d, k)),
    ...(k.takdirBildirimi ? { takdirBildirimi: k.takdirBildirimi } : {}),
    notlar: [],
    olusturma: simdi(),
    guncelleme: simdi(),
  };
  // Planlamacının program/ekonomi/spor işi (haftalik.ts → planlamaciMasaIsi): kabulde görev o an, paket masanın takibinde;
  // şartlı ya da Next Day'e bırakılan işte görev karar verilince (paketDurum).
  const planlamaci = planlamaciMasaIsi(d, k);
  const z = simdi();
  const son: Paket = !planlamaci
    ? paket
    : kalemGoreviVar(k)
      ? { ...paket, gorev: { veren: ben.id, zaman: z }, gorevZamani: z, masaTakibi: k.tur as BirimId }
      : { ...paket, planlamaciGorevi: true };
  d = { ...d, paketler: [kalemGoreviVar(k) ? kunyeYaz(son, "gorevlendiren", ben.id, z) : son, ...d.paketler] };
  d = kalemGuncelle(d, haftaId, k.id, (x) => ({ ...x, aktarim: { paketId } }));
  d = oneriyePaketYaz(d, k, paketId);
  // Günü olmayan "Next Day'de karar ver": paket Paketler › Karar bekleyen'de; muhabire henüz bir şey gitmez.
  if (ndKarari(k) || tbcKabul(k)) return d;
  // Şartlıda kararı Planlama veriyor (Paketler'deki "Şartlı kabul bekleyenler"); muhabire bir şey gitmez (yetki.ts → sartGorur).
  if (sartliMi(k)) return hareketYaz(d, { kisiId: ben.id, tip: "paketSartliKabul", paketId, haftaId, veri: { not: k.kosul ?? "" } });
  if (planlamaci && son.gorev)
    return hareketYaz(d, { kisiId: ben.id, tip: "paketGorevVerildi", paketId, haftaId, veri: { kime: muhabirId ?? "", muhabir: muhabirId ?? "", tarih: son.sonTarih ?? "", sahip: k.tur } });
  // Muhabire de: onaylanan haber sayfasına ve zile düşüyor.
  return hareketYaz(d, { kisiId: ben.id, tip: "paketOnaylandi", paketId, haftaId, veri: { hafta: "1", sahip: kolSahibi(k.tur), ...(muhabirId ? { kime: muhabirId } : {}) } });
};

/**
 * Perşembe toplantısının sonu: plan kilitleniyor ve kabul edilenler
 * kollara dağılıyor. Karar bekleyen kalem varken kesinleşmiyor.
 * Haftaya gelen öneriler kalemin kararını alıyor; gündeme hiç alınmamış
 * öneri reddedilmiş sayılıyor. Muhabire bildirim ayrı düğmeyle (geri dönüş).
 */
// `acikReddet`: gündeme hiç alınmamış haftalık öneriler reddedilsin mi; hayırsa açık kalır, sonraki haftaya ya da Next Day'e gidebilir.
export const haftalikKesinlestir = (ben: Kisi, haftaId: string, acikReddet = false) => {
  let d = getir();
  const ilk = haftaBul(d, haftaId);
  // Kararı verilmemiş paketsiz gelişme kabul sayılır (kararGerekir): plana geçsin, kesinleşmeyi beklemesin.
  // "PKG … TBC" notu (haftalik.ts → pkgNotu) kararı Next Day'e bırakır: o günün planında PKG PROPOSAL.
  const h = ilk && {
    ...ilk,
    kalemler: ilk.kalemler.map((k) => {
      const karar = kendiligindenKarar(k);
      return karar ? { ...k, karar } : k;
    }),
  };
  if (h && ilk && h.kalemler.some((k, i) => k !== ilk.kalemler[i])) d = haftaGuncelle(d, haftaId, () => h);
  // Günsüz kalemler (Stok ve programlar) Stok sayfasının kendi toplantısında kesinleşir (stokKesinlestir); Weekly onları beklemez.
  if (!h || h.durum !== "toplantida" || !planAdimiYapabilir(ben, "hfKesinlestir") || kararBekleyenler(h).length || planlamaciEksikleri(d, h).some((k) => !!k.tarih)) return false;
  // Toplantıda reddedilen kalem plandan çıkıyor (kullanıcı: kesinleşen planda ret durmasın). Öneriden geldiyse
  // öneri aşağıda reddedilir, toplantının notu gerekçesi olur; iz önerinin kendisinde kalıyor.
  const cikan = h.kalemler.filter((k) => k.karar === "ret" && !!k.tarih).length;
  // stokDurum yazılır: alanı olmayan kesinleşmiş hafta eski kayıt sayılıyor (stokPlanDurumu).
  d = haftaGuncelle(d, haftaId, (x) => ({ ...x, durum: "kesinlesti", stokDurum: x.stokDurum ?? "hazirlik", kalemler: x.kalemler.filter((k) => k.karar !== "ret" || !k.tarih) }));
  for (const k of h.kalemler.filter((x) => !!x.tarih && gundemde(x) && isDogurur(x))) {
    if (k.tur === "haber" && k.tarih) {
      const plan = d.planlar.find((p) => p.tarih === k.tarih);
      // Plan henüz yoksa sistem açınca çekiyor (yarinPlaniniAc). Onaylı plana da giriyor (önce kayboluyordu); devredilmiş gün geçmişte kaldı.
      if (plan && haftaAktarimaAcik(plan)) d = haftaliktanAktar(d, ben.id, haftaId, k, plan);
      else if (!plan) d = erkenKalemPaketi(d, ben.id, haftaId, k);
    } else if (paketDogurur(k) && paketIsi(d, h, k)) {
      d = haftaliktanPaket(d, ben, haftaId, k);
    }
  }
  const kalemi = new Map(h.kalemler.filter((k) => k.oneriId).map((k) => [k.oneriId!, k]));
  d = {
    ...d,
    oneriler: d.oneriler.map((o) => {
      const k = kalemi.get(o.id);
      // Günsüz kalemin ve stok teklifinin (haber dışı kol ya da saha görevi, stokSayfasi.ts → stokTeklifiMi) kararı Stok sayfasında (stokKesinlestir); Weekly dokunmaz.
      if (k ? !k.tarih : (o.tur !== "haber" || !!o.saha) && !o.hedefTarih) return o;
      // Günüyle gelen öneri gündemdeyse haftanın kararını alır; gündemde değilse açık kalır, Next Day'e gidebilir.
      if (o.hafta !== h.baslangic && !k) return o;
      // Toplantının ret notu muhabirin önerisine gerekçe olarak düşüyor.
      // Paketli kalemin paketi o günün planı açılınca doğuyor: o güne dek muhabirin ekranı "paketsiz" demesin.
      if (k) return k.karar === "ret" ? { ...o, durum: "reddedildi", gerekce: k.kararNotu || k.onInceleme?.gerekce || o.gerekce, retNedeni: k.retNedeni ?? o.retNedeni } : { ...o, durum: "planaEklendi", ...(kalemPaketBekler(h, k) && !d.paketler.some((p) => p.oneriId === o.id && p.durum !== "iptal") && { paketBekleniyor: true as const }) };
      // Düzeltmesi beklenen öneri de kapanıyor: hafta kesinleşti, yeniden gönderilecek gündem kalmadı.
      return acikReddet && !h.acikKalanlar?.includes(o.id) && (o.durum === "yeni" || o.durum === "degerlendiriliyor" || o.durum === "duzeltme") && !oneriYapildi(d, o) ? { ...o, durum: "reddedildi" } : o;
    }),
  };
  d = haftaninCanliNafizeleriniAktar(d, ben.id, haftaId);
  d = retleriBildir(getir(), d, ben, haftaId, h.kalemler.filter((k) => !!k.tarih));
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "haftalikKesinlesti", haftaId, veri: { tarih: h.baslangic, ...(cikan ? { cikan: String(cikan) } : {}) } }));
  return true;
};

/*
 * Stok sayfasının kendi toplantısı (kullanıcı: Stok ve programlar Weekly'den çıktı, süreç Stok sayfasından:
 * toplantıya götür, satır satır karar, kesinleştir; sonra görevlendirme postaları). Weekly'nin durumuna
 * bağlı değil; aynı haftalık kaydın günsüz kalemleri.
 */
export const stokToplantiDurumu = (ben: Kisi, haftaId: string, yeni: "hazirlik" | "toplantida") => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  if (!h || !planAdimiYapabilir(ben, "hfToplanti")) return false;
  const simdiki = stokPlanDurumu(h);
  if (simdiki === "kesinlesti" || simdiki === yeni) return false;
  d = haftaGuncelle(d, haftaId, (x) => ({ ...x, stokDurum: yeni }));
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: yeni === "toplantida" ? "stokToplantida" : "stokHazirliga", haftaId, veri: { tarih: h.baslangic } }));
  return true;
};

/* Stok toplantısının sonu: Weekly'nin kesinleşmesinin günsüz kalemlere yaptığı (paket, öneri kararı, ret çıkar). */
export const stokKesinlestir = (ben: Kisi, haftaId: string) => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  if (!h || stokPlanDurumu(h) !== "toplantida" || !planAdimiYapabilir(ben, "hfKesinlestir")) return false;
  if (stokKararBekleyenler(h).length || gunsuzHaberler(h, d).length || planlamaciEksikleri(d, h).some((k) => !k.tarih)) return false;
  const gunsuz = h.kalemler.filter((k) => !k.tarih);
  d = haftaGuncelle(d, haftaId, (x) => ({ ...x, stokDurum: "kesinlesti", kalemler: x.kalemler.filter((k) => !!k.tarih || k.karar !== "ret") }));
  for (const k of gunsuz.filter((x) => gundemde(x) && paketDogurur(x))) d = haftaliktanPaket(d, ben, haftaId, k);
  const kalemi = new Map(gunsuz.filter((k) => k.oneriId && gundemde(k)).map((k) => [k.oneriId!, k]));
  d = {
    ...d,
    oneriler: d.oneriler.map((o) => {
      const k = kalemi.get(o.id);
      if (!k) return o;
      if (k.karar === "ret") return { ...o, durum: "reddedildi", gerekce: k.kararNotu || k.onInceleme?.gerekce || o.gerekce };
      return isDogurur(k) ? { ...o, durum: "planaEklendi" } : o;
    }),
  };
  d = retleriBildir(getir(), d, ben, haftaId, gunsuz);
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "stokKesinlesti", haftaId, veri: { tarih: h.baslangic } }));
  return true;
};

/*
 * Sistemin açılış işi: bu kuraldan önce kesinleşmiş haftalarda kalan reddedilmiş
 * kalemler de plandan çıkıyor. Öneri zaten kesinleşmede reddedilmişti; dokunulmuyor.
 */
export const kesinlesmisRetleriCikar = (): number => {
  const d = getir();
  // Günsüz kalem Stok'un kesinleşmesine bağlı: Stok toplantısı sürerken reddi geri alınabilir.
  const cikar = (h: HaftalikPlan, k: HaftalikKalem) => k.karar === "ret" && kalemKesin(h, k);
  const hedef = d.haftalik.filter((h) => h.kalemler.some((k) => cikar(h, k)));
  if (!hedef.length) return 0;
  const idler = new Set(hedef.map((h) => h.id));
  kaydet({ ...d, haftalik: d.haftalik.map((h) => (idler.has(h.id) ? { ...h, kalemler: h.kalemler.filter((k) => !cikar(h, k)) } : h)) });
  return hedef.length;
};

/* --- Merkezi başlık havuzu --- */

/** Havuzda aynı adlı başlık varsa onu döndürür (pasifse etkinleştirir): plan ekranında seçenek kısaldı, aynı ad yeniden yazılabiliyor. */
export const baslikEkle = (ben: Kisi, ad: string, ulke?: Ulke): string | null => {
  if (!yapabilir(ben, "baslikYonet") || !ad.trim()) return null;
  const [id, d] = dosyaAc(getir(), ad, ulke);
  if (!id) return null;
  kaydet(d);
  return id;
};

export const baslikDuzenle = (ben: Kisi, id: string, g: { ad?: string; ulke?: Ulke; aktif?: boolean }) => {
  if (!yapabilir(ben, "baslikYonet")) return false;
  const d = getir();
  kaydet({
    ...d,
    basliklar: d.basliklar.map((b) =>
      b.id === id ? { ...b, ...(g.ad?.trim() ? { ad: g.ad.trim() } : {}), ...("ulke" in g ? { ulke: g.ulke } : {}), ...("aktif" in g ? { aktif: !!g.aktif } : {}) } : b,
    ),
  });
  return true;
};

/* --- Next Day planı --- */

/**
 * Next Day her gün kesintisiz sürüyor; yarının planını kimse açmıyor,
 * sistem açıyor (uygulama açılınca ve gün dönünce, App.tsx). Plan önceki
 * planın şablonuyla geliyor; kurumda da dünün belgesi
 * kopyalanıp güncelleniyor. Taşınanlar: ekip, devam eden muhabir
 * hareketleri, başlıklar ve muhabirleri, ileri tarihli canlı yayınlar,
 * gelişmeler ve takipler. Paket önerileri (üretim kaydı) ve hazır
 * paketler (o günün stok seçimi) taşınmıyor. Taşınan her şey `onceki`
 * işaretli; kaynak plan olduğu gibi kalıyor.
 */
/*
 * Aynı güne açılmış çift planları sistem tek plana topluyor (planCiftleri.ts);
 * açılışta yarının planından önce çalışıyor. Hareketin kimliği birleşimden:
 * iki tarayıcı aynı anda birleştirirse aynı hareketi yazar.
 */
export const planCiftleriniTopla = (): number => {
  const { yeni, birlesimler } = planCiftleriniBirlestir(getir());
  if (!birlesimler.length) return 0;
  let d = yeni;
  for (const b of birlesimler)
    d = hareketYaz(d, { kisiId: SISTEM, tip: "planlarBirlestirildi", planId: b.kalan, veri: { tarih: b.tarih, sayi: String(b.gidenler.length + 1) } }, `h-${turet(b.kalan, b.gidenler.join(","))}`);
  kaydet(d);
  return birlesimler.length;
};

/*
 * Kaydı kaybolmuş planı aynı kimlikle geri açar: bağlı gelişme, canlı ve
 * paket kendiliğinden ona döner; başlıklar plan belgesindeydi, onları
 * "Başlığı kaybolmuş N kayıt" şeridi geri koyar (kayipBaslikGeriGetir).
 * Ekip önceki planın şablonundan, "dünden" işaretli.
 */
export const kayipPlaniGeriGetir = (ben: Kisi, id: string): boolean => {
  let d = getir();
  const k = kayipPlanlar(d).find((x) => x.id === id);
  if (!k || !yapabilir(ben, "planDuzenle")) return false;
  const kaynak = oncekiPlan(d, k.tarih);
  const plan: NextDayPlan = {
    id,
    tarih: k.tarih,
    durum: "taslak",
    ekip: (kaynak?.ekip ?? []).map((e) => ({ ...e, onceki: true as const })),
    gorevlendirmeler: [],
    hazirPaketler: [],
    basliklar: [],
    olusturan: ben.id,
    olusturma: simdi(),
  };
  d = { ...d, planlar: [plan, ...d.planlar] };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "planGeriGetirildi", planId: id, veri: { tarih: k.tarih } }));
  return true;
};

/*
 * Haftalık öneri raporu (oneriRaporu.ts): Perşembe 15:00 geçince sistem
 * yöneticilere bildirim yazar (kullanıcı). Rapor hesaplanır, saklanmaz; burada
 * yalnız haftanın işareti (aynı hafta ikinci kez bildirilmesin) ve bildirim.
 * Geçmiş haftalar için bildirim yağmasın: yalnız saati gelmiş son hafta.
 * Döndürdüğü hafta, bu tarayıcının yazdığı: Drive kopyasını o yükler (App.tsx).
 */
/*
 * Sonucu girilmemiş pakette muhabire hatırlatma (sonucHatirlatma.ts): sistem yazar, pakete bir kez;
 * kimlik paketten türüyor, iki tarayıcı aynı anda yazsa da tek hareket. Telefona da (anahtar pakete bağlı).
 */
export const sonucHatirlat = (): number => {
  let d = getir();
  const liste = hatirlatilacaklar(d, bugun(), Date.now());
  if (!liste.length) return 0;
  for (const p of liste) d = hareketYaz(d, { kisiId: SISTEM, tip: "sonucHatirlatildi", paketId: p.id, veri: { kime: p.muhabirId! } }, `h-sh-${p.id}`);
  if (!kaydet(d)) return 0;
  for (const p of liste) kisiyeBildir({ kime: p.muhabirId!, olay: "sonucGir", paketId: p.id, metin: p.baslik, anahtar: `${p.id}:sonucGir` });
  return liste.length;
};

/* --- Fikra (fikra.ts) --- */

export interface FikraGirdisi {
  kisiIdler: string[];
  baslik: string;
  kaynak?: string;
  adres?: string;
  not?: string;
  gun: FikraSuresi;
}

/*
 * Planlama fikrayı seçtiği muhabirlere gönderir: muhabir başına kayıt ve zile hareket; telefon gündüz.
 * Engeli olana (izinde, aynısı elinde, günlük sınır) gitmez. Dönen: giden muhabir sayısı.
 */
export const fikraGonder = (ben: Kisi, g: FikraGirdisi): number => {
  if (!fikraGonderebilir(ben) || !g.baslik.trim()) return 0;
  let d = getir();
  const an = Date.now();
  const b = bugun();
  const taban = { baslik: g.baslik.trim(), ...(g.kaynak?.trim() && { kaynak: g.kaynak.trim() }), ...(g.adres?.trim() && { adres: g.adres.trim() }), ...(g.not?.trim() && { not: g.not.trim() }) };
  const giden: Fikra[] = [];
  for (const id of [...new Set(g.kisiIdler)]) {
    const m = kisiBul(d, id);
    if (!m || m.birim !== "muhabir" || m.pasif || fikraEngeli(d, m, taban, an, b)) continue;
    const f: Fikra = { id: kimlik("fk"), kisiId: m.id, yazanId: ben.id, zaman: simdi(), bitis: fikraBitisi(an, g.gun), ...taban };
    d = { ...d, fikralar: [f, ...(d.fikralar ?? [])] };
    d = hareketYaz(d, { kisiId: ben.id, tip: "fikraGeldi", veri: { kime: m.id, yol: "#/", baslik: taban.baslik.slice(0, 160) } }, `h-${f.id}`);
    giden.push(f);
  }
  if (!giden.length || !kaydet(d)) return 0;
  if (fikraTelefonSaati(an)) for (const f of giden) kisiyeBildir({ kime: f.kisiId, olay: "fikra", paketId: f.id, metin: f.baslik, anahtar: f.id });
  return giden.length;
};

/*
 * Muhabirin cevabı: öneriye çevirdi (öneri formundan, oneriId ile), takibe aldı (takip burada açılır) ya da geçti.
 * Yalnız kendine gelen, süresi dolmamış ve cevaplanmamış fikra.
 */
export const fikraCevapla = (ben: Kisi, id: string, cevap: FikraCevabi, oneriId?: string): string | null => {
  const f = getir().fikralar?.find((x) => x.id === id);
  if (!f || f.kisiId !== ben.id || f.cevap) return null;
  let bag = oneriId;
  // Takip öneri formundan geldiyse (biçim "Takip") takip zaten açıldı: oneriId ile bağlanır.
  if (cevap === "takip" && !oneriId) {
    bag = takipKaydet(ben, { konu: f.baslik, aciklama: [f.not, f.adres].filter(Boolean).join("\n") || undefined, tur: "olay" }) ?? undefined;
    if (!bag) return null;
  }
  const d = getir();
  kaydet({ ...d, fikralar: (d.fikralar ?? []).map((x) => (x.id === id ? { ...x, cevap, cevapZamani: simdi(), ...(bag && { oneriId: bag }) } : x)) });
  return bag ?? id;
};

/* Süresi iki gün önce dolan fikra kayıttan silinir (arşive girmez); sistem işi (App.tsx). */
export const fikralariTemizle = () => {
  const d = getir();
  const b = bugun();
  const kalan = (d.fikralar ?? []).filter((f) => !fikraSilinir(f, b));
  if (kalan.length !== (d.fikralar ?? []).length) kaydet({ ...d, fikralar: kalan });
};

export const oneriRaporuHazirla = (): string | null => {
  const hafta = sonRaporHaftasi();
  const d = getir();
  if (d.oneriRaporlari?.includes(hafta)) return null;
  const kime = raporAlicilari(d, (k) => !!yoneticiKapsami(k));
  const y = { ...d, oneriRaporlari: [...(d.oneriRaporlari ?? []), hafta].slice(-60) };
  return kaydet(hareketYaz(y, { kisiId: SISTEM, tip: "oneriRaporuHazir", veri: { hafta, kime: kime.join(","), yol: `#/oneri-raporu/${hafta}` } })) ? hafta : null;
};

export const yarinPlaniniAc = (): string | null => {
  const tarih = gunEkle(bugun(), 1);
  /*
   * "Bugün" tarayıcının yerel saatinden. Haber merkezinin (İstanbul) ilerisindeki
   * saat diliminde açık duran tarayıcı İstanbul'da gün dönmeden öbür günün planını
   * açardı: o günün şablonu, henüz çalışılan planın bitmemiş haliyle kurulurdu.
   */
  const istanbulBugun = new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
  if (tarih > gunEkle(istanbulBugun, 1)) return null;
  let d = getir();
  if (d.planlar.some((p) => p.tarih === tarih)) return null;
  const id = gunPlaniKimligi(tarih);
  /*
   * Kimlik tarihten: plan bir kez açıldıysa yeniden açmak var olan planı ve
   * ona taşınmış kayıtları şablonla ezer, silinenler geri gelir. Planın kendisi
   * görünmese de izi (açılış hareketi, ona bağlı kayıt) varsa açılmıyor.
   */
  if (
    d.hareketler.some((h) => h.id === `h-${id}` || h.planId === id) ||
    d.gelismeler.some((g) => g.planId === id) ||
    d.canliYayinlar.some((c) => c.planId === id) ||
    d.paketler.some((p) => p.planId === id)
  )
    return null;
  const kaynak = oncekiPlan(d, tarih);
  const pbEsle = new Map<string, string>();
  /*
   * Yalnız önceki gün kullanılan başlık taşınıyor: o gün eklenen, ya da
   * gelişmesi, muhabiri, canlısı eklenen/düzenlenen/"bugün de geçerli"
   * denen, paketi olan. Dokunulmadan devreden başlık düşüyor; yoksa her gün
   * bir öncekinin hepsi geçiyor, eski başlıklar birikiyordu. "Devir" işareti
   * onayla silinmiyor (onay `onceki`yi siliyor), bu yüzden ayrı.
   */
  /*
   * Özel yayının başlığı (`<plan>-oz-<yayın>`) yayının o günkü içeriğiyle kurulur
   * (ozelPaketleriEsitle): içerik ve nafize yarına kopyalanmadığı için başlık onlar
   * yüzünden taşınmaz; taşınırsa (planlamacı içine gelişme, muhabir eklediyse) yayının
   * kimlik kalıbıyla taşınır. Önce `turet` kimliğiyle her gün yarına geçiyordu: yayının
   * günü bitince de boş yayın başlığı planda kalıyor, yayın silinince (ozelBasliklariniSil,
   * yalnız `-oz-` kimliğini tanıyor) gitmiyordu.
   */
  const ozelEki = (b: PlanBasligi) => (kaynak && b.id.startsWith(`${kaynak.id}-oz-`) ? b.id.slice(`${kaynak.id}-oz-`.length) : undefined);
  const kullanildi = (b: PlanBasligi) =>
    !!kaynak &&
    ((!b.devir && !ozelEki(b)) ||
      (b.muhabirler ?? []).some((m) => !m.devir) ||
      d.gelismeler.some((g) => g.planId === kaynak.id && g.planBaslikId === b.id && !g.devir) ||
      d.canliYayinlar.some((c) => c.planId === kaynak.id && c.planBaslikId === b.id && !c.devir && !(ozelEki(b) && c.ozelId)) ||
      d.paketler.some((p) => p.planId === kaynak.id && p.planBaslikId === b.id && p.durum !== "iptal" && !(ozelEki(b) && ozelIcerikMi(p))));
  const basliklar = (kaynak?.basliklar ?? []).filter(kullanildi).map((b) => {
    const ek = ozelEki(b);
    const yeniId = ek ? `${id}-oz-${ek}` : turet(id, b.id);
    pbEsle.set(b.id, yeniId);
    return { id: yeniId, baslikId: b.baslikId, ...(b.teams?.length && { teams: b.teams }), ...(b.program?.length && { program: b.program }), muhabirler: (b.muhabirler ?? []).map((m) => ({ ...m, onceki: true as const, devir: true as const })), devir: true as const };
  });
  // Bitmiş hareket taşınmıyor; plan gününde süren hareket taşınıyor. O gün başlayan kayıtlı hareket de giriyor (sayfadan önceden girilen).
  const tasinan = (kaynak?.gorevlendirmeler ?? []).filter((gid) => {
    const g = d.gorevlendirmeler.find((x) => x.id === gid);
    return !!g && g.bitis >= tarih;
  });
  const baslayan = d.gorevlendirmeler.filter((g) => g.baslangic === tarih && g.durum !== "talep" && !tasinan.includes(g.id)).map((g) => g.id);
  const hareketler = [...tasinan, ...baslayan];
  const plan: NextDayPlan = {
    id,
    tarih,
    durum: "taslak",
    ekip: (kaynak?.ekip ?? []).map((e) => ({ ...e, onceki: true as const })),
    gorevlendirmeler: hareketler,
    oncekiHareketler: tasinan.length ? tasinan : undefined,
    hazirPaketler: [],
    basliklar,
    kopyaKaynagi: kaynak?.id,
    olusturan: SISTEM,
    olusturma: simdi(),
  };
  const canlilar: CanliYayin[] = kaynak
    ? d.canliYayinlar
        // Özel yayının canlısı (nafize) kendi gününe ait: kopyalanmaz, günün planına kendisi bağlanır.
        .filter((c) => c.planId === kaynak.id && c.tarih >= tarih && !c.ozelId)
        .filter((c) => !c.planBaslikId || pbEsle.has(c.planBaslikId))
        // Gelişmedeki gibi öneri ve Weekly bağı kaynakta kalıyor: taşınan canlı öneriyi her gün "bugünün planında" tutuyordu.
        .map(({ oneriId: _o, haftalikKalemId: _h, gelismeId, ...c }) => ({ ...c, ...(gelismeId && { gelismeId: turet(id, gelismeId) }), id: turet(id, c.id), planId: id, planBaslikId: c.planBaslikId ? pbEsle.get(c.planBaslikId) : undefined, onceki: true, devir: true }))
    : [];
  /*
   * Gelişme metniyle taşınıyor; öneri ve haftalık kalem bağı kaynak kayıtta
   * kalıyor, yoksa aynı öneri iki planda "plana eklendi" görünürdü.
   */
  const gelismeler: Gelisme[] = kaynak
    ? d.gelismeler
        .filter((g) => g.planId === kaynak.id && (!g.planBaslikId || pbEsle.has(g.planBaslikId)))
        // ULAY+SOT o günün işi: ertesi güne taşınan gelişmede yeniden seçilmezse iki kez sayılırdı.
        .map(({ oneriId: _o, haftalikKalemId: _h, ulaySot: _u, ...g }) => ({ ...g, id: turet(id, g.id), planId: id, planBaslikId: g.planBaslikId ? pbEsle.get(g.planBaslikId) : undefined, onceki: true, devir: true }))
    : [];
  d = { ...d, planlar: [plan, ...d.planlar], canliYayinlar: [...d.canliYayinlar, ...canlilar], gelismeler: [...d.gelismeler, ...gelismeler] };
  d = hareketYaz(
    d,
    {
      kisiId: SISTEM,
      tip: kaynak ? "planKopyalandi" : "planOlusturuldu",
      planId: id,
      veri: { tarih, ...(kaynak ? { kaynak: kaynak.tarih } : {}) },
    },
    `h-${id}`,
  );
  d = ozelKayitlariEsitle(d);
  // Haftalık toplantıda bu güne kabul edilmiş, henüz aktarılmamış haberler kendiliğinden geliyor.
  for (const h of d.haftalik.filter((x) => x.durum === "kesinlesti")) {
    for (const k of h.kalemler.filter((x) => nextDayeGider(x) && x.tarih === tarih && !x.aktarim?.planId)) {
      d = haftaliktanAktar(d, SISTEM, h.id, k, planBul(d, id)!);
    }
    d = haftaCanliNafizeAktar(d, SISTEM, h.id, planBul(d, id)!);
  }
  kaydet(d);
  return id;
};

/**
 * Planın durum çizgisi: taslak → toplantıda → onaylı → Newsdesk devraldı.
 * Onayda plandaki paket önerileri "onaylandı"ya, devirde "üretimde"ye
 * geçiyor; böylece akşam toplantısının kararı her paketin geçmişine
 * ayrı ayrı düşüyor.
 */
/*
 * Plan onaylanınca planda başlığa (ya da başlığın gelişmesine) eklenen her
 * muhabire bağlandığı gelişmenin metni (yalnız o, başlığın öbür gelişmeleri değil; bağlı değilse başlığın adı) ve
 * planlamacının notu gidiyor; muhabir
 * planı okuyamıyor (kısıtlı), bilgi hareketin içinde taşınıyor ve
 * Takiplerim'de görünüyor. Onay geri alınıp yeniden verilirse aynı başlık,
 * aynı notla ikinci kez gitmiyor.
 */
const muhabirGelismeleri = (d: Durum, pbId: string, kisiId: string) => baslikGelismeleri(d, pbId).filter((g) => gelismeMuhabirleri(g).some((m) => m.kisiId === kisiId));
/* Muhabirin bağlı olduğu, metni henüz gitmemiş gelişme var mı. Metin eklenmeden önceki kayıtta (`gelisme` yok) gitmiş sayılır. */
const gitmeyenGelismeVar = (d: Durum, planId: string, pbId: string, kisiId: string): boolean => {
  const gidenler = d.hareketler.filter((x) => x.tip === "planaMuhabirEklendi" && x.planId === planId && x.veri?.pb === pbId && x.veri?.kime === kisiId);
  if (gidenler.some((h) => h.veri?.gelisme === undefined)) return false;
  const gitti = new Set(gidenler.flatMap((h) => h.veri!.gelisme!.split(",")));
  return muhabirGelismeleri(d, pbId, kisiId).some((g) => !gitti.has(g.id));
};
/* Onaylı planda gelişmeye sonradan bağlanan muhabire metin o an gider (not gibi): onayın bildirimi bir kez çalışıyor. */
const baglananaMetin = (once: Durum, d: Durum, ben: Kisi, planId: string, gelismeId: string): Durum => {
  const plan = planBul(d, planId);
  const g = d.gelismeler.find((x) => x.id === gelismeId);
  const pbId = g?.planBaslikId;
  if (!plan || !g || !pbId || !newsdeskteMi(plan)) return d;
  const eski = new Set(gelismeMuhabirleri(once.gelismeler.find((x) => x.id === gelismeId) ?? { ...g, muhabirler: undefined }).map((m) => m.kisiId));
  for (const { kisiId } of gelismeMuhabirleri(g))
    if (!eski.has(kisiId) && kisiId !== ben.id && gitmeyenGelismeVar(d, planId, pbId, kisiId))
      d = planaEklendiYaz(d, ben, plan, pbId, kisiId, plan.basliklar.find((b) => b.id === pbId)?.muhabirler.find((m) => m.kisiId === kisiId)?.not?.trim() ?? "");
  return d;
};
const planaEklendiYaz = (d: Durum, ben: Kisi, plan: NextDayPlan, pbId: string, kisiId: string, not: string, notDurumu?: "yeni" | "kalkti"): Durum => {
  const pb = plan.basliklar.find((b) => b.id === pbId);
  if (!pb) return d;
  const bagli = muhabirGelismeleri(d, pbId, kisiId);
  const metin = bagli.map((g) => [g.yer?.trim(), g.metin.trim()].filter(Boolean).join(" / ")).join("\n\n");
  return hareketYaz(d, { kisiId: ben.id, tip: "planaMuhabirEklendi", planId: plan.id, veri: { gelisme: bagli.map((g) => g.id).join(","), ...(metin && { metin }), kime: kisiId, muhabir: kisiId, tarih: plan.tarih, baslik: baslikBul(d, pb.baslikId)?.ad ?? "", pb: pbId, ...(not ? { not } : {}), ...(notDurumu ? { notDurumu } : {}) } });
};
/** Muhabire bu başlık için giden son not; hiç gitmediyse null. */
export const gidenMuhabirNotu = (d: Durum, planId: string, pbId: string, kisiId: string): string | null => {
  const h = d.hareketler.find((x) => x.tip === "planaMuhabirEklendi" && x.planId === planId && x.veri?.pb === pbId && x.veri?.kime === kisiId);
  return h ? (h.veri?.not ?? "") : null;
};
const planMuhabirBildirimleri = (d: Durum, planId: string, ben: Kisi): Durum => {
  const plan = planBul(d, planId);
  if (!plan) return d;
  const gidecek = new Map<string, { kisiId: string; pbId: string; not: string }>();
  for (const pb of plan.basliklar) {
    for (const m of pb.muhabirler) gidecek.set(`${pb.id}|${m.kisiId}`, { kisiId: m.kisiId, pbId: pb.id, not: m.not?.trim() ?? "" });
    for (const g of d.gelismeler.filter((x) => x.planId === planId && x.planBaslikId === pb.id))
      for (const m of gelismeMuhabirleri(g)) if (!gidecek.has(`${pb.id}|${m.kisiId}`)) gidecek.set(`${pb.id}|${m.kisiId}`, { kisiId: m.kisiId, pbId: pb.id, not: "" });
  }
  for (const x of gidecek.values()) {
    if (x.kisiId === ben.id || (gidenMuhabirNotu(d, planId, x.pbId, x.kisiId) === x.not && !gitmeyenGelismeVar(d, planId, x.pbId, x.kisiId))) continue;
    d = planaEklendiYaz(d, ben, plan, x.pbId, x.kisiId, x.not);
  }
  return d;
};

export const planDurum = (ben: Kisi, planId: string, yeni: PlanDurum) => {
  let d = getir();
  const plan = planBul(d, planId);
  if (!plan) return false;
  const gecerli =
    (yeni === "toplantida" && plan.durum === "taslak" && planAdimiYapabilir(ben, "ndToplanti")) ||
    (yeni === "taslak" && plan.durum === "toplantida" && planAdimiYapabilir(ben, "ndToplanti")) ||
    (yeni === "onayli" && plan.durum === "toplantida" && planAdimiYapabilir(ben, "ndOnay")) ||
    // Devir Newsdesk'e geçiştir: Newsdesk sistemde değilken plan devredilirse onaylı paketler Planlama'nın
    // "Yapıldı / onay" yolundan çıkıp üretim akışına düşüyor, orada sahipsiz kalıyordu.
    (yeni === "devralindi" && plan.durum === "onayli" && !yalnizPlanlama(d) && planAdimiYapabilir(ben, "ndDevral")) ||
    // Yanlış onayın dönüşü: plan toplantıya döner, onayla kabul edilen paketler kabullü kalır (muhabire görev gitmiş olabilir).
    (yeni === "toplantida" && plan.durum === "onayli" && planAdimiYapabilir(ben, "ndOnayGeri"));
  if (!gecerli) return false;

  d = planGuncelle(d, planId, (p) => ({ ...p, durum: yeni }));
  const paketler = d.paketler.filter((p) => p.planId === planId);

  if (yeni === "onayli") {
    // Toplantı planı onayladı: dünden gelen ile bugün eklenen ayrımı artık iş görmüyor.
    const sade = <T extends { onceki?: true }>(x: T): T => (x.onceki ? { ...x, onceki: undefined } : x);
    d = planGuncelle(d, planId, (p) => ({ ...p, ekip: p.ekip.map(sade), oncekiHareketler: undefined, basliklar: p.basliklar.map((b) => ({ ...b, muhabirler: b.muhabirler.map(sade) })) }));
    d = { ...d, gelismeler: d.gelismeler.map((g) => (g.planId === planId ? sade(g) : g)), canliYayinlar: d.canliYayinlar.map((c) => (c.planId === planId ? sade(c) : c)) };
    // Şartlı ve TBC paket hariç: kararı Planlama'nın teyidini bekliyor, plan onayı onu kendiliğinden görev yapmasın.
    for (const p of paketler.filter((x) => (x.durum === "taslak" || x.durum === "degerlendiriliyor") && !x.kosul && !x.yapimTbc)) {
      // Kararsız paket onayla kabul sayılıyor: muhabire görev planı onaylayandan.
      d = paketGuncelle(d, p.id, (x) => kunyeYaz({ ...x, durum: "onaylandi" }, "gorevlendiren", ben.id, simdi()));
      d = hareketYaz(d, { kisiId: ben.id, tip: "paketOnaylandi", paketId: p.id, planId, veri: { toplanti: "1" } });
    }
    /*
     * Haftalıktan gelen paket aktarılırken zaten onaylı; muhabir onayı
     * günler önce almış olabiliyor. Günün planı onaylanınca hatırlatma:
     * haberin o günün planında, iş artık yarın.
     */
    for (const p of paketler.filter((x) => x.haftalikKalemId && x.muhabirId && x.durum === "onaylandi"))
      d = hareketYaz(d, { kisiId: ben.id, tip: "paketOnaylandi", paketId: p.id, planId, veri: { hatirlatma: "1", tarih: plan.tarih, kime: p.muhabirId! } });
  }
  if (yeni === "onayli") d = planMuhabirBildirimleri(d, planId, ben);
  if (yeni === "devralindi") {
    for (const p of paketler.filter((x) => x.durum === "onaylandi")) {
      const adim = ilkAdim(p);
      // Akışın o anki sürümü pakette kalıyor: sonradan yayınlanan düzen yarım işi bozmasın.
      const akis = akisDamgasi(p);
      d = paketGuncelle(d, p.id, (x) => ({ ...x, durum: "uretimde", adim, akis }));
      const sahip = paketSahibi({ ...p, durum: "uretimde", adim, akis });
      d = hareketYaz(d, { kisiId: ben.id, tip: "planDevralindi", paketId: p.id, planId, veri: { adim, sahip: sahip ?? "" } });
    }
  }
  // Hazır paketler planın onayıyla yayına çıkar, onay geri alınınca stoka döner.
  d = hazirYayiniEsitle(d, planId, ben.id);
  const tip = yeni === "toplantida" && plan.durum === "onayli" ? "planOnayiGeriAlindi" : yeni === "toplantida" ? "planToplantida" : yeni === "onayli" ? "planOnaylandi" : yeni === "devralindi" ? "planDevralindi" : "planTaslaga";
  const sahip: Birim | "" = yeni === "toplantida" ? "yonetim" : yeni === "onayli" ? "newsdesk" : "";
  kaydet(hareketYaz(d, { kisiId: ben.id, tip, planId, veri: { tarih: plan.tarih, durum: yeni, sahip } }));
  return true;
};

/* Planın içerik bölümleri: hepsi aynı kalıpta, yetki kontrolü tek yerde. */
const planIcerik = (ben: Kisi, planId: string, f: (p: NextDayPlan, d: Durum) => NextDayPlan) => {
  const d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan)) return false;
  kaydet(planGuncelle(d, planId, (p) => f(p, d)));
  return true;
};

const ekle = <T>(liste: T[], x: T) => (liste.includes(x) ? liste : [...liste, x]);
const cikar = <T>(liste: T[], x: T) => liste.filter((y) => y !== x);
/* Boş işaret listesi saklanmıyor; kayıt sade kalsın. */
const bosIse = <T>(liste: T[]) => (liste.length ? liste : undefined);

export const ekipEkle = (ben: Kisi, planId: string, uye: EkipUyesi) =>
  planIcerik(ben, planId, (p) => (p.ekip.some((e) => e.kisiId === uye.kisiId) ? p : { ...p, ekip: [...p.ekip, uye], ...secimIsle(p.staffingSecim, uye.kisiId, { secili: true }) }));
// Dokunulan kayıt artık bugünün kaydı: "önceki günden" işareti kalkıyor.
export const ekipGuncelle = (ben: Kisi, planId: string, kisiId: string, g: Partial<Omit<EkipUyesi, "kisiId" | "onceki">>) =>
  planIcerik(ben, planId, (p) => ({ ...p, ekip: p.ekip.map((e) => (e.kisiId === kisiId ? { ...e, ...g, onceki: undefined } : e)) }));
// Belgede ekipteki kişi değişiyor; görev ve vardiya yerinde kalıyor. Zaten ekipte olan kişiye geçilmez, satır çoğalırdı.
export const ekipKisiDegistir = (ben: Kisi, planId: string, eskiId: string, yeniId: string) =>
  eskiId !== yeniId &&
  planIcerik(ben, planId, (p) =>
    p.ekip.some((e) => e.kisiId === yeniId) ? p : { ...p, ekip: p.ekip.map((e) => (e.kisiId === eskiId ? { ...e, kisiId: yeniId, onceki: undefined } : e)), ...secimIsle(p.staffingSecim, eskiId, { kisi: yeniId }) },
  );
const secimleriKat = (eski: StaffingSecimi[] = [], yeni: StaffingSecimi[]) => [...eski.filter((s) => !yeni.some((y) => y.id === s.id)), ...yeni];
/* Önizlemede yapılan seçim o an plana yazılır (kullanıcı: aynı gün başa dönmesin): pencere kapansa, başka planlamacı çekse de durur. */
export const staffingSecimKaydet = (ben: Kisi, planId: string, secim: StaffingSecimi) =>
  planIcerik(ben, planId, (p) => ({ ...p, staffingSecim: secimleriKat(p.staffingSecim, [secim]) }));
/* Staffing postasından ekip (staffing.ts): postadaki görevlerin ekibi postadakiyle değişir; boş liste yalnız postayı yoksayar. */
/*
 * Önizlemede elle seçilen kişi (`ogren`: postadaki ad → kişi) aynı yazışta
 * öğrenilir; o ad bir daha gelince tahmin yerine o kişi gelir.
 */
/* `adlar`: ekibe yazılan kişinin rota/postadaki adı; kartın Latin adı ondan (postaKisileri.ts → kartLatinAdi). */
export const ekipPostadanYaz = (ben: Kisi, planId: string, mesajId: string, uyeler: EkipUyesi[], ogren: { ad: string; kisiId: string }[] = [], adlar: { ad: string; kisiId: string }[] = [], yazilan: StaffingSecimi[] = []) => {
  let d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan)) return false;
  // Öneksiz eski kayıtlar (bir kısmı kayan seçimle yanlış yazılmıştı) silinir; yalnız kişinin seçimleri kalır.
  const eslesmeler = Object.fromEntries(Object.entries(d.staffingEslesmeleri ?? {}).filter(([k]) => k.startsWith(SECIM_ONEKI)));
  let degisti = Object.keys(eslesmeler).length !== Object.keys(d.staffingEslesmeleri ?? {}).length;
  for (const o of ogren) {
    const a = staffingSecimAnahtari(o.ad);
    if (!a) continue;
    // Boş kişi: öğrenilmiş eşleşme unutulur (önizlemede seçimi boşaltılan).
    if (!o.kisiId) {
      if (a in eslesmeler) {
        delete eslesmeler[a];
        degisti = true;
      }
    } else if (eslesmeler[a] !== o.kisiId) {
      eslesmeler[a] = o.kisiId;
      degisti = true;
    }
  }
  const yeniAdlar = new Map(adlar.flatMap((x) => { const k = d.kisiler.find((y) => y.id === x.kisiId); const l = k && kartLatinAdi(k, x.ad); return l ? [[x.kisiId, l] as const] : []; }));
  if (yeniAdlar.size) d = { ...d, kisiler: d.kisiler.map((k) => { const l = yeniAdlar.get(k.id); if (!l) return k; const a = typeof k.ad === "string" ? { ar: k.ad, tr: k.ad, en: k.ad } : k.ad; return { ...k, ad: { ...a, tr: l, en: l } }; }) };
  const temel = degisti ? { ...d, staffingEslesmeleri: eslesmeler } : d;
  kaydet(planGuncelle(temel, planId, (p) => ({ ...p, ekip: uyeler.length ? staffingEkibi(p.ekip, uyeler, p.staffingSecim) : p.ekip, staffingPosta: mesajId, ...(yazilan.length && { staffingSecim: secimleriKat(p.staffingSecim, yazilan) }) })));
  return true;
};
export const ekipCikar = (ben: Kisi, planId: string, kisiId: string) =>
  planIcerik(ben, planId, (p) => ({ ...p, ekip: p.ekip.filter((e) => e.kisiId !== kisiId), ...secimIsle(p.staffingSecim, kisiId, { secili: false }) }));
export const planGorevlendirmeCikar = (ben: Kisi, planId: string, id: string) =>
  planIcerik(ben, planId, (p) => ({ ...p, gorevlendirmeler: cikar(p.gorevlendirmeler, id), oncekiHareketler: bosIse(cikar(p.oncekiHareketler ?? [], id)) }));
export const planGorevlendirmeEkle = (ben: Kisi, planId: string, id: string) =>
  planIcerik(ben, planId, (p) => ({ ...p, gorevlendirmeler: ekle(p.gorevlendirmeler, id) }));
export const planGorevlendirmeTasi = (ben: Kisi, planId: string, id: string, yon: -1 | 1) =>
  planIcerik(ben, planId, (p) => {
    const yeni = komsuylaDegis(p.gorevlendirmeler, (x) => x === id, () => true, yon);
    return yeni ? { ...p, gorevlendirmeler: yeni } : p;
  });

/**
 * Belgede hareketin yeri ve açıklaması düzeltiliyor. Hareket ayrı kayıt
 * ama yazısı plana basılıyor; planın içerik yetkisi olan ve hareket o
 * plandaysa düzeltebiliyor. Kişi, tür ve tarih görevlendirme akışında kalıyor.
 */
export const gorevlendirmeMetni = (ben: Kisi, planId: string, id: string, g: { yer?: string; aciklama?: string }) => {
  const d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan) || !plan.gorevlendirmeler.includes(id)) return false;
  if (g.yer !== undefined && !g.yer.trim()) return false;
  const temiz = { ...(g.yer !== undefined && { yer: g.yer.trim() }), ...(g.aciklama !== undefined && { aciklama: g.aciklama.trim() }) };
  kaydet(planGuncelle({ ...d, gorevlendirmeler: d.gorevlendirmeler.map((x) => (x.id === id ? { ...x, ...temiz } : x)) }, planId, (p) => ({
    ...p,
    oncekiHareketler: bosIse(cikar(p.oncekiHareketler ?? [], id)),
  })));
  return true;
};

/*
 * Muhabir hareketi tek kayıt (kullanıcı: menüdeki "Muhabir hareketleri",
 * Next Day ve Weekly aynı pencereyi açsın; güncellenip silinsin). Plan
 * yalnız bağlantı tutuyor: hareket gününe düşen açık Next Day planlarına
 * kendiliğinden girer, tarihi değişince düşmeyenden çıkar. Geçmiş planlara
 * dokunulmaz; talep (onaysız) plana girmez. Elle verilen plan (Next Day'den
 * açılan pencere) her durumda bağlı kalır.
 */
const hareketPlanaAcik = (p: NextDayPlan) => p.tarih >= bugun() && p.durum !== "devralindi";
const hareketPlanlariEsitle = (d: Durum, id: string, tut?: string): Durum => {
  const g = d.gorevlendirmeler.find((x) => x.id === id);
  for (const p of d.planlar) {
    if (!hareketPlanaAcik(p) || p.id === tut) continue;
    const duser = !!g && g.durum !== "talep" && g.baslangic <= p.tarih && g.bitis >= p.tarih;
    const var_ = p.gorevlendirmeler.includes(id);
    if (duser && !var_) d = planGuncelle(d, p.id, (x) => ({ ...x, gorevlendirmeler: [...x.gorevlendirmeler, id] }));
    if (!duser && var_) d = planGuncelle(d, p.id, (x) => ({ ...x, gorevlendirmeler: cikar(x.gorevlendirmeler, id), oncekiHareketler: bosIse(cikar(x.oncekiHareketler ?? [], id)) }));
  }
  return d;
};

export type HareketGirdisi = Omit<Gorevlendirme, "id" | "durum" | "ozelId" | "aylikOlayId">;
export const hareketKaydet = (ben: Kisi, g: HareketGirdisi, ek: { id?: string; planId?: string } = {}): string | null => {
  let d = getir();
  const plan = ek.planId ? planBul(d, ek.planId) : undefined;
  if (!hareketDuzenleyebilir(ben) && !(plan && planIcerikDuzenler(ben, plan))) return null;
  if (!g.kisiId || !g.yer.trim() || !g.baslangic) return null;
  const alanlar = { kisiId: g.kisiId, tur: g.tur, yer: g.yer.trim(), aciklama: g.aciklama.trim(), baslangic: g.baslangic, bitis: g.bitis && g.bitis > g.baslangic ? g.bitis : g.baslangic };
  let id = ek.id;
  if (id) {
    if (!d.gorevlendirmeler.some((x) => x.id === id)) return null;
    d = { ...d, gorevlendirmeler: d.gorevlendirmeler.map((x) => (x.id === id ? { ...x, ...alanlar } : x)) };
  } else {
    id = kimlik("gr");
    d = { ...d, gorevlendirmeler: [{ ...alanlar, id, durum: "onayli" }, ...d.gorevlendirmeler] };
  }
  const yeniId = id;
  if (plan) d = planGuncelle(d, plan.id, (x) => (x.gorevlendirmeler.includes(yeniId) ? x : { ...x, gorevlendirmeler: [...x.gorevlendirmeler, yeniId] }));
  kaydet(hareketPlanlariEsitle(d, id, plan?.id));
  return id;
};

/* Kaydın kendisi silinir; bütün planlardaki bağlantısı da (geçmiş planda satır boş kalmasın). */
/*
 * Ekipli görevlendirme (GorevlendirmeFormu): kayıtlı her kişiye bir hareket, hepsi aynı ekipId'yle;
 * ortak alanlar (tür, yer, ülke, şehir, tarihler, açıklama) hepsinde aynı. Grupta olup listeden
 * çıkan kişinin kaydı silinir, gelen kişiye kayıt açılır, kalanınki yerinde güncellenir (kimliği
 * değişmez: plandaki bağı ve Next Day'deki yeri kalır). `mevcutId`: ekipsiz eski kayıt ekibe döner.
 * Dönen: grubun ilk kaydı (serbest belgenin çipi ona bağlanır).
 */
export interface HareketEkibiGirdisi {
  tur: HareketTuru;
  yer: string;
  ulke?: Ulke;
  sehir?: Sehir;
  baslangic: string;
  bitis: string;
  aciklama: string;
  uyeler: { gorev: string; kisiId?: string; ad?: string }[];
}
export const hareketEkibiKaydet = (ben: Kisi, g: HareketEkibiGirdisi, ek: { ekipId?: string; mevcutId?: string; planId?: string } = {}): string | null => {
  let d = getir();
  const plan = ek.planId ? planBul(d, ek.planId) : undefined;
  if (!hareketDuzenleyebilir(ben) && !(plan && planIcerikDuzenler(ben, plan))) return null;
  if (!g.yer.trim() || !g.baslangic) return null;
  const kayitli: { gorev: string; kisiId: string }[] = [];
  for (const u of g.uyeler) if (u.kisiId && !kayitli.some((x) => x.kisiId === u.kisiId)) kayitli.push({ gorev: u.gorev.trim(), kisiId: u.kisiId });
  if (!kayitli.length) return null;
  const elle = g.uyeler.filter((u) => !u.kisiId && u.ad?.trim()).map((u) => ({ gorev: u.gorev.trim(), ad: u.ad!.trim() }));
  const ekipId = ek.ekipId ?? kimlik("ge");
  const eskiler = d.gorevlendirmeler.filter((x) => (ek.ekipId && x.ekipId === ek.ekipId) || (ek.mevcutId && x.id === ek.mevcutId));
  const ortak = {
    tur: g.tur,
    yer: g.yer.trim(),
    ulke: g.ulke,
    sehir: g.sehir,
    aciklama: g.aciklama.trim(),
    baslangic: g.baslangic,
    bitis: g.bitis && g.bitis > g.baslangic ? g.bitis : g.baslangic,
    ekipId,
    ekipElle: elle.length ? elle : undefined,
  };
  const ids: string[] = [];
  const yeniler: Gorevlendirme[] = [];
  let liste = d.gorevlendirmeler;
  for (const u of kayitli) {
    const eski = eskiler.find((x) => x.kisiId === u.kisiId);
    if (eski) {
      ids.push(eski.id);
      liste = liste.map((x) => (x.id === eski.id ? { ...x, ...ortak, kisiId: u.kisiId, gorev: u.gorev || undefined } : x));
    } else {
      const id = kimlik("gr");
      ids.push(id);
      yeniler.push({ ...ortak, id, kisiId: u.kisiId, gorev: u.gorev || undefined, durum: "onayli" });
    }
  }
  const gidenler = eskiler.filter((x) => !kayitli.some((u) => u.kisiId === x.kisiId)).map((x) => x.id);
  d = { ...d, gorevlendirmeler: [...yeniler, ...liste.filter((x) => !gidenler.includes(x.id))] };
  for (const id of gidenler)
    for (const p of d.planlar)
      if (p.gorevlendirmeler.includes(id)) d = planGuncelle(d, p.id, (x) => ({ ...x, gorevlendirmeler: cikar(x.gorevlendirmeler, id), oncekiHareketler: bosIse(cikar(x.oncekiHareketler ?? [], id)) }));
  if (plan) d = planGuncelle(d, plan.id, (x) => ({ ...x, gorevlendirmeler: [...x.gorevlendirmeler, ...ids.filter((id) => !x.gorevlendirmeler.includes(id))] }));
  for (const id of ids) d = hareketPlanlariEsitle(d, id, plan?.id);
  kaydet(d);
  return ids[0];
};
/* Ekibin hepsi birden silinir (pencerede tek "Sil"); ekipsiz kayıtta yalnız kendisi. */
export const hareketEkibiSil = (ben: Kisi, id: string) => {
  const d = getir();
  const g = d.gorevlendirmeler.find((x) => x.id === id);
  if (!g || !hareketDuzenleyebilir(ben)) return false;
  const ids = g.ekipId ? d.gorevlendirmeler.filter((x) => x.ekipId === g.ekipId).map((x) => x.id) : [id];
  return ids.map((x) => hareketSil(ben, x)).every(Boolean);
};
export const hareketSil = (ben: Kisi, id: string) => {
  let d = getir();
  if (!hareketDuzenleyebilir(ben) || !d.gorevlendirmeler.some((x) => x.id === id)) return false;
  d = { ...d, gorevlendirmeler: d.gorevlendirmeler.filter((x) => x.id !== id) };
  for (const p of d.planlar)
    if (p.gorevlendirmeler.includes(id)) d = planGuncelle(d, p.id, (x) => ({ ...x, gorevlendirmeler: cikar(x.gorevlendirmeler, id), oncekiHareketler: bosIse(cikar(x.oncekiHareketler ?? [], id)) }));
  kaydet(d);
  return true;
};

/*
 * Hazır pakete giren paket o an kullanılmış sayılır (kullanıcı: Next Day
 * planında yer almış stok haber artık arşivliktir; plana alınan stoklar
 * yayınlanmamış gibi stokta bekliyordu). Önce plan onaylanınca ya da günü
 * geçince yayınlandı sayılıyordu; kurumda plan çoğu zaman onaylanmadığı için
 * yarının, sonraki günlerin planındaki paket stokta duruyordu. Paket hazırdan
 * çıkınca (ya da "Stoka geri al"la) bu planın izi silinir, paket stoka döner.
 * Her geçişte çağrılır, tek kural burada.
 */
const hazirYayiniEsitle = (d: Durum, planId: string, kisiId: string): Durum => {
  const plan = planBul(d, planId);
  if (!plan) return d;
  for (const id of plan.hazirPaketler) {
    const p = paketBul(d, id);
    if (!p || p.yayinlandi || !hazirSecilebilir(p)) continue;
    d = paketGuncelle(d, id, (x) => ({ ...x, yayinlandi: { planId, tarih: plan.tarih } }));
    d = hareketYaz(d, { kisiId, tip: "stokYayinlandi", paketId: id, planId, veri: { tarih: plan.tarih } });
  }
  for (const p of d.paketler) {
    // Planın kendi paketi (postadan slug gelince yayınlandı) hazır paket değil: izine dokunulmaz.
    if (p.yayinlandi?.planId !== planId || plan.hazirPaketler.includes(p.id) || p.planId === planId) continue;
    d = paketGuncelle(d, p.id, (x) => ({ ...x, yayinlandi: undefined }));
  }
  return d;
};

/** Plana yalnız stoktaki ya da masanın bitirdiği (henüz yayınlanmamış) paket seçiliyor; başka planın hazırında duran değil. */
export const hazirPaketEkle = (ben: Kisi, planId: string, id: string) => {
  let d = getir();
  const p = paketBul(d, id);
  const plan = planBul(d, planId);
  if (!p || !plan || !hazirSecilebilir(p) || !planIcerikDuzenler(ben, plan) || baskaPlandaHazir(d, id, planId)) return false;
  d = planGuncelle(d, planId, (x) => ({ ...x, hazirPaketler: ekle(x.hazirPaketler, id) }));
  kaydet(hazirYayiniEsitle(d, planId, ben.id));
  return true;
};
/*
 * Planın beklenen paketi (PKG) aslında yapılmış: stok paketi oluyor.
 * Paket tamamlandı sayılır, Stok'un "Üretilmiş paketler"inde durur ve bu
 * planın hazır paketlerine (التقارير الجاهزة) girer; plan devredilince
 * yayınlandı alır. Bir süre yalnız Stok'a gidiyordu: plandaki kaydı
 * "beklenen" sayılıp التقارير المتوقعة'da basılıyordu (kullanıcı: hazır
 * paketlerde görünmeli). Başlıktan ayrılır (iki yerde basılmasın) ya da
 * planlamacı isterse başlığın altında kalır. Üretimdeki ve iptal paket
 * alınmaz: akışı ya da kararı var.
 */
export const paketStogaAlinabilir = (p: Paket) => !!p.planId && !p.stok && !p.ozelId && ["taslak", "degerlendiriliyor", "onaylandi", "tamamlandi"].includes(p.durum) && !p.yayinlandi;
/* Başlığın altında kalsın mı planlamacının seçimi: kurum bazen paketi haberinin yanında da görmek istiyor; beklenenlerde artık yok. */
export const paketStogaAl = (ben: Kisi, paketId: string, baslikta = false) => {
  let d = getir();
  const p = paketBul(d, paketId);
  const plan = planBul(d, p?.planId);
  if (!p || !plan || !paketStogaAlinabilir(p) || !planIcerikDuzenler(ben, plan)) return false;
  d = paketGuncelle(d, p.id, (x) => ({ ...x, stok: true, durum: "tamamlandi", planBaslikId: baslikta ? x.planBaslikId : undefined, isaret: undefined }));
  d = planGuncelle(d, plan.id, (x) => ({ ...x, hazirPaketler: ekle(x.hazirPaketler, p.id) }));
  d = hareketYaz(d, { kisiId: ben.id, tip: "paketStogaAlindi", paketId: p.id, planId: plan.id });
  kaydet(hazirYayiniEsitle(d, plan.id, ben.id));
  return true;
};
/*
 * Bu planda stoka alınmış paketi sil (kullanıcı: stoka eklenen paket
 * silinemiyordu; "Plandan çıkar" yalnız stoka geri bırakıyordu): başka
 * planın hazırında değilse paket ve plandaki izleri gider, öneri bağı
 * tazelenir.
 */
export const stokPaketiSilinebilir = (ben: Kisi | undefined, d: Durum, plan: NextDayPlan, p: Paket) =>
  !!ben && !!p.stok && p.planId === plan.id && !p.ozelId && planIcerikDuzenler(ben, plan) && !baskaPlandaHazir(d, p.id, plan.id);

export const stokPaketiSil = (ben: Kisi, planId: string, id: string) => {
  const d = getir();
  const plan = planBul(d, planId);
  const p = paketBul(d, id);
  if (!plan || !p || !stokPaketiSilinebilir(ben, d, plan, p)) return false;
  const yeni = oneriBaglariniTazele(
    {
      ...d,
      paketler: d.paketler.filter((x) => x.id !== id),
      planlar: d.planlar.map((x) => (x.hazirPaketler.includes(id) ? { ...x, hazirPaketler: cikar(x.hazirPaketler, id) } : x)),
      oneriler: d.oneriler.map((o) => (o.paketId === id ? { ...o, paketId: undefined } : o)),
    },
    [p.oneriId],
    ben,
  );
  // Hazır paket yapılmış iş; silindiği planın tarihçesinde dursun (paket kaydı gittiği için başlık veride).
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "stokPaketiSilindi", planId: plan.id, veri: { baslik: p.baslik } }));
  return true;
};

/*
 * Arşivden stoka geri al (kullanıcı: plana alınan stok arşive geçer, Planlama
 * onu yeniden stoka alabilsin): paket bulunduğu planların hazırından çıkar,
 * yayın izi silinir, yeniden seçilebilir. Plana yeniden girerse yeniden arşivde.
 */
export const stogaGeriAlinabilir = (ben: Kisi | undefined, p: Paket) =>
  stokGeriAlabilir(ben) && !!p.stok && !p.ozelId && p.durum === "tamamlandi" && !!p.yayinlandi?.planId;
export const stogaGeriAl = (ben: Kisi, id: string) => {
  let d = getir();
  const p = paketBul(d, id);
  if (!p || !stogaGeriAlinabilir(ben, p)) return false;
  const planId = p.yayinlandi!.planId;
  d = {
    ...d,
    planlar: d.planlar.map((x) => (x.hazirPaketler.includes(id) ? { ...x, hazirPaketler: cikar(x.hazirPaketler, id) } : x)),
  };
  d = paketGuncelle(d, id, (x) => ({ ...x, yayinlandi: undefined }));
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "stogaGeriAlindi", paketId: id, planId }));
  return true;
};

export const hazirPaketCikar = (ben: Kisi, planId: string, id: string) => {
  let d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan)) return false;
  d = planGuncelle(d, planId, (x) => ({ ...x, hazirPaketler: cikar(x.hazirPaketler, id) }));
  kaydet(hazirYayiniEsitle(d, planId, ben.id));
  return true;
};
export const hazirPaketTasi = (ben: Kisi, planId: string, id: string, yon: -1 | 1) =>
  planIcerik(ben, planId, (p) => {
    const yeni = komsuylaDegis(p.hazirPaketler, (x) => x === id, () => true, yon);
    return yeni ? { ...p, hazirPaketler: yeni } : p;
  });

export const planBaslikEkle = (ben: Kisi, planId: string, baslikId: string, sonra?: string) =>
  planIcerik(ben, planId, (p) => {
    if (p.basliklar.some((b) => b.baslikId === baslikId)) return p;
    const id = kimlik("pb");
    return { ...p, basliklar: arkasina([...p.basliklar, { id, baslikId, muhabirler: [] }], kimlikOf, id, sonra) };
  });

/** Başlık plandan çıkınca o günkü gelişmeleri ve canlı yayınları da gidiyor; paketi olan başlık çıkmıyor. */
/*
 * Başlığı kaybolmuş kayıtları (kayipKayitlar.ts) seçilen başlığa geri
 * bağlıyor. Başlık planda yoksa kayıtların hâlâ gösterdiği kimlikle geri
 * konuyor, kayıtlara dokunulmuyor; planda varsa kayıtlar o başlığa geçiyor.
 */
export const kayipBaslikGeriGetir = (ben: Kisi, planId: string, pbId: string, g: { baslikId?: string; yeniBaslik?: string }) => {
  let d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan)) return false;
  const grup = kayipBasliklar(d, plan).find((x) => x.pbId === pbId);
  if (!grup) return false;
  let baslikId = g.baslikId;
  if (!baslikId && g.yeniBaslik?.trim()) [baslikId, d] = dosyaAc(d, g.yeniBaslik);
  if (!baslikId) return false;
  kaydet(kayipGrubuBagla(d, planId, grup, baslikId));
  return true;
};

const kayipGrubuBagla = (d: Durum, planId: string, grup: KayipGrup, baslikId: string): Durum => {
  const plan = planBul(d, planId)!;
  const pbId = grup.pbId;
  const muhabirler = kayipMuhabirleri(grup);
  const hedef = plan.basliklar.find((b) => b.baslikId === baslikId);
  const muhabirEkle = (b: PlanBasligi) => {
    const yeni = muhabirler.filter((m) => !b.muhabirler.some((x) => x.kisiId === m));
    return yeni.length ? { ...b, muhabirler: [...b.muhabirler, ...yeni.map((kisiId) => ({ kisiId }))] } : b;
  };
  if (hedef) {
    const tasi = <T extends { planId?: string; planBaslikId?: string }>(x: T): T => (x.planId === planId && x.planBaslikId === pbId ? { ...x, planBaslikId: hedef.id } : x);
    d = {
      ...d,
      gelismeler: d.gelismeler.map(tasi),
      paketler: d.paketler.map(tasi),
      canliYayinlar: d.canliYayinlar.map(tasi),
    };
    d = planGuncelle(d, planId, (p) => ({ ...p, basliklar: p.basliklar.map((b) => (b.id === hedef.id ? muhabirEkle(b) : b)) }));
  } else {
    d = planGuncelle(d, planId, (p) => ({ ...p, basliklar: [...p.basliklar, muhabirEkle({ id: pbId, baslikId, muhabirler: [] })] }));
  }
  // Öneriden gelen kayıt önerinin dosyasıyla bağlı kalsın: başka başlık seçildiyse öneri de oraya.
  const oneriler = new Set([...grup.gelismeler, ...grup.paketler, ...grup.canlilar].map((x) => x.oneriId).filter(Boolean));
  if (oneriler.size) d = { ...d, oneriler: d.oneriler.map((o) => (oneriler.has(o.id) && o.planId === planId && o.baslikId !== baslikId ? { ...o, baslikId } : o)) };
  return d;
};

/*
 * Sistemin açılış işi: başlığı kaybolmuş kayıtları (kayipKayitlar.ts) dosyası
 * biliniyorsa (öneriden ya da Weekly kaleminden) kendiliğinden başlığına geri
 * koyar (kullanıcı: haftalıkta karar verilen işler Next Day'e kendiliğinden
 * gelmeli). Gerçek kipte plan tek belge: aktarım başlığı ekledikten sonra eski
 * başlık listesini tutan başka bir tarayıcı planı yazınca başlık düşüyor,
 * gelişme ve paketler ayrı belgelerde kalıyordu; aktarım kalemi "geçti" saydığı
 * için bir daha dokunulmuyordu. Devralınmış plana (Newsdesk'te) dokunulmaz;
 * dosyası bilinmeyen grup elle geri getirilir.
 */
export const kayipBasliklariOnar = (): boolean => {
  let d = getir();
  const once = d;
  for (const plan of d.planlar.filter(planAktarimaAcik))
    for (const g of kayipBasliklar(d, plan)) if (g.onerilen && baslikBul(d, g.onerilen)) d = kayipGrubuBagla(d, plan.id, g, g.onerilen);
  if (d === once) return false;
  kaydet(d);
  return true;
};

/* --- Nafize (PlanNafize): planın kendi kaydında, plan içeriğini düzenleyen yazar --- */

/* Boş satır yazılmaz: saati, mekanı, sunucusu, muhabiri ya da konuğu olan nafize. */
const nafizeDolu = (n: Pick<PlanNafize, "yer" | "saat" | "bitis" | "konuklar" | "sunucu" | "sunucular" | "muhabirler">) =>
  !!(n.yer.trim() || n.saat || n.bitis || nafizeKonuklari(n).length || nafizeSunuculari(n).length || n.muhabirler?.length);

/* Formdaki her satır ayrı nafize (kullanıcı: bir sunucunun birkaç saatte nafizesi olur, teker teker girilmesin). */
export const planNafizeleriEkle = (ben: Kisi, planId: string, kayitlar: Omit<PlanNafize, "id">[]) => {
  const d = getir();
  const plan = planBul(d, planId);
  const temiz = kayitlar.filter(nafizeDolu);
  if (!plan || !planIcerikDuzenler(ben, plan) || !temiz.length || temiz.some((n) => !plan.basliklar.some((b) => b.id === n.planBaslikId))) return false;
  kaydet(planGuncelle(d, planId, (p) => ({ ...p, nafizeler: [...(p.nafizeler ?? []), ...temiz.map((n) => ({ ...n, yer: n.yer.trim(), id: kimlik("nf") }))] })));
  return true;
};

export const planNafizeKaydet = (ben: Kisi, planId: string, n: PlanNafize) => {
  const d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan) || !plan.nafizeler?.some((x) => x.id === n.id) || !plan.basliklar.some((b) => b.id === n.planBaslikId)) return false;
  kaydet(planGuncelle(d, planId, (p) => ({ ...p, nafizeler: (p.nafizeler ?? []).map((x) => (x.id === n.id ? { ...n, yer: n.yer.trim() } : x)) })));
  return true;
};

export const planNafizeSil = (ben: Kisi, planId: string, id: string) => {
  const d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan) || !plan.nafizeler?.some((x) => x.id === id)) return false;
  kaydet(planGuncelle(d, planId, (p) => ({ ...p, nafizeler: (p.nafizeler ?? []).filter((x) => x.id !== id) })));
  return true;
};

export const planBaslikCikar = (ben: Kisi, planId: string, pbId: string) => {
  let d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan)) return false;
  if (d.paketler.some((p) => p.planBaslikId === pbId && p.durum !== "iptal")) return false;
  const oneriler = d.gelismeler.filter((g) => g.planBaslikId === pbId).map((g) => g.oneriId);
  d = {
    ...d,
    gelismeler: d.gelismeler.filter((g) => g.planBaslikId !== pbId),
    canliYayinlar: d.canliYayinlar.filter((c) => c.planBaslikId !== pbId),
  };
  kaydet(oneriBaglariniTazele(planGuncelle(d, planId, (p) => ({ ...p, basliklar: p.basliklar.filter((b) => b.id !== pbId), ...(p.nafizeler && { nafizeler: p.nafizeler.filter((n) => n.planBaslikId !== pbId) }) })), oneriler, ben));
  return true;
};

/* --- Planlama görevleri ve iş taksimi (gorevler.ts) --- */

/*
 * Görev tanımı ekleniyor ya da değişiyor. Kayıtta görev yoksa varsayılan
 * temel görevler ilk yazışta kayda geçiyor (şablonlar gibi). Temel görev
 * silinmez, pasifleşir; yan görev silinir.
 */
export const gorevKaydet = (ben: Kisi, g: GorevTanimi) => {
  if (!gorevleriDuzenler(ben) || (g.tur === "yan" && !g.ad.trim())) return false;
  const d = getir();
  const liste = gorevListesi(d);
  const temiz: GorevTanimi = { ...g, ad: g.ad.trim(), etiketler: [...new Set(g.etiketler.map((x) => x.trim()).filter(Boolean))] };
  const yeni = liste.some((x) => x.id === g.id) ? liste.map((x) => (x.id === g.id ? temiz : x)) : [...liste, temiz];
  kaydet(hareketYaz({ ...d, gorevler: yeni }, { kisiId: ben.id, tip: "gorevKaydedildi", veri: { baslik: temiz.ad } }));
  return true;
};

export const gorevSil = (ben: Kisi, id: string) => {
  const d = getir();
  const g = gorevListesi(d).find((x) => x.id === id);
  if (!gorevleriDuzenler(ben) || !g || g.tur === "temel") return false;
  kaydet({
    ...d,
    gorevler: gorevListesi(d).filter((x) => x.id !== id),
    // İşin bağı kopuyor, iş kalıyor.
    isler: isListesi(d).map((x) => (x.gorevId === id ? { ...x, gorevId: undefined } : x)),
  });
  return true;
};

/** Dönemin sorumlusunu elle değiştirmek (izin, nöbet değişimi); kişi boşsa sıradaki hesaba döner. */
export const gorevDonemSorumlusu = (ben: Kisi, id: string, tarih: string, kisiId: string | null) => {
  const d = getir();
  const g = gorevListesi(d).find((x) => x.id === id);
  if (!gorevleriDuzenler(ben) || !g) return false;
  const anahtar = donemAnahtari(g, tarih);
  const degisiklikler = { ...(g.degisiklikler ?? {}) };
  if (kisiId) degisiklikler[anahtar] = kisiId;
  else delete degisiklikler[anahtar];
  return gorevKaydet(ben, { ...g, degisiklikler });
};

/** Tek seferlik iş: yeni ya da düzeltme; yeni atanan kişiye bildirim. */
export const isKaydet = (ben: Kisi, g: Omit<Is, "olusturan" | "zaman" | "durum"> & { durum?: IsDurumu }) => {
  let d = getir();
  const eski = isListesi(d).find((x) => x.id === g.id);
  if (!g.baslik.trim() || (eski ? !isDegistirebilir(ben, eski) : !isEkleyebilir(ben))) return false;
  // Talimatın metnini ve alıcılarını yalnız veren değiştirir; sorumlu teslim eder.
  if (eski?.talimat && eski.olusturan !== ben.id && !ben.hesapYoneticisi) return false;
  // Yeni eklenen kişi ve ekip verenin kapsamında olmalı; eskiden kalan dokunulmadan geçer.
  const yeniKisiler = g.kisiler.filter((k) => !eski?.kisiler.includes(k));
  const yeniBirimler = (g.birimler ?? []).filter((b) => !eski?.birimler?.includes(b));
  if (yeniKisiler.some((id) => { const k = d.kisiler.find((x) => x.id === id); return !k || !isAlabilir(ben, k); })) return false;
  if (yeniBirimler.some((b) => !isVerilebilecekBirimler(ben).includes(b))) return false;
  const is: Is = {
    ...(eski ?? { olusturan: ben.id, zaman: simdi(), durum: "yapilacak" as IsDurumu }),
    ...g,
    baslik: g.baslik.trim(),
    etiketler: [...new Set(g.etiketler.map((x) => x.trim()).filter(Boolean))],
    aciklama: g.aciklama?.trim(),
    durum: g.durum ?? eski?.durum ?? "yapilacak",
  };
  // Talimatın sorumluları verilirken yazılır (talimat.ts): seçilen kişiler, yoksa birimin yöneticisi.
  if (is.talimat) is.sorumlular = varsayilanSorumlular(d, is);
  // Boş alan kayıtta durmasın: düzenlemede silinen açıklama ya da ekip izi kalmasın.
  if (!is.aciklama) delete is.aciklama;
  if (!is.birimler?.length) delete is.birimler;
  if (!is.acil) delete is.acil;
  d = { ...d, isler: eski ? isListesi(d).map((x) => (x.id === is.id ? is : x)) : [is, ...isListesi(d)] };
  // Bildirim yeni alıcılara: adıyla eklenenler ve yeni ekibin bugünkü kişileri, her biri bir kez.
  // Talimatta sorumlu ile bilgi alan ayrı bildirim (talimatGeldi / talimatBilgi metni), işin kendisine bağlı.
  const ekip = d.kisiler.filter((k) => !k.pasif && !k.hesapsiz && yeniBirimler.includes(k.birim as BirimId)).map((k) => k.id);
  const eskiSorumlu = eski ? talimatSorumlulari(eski) : [];
  const sorumlu = is.talimat ? (is.sorumlular ?? []) : [];
  const alicilar = [...new Set([...yeniKisiler, ...ekip, ...sorumlu.filter((k) => !eskiSorumlu.includes(k))])].filter((k) => k !== ben.id && !eski?.kisiler.includes(k) && !(eski && eskiSorumlu.includes(k)));
  for (const k of alicilar)
    d = hareketYaz(d, {
      kisiId: ben.id,
      tip: "isAtandi",
      veri: { baslik: is.baslik, kime: k, isId: is.id, ...(is.talimat ? { talimat: sorumlu.includes(k) ? "sorumlu" : "bilgi" } : {}), ...(is.acil ? { acil: "1" } : {}) },
    });
  kaydet(d);
  return true;
};

/* --- Talimat (talimat.ts): okundu, teslim, kabul ya da geri gönderme, ileti, kişiye özel not, hatırlatma --- */

const talimatGuncelle = (d: Durum, id: string, f: (x: Is) => Is): Durum => ({ ...d, isler: isListesi(d).map((x) => (x.id === id ? f(x) : x)) });
const talimatBul = (d: Durum, id: string) => isListesi(d).find((x) => x.id === id && x.talimat && !x.silindi);

/** Sorumlu talimatı açınca okundu (bir kez); veren kimin okuduğunu görür. Hareket yazılmaz. */
export const talimatOkundu = (ben: Kisi, id: string) => {
  const d = getir();
  const x = talimatBul(d, id);
  if (!x || !talimatSorumlusuMu(x, ben.id) || x.okuyanlar?.[ben.id]) return false;
  kaydet(talimatGuncelle(d, id, (y) => ({ ...y, okuyanlar: { ...y.okuyanlar, [ben.id]: simdi() } })));
  return true;
};

/** Sorumlu "Başladım": durum sürüyor (kapanış yine teslim ve onayla). */
export const talimatBasla = (ben: Kisi, id: string) => {
  const d = getir();
  const x = talimatBul(d, id);
  if (!x || !talimatSorumlusuMu(x, ben.id) || x.durum !== "yapilacak") return false;
  kaydet(talimatGuncelle(d, id, (y) => ({ ...y, durum: "suruyor", okuyanlar: { ...y.okuyanlar, [ben.id]: y.okuyanlar?.[ben.id] ?? simdi() } })));
  return true;
};

/* Teslim (kullanıcı: işaretleyince bitti sayılıp kayboluyordu): sorumlu ne yapıldığını yazar, verene gider; kapanmaz. */
export const talimatTeslim = (ben: Kisi, id: string, not: string) => {
  const d = getir();
  const x = talimatBul(d, id);
  if (!x || !talimatSorumlusuMu(x, ben.id) || x.durum === "bitti" || x.teslim || !not.trim()) return false;
  const y = talimatGuncelle(d, id, (z) => ({ ...z, durum: "suruyor", teslim: { kisiId: ben.id, zaman: simdi(), not: not.trim() }, okuyanlar: { ...z.okuyanlar, [ben.id]: z.okuyanlar?.[ben.id] ?? simdi() } }));
  kaydet(x.olusturan === ben.id ? y : hareketYaz(y, { kisiId: ben.id, tip: "talimatTeslim", veri: { baslik: x.baslik, isId: id, kime: x.olusturan } }));
  return true;
};

/** Veren teslimi kabul eder (kapanır) ya da notla geri gönderir (sorumluya döner). */
export const talimatKarar = (ben: Kisi, id: string, kabul: boolean, not = "") => {
  const d = getir();
  const x = talimatBul(d, id);
  if (!x || !(x.olusturan === ben.id || ben.hesapYoneticisi) || x.durum === "bitti" || (!kabul && !not.trim())) return false;
  const y = talimatGuncelle(d, id, (z) =>
    kabul
      ? { ...z, durum: "bitti", kapanis: { kisiId: ben.id, zaman: simdi() } }
      : {
          ...z,
          durum: "suruyor",
          teslim: undefined,
          geriGonderme: { kisiId: ben.id, zaman: simdi(), not: not.trim() },
          ...(z.teslim && { eskiTeslimler: [...(z.eskiTeslimler ?? []), { teslim: z.teslim, geri: { kisiId: ben.id, zaman: simdi(), not: not.trim() } }] }),
        },
  );
  const kime = talimatSorumlulari(x).filter((k) => k !== ben.id).join(",");
  kaydet(kime ? hareketYaz(y, { kisiId: ben.id, tip: kabul ? "talimatKabul" : "talimatGeriGonderildi", veri: { baslik: x.baslik, isId: id, kime, ...(kabul ? {} : { not: not.trim() }) } }) : y);
  return true;
};

/*
 * Adımlar (kullanıcı: planlamacı yaptığını talimatın içine koysun, bağlasın): elle yazılan adım ya da bağlanan iş.
 * Bildirim yok: yönetici her adımda uyarılmasın, talimatın sayfasında görür. İlk adım işin başladığını da söyler.
 */
export const talimatAdimEkle = (ben: Kisi, id: string, g: { metin?: string; bag?: TalimatBagi }) => {
  const d = getir();
  const x = talimatBul(d, id);
  const metin = g.metin?.trim();
  if (!x || !adimKoyabilir(x, ben) || (!metin && !g.bag)) return false;
  if (g.bag && (talimatAdimlari(x).some((a) => ayniBag(a.bag, g.bag)) || (g.bag.tur === "adres" ? !/^https?:\/\/\S+$/i.test(g.bag.id) : adimHali(d, { bag: g.bag }).hal === "kayip"))) return false;
  const adim: TalimatAdimi = { id: kimlik("ta"), ...(metin && { metin }), ...(g.bag && { bag: g.bag }), ekleyen: ben.id, zaman: simdi() };
  kaydet(talimatGuncelle(d, id, (y) => ({ ...y, adimlar: [...(y.adimlar ?? []), adim], ...(y.durum === "yapilacak" && y.olusturan !== ben.id && { durum: "suruyor" as const }) })));
  return true;
};

/** Elle yazılan adım bitti / geri; bağlı işin hali kendi kaydından gelir, işaretlenmez. */
export const talimatAdimBitti = (ben: Kisi, id: string, adimId: string, bitti: boolean) => {
  const d = getir();
  const x = talimatBul(d, id);
  const a = x?.adimlar?.find((y) => y.id === adimId);
  if (!x || !a || a.bag || !adimKoyabilir(x, ben) || !!a.bitti === bitti) return false;
  const { bitti: _eski, ...yalin } = a;
  const yeni: TalimatAdimi = bitti ? { ...yalin, bitti: { kisiId: ben.id, zaman: simdi() } } : yalin;
  kaydet(talimatGuncelle(d, id, (y) => ({ ...y, adimlar: y.adimlar!.map((z) => (z.id === adimId ? yeni : z)), ...(bitti && y.durum === "yapilacak" && y.olusturan !== ben.id && { durum: "suruyor" as const }) })));
  return true;
};

export const talimatAdimSil = (ben: Kisi, id: string, adimId: string) => {
  const d = getir();
  const x = talimatBul(d, id);
  const a = x?.adimlar?.find((y) => y.id === adimId);
  if (!x || !a || !adimSilebilir(x, a, ben)) return false;
  kaydet(talimatGuncelle(d, id, (y) => ({ ...y, adimlar: y.adimlar!.filter((z) => z.id !== adimId) })));
  return true;
};

/** Kaldırılan talimat geri gelir (Talimatlar › Kaldırılanlar). */
export const talimatGeriAl = (ben: Kisi, id: string) => {
  const d = getir();
  const x = isListesi(d).find((y) => y.id === id && y.talimat && y.silindi);
  if (!x || !(x.olusturan === ben.id || ben.hesapYoneticisi)) return false;
  kaydet(talimatGuncelle(d, id, ({ silindi: _s, ...y }) => y));
  return true;
};

/*
 * Talimat düzeninden önce yöneticinin verdiği işler (kullanıcı: talimat kolaylıkla siliniyor): eski türde
 * kaldıkları için tek işaretle bitip kayboluyordu. Planlama'nın kendi iş taksimi kapsam dışı.
 */
export const eskiTalimatlariCevir = () => {
  const d = getir();
  const eski = new Set(
    isListesi(d)
      .filter((x) => {
        if (x.talimat || x.gorevId || x.etiketler.length) return false;
        const veren = d.kisiler.find((k) => k.id === x.olusturan);
        return !!veren && veren.birim !== "planlama" && !!yoneticiKapsami(veren) && (!!x.birimler?.length || x.kisiler.some((k) => k !== x.olusturan));
      })
      .map((x) => x.id),
  );
  if (!eski.size) return false;
  kaydet({ ...d, isler: isListesi(d).map((x) => (eski.has(x.id) ? { ...x, talimat: true as const, sorumlular: varsayilanSorumlular(d, x) } : x)) });
  return true;
};

/** Soru-cevap: veren ve sorumlular yazar; öbür taraflara bildirim. */
export const talimatMesajYaz = (ben: Kisi, id: string, metin: string) => {
  const d = getir();
  const x = talimatBul(d, id);
  if (!x || !metin.trim() || !(x.olusturan === ben.id || talimatSorumlusuMu(x, ben.id))) return false;
  const y = talimatGuncelle(d, id, (z) => ({ ...z, mesajlar: [...(z.mesajlar ?? []), { id: kimlik("tm"), kisiId: ben.id, zaman: simdi(), metin: metin.trim() }] }));
  const kime = [...new Set([x.olusturan, ...talimatSorumlulari(x)])].filter((k) => k !== ben.id).join(",");
  kaydet(kime ? hareketYaz(y, { kisiId: ben.id, tip: "talimatMesaji", veri: { baslik: x.baslik, isId: id, kime } }) : y);
  return true;
};

/** Verenin bir sorumluya özel notu: yalnız o kişi ve veren görür; boş not siler. */
export const talimatOzelNot = (ben: Kisi, id: string, kisiId: string, not: string) => {
  const d = getir();
  const x = talimatBul(d, id);
  if (!x || x.olusturan !== ben.id || !talimatSorumlulari(x).includes(kisiId)) return false;
  const notlar = { ...x.ozelNotlar };
  if (not.trim()) notlar[kisiId] = not.trim();
  else delete notlar[kisiId];
  const y = talimatGuncelle(d, id, (z) => ({ ...z, ozelNotlar: Object.keys(notlar).length ? notlar : undefined }));
  kaydet(not.trim() && not.trim() !== x.ozelNotlar?.[kisiId] ? hareketYaz(y, { kisiId: ben.id, tip: "talimatOzelNot", veri: { baslik: x.baslik, isId: id, kime: kisiId } }) : y);
  return true;
};

/*
 * Günlük hatırlatma (açılış işi; kullanıcı: açana kadar her sabah, son tarih yaklaşınca ya da geçince).
 * Hareketin kimliği talimattan, kişiden ve günden: iki tarayıcı aynı anda yazsa da tek bildirim.
 */
export const talimatHatirlatmalariniYaz = () => {
  const d = getir();
  const gun = bugun();
  const yeni = hatirlatmalar(d, gun).filter((h) => !d.hareketler.some((x) => x.id === `th-${h.is.id}-${h.kisiId}-${gun}`));
  if (!yeni.length) return false;
  let y = d;
  for (const h of yeni) y = hareketYaz(y, { kisiId: SISTEM, tip: "talimatHatirlatma", veri: { baslik: h.is.baslik, isId: h.is.id, kime: h.kisiId, neden: h.neden } }, `th-${h.is.id}-${h.kisiId}-${gun}`);
  kaydet(y);
  return true;
};

export const isDurumu = (ben: Kisi, id: string, durum: IsDurumu) => {
  const d = getir();
  const x = isListesi(d).find((y) => y.id === id);
  if (!x || !isDegistirebilir(ben, x) || x.durum === durum) return false;
  // Talimat tek tuşla kapanmaz: teslim ve verenin kabulü (talimatTeslim, talimatKarar).
  if (x.talimat && (durum === "bitti" || x.durum === "bitti")) return false;
  const yeni = { ...d, isler: isListesi(d).map((y) => (y.id === id ? { ...y, durum } : y)) };
  // Bitince işi girene haber; kendisi bitirdiyse gerek yok.
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "isDurumu", veri: { baslik: x.baslik, isDurumu: durum, ...(x.olusturan !== ben.id && durum === "bitti" ? { kime: x.olusturan } : {}) } }));
  return true;
};

export const isSil = (ben: Kisi, id: string) => {
  const d = getir();
  const x = isListesi(d).find((y) => y.id === id);
  if (!x || !(x.olusturan === ben.id || (x.talimat ? ben.hesapYoneticisi : gorevleriDuzenler(ben)))) return false;
  // Talimat silinmez, kaldırılır: yanlışlıkla gidince bulunabilsin (kullanıcı).
  if (x.talimat) kaydet(talimatGuncelle(d, id, (y) => ({ ...y, silindi: { kisiId: ben.id, zaman: simdi() } })));
  else kaydet({ ...d, isler: isListesi(d).filter((y) => y.id !== id) });
  return true;
};

/*
 * Planda bir başlığı başka başlığın içine katmak ("+" menüsü ya da
 * sürükle-bırak): kaynak başlığın gelişmeleri, PKG önerileri ve canlı
 * yayınları hedef başlığa geçiyor, hedefin kendi kayıtlarının arkasına
 * (kendi aralarındaki sırayla); muhabirler hedefte yoksa saat ve yerleriyle
 * ekleniyor. Bu plandaki öneriler de hedef başlığa bağlanıyor ki "plana
 * eklendi · başlık" notu doğru başlığı göstersin. Kaynak başlık plandan
 * çıkıyor; havuzdaki başlığa dokunulmuyor (başka planlarda olabilir).
 */
export const planBaslikBirlestir = (ben: Kisi, planId: string, kaynakId: string, hedefId: string) => {
  let d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan) || kaynakId === hedefId) return false;
  const kaynak = plan.basliklar.find((b) => b.id === kaynakId);
  const hedef = plan.basliklar.find((b) => b.id === hedefId);
  if (!kaynak || !hedef) return false;
  // Taşınan kayıtlar dizide hedefin son kaydının arkasına: ekran ve çıktı dizinin sırasını izliyor.
  const tasi = <T extends { planBaslikId?: string }>(l: T[]): T[] => {
    const gelen = l.filter((x) => x.planBaslikId === kaynakId).map((x) => ({ ...x, planBaslikId: hedefId }));
    if (!gelen.length) return l;
    const kalan = l.filter((x) => x.planBaslikId !== kaynakId);
    const son = kalan.map((x) => x.planBaslikId).lastIndexOf(hedefId);
    const yer = son < 0 ? kalan.length : son + 1;
    return [...kalan.slice(0, yer), ...gelen, ...kalan.slice(yer)];
  };
  d = {
    ...d,
    gelismeler: tasi(d.gelismeler),
    canliYayinlar: tasi(d.canliYayinlar),
    paketler: tasi(d.paketler),
    oneriler: d.oneriler.map((o) => (o.planId === planId && o.baslikId === kaynak.baslikId ? { ...o, baslikId: hedef.baslikId } : o)),
  };
  const muhabirler = [...hedef.muhabirler, ...kaynak.muhabirler.filter((m) => !hedef.muhabirler.some((x) => x.kisiId === m.kisiId))];
  d = planGuncelle(d, planId, (p) => ({
    ...p,
    basliklar: p.basliklar.filter((b) => b.id !== kaynakId).map((b) => (b.id === hedefId ? { ...b, muhabirler, teams: teamKat(hedef.teams, kaynak.teams), program: programKat(hedef.program, kaynak.program) } : b)),
    ...(p.nafizeler && { nafizeler: p.nafizeler.map((n) => (n.planBaslikId === kaynakId ? { ...n, planBaslikId: hedefId } : n)) }),
  }));
  const ad = (id: string) => baslikBul(d, id)?.ad ?? "";
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "baslikBirlestirildi", planId, veri: { katilan: ad(kaynak.baslikId), hedef: ad(hedef.baslikId), tarih: plan.tarih } }));
  return true;
};

export const planBaslikTasi = (ben: Kisi, planId: string, pbId: string, yon: -1 | 1) =>
  planIcerik(ben, planId, (p) => {
    const i = p.basliklar.findIndex((b) => b.id === pbId);
    const j = i + yon;
    if (i < 0 || j < 0 || j >= p.basliklar.length) return p;
    const yeni = [...p.basliklar];
    [yeni[i], yeni[j]] = [yeni[j], yeni[i]];
    return { ...p, basliklar: yeni };
  });

/* Sürükle-bırak: başlık bırakıldığı başlığın yerine geçer (aşağı inerken arkasına, yukarı çıkarken önüne); katma "+" menüsünde. */
/* Beklenen paketlerin elle sırası (kullanıcı: varsayılan başlık sırası, planlamacı sürükleyerek değiştirir); boş liste varsayılana döner. */
export const beklenenSiraKaydet = (ben: Kisi, planId: string, ids: string[] | undefined) =>
  planIcerik(ben, planId, (p) => {
    const { beklenenSira: _, ...temiz } = p;
    return ids?.length ? { ...temiz, beklenenSira: ids } : temiz;
  });

/*
 * Canlı yayın sürüklenince (kullanıcı: mübaşirler arasında öncelik) `id` `hedef`in yerine geçer; sıra
 * planın bütün canlıları üzerinden tutulur, başlık değişmez (başlığa bağlama canliBasligaBagla).
 */
export const canliSiraTasi = (ben: Kisi, planId: string, id: string, hedef: string) =>
  planIcerik(ben, planId, (p, d) => {
    const ids = planCanliSirasi(p, d.canliYayinlar.filter((c) => c.planId === planId)).map((c) => c.id);
    const yeni = yerineTasi(ids, id, hedef);
    return yeni === ids ? p : { ...p, canliSira: yeni };
  });

export const planBaslikYerine = (ben: Kisi, planId: string, pbId: string, hedefId: string) =>
  planIcerik(ben, planId, (p) => {
    const i = p.basliklar.findIndex((b) => b.id === pbId);
    const j = p.basliklar.findIndex((b) => b.id === hedefId);
    if (i < 0 || j < 0 || i === j) return p;
    const yeni = [...p.basliklar];
    const [b] = yeni.splice(i, 1);
    yeni.splice(j, 0, b);
    return { ...p, basliklar: yeni };
  });

const pbGuncelle = (p: NextDayPlan, pbId: string, f: (m: PlanMuhabiri[]) => PlanMuhabiri[]): NextDayPlan => ({
  ...p,
  basliklar: p.basliklar.map((b) => (b.id === pbId ? { ...b, muhabirler: f(b.muhabirler) } : b)),
});

/* Başlıktan çıkan muhabir o başlığın gelişmelerinden de çıkar (bağı kutudaki kaydına ait; planBag.ts). */
const gelismelerdenMuhabir = (d: Durum, pbId: string, kisiId: string, f: (m: GelismeMuhabiri) => GelismeMuhabiri | null): Durum => {
  const bagli = (g: Gelisme) => g.planBaslikId === pbId && gelismeMuhabirleri(g).some((m) => m.kisiId === kisiId);
  if (!d.gelismeler.some(bagli)) return d;
  return {
    ...d,
    gelismeler: d.gelismeler.map((g) => {
      if (!bagli(g)) return g;
      const l = gelismeMuhabirleri(g).flatMap((m) => (m.kisiId === kisiId ? (f(m) ?? []) : m));
      return { ...g, muhabirler: l.length ? l : undefined };
    }),
  };
};
export const planMuhabir = (ben: Kisi, planId: string, pbId: string, kisiId: string, var_: boolean, sonra?: string) => {
  const d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan)) return false;
  let yd = planGuncelle(d, planId, (p) => {
    const yeni = pbGuncelle(p, pbId, (m) =>
      var_
        ? m.some((x) => x.kisiId === kisiId)
          ? m
          : arkasina([...m, { kisiId }], (x) => x.kisiId, kisiId, sonra)
        : m.filter((x) => x.kisiId !== kisiId),
    );
    // Muhabir atanınca TBC kalkıyor: belirsizlik kalmadı.
    return var_ ? { ...yeni, basliklar: yeni.basliklar.map((b) => (b.id === pbId && b.muhabirTbc ? { ...b, muhabirTbc: undefined } : b)) } : yeni;
  });
  if (!var_) yd = gelismelerdenMuhabir(yd, pbId, kisiId, () => null);
  kaydet(yd);
  return true;
};


/*
 * Sürükle-bırak: başlığın muhabiri başka başlığa geçer (yeri, saati ve notu
 * onunla) ya da bırakıldığı muhabirin yerine (aynı başlıkta sıralama). Hedefte
 * zaten varsa yalnız kaynaktan çıkar. Hedefin TBC'si kalkar.
 */
export const planMuhabirSurukle = (ben: Kisi, planId: string, kisiId: string, kaynakPbId: string, hedefPbId: string, yerine?: string) =>
  planIcerik(ben, planId, (p, d) => {
    const kaynak = p.basliklar.find((b) => b.id === kaynakPbId);
    // Eski başlığında gelişmeye bağlı muhabir orada kalır: başka başlığa sürüklemek o işi silmesin.
    const bagli = kaynakPbId !== hedefPbId && baslikGelismeleri(d, kaynakPbId).some((g) => gelismeMuhabirleri(g).some((x) => x.kisiId === kisiId));
    const m = kaynak?.muhabirler.find((x) => x.kisiId === kisiId);
    const hedef = p.basliklar.find((b) => b.id === hedefPbId);
    if (!kaynak || !m || !hedef) return p;
    if (kaynakPbId === hedefPbId) {
      if (!yerine || yerine === kisiId) return p;
      return pbGuncelle(p, hedefPbId, (l) => yerineKoy(l, (x) => x.kisiId, kisiId, yerine));
    }
    const tasinan: PlanMuhabiri = { ...m, onceki: undefined, devir: undefined };
    return {
      ...p,
      basliklar: p.basliklar.map((b) => {
        if (b.id === kaynakPbId) return bagli ? b : { ...b, muhabirler: b.muhabirler.filter((x) => x.kisiId !== kisiId) };
        if (b.id !== hedefPbId || b.muhabirler.some((x) => x.kisiId === kisiId)) return b;
        const i = yerine ? b.muhabirler.findIndex((x) => x.kisiId === yerine) : -1;
        const muhabirler = i < 0 ? [...b.muhabirler, tasinan] : [...b.muhabirler.slice(0, i), tasinan, ...b.muhabirler.slice(i)];
        return { ...b, muhabirler, muhabirTbc: undefined };
      }),
    };
  });

/** Başlığın muhabiri henüz belli değil (TBC); yalnız muhabirsiz başlıkta işaretlenir. */
export const planMuhabirTbc = (ben: Kisi, planId: string, pbId: string, tbc: boolean) =>
  planIcerik(ben, planId, (p) => {
    const pb = p.basliklar.find((b) => b.id === pbId);
    if (!pb || (tbc && pb.muhabirler.length) || !!pb.muhabirTbc === tbc) return p;
    return { ...p, basliklar: p.basliklar.map((b) => (b.id === pbId ? { ...b, muhabirTbc: tbc ? (true as const) : undefined } : b)) };
  });

/** Başlıkta canlı yayın alınabilir ("LIVE"); muhabirden bağımsız. */
export const planBaslikLive = (ben: Kisi, planId: string, pbId: string, acik: boolean) =>
  planIcerik(ben, planId, (p) => {
    const pb = p.basliklar.find((b) => b.id === pbId);
    if (!pb || !!pb.live === acik) return p;
    return { ...p, basliklar: p.basliklar.map((b) => (b.id === pbId ? { ...b, live: acik ? (true as const) : undefined, devir: undefined } : b)) };
  });

export const planMuhabirTasi = (ben: Kisi, planId: string, pbId: string, kisiId: string, yon: -1 | 1) =>
  planIcerik(ben, planId, (p, d) =>
    pbGuncelle(p, pbId, (m) => {
      // Belgede başlığın altında yalnız bağsızlar yazılı: komşu onlardan seçilir, yoksa ok bir şey yapmıyor görünürdü.
      const yazili = new Set(bagsizMuhabirler(baslikGelismeleri(d, pbId), { muhabirler: m }).map((x) => x.kisiId));
      return komsuylaDegis(m, (x) => x.kisiId === kisiId, (x) => yazili.has(x.kisiId), yon) ?? m;
    }),
  );

/* Yalnız gelişmede yazılı (eski kayıt) muhabir de düzenlenince başlığın kaydına girer; yer ve saat bağlı gelişmelere de yazılır. */
export const planMuhabirGuncelle = (ben: Kisi, planId: string, pbId: string, kisiId: string, g: { yer?: string; saat?: string; not?: string }) => {
  const d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan)) return false;
  const bagli = baslikGelismeleri(d, pbId).flatMap(gelismeMuhabirleri).find((m) => m.kisiId === kisiId);
  let yd = planGuncelle(d, planId, (p) =>
    pbGuncelle(p, pbId, (m) => (m.some((x) => x.kisiId === kisiId) ? m.map((x) => (x.kisiId === kisiId ? { ...x, ...g, onceki: undefined, devir: undefined } : x)) : bagli ? [...m, { ...bagli, ...g }] : m)),
  );
  if ("yer" in g || "saat" in g) yd = gelismelerdenMuhabir(yd, pbId, kisiId, (m) => gmTemiz({ ...m, ...("yer" in g && { yer: g.yer }), ...("saat" in g && { saat: g.saat }) }));
  // Onaylı planda not hemen gider (kullanıcı): onayla giden bildirim bir kez çalışıyor, sonradan yazılan not planda kalıyordu.
  const not = g.not?.trim() ?? "";
  const eskiNot = plan.basliklar.find((b) => b.id === pbId)?.muhabirler.find((m) => m.kisiId === kisiId)?.not?.trim() ?? "";
  if ("not" in g && (not !== eskiNot || (!!not && gidenMuhabirNotu(d, planId, pbId, kisiId) !== not)) && newsdeskteMi(plan) && kisiId !== ben.id) yd = planaEklendiYaz(yd, ben, plan, pbId, kisiId, not, not ? "yeni" : "kalkti");
  kaydet(yd);
  return true;
};
const gmTemiz = (m: GelismeMuhabiri): GelismeMuhabiri => ({ kisiId: m.kisiId, ...(m.yer?.trim() && { yer: m.yer.trim() }), ...(m.saat && { saat: m.saat }) });

/*
 * Kutular arası bağ (planBag.ts; kullanıcı: tut, sürükle, birleştir): muhabir, ekip üyesi, Schedule ya da canlı
 * gelişmeye bağlanır, başka gelişmeye geçer ya da gelişmeden çıkıp başlığın kutusuna döner. Kayıt hiç silinmez.
 */
export interface BagYeri {
  pbId?: string;
  gelismeId?: string;
}
export const planBagTasi = (ben: Kisi, planId: string, tur: BagTuru, id: string, kaynak: BagYeri, hedef: BagYeri) => {
  const once = getir();
  let d = once;
  const plan = planBul(d, planId);
  if (!plan || !planOperasyonDuzenler(ben, plan)) return false;
  const gBul = (gid?: string) => (gid ? d.gelismeler.find((g) => g.id === gid && g.planId === planId) : undefined);
  const kg = gBul(kaynak.gelismeId);
  const hg = gBul(hedef.gelismeId);
  if ((kaynak.gelismeId && !kg) || (hedef.gelismeId && !hg)) return false;
  const pbId = hg ? hg.planBaslikId : hedef.pbId;
  const kaynakPb = kg ? kg.planBaslikId : kaynak.pbId;
  const pbBul = (x?: string) => (x ? planBul(d, planId)!.basliklar.find((b) => b.id === x) : undefined);
  // Başlıksız gelişmenin (متابعات) kutusu yok: oradan ancak bir başlığa ya da gelişmeye taşınır.
  if (!hg && !pbBul(pbId)) return false;
  const gYaz = (gid: string, f: (g: Gelisme) => Gelisme) => (d = { ...d, gelismeler: d.gelismeler.map((g) => (g.id === gid ? { ...f(g), onceki: undefined, devir: undefined } : g)) });
  const pbYaz = (x: string, f: (b: PlanBasligi) => PlanBasligi) => (d = planGuncelle(d, planId, (p) => ({ ...p, basliklar: p.basliklar.map((b) => (b.id === x ? f(b) : b)) })));
  if (tur === "canli") {
    const c = d.canliYayinlar.find((x) => x.id === id && x.planId === planId);
    if (!c || !pbId || (c.gelismeId === hg?.id && c.planBaslikId === pbId)) return false;
    d = { ...d, canliYayinlar: d.canliYayinlar.map((x) => (x.id === id ? { ...x, planBaslikId: pbId, gelismeId: hg?.id, onceki: undefined, devir: undefined } : x)) };
    kaydet(d);
    return true;
  }
  if (kg === hg && kaynakPb === pbId) return false;
  if (tur === "muhabir") {
    const eski = pbBul(kaynakPb)?.muhabirler.find((m) => m.kisiId === id);
    const m: PlanMuhabiri | undefined = eski ? { ...eski, onceki: undefined, devir: undefined } : [...(kg ? [kg] : []), ...(kaynakPb ? baslikGelismeleri(d, kaynakPb) : [])].flatMap(gelismeMuhabirleri).find((x) => x.kisiId === id);
    if (!m) return false;
    const cikarilmis = (g: Gelisme) => bosIse(gelismeMuhabirleri(g).filter((x) => x.kisiId !== id));
    if (kg) gYaz(kg.id, (g) => ({ ...g, muhabirler: cikarilmis(g) }));
    if (hg) gYaz(hg.id, (g) => ({ ...g, muhabirler: [...(cikarilmis(g) ?? []), gmTemiz(m)] }));
    if (pbId) pbYaz(pbId, (b) => ({ ...b, muhabirTbc: undefined, muhabirler: b.muhabirler.some((x) => x.kisiId === id) ? b.muhabirler : [...b.muhabirler, m] }));
    // Başka başlığa geçtiyse eskisinden çıkar; orada başka gelişmeye bağlıysa kalır.
    if (kaynakPb && kaynakPb !== pbId && !baslikGelismeleri(d, kaynakPb).some((g) => gelismeMuhabirleri(g).some((x) => x.kisiId === id))) pbYaz(kaynakPb, (b) => ({ ...b, muhabirler: b.muhabirler.filter((x) => x.kisiId !== id) }));
  } else if (tur === "team") {
    const t = (kg ? kg.teams : pbBul(kaynakPb)?.teams)?.find((x) => teamAnahtari(x) === id);
    if (!t) return false;
    const cikarilmis = (l?: TeamUyesi[]) => teamKat(l?.filter((x) => teamAnahtari(x) !== id));
    if (kg) gYaz(kg.id, (g) => ({ ...g, teams: cikarilmis(g.teams) }));
    else pbYaz(kaynakPb!, (b) => ({ ...b, teams: cikarilmis(b.teams) }));
    if (hg) gYaz(hg.id, (g) => ({ ...g, teams: teamKat(g.teams, [t]) }));
    else pbYaz(pbId!, (b) => ({ ...b, teams: teamKat(b.teams, [t]) }));
  } else {
    const p = programTemiz(kg ? kg.program : pbBul(kaynakPb)?.program);
    if (!p) return false;
    if (kg) gYaz(kg.id, (g) => ({ ...g, program: undefined }));
    else pbYaz(kaynakPb!, (b) => ({ ...b, program: undefined }));
    if (hg) gYaz(hg.id, (g) => ({ ...g, program: programKat(g.program, p) }));
    else pbYaz(pbId!, (b) => ({ ...b, program: programKat(b.program, p) }));
  }
  if (tur === "muhabir" && hg) d = baglananaMetin(once, d, ben, planId, hg.id);
  kaydet(d);
  return true;
};

/** Gelişmenin bağlarının tek kayıtta yazılması ("Bağla" penceresi); çıkarılan ekip ve Schedule başlığın kutusuna döner. */
export const gelismeBagYaz = (ben: Kisi, id: string, b: GelismeBagi) => {
  const once = getir();
  let d = once;
  const g = d.gelismeler.find((x) => x.id === id);
  const plan = planBul(d, g?.planId);
  if (!g || !plan || !planOperasyonDuzenler(ben, plan)) return false;
  const pb = plan.basliklar.find((x) => x.id === g.planBaslikId);
  const yeni: Gelisme = { ...g, muhabirler: bosIse(b.muhabirler.map(gmTemiz)), teams: teamKat(b.teams), program: programTemiz(b.program), onceki: undefined, devir: undefined };
  d = { ...d, gelismeler: d.gelismeler.map((x) => (x.id === id ? yeni : x)) };
  if (pb) {
    const kutu = kutudanBag(pb, { muhabirler: gelismeMuhabirleri(g), teams: g.teams, program: g.program }, b);
    d = planGuncelle(d, plan.id, (p) => ({ ...p, basliklar: p.basliklar.map((x) => (x.id === pb.id ? { ...x, ...kutu, ...(kutu.muhabirler.length && { muhabirTbc: undefined }) } : x)) }));
    d = {
      ...d,
      canliYayinlar: d.canliYayinlar.map((c) => (c.planId !== plan.id || c.planBaslikId !== pb.id || b.canlilar.includes(c.id) === (c.gelismeId === id) ? c : { ...c, gelismeId: b.canlilar.includes(c.id) ? id : undefined })),
    };
  }
  d = baglananaMetin(once, d, ben, plan.id, id);
  kaydet(d);
  return true;
};

/** Başlığın kendi ekibi ve Schedule'u (kutudan ekleme, düzeltme, silme). */
export const planBaslikEkip = (ben: Kisi, planId: string, pbId: string, g: { teams?: TeamUyesi[]; program?: ProgramSatiri[] }) =>
  planIcerik(ben, planId, (p) => ({
    ...p,
    basliklar: p.basliklar.map((b) => (b.id === pbId ? { ...b, ...("teams" in g && { teams: teamKat(g.teams) }), ...("program" in g && { program: programTemiz(g.program) }) } : b)),
  }));

export type OncekiHedef = { ekip: string } | { hareket: string } | { muhabir: [string, string] } | { gelisme: string } | { canli: string };

/**
 * "Bugün de geçerli": önceki günden gelen kaydı değiştirmeden bugünün
 * kaydı sayar. Hedef yoksa planın bütün işaretleri kalkıyor. Canlı yayın
 * ve gelişme devirden sonra Newsdesk'in de işi olduğu için yetki ikisinden
 * biri yeterli.
 */
export const oncekiOnayla = (ben: Kisi, planId: string, hedef?: OncekiHedef) => {
  let d = getir();
  const plan = planBul(d, planId);
  if (!plan || !(planIcerikDuzenler(ben, plan) || planOperasyonDuzenler(ben, plan))) return false;
  const secili = (tur: "ekip" | "hareket" | "gelisme" | "canli", id: string) => !hedef || (tur in hedef && (hedef as Record<string, unknown>)[tur] === id);
  const muhabirSecili = (pbId: string, kisiId: string) => !hedef || ("muhabir" in hedef && hedef.muhabir[0] === pbId && hedef.muhabir[1] === kisiId);
  d = planGuncelle(d, planId, (p) => ({
    ...p,
    ekip: p.ekip.map((e) => (secili("ekip", e.kisiId) ? { ...e, onceki: undefined } : e)),
    oncekiHareketler: bosIse((p.oncekiHareketler ?? []).filter((id) => !secili("hareket", id))),
    basliklar: p.basliklar.map((b) => ({ ...b, muhabirler: b.muhabirler.map((m) => (muhabirSecili(b.id, m.kisiId) ? { ...m, onceki: undefined, devir: undefined } : m)) })),
  }));
  d = {
    ...d,
    gelismeler: d.gelismeler.map((g) => (g.planId === planId && secili("gelisme", g.id) ? { ...g, onceki: undefined, devir: undefined } : g)),
    canliYayinlar: d.canliYayinlar.map((c) => (c.planId === planId && secili("canli", c.id) ? { ...c, onceki: undefined, devir: undefined } : c)),
  };
  kaydet(d);
  return true;
};

/* --- Gelişme ve canlı yayın: devirden sonra Newsdesk de ekleyebiliyor (operasyonel güncelleme). --- */

export const gelismeKaydet = (ben: Kisi, g: Omit<Gelisme, "id"> & { id?: string }, sonra?: string) => {
  const d = getir();
  const plan = planBul(d, g.planId);
  if (!plan || !planOperasyonDuzenler(ben, plan)) return false;
  // Boş tarih planın günü (kullanıcı: Next Day ertesi günün planı, eklenen gelişme bugünün tarihini taşıyordu).
  if (!g.tarih) g = { ...g, tarih: new Date(`${plan.tarih}T00:00`).toISOString() };
  if (g.id) {
    // Yetki bu plana göre soruldu; kayıt başka planınsa (kilitli, devredilmiş plan) bu yoldan değişmesin.
    const eski = d.gelismeler.find((x) => x.id === g.id);
    if (!eski || eski.planId !== plan.id) return false;
    const yeni = { ...eski, ...g, id: eski.id, vurgu: vurguYaz(eski.metin, eski.vurgu, g.metin, g.vurgu), onceki: undefined, devir: undefined };
    /*
     * Plana öneriden giren paketin açıklaması gelişmenin kopyası: gelişme düzelince eski metin pakette kalıyor, hazır
     * raporda o basılıyordu. Yalnız hâlâ aynı olan kopya güncellenir; elle yazılmış açıklama ve biten paket kalır.
     */
    const kopyasi = (p: Paket) => (p.gelismeId === eski.id || (!!p.haftalikKalemId && p.haftalikKalemId === eski.haftalikKalemId)) && p.planId === plan.id && p.durum !== "tamamlandi" && p.durum !== "iptal" && !!eski.metin.trim() && p.aciklama?.trim() === eski.metin.trim();
    const paketler = eski.metin.trim() !== g.metin.trim() && d.paketler.some(kopyasi) ? d.paketler.map((p) => (kopyasi(p) ? { ...p, aciklama: g.metin, aciklamaVurgu: yeni.vurgu, guncelleme: simdi() } : p)) : d.paketler;
    kaydet({ ...d, paketler, gelismeler: d.gelismeler.map((x) => (x.id === g.id ? yeni : x)) });
  } else {
    const id = kimlik("g");
    kaydet({ ...d, gelismeler: arkasina([...d.gelismeler, { ...g, id, vurgu: vurguYaz(g.metin, undefined, g.metin, g.vurgu) }], kimlikOf, id, sonra) });
  }
  return true;
};

/*
 * Gelişme başka başlığa (ya da başlıksız takiplere) geçiyor, hedefin sonuna.
 * Öneriden geldiyse önerinin başlığı da değişiyor; önerinin bu plandaki
 * paketi eski başlıktaysa onunla birlikte gidiyor: paket eski başlıkta kalıp
 * gelişmeden ayrışmasın. Dokunulan kayıt bugünün kaydı ("önceki" işareti kalkıyor).
 */
export const gelismeBasligaTasi = (ben: Kisi, id: string, hedefPbId?: string) => {
  const d = getir();
  const g = d.gelismeler.find((x) => x.id === id);
  const plan = planBul(d, g?.planId);
  if (!g || !plan || !planOperasyonDuzenler(ben, plan) || g.planBaslikId === hedefPbId) return false;
  const yd = gelismeBasligaUygula(d, plan, g, hedefPbId);
  if (!yd) return false;
  kaydet(yd);
  return true;
};

/*
 * Sürükle-bırak (nextday/planSurukle.ts): gelişme başka başlığa ya da
 * متابعات'e gider (taşımanın bütün kuralıyla: PKG'si, önerinin muhabiri),
 * bırakıldığı gelişme varsa onun yerine geçer; aynı başlıkta yalnız sıralar.
 */
export const gelismeSurukle = (ben: Kisi, id: string, hedefPbId: string | undefined, yerine?: string) => {
  let d = getir();
  const g = d.gelismeler.find((x) => x.id === id);
  const plan = planBul(d, g?.planId);
  if (!g || !plan || !planOperasyonDuzenler(ben, plan)) return false;
  const bas = d;
  if ((g.planBaslikId ?? "") !== (hedefPbId ?? "")) {
    const yd = gelismeBasligaUygula(d, plan, g, hedefPbId);
    if (!yd) return false;
    d = yd;
  }
  const h = yerine ? d.gelismeler.find((x) => x.id === yerine) : undefined;
  if (h && h.id !== id && h.planId === plan.id && (h.planBaslikId ?? "") === (hedefPbId ?? "")) d = { ...d, gelismeler: yerineKoy(d.gelismeler, kimlikOf, id, h.id) };
  if (d === bas || d.gelismeler === bas.gelismeler) return false;
  kaydet(d);
  return true;
};

const gelismeBasligaUygula = (d: Durum, plan: NextDayPlan, g: Gelisme, hedefPbId?: string): Durum | null => {
  const id = g.id;
  const hedef = hedefPbId ? plan.basliklar.find((b) => b.id === hedefPbId) : undefined;
  if (hedefPbId && !hedef) return null;
  const yeni: Gelisme = { ...g, planBaslikId: hedefPbId, onceki: undefined, devir: undefined };
  d = { ...d, gelismeler: [...d.gelismeler.filter((x) => x.id !== id), yeni] };
  // Bağlı canlılar da onunla gider; başlıksız متابعات'te bağ yok, canlı eski başlığında kalır.
  d = { ...d, canliYayinlar: d.canliYayinlar.map((c) => (c.gelismeId === id && c.planId === plan.id ? (hedefPbId ? { ...c, planBaslikId: hedefPbId } : { ...c, gelismeId: undefined }) : c)) };
  /*
   * Bağlı muhabir yeni başlığın kutusuna girer; eski başlıkta başka gelişmeye bağlı değilse oradan çıkar
   * (yoksa gelişmesi gitmiş muhabir eski başlığın altında yazılı kalırdı). Paketi oradaysa kalır.
   */
  if (g.planBaslikId) {
    const eskiPb = g.planBaslikId;
    const bagli = gelismeMuhabirleri(g).map((m) => m.kisiId);
    const kalir = (k: string) =>
      baslikGelismeleri(d, eskiPb).some((x) => gelismeMuhabirleri(x).some((m) => m.kisiId === k)) || d.paketler.some((p) => p.planId === plan.id && p.planBaslikId === eskiPb && p.gelismeId !== id && p.durum !== "iptal" && p.muhabirId === k);
    if (bagli.length) {
      const kayitlar = plan.basliklar.find((b) => b.id === eskiPb)?.muhabirler ?? [];
      d = planGuncelle(d, plan.id, (pl) => ({
        ...pl,
        basliklar: pl.basliklar.map((b) => {
          if (b.id === eskiPb) return { ...b, muhabirler: b.muhabirler.filter((m) => !bagli.includes(m.kisiId) || kalir(m.kisiId)) };
          if (!hedef || b.id !== hedef.id) return b;
          const eklenen = bagli.filter((k) => !b.muhabirler.some((m) => m.kisiId === k)).map((k) => kayitlar.find((m) => m.kisiId === k) ?? gelismeMuhabirleri(g).find((m) => m.kisiId === k)!);
          return eklenen.length ? { ...b, muhabirTbc: undefined, muhabirler: [...b.muhabirler, ...eklenen] } : b;
        }),
      }));
    }
  }
  // Gelişmenin altındaki PKG onunla gider; başlıksız متابعات'te gelişme altı yok, paket başlıksız haber olur.
  d = { ...d, paketler: d.paketler.map((p) => (p.gelismeId === id && p.planId === plan.id ? { ...p, planBaslikId: hedefPbId, gelismeId: hedefPbId ? id : undefined } : p)) };
  /*
   * Öneriden gelen gelişmenin PKG'si ve muhabiri de onunla gider: hedef
   * başlıksız متابعات olunca ikisi eski başlıkta kalıyordu. Muhabir eski
   * başlıktan yalnız orada onun başka işi (önerisi, paketi) yoksa çıkar.
   */
  if (g.oneriId) {
    const eskiPb = g.planBaslikId;
    const o = oneriBul(d, g.oneriId);
    d = {
      ...d,
      oneriler: hedef ? d.oneriler.map((x) => (x.id === g.oneriId && x.baslikId !== hedef.baslikId ? { ...x, baslikId: hedef.baslikId } : x)) : d.oneriler,
      paketler: d.paketler.map((p) => (p.oneriId === g.oneriId && p.planId === plan.id && p.planBaslikId === eskiPb && p.durum !== "iptal" ? { ...p, planBaslikId: hedef?.id } : p)),
    };
    const m = o?.muhabirId;
    if (m && eskiPb) {
      const kaldi =
        d.gelismeler.some((x) => x.planId === plan.id && x.planBaslikId === eskiPb && x.oneriId && x.oneriId !== g.oneriId && oneriBul(d, x.oneriId)?.muhabirId === m) ||
        d.paketler.some((p) => p.planId === plan.id && p.planBaslikId === eskiPb && p.durum !== "iptal" && p.muhabirId === m);
      const eski = planBul(d, plan.id)!.basliklar.find((b) => b.id === eskiPb);
      const pm = eski?.muhabirler.find((x) => x.kisiId === m);
      d = planGuncelle(d, plan.id, (pl) => ({
        ...pl,
        basliklar: pl.basliklar.map((b) => {
          if (b.id === eskiPb && pm && !kaldi) return { ...b, muhabirler: b.muhabirler.filter((x) => x.kisiId !== m) };
          if (hedef && b.id === hedef.id && pm && !b.muhabirler.some((x) => x.kisiId === m)) return { ...b, muhabirler: [...b.muhabirler, { kisiId: m, ...(pm.yer && { yer: pm.yer }) }] };
          return b;
        }),
      }));
    }
  }
  return d;
};

/** Gelişme yalnız aynı başlığın (başlıksızsa takiplerin) içinde yer değiştiriyor. */
/* In-house takip edilebilir işareti (kullanıcı: tek tik); gelişmeyi düzenleyen açar ya da kapatır. */
export const gelismeInhouse = (ben: Kisi, id: string, acik: boolean) => {
  const d = getir();
  const g = d.gelismeler.find((x) => x.id === id);
  const plan = planBul(d, g?.planId);
  if (!g || !plan || !planOperasyonDuzenler(ben, plan) || !!g.inhouse === acik) return false;
  kaydet({ ...d, gelismeler: d.gelismeler.map((x) => (x.id === id ? { ...x, inhouse: acik || undefined, onceki: undefined, devir: undefined } : x)) });
  return true;
};

export const gelismeTasi = (ben: Kisi, id: string, yon: -1 | 1) => {
  const d = getir();
  const g = d.gelismeler.find((x) => x.id === id);
  const plan = planBul(d, g?.planId);
  if (!g || !plan || !planOperasyonDuzenler(ben, plan)) return false;
  const yeni = komsuylaDegis(d.gelismeler, (x) => x.id === id, (x) => x.planId === g.planId && x.planBaslikId === g.planBaslikId, yon);
  if (!yeni) return false;
  kaydet({ ...d, gelismeler: yeni });
  return true;
};

/*
 * Öneriden gelen gelişmeyi ya da canlıyı silmek öneriyi değerlendirmeye
 * döndürüyor (oneriBaglariniTazele), yani "Plandan çıkar"la aynı sonuç; o
 * karar yetkisi istiyor. Devralınmış planda operasyon yetkisiyle Newsdesk
 * öneriyi sessizce geri çevirebiliyordu.
 */
const oneriBagiSilinir = (ben: Kisi, oneriId?: string) => !oneriId || yapabilir(ben, "oneriDegerlendir");

export const gelismeSil = (ben: Kisi, id: string) => {
  const d = getir();
  const g = d.gelismeler.find((x) => x.id === id);
  const plan = planBul(d, g?.planId);
  if (!g || !plan || !planOperasyonDuzenler(ben, plan) || !oneriBagiSilinir(ben, g.oneriId)) return false;
  // Altındaki PKG silinmez, başlığın PKG'sine iner.
  const paketler = d.paketler.some((p) => p.gelismeId === id) ? d.paketler.map((p) => (p.gelismeId === id ? { ...p, gelismeId: undefined } : p)) : d.paketler;
  // Bağlı muhabir, ekip, Schedule ve canlı da silinmez: başlığın kutusuna döner (planBag.ts).
  const pb = plan.basliklar.find((x) => x.id === g.planBaslikId);
  let yd: Durum = { ...d, paketler, gelismeler: d.gelismeler.filter((x) => x.id !== id), canliYayinlar: d.canliYayinlar.some((c) => c.gelismeId === id) ? d.canliYayinlar.map((c) => (c.gelismeId === id ? { ...c, gelismeId: undefined } : c)) : d.canliYayinlar };
  // Öneriden gelen gelişmenin muhabiri öneriyle birlikte çıkar (oneriBaglariniTazele'nin işi), kutuya eklenmez.
  if (pb && !g.oneriId && (g.muhabirler?.length || g.teams?.length || g.program?.length)) {
    const kutu = kutudanBag(pb, { muhabirler: gelismeMuhabirleri(g), teams: g.teams, program: g.program }, { muhabirler: [], teams: [], program: [], canlilar: [] });
    yd = planGuncelle(yd, plan.id, (p) => ({ ...p, basliklar: p.basliklar.map((b) => (b.id === pb.id ? { ...b, ...kutu } : b)) }));
  }
  kaydet(oneriBaglariniTazele(yd, [g.oneriId], ben));
  return true;
};

export const canliKaydet = (ben: Kisi, c: Omit<CanliYayin, "id"> & { id?: string }) => {
  const d = getir();
  const plan = planBul(d, c.planId);
  if (!plan || !planOperasyonDuzenler(ben, plan)) return false;
  if (c.id) {
    if (d.canliYayinlar.find((x) => x.id === c.id)?.planId !== plan.id) return false;
    // Özel yayının canlısının günü planda değişirse yeni gününün planına geçer.
    kaydet(ozelKayitlariEsitle({ ...d, canliYayinlar: d.canliYayinlar.map((x) => (x.id === c.id ? { ...x, ...c, id: x.id, onceki: undefined, devir: undefined } : x)) }));
  } else {
    kaydet({ ...d, canliYayinlar: [...d.canliYayinlar, { ...c, id: kimlik("cy"), ekleyen: { kisiId: ben.id, zaman: simdi() } }] });
  }
  return true;
};

/* Sürükle-bırak: canlı yayın başlığa bağlanır (başlığın altında LIVE) ya da "مباشر"a döner (bağsız). */
export const canliBasligaBagla = (ben: Kisi, id: string, pbId?: string) => {
  const d = getir();
  const c = d.canliYayinlar.find((x) => x.id === id);
  const plan = planBul(d, c?.planId);
  if (!c || !plan || !planOperasyonDuzenler(ben, plan) || (c.planBaslikId ?? "") === (pbId ?? "")) return false;
  if (pbId && !plan.basliklar.some((b) => b.id === pbId)) return false;
  kaydet({ ...d, canliYayinlar: d.canliYayinlar.map((x) => (x.id === id ? { ...x, planBaslikId: pbId, gelismeId: undefined, onceki: undefined, devir: undefined } : x)) });
  return true;
};

export const canliSil = (ben: Kisi, id: string) => {
  const d = getir();
  const c = d.canliYayinlar.find((x) => x.id === id);
  const plan = planBul(d, c?.planId);
  // Özel yayının nafizesi planda tek kayıt: yalnız özel yayından silinir (nafizeSil).
  if (!c || c.ozelId || !plan || !planOperasyonDuzenler(ben, plan) || !oneriBagiSilinir(ben, c.oneriId)) return false;
  kaydet(oneriBaglariniTazele({ ...d, canliYayinlar: d.canliYayinlar.filter((x) => x.id !== id) }, [c.oneriId], ben));
  return true;
};

/* --- Paket önerisi --- */

export interface PaketGirdisi {
  id?: string;
  planId: string;
  /** Başlıksız (متابعات) paketin düzeltmesinde yok. */
  planBaslikId?: string;
  baslik: string;
  sehir: Sehir;
  yer?: string;
  muhabirId?: string;
  aciklama: string;
  tur: IcerikTuru;
  bicim?: Bicim;
  teslim?: string;
  yayin?: string;
  sahaGerekli: boolean;
  slug?: string;
  muhabirTbc?: boolean;
  /** Paketin yapılması kesin değil (Paket.yapimTbc); verilmezse paketteki değer kalır. */
  yapimTbc?: boolean;
  gelismeId?: string;
  vurgu?: MetinVurgusu[];
  aciklamaVurgu?: MetinVurgusu[];
  /** Formda girilen not; paketin notlarından biri olur, planda satırın sonunda parantez içinde (paketNotEki). */
  not?: string;
  /* In-house (Paket.inhouse): verilmezse paketteki değer kalır; true'da muhabir ve TBC kalkar, ad `muhabirAdi`. */
  inhouse?: boolean;
  muhabirAdi?: string;
}

/* Formun notu paketin notlarında kendi kimliğiyle: düzenlemede o not değişir, öbür notlar (yönetici, durak) kalır. */
export const formNotuKimligi = (paketId: string) => `nf-${paketId}`;
const formNotuyla = (notlar: Paket["notlar"], paketId: string, metin: string | undefined, ben: Kisi): Paket["notlar"] => {
  const id = formNotuKimligi(paketId);
  const eski = notlar.find((n) => n.id === id);
  const m = metin?.trim() ?? "";
  if ((eski?.metin ?? "") === m) return notlar;
  const kalan = notlar.filter((n) => n.id !== id);
  return m ? [...kalan, { id, kisiId: ben.id, zaman: simdi(), metin: m }] : kalan;
};

/* Yeni paket listelerde önde (en yeni üstte); belgede "altına ekle" denince o satırın arkasına giriyor. */
export const paketKaydet = (ben: Kisi, g: PaketGirdisi, sonra?: string): string | null => {
  let d = getir();
  const plan = planBul(d, g.planId);
  if (!plan || !planIcerikDuzenler(ben, plan)) return null;
  // Slug her zaman büyük harf (kullanıcı); formdan, asistandan, nereden gelirse.
  g = { ...g, muhabirTbc: g.muhabirTbc && !g.muhabirId ? true : undefined, ...(g.slug !== undefined && { slug: g.slug.trim().toLocaleUpperCase("en") || undefined }) };
  // In-house'ta muhabir yok, görev gitmez (kullanıcı: görevlendiren Output); ad elle, boş olabilir.
  if (g.inhouse) g = { ...g, muhabirId: undefined, muhabirTbc: undefined, muhabirAdi: g.muhabirAdi?.trim() || undefined };
  const { not: formNotu, inhouse: ih, yapimTbc, ...govde } = g;
  const alanlar = { ...govde, ...(ih !== undefined && { inhouse: ih ? (true as const) : undefined }) };
  if (g.id) {
    const id = g.id;
    const eski = d.paketler.find((x) => x.id === id);
    if (eski?.planId !== plan.id) return null;
    d = paketGuncelle(d, id, (p) => ({ ...p, ...alanlar, vurgu: vurguYaz(p.baslik, p.vurgu, g.baslik, g.vurgu), aciklamaVurgu: vurguYaz(p.aciklama ?? "", p.aciklamaVurgu, g.aciklama, g.aciklamaVurgu), muhabirTbc: g.muhabirTbc || undefined, id, notlar: formNotuyla(p.notlar ?? [], id, formNotu, ben) }));
    // Kullanıcı: masa türü değiştirince muhabir bilsin; önceki türe göre çekime çıkmasın. Yalnız tür ya da
    // kol değişince ve işi alan muhabir başkasıysa; başlık, not düzeltmesi muhabiri meşgul etmez.
    if (yapimTbc !== undefined && yapimTbc !== !!eski.yapimTbc) d = yapimTbc ? tbcIsaretle(d, ben, id) : tbcKalkti(d, ben, id);
    const yeni = paketBul(d, id)!;
    const bicimDegisti = !!yeni.bicim && yeni.bicim !== eski.bicim;
    const kolDegisti = yeni.tur !== eski.tur;
    if (yeni.muhabirId && yeni.muhabirId === eski.muhabirId && yeni.muhabirId !== ben.id && (bicimDegisti || kolDegisti)) {
      d = hareketYaz(d, {
        kisiId: ben.id,
        tip: "paketTuruDegisti",
        paketId: id,
        planId: plan.id,
        veri: { kime: yeni.muhabirId, ...(bicimDegisti ? { yeniBicim: yeni.bicim!, ...(eski.bicim && { eskiBicim: eski.bicim }) } : {}), ...(kolDegisti && { eskiKol: eski.tur, yeniKol: yeni.tur }) },
      });
      muhabireTelefon(yeni, "turDegisti");
    }
    kaydet(d);
    return id;
  }
  let kod: string;
  [kod, d] = yeniKod(d);
  const id = kimlik("p");
  const paket: Paket = { ...alanlar, vurgu: vurguYaz(g.baslik, undefined, g.baslik, g.vurgu), aciklamaVurgu: vurguYaz(g.aciklama, undefined, g.aciklama, g.aciklamaVurgu), muhabirTbc: g.muhabirTbc || undefined, ...(yapimTbc && { yapimTbc: true as const }), id, kod, durum: "taslak", notlar: formNotuyla([], id, formNotu, ben), olusturma: simdi(), guncelleme: simdi() };
  d = { ...d, paketler: arkasina([paket, ...d.paketler], kimlikOf, id, sonra) };
  d = hareketYaz(d, { kisiId: ben.id, tip: "paketOlusturuldu", paketId: id, planId: plan.id });
  kaydet(plandakiKarar(d, ben, id));
  return id;
};

/** Çıktıda başlığın PKG satırlarının sırası; iptal edilen çıktıda olmadığı için atlanıyor. */
export const paketTasi = (ben: Kisi, id: string, yon: -1 | 1) => {
  const d = getir();
  const p = paketBul(d, id);
  const plan = planBul(d, p?.planId);
  if (!p || !plan || !planIcerikDuzenler(ben, plan)) return false;
  // Komşu aynı yerdeki paket: başlığın PKG'si ya da aynı gelişmenin altındakiler.
  const yeni = komsuylaDegis(d.paketler, (x) => x.id === id, (x) => x.planId === p.planId && x.planBaslikId === p.planBaslikId && (x.gelismeId ?? "") === (p.gelismeId ?? "") && x.durum !== "iptal", yon);
  if (!yeni) return false;
  kaydet({ ...d, paketler: yeni });
  return true;
};

/** Yalnız henüz değerlendirmedeki paket silinir; ileri gitmiş olan iptal edilir ki geçmişi kalsın. */
/*
 * PKG'nin plandaki yeri (sürükle bırak, nextday/paketSurukle.ts): bir başlığın
 * gelişmesinin altı ya da PKG bölümü, aynı başlıkta ya da başka başlıkta
 * (kullanıcı: plan hazırlarken her işlem sürükle-bırakla); bırakıldığı PKG
 * varsa onun yerine geçer. Durum ve onay değişmez.
 */
export const paketYerineTasi = (ben: Kisi, id: string, gelismeId?: string, pbId?: string, yerine?: string) => {
  const d = getir();
  const p = paketBul(d, id);
  const plan = planBul(d, p?.planId);
  if (!p || !plan || p.durum === "iptal" || !planIcerikDuzenler(ben, plan)) return false;
  const hedefPb = pbId ?? p.planBaslikId;
  if (!hedefPb || !plan.basliklar.some((b) => b.id === hedefPb)) return false;
  if (gelismeId) {
    const g = d.gelismeler.find((x) => x.id === gelismeId);
    if (!g || g.planId !== plan.id || g.planBaslikId !== hedefPb) return false;
  }
  const yerDegisti = p.planBaslikId !== hedefPb || (p.gelismeId ?? "") !== (gelismeId ?? "");
  let paketler = yerDegisti ? d.paketler.map((x) => (x.id === id ? { ...x, planBaslikId: hedefPb, gelismeId: gelismeId || undefined, guncelleme: simdi() } : x)) : d.paketler;
  const h = yerine ? paketler.find((x) => x.id === yerine) : undefined;
  if (h && h.id !== id && h.planId === plan.id && h.planBaslikId === hedefPb && (h.gelismeId ?? "") === (gelismeId ?? "")) paketler = yerineKoy(paketler, kimlikOf, id, h.id);
  if (paketler === d.paketler) return false;
  kaydet({ ...d, paketler });
  return true;
};

/* Plandaki işleme fikri / görsel işleme satırını kaldırır; öneri değişmez. Planın içeriğini düzenleyen. */
export const paketPlanNotuSil = (ben: Kisi, id: string, alan: "planIsleme" | "planGorsel") => {
  const d = getir();
  const p = paketBul(d, id);
  const plan = planBul(d, p?.planId);
  if (!p || !plan || !p[alan] || !planIcerikDuzenler(ben, plan)) return false;
  kaydet({ ...d, paketler: d.paketler.map((x) => (x.id === id ? { ...x, [alan]: undefined, guncelleme: simdi() } : x)) });
  return true;
};

export const paketSil = (ben: Kisi, id: string) => {
  const d = getir();
  const p = paketBul(d, id);
  const plan = planBul(d, p?.planId);
  // Özel yayının içeriği planda yayının kaydı: yalnız özel yayından yönetilir.
  if (!p || ozelIcerikMi(p) || !plan || !planIcerikDuzenler(ben, plan) || !paketSilinebilir(p)) return false;
  const yeni = oneriBaglariniTazele(
    {
      ...d,
      paketler: d.paketler.filter((x) => x.id !== id),
      oneriler: d.oneriler.map((o) => (o.paketId === id ? { ...o, paketId: undefined } : o)),
    },
    [p.oneriId],
    ben,
  );
  kaydet(yeni);
  return true;
};

/*
 * Newsdesk sistemde değilken onaylı paketin kapanışı: muhabir haberi
 * yaptığını işaretliyor (Planlama da onun adına). Muhabirin teslimi
 * performans ölçümüne giriyor. Bildirim karşı tarafa.
 */
export const paketTamamla = (ben: Kisi, id: string) => {
  const d = getir();
  const p = paketBul(d, id);
  // Özel yayın dışındaki paket yalnız "Yapıldı" ve onayla kapanıyor; eylem de o yolu atlatmasın.
  if (!p || !eskiOzelPaket(p) || !paketTamamlayabilir(ben, p, d)) return false;
  const z = simdi();
  const muhabirKendisi = ben.id === p.muhabirId;
  // Künye: işi yapan değil de Planlama kapattıysa onu teslim alan onaylayan.
  const yapanKendisi = ben.id === (p.muhabirId ?? p.hazirlayanId);
  let yeni = paketGuncelle(d, id, (x) => {
    const y: Paket = { ...x, durum: "tamamlandi", adim: undefined, guncelleme: z, ...(muhabirKendisi && !x.muhabirTeslimi ? { muhabirTeslimi: z } : {}) };
    return yapanKendisi ? y : kunyeYaz(y, "onaylayan", ben.id, z);
  });
  // Özel yayın talebi: teslimi Planlama izliyor; işi yapan değil de Planlama kapattıysa işi yapana haber.
  if (p.ozelId) {
    const yapan = p.muhabirId ?? p.hazirlayanId;
    yeni = paketOnerisiIzi(yeni, ben, p, "hazir");
    kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "ozelPaketTeslim", paketId: id, ozelId: p.ozelId, veri: ben.id === yapan || !yapan ? { sahip: "planlama" } : { kime: yapan } }));
    return true;
  }
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "tamamlandi", paketId: id, planId: p.planId, veri: muhabirKendisi ? { sahip: "planlama" } : { ...(p.muhabirId ? { kime: p.muhabirId } : {}) } }));
  return true;
};

/*
 * Paketin sonucu: muhabir "yapıldı" ya da sebebiyle "yapılmadı" der, yetkili
 * onaylar ya da geri çevirir. Yetkilinin kendi işareti onay beklemez.
 * Onaylanan yapıldı paketi kapatır (muhabirin teslimi işaretin anı, ölçüme
 * girer), yapılmadı paketi sebebiyle
 * iptal eder (Yapılmayan paketler). Geri çevrilen işaret silinir, paket
 * yeniden muhabirin işlerinde.
 */
const isaretUygula = (d: Durum, ben: Kisi, p: Paket, kabul: boolean): Durum => {
  const i = p.isaret;
  if (!i || p.durum !== "onaylandi") return d;
  const z = simdi();
  const yeni = paketGuncelle(d, p.id, (x) => {
    const { isaret: _, ...y } = x;
    if (!kabul) return { ...y, guncelleme: z };
    if (i.tur === "yapilmadi") return { ...y, durum: "iptal", adim: undefined, yapilmadi: { sebep: i.sebep ?? "", zaman: i.zaman, kisiId: i.kisiId, onaylayan: ben.id, ...(i.neden && { neden: i.neden }), ...(i.neden === "ertelendi" && i.ertelemeGunu && { ertelemeGunu: i.ertelemeGunu }) }, guncelleme: z };
    // Kullanıcı kararı: "Yapıldı"nın onayı paketin masrafını da onaylar (ayrı onay yok).
    return kunyeYaz(
      { ...y, durum: "tamamlandi", adim: undefined, guncelleme: z, ...(i.kisiId === x.muhabirId && !x.muhabirTeslimi ? { muhabirTeslimi: i.zaman } : {}), ...(x.masraflar?.length && !x.masrafOnayi && { masrafOnayi: { kisiId: ben.id, zaman: z } }) },
      "onaylayan",
      ben.id,
      z,
    );
  });
  return hareketYaz(yeni, { kisiId: ben.id, tip: kabul ? "paketIsaretOnaylandi" : "paketIsaretGeriCevrildi", paketId: p.id, planId: p.planId, veri: { tur: i.tur, ...(p.muhabirId && { kime: p.muhabirId }) } });
};

/* --- Ek masraflar: muhabir girer, onay "Yapıldı"nın onayıyla (isaretUygula) ya da üretimden biten pakette ayrıca --- */

export const masrafEkle = (ben: Kisi, id: string, girdi: { tur: Masraf["tur"]; tutar: number; para: string; aciklama?: string; gunluk?: number; gun?: number }) => {
  const g = gunlukUygula(girdi);
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !masrafGirebilir(ben, p) || !(g.tutar > 0) || !g.para.trim() || (g.tur === "diger" && !g.aciklama?.trim())) return false;
  const m: Masraf = { id: kimlik("ms"), tur: g.tur, tutar: Math.round(g.tutar * 100) / 100, para: g.para.trim(), ...(g.aciklama?.trim() && { aciklama: g.aciklama.trim() }), ...(g.gunluk && { gunluk: g.gunluk, gun: g.gun }), kisiId: ben.id, zaman: simdi() };
  kaydet(paketGuncelle(d, id, (x) => ({ ...x, masraflar: [...(x.masraflar ?? []), m], guncelleme: simdi() })));
  return true;
};

export const masrafSil = (ben: Kisi, id: string, masrafId: string) => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !masrafGirebilir(ben, p) || !p.masraflar?.some((m) => m.id === masrafId)) return false;
  kaydet(paketGuncelle(d, id, (x) => ({ ...x, masraflar: x.masraflar!.filter((m) => m.id !== masrafId), guncelleme: simdi() })));
  return true;
};

export const masrafOnayla = (ben: Kisi, id: string) => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !masrafOnaylayabilir(ben, p)) return false;
  kaydet(paketGuncelle(d, id, (x) => ({ ...x, masrafOnayi: { kisiId: ben.id, zaman: simdi() }, guncelleme: simdi() })));
  return true;
};

export const paketIsaretle = (ben: Kisi, id: string, tur: "yapildi" | "yapilmadi", sebep = "", neden?: YapilmamaNedeni, ertelemeGunu?: string) => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !paketIsaretleyebilir(ben, p, d) || (tur === "yapilmadi" && !sebep.trim())) return false;
  // Ertelemede yeni gün yarından sonra olmalı (bugüne ertelenen iş ertelenmiş değil).
  if (neden === "ertelendi" && (!ertelemeGunu || ertelemeGunu <= bugun())) return false;
  const isaret = { tur, zaman: simdi(), kisiId: ben.id, ...(tur === "yapilmadi" && { sebep: sebep.trim(), ...(neden && { neden }), ...(neden === "ertelendi" && { ertelemeGunu }) }) };
  let yeni = paketGuncelle(d, id, (x) => ({ ...x, isaret, guncelleme: simdi() }));
  // Onay bekleyen işaret onaylayabilecek kişilere gidiyor: yetki Planlama dışından birine de verilmiş olabilir.
  // Masanın takibindeki paketin sonucu masaya da (işini takip ediyor).
  const onaylayanlar = d.kisiler.filter((k) => k.id !== ben.id && paketIsaretOnaylayabilir(k)).map((k) => k.id);
  const sahip = [...(onaylayanlar.length ? [] : ["planlama"]), ...(p.masaTakibi ? [p.masaTakibi] : [])].join(",");
  yeni = hareketYaz(yeni, { kisiId: ben.id, tip: "paketIsaretlendi", paketId: id, planId: p.planId, veri: { tur, ...(onaylayanlar.length && { kime: onaylayanlar.join(",") }), ...(sahip && { sahip }) } });
  const hemen = paketIsaretOnaylayabilir(ben, p);
  if (hemen) yeni = isaretUygula(yeni, ben, paketBul(yeni, id)!, true);
  kaydet(yeni);
  if (hemen) ertelemeyiUygula(ben, id);
  return true;
};

/*
 * Sistemin açılış işi: sonucu onaylanıp kapanmış ama yeniden açık görünen paket (kullanıcı: geçmişte
 * "yapılmadı" bildirilip onaylanmış, sayfa yine "Yapıldı / Yapılmadı" soruyordu). Kalemi yeniden
 * aktarılınca paket taze haliyle ezilmişti (kalemPaketiAc artık ezmiyor) ya da eski haliyle yazılmıştı.
 * Paketin son hareketi işaretin onayıysa ve paket onaylı, işaretsizse onay yeniden uygulanır; sonrasında
 * pakete bir şey olduysa (bilerek yeniden açıldı) dokunulmaz. Yapılmadının sebebi hareketlerde yok, boş kalır.
 */
export const kapanmisPaketleriOnar = (): boolean => {
  let d = getir();
  const once = d;
  const sonHareket = new Map<string, Hareket>();
  for (const h of d.hareketler) if (h.paketId && (!sonHareket.has(h.paketId) || h.zaman > sonHareket.get(h.paketId)!.zaman)) sonHareket.set(h.paketId, h);
  for (const p of d.paketler) {
    if (p.durum !== "onaylandi" || p.isaret) continue;
    const h = sonHareket.get(p.id);
    if (h?.tip !== "paketIsaretOnaylandi" || (h.veri?.tur !== "yapildi" && h.veri?.tur !== "yapilmadi")) continue;
    const isaretleyen = d.hareketler.find((x) => x.paketId === p.id && x.tip === "paketIsaretlendi" && x.zaman <= h.zaman)?.kisiId ?? h.kisiId;
    d = paketGuncelle(d, p.id, (x) =>
      h.veri!.tur === "yapilmadi"
        ? { ...x, durum: "iptal" as const, adim: undefined, yapilmadi: { sebep: "", zaman: h.zaman, kisiId: isaretleyen, onaylayan: h.kisiId } }
        : { ...x, durum: "tamamlandi" as const, adim: undefined },
    );
  }
  if (d === once) return false;
  kaydet(d);
  return true;
};

/*
 * Kapanmış "yapılmadı"nın türü sonradan düzelir (haber düştü / muhabir
 * yapamadı): muhabir raporu yalnız muhabirden kaynaklananı sayıyor, yanlış
 * tür muhabiri haksız gösterirdi. Onay yetkilisi değiştirir; paket kapalı kalır.
 */
export const yapilmamaNedeni = (ben: Kisi, id: string, neden: YapilmamaNedeni) => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p?.yapilmadi || p.durum !== "iptal" || !paketIsaretOnaylayabilir(ben, p) || p.yapilmadi.neden === neden) return false;
  kaydet(paketGuncelle(d, id, (x) => ({ ...x, yapilmadi: { ...x.yapilmadi!, neden }, guncelleme: simdi() })));
  return true;
};

export const paketIsaretKarar = (ben: Kisi, id: string, kabul: boolean) => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p?.isaret || p.durum !== "onaylandi" || !paketIsaretOnaylayabilir(ben, p)) return false;
  kaydet(isaretUygula(d, ben, p, kabul));
  if (kabul) ertelemeyiUygula(ben, id);
  return true;
};

/*
 * "Ertelendi" onaylanınca (kullanıcı: olay ertesi güne kaldı, haber önerisiyle yeni güne aktarılabilsin):
 * paket kapandı; öneri yeni günün önerisi olur (`hedefTarih`) ve plandaki tek kaydı bu paketse
 * "plana eklendi"den çıkar. Yeni günün Next Day planı açıksa öneri aynı dosyayla oraya yeni paketle
 * girer (`oneriPlanaEkle`: yetki ve kurallar onun); açık değilse öneri o günü bekler, plan
 * açılınca önerilerde. Öneri eski planda gelişme ya da canlıyla da duruyorsa yeni plana girmez
 * (önce oradan çıkarılmalı); öneri bekler.
 */
const ertelemeyiUygula = (ben: Kisi, paketId: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  const gun = p?.yapilmadi?.neden === "ertelendi" ? p.yapilmadi.ertelemeGunu : undefined;
  const o = p?.oneriId ? oneriBul(d, p.oneriId) : undefined;
  if (!p || !gun || !o) return;
  const dosya = p.planId && p.planBaslikId ? planBul(d, p.planId)?.basliklar.find((b) => b.id === p.planBaslikId)?.baslikId : undefined;
  d = { ...d, oneriler: d.oneriler.map((x) => (x.id === o.id ? oneriPlanaGore(d, { ...x, hedefTarih: gun }) : x)) };
  kaydet(d);
  const plan = d.planlar.find((x) => x.tarih === gun && x.durum !== "devralindi");
  if (plan) oneriPlanaEkle(ben, o.id, { planId: plan.id, ...(dosya ? { baslikId: dosya } : { yeniBaslik: o.haberBasligi }), paketOlustur: true, muhabirId: p.muhabirId });
};

/*
 * Programlar'ın programları (programMasasi.ts): aç, düzenle, kaldır (pasif;
 * aktarılmış içerik izini korur). Ad Arapça ve en az bir yayın günü zorunlu.
 */
export const programKaydet = (ben: Kisi, g: { id?: string; ad: string; saat?: string; sure?: number; gunler: number[] }): string | null => {
  if (!programDuzenler(ben) || !g.ad.trim() || !g.gunler.length) return null;
  const d = getir();
  const gunler = [...new Set(g.gunler.filter((x) => x >= 0 && x <= 6))].sort();
  const alanlar = { ad: g.ad.trim(), saat: g.saat || undefined, sure: g.sure && g.sure > 0 ? Math.round(g.sure) : undefined, gunler };
  const liste = d.programlar ?? [];
  if (g.id) {
    if (!liste.some((p) => p.id === g.id)) return null;
    kaydet({ ...d, programlar: liste.map((p) => (p.id === g.id ? { ...p, ...alanlar } : p)) });
    return g.id;
  }
  const id = kimlik("prg");
  kaydet({ ...d, programlar: [...liste, { id, ...alanlar, olusturan: ben.id, olusturma: simdi() }] });
  return id;
};

export const programKaldir = (ben: Kisi, id: string) => {
  const d = getir();
  if (!programDuzenler(ben) || !d.programlar?.some((p) => p.id === id)) return false;
  kaydet({ ...d, programlar: d.programlar.map((p) => (p.id === id ? { ...p, pasif: true } : p)) });
  return true;
};

/* İçeriği programın bir bölümüne aktarır ya da (programId boş) bölümden çıkarır. Bölüm programın yayın günlerinden biri olmalı. */
/*
 * Görevlendirme postasında programı seçmek (kullanıcı: masa "Program" yapılmış, metin programın ama CC'de
 * programın adresi yok; adresler program başına, program belli değildi). Seçim öneriye yazılır, bir dahakine
 * sorulmaz; postanın CC'si, konusu ve metni o programdan (takdir.ts → postaProgrami). Yetki öneriyi düzenleyen.
 */
export const oneriProgramiSec = (ben: Kisi, oneriId: string, programId: string) => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  if (!o || !oneriDuzenleyebilir(ben, o, d) || !(d.programlar ?? []).some((p) => p.id === programId)) return false;
  if (o.programId === programId) return true;
  kaydet(hareketYaz({ ...d, oneriler: d.oneriler.map((x) => (x.id === oneriId ? { ...x, programId } : x)) }, { kisiId: ben.id, tip: "oneriDuzenlendi", oneriId, veri: { onceki: o.haberBasligi } }));
  return true;
};

/* Önerisiz Weekly/Stok kaleminde postanın programı (oneriProgramiSec'in kalem karşılığı). */
export const kalemProgramiSec = (ben: Kisi, haftaId: string, kalemId: string, programId: string) => {
  const d = getir();
  const h = haftaBul(d, haftaId);
  if (!h || !haftalikDuzenler(ben, h) || !h.kalemler.some((k) => k.id === kalemId) || !(d.programlar ?? []).some((p) => p.id === programId)) return false;
  kaydet(kalemGuncelle(d, haftaId, kalemId, (k) => ({ ...k, programId })));
  return true;
};

export const icerikProgramaAktar = (ben: Kisi, paketId: string, programId: string | null, tarih?: string) => {
  const d = getir();
  const p = paketBul(d, paketId);
  if (!p || !icerikAktarabilir(ben, p)) return false;
  if (!programId) {
    if (!p.programBolumu) return false;
    const { programBolumu: _, ...y } = p;
    kaydet(paketGuncelle(d, paketId, () => ({ ...y, guncelleme: simdi() })));
    return true;
  }
  const prg = d.programlar?.find((x) => x.id === programId && !x.pasif);
  if (!prg || !tarih || !programGunuMu(prg, tarih)) return false;
  const yeni = paketGuncelle(d, paketId, (x) => ({ ...x, programBolumu: { programId, tarih }, guncelleme: simdi() }));
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "programaAktarildi", paketId, veri: { program: prg.ad, tarih, sahip: "program" } }));
  return true;
};

/*
 * Masanın takibinden önce görevlendirilmiş paket (ilk deneme): masanın
 * "Uygundur" dediği öneriden doğan plansız görev masanın takibine geçer,
 * stoktan çıkar. Sistemin açılış işi; ikinci kez değişiklik yok.
 */
/*
 * Geri alma görev paketini almadan önce (bu düzeltmeden önce) aşaması geri
 * alınmış öneri: karar aşamasında ama plansız görev paketi canlı; öneri
 * görevli sayılıyor, yeniden görevlendirilemiyordu. Sistemin açılış işi:
 * önerinin son hareketi aşamayı geri almaksa ve paket başlamamışsa paketi geri
 * alır; başlamışsa öneriyi paketine göre "plana eklendi"ye döndürür.
 */
export const geriAlinanGorevleriTemizle = (): number => {
  let d = getir();
  let n = 0;
  for (const o of d.oneriler) {
    if (!SORULABILIR_DURUM.includes(o.durum)) continue;
    const p = d.paketler.find((x) => x.oneriId === o.id && !x.planId && !!x.gorev && x.durum !== "iptal");
    if (!p) continue;
    // Görev verildikten sonra herhangi bir an geri alındıysa. Yalnız son harekete bakılıyordu:
    // geri almadan sonra muhabir yazışmaya yazınca son hareket mesaj oluyor, paket canlı kalıyordu (kullanıcı).
    const gorevAni = p.gorev!.zaman;
    if (!d.hareketler.some((h) => h.oneriId === o.id && h.tip === "oneriAsamayaDondu" && h.zaman > gorevAni)) continue;
    if (!p.isaret && paketPlandanKaldirilir(p)) d = gorevPaketiniIptal(d, SISTEM, p);
    else d = { ...d, oneriler: d.oneriler.map((x) => (x.id === o.id ? { ...x, durum: "planaEklendi" as const } : x)) };
    n++;
  }
  if (n) kaydet(d);
  return n;
};

export const masaGorevleriniTakibeAl = (): number => {
  const d = getir();
  const hedef = new Map<string, BirimId>();
  for (const p of d.paketler) {
    if (p.masaTakibi || p.haberMerkezine || !p.gorev || p.planId || p.ozelId) continue;
    // Masanın "Uygundur" dediği öneriden ya da masanın görev talebinden doğan görev.
    const birim = (p.oneriId && kabulSoru(d, p.oneriId)?.birim) || p.gorevTalebi?.birim;
    if (birim && (SORU_MASALARI as readonly string[]).includes(birim)) hedef.set(p.id, birim);
  }
  if (!hedef.size) return 0;
  kaydet({
    ...d,
    paketler: d.paketler.map((p) => {
      const b = hedef.get(p.id);
      if (!b) return p;
      const { stok: _s, ...y } = p;
      return { ...y, masaTakibi: b };
    }),
  });
  return hedef.size;
};

/*
 * Yayına hazırlık (kullanıcı): teslim alınmış paketin iç işi; Media Manager, montaj, seslendirme ve iNews
 * ayrı ayrı tutulmaz, işi bitiren "Yayına hazır" der. Newsdesk, Planlama ve tam yönetici.
 */
export const yayinaHazirIsaretle = (ben: Kisi, paketId: string) => {
  const d = getir();
  const p = paketBul(d, paketId);
  if (!p || !p.hazirlaniyor || p.durum !== "tamamlandi" || !yayinHazirligiYapabilir(ben)) return false;
  const z = simdi();
  const y = paketGuncelle(d, paketId, ({ hazirlaniyor: _h, ...x }) => ({ ...x, yayinaHazir: { kisiId: ben.id, zaman: z }, guncelleme: z }));
  kaydet(hareketYaz(y, { kisiId: ben.id, tip: "yayinaHazir", paketId, planId: p.planId }));
  return true;
};

/*
 * Teslimden sonra teknik sorunla iade (kullanıcı: Media Manager videoda sorun bulunca muhabirden düzeltme
 * istenebilsin; Media Manager sistemde değil, iadeyi Newsdesk yapar). Yalnız yayına hazırlanırken; paket
 * muhabirin metin durağına döner, yeniden teslim video kontrolünden geçer. Performansa girmez (düzeltme
 * sayısı artmaz). Ödemesi kapanmış aydaysa iş o ayda sayılı kalır (`kapanmisTeslim`), ikinci kez sayılmaz.
 */
export const teknikIade = (ben: Kisi, paketId: string, neden: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || !p.hazirlaniyor || p.durum !== "tamamlandi" || !p.uretim || !teknikIadeEdebilir(ben) || !neden.trim()) return false;
  const duraklar = uretimAkisi(p.uretim).duraklar.map((x) => x.id);
  const adim = duraklar.includes("metin") ? "metin" : duraklar[0];
  if (!adim) return false;
  const is = p.muhabirId ? muhabirIsleri(d, p.muhabirId).find((x) => x.kaynak === "paket" && x.id === p.id) : undefined;
  const kapali = is && p.muhabirId && kapanisBul(d, muhasebeAyi(is.tarih), p.muhabirId)?.onay ? is.tarih : undefined;
  const z = simdi();
  d = paketGuncelle(d, paketId, ({ hazirlaniyor: _h, ...x }) => ({
    ...x,
    durum: "uretimde",
    adim,
    videoIade: neden.trim(),
    teknikIadeler: [...(x.teknikIadeler ?? []), { kisiId: ben.id, zaman: z, neden: neden.trim() }],
    ...(kapali && !x.kapanmisTeslim ? { kapanmisTeslim: kapali } : {}),
    guncelleme: z,
  }));
  const yazildi = kaydet(hareketYaz(d, { kisiId: ben.id, tip: "teknikIade", paketId, planId: p.planId, veri: { gerekce: neden.trim(), adim, sahip: "muhabir" } }));
  if (yazildi) muhabireTelefon(p, "videoIade");
  return true;
};

/*
 * Eski yolun yükleme ve yayın kararı durağında bekleyen paket (kullanıcı: üretim teslimle biter):
 * sistemin açılış işi bir kez tamamlar, yayına hazırlanıyor olarak bırakır.
 */
export const yuklemeDuraklariniKapat = (): number => {
  let d = getir();
  const l = d.paketler.filter((p) => p.durum === "uretimde" && p.uretim && (p.adim === "inews" || p.adim === "yayin"));
  if (!l.length) return 0;
  const z = simdi();
  for (const p of l) d = paketGuncelle(d, p.id, (x) => ({ ...x, durum: "tamamlandi", adim: undefined, hazirlaniyor: true, guncelleme: z }));
  kaydet(d);
  return l.length;
};

/*
 * Görev durağında bekleyen, görevi zaten verilmiş paket (kullanıcı: kabul edilmiş
 * paket üretime başlatınca görevlendirmede kalıyordu): sistemin açılış işi onu
 * metin durağına geçirir, sıra muhabire geçer (hareket muhabire düşer).
 */
export const gorevDuragindaKalanlariGecir = (): number => {
  let d = getir();
  const l = d.paketler.filter((p) => p.durum === "uretimde" && p.akis?.id === "balon" && p.uretim && p.adim === "newsdesk" && gorevVerilmis(p));
  if (!l.length) return 0;
  const z = simdi();
  for (const p of l) {
    const adim = ilkDurak(p.uretim!, p);
    if (adim === "newsdesk") continue;
    d = paketGuncelle(d, p.id, (x) => ({ ...x, adim, gorevZamani: x.gorevZamani ?? z, guncelleme: z }));
    const y = paketBul(d, p.id)!;
    d = hareketYaz(d, { kisiId: SISTEM, tip: "uretimeAlindi", paketId: p.id, planId: p.planId, veri: { adim, sahip: paketSahibi(y) ?? "" } });
  }
  kaydet(d);
  return l.length;
};

/*
 * Muhabirin teklife dönüşü (kullanıcı: "tamamdır" demenin yolu yoktu). Durum değişmez,
 * karar Planlama'da kalır; gönderen (yoksa Planlama birimi) zilden haberdar olur.
 */
export const teklifiKabulEt = (ben: Kisi, oneriId: string): boolean => {
  let d = getir();
  const o = oneriBul(d, oneriId);
  if (!o || !teklifKabulEdebilir(ben, o)) return false;
  d = { ...d, oneriler: d.oneriler.map((x) => (x.id === o.id ? { ...x, teklifKabul: simdi() } : x)) };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "teklifKabulEdildi", oneriId: o.id, veri: o.giren && o.giren !== ben.id ? { kime: o.giren } : { sahip: "planlama" } }));
  return true;
};

/*
 * Onaylı paketi başka muhabire verme (yetki "baskaMuhabire"): paket yeni
 * muhabire planlamacının teklifi olarak gider ve teklif akışına girer;
 * eski paket iptal, `devredildi` iziyle eski muhabirin geçmişinde kalır.
 * Haber planda (önerinin gelişmesi) yerinde.
 */
export const paketBaskaMuhabireVer = (ben: Kisi, paketId: string, muhabirId: string): string | null => {
  let d = getir();
  const p = paketBul(d, paketId);
  const m = kisiBul(d, muhabirId);
  if (!p || !baskaMuhabireVerebilir(ben, p) || !m || m.pasif || m.id === p.muhabirId || m.birim !== "muhabir") return null;
  const asil = oneriBul(d, p.oneriId);
  const plan = planBul(d, p.planId);
  const z = simdi();
  const id = kimlik("o");
  const teklif: Oneri = {
    id,
    muhabirId: m.id,
    giren: ben.id,
    yon: "muhabire",
    ulke: sehirUlkesi(m.sehir, d),
    haberBasligi: asil?.haberBasligi ?? p.baslik,
    gelisme: p.aciklama || asil?.gelisme || p.baslik,
    paketBasligi: p.baslik,
    tur: p.tur,
    ...(p.bicim && { bicim: p.bicim }),
    sahaGerekli: p.sahaGerekli,
    zaman: z,
    kanal: "sistem",
    ...((plan?.tarih ?? asil?.hedefTarih) && { hedefTarih: plan?.tarih ?? asil?.hedefTarih }),
    durum: "teklif",
    kaynakPaketId: p.id,
  };
  d = paketGuncelle(d, p.id, (x) => ({ ...x, durum: "iptal", adim: undefined, devredildi: { muhabirId: m.id, oneriId: id, zaman: z, kisiId: ben.id }, guncelleme: z }));
  d = { ...d, oneriler: [teklif, ...d.oneriler] };
  d = hareketYaz(d, { kisiId: ben.id, tip: "paketBaskaMuhabire", paketId: p.id, planId: p.planId, veri: { kime: p.muhabirId! } });
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "oneriMuhabireGonderildi", oneriId: id, veri: { kime: m.id, muhabir: m.id } }));
  return id;
};

/*
 * Sistemin açılış işi: öneriye çevrilmeyen takip son gelişmesinden iki gün
 * sonra izleriyle siliniyor (kurum kararı; arşive düşmüyor).
 */
export const eskiTakipleriSil = (): number => {
  const d = getir();
  const b = bugun();
  const eski = d.oneriler.filter((o) => o.durum === "takip" && !o.arsiv && gunEkle(oneriSonGunu(o), TAKIP_SILME_GUNU) < b).map((o) => o.id);
  // Öneriye dönüşmüş takip: gelişme satırları öneriye geçer, takip izleriyle gider.
  const cevrilen = new Map<string, Oneri>();
  for (const o of d.oneriler) {
    const hedef = takibinOnerisi(d, o);
    if (hedef && !eski.includes(o.id)) cevrilen.set(o.id, hedef);
  }
  const idler = [...eski, ...cevrilen.keys()];
  if (!idler.length) return 0;
  const satirlar = new Map<string, NonNullable<Oneri["satirlar"]>>();
  for (const [tid, h] of cevrilen) {
    const t = d.oneriler.find((o) => o.id === tid);
    if (t?.satirlar?.length) satirlar.set(h.id, [...(satirlar.get(h.id) ?? h.satirlar ?? []), ...t.satirlar].sort((x, y) => x.zaman.localeCompare(y.zaman)));
  }
  const katilmis = satirlar.size ? { ...d, oneriler: d.oneriler.map((o) => (satirlar.has(o.id) ? { ...o, satirlar: satirlar.get(o.id) } : o)) } : d;
  kaydet(temizle(katilmis, { turler: ["oneriler"], idler }).yeni);
  return idler.length;
};

/*
 * Sistemin açılış işi: eski düzende öneri kalmasın. Ayarlar'daki geçişle
 * aynı kural; eski biçimde bir şey yoksa hiçbir şey yazmaz.
 */
export const eskiOnerileriCevir = (): number => {
  const d = getir();
  const n = gecisOnizlemesi(d).toplam;
  if (!n) return 0;
  const yeni = gecisUygula(d, SISTEM, simdi());
  kaydet(hareketYaz({ ...yeni, oneriler: yeni.oneriler.map((o) => oneriPlanaGore(yeni, o)) }, { kisiId: SISTEM, tip: "gecisUygulandi", veri: { sayi: String(n) } }));
  return n;
};

/** Günün notunun sayım başlangıcı (tam yönetici); boş tarih kaldırır. */
/*
 * Görsellerin Drive'a yazıldığı Apps Script adresi (gorsel.ts); yalnız tam yönetici, yalnız Google'ın
 * adresi. Eşitlenmemiş kayıtta kaydet yazmıyor: "kaydedildi" denip adres yazılmıyordu, muhabirde
 * "Görsel ekle" hiç çıkmıyordu.
 */
/* Okuma hızı (okumaSuresi.ts): tam yönetici; makul aralık dışı yazılmaz, boş varsayılana döner. */
export const okumaHiziKaydet = (ben: Kisi, hiz: number | null): boolean => {
  if (!ben.hesapYoneticisi || ben.pasif) return false;
  if (hiz !== null && !(hiz >= 60 && hiz <= 400)) return false;
  return kaydet({ ...getir(), okumaHizi: hiz === null ? undefined : Math.round(hiz) });
};

export const gorselAdresiKaydet = (ben: Kisi, adres: string): "tamam" | "hatali" | "yazilmadi" => {
  if (!ben.hesapYoneticisi) return "yazilmadi";
  const a = adres.trim();
  if (a && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(a)) return "hatali";
  return kaydet({ ...getir(), gorselAdresi: a || undefined }) ? "tamam" : "yazilmadi";
};

export const sayimBaslangiciKaydet = (ben: Kisi, tarih: string) => {
  if (!ben.hesapYoneticisi) return false;
  if (tarih && !/^\d{4}-\d{2}-\d{2}$/.test(tarih)) return false;
  const d = getir();
  kaydet({ ...d, sayimBaslangici: tarih || undefined });
  return true;
};

/*
 * Onaylanmış (ya da Weekly'den onaylı gelmiş) paketin yalnız metni: Strap ve
 * açıklama. Durum, muhabir, akış ve onay olduğu gibi kalır; paket formu
 * yalnız taslakta açılıyor, onaydan sonra yazım düzeltilemiyordu.
 */
export const paketMetniDuzenlenebilir = (ben: Kisi | undefined, d: Durum, p: Paket): boolean => {
  // Stoka alınmış paket "tamamlandı" sayılıyor; yayına çıkana dek metni ve kodu düzeltilebilir (kullanıcı: stoka eklenen paket sonradan düzenlenemiyordu).
  // Hazıra girince arşive geçiyor (yayın izi); planın günü gelmeden metni yine düzeltilir.
  const yayinPlani = p.yayinlandi?.planId ? planBul(d, p.yayinlandi.planId) : undefined;
  const stokta = !!p.stok && p.durum === "tamamlandi" && (!p.yayinlandi || (!!yayinPlani && yayinPlani.tarih >= bugun()));
  // Üretim sürerken de (kullanıcı): önce ve sonra açık, arada kapalıydı; yayına çıkacak bilgi üretimde netleşiyor.
  const stokUretimde = !!p.stok && p.durum === "uretimde";
  const plan = p.planId ? planBul(d, p.planId) : undefined;
  // Özel yayın içeriği her aşamada (kullanıcı: süren ve biten içeriğin strap'i, yeri, kodu düzeltilsin); yayın günü geçince değil.
  const ozel = ozelIcerikMi(p) && ["onaylandi", "uretimde", "tamamlandi"].includes(p.durum) && (!plan || plan.tarih >= bugun());
  if (!ben || eskiOzelPaket(p) || (p.durum !== "onaylandi" && !stokta && !stokUretimde && !ozel) || !yapabilir(ben, "planDuzenle")) return false;
  return !plan || plan.durum !== "devralindi";
};

/*
 * Onaylı paketin metni ve yeri (kullanıcı: önceden belirlenmiş paketin yeri sonradan düzeltilemiyordu):
 * Strap, açıklama, kod ve çıktıdaki "YER /" (şehir ya da listede olmayan yer elle, `yer`).
 */
export const paketMetniDuzenle = (ben: Kisi, id: string, g: { baslik: string; aciklama: string; vurgu?: MetinVurgusu[]; aciklamaVurgu?: MetinVurgusu[]; slug?: string; sehir?: Sehir; yer?: string | null }): boolean => {
  const d = getir();
  const p = d.paketler.find((x) => x.id === id);
  if (!p || !g.baslik.trim() || !paketMetniDuzenlenebilir(ben, d, p)) return false;
  // Slug her zaman büyük harf (kullanıcı).
  const slug = g.slug === undefined ? p.slug : g.slug.trim().toLocaleUpperCase("en") || undefined;
  const sehir = g.sehir ?? p.sehir;
  const bicim = { vurgu: vurguYaz(p.baslik, p.vurgu, g.baslik.trim(), g.vurgu), aciklamaVurgu: vurguYaz(p.aciklama ?? "", p.aciklamaVurgu, g.aciklama, g.aciklamaVurgu) };
  // null: elle yer kalktı (şehir yazılır); undefined: değişmedi.
  const yer = g.yer === undefined ? p.yer : g.yer?.trim() || undefined;
  if (p.baslik === g.baslik.trim() && (p.aciklama ?? "") === g.aciklama && p.slug === slug && p.sehir === sehir && p.yer === yer && JSON.stringify([p.vurgu ?? [], p.aciklamaVurgu ?? []]) === JSON.stringify([bicim.vurgu ?? [], bicim.aciklamaVurgu ?? []])) return true;
  kaydet(paketGuncelle(d, id, (x) => ({ ...x, baslik: g.baslik.trim(), aciklama: g.aciklama, ...bicim, slug, sehir, yer, guncelleme: simdi() })));
  return true;
};

/* Paketin yeri her aşamada (kullanıcı: muhabirin şehri her hâlükârda elle değişsin): metin formu gibi onaya ve üretime bakmaz. */
export const paketYeriDegisir = (ben: Kisi | undefined, p: Paket): boolean =>
  !!ben && p.durum !== "iptal" && !p.inhouse && (yapabilir(ben, "planDuzenle") || yapabilir(ben, "haftalikDuzenle") || yapabilir(ben, "operasyon"));
const paketeYer = (p: Paket, yer: string): Paket => {
  const { yer: _y, ...x } = p;
  return { ...x, ...(yer && yer !== sehirAr(p.sehir) && { yer }), guncelleme: simdi() };
};
export const paketYeriYaz = (ben: Kisi, id: string, yer: string): boolean => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !paketYeriDegisir(ben, p)) return false;
  if ((paketeYer(p, yer.trim()).yer ?? "") !== (p.yer ?? "")) kaydet(paketGuncelle(d, id, (x) => paketeYer(x, yer.trim())));
  return true;
};

/*
 * Haftalıkta görevli paketin gelişmesi düzeltilir ya da satırdan çıkarılır (kullanıcı: otomatik gelsin ama üzerinde
 * düzenleme yapılabilsin). Önerinin metni muhabirindir, değişmez; onunla aynı yazılırsa düzeltme kalkar.
 */
export const gorevGelismesiYaz = (ben: Kisi, haftaId: string, paketId: string, g: { yer?: string; metin: string; vurgu?: MetinVurgusu[] } | null): boolean => {
  const d = getir();
  const h = haftaBul(d, haftaId);
  const p = paketBul(d, paketId);
  if (!h || !p || !haftalikDuzenler(ben, h)) return false;
  const metin = g?.metin.trim() ?? "";
  const vurgu = g && vurguYaz(p.haftaGelismesi?.metin ?? gorevAsilGelismesi(d, p), p.haftaGelismesi?.vurgu, metin, g.vurgu);
  const asil = !g || (metin === gorevAsilGelismesi(d, p) && !vurgu?.length);
  const yerli = g?.yer !== undefined && paketYeriDegisir(ben, p) ? paketeYer(p, g.yer.trim()) : p;
  const { haftaGelismesi: _h, ...x } = yerli;
  kaydet(paketGuncelle(d, paketId, () => ({ ...x, ...(!asil && { haftaGelismesi: { metin, ...(vurgu?.length && { vurgu }) } }), guncelleme: simdi() })));
  return true;
};

/*
 * Stok, feature ve masa paketinin teslim günü (kullanıcı: zamana bağlı
 * olmayabilir ama teslim süresi mutlaka belirlenir, takip ona göre): Stok
 * sayfasında ve paket sayfasında belirlenir ya da değişir. Saatli teslimi olan
 * pakette saat kalır, günü yenisi olur (ikisi ayrı gün göstermesin). Haber
 * muhabire, masanın takibindeyse masaya; önceki gün hareketin `kaynak`'ında.
 */
const yeniTeslimGunu = (x: Paket, tarih: string) => ({
  sonTarih: tarih,
  ...(x.teslim ? { teslim: girdidenIso(`${tarih}T${yerelGirdi(x.teslim).slice(11, 16)}`) } : {}),
});
export const paketTeslimGunu = (ben: Kisi, id: string, tarih: string): boolean => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !teslimGunuBelirleyebilir(ben, p) || !gecerliGun(tarih) || tarih < bugun()) return false;
  if (p.sonTarih === tarih) return true;
  const yd = paketGuncelle(d, id, (x) => ({
    ...x,
    ...yeniTeslimGunu(x, tarih),
    // Ertelenmiş paketin günü yeniden değişti: rozet eski günü göstermesin.
    ...(x.ertelendi && { ertelendi: { ...x.ertelendi, gun: tarih } }),
    guncelleme: simdi(),
  }));
  kaydet(
    hareketYaz(yd, {
      kisiId: ben.id,
      tip: "paketTeslimGunu",
      paketId: id,
      veri: { tarih, ...(p.sonTarih ? { kaynak: p.sonTarih } : {}), ...(p.muhabirId ? { kime: p.muhabirId } : {}), ...(p.masaTakibi ? { sahip: p.masaTakibi } : {}) },
    }),
  );
  return true;
};

/* Paketin kabulü: görev muhabire, görevlendiren kabul eden; planlamacının masa işinde görev masanın takibine. */
const paketiKabulEt = (d: Durum, ben: Kisi, p: Paket): Durum => {
  d = paketGuncelle(d, p.id, ({ planlamaciGorevi, yapimTbc: _t, ...x }) => {
    if (!planlamaciGorevi) return kunyeYaz({ ...x, durum: "onaylandi" }, "gorevlendiren", ben.id, simdi());
    // Planlamacının program/ekonomi/spor işi: şartı onaylayan görevi verir, paket masanın takibine geçer.
    const { stok: _s, ...y } = x;
    const z = simdi();
    return kunyeYaz({ ...y, durum: "onaylandi", gorev: { veren: ben.id, zaman: z }, gorevZamani: z, masaTakibi: x.tur as BirimId }, "gorevlendiren", ben.id, z);
  });
  // Şartı karşılanan işin haftalıktaki kararı da kabul olur (kullanıcı); haftalığı yazamayanın (Newsdesk) kabulü yalnız paketi değiştirir.
  if ((p.kosul || p.yapimTbc) && p.haftalikKalemId && yapabilir(ben, "haftalikDuzenle")) {
    const h = d.haftalik.find((x) => x.kalemler.some((k) => k.id === p.haftalikKalemId));
    if (h) d = kalemGuncelle(d, h.id, p.haftalikKalemId, (k) => ({ ...k, yapimTbc: undefined, ...(k.karar === "sartli" && { karar: "kabul" as const, kosul: undefined, kosulSon: undefined }) }));
  }
  if (p.planlamaciGorevi) return hareketYaz(d, { kisiId: ben.id, tip: "paketGorevVerildi", paketId: p.id, veri: { kime: p.muhabirId ?? "", muhabir: p.muhabirId ?? "", tarih: p.sonTarih ?? "", sahip: p.tur } });
  return hareketYaz(d, { kisiId: ben.id, tip: "paketOnaylandi", paketId: p.id, planId: p.planId, ...(p.yapimTbc && p.muhabirId && { veri: { kime: p.muhabirId } }) });
};

/*
 * Paketin TBC'si (kullanıcı: muhabir belli olsa da paketin yapılıp yapılmayacağı belli olmayabilir). İşaretlenince
 * kabul edilmiş paket PKG PROPOSAL'a döner, görevi duymuş muhabir kesin olmadığını duyar. Weekly'den gelen paketin
 * kalemi de aynı işareti taşır ki iki plan aynı yazsın.
 */
const kalemTbcEsitle = (d: Durum, ben: Kisi, p: Paket, tbc: boolean): Durum => {
  const h = p.haftalikKalemId && yapabilir(ben, "haftalikDuzenle") ? d.haftalik.find((x) => x.kalemler.some((k) => k.id === p.haftalikKalemId)) : undefined;
  return h ? kalemGuncelle(d, h.id, p.haftalikKalemId!, (k) => ({ ...k, yapimTbc: tbc ? (true as const) : undefined })) : d;
};
const tbcIsaretle = (d: Durum, ben: Kisi, id: string): Durum => {
  const p = paketBul(d, id)!;
  const kabullu = p.durum === "onaylandi";
  d = paketGuncelle(d, id, ({ gorevZamani: _z, gorev: _g, masaTakibi, ...x }) => ({
    ...x,
    yapimTbc: true as const,
    ...(kabullu ? { durum: "degerlendiriliyor" as const } : {}),
    // Kabulde görevi masanın takibine yeniden geçsin.
    ...(masaTakibi ? { planlamaciGorevi: true as const } : {}),
    guncelleme: simdi(),
  }));
  if (kabullu) d = hareketYaz(d, { kisiId: ben.id, tip: "paketTbcOldu", paketId: id, planId: p.planId, ...(p.muhabirId && { veri: { kime: p.muhabirId } }) });
  return kalemTbcEsitle(d, ben, p, true);
};
/* Kalkınca paket kesinleşir: planı onaylanmışsa ya da Weekly'de kabul edilmişse görev o an; değilse planın onayıyla. */
const tbcKalkti = (d: Durum, ben: Kisi, id: string): Durum => {
  const p = paketBul(d, id)!;
  d = kalemTbcEsitle(d, ben, p, false);
  const kalem = d.haftalik.flatMap((h) => h.kalemler).find((k) => k.id === p.haftalikKalemId);
  const plan = planBul(d, p.planId);
  const kesin = !p.kosul && (kalem?.karar === "kabul" || plan?.durum === "onayli" || plan?.durum === "devralindi");
  return kesin ? devirdekiPaket(paketiKabulEt(d, ben, p), ben.id, id) : paketGuncelle(d, id, (x) => ({ ...x, yapimTbc: undefined, guncelleme: simdi() }));
};
/** Paketi henüz doğmamış Weekly kaleminin TBC'si kalkar (paketi varsa paketDurum kalemi de temizler). */
export const kalemTbcKaldir = (ben: Kisi, haftaId: string, kalemId: string): boolean => {
  const d = getir();
  const h = haftaBul(d, haftaId);
  if (!h || !yapabilir(ben, "haftalikDuzenle") || !h.kalemler.some((k) => k.id === kalemId && k.yapimTbc)) return false;
  kaydet(kalemGuncelle(d, haftaId, kalemId, (k) => ({ ...k, yapimTbc: undefined })));
  return true;
};
export const paketTbcYaz = (ben: Kisi, id: string, tbc: boolean): boolean => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !!p.yapimTbc === tbc || !paketTbcDegisebilir(ben, d, p)) return false;
  kaydet(tbc ? tbcIsaretle(d, ben, id) : tbcKalkti(d, ben, id));
  return true;
};

/*
 * Günü geçen TBC paket kimse karar vermeden ortada kalmasın (kullanıcı onayladı): yapılmadı olarak kapanır, sebep
 * haberin kendisi; muhabirin performansına ve muhasebeye girmez. Plansız stok ve masa işinin günü yok, bekler.
 * Sistemin açılış işi, bildirim gitmez.
 */
export const gecenTbcPaketleriKapat = (): number => {
  let d = getir();
  const B = bugun();
  const gun = new Map(d.planlar.map((p) => [p.id, p.tarih]));
  const l = d.paketler.filter((p) => {
    const g = p.planId ? gun.get(p.planId) : p.tur === "haber" ? p.sonTarih : undefined;
    return !!p.yapimTbc && (p.durum === "taslak" || p.durum === "degerlendiriliyor") && !!g && g < B;
  });
  if (!l.length) return 0;
  const z = simdi();
  for (const p of l) d = paketGuncelle(d, p.id, (x) => ({ ...x, durum: "iptal", adim: undefined, yapilmadi: { sebep: TBC, zaman: z, kisiId: SISTEM, onaylayan: SISTEM, neden: "haber" }, guncelleme: z }));
  kaydet(d);
  return l.length;
};

export const paketDurum = (ben: Kisi, id: string, yeni: "degerlendiriliyor" | "onaylandi" | "iptal") => {
  let d = getir();
  const p = paketBul(d, id);
  // Newsdesk kendi kontrolündeki (onaylı) planda da karar verir (paketKararVerebilir).
  if (!p || !paketKararVerebilir(ben, d, p) || ["tamamlandi", "iptal"].includes(p.durum)) return false;
  if (yeni !== "iptal" && !["taslak", "degerlendiriliyor"].includes(p.durum)) return false;
  // Özel yayının içeriği yalnız özel yayından geri alınır (ozelIcerikGeriAl: yayının başlığını da toplar).
  if (yeni === "iptal" && ozelIcerikMi(p)) return false;
  if (yeni === "onaylandi") {
    d = paketiKabulEt(d, ben, p);
    // TBC paket onaylı ya da devredilmiş planda beklemiş olabilir; devirdekiler üretime.
    kaydet(p.yapimTbc ? devirdekiPaket(d, ben.id, id) : d);
    return true;
  }
  // İptalde bekleyen işaret de gidiyor: kuyrukta kalıp onaylanınca iptal paketi "tamamlandı"ya çeviriyordu.
  d = paketGuncelle(d, id, (x) => {
    const { isaret: _i, ...kalan } = x;
    return yeni === "iptal" ? { ...kalan, durum: yeni, adim: undefined } : { ...x, durum: yeni };
  });
  // Görevi duymuş muhabir (onaylı ya da üretimdeki paket) iptali de duysun.
  const duyurulur = yeni === "iptal" && !!p.muhabirId && ["onaylandi", "uretimde"].includes(p.durum);
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: yeni === "iptal" ? "paketIptal" : "paketDegerlendirmede", paketId: id, planId: p.planId, ...(duyurulur && { veri: { kime: p.muhabirId! } }) }));
  return true;
};

/*
 * Paketi iptal et (kullanıcı: bir paket herhangi bir aşamada iptal edilebilsin,
 * sebep isteğe bağlı; genel işleyişe uysun, havada kalmasın, arşive kalksın):
 * paket iptal (Paketler'in arşivi, "iptal" sonucu), bekleyen işareti silinir,
 * planların hazır paketlerinden çıkar (iptal paketi planda zaten çizilmiyor).
 * Önerinin planda başka canlı izi (gelişme, canlı, başka paket) kalmadıysa öneri
 * karar listesine dönmesin diye arşive gider. Muhabire ve masaya bildirim, sebep notta.
 */
export const paketIptalEt = (ben: Kisi, id: string, sebep = "") => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !paketIptalEdilebilir(ben, d, p)) return false;
  const s = sebep.trim();
  return surenPaketiKapat(ben, d, p, { iptal: { kisiId: ben.id, zaman: simdi(), ...(s && { sebep: s }) } }, s ? { not: s } : {});
};

const surenPaketiKapat = (ben: Kisi, d: Durum, p: Paket, iz: Pick<Paket, "iptal" | "yapilmadi">, veri: Record<string, string>) => {
  const id = p.id;
  const z = simdi();
  d = paketGuncelle(d, id, (x) => {
    const { isaret: _i, ...kalan } = x;
    return { ...kalan, durum: "iptal" as const, adim: undefined, ...iz, guncelleme: z };
  });
  if (d.planlar.some((pl) => pl.hazirPaketler.includes(id))) d = { ...d, planlar: d.planlar.map((pl) => (pl.hazirPaketler.includes(id) ? { ...pl, hazirPaketler: pl.hazirPaketler.filter((x) => x !== id) } : pl)) };
  const o = p.oneriId ? oneriBul(d, p.oneriId) : undefined;
  if (o && o.durum === "planaEklendi") {
    const yeni = oneriPlanaGore(d, o);
    const sonu = yeni.durum === "planaEklendi" ? yeni : { ...yeni, arsiv: o.arsiv ?? { zaman: z, kisiId: ben.id } };
    if (sonu !== o) d = { ...d, oneriler: d.oneriler.map((x) => (x.id === o.id ? sonu : x)) };
  }
  const kime = p.muhabirId && !p.muhabirTbc ? p.muhabirId : "";
  kaydet(
    hareketYaz(d, {
      kisiId: ben.id,
      tip: "paketIptal",
      paketId: id,
      planId: p.planId,
      veri: { ...(kime && { kime }), ...(p.masaTakibi && { sahip: p.masaTakibi }), ...veri },
    }),
  );
  return true;
};

/*
 * Üretimdeki paketin yapılmadığı (kullanıcı: "yapılmadı, ertelendi vesaire işaretleyebiliyor muyum"). Haber düştü ve
 * muhabir yapamadı paketi iptaldeki gibi kapatır, ama "yapılmadı" iziyle: muhabir raporu türüne bakar. Ertelenen paket
 * kapanmaz: üretimde gelen metin ve notlar yeni günde de geçerli; onaylı paketteki gibi yeni paket açılsa kaybolurdu.
 */
export const uretimdekiPaketSonucu = (ben: Kisi, id: string, neden: YapilmamaNedeni, sebep = "", gun?: string) => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !uretimdeYapilmadiDiyebilir(ben, d, p)) return false;
  const s = sebep.trim();
  const z = simdi();
  if (neden !== "ertelendi")
    return surenPaketiKapat(ben, d, p, { yapilmadi: { sebep: s, zaman: z, kisiId: ben.id, onaylayan: ben.id, neden } }, { yapilmadi: neden, ...(s && { not: s }) });
  if (!uretimdeErteleyebilir(ben, d, p) || !gun || !gecerliGun(gun) || gun <= bugun()) return false;
  const yeni = paketGuncelle(d, id, (x) => ({ ...x, ...yeniTeslimGunu(x, gun), ertelendi: { gun, kisiId: ben.id, zaman: z, ...(s && { sebep: s }) }, guncelleme: z }));
  const kime = p.muhabirId && !p.muhabirTbc ? p.muhabirId : "";
  kaydet(
    hareketYaz(yeni, {
      kisiId: ben.id,
      tip: "paketTeslimGunu",
      paketId: id,
      planId: p.planId,
      veri: { tarih: gun, ertelendi: "1", ...(s && { not: s }), ...(kime && { kime }), ...(p.masaTakibi && { sahip: p.masaTakibi }) },
    }),
  );
  return true;
};

/*
 * Toplantıda paket başına ret: paket iptal olur ama silinmez, "reddedildi"
 * işaretiyle kalır (Reddedilen paketler listesi, muhabirin sayfası).
 * Haber planda paketsiz kalır; önerinin gelişmesi yerinde. Muhabire bildirim.
 */
export const paketReddet = (ben: Kisi, id: string) => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || p.ozelId || !paketKararVerebilir(ben, d, p) || !["taslak", "degerlendiriliyor"].includes(p.durum)) return false;
  const yeni = paketGuncelle(d, id, (x) => ({ ...x, durum: "iptal", adim: undefined, reddedildi: { zaman: simdi(), kisiId: ben.id }, guncelleme: simdi() }));
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "paketReddedildi", paketId: id, planId: p.planId, oneriId: p.oneriId, ...(p.muhabirId && { veri: { kime: p.muhabirId } }) }));
  return true;
};

/*
 * Muhabir atama (kullanıcı: Newsdesk'e gelen paketin muhabirini Newsdesk de
 * atasın). TBC işareti kalkar, şehir yeni muhabirinki, künyede görevlendiren
 * atayan. Yeni muhabire görev, önceki muhabire işin alındığı bildirilir.
 */
export const paketMuhabirAta = (ben: Kisi, id: string, muhabirId: string) => {
  let d = getir();
  const p = paketBul(d, id);
  const m = kisiBul(d, muhabirId);
  if (!p || !m || m.pasif || p.muhabirId === muhabirId || !paketMuhabirAtayabilir(ben, d, p)) return false;
  const eski = p.muhabirTbc ? undefined : p.muhabirId;
  d = paketGuncelle(d, id, (x) => {
    const { muhabirTbc: _t, muhabirAdi: _a, ...kalan } = x;
    const y = { ...kalan, muhabirId, ...(m.sehir && { sehir: m.sehir }), guncelleme: simdi() };
    // Görevi alan muhabirin işi: görevlendiren o an atayan (yalnız görevi verilmiş pakette).
    return ["onaylandi", "uretimde"].includes(x.durum) ? kunyeYaz(y, "gorevlendiren", ben.id, simdi()) : y;
  });
  const gorevli = ["onaylandi", "uretimde"].includes(p.durum);
  d = hareketYaz(d, { kisiId: ben.id, tip: "paketMuhabirAtandi", paketId: id, planId: p.planId, veri: { ...(gorevli && { kime: muhabirId }), muhabir: muhabirId, ...(eski && { eski }) } });
  if (eski && gorevli) d = hareketYaz(d, { kisiId: ben.id, tip: "paketMuhabirdenAlindi", paketId: id, planId: p.planId, veri: { kime: eski, muhabir: muhabirId } });
  kaydet(d);
  return true;
};

/*
 * Listede olmayan muhabiri elle yazma (kullanıcı): kişi kaydı olmadığı için görev ve bildirim gitmez,
 * önceki muhabirden iş alınır; TBC kalkar.
 */
export const paketMuhabirElle = (ben: Kisi, id: string, adi: string) => {
  let d = getir();
  const p = paketBul(d, id);
  const ad = adi.trim();
  if (!p || !ad || (!p.muhabirId && p.muhabirAdi === ad) || !paketMuhabirAtayabilir(ben, d, p)) return false;
  const eski = p.muhabirTbc ? undefined : p.muhabirId;
  d = paketGuncelle(d, id, (x) => {
    const { muhabirTbc: _t, muhabirId: _m, ...kalan } = x;
    return { ...kalan, muhabirAdi: ad, guncelleme: simdi() };
  });
  d = hareketYaz(d, { kisiId: ben.id, tip: "paketMuhabirAtandi", paketId: id, planId: p.planId, veri: { ad, ...(eski && { eski }) } });
  if (eski && ["onaylandi", "uretimde"].includes(p.durum)) d = hareketYaz(d, { kisiId: ben.id, tip: "paketMuhabirdenAlindi", paketId: id, planId: p.planId, veri: { kime: eski, ad } });
  kaydet(d);
  return true;
};

/*
 * Beklenen paketin teslim saati, GMT (kullanıcı: zaman çizgisindeki beklenen
 * şeye basıp pratikçe güncellensin). Gün teslimin günü, yoksa planın günü.
 */
export const paketTeslimSaati = (ben: Kisi, id: string, saatGmt: string) => {
  let d = getir();
  const p = paketBul(d, id);
  const saat = saatCoz(saatGmt);
  if (!p || !saat || !paketTeslimSaatiDegisebilir(ben, d, p)) return false;
  const gun = (p.teslim ? new Date(p.teslim).toISOString().slice(0, 10) : undefined) ?? planBul(d, p.planId)?.tarih;
  if (!gun) return false;
  const teslim = new Date(`${gun}T${saat}:00Z`).toISOString();
  if (teslim === p.teslim) return false;
  d = paketGuncelle(d, id, (x) => ({ ...x, teslim, guncelleme: simdi() }));
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "paketTeslimSaati", paketId: id, planId: p.planId, veri: { ad: saat, ...(p.muhabirId && !p.muhabirTbc && { kime: p.muhabirId }) } }));
  return true;
};

/*
 * Planlanan ama yayınlanmayan paket Planlama'nın stoğuna döner (kullanıcı:
 * açıkça bildirilsin): stok paketi olur, başlıktan ve bütün planların hazır
 * paketlerinden çıkar; planın kimliği tarihçe için kalır. Planlama'ya (birim)
 * ve muhabire bildirim, sebebiyle.
 */
export const paketStogaDondur = (ben: Kisi, id: string, sebep = "") => {
  let d = getir();
  const p = paketBul(d, id);
  if (!p || !paketStogaDonebilir(ben, d, p)) return false;
  const an = simdi();
  d = paketGuncelle(d, id, (x) => ({
    ...x,
    stok: true,
    planBaslikId: undefined,
    gelismeId: undefined,
    stogaDondu: { zaman: an, kisiId: ben.id, planId: p.planId!, ...(sebep.trim() && { sebep: sebep.trim() }) },
    guncelleme: an,
  }));
  d = { ...d, planlar: d.planlar.map((x) => (x.hazirPaketler.includes(id) ? { ...x, hazirPaketler: cikar(x.hazirPaketler, id) } : x)) };
  kaydet(
    hareketYaz(d, {
      kisiId: ben.id,
      tip: "paketStogaDondu",
      paketId: id,
      planId: p.planId,
      veri: { sahip: "planlama", ...(p.muhabirId && !p.muhabirTbc && { kime: p.muhabirId }), ...(sebep.trim() && { gerekce: sebep.trim() }) },
    }),
  );
  return true;
};

/*
 * Newsdesk teslim alınan paketi reddeder (kullanıcı: gerekçe şart, reddedilen
 * pakete ödeme yapılmaz; sonra ne olacağına sonra bakılacak). Paket
 * "tamamlandı"da kalır, Muhasebe saymaz (muhasebe.ts → muhabirIsleri).
 */
export const paketNewsdeskReddet = (ben: Kisi, id: string, gerekce: string) => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !gerekce.trim() || !newsdeskReddedebilir(ben, p)) return false;
  const yeni = paketGuncelle(d, id, (x) => ({ ...x, newsdeskRed: { zaman: simdi(), kisiId: ben.id, gerekce: gerekce.trim() }, guncelleme: simdi() }));
  kaydet(
    hareketYaz(yeni, {
      kisiId: ben.id,
      tip: "paketNewsdeskReddetti",
      paketId: id,
      planId: p.planId,
      veri: { sahip: "planlama", ...(p.muhabirId && { kime: p.muhabirId }), gerekce: gerekce.trim() },
    }),
  );
  return true;
};

export const newsdeskReddiGeriAl = (ben: Kisi, id: string) => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !newsdeskReddiGeriAlabilir(ben, p)) return false;
  const yeni = paketGuncelle(d, id, (x) => {
    const { newsdeskRed: _r, ...kalan } = x;
    return { ...kalan, guncelleme: simdi() };
  });
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "newsdeskReddiGeriAlindi", paketId: id, planId: p.planId, veri: { sahip: "planlama", ...(p.muhabirId && { kime: p.muhabirId }) } }));
  return true;
};

/*
 * Newsdesk'in paket görüşü (kullanıcı: nitelik puanı yerine teslim alınan
 * paketle ilgili görüş; sonra raporlanacak). Aşama notlarının kaydında,
 * kutusu "gorus": kısıtlı kişi (muhabir) okumuyor.
 */
export const GORUS_ASAMASI = "gorus";
export const newsdeskGorusEkle = (ben: Kisi, paketId: string, metin: string): boolean => {
  const d = getir();
  const p = paketBul(d, paketId);
  if (!p || !metin.trim() || !newsdeskGorusYazabilir(ben, p)) return false;
  const not: AsamaNotu = { id: kimlik("an"), paketId, asama: GORUS_ASAMASI, kisiId: ben.id, zaman: simdi(), metin: metin.trim() };
  kaydet(bahset({ ...d, asamaNotlari: [...(d.asamaNotlari ?? []), not] }, ben, metin, { yol: `#/paketler/${paketId}`, baslik: p.baslik }));
  return true;
};

/* --- Üretim balonu (uretim.ts) --- */

export interface UretimSecimi {
  sablon?: string;
  yol: UretimYolHaritasi;
  parca: UretimParcalari;
}

const yolGecerli = (y: UretimYolHaritasi) => URETIM_ASAMALARI.every((a) => typeof y[a] === "string" && !!y[a]);

/**
 * Onaylı paketin üretimi seçilen yolla başlar: yol pakete yazılır, ilk
 * durak açılır, sorumlusuna haber gider. Plansız paketin "Üretime al"ı ve
 * planlı paketin (Newsdesk sistemde olsun olmasın) üretimi aynı kapıdan.
 */
export const uretimiBaslat = (ben: Kisi, paketId: string, g: UretimSecimi) => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || p.durum !== "onaylandi" || !uretimYoluBelirleyebilir(ben, p) || !yolGecerli(g.yol)) return false;
  const uretim: UretimYolu = { ...(g.sablon && { sablon: g.sablon }), yol: { ...g.yol }, parca: { ...g.parca } };
  // Muhabiri belli paketin görevi kabulde verildi: üretim metin durağıyla başlar.
  const adim = ilkDurak(uretim, p);
  const akis = { ...akisDamgasi(p), id: "balon" };
  const yeni: Paket = { ...p, durum: "uretimde", adim, akis, uretim, ...(adim !== "newsdesk" && !p.gorevZamani && gorevVerilmis(p) ? { gorevZamani: simdi() } : {}), guncelleme: simdi() };
  d = paketGuncelle(d, paketId, () => yeni);
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "uretimeAlindi", paketId, planId: p.planId, veri: { adim, sahip: paketSahibi(yeni) ?? "" } }));
  return true;
};

/**
 * Üretimdeki paketin kalan aşamalarının yolu değişir; geçmiş aşamalar ve
 * editoryal parçalar metin durağı geçildiyse eskisi gibi kalır. Bulunduğu
 * durak artık yolda değilse iş yolda kalan bir sonraki durağa geçer.
 */
export const uretimYoluDegistir = (ben: Kisi, paketId: string, g: UretimSecimi) => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || p.durum !== "uretimde" || !p.uretim || !uretimYoluBelirleyebilir(ben, p) || !yolGecerli(g.yol)) return false;
  const gecen = gecenAsamalar(p);
  const yol = Object.fromEntries(URETIM_ASAMALARI.map((a) => [a, gecen.includes(a) ? p.uretim!.yol[a] : g.yol[a]])) as UretimYolHaritasi;
  // Parçalar metin durağı geçilince değişmez (editoryal kontrol yapıldı).
  const parca = gecen.includes("editoryal") ? p.uretim.parca : { ...g.parca };
  const uretim: UretimYolu = { ...p.uretim, ...(g.sablon && { sablon: g.sablon }), yol, parca };
  if (JSON.stringify(uretim) === JSON.stringify(p.uretim)) return true;
  const adim = yeniDurak(p, uretim);
  const yeni: Paket = adim ? { ...p, uretim, adim, guncelleme: simdi() } : { ...p, uretim, durum: "tamamlandi", adim: undefined, guncelleme: simdi() };
  d = paketGuncelle(d, paketId, () => yeni);
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "uretimYoluDegisti", paketId, planId: p.planId, veri: { adim: adim ?? "tamam", sahip: paketSahibi(yeni) ?? "" } }));
  return true;
};

/**
 * Üretimdeki paket yol bitmeden "Yapıldı": tamamlanır, onaylayan künyeye yazılır,
 * masraf da onaylanır ("Yapıldı"nın onayı gibi). Kapandığı durak yolda kalır,
 * geri alınınca paket oraya döner.
 */
export const uretimiKapat = (ben: Kisi, paketId: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || !p.uretim || !uretimiKapatabilir(ben, p)) return false;
  const z = simdi();
  d = paketGuncelle(d, paketId, (x) =>
    kunyeYaz(
      {
        ...x,
        durum: "tamamlandi",
        adim: undefined,
        uretim: { ...x.uretim!, kapandi: { adim: x.adim ?? "", kisiId: ben.id, zaman: z } },
        guncelleme: z,
        ...(x.masraflar?.length && !x.masrafOnayi && { masrafOnayi: { kisiId: ben.id, zaman: z } }),
      },
      "onaylayan",
      ben.id,
      z,
    ),
  );
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "uretimKapatildi", paketId, planId: p.planId, ...(p.oneriId && { oneriId: p.oneriId }), veri: { ...(p.muhabirId && { kime: p.muhabirId }) } }));
  return true;
};

/** Grafik ekibi gfx'i bitirdi: yükleme açılır (yükleme durağı onu bekliyordu). */
export const gfxTamamla = (ben: Kisi, paketId: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || !gfxYapabilir(ben, p)) return false;
  d = paketGuncelle(d, paketId, (x) => ({ ...x, uretim: { ...x.uretim!, gfxTamam: { kisiId: ben.id, zaman: simdi() } }, guncelleme: simdi() }));
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "gfxHazir", paketId, planId: p.planId, veri: { sahip: paketSahibi(p) ?? "" } }));
  return true;
};

/* Şablonları Planlama (paket değerlendiren) ve tam yönetici yönetir. */
export const uretimSablonuDuzenler = (k: Kisi) => !!k.hesapYoneticisi || yapabilir(k, "paketDegerlendir");

/** Yeni şablon: ilk kayıtta yerleşikler de kayda geçer (liste boşken yerleşikler gösteriliyordu). */
export const uretimSablonuKaydet = (ben: Kisi, g: UretimSecimi & { ad: string }): string | null => {
  const d = getir();
  if (!uretimSablonuDuzenler(ben) || !g.ad.trim() || !yolGecerli(g.yol)) return null;
  const s: UretimSablonu = { id: kimlik("us"), ad: g.ad.trim(), yol: { ...g.yol }, parca: { ...g.parca }, olusturan: ben.id, zaman: simdi() };
  kaydet({ ...d, uretimSablonlari: [...(d.uretimSablonlari?.length ? d.uretimSablonlari : VARSAYILAN_URETIM_SABLONLARI), s] });
  return s.id;
};

export const uretimSablonuGuncelle = (ben: Kisi, id: string, f: (s: UretimSablonu) => UretimSablonu) => {
  const d = getir();
  if (!uretimSablonuDuzenler(ben)) return false;
  const l = d.uretimSablonlari?.length ? d.uretimSablonlari : VARSAYILAN_URETIM_SABLONLARI;
  if (!l.some((s) => s.id === id)) return false;
  kaydet({ ...d, uretimSablonlari: l.map((s) => (s.id === id ? f(s) : s)) });
  return true;
};

/** Şablon silinir; onunla başlamış paketler yollarını kendi kayıtlarında taşıyor. Son şablon silinmez. */
export const uretimSablonuSil = (ben: Kisi, id: string) => {
  const d = getir();
  const l = d.uretimSablonlari?.length ? d.uretimSablonlari : VARSAYILAN_URETIM_SABLONLARI;
  if (!uretimSablonuDuzenler(ben) || l.length <= 1 || !l.some((s) => s.id === id)) return false;
  kaydet({ ...d, uretimSablonlari: l.filter((s) => s.id !== id) });
  return true;
};

/*
 * Plansız görev (kullanıcı): Planlama (ileri tarihe de) ve Newsdesk (yalnız
 * o gün) muhabire bir plana eklemeden paket görevi verir; paket stokta
 * takip edilir, muhabir "Yapıldı"yla kapatır. Ekonomi, Program, Spor aynı
 * formla talep eder; talep Planlama onaylayınca göreve döner.
 */
export interface PaketGorevGirdisi {
  muhabirId: string;
  /** Strap (Arapça). */
  baslik: string;
  aciklama: string;
  bicim?: Bicim;
  /** Görevin günü (paketin `sonTarih`'i). */
  tarih: string;
  yer?: string;
  not?: string;
  /** Kol; verilmezse veren birimden (masa kendi kolu, öbürü haber). */
  tur?: IcerikTuru;
  /*
   * Kimin için (kullanıcı: muhabire paket görevi verilirken masa da seçilsin; öneriden görevlendirmedeki gibi,
   * oneriGorevlendir): Programlar, Ekonomi ya da Spor; paket o masanın kolunda ve takibinde, stoğa ve Next Day'e
   * girmez, masaya "görevlendirildi". Boşsa haber merkezi.
   */
  masa?: BirimId;
}

const gorevPaketi = (d: Durum, ben: Kisi, g: PaketGorevGirdisi, ek: Partial<Paket>): [Paket, Durum] | null => {
  const m = kisiBul(d, g.muhabirId);
  if (!m || m.pasif || !g.baslik.trim() || !g.tarih) return null;
  let kod: string;
  [kod, d] = yeniKod(d);
  const id = kimlik("p");
  const z = simdi();
  // Masadan gelen talep kendi kolunda (Output müdürü ekonomiyi görsün), ama masa akışına değil stoğa (masaPaketi).
  const b = izinBirimi(ben.birim);
  const tur: IcerikTuru = (MASA_KOLLARI as readonly string[]).includes(b) ? (b as IcerikTuru) : (g.tur ?? "haber");
  const paket: Paket = {
    id,
    kod,
    baslik: g.baslik.trim(),
    aciklama: g.aciklama.trim(),
    sehir: m.sehir,
    ...(g.yer?.trim() && { yer: g.yer.trim() }),
    muhabirId: m.id,
    tur,
    ...(g.bicim && { bicim: g.bicim }),
    sonTarih: g.tarih,
    sahaGerekli: false,
    durum: "taslak",
    notlar: formNotuyla([], id, g.not, ben),
    olusturma: z,
    guncelleme: z,
    ...ek,
  };
  // Haber kolu stoka düşmüyor, verilen günün Next Day planına giriyor (gorevleriPlanaBagla). Kol ek'ten de gelebiliyor (öneriden görev).
  // Özel yayın içeriği kendi kuralıyla stokta (akis.ts → stokDurumu: ozelId), işaret almaz.
  if (paket.tur !== "haber" && !paket.ozelId) paket.stok = true;
  return [paket, { ...d, paketler: [paket, ...d.paketler] }];
};

/**
 * Sonradan yapılmış paket (Paket.sonradan): muhabirin bildirdiği, akıştan geçmemiş iş. Hemen tamamlanmış,
 * plansız, stoksuz (haber kolu), görev zamanı yok; günü verilen gün (bugün ya da geçmiş). Öneriyle
 * bağı yalnız işarette: öneri durumu değişmez, "plana eklendi" sayılmaz; açık öneri "Yapıldı" okunur (oneriYapildi).
 */
export const yapilmisPaketEkle = (ben: Kisi, oneriId: string, g: { tarih: string; bicim: Bicim; baslik: string; not?: string }) => {
  let d = getir();
  const o = d.oneriler.find((x) => x.id === oneriId);
  if (!o || !yapilmisPaketEkleyebilir(ben, o) || !/^\d{4}-\d{2}-\d{2}$/.test(g.tarih) || g.tarih > bugun() || !g.baslik.trim()) return null;
  const m = kisiBul(d, o.muhabirId);
  if (!m) return null;
  let kod: string;
  [kod, d] = yeniKod(d);
  const id = kimlik("p");
  const z = simdi();
  const paket: Paket = {
    id,
    kod,
    baslik: g.baslik.trim(),
    aciklama: "",
    sehir: m.sehir,
    muhabirId: m.id,
    tur: "haber",
    bicim: g.bicim,
    sonTarih: g.tarih,
    muhabirTeslimi: g.tarih,
    sahaGerekli: false,
    durum: "tamamlandi",
    notlar: formNotuyla([], id, g.not, ben),
    sonradan: { kisiId: ben.id, zaman: z, oneriId: o.id },
    olusturma: z,
    guncelleme: z,
  };
  d = { ...d, paketler: [paket, ...d.paketler] };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "yapilmisPaketEklendi", oneriId: o.id, paketId: id, veri: { kime: m.id } }));
  return id;
};

/*
 * Doğrudan verilen haber görevi verilen günün Next Day planına girer
 * (kullanıcı: plansız haber stoka düşmüyor, havada kalıyordu). Plan henüz
 * açılmadıysa sistem açılış işinde bağlar. Eski kuralla stoka düşmüş, günü
 * gelmemiş haber görevi de bağlanır; geçmiş günler olduğu gibi kalır.
 */
const gorevPlani = (d: Durum, p: Paket) =>
  // Öneriden görevlendirilen paket önerisine bağlı: planlamacı "Plana ekle"yle başlığına koyuyor (oneriPlanaEkle).
  p.gorev && p.tur === "haber" && !p.oneriId && !p.planId && !p.ozelId && !p.masaTakibi && p.sonTarih && p.sonTarih >= bugun() && p.durum !== "iptal" && !p.yayinlandi
    ? d.planlar.find((x) => x.tarih === p.sonTarih && planAktarimaAcik(x))
    : undefined;
const gorevleriBagla = (d: Durum): [Durum, number] => {
  let n = 0;
  const paketler = d.paketler.map((p) => {
    const plan = gorevPlani(d, p);
    if (!plan) return p;
    n++;
    const { stok: _s, ...x } = p;
    return { ...x, planId: plan.id, guncelleme: simdi() };
  });
  return n ? [{ ...d, paketler }, n] : [d, 0];
};
export const gorevleriPlanaBagla = (): number => {
  const [d, n] = gorevleriBagla(getir());
  if (n) kaydet(d);
  return n;
};

/*
 * Plansız kalmış haber görevi planın başlığına onaylı PKG olarak (kullanıcı; plansizGorev.ts). Önerisi bekliyorsa
 * önerinin yolundan: gelişmesi de girsin, öneri plana bağlansın. Durum, muhabir ve görev değişmez.
 */
export const gorevPaketiniPlanaEkle = (ben: Kisi, paketId: string, g: { planId: string; baslikId?: string; yeniBaslik?: string }): boolean => {
  let d = getir();
  const p = paketBul(d, paketId);
  const plan = planBul(d, g.planId);
  if (!p || !plan || !yapabilir(ben, "planDuzenle") || !planIcerikDuzenler(ben, plan) || p.durum === "tamamlandi" || !plansizHaberGorevi(d, p)) return false;
  const o = oneriBul(d, p.oneriId);
  if (o && oneriBekleyenGorevPaketi(d, o)?.id === p.id && !oneriPlanKaydi(d, o)) return oneriPlanaEkle(ben, o.id, { ...g, paketOlustur: true });
  let baslikId = g.baslikId;
  if (!baslikId && g.yeniBaslik?.trim()) [baslikId, d] = dosyaAc(d, g.yeniBaslik);
  if (!baslikId) return false;
  const pb = plan.basliklar.find((b) => b.baslikId === baslikId) ?? { id: kimlik("pb"), baslikId, muhabirler: [] };
  const yeniPb = !p.muhabirId || pb.muhabirler.some((m) => m.kisiId === p.muhabirId) ? pb : { ...pb, muhabirler: [...pb.muhabirler, { kisiId: p.muhabirId }] };
  d = planGuncelle(d, plan.id, (x) => ({ ...x, basliklar: x.basliklar.some((b) => b.id === pb.id) ? x.basliklar.map((b) => (b.id === pb.id ? yeniPb : b)) : [...x.basliklar, yeniPb] }));
  d = paketGuncelle(d, p.id, (x) => ({ ...x, stok: undefined, planId: plan.id, planBaslikId: pb.id }));
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "gorevPlanaEklendi", paketId: p.id, planId: plan.id }));
  return true;
};

export const paketGorevVer = (ben: Kisi, g: PaketGorevGirdisi): string | null => {
  const d = getir();
  if (!paketGorevVerebilir(ben) || !gorevTarihiUygun(ben, g.tarih)) return null;
  const z = simdi();
  const masa = g.masa && (SORU_MASALARI as readonly string[]).includes(g.masa) ? g.masa : undefined;
  const k = gorevPaketi(d, ben, masa ? { ...g, tur: masa as IcerikTuru } : g, { durum: "onaylandi", gorev: { veren: ben.id, zaman: z }, gorevZamani: z });
  if (!k) return null;
  let [p, yeni] = k;
  // Masanın takibine geçen paket Planlama'nın stoğuna ve Next Day'in hazır paketlerine girmez (oneriGorevlendir ile aynı).
  if (masa) {
    const p0 = p;
    const { stok: _stok, ...p1 } = p0;
    p = { ...p1, masaTakibi: masa };
    yeni = { ...yeni, paketler: yeni.paketler.map((x) => (x === p0 ? p : x)) };
  }
  let son = hareketYaz(gorevleriBagla(yeni)[0], { kisiId: ben.id, tip: "paketGorevVerildi", paketId: p.id, veri: { kime: p.muhabirId!, muhabir: p.muhabirId!, tarih: g.tarih, ...(masa && { sahip: masa }) } });
  if (g.not?.trim()) son = bahset(son, ben, g.not, { yol: `#/paketler/${p.id}`, baslik: p.baslik });
  kaydet(son);
  return p.id;
};

export const gorevTalebiGonder = (ben: Kisi, g: PaketGorevGirdisi): string | null => {
  const d = getir();
  if (!gorevTalebiVerebilir(ben) || !g.tarih || g.tarih < bugun()) return null;
  const k = gorevPaketi(d, ben, g, { gorevTalebi: { kisiId: ben.id, birim: ben.birim, zaman: simdi() } });
  if (!k) return null;
  const [p, yeni] = k;
  let son = hareketYaz(yeni, { kisiId: ben.id, tip: "gorevTalebiGeldi", paketId: p.id, veri: { sahip: "planlama", muhabir: p.muhabirId!, birim: ben.birim, tarih: g.tarih } });
  if (g.not?.trim()) son = bahset(son, ben, g.not, { yol: `#/paketler/${p.id}`, baslik: p.baslik });
  kaydet(son);
  return p.id;
};

/** Planlama talebi göreve çevirir (günü değiştirebilir) ya da gerekçeyle reddeder. */
export const gorevTalebiKarar = (ben: Kisi, id: string, kabul: boolean, ek: { tarih?: string; gerekce?: string } = {}) => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !p.gorevTalebi || !gorevTalebiKarariVerebilir(ben, p)) return false;
  const z = simdi();
  if (kabul) {
    const tarih = ek.tarih || p.sonTarih || bugun();
    if (!gorevTarihiUygun(ben, tarih)) return false;
    // Masanın talebi masanın takibine geçiyor (kullanıcı: masanın paketi Planlama'nın stoğuna ve onay kuyruğuna girmez).
    const masa = (SORU_MASALARI as readonly string[]).includes(p.gorevTalebi.birim) ? p.gorevTalebi.birim : undefined;
    let yeni = paketGuncelle(d, id, (x) => {
      const y = { ...x, durum: "onaylandi" as const, sonTarih: tarih, gorev: { veren: ben.id, zaman: z }, gorevZamani: z, guncelleme: z };
      if (!masa) return y;
      const { stok: _s, ...m } = y;
      return { ...m, masaTakibi: masa };
    });
    yeni = gorevleriBagla(yeni)[0];
    yeni = hareketYaz(yeni, { kisiId: ben.id, tip: "paketGorevVerildi", paketId: id, veri: { kime: [p.muhabirId, p.gorevTalebi.kisiId].filter(Boolean).join(","), muhabir: p.muhabirId ?? "", tarih } });
    kaydet(yeni);
    return true;
  }
  const red = { kisiId: ben.id, zaman: z, ...(ek.gerekce?.trim() && { gerekce: ek.gerekce.trim() }) };
  const yeni = paketGuncelle(d, id, (x) => ({ ...x, durum: "iptal", gorevTalebi: { ...x.gorevTalebi!, red }, guncelleme: z }));
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "gorevTalebiReddedildi", paketId: id, veri: { kime: p.gorevTalebi.kisiId, ...(red.gerekce && { not: red.gerekce }) } }));
  return true;
};

/** Talep eden, Planlama karar vermeden talebini geri çeker (kayıt iz olarak iptalde kalır). */
export const gorevTalebiGeriCek = (ben: Kisi, id: string) => {
  const d = getir();
  const p = paketBul(d, id);
  if (!p || !gorevTalebiGeriCekebilir(ben, p)) return false;
  const yeni = paketGuncelle(d, id, (x) => ({ ...x, durum: "iptal", guncelleme: simdi() }));
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "gorevTalebiGeriCekildi", paketId: id, veri: { sahip: "planlama" } }));
  return true;
};

/*
 * Öneriyi masaya sorma (kullanıcı): Planlama ekonomi, program ya da sporla
 * ilgili öneriyi o masaya iletir; masa notuyla alır ya da almaz (öneriyi
 * düzenleyebilir, oneriDuzenleyebilir); alınan öneride muhabiri Planlama
 * görevlendirir. Soru öneriden ayrı kayıtta (veri.ts → MasaSorusu).
 */
export const oneriMasayaSor = (ben: Kisi, oneriId: string, birim: BirimId, not = ""): boolean => {
  let d = getir();
  const o = oneriBul(d, oneriId);
  if (!o || !masayaSorabilir(ben, o, d) || !(MASA_KOLLARI as readonly string[]).includes(birim)) return false;
  const soru: MasaSorusu = { id: kimlik("ms"), oneriId, birim, soran: ben.id, zaman: simdi(), ...(not.trim() && { not: not.trim() }) };
  d = { ...d, masaSorulari: [...(d.masaSorulari ?? []), soru] };
  // Planlama'nın dokunduğu öneri "değerlendiriliyor"a geçer: muhabir artık geri çekemez.
  if (o.durum === "yeni") d = { ...d, oneriler: d.oneriler.map((x) => (x.id === oneriId ? { ...x, durum: "degerlendiriliyor" as const } : x)) };
  /*
   * Arşivdeki öneri birime sorulunca arşivden çıkar (kullanıcı: günü geçmiş öneri
   * birime soruldu, birim listesinde görmedi, "Görüş bekleniyor"da kaldı). Arşiv
   * günü bu andan sayılır; cevap beklerken birimin listesi arşive bakmıyor.
   */
  if (oneriArsivde(o)) {
    d = {
      ...d,
      oneriler: d.oneriler.map((x) => {
        if (x.id !== oneriId) return x;
        const { arsiv: _, ...y } = x;
        return { ...y, arsivdenCikti: soru.zaman };
      }),
    };
    d = hareketYaz(d, { kisiId: ben.id, tip: "oneriArsivdenCikarildi", oneriId, veri: o.muhabirId ? { kime: o.muhabirId } : undefined });
  }
  d = hareketYaz(d, { kisiId: ben.id, tip: "oneriMasayaIletildi", oneriId, veri: { sahip: birim, birim } });
  if (soru.not) d = bahset(d, ben, soru.not, { yol: `#/oneriler/${oneriId}`, baslik: o.haberBasligi });
  kaydet(d);
  return true;
};

/*
 * Günlük planı kaçıran öneriyi sonraki güne almak (kullanıcı: toplantıdan sonra
 * gelen öneri bir sonraki güne alınabilsin): gün planı onaylanmamış ilk güne
 * taşınır (oneriPlanlari.ts → oneriSonrakiGunu), çok günlüde bitiş de oraya
 * çekilir; o günün Next Day'inin gelen önerilerine düşer. Muhabir görür.
 */
export const oneriSonrakiGuneAl = (ben: Kisi, oneriId: string): string | null => {
  let d = getir();
  const o = oneriBul(d, oneriId);
  if (!o || !oneriSonrakiGuneAlinabilir(ben, o, d)) return null;
  const gun = oneriSonrakiGunu(d, o);
  d = {
    ...d,
    oneriler: d.oneriler.map((x) => {
      if (x.id !== oneriId) return x;
      const { bitisTarih: _b, arsivdenCikti: _a, ...y } = x;
      return { ...y, hedefTarih: gun };
    }),
  };
  d = hareketYaz(d, { kisiId: ben.id, tip: "oneriSonrakiGuneAlindi", oneriId, veri: { tarih: gun, ...(o.muhabirId && { kime: o.muhabirId }) } });
  kaydet(d);
  return gun;
};

export const masaSorusunuYanitla = (ben: Kisi, oneriId: string, kabul: boolean, not = ""): boolean => {
  let d = getir();
  const o = oneriBul(d, oneriId);
  const s = acikSoru(d, oneriId);
  if (!o || !s || !masaYanitlar(ben, o, d)) return false;
  const cevap = { kabul, kisiId: ben.id, zaman: simdi(), ...(not.trim() && { not: not.trim() }) };
  d = { ...d, masaSorulari: (d.masaSorulari ?? []).map((x) => (x.id === s.id ? { ...x, cevap } : x)) };
  d = hareketYaz(d, { kisiId: ben.id, tip: kabul ? "masaOneriyiAldi" : "masaOneriyiAlmadi", oneriId, veri: { kime: s.soran, birim: s.birim } });
  if (cevap.not) d = bahset(d, ben, cevap.not, { yol: `#/oneriler/${oneriId}`, baslik: o.haberBasligi });
  kaydet(d);
  return true;
};

/** Masanın aldığı ya da yanıtını beklediği öneride muhabire görev: plansız görev paketi (stokta), masanın kolunda, öneriye bağlı. */
export const oneriGorevlendir = (ben: Kisi, oneriId: string, tarih: string, masa?: BirimId | "", masrafOnay = true): string | null => {
  let d = getir();
  const o = oneriBul(d, oneriId);
  const s = kabulSoru(d, oneriId) ?? acikSoru(d, oneriId);
  if (!o || !o.muhabirId || !gorevTarihiUygun(ben, tarih)) return null;
  const dogrudan = !s && oneriDogrudanGorevlendirebilir(ben, o, d);
  if (!dogrudan && !(s && oneriGorevlendirebilir(ben, o, d))) return null;
  /*
   * Hedef masa (kullanıcı: Planlama haber merkezi için planladığı gibi
   * Programlar, Ekonomi ve Spor için de planlar; onlar için görevlendirilen
   * paket masanın sayfasında durur, takibi ve yayını masada). Seçilmediyse
   * masanın aldığı sorudan ya da önerinin masa kolundan; "" haber merkezi
   * (stok): plansız onaylı görev paketi, sonra plana eklenince o başlığa
   * onaylı PKG olarak yerleşir (`oneriPlanaEkle`).
   */
  const hedef = masa !== undefined ? masa : (s?.birim ?? ((SORU_MASALARI as readonly string[]).includes(o.tur) ? o.tur : ""));
  if (hedef && !(SORU_MASALARI as readonly string[]).includes(hedef)) return null;
  const z = simdi();
  const k = gorevPaketi(d, ben, { muhabirId: o.muhabirId, baslik: o.paketBasligi || o.haberBasligi, aciklama: o.gelisme, bicim: o.bicim && o.bicim !== TAKIP_BICIMI ? o.bicim : undefined, tarih }, {
    durum: "onaylandi",
    gorev: { veren: ben.id, zaman: z },
    gorevZamani: z,
    oneriId,
    tur: hedef ? (hedef as IcerikTuru) : o.tur,
    sahaGerekli: o.sahaGerekli,
    ...oneriMasrafi(d, oneriId, masrafOnay),
  });
  if (!k) return null;
  let [p, yeni] = k;
  if (!hedef && s) {
    const p0 = p;
    p = { ...p0, haberMerkezine: true };
    yeni = { ...yeni, paketler: yeni.paketler.map((x) => (x === p0 ? p : x)) };
  }
  // Masanın takibine geçen paket Planlama'nın stoğuna, Next Day'in hazır paketlerine ve onay kuyruğuna girmez.
  if (hedef) {
    const p0 = p;
    const { stok: _stok, ...p1 } = p0;
    p = { ...p1, masaTakibi: hedef };
    yeni = { ...yeni, paketler: yeni.paketler.map((x) => (x === p0 ? p : x)) };
  }
  d = { ...yeni, oneriler: yeni.oneriler.map((x) => (x.id === oneriId ? { ...x, durum: "planaEklendi" as const, paketId: p.id } : x)) };
  // Öneri kesinleşmemiş haftalığın gündemindeyse görev o kalemindir: kabul edilmiş sayılır, kesinleşince ikinci paket açılmaz.
  const kalemi = d.haftalik.flatMap((h) => h.kalemler.map((k) => ({ h, k }))).find(({ h, k }) => h.durum !== "kesinlesti" && k.oneriId === oneriId && k.karar !== "ret" && !k.aktarim && kararAlir(k));
  if (kalemi) {
    const { h, k } = kalemi;
    d = { ...d, paketler: d.paketler.map((x) => (x.id === p.id ? { ...x, haftalikKalemId: k.id } : x)) };
    if (k.karar === "bekliyor") d = kalemGuncelle(d, h.id, k.id, (x) => ({ ...x, karar: "kabul" }));
  }
  // Muhabire görev, masaya "görevlendirildi" (sahip): ikisi de bu tek hareketten.
  d = hareketYaz(d, { kisiId: ben.id, tip: "paketGorevVerildi", paketId: p.id, oneriId, veri: { kime: o.muhabirId, muhabir: o.muhabirId, tarih, ...(hedef && { sahip: hedef }) } });
  kaydet(d);
  return p.id;
};

/* --- Üretim adımları (rapor 4-10. kutular) --- */

export interface AdimGirdisi {
  muhabirId?: string;
  teslim?: string;
  metin?: string;
  video?: string;
  klipKodu?: string;
  /** Genel durakta sorumlunun kısa notu; paketin notlarına giriyor. */
  not?: string;
  /** Video görev postasının yanıtından geldi (postaVideosunuIsle): teslim anı postanın saati. */
  postaZamani?: string;
  /** Sıradaki masanın yanında bildirimin yazıldığı kişi (posta yolunda görevi veren planlamacı). */
  kime?: string;
  /** Postadan gelen videonun nasıl eşleştiği (konusuz, seçen): hareketin ek bilgisi, geçmişte görünsün. */
  isaret?: Record<string, string>;
  /** Video postayla geldi: parçalı metin kontrolleri bitmemiş olsa da durak geçilir (postaAsamalariniIsle). */
  postaIle?: true;
}

const ADIM_HAREKETI: Record<UretimAdimi, Hareket["tip"]> = {
  gorevlendirme: "gorevlendirildi",
  newsdesk: "gorevVerildi",
  metin: "metinGeldi",
  kontrol: "kontrolEdildi",
  dil: "sonScript",
  video: "videoGeldi",
  videoKontrol: "videoOnaylandi",
  iletim: "mediayaGonderildi",
  media: "klipKodu",
  inews: "tamamlandi",
};

/** Paketi bir adım ileri taşır; adımın istediği bilgi (metin, link, klip kodu) yoksa taşımaz. */
export const adimIlerle = (ben: Kisi, paketId: string, g: AdimGirdisi = {}) => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || !adimYapabilir(ben, p)) return false;
  // Davranış durağın türünden: yöneticinin eklediği ikinci bir kontrol durağı da kontrol gibi işliyor.
  const adim = adimTuru(p) ?? "is";
  // Parçalı metin durağında metin parça parça gidiyor; durağı geçiren montajın video bağlantısı, bütün parçalar dönünce.
  const parcali = adim === "metin" && parcaliMi(p);
  if (adim === "gorevlendirme" && !(g.muhabirId || p.muhabirId)) return false;
  if (parcali && (!g.video?.trim() || (!parcalarHazir(p) && !g.postaIle))) return false;
  // Yükleme gfx'i bekliyor: grafik montajda ekleniyor (kullanıcının çizimi).
  if (adim === "inews" && gfxBekliyor(p)) return false;
  if (adim === "metin" && !parcali && !g.metin?.trim()) return false;
  if (adim === "video" && !g.video?.trim()) return false;
  // YouTube bağlantısı paketin videosu değil (vitrin.ts → youtubeMu; kullanıcı).
  if (g.video && youtubeMu(g.video)) return false;
  if (adim === "media" && !g.klipKodu?.trim()) return false;

  const sonraki = sonrakiAdim(p);
  const yeni: Paket = {
    ...p,
    ...(g.muhabirId ? { muhabirId: g.muhabirId } : {}),
    ...(g.teslim ? { teslim: g.teslim } : {}),
    ...(g.metin ? { metin: g.metin } : {}),
    ...(g.video ? { video: g.video, videoZamani: g.postaZamani ?? simdi() } : {}),
    ...(g.klipKodu ? { klipKodu: g.klipKodu } : {}),
    ...(g.not?.trim() ? { notlar: [...p.notlar, { id: kimlik("n"), kisiId: ben.id, zaman: simdi(), metin: g.not.trim() }] } : {}),
    ...(adim === "newsdesk" ? { gorevZamani: simdi() } : {}),
    ...(adim === "video" || parcali ? { muhabirTeslimi: g.postaZamani ?? simdi(), videoIade: undefined } : {}),
    // Balonlu üretimde son durak video kontrolü: teslim alındı, yayına hazırlık iç iş olarak başlar (uretim.ts).
    ...(sonraki === "tamam" ? { durum: "tamamlandi", adim: undefined, ...(p.uretim && { hazirlaniyor: true as const }) } : { adim: sonraki }),
  };
  // Künye: adımı yapan adıyla pakete (hareket kaydı sınırlı, eski paketin künyesi oradan kurulamaz).
  const rol = ADIM_ROLU[adim as UretimAdimi];
  d = paketGuncelle(d, paketId, () => (rol ? kunyeYaz(yeni, rol, ben.id, simdi()) : yeni));
  if (g.not?.trim()) d = bahset(d, ben, g.not, { yol: `#/paketler/${paketId}`, baslik: p.baslik });
  const veri: Record<string, string> = { adim: sonraki, sahip: paketSahibi(yeni) ?? "" };
  // Stok paketi son adımda yayına değil stoğa giriyor; hareket cümlesi ona göre.
  if (sonraki === "tamam" && p.stok) veri.stok = "1";
  if (g.klipKodu) veri.kod = g.klipKodu;
  if (g.muhabirId) veri.muhabir = g.muhabirId;
  if (adim === "is") veri.durak = adimAdi(p.adim, p);
  if (g.postaZamani) veri.posta = "1";
  if (g.kime && g.kime !== ben.id) veri.kime = g.kime;
  if (g.isaret) Object.assign(veri, g.isaret);
  const yazildi = kaydet(hareketYaz(d, { kisiId: ben.id, tip: adim === "is" ? "durakTamamlandi" : parcali ? "videoGeldi" : ADIM_HAREKETI[adim], paketId, planId: p.planId, veri }));
  if (yazildi && sonraki === "tamam" && ben.id !== p.muhabirId) muhabireTelefon(p, "tamam");
  return true;
};

/* --- Parçalı metin (akis.ts → parcaliMi): her parça muhabir → Newsdesk → Script Editor → hazır --- */

const parcaHareketi = (d: Durum, ben: Kisi, p: Paket, tip: Hareket["tip"], parca: MetinParcasi, sahip: string, ek: Record<string, string> = {}) =>
  hareketYaz(d, { kisiId: ben.id, tip, paketId: p.id, planId: p.planId, veri: { parca: parca.ad, sahip, ...ek } });

/*
 * Parçayı üstlenme ve çakışma (parcaUstlenme.ts): başkasının üstlendiği parça gönderilmez; kişinin
 * açtığı andaki metin (`beklenen`) o arada değiştiyse de (başka biri gönderdi, iade edildi, muhabir
 * yeniden yolladı) yazılmaz. Gönderilen parçadan üstlenme düşer.
 */
const parcaCakisti = (eski: MetinParcasi, ben: Kisi, beklenen?: string) => !!baskasiUstlendi(eski, ben) || (beklenen !== undefined && eski.metin !== beklenen);
const ustlenmesiz = ({ ustlenen: _, ...x }: MetinParcasi): MetinParcasi => x;
/* Üstlenme paketin son değişikliği sayılmaz (sıralama, "son değişen"): `guncelleme` yazılmaz. */
const parcaYerine = (d: Durum, paketId: string, parca: MetinParcasi): Durum => ({
  ...d,
  paketler: d.paketler.map((p) => (p.id === paketId ? { ...p, parcalar: p.parcalar!.map((y) => (y.id === parca.id ? parca : y)) } : p)),
});

/**
 * Editör ya da dil denetmeni parçayı üstlenir (metnine ilk dokununca; yazdıkça yenilenir).
 * Başkasının geçerli üstlendiğini yalnız yönetici devralır (`devral`). Hareket yazılmaz: her
 * yenilemede kayıt kalabalıklaşırdı.
 */
export const parcaUstlen = (ben: Kisi, paketId: string, parcaId: string, devral = false) => {
  const d = getir();
  const p = paketBul(d, paketId);
  const eski = p?.parcalar?.find((x) => x.id === parcaId);
  if (!p || !eski || (eski.asama !== "newsdesk" && eski.asama !== "dil") || !parcaYapabilir(ben, p, eski.asama)) return false;
  if (baskasiUstlendi(eski, ben) && !(devral && parcaDevralabilir(ben))) return false;
  const parca: MetinParcasi = { ...eski, ustlenen: { kisiId: ben.id, zaman: simdi(), asama: eski.asama } };
  return kaydet(parcaYerine(d, paketId, parca));
};

/** Kişi üstlendiği parçayı bırakır: öbürlerine yeniden açılır. */
export const parcaBirak = (ben: Kisi, paketId: string, parcaId: string) => {
  const d = getir();
  const p = paketBul(d, paketId);
  const eski = p?.parcalar?.find((x) => x.id === parcaId);
  if (!p || !eski || eski.ustlenen?.kisiId !== ben.id) return false;
  const parca = ustlenmesiz(eski);
  return kaydet(parcaYerine(d, paketId, parca));
};

/** Muhabir yeni parça ya da iade edilen parçayı gönderiyor; parça Newsdesk'e düşer. */
export const parcaGonder = (ben: Kisi, paketId: string, g: { id?: string; ad: string; metin: string; tur?: ParcaTuru; asil?: string }) => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || !parcaYapabilir(ben, p, "muhabir") || !g.ad.trim() || !g.metin.trim()) return false;
  const eski = g.id ? p.parcalar?.find((x) => x.id === g.id) : undefined;
  if (g.id && eski?.asama !== "muhabir") return false;
  // Üretim balonunda editoryal kontrol ya da dil atlanabiliyor: parça yolda kalan ilk aşamaya gider.
  const ilk = parcaIlkAsama(p);
  // Muhabirin gönderdiği hal ayrıca kalıyor: editör ve dil denetmeni metnin üzerine yazıyor, fark görünümü buna göre.
  const tur = g.tur ?? eski?.tur;
  const asil = tur === "roportaj" ? g.asil?.trim() : undefined;
  const parca: MetinParcasi = { id: eski?.id ?? kimlik("mp"), ad: g.ad.trim(), metin: g.metin.trim(), asama: ilk, ilk: g.metin.trim(), ...(tur && { tur }), ...(asil && { asil }) };
  const parcalar = eski ? p.parcalar!.map((x) => (x === eski ? parca : x)) : [...(p.parcalar ?? []), parca];
  d = paketGuncelle(d, paketId, (x) => parcalariYaz(x, parcalar));
  kaydet(gfxSirasiHaberi(parcaHareketi(d, ben, p, "parcaGeldi", parca, parcaSahibi(p, ilk)), ben, p));
  return true;
};

/* Parçanın sıradaki aşamasının birimi: editoryal kontrol (balonda seçilen masa, yoksa kolun sahibi), dil, hazırsa muhabir (montaj). */
const parcaSahibi = (p: Paket, asama: MetinParcasi["asama"]): string =>
  asama === "newsdesk" ? (p.uretim?.yol.editoryal ?? kolSahibi(p.tur)) : asama === "dil" ? (p.uretim?.yol.dil ?? "scriptEditor") : asama === "tamam" ? "muhabir" : "muhabir";

/*
 * Gfx parçası bu yazışla dil denetiminden geçtiyse grafik ekibinin sırası
 * açılır (uretim.ts → gfxAcik): ona ayrı haber gider, çünkü parçanın hareketi
 * işi muhabire veriyor. Önce bütün parçaların bitmesine bakıyordu; gfx parçası
 * hiç gelmeden de haber gidebiliyordu.
 */
const gfxSirasiHaberi = (d: Durum, ben: Kisi, eski: Paket): Durum => {
  const p = d.paketler.find((x) => x.id === eski.id);
  // Gfx parçası dil denetiminden geçtiği an (öbür parçaları beklemez; grafiker yalnız onu kullanıyor).
  if (!p || gfxAcik(eski) || !gfxAcik(p)) return d;
  return hareketYaz(d, { kisiId: ben.id, tip: "gfxSirada", paketId: p.id, planId: p.planId, veri: { sahip: p.uretim!.yol.grafik } });
};

/* Parçalar yazılınca hepsi hazırsa metin birleşir (montaja geçiyor). */
const parcalariYaz = (x: Paket, parcalar: MetinParcasi[]): Paket => ({
  ...x,
  parcalar,
  ...(parcalarHazir({ parcalar, uretim: x.uretim }) && { metin: parcalar.map((y) => `${y.ad}\n${y.metin}`).join("\n\n") }),
  guncelleme: simdi(),
});

/*
 * Onayın muhabire etkisi (kullanıcı: muhabir askıda kalmasın): onaylayan
 * isteğe bağlı kısa not yazarsa not parçada kalır ve hareket muhabire de
 * gider (ayrı bildirim değil, onayın kendisi); stand (PTC) metni hazır
 * olunca muhabire ayrı haber, çekime başlayabilir. Bütün parçalar hazırsa
 * zaten "video sende" haberi gidiyor, stand ayrıca yazılmaz.
 */
/* Muhabirin telefonuna (gerçek kipte, abonesiyse): olay başına tek anahtar, aynısı iki kez gitmesin. */
const muhabireTelefon = (p: Paket, olay: KisiOlayi) => {
  if (p.muhabirId) kisiyeBildir({ kime: p.muhabirId, olay, paketId: p.id, metin: p.baslik, anahtar: `${p.id}:${olay}:${simdi()}` });
};
/* Parça onaylanınca telefona: metin bütünüyle hazırsa "sıra videoda", değilse stand onayı. */
const parcaTelefonu = (p: Paket, parca: MetinParcasi, hazir: boolean) => {
  if (hazir) muhabireTelefon(p, "videoSende");
  else if (parca.asama === "tamam" && parcaTuru(parca) === "stand") muhabireTelefon(p, "standOnay");
};

const onayNotu = (p: Paket, not?: string): Record<string, string> => (not?.trim() && p.muhabirId ? { not: not.trim(), kime: p.muhabirId } : {});
const standHaberi = (d: Durum, ben: Kisi, p: Paket, parca: MetinParcasi, hazir: boolean): Durum =>
  parca.asama === "tamam" && parcaTuru(parca) === "stand" && !hazir && p.muhabirId
    ? hareketYaz(d, { kisiId: ben.id, tip: "parcaStandOnaylandi", paketId: p.id, planId: p.planId, veri: { parca: parca.ad, kime: p.muhabirId } })
    : d;

/** Newsdesk parçayı düzeltip Script Editor'e geçiriyor. */
export const parcaDuzelt = (ben: Kisi, paketId: string, parcaId: string, metin: string, not?: string, beklenen?: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  const eski = p?.parcalar?.find((x) => x.id === parcaId);
  if (!p || !eski || eski.asama !== "newsdesk" || !parcaYapabilir(ben, p, "newsdesk") || !metin.trim() || parcaCakisti(eski, ben, beklenen)) return false;
  const sonra = parcaDilSonrasi(p);
  const parca: MetinParcasi = { ...ustlenmesiz(eski), metin: metin.trim(), asama: sonra, ...(not?.trim() && { not: not.trim() }) };
  d = paketGuncelle(d, paketId, (x) => kunyeYaz(parcalariYaz(x, x.parcalar!.map((y) => (y.id === parcaId ? parca : y))), "metin", ben.id, simdi()));
  const hazir = parcalarHazir(paketBul(d, paketId)!);
  d = standHaberi(parcaHareketi(d, ben, p, "parcaDuzeltildi", parca, parcaSahibi(p, sonra), onayNotu(p, not)), ben, p, parca, hazir);
  if (kaydet(gfxSirasiHaberi(d, ben, p))) parcaTelefonu(p, parca, hazir);
  return true;
};

/** Newsdesk parçayı gerekçesiyle muhabire iade ediyor; muhabir düzeltip yeniden gönderir. */
export const parcaIade = (ben: Kisi, paketId: string, parcaId: string, gerekce: string, beklenen?: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  const eski = p?.parcalar?.find((x) => x.id === parcaId);
  if (!p || !eski || eski.asama !== "newsdesk" || !parcaYapabilir(ben, p, "newsdesk") || !gerekce.trim() || parcaCakisti(eski, ben, beklenen)) return false;
  const parca: MetinParcasi = { ...ustlenmesiz(eski), asama: "muhabir", iade: gerekce.trim() };
  d = paketGuncelle(d, paketId, (x) => ({ ...x, parcalar: x.parcalar!.map((y) => (y.id === parcaId ? parca : y)), duzeltmeSayisi: (x.duzeltmeSayisi ?? 0) + 1, guncelleme: simdi() }));
  if (kaydet(parcaHareketi(d, ben, p, "parcaIade", parca, "muhabir", { gerekce: gerekce.trim() }))) muhabireTelefon(p, "parcaIade");
  return true;
};

/**
 * Script Editor parçanın son halini veriyor (yalnız düzeltip ilerletiyor,
 * geri göndermiyor). Bütün parçalar hazırsa metin birleşir ve sıra montaja,
 * muhabire geçer.
 */
export const parcaSonHal = (ben: Kisi, paketId: string, parcaId: string, metin: string, not?: string, beklenen?: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  const eski = p?.parcalar?.find((x) => x.id === parcaId);
  if (!p || !eski || eski.asama !== "dil" || !parcaYapabilir(ben, p, "dil") || !metin.trim() || parcaCakisti(eski, ben, beklenen)) return false;
  const parca: MetinParcasi = { ...ustlenmesiz(eski), metin: metin.trim(), asama: "tamam", dilDenetimi: { kisiId: ben.id, zaman: simdi() }, ...(not?.trim() && { not: not.trim() }) };
  const parcalar = p.parcalar!.map((y) => (y.id === parcaId ? parca : y));
  const hazir = parcalarHazir({ parcalar, uretim: p.uretim });
  d = paketGuncelle(d, paketId, (x) => kunyeYaz({ ...x, parcalar, ...(hazir && { metin: parcalar.map((y) => `${y.ad}\n${y.metin}`).join("\n\n") }), guncelleme: simdi() }, "dil", ben.id, simdi()));
  d = standHaberi(parcaHareketi(d, ben, p, "parcaTamam", parca, hazir ? "muhabir" : "", onayNotu(p, not)), ben, p, parca, hazir);
  if (kaydet(gfxSirasiHaberi(d, ben, p))) parcaTelefonu(p, parca, hazir);
  return true;
};

/**
 * Geri gönderen durak (varsayılanda metin kontrolü ve dil denetimi) işi
 * gerekçeyle geri yolluyor: metin durağına, yoksa bir önceki durağa
 * (akis.ts → geriHedefi).
 */
export const geriGonder = (ben: Kisi, paketId: string, gerekce: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  const hedef = p && geriHedefi(p);
  if (!p || !hedef || !adimYapabilir(ben, p) || !gerekce.trim()) return false;
  // Video kontrolünün revizyon gerekçesi muhabirin ekranında montaj formunun üstünde.
  const video = adimTuru(p) === "videoKontrol";
  d = paketGuncelle(d, paketId, (x) => ({ ...x, adim: hedef, duzeltmeSayisi: (x.duzeltmeSayisi ?? 0) + 1, ...(video && { videoIade: gerekce.trim() }) }));
  const yazildi = kaydet(
    hareketYaz(d, {
      kisiId: ben.id,
      tip: "geriGonderildi",
      paketId,
      planId: p.planId,
      veri: { gerekce: gerekce.trim(), adim: hedef, sahip: durakSahibi(p, hedef) },
    }),
  );
  // İş muhabire döndüyse telefonuna da.
  if (yazildi && durakSahibi(p, hedef) === "muhabir") muhabireTelefon(p, video ? "videoIade" : "parcaIade");
  return true;
};

/*
 * Notta anılanlar (bahsetme.ts): her not eylemi kaydederken bunu çağırıyor.
 * Anılana kayıt (işler listesinde) ve bildirim; düzenlenen notta yalnız
 * yeni anılanlar. Kendini anan ve pasif kişi düşüyor.
 */
/* --- Toplantı notları (Weekly toplantısı) --- */

/* Haftalık ya da Next Day planının toplantısı (kullanıcı: Weekly için yapılanlar Next Day'de de). */
export const toplantiNotuEkle = (ben: Kisi, planId: string, metin: string): boolean => {
  let d = getir();
  const h = haftaBul(d, planId);
  const nd = h ? undefined : planBul(d, planId);
  if ((!h && !nd) || !metin.trim() || !toplantiNotuGorur(ben)) return false;
  const not: ToplantiNotu = { id: kimlik("tn"), planId, kisiId: ben.id, zaman: simdi(), metin: metin.trim() };
  d = { ...d, toplantiNotlari: [...(d.toplantiNotlari ?? []), not] };
  const baglam = h ? { yol: `#/haftalik/${planId}/toplanti`, baslik: `Weekly ${h.baslangic}` } : { yol: `#/nextday/${planId}/toplanti`, baslik: `Next Day ${nd!.tarih}` };
  kaydet(bahset(d, ben, metin, baglam));
  return true;
};

/* Not yazanın; Planlama yöneticisi ve tam yönetici başkasınınkini de siler (yanlış yere yazılmış not). */
export const toplantiNotuSilebilir = (ben: Kisi | undefined, n: ToplantiNotu) =>
  !!ben && toplantiNotuGorur(ben) && (n.kisiId === ben.id || !!ben.hesapYoneticisi || (izinBirimi(ben.birim) === "planlama" && ben.rol === "yonetici"));

/* Not sonradan da düzeltiliyor (kullanıcı: kesinleştikten sonra da); yetki silmeninki. */
export const toplantiNotuDuzenle = (ben: Kisi, id: string, metin: string): boolean => {
  const d = getir();
  const n = (d.toplantiNotlari ?? []).find((x) => x.id === id);
  if (!n || !metin.trim() || !toplantiNotuSilebilir(ben, n)) return false;
  const yd = { ...d, toplantiNotlari: (d.toplantiNotlari ?? []).map((x) => (x === n ? { ...x, metin: metin.trim() } : x)) };
  kaydet(bahset(yd, ben, metin, { yol: `#/${haftaBul(d, n.planId) ? "haftalik" : "nextday"}/${n.planId}/toplanti` }, n.metin));
  return true;
};

export const toplantiNotuSil = (ben: Kisi, id: string): boolean => {
  const d = getir();
  const n = (d.toplantiNotlari ?? []).find((x) => x.id === id);
  if (!n || !toplantiNotuSilebilir(ben, n)) return false;
  kaydet({ ...d, toplantiNotlari: (d.toplantiNotlari ?? []).filter((x) => x.id !== id) });
  return true;
};

/* --- Aşama notu (ekibe özel; aşama kutuları) --- */

export const asamaNotuEkle = (ben: Kisi, paketId: string, asama: string, metin: string): boolean => {
  const d = getir();
  const p = paketBul(d, paketId);
  if (!p || !metin.trim() || !asamaNotuGorur(ben)) return false;
  const not: AsamaNotu = { id: kimlik("an"), paketId, asama, kisiId: ben.id, zaman: simdi(), metin: metin.trim() };
  kaydet(bahset({ ...d, asamaNotlari: [...(d.asamaNotlari ?? []), not] }, ben, metin, { yol: `#/paketler/${paketId}/${asama}`, baslik: p.baslik }));
  return true;
};

/* Yazan ya da tam yönetici siler (yanlış kutuya yazılmış not). */
export const asamaNotuSilebilir = (ben: Kisi | undefined, n: AsamaNotu) => !!ben && asamaNotuGorur(ben) && (n.kisiId === ben.id || !!ben.hesapYoneticisi);

export const asamaNotuSil = (ben: Kisi, id: string): boolean => {
  const d = getir();
  const n = (d.asamaNotlari ?? []).find((x) => x.id === id);
  if (!n || !asamaNotuSilebilir(ben, n)) return false;
  kaydet({ ...d, asamaNotlari: (d.asamaNotlari ?? []).filter((x) => x.id !== id) });
  return true;
};

export const bahset = (d: Durum, ben: Kisi, metin: string, baglam: { yol: string; baslik?: string }, eski = ""): Durum => {
  const ids = yeniAnilanlar(metin, eski, d.kisiler).filter((id) => id !== ben.id);
  if (!ids.length) return d;
  const z = simdi();
  const yeni: Bahsetme[] = ids.map((kisiId) => ({ id: kimlik("bh"), kisiId, yazanId: ben.id, zaman: z, metin: metin.trim(), yol: baglam.yol, ...(baglam.baslik ? { baslik: baglam.baslik } : {}) }));
  d = { ...d, bahsetmeler: [...yeni, ...(d.bahsetmeler ?? [])] };
  return hareketYaz(d, { kisiId: ben.id, tip: "bahsedildi", veri: { kime: ids.join(","), not: metin.trim().slice(0, 160), yol: baglam.yol, ...(baglam.baslik ? { baslik: baglam.baslik } : {}) } });
};

/** Anılan notu gördü: işler listesinden kalkıyor. Yalnız kendi kaydı. */
export const bahsetmeGoruldu = (ben: Kisi, id: string) => {
  const d = getir();
  const b = d.bahsetmeler?.find((x) => x.id === id);
  if (!b || b.kisiId !== ben.id || b.goruldu) return false;
  kaydet({ ...d, bahsetmeler: d.bahsetmeler!.map((x) => (x.id === id ? { ...x, goruldu: simdi() } : x)) });
  return true;
};

/* --- Takvim botu (takvimBotu.ts): haberlerden olay adayı; takvime Planlama ekler --- */

/*
 * Gündem taranınca bulunan adaylar kayda girer: tarayan kişi Planlama
 * olmayabilir, adaylar takvimi düzenleyene görünsün. Yalnız yeni aday varsa
 * ya da eski aday atılacaksa yazılır; her açılışta boş yazış olmasın.
 */
export const takvimAdaylariniTopla = (ben: Kisi, haberler: Haber[]) => {
  const d = getir();
  if (!gundemGorebilir(d, ben)) return 0;
  const B = bugun();
  const mevcut = d.takvimAdaylari ?? [];
  const temiz = adayTemizligi(mevcut, B);
  const yeni = yeniAdaylar(haberAdaylari(haberler, B), temiz, d.faaliyetler);
  if (!yeni.length && temiz.length === mevcut.length) return 0;
  const z = simdi();
  kaydet({ ...d, takvimAdaylari: [...temiz, ...yeni.map((a) => ({ ...a, id: kimlik("ta"), bulundu: z, durum: "yeni" as const }))] });
  return yeni.length;
};

/*
 * Demoda Gündem'i yalnız tam yönetici açıyor; Planlama da adayları görsün diye
 * sistemin açılış işi örnek akıştan bir kez doldurur (gerçek kipte değil).
 * Örnek veride kurulmuyor: ornek.ts gündemi yüklerse açılışta modül döngüsü
 * (yetki henüz tanımsız) uygulamayı açtırmıyordu.
 */
export const demoTakvimAdaylari = () => {
  if (GERCEK) return;
  const d = getir();
  if (d.takvimAdaylari?.some((a) => a.kural === KURAL_SURUMU)) return;
  const z = simdi();
  const liste = haberAdaylari(demoHaberleri(Date.now()), bugun()).map((a, i) => ({ ...a, id: `ta-ornek-${i}`, bulundu: z, durum: "yeni" as const }));
  if (liste.length) kaydet({ ...d, takvimAdaylari: [...adayTemizligi(d.takvimAdaylari ?? [], bugun()), ...liste] });
};

/*
 * Demoda yarının planına staffing postası: örnek posta kayıt kurulurken
 * yazılıyor, önceden açılmış demo kaydında yoktu, şerit hiç çıkmıyordu
 * (kullanıcı). Gün dönünce yeni günün postası da gelir.
 */
export const demoStaffingPostasi = () => {
  if (GERCEK) return;
  const d = getir();
  const tarih = gunEkle(bugun(), 1);
  if (!d.planlar.some((p) => p.tarih === tarih) || staffingPostasi(d.postaMesajlari, tarih)) return;
  kaydet({ ...d, postaMesajlari: [...(d.postaMesajlari ?? []), staffingOrnegi(d.kisiler, simdi(), tarih, ORNEK_PLANLAMA_ADRESI)] });
};

/** Adayın kararı: "ilgisiz" ya da (faaliyet formu kaydedilince) "eklendi". Takvimi düzenleyen verir. */
export const takvimAdayiKarar = (ben: Kisi, id: string, durum: "eklendi" | "ilgisiz", faaliyetId?: string) => {
  if (!yapabilir(ben, "takvimDuzenle")) return false;
  const d = getir();
  const a = d.takvimAdaylari?.find((x) => x.id === id);
  if (!a) return false;
  kaydet({ ...d, takvimAdaylari: d.takvimAdaylari!.map((x) => (x === a ? { ...a, durum, faaliyetId, karar: { kisiId: ben.id, zaman: simdi() } } : x)) });
  return true;
};

/* --- Gündem takibi (gundem.ts): yalnız tam yönetici; arşiv kişinin kendi notları --- */

export const gundemNotuKaydet = (ben: Kisi, n: Omit<GundemNotu, "id" | "kisiId" | "zaman"> & { id?: string }) => {
  const d = getir();
  if (!gundemGorebilir(d, ben) || !n.baglanti) return null;
  const eski = d.gundemArsivi ?? [];
  const var_ = eski.find((x) => x.kisiId === ben.id && (x.id === n.id || x.baglanti === n.baglanti));
  // Aynı haber ikinci kez işaretlenince yeni kayıt değil, notu güncellenir.
  const yeni: GundemNotu = { ...var_, ...n, id: var_?.id ?? kimlik("gn"), kisiId: ben.id, zaman: var_?.zaman ?? simdi(), not: n.not.trim() };
  kaydet({ ...d, gundemArsivi: var_ ? eski.map((x) => (x === var_ ? yeni : x)) : [...eski, yeni] });
  return yeni.id;
};

export const gundemNotuSil = (ben: Kisi, id: string) => {
  const d = getir();
  const n = d.gundemArsivi?.find((x) => x.id === id);
  if (!n || n.kisiId !== ben.id) return false;
  kaydet({ ...d, gundemArsivi: d.gundemArsivi!.filter((x) => x !== n) });
  return true;
};

/* --- Haber ajandası (ajanda.ts): gündemi gören ekler, düzenler, siler, içe aktarır --- */

/* Eski demo kaydında alan yok: ilk yazışta örnekler kayda geçer (ekranda görünenle aynı liste). */
const ajandaTemeli = (d: Durum) => ajandaListesi(d, !GERCEK, bugun());

export const ajandaKaydet = (ben: Kisi, k: Omit<AjandaKaydi, "id" | "olusturma" | "guncelleme" | "koken"> & { id?: string }) => {
  const d = getir();
  if (!gundemGorebilir(d, ben) || !k.baslik.trim() || !k.tarih) return null;
  const liste = ajandaTemeli(d);
  const eski = k.id ? liste.find((x) => x.id === k.id) : undefined;
  const an = simdi();
  const yeni: AjandaKaydi = {
    ...eski,
    ...k,
    id: eski?.id ?? kimlik("aj"),
    baslik: k.baslik.trim(),
    bitis: k.bitis && k.bitis > k.tarih ? k.bitis : undefined,
    koken: eski?.koken ?? "elle",
    olusturma: eski?.olusturma ?? an,
    guncelleme: an,
  };
  kaydet({ ...d, ajanda: eski ? liste.map((x) => (x === eski ? yeni : x)) : [...liste, yeni] });
  return yeni.id;
};

export const ajandaSil = (ben: Kisi, id: string) => {
  const d = getir();
  if (!gundemGorebilir(d, ben)) return false;
  const liste = ajandaTemeli(d);
  if (!liste.some((x) => x.id === id)) return false;
  kaydet({ ...d, ajanda: liste.filter((x) => x.id !== id) });
  return true;
};

/** Planlayıcının dışa aktarımı: aynı kimlik güncellenir, yeni eklenir (ajandaBirlestir). */
export const ajandaIceAktar = (ben: Kisi, gelen: AjandaKaydi[]) => {
  const d = getir();
  if (!gundemGorebilir(d, ben) || !gelen.length) return null;
  const r = ajandaBirlestir(ajandaTemeli(d), gelen);
  if (r.yeni || r.guncel) kaydet({ ...d, ajanda: r.liste });
  return { yeni: r.yeni, guncel: r.guncel };
};

/** Gündemi kimlerle paylaştığını yalnız tam yönetici seçer; muhabir paylaşılamaz. */
export const gundemPaylasimKaydet = (ben: Kisi, birimler: BirimId[], kisiler: string[]) => {
  if (!ben.hesapYoneticisi) return false;
  const d = getir();
  const kisi = new Map(d.kisiler.map((k) => [k.id, k]));
  kaydet({
    ...d,
    gundemPaylasim: {
      birimler: [...new Set(birimler)].filter((b) => b !== "muhabir"),
      kisiler: [...new Set(kisiler)].filter((id) => { const k = kisi.get(id); return k && !kisitliKisi(k) && !k.hesapYoneticisi; }),
    },
  });
  return true;
};

/*
 * Eş öneriyi asıl öneriye katar (oneriPlanlari.ts → esOneriler): kopyanın plan
 * bağları (gelişme, canlı, paket, haftalık kalem), yazışması, hareketleri ve takip
 * satırları asıla geçer, kopya silinir. Asıl karar bekliyorsa kopyanın kararı
 * (plana eklendi, gündem…) asıla geçer; plan durumu sonra kayda göre kurulur.
 * Değişmeyen öğenin nesnesine dokunulmuyor (fark nesne kimliğiyle).
 */
export const oneriBirlestir = (ben: Kisi, asilId: string, kopyaId: string) => {
  const d = getir();
  const asil = oneriBul(d, asilId);
  const kopya = oneriBul(d, kopyaId);
  if (!asil || !kopya || asil === kopya || !oneriBirlestirebilir(ben, asil, kopya)) return false;
  const tasi = <T extends { oneriId?: string }>(l: T[]): T[] => (l.some((x) => x.oneriId === kopyaId) ? l.map((x) => (x.oneriId === kopyaId ? { ...x, oneriId: asilId } : x)) : l);
  const kararBekliyor = asil.durum === "yeni" || asil.durum === "degerlendiriliyor";
  const kopyaKarari = kararBekliyor && kopya.durum !== "yeni" && kopya.durum !== "degerlendiriliyor";
  let yeniAsil: Oneri = {
    ...asil,
    ...(kopyaKarari && {
      durum: kopya.durum,
      ...(kopya.planId && { planId: kopya.planId }),
      ...(kopya.planTarihi && { planTarihi: kopya.planTarihi }),
      ...(kopya.paketId && { paketId: kopya.paketId }),
      ...(kopya.gerekce && { gerekce: kopya.gerekce }),
      ...(kopya.hafta && { hafta: kopya.hafta }),
      ...(kopya.haftaGunu && { haftaGunu: kopya.haftaGunu }),
    }),
    ...((kopya.satirlar?.length ?? 0) > 0 && { satirlar: [...(asil.satirlar ?? []), ...kopya.satirlar!].sort((a, b) => a.zaman.localeCompare(b.zaman)) }),
  };
  /*
   * Yeni gelen öneri katılınca içeriği kaybolmasın (kullanıcı: muhabir "önceki benzer önerime kat" dedi,
   * katınca öneri kayboldu: asılın eski metni kalıyor, kopyanın metni siliniyordu; asıl arşivdeyse
   * birleşen öneri de arşivde görünmüyordu). Kopya daha yeniyse metin alanları ondan; asılın eski
   * metni satırlara not olarak düşer; bağlantı ve görseller birleşir. Asıl arşivde, kopya değilse
   * birleşen öneri arşivden çıkar, kopyanın durumunu alır. Planlamacının elle yeniden girdiği kopya
   * (`giren`) muhabirin metnini değiştirmez.
   */
  if (kopya.zaman > asil.zaman && !kopya.giren) {
    const icerik = (["haberBasligi", "gelisme", "paketBasligi", "islemeFikri", "gorselIsleme", "teslimTahmini", "ekMasraf", "masraflar", "programId", "programAdaylari", "bicim", "tur", "sahaGerekli", "saha", "hedefTarih", "bitisTarih", "hafta", "haftaGunu", "ulke", "baslikId"] as const).reduce(
      (o, a) => (kopya[a] !== undefined && kopya[a] !== "" ? { ...o, [a]: kopya[a] } : o),
      {} as Partial<Oneri>,
    );
    const eski = { zaman: asil.zaman, metin: [asil.haberBasligi, asil.gelisme].filter((x) => x?.trim()).join(" — ") };
    const birlesik = <T,>(a?: T[], b?: T[], anahtar: (x: T) => string = (x) => JSON.stringify(x)) => {
      const l = [...(a ?? []), ...(b ?? [])].filter((x, i, t) => t.findIndex((y) => anahtar(y) === anahtar(x)) === i);
      return l.length ? l : undefined;
    };
    yeniAsil = {
      ...yeniAsil,
      ...icerik,
      zaman: kopya.zaman,
      satirlar: [...(yeniAsil.satirlar ?? []), ...(eski.metin ? [eski] : [])].sort((a, b) => a.zaman.localeCompare(b.zaman)),
      baglantilar: birlesik(asil.baglantilar, kopya.baglantilar),
      gorseller: birlesik(asil.gorseller, kopya.gorseller),
    };
  }
  if (oneriArsivde(asil) && !oneriArsivde(kopya)) {
    const { arsiv: _a, ...x } = yeniAsil;
    yeniAsil = { ...x, ...(["reddedildi", "geriCekildi"].includes(asil.durum) && { durum: kopya.durum }), arsivdenCikti: simdi() };
  }
  const yzVar = d.yzGorusleri?.some((x) => x.oneriId === asilId);
  let y: Durum = {
    ...d,
    gelismeler: tasi(d.gelismeler),
    canliYayinlar: tasi(d.canliYayinlar),
    paketler: tasi(d.paketler),
    mesajlar: tasi(d.mesajlar ?? []),
    ...(d.mesajTepkileri && { mesajTepkileri: tasi(d.mesajTepkileri) }),
    hareketler: tasi(d.hareketler),
    haftalik: d.haftalik.some((h) => h.kalemler.some((k) => k.oneriId === kopyaId)) ? d.haftalik.map((h) => (h.kalemler.some((k) => k.oneriId === kopyaId) ? { ...h, kalemler: tasi(h.kalemler) } : h)) : d.haftalik,
    // Asılın yapay zeka görüşü varsa kopyanınki gider (öneri başına bir görüş).
    ...(d.yzGorusleri && { yzGorusleri: yzVar ? d.yzGorusleri.filter((x) => x.oneriId !== kopyaId) : tasi(d.yzGorusleri) }),
  };
  yeniAsil = oneriPlanaGore(y, yeniAsil);
  y = {
    ...y,
    oneriler: y.oneriler.filter((x) => x.id !== kopyaId).map((x) => (x.id === asilId ? yeniAsil : x.kopyaKaynagi === kopyaId ? { ...x, kopyaKaynagi: asilId } : x)),
  };
  kaydet(hareketYaz(y, { kisiId: ben.id, tip: "onerilerBirlestirildi", oneriId: asilId, veri: { baslik: kopya.haberBasligi } }));
  return true;
};

/*
 * Plandaki paketi ya da gelişmeyi muhabirin önerisine bağlar (oneriPlanlari.ts →
 * baglanabilirKayitlar): kayda yalnız `oneriId` yazılır, planın içeriğine, paketin
 * durumuna ve onayına dokunulmaz; öneri kayda göre "plana eklendi" olur. Muhabire
 * yeni görev ya da iptal gitmez.
 */
export const oneriPlandakineBagla = (ben: Kisi, oneriId: string, kayit: { tur: "paket" | "gelisme"; id: string }) => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  if (!o || !(oneriDuzenleyebilir(ben, o) || teklifKarariVerebilir(ben, o) || ben.hesapYoneticisi)) return false;
  if (!baglanabilirKayitlar(d, o).some((x) => x.tur === kayit.tur && x.id === kayit.id)) return false;
  let y: Durum =
    kayit.tur === "paket"
      ? { ...d, paketler: d.paketler.map((x) => (x.id === kayit.id ? { ...x, oneriId } : x)) }
      : { ...d, gelismeler: d.gelismeler.map((x) => (x.id === kayit.id ? { ...x, oneriId } : x)) };
  const yeni = oneriPlanaGore(y, o.durum === "planaEklendi" ? o : { ...o, durum: "degerlendiriliyor" });
  y = { ...y, oneriler: y.oneriler.map((x) => (x.id === oneriId ? yeni : x)) };
  kaydet(hareketYaz(y, { kisiId: ben.id, tip: "oneriPlandakineBaglandi", oneriId, planId: yeni.planId, veri: { kayit: kayit.tur } }));
  return true;
};

/* --- Gündem sepeti: kişinin kendi parçaları --- */

export const gundemSepeteEkle = (ben: Kisi, p: Omit<SepetParcasi, "id" | "zaman">) => {
  const d = getir();
  const metin = p.metin.trim();
  if (!gundemGorebilir(d, ben) || !metin) return false;
  const eski = d.gundemSepetleri?.[ben.id] ?? [];
  // Aynı parça ikinci kez eklenmez: paragrafın "+"sına iki kez basılabiliyor.
  if (eski.some((x) => x.metin === metin && x.baglanti === p.baglanti)) return true;
  kaydet({ ...d, gundemSepetleri: { ...d.gundemSepetleri, [ben.id]: [...eski, { ...p, metin, id: kimlik("sp"), zaman: simdi() }] } });
  return true;
};

export const gundemSepettenCikar = (ben: Kisi, id?: string) => {
  const d = getir();
  const eski = d.gundemSepetleri?.[ben.id];
  if (!eski) return false;
  const kalan = id ? eski.filter((x) => x.id !== id) : [];
  const yeni = { ...d.gundemSepetleri };
  if (kalan.length) yeni[ben.id] = kalan;
  else delete yeni[ben.id];
  kaydet({ ...d, gundemSepetleri: yeni });
  return true;
};

export const gundemKaynaklariKaydet = (ben: Kisi, liste: GundemKaynagi[]) => {
  if (!ben.hesapYoneticisi) return false;
  const temiz = liste.filter((k) => k.ad.trim() && /^https:\/\//.test(k.adres.trim())).map((k) => ({ ...k, ad: k.ad.trim(), adres: k.adres.trim() }));
  if (!temiz.length) return false;
  const d = getir();
  // Değişmeyen kaynağın nesnesi aynı kalsın: gerçek kipte yalnız değişen belge yazılır.
  const eski = new Map((d.gundemKaynaklari ?? []).map((k) => [k.id, k]));
  kaydet({ ...d, gundemKaynaklari: temiz.map((k) => { const e = eski.get(k.id); return e && JSON.stringify(e) === JSON.stringify(k) ? e : k; }) });
  return true;
};

export const notEkle = (ben: Kisi, paketId: string, metin: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || !metin.trim() || !paketGorebilir(ben, p, d)) return false;
  d = paketGuncelle(d, paketId, (x) => ({ ...x, notlar: [...x.notlar, { id: kimlik("n"), kisiId: ben.id, zaman: simdi(), metin: metin.trim() }] }));
  d = bahset(d, ben, metin, { yol: `#/paketler/${paketId}`, baslik: p.baslik });
  const sahip = paketSahibi(p);
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "notEklendi", paketId, planId: p.planId, veri: { sahip: sahip ?? "" } }));
  return true;
};

/*
 * Paketin notunu silmek (kullanıcı: planda satırın sonuna basılan not hiçbir yerden silinemiyordu): yazan ya da planı
 * düzenleyen, paketin aşaması ne olursa olsun; devralınmış planda yalnız kendi notu.
 */
export const paketNotuSilinebilir = (ben: Kisi, d: Durum, paketId: string, not: { kisiId: string }): boolean => {
  const p = paketBul(d, paketId);
  return !!p && paketGorebilir(ben, p, d) && (not.kisiId === ben.id || (yapabilir(ben, "planDuzenle") && planBul(d, p.planId)?.durum !== "devralindi"));
};

export const paketNotuSil = (ben: Kisi, paketId: string, notId: string) => {
  const d = getir();
  const p = paketBul(d, paketId);
  const not = p?.notlar?.find((n) => n.id === notId);
  if (!p || !not || !paketNotuSilinebilir(ben, d, paketId, not)) return false;
  kaydet(hareketYaz(paketGuncelle(d, paketId, (x) => ({ ...x, notlar: x.notlar.filter((n) => n.id !== notId), guncelleme: simdi() })), { kisiId: ben.id, tip: "notSilindi", paketId, planId: p.planId }));
  return true;
};

/* --- Yöneticinin müdahalesi: öncelik ve not; işi o an yürüten birime bildirim düşer --- */

export const oncelikDegistir = (ben: Kisi, paketId: string, oncelikli: boolean) => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || !mudahaleEdebilir(ben, p) || !!p.oncelikli === oncelikli) return false;
  d = paketGuncelle(d, paketId, (x) => ({ ...x, oncelikli: oncelikli || undefined }));
  const tip = oncelikli ? "paketOncelikli" : "paketOncelikKalkti";
  kaydet(hareketYaz(d, { kisiId: ben.id, tip, paketId, planId: p.planId, veri: { sahip: paketSahibi(p) ?? "" } }));
  return true;
};

export const yoneticiNotu = (ben: Kisi, paketId: string, metin: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || !metin.trim() || !mudahaleEdebilir(ben, p)) return false;
  d = paketGuncelle(d, paketId, (x) => ({
    ...x,
    notlar: [...x.notlar, { id: kimlik("n"), kisiId: ben.id, zaman: simdi(), metin: metin.trim(), yonetici: true }],
  }));
  d = bahset(d, ben, metin, { yol: `#/paketler/${paketId}`, baslik: p.baslik });
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "yoneticiNotu", paketId, planId: p.planId, veri: { sahip: paketSahibi(p) ?? "" } }));
  return true;
};


export type ProfilGirdisi = Partial<
  Pick<Kisi, "telefon" | "eposta" | "kisiselEposta" | "irtibat" | "kisaltma" | "sehir" | "digerUlkeler" | "bicimler" | "calisma" | "foto">
>;

/* Profil formunda listede olmayan şehir: Arapça adı zorunlu, ülkesi seçilir. */
export interface YeniSehir {
  ar: string;
  tr?: string;
  en?: string;
  ulke: Ulke;
}

/*
 * Aynı Arapça adlı şehir varsa (yerleşik ya da eklenmiş) o kullanılır:
 * iki kişi aynı şehri ayrı ayrı yazınca liste çoğalmasın.
 */
const sehirKur = (d: Durum, y: YeniSehir): { d: Durum; id: Sehir } => {
  const ar = y.ar.trim();
  const sade = (x: string) => x.trim().replace(/\s+/g, " ");
  const var_ = sehirListesi(d).find((s) => sade(sehirAdi(s, ciktiDili(), d)) === sade(ar));
  if (var_) return { d, id: var_ };
  const id = kimlik("s-");
  const ad = { ar, ...(y.tr?.trim() && { tr: y.tr.trim() }), ...(y.en?.trim() && { en: y.en.trim() }) };
  return { d: { ...d, sehirler: [...(d.sehirler ?? []), { id, ad, ulke: y.ulke }] }, id };
};

/**
 * Kişi eklerken (davet, giriş kodu) listede olmayan şehir: kişi kaydı henüz yok, şehir önce
 * kayda girsin, davet onun kimliğini taşısın. Aynı Arapça adlı şehir varsa o (sehirKur).
 */
export const sehirEkle = (ben: Kisi, y: YeniSehir): Sehir | null => {
  if (!y.ar.trim() || !(ben.hesapYoneticisi || hesapYetkisi(ben, "davet") || hesapYetkisi(ben, "hesapsizKisi"))) return null;
  const d = getir();
  const k = sehirKur(d, y);
  if (k.d !== d && !kaydet(k.d)) return null;
  return k.id;
};

/*
 * Kişinin şehri tek başına (Hesaplar'daki satır, kişi düzenleme penceresi).
 * Profili düzenleyebilen ya da kişi düzenleme yetkisi olan değiştirir.
 */
export const kisiSehri = (ben: Kisi, kisiId: string, sehir: Sehir | YeniSehir): boolean => {
  let d = getir();
  const kisi = kisiBul(d, kisiId);
  if (!kisi || !(profilDuzenler(ben, kisi) || hesapYetkisi(ben, "kisiDuzenle"))) return false;
  let id: Sehir;
  let eklendi = false;
  if (typeof sehir === "string") {
    if (!sehirListesi(d).includes(sehir)) return false;
    id = sehir;
  } else {
    if (!sehir.ar.trim()) return false;
    const k = sehirKur(d, sehir);
    eklendi = k.d !== d;
    d = k.d;
    id = k.id;
  }
  if (id === kisi.sehir && !eklendi) return true;
  // Dış muhabirin ünvanı şehrinden ("<Şehir> muhabiri"): şehirle birlikte değişiyor.
  d = { ...d, kisiler: d.kisiler.map((k) => (k.id === kisiId ? yerUnvaniUygula({ ...k, sehir: id }) : k)) };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "profilGuncellendi", veri: { muhabir: kisiId, sehir: id } }));
  return true;
};

/*
 * Görev postasının ekranından muhabire adres ekleme (kullanıcı: adres eklenince o ekranda hemen görünsün). Kurum adresi
 * alanına yazılır: giriş adresine dokunmaz, hesabı açık kişide de geçerli. Adres başkasınınsa yazılmaz.
 */
export const muhabirAdresiEkle = (ben: Kisi, kisiId: string, adres: string): "tamam" | "gecersiz" | "kayitli" | "yetkisiz" => {
  const d = getir();
  const k = kisiBul(d, kisiId);
  const a = adres.trim().toLowerCase();
  if (!k || !profilDuzenler(ben, k)) return "yetkisiz";
  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(a) || girisAdi(a)) return "gecersiz";
  if (d.kisiler.some((x) => x.id !== kisiId && [x.eposta, x.kurumEposta, x.kisiselEposta].some((y) => y?.toLowerCase() === a))) return "kayitli";
  return kaydet(hareketYaz({ ...d, kisiler: d.kisiler.map((x) => (x.id === kisiId ? { ...x, kurumEposta: a } : x)) }, { kisiId: ben.id, tip: "profilGuncellendi", veri: { muhabir: kisiId } })) ? "tamam" : "yetkisiz";
};

export const profilGuncelle = (ben: Kisi, kisiId: string, g: ProfilGirdisi, yeniSehir?: YeniSehir) => {
  let d = getir();
  const kisi = kisiBul(d, kisiId);
  if (!kisi || !profilDuzenler(ben, kisi)) return false;
  if (yeniSehir) {
    if (!yeniSehir.ar.trim()) return false;
    const k = sehirKur(d, yeniSehir);
    d = k.d;
    g = { ...g, sehir: k.id };
  }
  /* Kişi kendi çalışma biçimini değiştiremez: sözleşme Planlama ve Yönetim'in kaydı. */
  const izinli = ben.id === kisiId && !yapabilir(ben, "profilDuzenle") ? { ...g, calisma: undefined } : g;
  const temiz = Object.fromEntries(Object.entries(izinli).filter(([, x]) => x !== undefined)) as ProfilGirdisi & Pick<Kisi, "kurumEposta">;
  if ("foto" in g && g.foto === undefined) temiz.foto = undefined;
  // Kod hesabında giriş adresi değişmez (kural da yazdırmıyor); formdaki kurumsal adres kurum adresidir.
  if (girisAdi(kisi.eposta) && temiz.eposta !== undefined) {
    if (!girisAdi(temiz.eposta)) temiz.kurumEposta = temiz.eposta.trim().toLowerCase();
    delete temiz.eposta;
  }
  // Etkin hesapta `eposta` Firebase'deki giriş adresi: profilden değişirse kayıt hesaptan kopar. Değişimi "Düzenle"deki aktivasyon akışı (kisiEpostasi).
  // Yazılan adres atılmaz, kurum adresi olur (kullanıcı: profile eklenen adres kayboluyor, görev postası "e-posta yok" diyordu).
  if (GERCEK && !kisi.hesapsiz && temiz.eposta !== undefined) {
    const yeni = temiz.eposta.trim().toLowerCase();
    if (yeni !== (kisi.eposta ?? "").toLowerCase() || kisi.kurumEposta) temiz.kurumEposta = yeni === (kisi.eposta ?? "").toLowerCase() ? "" : yeni;
    delete temiz.eposta;
  }
  d = { ...d, kisiler: d.kisiler.map((k) => (k.id === kisiId ? yerUnvaniUygula({ ...k, ...temiz }) : k)) };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "profilGuncellendi", veri: { muhabir: kisiId } }));
  return true;
};

/* --- E-postayla gelen yanıtlar --- */

export interface YanitSonucu {
  durum: YanitDurum | "tekrar";
  yanitId?: string;
  oneriId?: string;
}

/*
 * Gelen e-postayı işler: gönderen muhabire, konudaki etiket çağrıya
 * bağlanıyor; alıntı ayıklanıyor; kısa "önerim yok" yanıtı öneri listesini
 * doldurmuyor; gerisi olduğu gibi tek öneri olarak düşüyor (bölmeyi plancı
 * yapıyor). Eşleşmeyen e-posta kaybolmuyor, ayrı listede bekliyor. Aynı
 * Message-ID ikinci kez işlenmiyor. Sunucu fazında posta kutusunu izleyen
 * hizmet de bunu çağıracak; tarayıcıda yalnız Planlama içe aktarabiliyor.
 */
export const epostaYanitiIsle = (ben: Kisi | undefined, gelen: GelenEposta, kaynak: Yanit["kaynak"], cagriZorla?: Cagri): YanitSonucu | null => {
  if (kaynak === "iceAktarma" && !yapabilir(ben, "cagriHazirla")) return null;
  let d = getir();
  if (gelen.mesajKimligi && d.yanitlar.some((y) => y.mesajKimligi === gelen.mesajKimligi)) return { durum: "tekrar" };
  const zaman = gelen.zaman ?? simdi();
  const kisi = gondereniBul(d, gelen.kimden);
  // Kutudan gelen postada çağrıyı konudan çözen önceden buldu; tahmine bırakma.
  const cagri = cagriZorla ?? cagriyiBul(d, gelen.konu, zaman, kisi);
  const metin = yeniMetin(gelen.metin) || gelen.metin.trim();
  const durum: YanitDurum = !kisi || !cagri ? "eslesmedi" : bosYanitMi(metin) ? "oneriYok" : "oneri";
  const yanit: Yanit = {
    id: kimlik("y"),
    cagriId: cagri?.id,
    kisiId: kisi?.id,
    kimden: gelen.kimden.trim(),
    kimdenAd: gelen.kimdenAd,
    konu: gelen.konu,
    metin,
    tamMetin: gelen.metin,
    zaman,
    mesajKimligi: gelen.mesajKimligi,
    ekler: gelen.ekler ?? [],
    durum,
    kaynak,
  };
  d = { ...d, yanitlar: [yanit, ...d.yanitlar] };
  return { durum, yanitId: yanit.id, oneriId: yanitiYerlestir(d, yanit) };
};

/*
 * Kutudan çekilen posta çağrıya verilmiş muhabir yanıtıysa öneri akışına da
 * girer; sohbette de kalır (kullanıcı: sohbet olduğu gibi dursun, işe yarayan
 * öneriye aktarılsın; öneri her halükarda Planlama'nın kontrolünden geçiyor).
 * - Konuda ND-/HP- etiketi: o çağrı. Gönderen tanınmıyorsa "eşleşmedi" olarak
 *   saklanır, Gelen yanıtlar'da elle bağlanır. Tanınıyor ama çağrının alıcısı
 *   ve muhabir değilse (planlamacının kendi yanıtı, grubun geri dönen postası)
 *   alınmaz: yoksa onun adına öneri açılırdı.
 * - Etiket silinmişse: gönderen o çağrının BCC'sinde ve konu çağrının
 *   konusuyla aynı olmalı; yoksa muhabirin her postası öneri olurdu.
 */
export const cagriYanitiysaIsle = (ben: Kisi, gelen: GelenEposta): YanitSonucu | null => {
  const d = getir();
  if (gelen.mesajKimligi && d.yanitlar.some((y) => y.mesajKimligi === gelen.mesajKimligi)) return null;
  const kisi = gondereniBul(d, gelen.kimden);
  const muhabirMi = (k: Kisi) => k.birim === "muhabir" || icMuhabirMi(k);
  const etiket = etiketBul(gelen.konu);
  if (etiket) {
    const cagri = d.cagrilar.find((c) => c.etiket === etiket);
    if (!cagri) return null;
    if (kisi && !cagri.bcc.includes(kisi.id) && !muhabirMi(kisi)) return null;
    return epostaYanitiIsle(ben, gelen, "posta", cagri);
  }
  if (!kisi) return null;
  const cekirdek = (konu: string) => postaKonuCekirdegi(konu.replace(/\[[^\]]*\]/g, ""));
  const konu = cekirdek(gelen.konu);
  if (!konu) return null;
  const cagri = [...d.cagrilar]
    .filter((c) => c.bcc.includes(kisi.id) && cagriKonulari(c.tarih, c.tur).some((k) => cekirdek(k) === konu))
    .sort((a, b) => b.zaman.localeCompare(a.zaman))[0];
  return cagri ? epostaYanitiIsle(ben, gelen, "posta", cagri) : null;
};

/* Postanın imza ve görsel izinden arınmış gövdesi: içerik karşılaştırmasında imzadaki ad, ünvan ve adres sözcük sayılmasın. */
const yanitSade = (y: Yanit, kisi?: Kisi) => {
  const ad = [y.kimdenAd, ...(kisi ? (typeof kisi.ad === "object" ? [kisi.ad.tr, kisi.ad.ar, kisi.ad.en] : [kisi.ad]) : [])].filter(Boolean).join(" ");
  return postaMetniSadelestir(y.metin, ad) || y.metin;
};
/* Öneri bu çağrının günü için mi: çağrıya bağlı, ya da çağrı sonradan açıldıysa aynı gün/hafta. */
const cagrininOnerisi = (o: Oneri, c: Cagri) => (o.cagriId ? o.cagriId === c.id : cagriTuru(c) === "haftalik" ? o.hafta === c.tarih : o.hedefTarih === c.tarih);

/* Eşleşmiş yanıt: öneri ya da "önerisi yok" hareketi; eşleşmemiş yalnız saklanıyor. */
const yanitiYerlestir = (d: Durum, y: Yanit): string | undefined => {
  const kisi = kisiBul(d, y.kisiId);
  const cagri = d.cagrilar.find((c) => c.id === y.cagriId);
  if (!kisi || !cagri || y.durum === "eslesmedi") {
    kaydet(d);
    return undefined;
  }
  if (y.durum === "oneriYok") {
    kaydet(hareketYaz(d, { kisiId: kisi.id, tip: "yanitOneriYok", veri: { tarih: cagri.tarih } }));
    return undefined;
  }
  /*
   * Aynı muhabirin aynı çağrıya sonraki postası (Planlama sordu, muhabir
   * açtı) yeni öneri açmasın: metni o önerinin altına satır olarak girer,
   * Planlama'ya bildirim gider. Reddedilmiş ya da geri çekilmişse yeni öneri.
   */
  const onceki = d.oneriler.find((o) => o.cagriId === cagri.id && o.muhabirId === kisi.id && o.kanal === "eposta" && o.durum !== "reddedildi" && o.durum !== "geriCekildi");
  if (onceki) {
    const yeni: Oneri = { ...onceki, satirlar: [...(onceki.satirlar ?? []), { zaman: y.zaman, metin: y.metin }] };
    d = { ...d, oneriler: d.oneriler.map((o) => (o.id === onceki.id ? yeni : o)) };
    kaydet(hareketYaz(d, { kisiId: kisi.id, tip: "takipSatiriEklendi", oneriId: onceki.id, veri: { sahip: "planlama", kanal: "eposta" } }));
    return onceki.id;
  }
  /*
   * Muhabir aynı öneriyi sistemden de göndermişse (kullanıcı: bazıları ikisinden
   * de gönderiyor, liste çift doluyordu) posta yeni öneri açmaz: o öneriye bağlanır,
   * kartında "Orijinal e-posta" görünür. Postada başka bir öneri de varsa oradan
   * "Bu yanıttan öneri ayır"la açılır.
   */
  const sade = yanitSade(y, kisi);
  const sistemde = d.oneriler.find((o) => o.muhabirId === kisi.id && o.kanal !== "eposta" && o.durum !== "reddedildi" && o.durum !== "geriCekildi" && cagrininOnerisi(o, cagri) && ayniIcerik(oneriIcerigi(o), sade));
  if (sistemde) {
    d = { ...d, oneriler: d.oneriler.map((o) => (o.id === sistemde.id && !o.yanitId ? { ...o, yanitId: y.id } : o)) };
    kaydet(hareketYaz(d, { kisiId: kisi.id, tip: "postaOneriyeBaglandi", oneriId: sistemde.id, veri: { kanal: "eposta" } }));
    return sistemde.id;
  }
  const oneri = yanittanOneriTaslagi(y, kisi, cagri, kimlik("o"));
  d = { ...d, oneriler: [oneri, ...d.oneriler] };
  kaydet(hareketYaz(d, { kisiId: kisi.id, tip: "oneriGeldi", oneriId: oneri.id, veri: { sahip: "planlama", kanal: "eposta" } }));
  return oneri.id;
};

/** Eşleşmeyen yanıtı muhabire (ve gerekirse çağrıya) bağlar; sonra eşleşmiş gibi yerleşir. */
export const yanitBagla = (ben: Kisi, yanitId: string, kisiId: string, cagriId: string): YanitSonucu | null => {
  if (!yapabilir(ben, "oneriDegerlendir")) return null;
  let d = getir();
  const y = d.yanitlar.find((x) => x.id === yanitId);
  if (!y || y.durum !== "eslesmedi" || !kisiBul(d, kisiId) || !d.cagrilar.some((c) => c.id === cagriId)) return null;
  const durum: YanitDurum = bosYanitMi(y.metin) ? "oneriYok" : "oneri";
  const yeni = { ...y, kisiId, cagriId, durum };
  d = { ...d, yanitlar: d.yanitlar.map((x) => (x.id === yanitId ? yeni : x)) };
  return { durum, yanitId, oneriId: yanitiYerlestir(d, yeni) };
};

/* --- Gelen posta sohbeti (öneri-yanıt akışından ayrı) --- */

export interface PostaSonucu {
  durum: "eklendi" | "tekrar";
  mesajId?: string;
  konuKimligi?: string;
}

/*
 * Gelen postayı sohbete ekler: ekler atılıyor (yalnız ad kalıyor), alıntı ve
 * imza ayıklanıyor, konunun çekirdeğine göre iplikçiğe bağlanıyor ("RE:",
 * "FW:", "رد:" aynı sohbette). Aynı Message-ID ikinci kez eklenmiyor. Bugün
 * Planlama Outlook'tan içe aktarıyor; sunucu fazında posta kutusunu izleyen
 * hizmet (EWS/Graph) de bunu çağıracak, tarayıcıyla sunucu ayrışmasın.
 */
export const postaIsle = (ben: Kisi | undefined, gelen: GelenEposta, kaynak: PostaMesaji["kaynak"], grup?: string): PostaSonucu | null => {
  if (kaynak === "iceAktarma" && !yapabilir(ben, "cagriHazirla")) return null;
  const d = getir();
  const mevcut = d.postaMesajlari ?? [];
  if (gelen.mesajKimligi && mevcut.some((m) => m.mesajKimligi === gelen.mesajKimligi)) return { durum: "tekrar" };
  const metin = yeniMetin(gelen.metin) || gelen.metin.trim();
  const cekirdek = postaKonuCekirdegi(gelen.konu);
  const sunucuKonu = gelen.konuKimligi?.trim();

  /*
   * Kendi gönderdiğimiz posta grup CC'de olduğu için kutumuza geri düşüyor.
   * Yeni mesaj sayma (balon çiftlenirdi); ekrandaki giden balonu bul, kimliğini
   * öğren. Yeni postada ipliğin sunucudaki kimliği gönderirken bilinmiyordu:
   * öğrenilince iplik o kimliğe taşınıyor, sonraki yanıtlar oraya düşüyor.
   */
  const duz = (x: string) => x.replace(/\s+/g, " ").trim();
  const zamanFarki = (a: string) => Math.abs(new Date(a).getTime() - new Date(gelen.zaman ?? simdi()).getTime());
  // Gönderen de aynı olmalı: muhabir bizim kısa postamızla aynı sözle başlayan yanıt yazınca kendi yankımız sanılıp yutuluyordu.
  const gonderen = gelen.kimden?.trim().toLowerCase();
  const esGiden = mevcut.find(
    (m) =>
      m.giden &&
      !m.mesajKimligi &&
      (!gonderen || !m.kimden || m.kimden.trim().toLowerCase() === gonderen) &&
      duz(metin).startsWith(duz(m.metin).slice(0, 200)) &&
      zamanFarki(m.zaman) < 6 * 3600_000,
  );
  if (esGiden) {
    const eskiKonu = esGiden.konuKimligi;
    const yeniKonu = sunucuKonu || eskiKonu;
    kaydet({
      ...d,
      postaMesajlari: mevcut.map((m) =>
        m === esGiden ? { ...m, mesajKimligi: gelen.mesajKimligi, konuKimligi: yeniKonu } : m.konuKimligi === eskiKonu && yeniKonu !== eskiKonu ? { ...m, konuKimligi: yeniKonu } : m,
      ),
    });
    return { durum: "tekrar", konuKimligi: yeniKonu };
  }

  /*
   * İplik: sunucunun kimliği; o kimlikte sohbet yoksa ama aynı konuyla buradan
   * açılmış sohbet varsa (yeni posta, kimliği henüz öğrenilmemiş) ona katıl.
   */
  /*
   * Sunucunun kimliğinde sohbet yoksa aynı konu çekirdeğiyle (yeterince uzun)
   * var olan sohbete katıl: Yahoo'dan ya da Rusça Outlook'tan gelen yanıt yeni
   * yazışma kimliğiyle geliyor, aynı postanın yanıtı ayrı sohbet açıyordu.
   */
  const ayniKonu = sunucuKonu && !mevcut.some((m) => m.konuKimligi === sunucuKonu) && cekirdek.length >= 12
    ? mevcut.find((m) => postaKonuCekirdegi(m.konu) === cekirdek && (!grup || !m.grup || m.grup === grup.trim().toLowerCase()))
    : undefined;
  const konuKimligi =
    sunucuKonu && !mevcut.some((m) => m.konuKimligi === sunucuKonu) && cekirdek && mevcut.some((m) => m.konuKimligi === cekirdek)
      ? cekirdek
      : ayniKonu?.konuKimligi || sunucuKonu || cekirdek || kimlik("pk");
  const g = grup?.trim().toLowerCase();
  const kucukListe = (l?: string[]) => (l ?? []).map((a) => a.trim().toLowerCase()).filter(Boolean);
  const mesaj: PostaMesaji = {
    id: kimlik("pm"),
    konuKimligi,
    kimden: gelen.kimden.trim(),
    kimdenAd: gelen.kimdenAd,
    konu: gelen.konu,
    metin,
    tamMetin: gelen.metin,
    zaman: gelen.zaman ?? simdi(),
    mesajKimligi: gelen.mesajKimligi,
    ekler: gelen.ekler ?? [],
    kaynak,
    ...(g ? { grup: g } : {}),
    ...(gelen.kime?.length ? { kime: kucukListe(gelen.kime) } : {}),
    ...(gelen.cc?.length ? { cc: kucukListe(gelen.cc) } : {}),
  };
  kaydet({ ...d, postaMesajlari: [mesaj, ...mevcut] });
  // Kendi gönderdiğimizin yankısı yukarıda ayıklandı; kalan (kutudan ya da elle içe aktarılan) muhabirin postası olabilir.
  // Sıra yazışmanın sırası: metin parçaları, video, slug (aynı postada üçü birden de olabilir).
  postaMetniniIsle(ben, gelen, mesaj.id);
  postaVideosunuIsle(ben, gelen);
  postaSlugunuIsle(ben, gelen);
  return { durum: "eklendi", mesajId: mesaj.id, konuKimligi };
};

/*
 * Posta › geçmiş postaları tara (kullanıcı: özellik gelmeden Posta'ya düşen video yanıtları
 * işlenmemişti, hangisinin neden takıldığı da görünsün). Son 45 günün gelen postaları aynı
 * kuralla; en yeni önce: aynı pakete sonradan düzeltilmiş bağlantı geldiyse o yazılsın, eskisi
 * "dolu" kalsın. Yeniden basmak zararsız: yazılan paket dolu sayılır.
 */
/*
 * Açıklamayı postadan al, paketin kendi sayfasından (kullanıcı: daha önce yapılan haberlerin, özellikle stok
 * haberlerin açıklaması postadan çekilemiyordu; Düzenle penceresi yalnız onaylı, stokta bekleyen ve özel yayın
 * paketinde açılıyor). Yalnız kuralın o paket için bulduğu postalardan biri (postadakiMukaddimeler); iptal
 * edilmiş pakette değil. Eski açıklama hareketin verisinde kalır (geri dönülebilsin).
 */
export const paketAciklamasiniPostadanAl = (ben: Kisi, paketId: string, postaId: string): boolean => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || p.durum === "iptal" || !yapabilir(ben, "planDuzenle") || !postaGorebilir(ben) || !paketGorebilir(ben, p, d)) return false;
  const bulunan = postadakiMukaddimeler(d, p).find((x) => x.postaId === postaId);
  if (!bulunan || p.aciklama?.trim() === bulunan.metin) return false;
  d = paketGuncelle(d, p.id, (x) => ({ ...x, aciklama: bulunan.metin, guncelleme: simdi() }));
  return kaydet(hareketYaz(d, { kisiId: ben.id, tip: "mukaddimeAlindi", paketId: p.id, planId: p.planId, veri: { not: (p.aciklama ?? "").slice(0, 1500) } }));
};

/*
 * Videoyu postadan al, paket sayfasından (postadakiVideolar; planlamacı seçer). Paketin videosu yoksa ya da
 * Newsdesk iade ettiyse; geliş anı postanın saati. Hareket "videoGeldi", seçen planlamacı.
 */
export const paketVideosunuPostadanAl = (ben: Kisi, paketId: string, video: string): boolean => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || p.durum === "iptal" || !yapabilir(ben, "planDuzenle") || !postaGorebilir(ben) || !paketGorebilir(ben, p, d)) return false;
  if (p.video?.trim() && !p.videoIade) return false;
  const bulunan = postadakiVideolar(d, p).find((x) => x.video === video);
  if (!bulunan) return false;
  d = paketGuncelle(d, p.id, (x) => ({ ...x, video, videoZamani: bulunan.zaman, videoIade: undefined, guncelleme: simdi() }));
  return kaydet(hareketYaz(d, { kisiId: ben.id, tip: "videoGeldi", paketId: p.id, planId: p.planId, veri: { posta: "1", secen: ben.id } }));
};

export interface GecmisVideoSonucu {
  mesajId: string;
  konu: string;
  kimden: string;
  zaman: string;
  paketId?: string;
  /** Belirsizde gönderenin video bekleyen paketleri: pencerede biri seçilir. */
  adaylar?: string[];
  /** Belirsiz ve konusu hiçbir pakete uymuyor: pencerede kapalı "Paket seçilecek" grubunda. */
  konusuz?: true;
  durum: "yazildi" | "ilerledi" | PostaVideoNedeni;
}
export const gecmisPostaVideolari = (ben: Kisi): GecmisVideoSonucu[] | null => {
  if (!postaGorebilir(ben) || !postaTaramaAcik()) return null;
  const sinir = new Date(Date.now() - 45 * 86_400_000).toISOString();
  // Eskiden yeniye: aynı işe sonradan gelen bağlantı yerine geçtiği için en yenisi kalsın.
  const postalar = (getir().postaMesajlari ?? []).filter((m) => !m.giden && m.zaman >= sinir).sort((a, b) => a.zaman.localeCompare(b.zaman));
  const sonuc: GecmisVideoSonucu[] = [];
  for (const m of postalar) {
    const gelen: GelenEposta = { kimden: m.kimden, kimdenAd: m.kimdenAd, konu: m.konu, metin: m.tamMetin || m.metin, zaman: m.zaman, mesajKimligi: m.mesajKimligi };
    const r = postaVideoIncele(getir(), gelen);
    if (!r) continue;
    const ozet = { mesajId: m.id, konu: m.konu, kimden: m.kimdenAd || m.kimden, zaman: m.zaman };
    if ("neden" in r) {
      sonuc.push({ ...ozet, durum: r.neden, ...(r.paketler?.length === 1 && { paketId: r.paketler[0] }), ...(r.neden === "belirsiz" && r.paketler?.length && { adaylar: r.paketler }), ...(r.konusuz && { konusuz: true as const }) });
      continue;
    }
    const y = postaVideosunuIsle(ben, gelen, true);
    sonuc.push({ ...ozet, paketId: r.eslesme.paketId, durum: y === "ilerledi" ? "ilerledi" : y === "yazildi" ? "yazildi" : "durum" });
  }
  return sonuc;
};

/*
 * Görev postasının yanıtındaki video bağlantısı pakete (postaVideo.ts kuralı). Paket muhabirin
 * video durağındaysa muhabir sistemden göndermiş gibi ilerler (teslim anı postanın saati,
 * sıradaki masaya bildirim). Durağı yoksa (balonsuz, sonucu bekleyen paket) ya da metin
 * parçaları henüz dönmediyse yalnız bağlantı yazılır ve görevi gönderene haber gider; durak
 * gelince alan dolu açılır. Hareket muhabirin adıyla: işi o yaptı, tarayıcı yalnız aracı.
 */
/*
 * Aktarımın içinde video var mı (kullanıcı: WeTransfer'le gelen JPEG'ler Videolar'a düşüyordu): WeTransfer
 * bağlantısının dosyaları kapıdan (App kurar; aktarimKapi.ts). true/false bilindiğinde, null bilinemediğinde
 * (kapı yok, bağlantı süresi dolmuş, kota): bilinmeyince eskisi gibi yazılır, video kaçmasın.
 */
let aktarimVideoDogrula: ((url: string) => Promise<boolean | null>) | null = null;
export const aktarimDogrulayiciKur = (f: typeof aktarimVideoDogrula) => void (aktarimVideoDogrula = f);
export const postaVideosunuIsle = (ben: Kisi | undefined, gelen: GelenEposta, gecmis = false): "ilerledi" | "yazildi" | "belirsiz" | null => {
  if (!ben || !postaGorebilir(ben)) return null;
  const e = postaVideoEslesmesi(getir(), gelen);
  if (!e) return null;
  if ("belirsiz" in e) return "belirsiz";
  // WeTransfer'in içi bağlantıdan görünmüyor: önce kapıya sorulur, video yoksa yazılmaz (posta Posta'da kalır).
  const dogrula = aktarimVideoDogrula;
  if (!gecmis && dogrula && transferCoz(e.video)?.servis === "wetransfer") {
    void dogrula(e.video)
      .catch(() => null)
      .then((var_) => {
        if (var_ === false) return;
        // Beklerken başka sekme yazmış ya da paket değişmiş olabilir: kural yeniden.
        const y = postaVideoEslesmesi(getir(), gelen);
        if (y && !("belirsiz" in y) && y.paketId === e.paketId) eslesmeyiYaz(ben, gelen, y, gecmis);
      });
    return null;
  }
  return eslesmeyiYaz(ben, gelen, e, gecmis);
};

/*
 * Video sanılan aktarım (içinde yalnız fotoğraf, belge): ana videodan çıkar, ek bağlantılarda kalır (kayıp olmasın,
 * paketin sayfasında görünür), ana video olarak bir daha yazılmaz. Videolar sayfası WeTransfer'in içine bakınca
 * çağırıyor; videoYanlisPaket'in kaldırma yolu (aşama video durağına döner, teslim sayılmaz).
 */
export const videosuzBaglantiyiAyir = (ben: Kisi, paketId: string): boolean => {
  const p = paketBul(getir(), paketId);
  const url = p?.video?.trim();
  if (!p || !url || !videoYanlisPaket(ben, paketId)) return false;
  const y = paketGuncelle(getir(), paketId, (x) => ((x.ekVideolar ?? []).some((e) => e.url === url) ? x : { ...x, ekVideolar: [...(x.ekVideolar ?? []), { url, zaman: p.videoZamani ?? simdi(), ...(p.muhabirId && { kisiId: p.muhabirId }) }] }));
  return kaydet(y);
};

/* Eşleşen postanın videosu pakete (otomatik ya da tarama penceresinde seçilen paket). */
const eslesmeyiYaz = (ben: Kisi, gelen: GelenEposta, e: Extract<PostaVideoEslesmesi, { paketId: string }>, gecmis: boolean, secen?: string): "ilerledi" | "yazildi" | null => {
  let d = getir();
  const p = paketBul(d, e.paketId);
  const muhabir = kisiBul(d, p?.muhabirId);
  if (!p || !muhabir) return null;
  const zaman = gelen.zaman ?? simdi();
  // Öbür bağlantılar (rushes, ek görüntü) paketin ek listesinde; aynı adres ikinci kez girmez.
  const ekle = (x: Paket): Paket => {
    const yeni = e.digerleri.filter((y) => y.url !== x.video && !(x.ekVideolar ?? []).some((z) => z.url === y.url));
    return yeni.length ? { ...x, ekVideolar: [...(x.ekVideolar ?? []), ...yeni.map((y) => ({ url: y.url, ...(y.rushes && { rushes: true as const }), kisiId: muhabir.id, zaman }))] } : x;
  };
  const tur = adimTuru(p);
  // Görevi veren planlamacı her iki yolda da haber alır (zil; telefonu tercihine göre, kapı süzer).
  const kime = p.takdirBildirimi?.kisiId ?? ben.id;
  // Geçmiş tarama telefonu çaldırmaz: günler önceki video "şimdi geldi" diye çalmasın; zilde kayıt kalır.
  const telefon = () => !gecmis && kisiyeBildir({ kime, olay: "videoGeldi", paketId: p.id, metin: p.baslik, anahtar: `video-${e.video}` });
  // Konu tutmadan (gönderenden) ya da elle seçilen pakete yazıldıysa geçmişte görünsün: yanlışsa düzeltilir.
  const isaret = { ...(e.konusuz && { konusuz: "1" }), ...(secen && { secen }) };
  /*
   * Metin durağında kontroller bitmemişken video postayla geldiyse (kullanıcı: video gönderildiyse metin
   * işi bitmiş demek; planlama dışında kimse sistemi kullanmasa da aşama ilerlesin): bekleyen parçalar
   * "posta yoluyla geçildi" diye hazır sayılır, durak geçilir. Otomatik: kimseye sorumluluk yazılmaz.
   */
  const postaIleGec = tur === "metin" && parcaliMi(p) && !parcalarHazir(p) && !gecmis;
  if ((tur === "video" || (tur === "metin" && parcaliMi(p) && (parcalarHazir(p) || postaIleGec))) && adimYapabilir(muhabir, p)) {
    if (postaIleGec) kaydet(metniPostaIleGec(getir(), p.id, zaman, gelen.kimdenAd || gelen.kimden));
    // İşaret durağın kendi hareketine (ikinci bir "video geldi" hareketi bildirimi iki kez tetiklerdi).
    if (!adimIlerle(muhabir, p.id, { video: e.video, postaZamani: zaman, kime, ...(postaIleGec && { postaIle: true as const }), ...(Object.keys(isaret).length && { isaret }) })) return null;
    kaydet(paketGuncelle(getir(), p.id, (x) => ekle({ ...x, videoPosta: e.video })));
    telefon();
    return "ilerledi";
  }
  /*
   * Postadan yazılmış önceki bağlantı (aynı işe sonradan gelen posta): yeni olan ana video, eskisi kaybolmasın
   * diye ek listeye.
   */
  d = paketGuncelle(d, p.id, (x) => {
    const eski = x.video?.trim() && x.video !== e.video && !(x.ekVideolar ?? []).some((z) => z.url === x.video) ? [{ url: x.video, kisiId: muhabir.id, zaman: x.videoZamani ?? zaman }] : [];
    return ekle({ ...x, video: e.video, videoPosta: e.video, videoZamani: zaman, ...(eski.length && { ekVideolar: [...(x.ekVideolar ?? []), ...eski] }) });
  });
  if (!kaydet(hareketYaz(d, { kisiId: muhabir.id, tip: "videoGeldi", paketId: p.id, planId: p.planId, veri: { posta: "1", kime, ...isaret } }))) return null;
  telefon();
  return "yazildi";
};

/*
 * Tarama penceresinde belirsiz postanın paketi elle seçilir (kullanıcı: muhabirin birden çok paketi video
 * bekliyorken tahmin edilmesin, seçilsin). Yalnız gönderenin video bekleyen paketlerinden biri.
 */
export const postaVideosunuPaketeYaz = (ben: Kisi, mesajId: string, paketId: string): "ilerledi" | "yazildi" | null => {
  if (!postaGorebilir(ben) || !yapabilir(ben, "paketGorevVer") || !postaTaramaAcik()) return null;
  const d = getir();
  const m = (d.postaMesajlari ?? []).find((x) => x.id === mesajId);
  if (!m) return null;
  const gelen: GelenEposta = { kimden: m.kimden, kimdenAd: m.kimdenAd, konu: m.konu, metin: m.tamMetin || m.metin, zaman: m.zaman, mesajKimligi: m.mesajKimligi };
  const r = postaVideoIncele(d, gelen);
  // Seçilen paket kuralın adaylarından biri (belirsiz) ya da kuralın zaten götürdüğü paket (öbür belirsiz posta
  // yazılınca bu tek kalmış olabilir).
  const uygun = r && ("eslesme" in r ? r.eslesme.paketId === paketId : r.neden === "belirsiz" && !!r.paketler?.includes(paketId));
  if (!uygun) return null;
  const linkler = videoBaglantilari(gelen.metin);
  return eslesmeyiYaz(ben, gelen, { paketId, ...anaVideoSec(gelen.metin, linkler) }, true, ben.id);
};

/*
 * Yanlış pakete yazılmış video (kullanıcı: postadan konu tutmadan muhabirin video bekleyen tek paketine
 * yazıldı ama başka paketinindi; planlamacı kaldırabilsin, istersen doğru pakete taşısın). Muhabirin video
 * bekleyen öbür paketleri aday; videosu olan paket aday değil (iade edilmişse değildir).
 */
export const yanlisVideoAdaylari = (d: Durum, p: Paket): Paket[] =>
  d.paketler.filter(
    (x) =>
      x.id !== p.id &&
      !!p.muhabirId &&
      x.muhabirId === p.muhabirId &&
      !x.reddedildi &&
      !x.newsdeskRed &&
      ["onaylandi", "uretimde"].includes(x.durum) &&
      (!x.video?.trim() || !!x.videoIade) &&
      !(x.reddedilenVideolar ?? []).includes(p.video ?? ""),
  );

/*
 * Kaldırma: ana video ve aynı postayla gelen ek bağlantılar (aynı geliş anı) paketten çıkar, bağlantı
 * `reddedilenVideolar`'a yazılır (otomatik eşleşme ve geçmiş tarama bir daha buraya yazmasın). Video paketi
 * video durağından ilerletmişse paket o durağa (parçalı metinde metin durağına) döner ve teslim anı silinir:
 * geçersiz teslim performansa sayılmasın. Yayınlanmış ya da sonucu kapanmış balonsuz paketin aşaması değişmez.
 * Taşıma: seçilen pakete muhabirin postayla göndermiş olduğu gibi yazılır (video durağındaysa ilerler).
 */
export const videoYanlisPaket = (ben: Kisi, paketId: string, hedefId?: string): boolean => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || !p.video?.trim() || !yapabilir(ben, "paketGorevVer") || !paketGorebilir(ben, p, d)) return false;
  const hedef = hedefId ? paketBul(d, hedefId) : undefined;
  if (hedefId && (!hedef || !yanlisVideoAdaylari(d, p).some((x) => x.id === hedefId))) return false;
  const url = p.video.trim();
  const zaman = p.videoZamani;
  const ayni = (p.ekVideolar ?? []).filter((x) => !!zaman && x.zaman === zaman);
  const kalan = (p.ekVideolar ?? []).filter((x) => !ayni.includes(x));
  // Video durağı: akıştaki video durağı, yoksa parçalı metin (videoyla geçiliyor).
  const duraklar = p.uretim ? paketAkisi(p).duraklar : [];
  const vd = duraklar.find((x) => x.tur === "video") ?? duraklar.find((x) => x.parcali);
  const sira = (id?: string) => duraklar.findIndex((x) => x.id === id);
  const ilerlemis = !!vd && !p.yayinlandi && (p.durum === "tamamlandi" ? !!p.hazirlaniyor : p.durum === "uretimde" && sira(p.adim) > sira(vd.id));
  const z = simdi();
  d = paketGuncelle(d, p.id, ({ video: _v, videoZamani: _z, ekVideolar: _e, ...x }) => {
    const y: Paket = { ...x, ...(kalan.length && { ekVideolar: kalan }), reddedilenVideolar: [...new Set([...(x.reddedilenVideolar ?? []), url, ...ayni.map((e) => e.url)])], guncelleme: z };
    if (!ilerlemis || !vd) return y;
    const { hazirlaniyor: _h, yayinaHazir: _y, muhabirTeslimi: _t, ...g } = y;
    return { ...g, durum: "uretimde", adim: vd.id };
  });
  d = hareketYaz(d, { kisiId: ben.id, tip: "videoKaldirildi", paketId: p.id, planId: p.planId, veri: { ...(hedef && { baslik: hedef.baslik, hedefPaket: hedef.id }), ...(ilerlemis && vd && { adim: vd.id }) } });
  if (!kaydet(d)) return false;
  if (!hedef) return true;
  // Doğru pakete: muhabirin postayla gönderdiği gibi (eslesmeyiYaz'ın yolu); taşıyan harekette.
  const muhabir = kisiBul(getir(), hedef.muhabirId);
  if (!muhabir) return true;
  const isaret = { tasiyan: ben.id };
  const tur = adimTuru(hedef);
  const ekle = (x: Paket): Paket => (ayni.length ? { ...x, ekVideolar: [...(x.ekVideolar ?? []), ...ayni.filter((e) => !(x.ekVideolar ?? []).some((y) => y.url === e.url))] } : x);
  if ((tur === "video" || (tur === "metin" && parcaliMi(hedef) && parcalarHazir(hedef))) && adimYapabilir(muhabir, hedef)) {
    if (adimIlerle(muhabir, hedef.id, { video: url, ...(zaman && { postaZamani: zaman }), kime: ben.id, isaret })) {
      if (ayni.length) kaydet(paketGuncelle(getir(), hedef.id, ekle));
      return true;
    }
  }
  const y = paketGuncelle(getir(), hedef.id, ({ videoIade: _i, ...x }) => ekle({ ...x, video: url, videoZamani: zaman ?? z }));
  kaydet(hareketYaz(y, { kisiId: muhabir.id, tip: "videoGeldi", paketId: hedef.id, planId: hedef.planId, veri: isaret }));
  return true;
};

/* Ek bağlantılardan biri ana video olur, eski ana video ek listeye geçer (kullanıcı: yanlış seçilirse tek tıkla). */
export const anaVideoYap = (ben: Kisi, paketId: string, url: string) => {
  const d = getir();
  const p = paketBul(d, paketId);
  if (!p || !yapabilir(ben, "paketGorevVer") || !paketGorebilir(ben, p, d)) return false;
  const ek = (p.ekVideolar ?? []).find((x) => x.url === url);
  if (!ek) return false;
  const kalan = (p.ekVideolar ?? []).filter((x) => x.url !== url);
  const eski = p.video?.trim() ? [{ url: p.video, zaman: p.videoZamani ?? simdi(), ...(p.muhabirId && { kisiId: p.muhabirId }) }] : [];
  const y = paketGuncelle(d, paketId, (x) => ({ ...x, video: url, ekVideolar: [...eski, ...kalan] }));
  kaydet(hareketYaz(y, { kisiId: ben.id, tip: "anaVideoDegisti", paketId, planId: p.planId }));
  return true;
};

/*
 * Buradan gönderilen postayı (yanıt ya da yeni posta) sohbete giden balon
 * olarak ekler. Gerçek gönderim kapı üzerinden EWS'yle; alıcılar kapının
 * gerçekten gönderdiği listeden (grup CC'si dahil), "kim kime yazdı" doğru
 * görünsün. Grup CC'de olduğu için posta kutudan geri de gelir; postaIsle onu
 * bu balonla eşleştiriyor, çiftlemiyor.
 */
export const postaGidenEkle = (
  ben: Kisi,
  konuKimligi: string,
  konu: string,
  metin: string,
  grup?: string,
  alicilar?: { kime: string[]; cc?: string[] },
): string | null => {
  // Postayı gören herkes gönderebiliyor (kapı da öyle); yalnız çağrı hazırlayana bakınca Newsdesk'in gönderdiği posta sohbete yazılmıyordu.
  if (!postaGorebilir(ben)) return null;
  const d = getir();
  const g = grup?.trim().toLowerCase();
  const mesaj: PostaMesaji = {
    id: kimlik("pm"),
    konuKimligi,
    kimden: postaAdresi(ben) || (ben.eposta ?? ""),
    konu,
    metin,
    tamMetin: metin,
    zaman: simdi(),
    ekler: [],
    kaynak: "iceAktarma",
    giden: true,
    ...(g ? { grup: g } : {}),
    ...(alicilar?.kime.length ? { kime: alicilar.kime } : {}),
    ...(alicilar?.cc?.length ? { cc: alicilar.cc } : {}),
  };
  kaydet({ ...d, postaMesajlari: [mesaj, ...(d.postaMesajlari ?? [])] });
  return mesaj.id;
};

/*
 * Etiketsiz (grup bilgisi olmayan) eski sohbetleri bir gruba atar: kişiye
 * özel kimliğe geçmeden önce admin hesabından çekilenler ortak havuzda
 * duruyordu; herkese görünmesin diye bir kez admin kendi grubuna mal eder.
 * Yalnız tam yönetici, yalnız etiketsizlere dokunur.
 */
export const postaEtiketsizleriGruba = (ben: Kisi, grup: string): number => {
  if (!ben.hesapYoneticisi) return 0;
  const g = grup.trim().toLowerCase();
  if (!g) return 0;
  const d = getir();
  const mevcut = d.postaMesajlari ?? [];
  const etiketsiz = mevcut.filter((m) => !m.grup);
  if (!etiketsiz.length) return 0;
  kaydet({ ...d, postaMesajlari: mevcut.map((m) => (m.grup ? m : { ...m, grup: g })) });
  return etiketsiz.length;
};

/* Sohbeti izleriyle siler (Planlama temizliği); çağrı ve öneri akışına dokunmaz. */
// Ekranda birleşmiş sohbet birden çok iplik kimliğinden oluşabiliyor (Posta.tsx → sohbetleriKur); hepsi gider.
/*
 * Posta okundu bilgisi (postaOkuma.ts). Sohbete bakmak kendiliğinden yazıyor:
 * izlemede ya da eşitlenmeden yazılamıyorsa sessizce geçilir, her tıklamada
 * "kaydedilmedi" bildirimi çıkmasın.
 */
const postaOkumaYaz = (ben: Kisi, f: (o: PostaOkuma, d: Durum) => PostaOkuma | null) => {
  if (izlemede() || (GERCEK && !sunucuyaEsitMi())) return;
  const d = getir();
  const eski = d.postaOkunan?.[ben.id];
  const taban = new Date(Date.now() - ILK_TABAN_SAAT * 3600_000).toISOString();
  const yeni = f(eski ?? { taban, k: {} }, d);
  const sonuc = yeni ?? (eski ? null : { taban, k: {} });
  if (!sonuc || sonuc === eski) return;
  kaydet({ ...d, postaOkunan: { ...d.postaOkunan, [ben.id]: budanmis(sonuc, d.postaMesajlari ?? []) } });
};

/** Posta ekranı açılınca: ilk kez açana taban kurulur, grup değiştiyse yazılır (menü sayısı onu kullanıyor). */
export const postaOkumaBaslat = (ben: Kisi, grup: string) =>
  postaOkumaYaz(ben, (o) => ((o.grup ?? "") === grup ? null : { ...o, grup: grup || undefined }));

export const postaOkundu = (ben: Kisi, kimlikler: string[], zaman: string) => postaOkumaYaz(ben, (o) => okunduYap(o, kimlikler, zaman));

/** Postalar çekilince: kişinin kutusunda (Outlook) okunmamış olanlar okuma kaydına. */
export const postaOutlookOkunmamis = (ben: Kisi, okunmamis: string[]) =>
  postaOkumaYaz(ben, (o, d) => outlookOkunmamisYaz(o, gorunenPostalar(d, o.grup), okunmamis, simdi()));

export const postaOkunmadi = (ben: Kisi, kimlikler: string[], sonGelen: string, mesajKimligi?: string) => postaOkumaYaz(ben, (o) => okunmadiYap(o, kimlikler, sonGelen, mesajKimligi));

/** Hepsini okundu say: taban şimdi, iplik başına anlar gereksiz. */
export const postaHepsiOkundu = (ben: Kisi) => postaOkumaYaz(ben, (o) => ({ ...o, taban: simdi(), k: {} }));

export const postaSil = (ben: Kisi, konuKimligi: string | string[]): boolean => {
  if (!yapabilir(ben, "cagriHazirla")) return false;
  const d = getir();
  const mevcut = d.postaMesajlari ?? [];
  const silinen = new Set(typeof konuKimligi === "string" ? [konuKimligi] : konuKimligi);
  if (!mevcut.some((m) => silinen.has(m.konuKimligi))) return false;
  kaydet({ ...d, postaMesajlari: mevcut.filter((m) => !silinen.has(m.konuKimligi)) });
  return true;
};

export interface YanitOneriGirdisi {
  haberBasligi: string;
  gelisme: string;
  paketBasligi?: string;
  islemeFikri?: string;
  gorselIsleme?: string;
  teslimTahmini?: string;
  ekMasraf?: string;
  programId?: string;
  masraflar?: OneriMasrafGirdisi[];
  baglantilar?: string[];
  programAdaylari?: string[];
  /** Düzenleme formunda görseller (verilmezse önerinin görsellerine dokunulmaz). */
  gorseller?: OneriGorseli[];
  tur: IcerikTuru;
  bicim?: OneriBicimi;
  sahaGerekli: boolean;
  /** Saha görevi (saha.ts): verilmezse dokunulmaz, null kaldırır; verilip eksikse kaydedilmez. */
  saha?: SahaTalebi | null;
}

/* Düzeltme ve düzenlemede saha bloğu: verilmediyse önerininki kalır; takipte saha yok. */
const sahaGuncelle = (g: YanitOneriGirdisi, o: Oneri): Pick<Oneri, "saha" | "sahaGerekli"> | null => {
  if (g.saha === undefined) return { saha: o.saha, sahaGerekli: g.sahaGerekli || !!o.saha };
  if (g.saha === null || g.bicim === TAKIP_BICIMI) return { saha: undefined, sahaGerekli: g.sahaGerekli };
  const saha = sahaTemiz(g.saha);
  return saha ? { saha, sahaGerekli: true } : null;
};

/** Bir yanıtta birden çok öneri varsa plancı her birini ayrı öneri olarak açıyor; yanıt değişmiyor. */
export const yanittanOneri = (ben: Kisi, yanitId: string, g: YanitOneriGirdisi): string | null => {
  if (!yapabilir(ben, "oneriDegerlendir") || !g.haberBasligi.trim()) return null;
  let d = getir();
  const y = d.yanitlar.find((x) => x.id === yanitId);
  const kisi = kisiBul(d, y?.kisiId);
  const cagri = d.cagrilar.find((c) => c.id === y?.cagriId);
  if (!y || !kisi || !cagri) return null;
  const oneri: Oneri = {
    ...yanittanOneriTaslagi(y, kisi, cagri, kimlik("o")),
    haberBasligi: g.haberBasligi.trim(),
    gelisme: g.gelisme.trim(),
    paketBasligi: g.paketBasligi?.trim() || undefined,
    ...(g.islemeFikri?.trim() && { islemeFikri: g.islemeFikri.trim() }),
    ...(g.gorselIsleme?.trim() && { gorselIsleme: g.gorselIsleme.trim() }),
    ...(g.teslimTahmini && { teslimTahmini: g.teslimTahmini }),
    ...(g.ekMasraf?.trim() && { ekMasraf: g.ekMasraf.trim() }),
    ...(g.programId && { programId: g.programId }),
    ...oneriEkleri(g, g.bicim === TAKIP_BICIMI, kisi.id),
    tur: g.tur,
    bicim: g.bicim,
    sahaGerekli: g.sahaGerekli,
  };
  d = { ...d, oneriler: [oneri, ...d.oneriler] };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "oneriDuzenlendi", oneriId: oneri.id, veri: { sahip: "planlama" } }));
  return oneri.id;
};

/*
 * Planlama öneriyi her aşamada düzeltiyor: e-postadan düşen önerinin ilk
 * satırı, eksik ya da yanlış yazılmış başlık, plana eklendikten sonra da.
 * Gönderenin yazdığı ilk düzenlemede `ilkHali`'ne bir kez saklanıyor.
 * Plana eklenmiş önerinin gelişmesi ve paketi de güncelleniyor; ama yalnız
 * plandaki metin hâlâ önerinin eski metniyse (planda ayrıca elle
 * değiştirilmişse o emek ezilmesin). Başlık havuzundaki başlığın adına
 * dokunulmuyor: başka gelişmeler de onun altında olabilir.
 */
/*
 * Önerinin zamanı (kullanıcı: teslim süreleri ve haberin yapılma günü planlamacı tarafından
 * düzenlenebilsin): olay günü, çok günlüde son gün, teslim günü; zamana bağlı olmayanda teslim
 * günü ve onun haftası. Plana, Weekly'ye ya da pakete girmiş önerinin günü değişmez (plandaki yeri
 * öbür günde kalırdı); onda yalnız teslim günü. Yetki öneriyi düzenleyenle aynı.
 */
export const oneriZamaniDuzenle = (ben: Kisi, oneriId: string, g: { hedefTarih?: string; bitisTarih?: string; hafta?: string; teslimTahmini?: string }) => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  if (!o || !oneriDuzenleyebilir(ben, o, d)) return false;
  const yerinde = !!(o.planId || o.planTarihi || o.paketId || oneriYeri(d, o));
  const gunDegisti = (g.hedefTarih || undefined) !== o.hedefTarih || (g.bitisTarih || undefined) !== o.bitisTarih || (g.hafta || undefined) !== o.hafta;
  const teslimDegisti = (g.teslimTahmini || undefined) !== o.teslimTahmini;
  if (gunDegisti && yerinde) return false;
  if (!gunDegisti && !teslimDegisti) return true;
  if (gunDegisti && !g.hedefTarih && !g.hafta) return false;
  const { hedefTarih: _h, bitisTarih: _b, hafta: _w, teslimTahmini: _t, ...temel } = o;
  const zaman = gunDegisti ? { hedefTarih: g.hedefTarih || undefined, bitisTarih: g.bitisTarih || undefined, hafta: g.hafta || undefined } : { hedefTarih: o.hedefTarih, bitisTarih: o.bitisTarih, hafta: o.hafta };
  const yeni: Oneri = { ...temel, ...Object.fromEntries(Object.entries({ ...zaman, teslimTahmini: g.teslimTahmini || undefined }).filter(([, x]) => x !== undefined)) };
  kaydet(hareketYaz({ ...d, oneriler: d.oneriler.map((x) => (x.id === oneriId ? yeni : x)) }, { kisiId: ben.id, tip: "oneriDuzenlendi", oneriId, veri: { onceki: o.haberBasligi } }));
  return true;
};
/** Önerinin günü değiştirilebilir mi (plana, Weekly'ye, pakete girmemiş). */
export const oneriGunuDegisir = (d: Durum, o: Oneri) => !(o.planId || o.planTarihi || o.paketId || oneriYeri(d, o));

export const oneriDuzenle = (ben: Kisi, oneriId: string, g: YanitOneriGirdisi) => {
  let d = getir();
  const o = oneriBul(d, oneriId);
  if (!o || !oneriDuzenleyebilir(ben, o, d) || !g.haberBasligi.trim()) return false;
  const saha = sahaGuncelle(g, o);
  if (!saha) return false;
  let yeni: Oneri = {
    ...o,
    ilkHali: o.ilkHali ?? { haberBasligi: o.haberBasligi, gelisme: o.gelisme, ...(o.paketBasligi && { paketBasligi: o.paketBasligi }) },
    haberBasligi: g.haberBasligi.trim(),
    gelisme: g.gelisme.trim(),
    paketBasligi: g.paketBasligi?.trim() || undefined,
    // Alan formda yoksa (eski çağıran) dokunulmuyor; takipte işleme sorulmuyor.
    ...(g.islemeFikri !== undefined && { islemeFikri: (g.bicim !== TAKIP_BICIMI && g.islemeFikri.trim()) || undefined }),
    ...(g.gorselIsleme !== undefined && { gorselIsleme: (g.bicim !== TAKIP_BICIMI && g.gorselIsleme.trim()) || undefined }),
    ...(g.teslimTahmini !== undefined && { teslimTahmini: (g.bicim !== TAKIP_BICIMI && g.teslimTahmini) || undefined }),
    ...(g.ekMasraf !== undefined && { ekMasraf: (g.bicim !== TAKIP_BICIMI && g.ekMasraf.trim()) || undefined }),
    ...(g.programId !== undefined && { programId: (g.bicim !== TAKIP_BICIMI && g.programId) || undefined }),
    ...oneriEkGuncelle(g, g.bicim === TAKIP_BICIMI, o.muhabirId ?? ben.id),
    tur: g.tur,
    bicim: g.bicim,
    ...saha,
  };
  /*
   * Günlük plana haber teklifi olarak gelmiş, plana ve haftalık gündeme
   * girmemiş öneri feature'a çevrilince günlük plandan çıkar, sonraki
   * haftanın Stok'una gider (kullanıcı): günü kalkar, haftası Stok'u
   * kesinleşmemiş ilk planlanan hafta (feature zamansız; günü kalsaydı
   * Next Day adaylarında kalıyordu).
   */
  if (o.tur === "haber" && g.tur === "feature" && o.hedefTarih && DEVREDEN_DURUMLAR.includes(o.durum) && !o.planId && !o.planTarihi && !o.paketId && !oneriYeri(d, o)) {
    const { hedefTarih: _h, bitisTarih: _b, ...gunsuz } = yeni;
    yeni = { ...gunsuz, hafta: teklifHaftasi(d) };
  }
  // Plandaki gelişmenin metni oneriPlanaEkle'deki kuralla (planMetni).
  const metin = (x: Oneri, _paketli: boolean) => planMetni(x);
  const paketli = !!o.paketId;
  /*
   * Devralınmış plan Newsdesk'te: onun gelişmesine ve paketine dokunulmaz.
   * Paketin yalnız taslağı tam güncellenir; onaylıda yalnız metin (strap,
   * açıklama; paketMetniDuzenle ile aynı kural), üretimdeki ve bitmiş pakete
   * hiç: masa değişince paketin akışı da değişiyordu.
   */
  const devralinmis = (planId?: string) => planBul(d, planId)?.durum === "devralindi";
  d = {
    ...d,
    oneriler: d.oneriler.map((x) => (x.id === oneriId ? yeni : x)),
    gelismeler: d.gelismeler.map((x) => (x.oneriId === oneriId && !devralinmis(x.planId) && x.metin === metin(o, paketli) && metin(o, paketli) !== metin(yeni, paketli) ? { ...x, metin: metin(yeni, paketli) } : x)),
    paketler: d.paketler.map((p) => {
      if (p.oneriId !== oneriId || p.sahaNo || devralinmis(p.planId)) return p;
      const taslak = p.durum === "taslak" || p.durum === "degerlendiriliyor";
      if (!taslak && p.durum !== "onaylandi") return p;
      const yeniStrap = oneriPaketBasligi(yeni);
      const baslik = p.baslik === (oneriPaketBasligi(o) ?? "") && yeniStrap ? yeniStrap : p.baslik;
      const aciklama = p.aciklama === o.gelisme ? yeni.gelisme : p.aciklama;
      const tur = taslak && p.tur === o.tur ? yeni.tur : p.tur;
      const bicim = taslak && p.bicim === paketBicimi(o.bicim) ? (paketBicimi(yeni.bicim) ?? p.bicim) : p.bicim;
      if (baslik === p.baslik && aciklama === p.aciklama && tur === p.tur && bicim === p.bicim) return p;
      return { ...p, baslik, aciklama, tur, ...(bicim ? { bicim } : {}), guncelleme: simdi() };
    }),
    canliYayinlar: d.canliYayinlar.map((c) => {
      const eski = o.paketBasligi?.trim() || o.haberBasligi;
      const yeniKonu = yeni.paketBasligi?.trim() || yeni.haberBasligi;
      return c.oneriId === oneriId && c.konu === eski && eski !== yeniKonu ? { ...c, konu: yeniKonu } : c;
    }),
  };
  // Masa değiştiyse Weekly/Stok kalemleri ve üretime girmemiş paket de (görevlendirme postası son masadan).
  if (yeni.tur !== o.tur) d = masaYay(d, oneriId, yeni.tur);
  d = sahaIsleriniEsitle(d, oneriId);
  // Teklif düzeltilince muhabir haberdar: yapacağı iş değişti.
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "oneriDuzenlendi", oneriId, veri: { onceki: o.haberBasligi, ...(o.durum === "teklif" && o.muhabirId && { kime: o.muhabirId }) } }));
  return true;
};

/*
 * Saha paketinin tek başına düzeltilmesi (kullanıcı: saha görevinin paketleri tek tek revize edilsin;
 * Stok'un paket satırı, öneri sayfası). Planlama düzeltince muhabire haber gider; muhabir güncelleme
 * isteğine yanıt verince istek kalkar, yanıtın anı kalır ve Planlama'ya haber gider. Önerinin durumu
 * değişmez: plandaki ya da Stok'taki yeri olduğu gibi kalır.
 */
export const sahaPaketiKaydet = (ben: Kisi, oneriId: string, sira: number, m: SahaPaketMetni) => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  if (!o?.saha || !sahaPaketiDuzenleyebilir(ben, o, sira, d)) return false;
  const eski = o.saha.paketler[sira];
  const yazilan = sahaPaketiYaz(eski, m);
  if (!yazilan) return false;
  // Planlama'nın düzeltmesi muhabirin açık isteğini kapatmaz; yanıt muhabirden gelir.
  const yanit = o.muhabirId === ben.id && !!eski.istek;
  const { istek: _istek, ...istegsiz } = yazilan;
  const yeni = yanit ? { ...istegsiz, guncelleme: { kisiId: ben.id, zaman: simdi() } } : yazilan;
  if (!yanit && JSON.stringify(yeni) === JSON.stringify(eski)) return true;
  const saha = { ...o.saha, paketler: o.saha.paketler.map((x, i) => (i === sira ? yeni : x)) };
  // İşi başlamış paketin masası ve türü buradan değişmez: akışı masaya bağlı, paketin sayfasından.
  if ((yeni.tur !== eski.tur || yeni.bicim !== eski.bicim) && sahaIsi(d, eski) && !paketPlandanKaldirilir(sahaIsi(d, eski)!)) return false;
  const yaz = sahaIsleriniEsitle({ ...d, oneriler: d.oneriler.map((x) => (x.id === oneriId ? { ...x, saha } : x)) }, oneriId);
  kaydet(hareketYaz(yaz, { kisiId: ben.id, tip: yanit ? "sahaPaketiGuncellendi" : "sahaPaketiDuzenlendi", oneriId, veri: { sira: String(sira + 1), strap: (yeni.strap ?? yeni.aciklama ?? "").slice(0, 120) } }));
  return true;
};

/*
 * Muhabirden saha paketinin güncellenmesini isteme (kullanıcı: muhabire tekrar dönüp güncelleme
 * istenebilsin). Not zorunlu: muhabir neyin değişeceğini bilsin. Yeniden istemek notu yeniler.
 */
export const sahaGuncellemeIste = (ben: Kisi, oneriId: string, siralar: number[], not: string) => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  const metin = not.trim();
  if (!o?.saha || !o.muhabirId || !metin || !siralar.length || !sahaGuncellemeIsteyebilir(ben, o, d)) return false;
  if (siralar.some((i) => !o.saha!.paketler[i] || o.saha!.paketler[i].ret)) return false;
  const istek = { not: metin.slice(0, 1000), kisiId: ben.id, zaman: simdi() };
  const saha = { ...o.saha, paketler: o.saha.paketler.map((x, i) => (siralar.includes(i) ? { ...x, istek } : x)) };
  const yaz = { ...d, oneriler: d.oneriler.map((x) => (x.id === oneriId ? { ...x, saha } : x)) };
  const numaralar = [...siralar].sort((a, b) => a - b).map((i) => i + 1).join(", ");
  kaydet(hareketYaz(yaz, { kisiId: ben.id, tip: "sahaGuncellemeIstendi", oneriId, veri: { sira: numaralar, not: istek.not } }));
  kisiyeBildir({ kime: o.muhabirId, olay: "sahaGuncelle", paketId: oneriId, metin: `${(o.paketBasligi || o.haberBasligi).trim()} · ${numaralar}`, anahtar: `${oneriId}:${istek.zaman}` });
  return true;
};

/* Saha paketinde tek değişiklik: dizide yalnız o paket yenilenir (eylem temeli getir()'den). */
const sahaPaketiniDegistir = (d: Durum, o: Oneri, sira: number, f: (p: SahaPaketi) => SahaPaketi): Durum => ({
  ...d,
  oneriler: d.oneriler.map((x) => (x.id === o.id ? { ...x, saha: { ...o.saha!, paketler: o.saha!.paketler.map((p, i) => (i === sira ? f(p) : p)) } } : x)),
});
/* Saha paketinin açık işi. */
const sahaIsi = (d: Durum, p: SahaPaketi) => (p.paketId ? d.paketler.find((x) => x.id === p.paketId && x.durum !== "iptal") : undefined);
/* Önerideki saha paketi değişince üretime girmemiş işi de aynı metni, masayı ve türü taşır. */
const sahaIsleriniEsitle = (d: Durum, oneriId: string): Durum => {
  const o = oneriBul(d, oneriId);
  if (!o?.saha?.paketler.some((p) => p.paketId)) return d;
  const yerler = new Map(o.saha.paketler.flatMap((p, i) => (p.paketId ? [[p.paketId, i] as const] : [])));
  return {
    ...d,
    paketler: d.paketler.map((p) => {
      const i = yerler.get(p.id);
      if (i === undefined || !paketPlandanKaldirilir(p)) return p;
      const x = sahaIsAlanlari(o, i);
      if (x.baslik === p.baslik && x.aciklama === p.aciklama && x.tur === p.tur && x.bicim === p.bicim) return p;
      return { ...p, ...x, stok: MASA_KOLLARI.includes(x.tur) ? undefined : true, guncelleme: simdi() };
    }),
  };
};
/*
 * Ayrı işin görev postasındaki tablodan düzeltme (öbür stok işlerindeki gibi, gorevTablosuKaydet): değer saha paketine
 * yazılır, işi de değişir. Masraf görevin ortağı, burada değişmez. Posta gidince ya da iş başlayınca kapanır.
 */
const sahaTablosuPaketi = (d: Durum, ben: Kisi, paketId: string) => {
  const is = paketBul(d, paketId);
  const o = is?.sahaNo ? oneriBul(d, is.oneriId) : undefined;
  const sira = o?.saha?.paketler.findIndex((p) => p.paketId === paketId) ?? -1;
  return is && o && sira >= 0 && !is.takdirBildirimi && paketPlandanKaldirilir(is) && sahaPaketiDuzenleyebilir(ben, o, sira, d) ? { is, o, sira } : null;
};
export const sahaTablosuDuzenlenir = (ben: Kisi, paketId: string, alan: TabloAlani): boolean => {
  const d = getir();
  const x = sahaTablosuPaketi(d, ben, paketId);
  if (!x || alan === "masraf") return false;
  if (alan === "teslim") return teslimGunuBelirleyebilir(ben, x.is);
  return alan !== "program" || (x.is.tur === "program" && (d.programlar ?? []).some((p) => !p.pasif));
};
export const sahaTablosuKaydet = (ben: Kisi, paketId: string, alan: TabloAlani, deger: string): boolean => {
  if (!sahaTablosuDuzenlenir(ben, paketId, alan)) return false;
  const x = sahaTablosuPaketi(getir(), ben, paketId)!;
  if (alan === "teslim") return paketTeslimGunu(ben, paketId, deger.trim());
  return sahaPaketiKaydet(ben, x.o.id, x.sira, alan === "strap" ? { strap: deger } : alan === "gorsel" ? { gorselIsleme: deger } : alan === "program" ? { programId: deger } : { islemeFikri: deger });
};
/* Kesinleşmiş görevde sonradan kabul edilen paketin işi hemen açılır (kesinleşmeden önce kabul yalnız karar). */
const kesinSahaIsiniAc = (d: Durum, ben: Kisi, oneriId: string): Durum => {
  for (const h of d.haftalik) {
    const k = h.kalemler.find((x) => x.oneriId === oneriId);
    if (k) return kalemKesin(h, k) && gundemde(k) && paketDogurur(k) && acilacakSahaPaketleri(d, oneriBul(d, oneriId)).length ? haftaliktanPaket(d, ben, h.id, k) : d;
  }
  return d;
};
/* Kararı değişen paketin işi başlamadıysa iptal edilir; başladıysa null: karar paketin sayfasından. */
const sahaIsiniGeriAl = (d: Durum, ben: Kisi, p: SahaPaketi): Durum | null => {
  const is = sahaIsi(d, p);
  return !is ? d : paketPlandanKaldirilir(is) ? gorevPaketiniIptal(d, ben.id, is) : null;
};
const sahaPaketAdi = (p: SahaPaketi) => (p.strap ?? p.aciklama ?? "").slice(0, 120);

/*
 * Planlama'nın saha paketine notu (kullanıcı: planlamacı ekstra not iletebilsin): muhabirden iş istemez;
 * zilde ve telefonda haber, öneri sayfasında paketin altında.
 */
export const sahaPaketNotuEkle = (ben: Kisi, oneriId: string, sira: number, metin: string) => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  const yazi = metin.trim();
  if (!o?.saha?.paketler[sira] || !o.muhabirId || !yazi || !sahaGuncellemeIsteyebilir(ben, o, d)) return false;
  const not = { metin: yazi.slice(0, 1000), kisiId: ben.id, zaman: simdi() };
  const p = o.saha.paketler[sira];
  kaydet(hareketYaz(sahaPaketiniDegistir(d, o, sira, (x) => ({ ...x, notlar: [...(x.notlar ?? []), not] })), { kisiId: ben.id, tip: "sahaPaketNotu", oneriId, veri: { sira: String(sira + 1), not: not.metin, strap: sahaPaketAdi(p) } }));
  kisiyeBildir({ kime: o.muhabirId, olay: "sahaNot", paketId: oneriId, metin: `${sahaPaketAdi(p)} · ${not.metin}`, anahtar: `${oneriId}:not:${not.zaman}` });
  return true;
};

/*
 * Saha paketinin reddi (kullanıcı: bazı paketler reddedilebilsin): öneri ve öbür paketler yerinde kalır,
 * açık güncelleme isteği kapanır. Gerekçe isteğe bağlı. Geri alınabilir.
 */
export const sahaPaketiReddet = (ben: Kisi, oneriId: string, sira: number, gerekce: string) => {
  const ilk = getir();
  const o = oneriBul(ilk, oneriId);
  const p = o?.saha?.paketler[sira];
  if (!o || !p || p.ret || !sahaGuncellemeIsteyebilir(ben, o, ilk)) return false;
  const d = sahaIsiniGeriAl(ilk, ben, p);
  if (!d) return false;
  const ret = { ...(gerekce.trim() && { gerekce: gerekce.trim().slice(0, 1000) }), kisiId: ben.id, zaman: simdi() };
  kaydet(hareketYaz(sahaPaketiniDegistir(d, o, sira, ({ istek: _i, onay: _o, ...x }) => ({ ...x, ret })), { kisiId: ben.id, tip: "sahaPaketiReddedildi", oneriId, veri: { sira: String(sira + 1), strap: sahaPaketAdi(p), ...(ret.gerekce && { not: ret.gerekce }) } }));
  kisiyeBildir({ kime: o.muhabirId!, olay: "sahaRet", paketId: oneriId, metin: sahaPaketAdi(p), anahtar: `${oneriId}:ret:${sira}:${ret.zaman}` });
  return true;
};

/*
 * Saha paketinin kabulü (kullanıcı: ret gibi onay da olsun). Reddedilmişse ret kalkar; açık güncelleme isteği
 * kalır (kabul edilen paketten de düzeltme beklenebilir). Öneri ve öbür paketler değişmez, geri alınabilir.
 */
export const sahaPaketiKabul = (ben: Kisi, oneriId: string, sira: number) => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  const p = o?.saha?.paketler[sira];
  if (!o || !p || p.onay || !sahaGuncellemeIsteyebilir(ben, o, d)) return false;
  const onay = { kisiId: ben.id, zaman: simdi() };
  kaydet(hareketYaz(kesinSahaIsiniAc(sahaPaketiniDegistir(d, o, sira, ({ ret: _r, ...x }) => ({ ...x, onay })), ben, oneriId), { kisiId: ben.id, tip: "sahaPaketiKabulEdildi", oneriId, veri: { sira: String(sira + 1), strap: sahaPaketAdi(p) } }));
  kisiyeBildir({ kime: o.muhabirId!, olay: "sahaKabul", paketId: oneriId, metin: sahaPaketAdi(p), anahtar: `${oneriId}:kabul:${sira}:${onay.zaman}` });
  return true;
};

export const sahaPaketiKabulGeriAl = (ben: Kisi, oneriId: string, sira: number) => {
  const ilk = getir();
  const o = oneriBul(ilk, oneriId);
  const p = o?.saha?.paketler[sira];
  if (!o || !p?.onay || !sahaGuncellemeIsteyebilir(ben, o, ilk)) return false;
  const d = sahaIsiniGeriAl(ilk, ben, p);
  if (!d) return false;
  kaydet(hareketYaz(sahaPaketiniDegistir(d, o, sira, ({ onay: _o, ...x }) => x), { kisiId: ben.id, tip: "sahaPaketiKabulGeriAlindi", oneriId, veri: { sira: String(sira + 1), strap: sahaPaketAdi(p) } }));
  return true;
};

export const sahaPaketiRetGeriAl = (ben: Kisi, oneriId: string, sira: number) => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  const p = o?.saha?.paketler[sira];
  if (!o || !p?.ret || !sahaGuncellemeIsteyebilir(ben, o, d)) return false;
  kaydet(hareketYaz(sahaPaketiniDegistir(d, o, sira, ({ ret: _r, ...x }) => x), { kisiId: ben.id, tip: "sahaPaketiRetGeriAlindi", oneriId, veri: { sira: String(sira + 1), strap: sahaPaketAdi(p) } }));
  return true;
};

/** Planlama isteği geri alır (yanlış paket, muhabir telefonla iletti…). */
export const sahaGuncellemeIstegiGeriAl = (ben: Kisi, oneriId: string, sira: number) => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  if (!o?.saha?.paketler[sira]?.istek || !sahaGuncellemeIsteyebilir(ben, o, d)) return false;
  const saha = { ...o.saha, paketler: o.saha.paketler.map((x, i) => (i === sira ? (({ istek: _i, ...y }) => y)(x) : x)) };
  kaydet({ ...d, oneriler: d.oneriler.map((x) => (x.id === oneriId ? { ...x, saha } : x)) });
  return true;
};

export const bildirimleriOku = (ben: Kisi) => {
  const d = getir();
  kaydet({ ...d, okundu: { ...d.okundu, [ben.id]: simdi() } });
};

/** Muhabirin şehrinden ülkesi; öneri formunda varsayılan. */
export const ulkesi = (s: Sehir): Ulke => sehirUlkesi(s, getir());

/* --- Ana sayfa düzeni --- */

/**
 * Kişinin kendi ana sayfasındaki alanlar ve sırası; null birimin
 * varsayılanına döndürüyor. İş kaydı değil kişisel tercih: hareket
 * yazılmıyor, herkes yalnız kendi düzenini değiştiriyor.
 */
export const anaSayfaKaydet = (ben: Kisi, duzen: string, alanlar: string[] | null) => {
  const d = getir();
  const anahtar = `${ben.id}:${duzen}`;
  const yeni = { ...(d.anaSayfa ?? {}) };
  if (alanlar) yeni[anahtar] = [...new Set(alanlar)];
  else delete yeni[anahtar];
  kaydet({ ...d, anaSayfa: yeni });
  return true;
};

/**
 * Plan ekranlarındaki öneriler kart mı liste mi; ana sayfa düzeni gibi
 * kişinin tercihi. Aynı tarayıcıda başka biri girince kendi seçimini
 * görsün diye tarayıcıda değil kayıtta; hareket yazılmıyor.
 */
/*
 * Kişinin kendi bildirim tercihi (bildirimTercihi.ts). Telefon kanalı kapıda da
 * tutuluyor (başkasının tarayıcısı tetikliyor, kapı kaydı okuyamıyor): değişince oraya da yazılır.
 */
export const bildirimTercihiKaydet = (ben: Kisi, olay: TercihOlayi, kanal: BildirimKanali, acik: boolean) => {
  const d = getir();
  const yeni = { ...(d.bildirimTercihleri?.[ben.id] ?? {}), [`${olay}:${kanal}`]: acik };
  if (!kaydet({ ...d, bildirimTercihleri: { ...(d.bildirimTercihleri ?? {}), [ben.id]: yeni } })) return false;
  if (kanal === "telefon") telefonTercihiniKapiyaYaz(telefonTercihi(yeni));
  return true;
};

export const oneriGorunumuKaydet = (ben: Kisi, gorunum: OneriGorunumu) => {
  const d = getir();
  kaydet({ ...d, oneriGorunumu: { ...(d.oneriGorunumu ?? {}), [ben.id]: gorunum } });
  return true;
};

/* --- Üst çubuktaki kısayollar --- */

/**
 * Kişinin kısayolları ve sırası; null birimin varsayılanına döndürüyor.
 * Ana sayfa düzeni gibi kişisel tercih: hareket yazılmıyor. Görünmeyen
 * sayfa ve sınırın üstü düğmede olduğu gibi burada da eleniyor.
 */
export const kisayollariKaydet = (ben: Kisi, liste: string[] | null) => {
  const d = getir();
  const yeni = { ...(d.kisayollar ?? {}) };
  if (liste) yeni[ben.id] = [...new Set(liste)].filter((k) => kisayolGorebilir(ben, k)).slice(0, KISAYOL_EN_COK);
  else delete yeni[ben.id];
  kaydet({ ...d, kisayollar: yeni });
  return true;
};

/* --- Asistanın hafızası (asistanHafizasi.ts) --- */

/** Kişisel tercih: hareket yazılmıyor. Aynı metin ikinci kez girmez; dolunca eskisi sessizce düşmez, kişi siler. */
export const asistanHafizayaAl = (ben: Kisi, ham: string): { id: string } | { hata: "bos" | "uzun" | "dolu" | "yazilamadi" } => {
  const yazi = hafizaMetni(ham);
  if (!yazi) return { hata: "bos" };
  if (yazi.length > HAFIZA_BOY) return { hata: "uzun" };
  const d = getir();
  const l = d.asistanHafizasi?.[ben.id] ?? [];
  const ayni = l.find((x) => x.metin === yazi);
  if (ayni) return { id: ayni.id };
  if (l.length >= HAFIZA_EN_COK) return { hata: "dolu" };
  const kayit = { id: kimlik("ha"), metin: yazi, zaman: new Date().toISOString() };
  return kaydet({ ...d, asistanHafizasi: { ...(d.asistanHafizasi ?? {}), [ben.id]: [...l, kayit] } }) ? { id: kayit.id } : { hata: "yazilamadi" };
};

export const asistanHafizadanSil = (ben: Kisi, id: string) => {
  const d = getir();
  const l = d.asistanHafizasi?.[ben.id] ?? [];
  if (!l.some((x) => x.id === id)) return false;
  const kalan = l.filter((x) => x.id !== id);
  const yeni = { ...d.asistanHafizasi };
  if (kalan.length) yeni[ben.id] = kalan;
  else delete yeni[ben.id];
  return kaydet({ ...d, asistanHafizasi: yeni });
};

/* --- Gerçek kip: hesaplar --- */

/**
 * Hesabı kapatma/açma (hesapAcKapa yetkisi) ve tam yöneticilik (yalnız tam
 * yönetici). Kurallar da aynısını soruyor (firestore.rules); kişi kendi
 * hesabını kapatamıyor, yöneticiliğini bırakamıyor: sistem yöneticisiz
 * kalmasın. Tam yöneticinin hesabını yalnız tam yönetici kapatıyor.
 */
export const kisiHesabi = (ben: Kisi, kisiId: string, ayar: { pasif?: boolean; hesapYoneticisi?: boolean }) => {
  if (!GERCEK || kisiId === ben.id) return false;
  const d = getir();
  const k = d.kisiler.find((x) => x.id === kisiId);
  if (!k || k.hesapsiz) return false;
  if (ayar.hesapYoneticisi !== undefined && !ben.hesapYoneticisi) return false;
  if (ayar.pasif !== undefined && !(ben.hesapYoneticisi || (hesapYetkisi(ben, "hesapAcKapa") && !k.hesapYoneticisi))) return false;
  kaydet({ ...d, kisiler: d.kisiler.map((x) => (x.id === kisiId ? { ...x, ...ayar } : x)) });
  return true;
};

/* Seçmeli hesap yetkileri: yalnız tam yönetici verir, kendisininkine dokunmaz. */
export const kisiYetkileri = (ben: Kisi, kisiId: string, yetkiler: HesapYetkisi[]) => {
  if (!GERCEK || !ben.hesapYoneticisi || kisiId === ben.id) return false;
  const d = getir();
  const k = d.kisiler.find((x) => x.id === kisiId);
  if (!k || k.hesapsiz) return false;
  const temiz = [...new Set(yetkiler)];
  kaydet({
    ...d,
    kisiler: d.kisiler.map((x) => {
      if (x.id !== kisiId) return x;
      const { yetkiler: _, ...kalan } = x;
      return temiz.length ? { ...kalan, yetkiler: temiz } : kalan;
    }),
  });
  return true;
};

/*
 * Pozisyon (birim, görev, rol) ve ad değişince hesap yöneticisi (ya da
 * kisiDuzenle yetkisi olan) düzeltiyor; kendi kaydı da dahil (kurucu ilk
 * girişte varsayılan pozisyonla açılıyor). Kayıt bağlantısıyla gelen kişinin
 * girdiklerine yönetici böyle bakıyor; kaydedince "kontrol bekliyor"
 * kalkıyor. Hesap alanları (pasif, yöneticilik, yetkiler) burada değişmiyor.
 */
/* `rol` yalnız tayinin geri alınmasında: önceki rol ünvandan çıkmayabilir (kurucu planlamacı ama yönetici). */
export const kisiPozisyonu = (ben: Kisi, kisiId: string, p: { birim: BirimId; gorev: GorevId; ad?: Yazi; kadin?: boolean; rol?: Rol }) => {
  // Demoda hesap yetkisi yalnız örnek yöneticide; tayini Organizasyon'da o deniyor.
  if (!hesapYetkisi(ben, "kisiDuzenle")) return false;
  const d = getir();
  const eski = d.kisiler.find((k) => k.id === kisiId);
  if (!eski) return false;
  // Tam yöneticinin pozisyonunu yalnız tam yönetici değiştirir (kural da öyle): yoksa ekran "kaydedildi" deyip yazış sunucuda düşüyordu.
  if (eski.hesapYoneticisi && !ben.hesapYoneticisi) return false;
  let yeni: Durum = {
    ...d,
    kisiler: d.kisiler.map((k) => {
      if (k.id !== kisiId) return k;
      const { kontrolBekliyor: _, kadin: eskiKadin, ...kalan } = k;
      const kadin = p.kadin === undefined ? eskiKadin : p.kadin || undefined;
      // Dış muhabirde ünvan seçilmiyor, şehirden geliyor.
      const yeniK = yerUnvaniUygula({ ...kalan, ...(kadin ? { kadin: true as const } : {}), birim: p.birim, gorev: p.gorev, ...(p.ad ? { ad: p.ad } : {}) });
      return { ...yeniK, rol: p.rol ?? unvandanRol(yeniK.gorev, k) };
    }),
  };
  const sonra = yeni.kisiler.find((k) => k.id === kisiId)!;
  // Birim ya da ünvan değiştiyse tayin: geçmişte kalsın, kişiye de bildirim düşsün.
  if (eski.birim !== sonra.birim || eski.gorev !== sonra.gorev)
    yeni = hareketYaz(yeni, { kisiId: ben.id, tip: "kisiTayinEdildi", veri: { ad: yaz(eski.ad), kime: kisiId, birim: sonra.birim, gorev: sonra.gorev, eskiBirim: eski.birim, eskiGorev: eski.gorev } });
  kaydet(yeni);
  return true;
};

/*
 * Birden çok kişinin pozisyonu tek yazışta: "Yöneticiler" süzgecinde yanlış
 * yöneticileri personele çevirmek ve bunun "Geri al"ı. Kişi başına ayrı
 * yazış her biri için bütün kişi listesini yeniden yazardı.
 */
export const kisilerPozisyonu = (ben: Kisi, liste: { id: string; birim: BirimId; gorev: GorevId; rol: Rol }[]) => {
  if (!hesapYetkisi(ben, "kisiDuzenle") || !liste.length) return false;
  const d = getir();
  // Tam yönetici olmayan, tam yöneticinin pozisyonunu değiştiremez (kisiPozisyonu'ndaki kural).
  if (!ben.hesapYoneticisi) liste = liste.filter((p) => !d.kisiler.find((k) => k.id === p.id)?.hesapYoneticisi);
  if (!liste.length) return false;
  let yeni: Durum = {
    ...d,
    kisiler: d.kisiler.map((k) => {
      const p = liste.find((x) => x.id === k.id);
      return p && (p.birim !== k.birim || p.gorev !== k.gorev || p.rol !== k.rol) ? { ...k, birim: p.birim, gorev: p.gorev, rol: p.rol } : k;
    }),
  };
  for (const p of liste) {
    const eski = d.kisiler.find((k) => k.id === p.id);
    if (eski && (eski.birim !== p.birim || eski.gorev !== p.gorev))
      yeni = hareketYaz(yeni, { kisiId: ben.id, tip: "kisiTayinEdildi", veri: { ad: yaz(eski.ad), kime: p.id, birim: p.birim, gorev: p.gorev, eskiBirim: eski.birim, eskiGorev: eski.gorev } });
  }
  kaydet(yeni);
  return true;
};

/** Kademe dışındaki yöneticiyi personele çevirir: yönetici ünvanındaysa birimin yönetici olmayan ilk ünvanına. */
export const yoneticiligiKaldir = (ben: Kisi, ids: string[]) => {
  const d = getir();
  const y = guncelYapi(d);
  const once = d.kisiler.filter((k) => ids.includes(k.id)).map((k) => ({ id: k.id, birim: k.birim, gorev: k.gorev, rol: k.rol }));
  const sonra = once.map((k) => ({ ...k, gorev: unvanYoneticiMi(k.gorev, y) ? birimeUygunUnvan(k.birim, "", y) || k.gorev : k.gorev, rol: "personel" as Rol }));
  return kisilerPozisyonu(ben, sonra) ? once : false;
};

/**
 * Kayıt bağlantısıyla gelen kişinin hesabını onaylar: "kontrol bekliyor"
 * kalkar, kişi kısıtlı olmaktan çıkar ve birimindeki kayıtları görür. Birim
 * ya da görevi düzeltmek gerekirse "Düzenle" (kisiPozisyonu) da onaylıyor.
 */
export const kayitOnayla = (ben: Kisi, kisiId: string) => {
  if (!hesapYetkisi(ben, "kisiDuzenle")) return false;
  const d = getir();
  const k = d.kisiler.find((x) => x.id === kisiId);
  if (!k?.kontrolBekliyor) return false;
  const { kontrolBekliyor: _, ...kalan } = k;
  kaydet(hareketYaz({ ...d, kisiler: d.kisiler.map((x) => (x === k ? kalan : x)) }, { kisiId: ben.id, tip: "kayitOnaylandi", veri: { ad: yaz(k.ad), kime: kisiId } }));
  return true;
};

/**
 * Kişinin e-postası. Hesapsızda (ve demoda) doğrudan değişiyor. Etkin
 * hesapta giriş adresi Firebase'de, yönetici onu değiştiremiyor: yeni
 * adres "yeniEposta" olarak işaretleniyor, o adrese aktivasyon daveti
 * (ekran gönderiyor) gidiyor; kişi etkinleşince kaydı yeni hesaba geçiyor.
 * Şimdiki adres yazılırsa bekleyen değişiklik kalkıyor.
 */
export const kisiEpostasi = (ben: Kisi, kisiId: string, eposta: string): "degisti" | "aktivasyon" | "geriAlindi" | false => {
  const d = getir();
  const k = d.kisiler.find((x) => x.id === kisiId);
  const adres = eposta.trim().toLowerCase();
  if (!k || !epostaDegistirebilir(ben, k)) return false;
  if (adres && d.kisiler.some((x) => x.id !== kisiId && ((x.eposta ?? "").toLowerCase() === adres || (x.kurumEposta ?? "").toLowerCase() === adres))) return false;
  // Kod hesabında (girisKodu.ts) giriş kullanıcı adıyla; buradaki adres kurumun adresi, girişe dokunmuyor.
  if (girisAdi(k.eposta) && !girisAdi(adres)) {
    return kaydet({ ...d, kisiler: d.kisiler.map((x) => (x.id === kisiId ? { ...x, kurumEposta: adres } : x)) }) && "degisti";
  }
  const dogrudan = !GERCEK || !!k.hesapsiz;
  const sonuc = dogrudan ? "degisti" : adres === (k.eposta ?? "").toLowerCase() ? "geriAlindi" : "aktivasyon";
  if (!dogrudan && !adres) return false;
  // Yazılmadıysa (eşitlenmeden, izlemede) başarı dönmesin: "Yeni kod" işaretsiz hesap açardı.
  const yazildi = kaydet({
    ...d,
    kisiler: d.kisiler.map((x) => {
      if (x.id !== kisiId) return x;
      if (dogrudan) return { ...x, eposta: adres };
      const { yeniEposta: _, ...kalan } = x;
      return sonuc === "geriAlindi" ? kalan : { ...kalan, yeniEposta: adres };
    }),
  });
  return yazildi && sonuc;
};

/* --- Kurumun yapısı (yapi.ts): taslak, yayın, sürüme dönüş; yalnız tam yönetici --- */

/*
 * Yöneticinin taslağı; yoksa yayındaki yapının kopyası (henüz kaydedilmemiş).
 * Taslak da okurken tamamlanır: yeni düzenden (yönetim kademesi, Script
 * Editor, yeni yol) önce kaydedilmiş taslakta Organizasyon ekranı eski hali
 * gösteriyordu, kullanıcı "bende hiçbir şey değişmedi" dedi.
 */
export const yapiTaslagi = (d: Durum, ben: Kisi): Yapi => {
  const t = d.yapiTaslaklari?.[ben.id];
  return t ? tamamla(t) : guncelYapi(d);
};

/**
 * Taslağı değiştiriyor. Yayındaki yapıya dokunmuyor: yönetici birkaç
 * değişikliği birlikte görüp tek seferde yayınlıyor, yarım düzen kimsenin
 * işini bozmuyor. Değişiklik yayındakine dönerse taslak kalkıyor.
 */
export const yapiTaslagiDegistir = (ben: Kisi, f: (y: Yapi) => Yapi) => {
  if (!yapiDuzenleyebilir(ben)) return false;
  const d = getir();
  const yeni = f(yapiTaslagi(d, ben));
  const { [ben.id]: _, ...kalan } = d.yapiTaslaklari ?? {};
  kaydet({ ...d, yapiTaslaklari: ayniYapi(yeni, guncelYapi(d)) ? kalan : { ...kalan, [ben.id]: yeni } });
  return true;
};

export const yapiTaslaginiAt = (ben: Kisi) => {
  const d = getir();
  if (!yapiDuzenleyebilir(ben) || !d.yapiTaslaklari?.[ben.id]) return false;
  const { [ben.id]: _, ...kalan } = d.yapiTaslaklari ?? {};
  kaydet({ ...d, yapiTaslaklari: kalan });
  return true;
};

/**
 * Taslağı yeni sürüm olarak yayınlıyor. Eski sürümler kalıyor: üretimdeki
 * paket girdiği sürümün akışıyla bitiyor (Paket.akis), yönetici de istediği
 * sürüme geri dönebiliyor.
 */
export const yapiYayinla = (ben: Kisi, not = "") => {
  const d = getir();
  const taslak = d.yapiTaslaklari?.[ben.id];
  if (!yapiDuzenleyebilir(ben) || !taslak) return false;
  const surum = Math.max(0, ...d.yapilar.map((y) => y.surum)) + 1;
  // Eski düzende kaydedilmiş taslak tamamlanmış haliyle yayınlanır (ekranda görülen o).
  const yayin: Yapi = { ...tamamla(taslak), surum, id: kimlik("y"), zaman: simdi(), yayinlayan: ben.id, ...(not.trim() ? { not: not.trim() } : { not: undefined }) };
  const { [ben.id]: _, ...kalan } = d.yapiTaslaklari ?? {};
  kaydet(hareketYaz({ ...d, yapilar: [...d.yapilar, yayin], yapiTaslaklari: kalan }, { kisiId: ben.id, tip: "yapiYayinlandi", veri: { sayi: String(surum) } }));
  return true;
};

/*
 * Sistemin açılış işi: dış muhabirin sistemin verdiği ünvanı şehrine uymuyorsa
 * (eski ülke ünvanı, genel "Muhabir", şehri sonradan değişmiş) "<Şehir>
 * muhabiri"ne geçiyor. Ünvanın adı şehirden türediği için yapı yayınlamak
 * gerekmiyor; yalnız değişen kişi yazılıyor.
 */
export const muhabirUnvanlariniEsitle = () => {
  const d = getir();
  const y = guncelYapi(d);
  let degisti = false;
  const kisiler = d.kisiler.map((k) => {
    const yeni = yerUnvaniUygula(k, y);
    if (yeni !== k) degisti = true;
    return yeni;
  });
  if (degisti) kaydet({ ...d, kisiler });
};

/*
 * Dil denetmenleri Output'un içindeydi; Script Editor birimi açılınca
 * (yapi.ts → scriptEditoruKur) Output'ta dil denetmeni ünvanıyla kalan
 * kişiler oraya geçiyor. Dil durağı Script Editor'ün; geçmeselerdi sıradaki
 * metni göremezlerdi.
 */
/*
 * Müdürler ve koordinatör Yönetim biriminden ağaçtaki yerlerine (yapi.ts →
 * kademeHedefi: Input müdürü Input'a, Program müdürü Program'a,
 * koordinatör Haber merkezi'ne). Yerinde ünvanı olmayan Yönetim'de kalır.
 * Sistemin açılış işi; gerçek kipte tam yöneticinin tarayıcısında da.
 */
export const yonetimiAgacaTasi = () => {
  const d = getir();
  const y = guncelYapi(d);
  const hedef = new Map(d.kisiler.filter((k) => k.birim === "yonetim").flatMap((k) => {
    const h = kademeHedefi(k.gorev, y);
    return h ? [[k.id, h] as const] : [];
  }));
  if (!hedef.size) return;
  kaydet({ ...d, kisiler: d.kisiler.map((k) => (hedef.has(k.id) ? { ...k, birim: hedef.get(k.id)! } : k)) });
};

export const dilDenetmenleriniTasi = () => {
  const d = getir();
  if (!d.kisiler.some((k) => k.birim === "output" && k.gorev === "dilDenetmeni")) return;
  kaydet({ ...d, kisiler: d.kisiler.map((k) => (k.birim === "output" && k.gorev === "dilDenetmeni" ? { ...k, birim: "scriptEditor" } : k)) });
};

/** Ünvanı sistemin verdiği (genel ya da eski yer ünvanı) ve olması gerekenden farklı dış muhabirler; elle verilmiş ünvana dokunulmuyor. */
export const ulkeUnvaniBekleyenler = (d: Durum): Kisi[] => {
  const y = guncelYapi(d);
  return d.kisiler.filter((k) => disMuhabirMi(k, y) && otomatikMuhabirUnvaniMi(k.gorev) && k.gorev !== muhabirYerUnvani(k).id);
};

/**
 * Dış muhabirlere şehrinden ünvan ("Gazze muhabiri"). Eksik ünvanlar
 * kişinin birimine eklenip yeni sürüm olarak yayınlanıyor, artık kimsede
 * kalmayan yer ünvanı birimden çıkıyor; kişiler aynı yazışta geçiyor, kimse
 * yayında olmayan ünvanla kalmasın. Ünvan birim değil, çünkü yetki ve
 * ekranlar birimin "muhabir" olmasına bakıyor. Yöneticinin açık taslağına
 * da aynı değişiklik uygulanıyor, yayınlayınca geri gitmesin.
 */
export const muhabirlereUlkeUnvaniVer = (ben: Kisi) => {
  if (!yapiDuzenleyebilir(ben)) return 0;
  const d = getir();
  const yayinda = guncelYapi(d);
  const adaylar = ulkeUnvaniBekleyenler(d);
  if (!adaylar.length) return 0;
  const hedef = new Map(adaylar.map((k) => [k.id, muhabirYerUnvani(k)]));
  const kisiler = d.kisiler.map((k) => (hedef.has(k.id) ? { ...k, gorev: hedef.get(k.id)!.id } : k));
  const sirali = [...adaylar].sort((a, b) => yaz(hedef.get(a.id)!.ad!, "tr").localeCompare(yaz(hedef.get(b.id)!.ad!, "tr"), "tr"));
  const kullanilan = new Set(kisiler.map((k) => k.gorev));
  const uygula = (y: Yapi) => {
    const eklenmis = sirali.reduce((y2, k) => {
      const u = hedef.get(k.id)!;
      return birimeUnvanEkle(y2, k.birim, y2.unvanlar.some((x) => x.id === u.id) ? u.id : u);
    }, y);
    // Eski yer ünvanı kimsede kalmadıysa listede durmasın (genel "Muhabir" yerleşik, kalıyor).
    return eklenmis.birimler.reduce(
      (y2, b) => birimUnvanlari(b.id, y2).filter((u) => u.startsWith("muhabir-") && !kullanilan.has(u)).reduce((y3, u) => birimdenUnvanCikar(y3, b.id, u), y2),
      eklenmis,
    );
  };
  const yeniYapi = uygula(yayinda);
  const surum = Math.max(0, ...d.yapilar.map((y) => y.surum)) + 1;
  const yapilar = ayniYapi(yeniYapi, yayinda)
    ? d.yapilar
    : [...d.yapilar, { ...yeniYapi, surum, id: kimlik("y"), zaman: simdi(), yayinlayan: ben.id, not: metin("orgUlkeUnvanlari", "tr") }];
  const taslak = d.yapiTaslaklari?.[ben.id];
  let yeni: Durum = { ...d, yapilar, kisiler, ...(taslak ? { yapiTaslaklari: { ...d.yapiTaslaklari, [ben.id]: uygula(taslak) } } : {}) };
  if (yapilar !== d.yapilar) yeni = hareketYaz(yeni, { kisiId: ben.id, tip: "yapiYayinlandi", veri: { sayi: String(surum) } });
  kaydet(yeni);
  return adaylar.length;
};

/** Eski sürümü taslağa alıyor; yönetici bakıp yayınlayınca yeni sürüm olarak geri geliyor. */
export const yapiSurumunuTaslagaAl = (ben: Kisi, surum: number) => {
  const d = getir();
  const eski = surum === 0 ? varsayilanYapi() : d.yapilar.find((y) => y.surum === surum);
  if (!eski) return false;
  return yapiTaslagiDegistir(ben, () => eski);
};

/* Kişiye bağlı haritadan kişinin anahtarları çıkıyor; değişmeyen harita aynı nesne kalsın (fark.ts). */
const anahtarlariAt = <T>(h: Record<string, T> | undefined, at: (k: string) => boolean) =>
  h && Object.keys(h).some(at) ? Object.fromEntries(Object.entries(h).filter(([k]) => !at(k))) : h;

/**
 * Kişiyi silmek: tam yönetici ya da kişi silme yetkisi olan (tam yöneticiyi
 * değil). Kendini silemiyor, sistem yöneticisiz kalmasın. Açık planlarda
 * (taslak, toplantıda) ekipten ve başlık muhabirlerinden çıkıyor; geçmiş
 * kayıtlar (paket, hareket, onaylı plan) kimliği tutuyor, geçmiş
 * değiştirilmiyor. Kişinin görünüm tercihleri de gidiyor. Gerçek kipte
 * Firebase'deki giriş hesabı kalır ama kişi kaydı olmadan giremez.
 */
export const kisiSil = (ben: Kisi, kisiId: string) => {
  if (kisiId === ben.id) return false;
  const d = getir();
  const k = d.kisiler.find((x) => x.id === kisiId);
  if (!k || !(ben.hesapYoneticisi || (hesapYetkisi(ben, "kisiSil") && !k.hesapYoneticisi))) return false;
  // Açık plandaki gelişme muhabirliği de gider: silinen kişi paragrafın altında "المراسل" olarak kalıyordu.
  const acikPlan = new Set(d.planlar.filter((p) => p.durum === "taslak" || p.durum === "toplantida").map((p) => p.id));
  const gelismeler = d.gelismeler.map((g) =>
    acikPlan.has(g.planId) && gelismeMuhabirleri(g).some((m) => m.kisiId === kisiId) ? { ...g, muhabirler: gelismeMuhabirleri(g).filter((m) => m.kisiId !== kisiId) } : g,
  );
  const planlar = d.planlar.map((p) => {
    if (p.durum !== "taslak" && p.durum !== "toplantida") return p;
    const ekipte = p.ekip.some((e) => e.kisiId === kisiId);
    const baslikta = p.basliklar.some((b) => b.muhabirler.some((m) => m.kisiId === kisiId));
    if (!ekipte && !baslikta) return p;
    return {
      ...p,
      ekip: ekipte ? p.ekip.filter((e) => e.kisiId !== kisiId) : p.ekip,
      basliklar: baslikta ? p.basliklar.map((b) => (b.muhabirler.some((m) => m.kisiId === kisiId) ? { ...b, muhabirler: b.muhabirler.filter((m) => m.kisiId !== kisiId) } : b)) : p.basliklar,
    };
  });
  const kendi = (x: string) => x === kisiId;
  const ad = typeof k.ad === "string" ? k.ad : k.ad.ar || k.ad.tr;
  kaydet(
    hareketYaz(
      {
        ...d,
        kisiler: d.kisiler.filter((x) => x.id !== kisiId),
        planlar: planlar.some((p, i) => p !== d.planlar[i]) ? planlar : d.planlar,
        gelismeler: gelismeler.some((g, i) => g !== d.gelismeler[i]) ? gelismeler : d.gelismeler,
        okundu: anahtarlariAt(d.okundu, kendi) ?? {},
        anaSayfa: anahtarlariAt(d.anaSayfa, (x) => x.startsWith(`${kisiId}:`)),
        oneriGorunumu: anahtarlariAt(d.oneriGorunumu, kendi),
        ortamlar: anahtarlariAt(d.ortamlar, kendi),
        kisayollar: anahtarlariAt(d.kisayollar, kendi),
        postaOkunan: anahtarlariAt(d.postaOkunan, kendi),
        mesajOkunan: anahtarlariAt(d.mesajOkunan, kendi),
        kullanim: anahtarlariAt(d.kullanim, kendi),
        bildirimTercihleri: anahtarlariAt(d.bildirimTercihleri, kendi),
        asistanHafizasi: anahtarlariAt(d.asistanHafizasi, kendi),
      },
      { kisiId: ben.id, tip: "kisiSilindi", veri: { ad } },
    ),
  );
  return true;
};

/**
 * Pilot: sistemi kullanmayan personel yalnız adıyla kayıtta. Her seçimde
 * (muhabir, ekip, plan satırı) görünüyor, giriş yapamıyor; işini Planlama
 * onun adına görüyor. Yetkisiz: rolü personel.
 */
export const hesapsizKisiEkle = (ben: Kisi, k: { ad: Yazi; birim: BirimId; gorev: GorevId; eposta?: string; telefon?: string; sehir?: Sehir }) => {
  // Demoda da (asistanın "muhabir ekle"si denenebilsin): hesapsız kişi demoda yalnız seçimlerde görünen bir ad.
  if (!hesapYetkisi(ben, "hesapsizKisi")) return null;
  const d = getir();
  // Dış muhabirin ünvanı şehrinden ("<Şehir> muhabiri").
  const yeni: Kisi = yerUnvaniUygula({
    ...yeniKisi({ id: kimlik("kh"), ad: k.ad, eposta: (k.eposta ?? "").trim().toLowerCase(), birim: k.birim, gorev: k.gorev, rol: "personel", hesapYoneticisi: false }),
    ...(k.telefon ? { telefon: k.telefon.trim() } : {}),
    ...(k.sehir ? { sehir: k.sehir } : {}),
    hesapsiz: true as const,
  });
  kaydet({ ...d, kisiler: [...d.kisiler, yeni] });
  return yeni.id;
};

/*
 * Kurumun muhabir listesi (iceAktar.ts) hesapsız muhabir olarak, tek
 * yazışta. Zaten kayıtlı olan (aynı e-posta ya da aynı Arapça ad) atlanıyor:
 * liste ikinci kez yüklenince kişi çoğalmasın. Hepsi hesapsız; yönetici
 * zamanla "Hesaba bağla" ile davet edip etkinleştiriyor.
 */
/*
 * Yapıştırılan e-posta listesinden eşleşen adresleri kişilere yazar
 * (epostaEslestir.ts; kullanıcı onayladıktan sonra). Kişi düzenleme yetkisi.
 * Hesabı açık kişinin kurumsal adresi giriş adresidir, buradan değişmez
 * ("Düzenle"deki aktivasyon akışı); başka kişide kayıtlı adres yazılmaz.
 * Değişmeyen kişinin nesnesine dokunulmaz (fark nesne kimliğiyle çıkıyor).
 */
export const epostaListesiUygula = (ben: Kisi, satirlar: { kisiId: string; adres: string; alan: "eposta" | "kisiselEposta" }[]): { yazilan: number; atlanan: number } | null => {
  if (!ben.hesapYoneticisi && !hesapYetkisi(ben, "kisiDuzenle")) return null;
  const d = getir();
  const sahip = new Map<string, string>();
  for (const k of d.kisiler) for (const a of [k.eposta, k.kurumEposta, k.kisiselEposta]) if (a) sahip.set(a.toLowerCase(), k.id);
  const degisen = new Map<string, Kisi>();
  let yazilan = 0;
  let atlanan = 0;
  for (const s of satirlar) {
    const adres = s.adres.trim().toLowerCase();
    const k = degisen.get(s.kisiId) ?? d.kisiler.find((x) => x.id === s.kisiId);
    const baskasinin = sahip.get(adres);
    if (!k || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(adres) || (baskasinin && baskasinin !== k.id) || (s.alan === "eposta" && GERCEK && !k.hesapsiz)) {
      atlanan++;
      continue;
    }
    degisen.set(k.id, { ...k, [s.alan]: adres });
    sahip.set(adres, k.id);
    yazilan++;
  }
  if (degisen.size) kaydet({ ...d, kisiler: d.kisiler.map((k) => degisen.get(k.id) ?? k) });
  return { yazilan, atlanan };
};

/*
 * Postadan kişiler (postaKisileri.ts; yönetici önizlemede seçtikten sonra),
 * tek yazışta. Kayıtlı kişide yalnız boş alan dolar (adres, telefon); dolu
 * bilgi değişmez. Birim ya da ünvan seçimi değiştiyse tayin
 * (kisiPozisyonu'nun kuralıyla, hareketiyle). Yeni kişi hesapsız açılır
 * (gerçek kipte), Arapça adı zorunlu; adresi başkasında kayıtlıysa atlanır.
 */
export interface PostaKisiKaydi {
  adres: string;
  /** Kayıtlı kişi; yoksa yeni kişi. */
  kisiId?: string;
  adAr?: string;
  adLatin?: string;
  telefon?: string;
  birim: BirimId;
  gorev: GorevId;
  /** Kayıtlı kişinin adı postadaki daha tam adla (postaKisileri.ts → yeniAd). */
  yeniAd?: { ar?: string; latin?: string };
}

export const postaKisileriUygula = (ben: Kisi, satirlar: PostaKisiKaydi[]): { eklenen: number; guncellenen: number; atlanan: number } | null => {
  const duzenler = hesapYetkisi(ben, "kisiDuzenle");
  const ekler = hesapYetkisi(ben, "hesapsizKisi");
  if (!duzenler && !ekler) return null;
  let d = getir();
  const sahip = new Map<string, string>();
  for (const k of d.kisiler) for (const a of [k.eposta, k.kurumEposta, k.kisiselEposta]) if (a) sahip.set(a.toLowerCase(), k.id);
  const gecerli = (b: BirimId, g: GorevId) => !!b && !grupMu(b) && unvanListesi(b).includes(g);
  const degisen = new Map<string, Kisi>();
  const tayinler: { eski: Kisi; yeni: Kisi }[] = [];
  const yeniler: Kisi[] = [];
  let atlanan = 0;
  satirlar.forEach((s, i) => {
    const adres = s.adres.trim().toLowerCase();
    const baskasinin = sahip.get(adres);
    const telefon = s.telefon?.trim();
    if (s.kisiId) {
      const eski = d.kisiler.find((k) => k.id === s.kisiId);
      const k = degisen.get(s.kisiId) ?? eski;
      if (!duzenler || !k || !eski || (baskasinin && baskasinin !== k.id)) return void atlanan++;
      let yeni: Kisi = k;
      if (!baskasinin) {
        const alan = bosAlan(k, !GERCEK || !!k.hesapsiz);
        if (alan) {
          yeni = { ...yeni, [alan]: adres };
          sahip.set(adres, k.id);
        }
      }
      if (telefon && !k.telefon?.trim()) yeni = { ...yeni, telefon };
      if (s.yeniAd?.ar || s.yeniAd?.latin) {
        const ad = typeof k.ad === "string" ? { ar: k.ad, tr: k.ad, en: k.ad } : k.ad;
        yeni = { ...yeni, ad: { ...ad, ...(s.yeniAd.ar && { ar: s.yeniAd.ar.trim() }), ...(s.yeniAd.latin && { tr: s.yeniAd.latin.trim(), en: s.yeniAd.latin.trim() }) } };
      }
      if ((s.birim !== k.birim || s.gorev !== k.gorev) && gecerli(s.birim, s.gorev)) {
        const { kontrolBekliyor: _, ...kalan } = yeni;
        const yerli = yerUnvaniUygula({ ...kalan, birim: s.birim, gorev: s.gorev });
        yeni = { ...yerli, rol: unvandanRol(yerli.gorev, k) };
      }
      if (yeni === k) return void atlanan++;
      degisen.set(k.id, yeni);
      return;
    }
    const adAr = s.adAr?.trim();
    if (!ekler || baskasinin || !adAr || !gecerli(s.birim, s.gorev)) return void atlanan++;
    const latin = s.adLatin?.trim() || adAr;
    const k: Kisi = {
      ...yeniKisi({ id: `${kimlik("kh")}${i}`, ad: { tr: latin, ar: adAr, en: latin }, eposta: adres, birim: s.birim, gorev: s.gorev, rol: unvandanRol(s.gorev), hesapYoneticisi: false }),
      ...(telefon ? { telefon } : {}),
      ...(GERCEK ? { hesapsiz: true } : {}),
    };
    sahip.set(adres, k.id);
    yeniler.push(k);
  });
  for (const [id, yeni] of degisen) {
    const eski = d.kisiler.find((k) => k.id === id)!;
    if (eski.birim !== yeni.birim || eski.gorev !== yeni.gorev) tayinler.push({ eski, yeni });
  }
  if (!degisen.size && !yeniler.length) return { eklenen: 0, guncellenen: 0, atlanan };
  d = { ...d, kisiler: [...d.kisiler.map((k) => degisen.get(k.id) ?? k), ...yeniler] };
  // Tayin geçmişte kalsın, kişiye bildirim düşsün (kisiPozisyonu gibi).
  for (const { eski, yeni } of tayinler)
    d = hareketYaz(d, { kisiId: ben.id, tip: "kisiTayinEdildi", veri: { ad: yaz(eski.ad), kime: eski.id, birim: yeni.birim, gorev: yeni.gorev, eskiBirim: eski.birim, eskiGorev: eski.gorev } });
  kaydet(d);
  return { eklenen: yeniler.length, guncellenen: degisen.size, atlanan };
};

/*
 * Listedeki kayıtlı kişinin adı (kullanıcı: kişiler kısa adla kayıtlı, sistemde her yerde kısa görünüyor;
 * ekip satırının kısalığı "Planda: ad/soyad"ın işi): e-postayla eşleşen kişinin Arapça ve Latin adı listedeki
 * tam ad farklıysa. Ada göre eşleşme yok (ad zaten farklı). Saf; önizleme ve eylem aynı listeyi kullanır.
 */
export const adGuncellemeleri = (d: Pick<Durum, "kisiler">, taslaklar: MuhabirTaslagi[]) => {
  const l: { kisiId: string; eskiAr: string; ad: { ar: string; tr: string; en: string } }[] = [];
  for (const t of taslaklar) {
    const ep = [t.eposta, t.kisiselEposta].filter(Boolean).map((x) => x!.toLowerCase());
    const k = ep.length ? d.kisiler.find((x) => [x.eposta, x.kisiselEposta ?? ""].some((e) => e && ep.includes(e.toLowerCase()))) : undefined;
    if (!k || !t.adAr.trim() || l.some((x) => x.kisiId === k.id)) continue;
    const eski = typeof k.ad === "string" ? { ar: k.ad, tr: k.ad, en: k.ad } : k.ad;
    const ad = { ar: t.adAr.trim(), tr: t.adLatin?.trim() || eski.tr || "", en: t.adLatin?.trim() || eski.en || "" };
    if (ad.ar !== (eski.ar ?? "") || ad.tr !== (eski.tr ?? "") || ad.en !== (eski.en ?? "")) l.push({ kisiId: k.id, eskiAr: eski.ar || eski.tr || "", ad });
  }
  return l;
};

/*
 * Rotadan personel (rotaProgrami.ts → rotaPersoneli): kayıtlı kişinin Latin adı rotadaki tam adla
 * (kartLatinAdi), yeni kişi hesapsız (gerçek kipte) Latin adıyla, birim ve ünvanı satırdan; Arapça adı
 * sonra yapay zeka (arapcaAd.ts). Döner: Arapçası istenecek kişiler (Latin adıyla).
 */
export const rotaPersoneliUygula = (ben: Kisi, satirlar: { ad: string; kisiId?: string; birim?: BirimId; gorev?: GorevId }[]) => {
  const duzenler = hesapYetkisi(ben, "kisiDuzenle");
  const ekler = hesapYetkisi(ben, "hesapsizKisi");
  if (!duzenler && !ekler) return null;
  const d = getir();
  const guncel = new Map<string, Kisi>();
  const yeniler: Kisi[] = [];
  const arapca: { kisiId: string; latin: string; kisa?: string }[] = [];
  satirlar.forEach((s, i) => {
    const latin = s.ad.trim();
    if (!latin) return;
    if (s.kisiId) {
      const k = d.kisiler.find((x) => x.id === s.kisiId);
      const l = k && duzenler ? kartLatinAdi(k, latin) : undefined;
      if (!k || !l) return;
      const a = typeof k.ad === "string" ? { ar: k.ad, tr: k.ad, en: k.ad } : k.ad;
      guncel.set(k.id, { ...k, ad: { ...a, tr: l, en: l } });
      arapca.push({ kisiId: k.id, latin: l, kisa: a.ar });
      return;
    }
    if (!ekler || !s.birim || !s.gorev || grupMu(s.birim) || !unvanListesi(s.birim).includes(s.gorev)) return;
    const k: Kisi = {
      ...yeniKisi({ id: `${kimlik("kr")}${i}`, ad: { tr: latin, ar: "", en: latin }, eposta: "", birim: s.birim, gorev: s.gorev, rol: unvandanRol(s.gorev), hesapYoneticisi: false }),
      ...(GERCEK ? { hesapsiz: true } : {}),
    };
    yeniler.push(k);
    arapca.push({ kisiId: k.id, latin });
  });
  if (!guncel.size && !yeniler.length) return { eklenen: 0, guncellenen: 0, arapca: [] };
  kaydet({ ...d, kisiler: [...d.kisiler.map((k) => guncel.get(k.id) ?? k), ...yeniler] });
  return { eklenen: yeniler.length, guncellenen: guncel.size, arapca };
};

/* Kartın Arapça adı yapay zekanın yazımıyla (arapcaAd.ts); yalnız kayıttaki kısa adı tamamlıyorsa. */
export const kisiArapcaAdiTamamla = (ben: Kisi, kisiId: string, ar: string) => {
  const d = getir();
  const k = d.kisiler.find((x) => x.id === kisiId);
  if (!k || !ben || ben.pasif) return false;
  const ad = typeof k.ad === "string" ? { ar: k.ad, tr: k.ad, en: k.ad } : k.ad;
  const yeni = ar.trim();
  if (!/^[\u0600-\u06FF\s]+$/.test(yeni) || !(ad.ar?.trim() ? dahaTamAd(yeni, ad.ar) : true)) return false;
  // Ekip satırında kısa ad kalsın (kullanıcı: planın ekip kısmında "عماد"): seçim yoksa "ad" (adın ilk parçası).
  kaydet({ ...d, kisiler: d.kisiler.map((x) => (x.id === kisiId ? { ...x, ad: { ...ad, ar: yeni }, ...(!x.planAdi && { planAdi: "ad" as const }) } : x)) });
  return true;
};

/* `adGuncelle`: e-postayla eşleşen kayıtlı kişilerin adı listedekiyle güncellenir (adGuncellemeleri). */
export const muhabirleriIceAktar = (ben: Kisi, taslaklar: MuhabirTaslagi[], adGuncelle = false) => {
  if (!GERCEK || !hesapYetkisi(ben, "hesapsizKisi")) return null;
  const d0 = getir();
  const guncel = adGuncelle ? adGuncellemeleri(d0, taslaklar) : [];
  const d = guncel.length ? { ...d0, kisiler: d0.kisiler.map((k) => { const g = guncel.find((x) => x.kisiId === k.id); return g ? { ...k, ad: g.ad } : k; }) } : d0;
  const epostalar = new Set(d.kisiler.flatMap((k) => [k.eposta, k.kisiselEposta ?? ""]).filter(Boolean).map((e) => e.toLowerCase()));
  const adlar = new Set(d.kisiler.map((k) => (typeof k.ad === "string" ? k.ad : k.ad.ar).trim()));
  const eklenen: Kisi[] = [];
  let atlanan = 0;
  taslaklar.forEach((t, i) => {
    const var_ = (t.eposta && epostalar.has(t.eposta)) || (t.kisiselEposta && epostalar.has(t.kisiselEposta)) || adlar.has(t.adAr.trim());
    if (var_) {
      atlanan++;
      return;
    }
    const k: Kisi = {
      ...yeniKisi({ id: `${kimlik("kh")}${i}`, ad: { tr: t.adLatin || t.adAr, ar: t.adAr, en: t.adLatin || t.adAr }, eposta: t.eposta, birim: "muhabir", gorev: sehirMuhabirUnvaniId(t.sehir), rol: "personel", hesapYoneticisi: false }),
      sehir: t.sehir,
      ...(t.telefon ? { telefon: t.telefon } : {}),
      ...(t.kisaltma ? { kisaltma: t.kisaltma } : {}),
      ...(t.kisiselEposta ? { kisiselEposta: t.kisiselEposta } : {}),
      ...(t.irtibat ? { irtibat: t.irtibat } : {}),
      ...(t.calisma ? { calisma: t.calisma } : {}),
      hesapsiz: true,
    };
    eklenen.push(k);
    if (t.eposta) epostalar.add(t.eposta);
    adlar.add(t.adAr.trim());
  });
  if (eklenen.length || guncel.length) kaydet({ ...d, kisiler: [...d.kisiler, ...eklenen] });
  return { eklenen: eklenen.length, atlanan, guncellenen: guncel.length };
};

/*
 * Kayıttaki her değerde eski kimliği yenisiyle değiştiriyor: kimlik bir
 * değerin tamamı olarak geçiyor (muhabirId, ekip, hareketin kişisi…),
 * JSON'da tırnaklı aranınca başka metne değmiyor. Değişmeyen öğenin nesnesi
 * aynı kalıyor; fark yalnız değişenleri yazsın.
 */
const kimlikDegistir = <T>(x: T, eski: string, yeni: string): T => {
  const j = JSON.stringify(x);
  const ara = JSON.stringify(eski);
  return j.includes(ara) ? (JSON.parse(j.split(ara).join(JSON.stringify(yeni))) as T) : x;
};

/**
 * Hesapsız kişi hesaba bağlandı ya da etkin hesabın e-postası değişti
 * (davet `kisiId` taşıyordu): yeni hesap
 * etkinleşince eski kaydın bilgileri yeni kişiye geçiyor, kayıtlardaki eski
 * kimlik yenisiyle değişiyor ve eski kişi kaydı siliniyor. Kişi kendisi
 * yapıyor (gercekKipiBaslat, kayıt gelince); kurallar eski kaydı yalnız
 * `oncekiKimlik`'i onu gösteren kişiye sildiriyor. Bir kez çalışır: eski
 * kayıt kalmayınca yapacak iş yok.
 */
/* Eski kimliği kişiler dışındaki bütün kayıtlarda ve kişiye bağlı haritaların anahtarlarında yenisiyle değiştirir. */
const kimligiTasi = (d: Durum, eski: string, yeniId: string): Durum => {
  const yeni: Durum = { ...d };
  for (const [alan, deger] of Object.entries(d) as [keyof Durum, unknown][]) {
    if (alan === "kisiler") continue;
    if (Array.isArray(deger)) {
      let degisti = false;
      const liste = deger.map((o) => {
        const n = kimlikDegistir(o, eski, yeniId);
        if (n !== o) degisti = true;
        return n;
      });
      if (degisti) (yeni as unknown as Record<string, unknown>)[alan] = liste;
    } else if (deger && typeof deger === "object") {
      // Kişiye bağlı haritalar: anahtar kişi ya da "kişi:…".
      const m: Record<string, unknown> = {};
      let degisti = false;
      for (const [k, v] of Object.entries(deger)) {
        const yk = k === eski ? yeniId : k.startsWith(`${eski}:`) ? yeniId + k.slice(eski.length) : k;
        const yv = kimlikDegistir(v, eski, yeniId);
        if (yk !== k || yv !== v) degisti = true;
        m[yk] = yv;
      }
      if (degisti) (yeni as unknown as Record<string, unknown>)[alan] = m;
    }
  }
  return yeni;
};

export const hesabaGecir = (benId: string) => {
  if (!GERCEK) return false;
  const d = getir();
  const ben = d.kisiler.find((k) => k.id === benId);
  const eski = ben?.oncekiKimlik;
  // Eski kayıt hesapsız kişi ya da e-postası bu hesabın adresine değişen hesap (kural da aynısını soruyor).
  const eskiKisi = eski ? d.kisiler.find((k) => k.id === eski && (k.hesapsiz || (!!k.yeniEposta && k.yeniEposta === ben?.eposta?.toLowerCase()))) : undefined;
  if (!ben || !eski || !eskiKisi) return false;
  const { hesapsiz: _, kontrolBekliyor: __, yeniEposta: ___, pasif: ____, ...profil } = eskiKisi;
  // Profil (şehir, telefon, diller, kısaltma…) eski kayıttan; hesap alanları yeni hesaptan.
  // Kod hesabına geçende eski kaydın gerçek adresi kurum adresi olarak kalıyor: çağrı ve bildirim postası ona gitsin.
  const kurumAdresi = girisAdi(ben.eposta) ? postaAdresi(eskiKisi) : "";
  const birlesik: Kisi = { ...profil, id: ben.id, ad: ben.ad, birim: ben.birim, gorev: ben.gorev, rol: ben.rol, eposta: ben.eposta, oncekiKimlik: eski, ...(kurumAdresi ? { kurumEposta: kurumAdresi } : {}), ...(ben.hesapYoneticisi ? { hesapYoneticisi: true } : {}), ...(ben.yetkiler ? { yetkiler: ben.yetkiler } : {}) };
  const yeni = kimligiTasi(d, eski, ben.id);
  yeni.kisiler = d.kisiler.filter((k) => k.id !== eski).map((k) => (k.id === ben.id ? birlesik : kimlikDegistir(k, eski, ben.id)));
  kaydet(yeni);
  return true;
};

/*
 * Kısıtlı kişi (muhabir) hesaba bağlanınca yalnız gördüğü kayıtları, yani
 * kendi işini, yeni kimliğe taşıyor: eski kaydını ve başkalarının
 * kayıtlarını göremiyor. Gerisini ve eski kişi kaydının silinmesini tam
 * yöneticinin açılışı tamamlıyor (bekleyenGecisleriTamamla).
 */
export const kendiKayitlariniTasi = (benId: string) => {
  if (!GERCEK) return false;
  const d = getir();
  const eski = d.kisiler.find((k) => k.id === benId)?.oncekiKimlik;
  if (!eski) return false;
  const yeni = kimligiTasi(d, eski, benId);
  if ((Object.keys(d) as (keyof Durum)[]).every((k) => yeni[k] === d[k])) return false;
  kaydet(yeni);
  return true;
};

/** Tam yönetici: hesaba bağlanmış ama eski kaydı duran kişilerin geçişini tamamlıyor (muhabir kendisi yapamıyor). */
export const bekleyenGecisleriTamamla = () => {
  if (!GERCEK) return 0;
  let n = 0;
  for (const k of getir().kisiler) if (k.oncekiKimlik && getir().kisiler.some((x) => x.id === k.oncekiKimlik) && hesabaGecir(k.id)) n++;
  return n;
};

/* --- Workspace --- */

/*
 * Workspace kişinin kendi çalışma düzeni, ana sayfa düzeni gibi: hareket
 * yazılmıyor, herkes yalnız kendi workspace'lerini değiştiriyor (kayıt
 * kişinin kimliği altında, başka kişininkine yol yok).
 */
const ortamlariYaz = (d: Durum, ben: Kisi, f: (l: Ortam[]) => Ortam[]) =>
  kaydet({ ...d, ortamlar: { ...(d.ortamlar ?? {}), [ben.id]: f(kisininOrtamlari(d, ben.id)) } });

const ortamGuncelle = (ben: Kisi, id: string, f: (o: Ortam) => Ortam | null) => {
  const d = getir();
  const o = kisininOrtamlari(d, ben.id).find((x) => x.id === id);
  const yeni = o && f(o);
  if (!yeni) return false;
  ortamlariYaz(d, ben, (l) => l.map((x) => (x.id === id ? yeni : x)));
  return true;
};

/**
 * Seçim sayfasında seçilen sayfalarla yeni workspace; kimliği döner.
 * Bölmeler tek yazışta kuruluyor: her bölme ayrı yazılsa açık çerçeveler
 * kaydı birkaç kez yeniden okurdu. Boş workspace yok; seçilecek sayfa
 * yoksa, sayfa görünmüyorsa ya da sınırdaysa null.
 */
export const ortamOlustur = (ben: Kisi, yollar: string[], duzen?: OrtamDuzeni): string | null => {
  const d = getir();
  const liste = kisininOrtamlari(d, ben.id);
  const gecerli = [...new Set(yollar.map(yolTemizle))].filter((y) => bolmeyeGirer(ben, y)).slice(0, BOLME_EN_COK);
  if (!sayfaGorebilir(ben, "ortam") || liste.length >= ORTAM_EN_COK || gecerli.length === 0) return null;
  const id = kimlik("or");
  const bolmeler = gecerli.map((yol) => ({ id: kimlik("bo"), yol }));
  const secilen = duzen && ORTAM_DUZENLERI.includes(duzen) ? duzen : varsayilanDuzen(bolmeler.length);
  ortamlariYaz(d, ben, (l) => [...l, { id, duzen: secilen, bolmeler }]);
  return id;
};

/** Kapatılan workspace'i aynı yerine geri koyar (bildirimdeki "Geri al"). */
export const ortamGeriAc = (ben: Kisi, ortam: Ortam, sira: number) => {
  const d = getir();
  const liste = kisininOrtamlari(d, ben.id);
  if (liste.some((o) => o.id === ortam.id) || liste.length >= ORTAM_EN_COK) return false;
  ortamlariYaz(d, ben, (l) => {
    const yeni = [...l];
    yeni.splice(Math.min(Math.max(sira, 0), yeni.length), 0, ortam);
    return yeni;
  });
  return true;
};

export const ortamSil = (ben: Kisi, id: string) => {
  const d = getir();
  if (!kisininOrtamlari(d, ben.id).some((o) => o.id === id)) return false;
  ortamlariYaz(d, ben, (l) => l.filter((o) => o.id !== id));
  return true;
};

export const ortamDuzeni = (ben: Kisi, id: string, duzen: OrtamDuzeni) =>
  ORTAM_DUZENLERI.includes(duzen) && ortamGuncelle(ben, id, (o) => ({ ...o, duzen }));

/**
 * Bölmeye sayfa ekler; kimliği döner. "Yanına sayfa aç" yeni bölmeyi
 * basılan bölmenin hemen arkasına koyuyor (`sonra`), yoksa sona. Sınır ve
 * sayfa izni düğmede olduğu gibi burada da soruluyor.
 */
export const bolmeEkle = (ben: Kisi, ortamId: string, yol: string, sonra?: string): string | null => {
  if (!bolmeyeGirer(ben, yol)) return null;
  const id = kimlik("bo");
  const tamam = ortamGuncelle(ben, ortamId, (o) => {
    if (o.bolmeler.length >= BOLME_EN_COK) return null;
    const yeni = [...o.bolmeler];
    const i = sonra ? yeni.findIndex((b) => b.id === sonra) : -1;
    yeni.splice(i < 0 ? yeni.length : i + 1, 0, { id, yol: yolTemizle(yol) });
    return { ...o, bolmeler: yeni };
  });
  return tamam ? id : null;
};

/** Bölmede başka sayfa; boyutu ve yeri aynı kalıyor. */
export const bolmeDegistir = (ben: Kisi, ortamId: string, bolmeId: string, yol: string) =>
  bolmeyeGirer(ben, yol) &&
  ortamGuncelle(ben, ortamId, (o) =>
    o.bolmeler.some((b) => b.id === bolmeId) ? { ...o, bolmeler: o.bolmeler.map((b) => (b.id === bolmeId ? { ...b, yol: yolTemizle(yol) } : b)) } : null,
  );

export const bolmeKapat = (ben: Kisi, ortamId: string, bolmeId: string) =>
  ortamGuncelle(ben, ortamId, (o) => (o.bolmeler.some((b) => b.id === bolmeId) ? { ...o, bolmeler: o.bolmeler.filter((b) => b.id !== bolmeId) } : null));

/** Bölmeyi komşusuyla yer değiştirir (ekrandaki sıra). */
export const bolmeTasi = (ben: Kisi, ortamId: string, bolmeId: string, yon: -1 | 1) =>
  ortamGuncelle(ben, ortamId, (o) => {
    const i = o.bolmeler.findIndex((b) => b.id === bolmeId);
    const j = i + yon;
    if (i < 0 || j < 0 || j >= o.bolmeler.length) return null;
    const yeni = [...o.bolmeler];
    [yeni[i], yeni[j]] = [yeni[j], yeni[i]];
    return { ...o, bolmeler: yeni };
  });

/* Payların uç değerleri: sürüklemede piksel sınırı zaten var, bu bozuk değere karşı. */
const PAY_EN_AZ = 0.05;
const PAY_EN_COK = 20;

/** Ayraçtan gelen boyutlar (bölme → fr); geçersiz değer yazılmıyor. */
export const bolmePaylari = (ben: Kisi, ortamId: string, eksen: BolmeEkseni, paylar: Record<string, number>) =>
  ortamGuncelle(ben, ortamId, (o) => ({
    ...o,
    bolmeler: o.bolmeler.map((b) => {
      const p = paylar[b.id];
      if (p === undefined || !Number.isFinite(p)) return b;
      return { ...b, pay: { ...b.pay, [eksen]: Math.min(Math.max(p, PAY_EN_AZ), PAY_EN_COK) } };
    }),
  }));

/* --- Planlama takvimi --- */

const faaliyetGuncelle = (d: Durum, id: string, f: (x: Faaliyet) => Faaliyet): Durum => ({
  ...d,
  faaliyetler: d.faaliyetler.map((x) => (x.id === id ? { ...f(x), guncelleme: simdi() } : x)),
});

export type FaaliyetGirdisi = Omit<Faaliyet, "id" | "baglantilar" | "olusturan" | "olusturma" | "guncelleme"> & { id?: string };

const bosOlmasin = (x?: string) => x?.trim() || undefined;

/**
 * Faaliyeti ekler ya da düzeltir; bağlantılar ve kim açtığı düzeltmede
 * korunuyor. Bitiş boşsa tek günlük; başlangıçtan önce olamaz. Bölge
 * seçilmediyse ülkeden, ülke de yoksa küresel.
 */
export const faaliyetKaydet = (ben: Kisi, g: FaaliyetGirdisi): string | null => {
  if (!yapabilir(ben, "takvimDuzenle")) return null;
  const baslik = g.baslik.trim();
  const bitis = g.bitis || g.baslangic;
  if (!baslik || !g.baslangic || bitis < g.baslangic) return null;
  let d = getir();
  const temiz = {
    ...g,
    baslik,
    bitis,
    bolge: g.bolge ?? (g.ulke ? ULKE_BOLGESI[g.ulke] : "kuresel"),
    sehir: bosOlmasin(g.sehir),
    notlar: bosOlmasin(g.notlar),
    saat: g.saat || undefined,
    bitisSaati: g.bitisSaati || undefined,
    muhabirId: g.muhabirId || undefined,
    birim: g.birim || undefined,
    tekrar: g.tekrar ? { siklik: g.tekrar.siklik, bitis: g.tekrar.bitis && g.tekrar.bitis >= g.baslangic ? g.tekrar.bitis : undefined } : undefined,
  };
  if (g.id) {
    if (!faaliyetBul(d, g.id)) return null;
    kaydet(faaliyetGuncelle(d, g.id, (x) => ({ ...x, ...temiz, id: x.id })));
    return g.id;
  }
  const id = kimlik("f");
  const z = simdi();
  d = { ...d, faaliyetler: [...d.faaliyetler, { ...temiz, id, baglantilar: [], olusturan: ben.id, olusturma: z, guncelleme: z }] };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "faaliyetEklendi", veri: { faaliyetId: id, tarih: g.baslangic } }));
  return id;
};

/* Planlarda doğan kayıtlar (gelişme, kalem…) yerinde kalıyor: plana alınan iş artık planın. */
export const faaliyetSil = (ben: Kisi, id: string) => {
  const d = getir();
  if (!yapabilir(ben, "takvimDuzenle") || !faaliyetBul(d, id)) return false;
  kaydet({ ...d, faaliyetler: d.faaliyetler.filter((f) => f.id !== id) });
  return true;
};

/** Ayrıntıdaki hızlı değişim: öncelik, potansiyel, durum. */
export const faaliyetDegistir = (ben: Kisi, id: string, g: { oncelik?: Oncelik; potansiyel?: Potansiyel; durum?: FaaliyetDurum }) => {
  const d = getir();
  if (!yapabilir(ben, "takvimDuzenle") || !faaliyetBul(d, id)) return false;
  kaydet(faaliyetGuncelle(d, id, (x) => ({ ...x, ...g })));
  return true;
};

/*
 * Sürükle-bırak. Taşımada süre korunuyor; kenardan sürüklemede yalnız o
 * uç değişiyor, bitiş başlangıcın önüne geçemiyor. Tekrarlayan faaliyet
 * sürüklenmiyor: bir tekrarı taşımak bütün seriyi mi kaydırır belirsiz,
 * tarihi formdan değişiyor.
 */
export const faaliyetTasi = (ben: Kisi, id: string, baslangic: string) => {
  const d = getir();
  const f = faaliyetBul(d, id);
  if (!f || f.tekrar || !yapabilir(ben, "takvimDuzenle") || f.baslangic === baslangic) return false;
  const sure = gunFarki(f.baslangic, f.bitis);
  kaydet(faaliyetGuncelle(d, id, (x) => ({ ...x, baslangic, bitis: gunEkle(baslangic, sure) })));
  return true;
};

export const faaliyetUcu = (ben: Kisi, id: string, uc: "baslangic" | "bitis", tarih: string) => {
  const d = getir();
  const f = faaliyetBul(d, id);
  if (!f || f.tekrar || !yapabilir(ben, "takvimDuzenle") || f[uc] === tarih) return false;
  const yeni = { ...f, [uc]: tarih };
  if (yeni.bitis < yeni.baslangic) return false;
  kaydet(faaliyetGuncelle(d, id, () => yeni));
  return true;
};

/*
 * Plana alma editörün kararı: takvim kendiliğinden plana dönüşmüyor.
 * Bağlantı faaliyette tutuluyor (plan tarafı değişmiyor); ilk bağlantıda
 * taslak ya da takipteki faaliyet "plana alındı" oluyor. Tekrarlayanın
 * durumu bütün seriyi anlattığı için değişmiyor; tekrarın kendisi
 * bağlantısından "plana alındı" görünüyor (takvim.ts → olusumDurumu).
 */
const baglantiYaz = (d: Durum, ben: Kisi, f: Faaliyet, b: Omit<FaaliyetBaglantisi, "kisiId" | "zaman">): Durum => {
  const durum = !f.tekrar && (f.durum === "taslak" || f.durum === "takipte") ? "planaAlindi" : f.durum;
  d = faaliyetGuncelle(d, f.id, (x) => ({ ...x, durum, baglantilar: [...x.baglantilar, { ...b, kisiId: ben.id, zaman: simdi() }] }));
  return hareketYaz(d, {
    kisiId: ben.id,
    tip: "faaliyetPlanaAlindi",
    planId: b.tur === "nextday" ? b.planId : undefined,
    haftaId: b.tur === "haftalik" ? b.planId : undefined,
    veri: { faaliyetId: f.id, tur: b.tur, tarih: b.tarih },
  });
};

export interface NextDayAktarimi {
  /** Hangi tekrar: tekrarın başladığı gün. */
  tarih: string;
  planId: string;
  planBaslikId?: string;
  /** Plana yeni başlık açılacaksa adı; havuzda aynı adda başlık varsa o kullanılıyor. */
  yeniBaslik?: string;
  yer?: string;
  metin: string;
}

/** Next Day'e gelişme olarak: seçilen başlığın altına, yoksa takiplere. */
export const faaliyetNextDayeEkle = (ben: Kisi, id: string, g: NextDayAktarimi): string | null => {
  let d = getir();
  const f = faaliyetBul(d, id);
  const plan = planBul(d, g.planId);
  if (!f || !plan || !planOperasyonDuzenler(ben, plan) || !g.metin.trim()) return null;
  let planBaslikId = g.planBaslikId || undefined;
  const ad = g.yeniBaslik?.trim();
  if (ad) {
    /* Yeni başlık planın içeriği: devirden sonra Newsdesk açamıyor, Planlama da havuz yetkisiyle açıyor. */
    if (!planIcerikDuzenler(ben, plan) || !yapabilir(ben, "baslikYonet")) return null;
    let baslik = d.basliklar.find((b) => b.ad.trim() === ad);
    if (!baslik) {
      baslik = { id: kimlik("b"), ad, ulke: f.ulke, aktif: true };
      d = { ...d, basliklar: [...d.basliklar, baslik] };
    }
    const bid = baslik.id;
    const varolan = plan.basliklar.find((b) => b.baslikId === bid);
    planBaslikId = varolan?.id ?? kimlik("pb");
    if (!varolan) d = planGuncelle(d, plan.id, (p) => ({ ...p, basliklar: [...p.basliklar, { id: planBaslikId!, baslikId: bid, muhabirler: [] }] }));
  } else if (planBaslikId && !plan.basliklar.some((b) => b.id === planBaslikId)) return null;
  const gelismeId = kimlik("g");
  d = {
    ...d,
    gelismeler: [
      ...d.gelismeler,
      { id: gelismeId, planId: plan.id, planBaslikId, yer: bosOlmasin(g.yer), metin: g.metin.trim(), kaynakTuru: "kurum", kaynakAdi: TAKVIM_KAYNAGI, tarih: simdi() },
    ],
  };
  kaydet(baglantiYaz(d, ben, f, { tur: "nextday", planId: plan.id, kayitId: gelismeId, tarih: g.tarih }));
  return gelismeId;
};

/**
 * Haftalık plana: kalemi plan ekranının formu (KalemFormu) kaydediyor,
 * bağlantı arkasından buradan kuruluyor; kalem yoksa bağlanmıyor.
 */
export const faaliyetHaftalikaBagla = (ben: Kisi, id: string, haftaId: string, kalemId: string, tarih: string) => {
  const d = getir();
  const f = faaliyetBul(d, id);
  const h = haftaBul(d, haftaId);
  if (!f || !h || !haftalikDuzenler(ben, h) || !h.kalemler.some((k) => k.id === kalemId)) return false;
  kaydet(baglantiYaz(d, ben, f, { tur: "haftalik", planId: haftaId, kayitId: kalemId, tarih }));
  return true;
};

/*
 * Takvimden aylık plana: takvim not gibi, aylık plan kesinleşen plan; ikisi ayrı
 * kayıt. Faaliyetin adı, günü ve yeri aylık plana yeni olay olarak kopyalanır,
 * sonra aylık planda kendi başına düzenlenir. Bağlantı takvim tarafında kalıyor.
 */
export const faaliyetAylikaEkle = (ben: Kisi, id: string, tarih: string, _tur: IcerikTuru): string | null => {
  const d = getir();
  const f = faaliyetBul(d, id);
  if (!f || !aylikDuzenler(ben) || ayKilitli(d, olayAyi(tarih))) return null;
  const [y, olayId] = aylikOlayYaz(d, ben, { baslik: f.baslik, tarih, yer: f.sehir, etiketler: [], gunler: [], ekip: [] });
  const planId = y.aylik.find((a) => a.olaylar?.some((o) => o.id === olayId))!.id;
  kaydet(baglantiYaz(y, ben, f, { tur: "aylik", planId, kayitId: olayId, tarih }));
  return planId;
};

/* --- Aylık plan (aylik.ts): olaylar, onay, Weekly'ye ve özel yayına öneri --- */

export const aylikDuzenler = (ben: Kisi) => yapabilir(ben, "planDuzenle") || !!ben.hesapYoneticisi;

export type AylikOlayGirdisi = Omit<AylikOlay, "id"> & { id?: string };

/* Olay başladığı ayın planına girer; plan yoksa açılır, günü başka aya taşınan olay o aya geçer. */
const aylikOlayYaz = (d: Durum, ben: Kisi, g: AylikOlayGirdisi): [Durum, string] => {
  const id = g.id ?? kimlik("ao");
  const ay = olayAyi(g.tarih);
  const temiz: AylikOlay = {
    ...g,
    id,
    baslik: g.baslik.trim(),
    ...(g.bitis && g.bitis > g.tarih ? { bitis: g.bitis } : { bitis: undefined }),
    gunler: g.gunler.map((x) => ({ ...x, satirlar: x.satirlar.filter((s) => s.metin.trim() || s.tur !== "diger") })).filter((x) => x.satirlar.length).sort((a, b) => a.tarih.localeCompare(b.tarih)),
    ekip: g.ekip.filter((e) => e.kisiId || e.ad?.trim() || e.tbc),
    baglanti: undefined,
    baglantilar: olayBaglantilari(g),
  };
  let aylik = d.aylik.map((a) => (a.olaylar?.some((o) => o.id === id) && a.ay !== ay ? { ...a, olaylar: a.olaylar.filter((o) => o.id !== id) } : a));
  if (!aylik.some((a) => a.ay === ay)) aylik = [...aylik, { id: kimlik("ay"), ay, durum: "hazirlik", kalemler: [], olaylar: [] } satisfies AylikPlan];
  aylik = aylik.map((a) => (a.ay !== ay ? a : { ...a, olaylar: a.olaylar?.some((o) => o.id === id) ? a.olaylar.map((o) => (o.id === id ? temiz : o)) : [...(a.olaylar ?? []), temiz] }));
  return [hareketYaz({ ...d, aylik }, { kisiId: ben.id, tip: "aylikOlayKaydedildi", veri: { ay, baslik: temiz.baslik } }), id];
};

/* Onaylı ay planı düzenlenmez ("Hazırlığa al" açar); ekran düğmeyi gizliyordu ama eylem sormuyordu. */
/* Olayın kaydını engelleyen onaylı ay: olayın günü o aya düşüyor ya da olay o ayda duruyor. Ekran sebebi buradan söyler (kullanıcı: kaydedilmiyor, nedeni yazmıyordu). */
export const aylikKilitliPlan = (d: Pick<Durum, "aylik">, g: { id?: string; tarih?: string }): AylikPlan | undefined =>
  d.aylik.find((a) => a.durum === "onayli" && ((!!g.tarih && a.ay === olayAyi(g.tarih)) || (!!g.id && !!a.olaylar?.some((o) => o.id === g.id))));
const ayKilitli = (d: Durum, ay: string) => d.aylik.some((a) => a.ay === ay && a.durum === "onayli");
const olayinAyiKilitli = (d: Durum, olayId?: string) => !!olayId && d.aylik.some((a) => a.durum === "onayli" && a.olaylar?.some((o) => o.id === olayId));

export const aylikOlayKaydet = (ben: Kisi, g: AylikOlayGirdisi): string | null => {
  if (!aylikDuzenler(ben) || !g.baslik.trim() || !g.tarih) return null;
  if (ayKilitli(getir(), olayAyi(g.tarih)) || olayinAyiKilitli(getir(), g.id)) return null;
  const eski = aylikOlayBul(getir(), g.id);
  const [y, id] = aylikOlayYaz(getir(), ben, g);
  // Yazılmadıysa (kayıt eşitlenmedi, izleme) pencere kapanıp yazılanlar gitmesin.
  return kaydet(aylikKalemleriEsitle(y, id, eski)) ? id : null;
};

export const aylikOlaySil = (ben: Kisi, olayId: string) => {
  const d = getir();
  if (!aylikDuzenler(ben) || !d.aylik.some((a) => a.olaylar?.some((o) => o.id === olayId)) || olayinAyiKilitli(d, olayId)) return false;
  kaydet(aylikKalemleriEsitle({ ...d, aylik: d.aylik.map((a) => (a.olaylar?.some((o) => o.id === olayId) ? { ...a, olaylar: a.olaylar.filter((o) => o.id !== olayId) } : a)) }, olayId, aylikOlayBul(d, olayId)));
  return true;
};

/** Hazırlık → onaylı ve geri; yetki Plan yetkileri'nde ("ayOnay", varsayılan Planlama yöneticisi). */
export const aylikDurum = (ben: Kisi, planId: string, durum: AylikPlan["durum"]) => {
  const d = getir();
  const p = d.aylik.find((a) => a.id === planId);
  if (!p || p.durum === durum || !planAdimiYapabilir(ben, "ayOnay")) return false;
  const yeni: AylikPlan = durum === "onayli" ? { ...p, durum, onay: { kisiId: ben.id, zaman: simdi() } } : { ...p, durum, onay: undefined };
  kaydet(hareketYaz({ ...d, aylik: d.aylik.map((a) => (a.id === planId ? yeni : a)) }, { kisiId: ben.id, tip: durum === "onayli" ? "aylikOnaylandi" : "aylikHazirligaAlindi", veri: { ay: p.ay } }));
  return true;
};

/* --- Yıllık plan (yillik.ts): olaylar, onay, aylığa alma; plan sorumlusu --- */

export const yillikDuzenler = aylikDuzenler;

export type YillikOlayGirdisi = Omit<YillikOlay, "id"> & { id?: string };

const yilKilitli = (d: Durum, yil: string) => (d.yillik ?? []).some((p) => p.yil === yil && p.durum === "onayli");
const yillikOlayPlani = (d: Durum, olayId?: string) => (olayId ? (d.yillik ?? []).find((p) => p.olaylar.some((o) => o.id === olayId)) : undefined);

/* Olay başladığı yılın planına girer; plan yoksa açılır, yılı değişen olay o yıla geçer. Onaylı yıl düzenlenmez. */
export const yillikOlayKaydet = (ben: Kisi, g: YillikOlayGirdisi): string | null => {
  if (!yillikDuzenler(ben) || !g.baslik.trim() || !g.tarih) return null;
  const d = getir();
  const yil = g.tarih.slice(0, 4);
  const eski = yillikOlayPlani(d, g.id);
  if (yilKilitli(d, yil) || eski?.durum === "onayli") return null;
  const id = g.id ?? kimlik("yo");
  const tarih = g.yalnizAy ? g.tarih.slice(0, 7) + "-01" : g.tarih;
  const bitisHam = g.bitis && (g.yalnizAy ? g.bitis.slice(0, 7) + "-01" : g.bitis);
  const temiz: YillikOlay = {
    ...g,
    id,
    tarih,
    baslik: g.baslik.trim(),
    bitis: bitisHam && bitisHam > tarih ? bitisHam : undefined,
    baglantilar: (g.baglantilar ?? []).map((b) => b.trim()).filter(Boolean),
  };
  let yillik = (d.yillik ?? []).map((p) => (p.olaylar.some((o) => o.id === id) && p.yil !== yil ? { ...p, olaylar: p.olaylar.filter((o) => o.id !== id) } : p));
  if (!yillik.some((p) => p.yil === yil)) yillik = [...yillik, { id: kimlik("yp"), yil, durum: "hazirlik", olaylar: [] } satisfies YillikPlan];
  yillik = yillik.map((p) => (p.yil !== yil ? p : { ...p, olaylar: p.olaylar.some((o) => o.id === id) ? p.olaylar.map((o) => (o.id === id ? temiz : o)) : [...p.olaylar, temiz] }));
  return kaydet(hareketYaz({ ...d, yillik }, { kisiId: ben.id, tip: "yillikOlayKaydedildi", veri: { yil, baslik: temiz.baslik } })) ? id : null;
};

/* Silinen yıllık olayın aylıktaki hali kalır (aylıkta işlenmiş olabilir), yalnız bağı düşer. */
export const yillikOlaySil = (ben: Kisi, olayId: string) => {
  const d = getir();
  const p = yillikOlayPlani(d, olayId);
  if (!yillikDuzenler(ben) || !p || p.durum === "onayli") return false;
  const aylik = d.aylik.map((a) =>
    a.olaylar?.some((o) => o.yillikOlayId === olayId) ? { ...a, olaylar: a.olaylar.map((o) => (o.yillikOlayId === olayId ? { ...o, yillikOlayId: undefined } : o)) } : a,
  );
  kaydet({ ...d, aylik, yillik: (d.yillik ?? []).map((x) => (x.id === p.id ? { ...x, olaylar: x.olaylar.filter((o) => o.id !== olayId) } : x)) });
  return true;
};

/** Hazırlık → onaylı ve geri; aylıkla aynı onay adımı ("ayOnay", Plan yetkileri). */
export const yillikDurum = (ben: Kisi, planId: string, durum: YillikPlan["durum"]) => {
  const d = getir();
  const p = (d.yillik ?? []).find((x) => x.id === planId);
  if (!p || p.durum === durum || !planAdimiYapabilir(ben, "ayOnay")) return false;
  const yeni: YillikPlan = durum === "onayli" ? { ...p, durum, onay: { kisiId: ben.id, zaman: simdi() } } : { ...p, durum, onay: undefined };
  kaydet(hareketYaz({ ...d, yillik: (d.yillik ?? []).map((x) => (x.id === planId ? yeni : x)) }, { kisiId: ben.id, tip: durum === "onayli" ? "yillikOnaylandi" : "yillikHazirligaAlindi", veri: { yil: p.yil } }));
  return true;
};

/*
 * Yıllık olayı bir ayın aylık planına alır (kullanıcı: aylık ve yıllık plan tek elden, takvim
 * ikisinden). Birkaç aya yayılan olay bir kez alınır, aldığı ay seçilir; künye olaydan
 * (yillik.ts → yillikOlaydanAylik), kapsam ve ekip aylıkta doldurulur.
 */
export const yillikOlayiAyligaAl = (ben: Kisi, olayId: string, ay: string): string | null => {
  const d = getir();
  const o = (d.yillik ?? []).flatMap((p) => p.olaylar).find((x) => x.id === olayId);
  if (!aylikDuzenler(ben) || !o || !ayaDuser(o, ay) || aylikKarsiligi(d, o) || ayKilitli(d, ay)) return null;
  const [y, id] = aylikOlayYaz(d, ben, yillikOlaydanAylik(o, ay));
  kaydet(hareketYaz(y, { kisiId: ben.id, tip: "yillikOlayAyligaAlindi", veri: { ay, baslik: o.baslik } }));
  return id;
};

/*
 * Planın sorumlusu (kullanıcı: plan başına tek kişi; aylık ve yıllığı yapan takvimden de sorumlu).
 * Plan yoksa açılır: sorumlu plan hazırlanmadan önce de belli olsun.
 */
export const planSorumlusuAta = (ben: Kisi, tur: "aylik" | "yillik", donem: string, kisiId: string | undefined) => {
  if (!aylikDuzenler(ben)) return false;
  const d = getir();
  const kim = kisiId || undefined;
  let y: Durum;
  if (tur === "aylik") {
    const var_ = d.aylik.some((a) => a.ay === donem);
    const aylik = var_ ? d.aylik.map((a) => (a.ay === donem ? { ...a, sorumluId: kim } : a)) : [...d.aylik, { id: kimlik("ay"), ay: donem, durum: "hazirlik", kalemler: [], olaylar: [], sorumluId: kim } satisfies AylikPlan];
    y = { ...d, aylik };
  } else {
    const l = d.yillik ?? [];
    const yillik = l.some((p) => p.yil === donem) ? l.map((p) => (p.yil === donem ? { ...p, sorumluId: kim } : p)) : [...l, { id: kimlik("yp"), yil: donem, durum: "hazirlik", olaylar: [], sorumluId: kim } satisfies YillikPlan];
    y = { ...d, yillik };
  }
  kaydet(hareketYaz(y, { kisiId: ben.id, tip: "planSorumlusuAtandi", veri: { tur, ad: donem, ...(kim ? { muhabir: kim } : {}) } }));
  return true;
};

/*
 * Aylık olayı haftanın gündemine kalem olarak alır (kullanıcı: sormadan her güne aynı kalemi açıyor, dosyasız
 * bırakıyordu): seçilen her güne, seçilen dosyanın altına ayrı kalem; istenmeyen parça (PKG, canlı, ekip) girmez.
 * Olay gündemdeyse seçilen yeni günler eklenir. Karar Weekly'de; kesinleşmiş haftada kalemKaydet'in kuralı.
 */
export interface AylikGundemSecimi {
  gunler: string[];
  baslikId?: string;
  yeniBaslik?: string;
  haric?: AylikParca[];
}
export const aylikOlayiGundemeEkle = (ben: Kisi, haftaId: string, olayId: string, g: AylikGundemSecimi): boolean => {
  let d = getir();
  const h = haftaBul(d, haftaId);
  const olay = aylikOlayBul(d, olayId);
  if (!h || !olay || !haftalikDuzenler(ben, h)) return false;
  const dolu = new Set(h.kalemler.filter((k) => k.aylikOlayId === olayId).map((k) => k.aylikGun ?? k.tarih));
  const gunler = olayKalemGunleri(olay, h.baslangic, haftaSonu(h.baslangic)).filter((x) => g.gunler.includes(x) && !dolu.has(x));
  if (!gunler.length) return false;
  let baslikId = g.baslikId || undefined;
  if (!baslikId && g.yeniBaslik?.trim()) {
    if (!yapabilir(ben, "baslikYonet")) return false;
    [baslikId, d] = dosyaAc(d, g.yeniBaslik);
  }
  d = haftayaDosya(d, haftaId, baslikId);
  const once = new Set(h.kalemler.map((k) => k.id));
  d = aylikKalemleriEsitle(d, olayId, undefined, { haftaId, gunler, baslikId, haric: g.haric });
  if (h.aylikAlinmayan?.includes(olayId)) d = haftaGuncelle(d, haftaId, (x) => ({ ...x, aylikAlinmayan: bosIse(x.aylikAlinmayan!.filter((y) => y !== olayId)) }));
  for (const k of haftaBul(d, haftaId)!.kalemler.filter((x) => !once.has(x.id))) {
    const karar = kalemKesin(h, k) ? kendiligindenKarar(k) : null;
    if (karar) d = sonradanKarar(kalemGuncelle(d, haftaId, k.id, (x) => ({ ...x, karar })), ben, haftaId, k.id);
  }
  return kaydet(hareketYaz(d, { kisiId: ben.id, tip: "aylikGundemeAlindi", haftaId, veri: { baslik: olay.baslik } }));
};

/** "Bu hafta alınmayacak" ve geri alınması: yalnız listede yeri değişir, aylıktaki olaya dokunulmaz. */
export const aylikHaftaDisi = (ben: Kisi, haftaId: string, olayId: string, disi: boolean): boolean => {
  const d = getir();
  const h = haftaBul(d, haftaId);
  const olay = aylikOlayBul(d, olayId);
  if (!h || !olay || !haftalikDuzenler(ben, h) || (disi && h.kalemler.some((k) => k.aylikOlayId === olayId)) || !!h.aylikAlinmayan?.includes(olayId) === disi) return false;
  const y = haftaGuncelle(d, haftaId, (x) => ({ ...x, aylikAlinmayan: bosIse(disi ? ekle(x.aylikAlinmayan ?? [], olayId) : cikar(x.aylikAlinmayan ?? [], olayId)) }));
  return kaydet(hareketYaz(y, { kisiId: ben.id, tip: "aylikHaftaDisi", haftaId, veri: { baslik: olay.baslik, ...(disi ? {} : { geri: "1" }) } }));
};

const aylikOlayBul = (d: Pick<Durum, "aylik">, olayId?: string): AylikOlay | undefined => d.aylik.flatMap((a) => a.olaylar ?? []).find((o) => o.id === olayId);
const olayGunleri = (o: AylikOlay, h: HaftalikPlan) => olayKalemGunleri(o, h.baslangic, haftaSonu(h.baslangic));
/** Olayın o haftadaki bir gününün kalemi, istenmeyen parçalar düşmüş haliyle. */
export const aylikKalemHali = (d: Durum, h: HaftalikPlan, o: AylikOlay, gun: string, haric?: readonly AylikParca[]): OlayKalemi =>
  haricSuz(olaydanKalem(o, gun, olayGunleri(o, h).length, (e) => (e.kisiId ? kisiAr(kisiBul(d, e.kisiId)) : e.ad?.trim() ?? "")), haric);
/* Metin ya da Strap değişince elle verilmiş renk ve kalın yeni metnin üstünde yerini korur. */
const olayaldan = (k: HaftalikKalem, a: Partial<OlayKalemi>): HaftalikKalem => ({
  ...k,
  ...a,
  ...("metin" in a && { vurgu: vurguYaz(k.metin, k.vurgu, a.metin!) }),
  ...("paketBasligi" in a && { strapVurgu: vurguYaz(k.paketBasligi ?? "", k.strapVurgu, a.paketBasligi ?? "") }),
});

/*
 * Aylık olay Weekly'deki kalemlerine yansır (kullanıcı: aylıkta girilen bilgilerin haftalıkta
 * karşılığı olsun; sonra: Weekly'de yazdığım ezilmesin, sildiğim gün geri gelmesin). Olayın gündemde olduğu her
 * haftada Planlama'nın dokunmadığı alanlar olaydan güncellenir (`aylik.ts → uclu`); dokunduğu alan kalır, aylıkta da
 * değiştiyse "Aylık planla farklı" şeridinde bekler. Olaya sonradan eklenen gün kalem açar, seçilmemiş ya da silinmiş
 * gün açmaz (`aylikGunler`). Günü düşen ya da olayı silinen kalem karar bekliyor ve dokunulmamışsa kalkar. Next Day'e
 * aktarılmış ya da kilitli kalem olduğu gibi kalır. `eskiOlay`: kayıttan önceki hali, `aylikSon`'u olmayan eski kalemin
 * neyinin elle yazıldığı ondan anlaşılır. Görevlendirme ekipteki kayıtlı kişilere muhabir hareketi (`aylikOlayId`);
 * olay gündemde değilse, ekip istenmemişse ya da görevlendirme kalkınca hareket de gider.
 */
const aylikKalemleriEsitle = (d: Durum, olayId: string, eskiOlay?: AylikOlay, secim?: { haftaId: string; gunler: string[]; baslikId?: string; haric?: AylikParca[] }): Durum => {
  const olay = aylikOlayBul(d, olayId);
  let ekipGundemde = false;
  for (const h of d.haftalik) {
    const benim = secim?.haftaId === h.id ? secim : undefined;
    const varOlan = h.kalemler.filter((k) => k.aylikOlayId === olayId);
    if (!benim && !varOlan.length) continue;
    const gunler = olay ? olayGunleri(olay, h) : [];
    const eskiGunler = eskiOlay ? olayGunleri(eskiOlay, h) : [];
    const kalemler: HaftalikKalem[] = [];
    for (const k of h.kalemler) {
      if (k.aylikOlayId !== olayId || k.aktarim || kalemKilitli(h, k)) { kalemler.push(k); continue; }
      const gun = k.aylikGun ?? k.tarih ?? "";
      const son = k.aylikSon ?? (eskiOlay && eskiGunler.includes(gun) ? aylikKalemHali(d, h, eskiOlay, gun, k.aylikHaric) : undefined);
      const tasindi = k.tarih !== gun || (!k.aylikSon && !!eskiOlay && !son);
      if (!olay || !gunler.includes(gun)) {
        const dokunuldu = tasindi || (!!son && AYLIK_ALANLAR.some((a) => !alanAyni(a, k, son)));
        if (k.karar !== "bekliyor" || dokunuldu) kalemler.push(k.aylikSon || !son ? k : { ...k, aylikSon: son, aylikGun: gun });
        continue;
      }
      if (!son && eskiOlay) { kalemler.push(k); continue; }
      const a = aylikKalemHali(d, h, olay, gun, k.aylikHaric);
      const y = uclu(k, son ?? a, a);
      const yeni: HaftalikKalem = { ...olayaldan(k, y.alinan), aylikSon: y.son, aylikGun: gun, ...(!k.aylikSon && eskiOlay && { baslik: undefined }) };
      kalemler.push(ayniMi(yeni, k) ? k : yeni);
    }
    const satirsiz = !!olay && !olay.gunler.some((g) => g.satirlar.length && gunler.includes(g.tarih));
    const kayit = h.aylikGunler?.[olayId];
    // Kapsamı sonradan yazılan olayın günleri yeni sayılır: o güne dek yalnız olayın süresi biliniyordu.
    const bilinen = kayit ? (kayit.satirsiz && !satirsiz ? [] : kayit.gunler) : eskiGunler;
    const dolu = new Set(kalemler.filter((k) => k.aylikOlayId === olayId).map((k) => k.aylikGun ?? k.tarih));
    const kardes = varOlan[0];
    if (olay)
      for (const g of gunler.filter((x) => !dolu.has(x) && (benim ? benim.gunler.includes(x) : !bilinen.includes(x)))) {
        const haric = benim ? benim.haric : kardes?.aylikHaric;
        const baslikId = benim ? benim.baslikId : kardes?.baslikId;
        const a = aylikKalemHali(d, h, olay, g, haric);
        kalemler.push({
          id: kimlik("hk"), tarih: g, ...(baslikId && { baslikId }), ...a, aylikOlayId: olayId, aylikGun: g, aylikSon: a, ...(haric?.length && { aylikHaric: [...haric] }), karar: "bekliyor",
          ...(kalemKesin(h, { tarih: g }) && { sonradan: true as const }),
        });
      }
    const kalan = kalemler.filter((k) => k.aylikOlayId === olayId);
    if (olay && kalan.some((k) => !k.aylikHaric?.includes("ekip"))) ekipGundemde = true;
    const yeniKayit = olay && kalan.length ? { gunler: [...new Set([...(kayit?.gunler ?? []), ...gunler])].sort(), ...(satirsiz && { satirsiz: true as const }) } : undefined;
    const ayni = kalemler.length === h.kalemler.length && kalemler.every((k, i) => k === h.kalemler[i]) && ayniMi(kayit, yeniKayit);
    if (ayni) continue;
    d = haftaGuncelle(d, h.id, (x) => {
      const m = { ...(x.aylikGunler ?? {}) };
      if (yeniKayit) m[olayId] = yeniKayit;
      else delete m[olayId];
      return { ...x, kalemler, aylikGunler: Object.keys(m).length ? m : undefined };
    });
  }
  // Görevlendirme → muhabir hareketi (yalnız gündemdeki olayın).
  const istenen = olay && ekipGundemde ? olayHareketleri(olay) : [];
  const eskiler = d.gorevlendirmeler.filter((g) => g.aylikOlayId === olayId);
  const kalkan = eskiler.filter((g) => !istenen.some((x) => x.kisiId === g.kisiId)).map((g) => g.id);
  if (kalkan.length) {
    d = { ...d, gorevlendirmeler: d.gorevlendirmeler.filter((g) => !kalkan.includes(g.id)) };
    d = { ...d, planlar: d.planlar.map((p) => (p.gorevlendirmeler.some((x) => kalkan.includes(x)) ? { ...p, gorevlendirmeler: p.gorevlendirmeler.filter((x) => !kalkan.includes(x)), oncekiHareketler: bosIse((p.oncekiHareketler ?? []).filter((x) => !kalkan.includes(x))) } : p)) };
  }
  for (const x of istenen) {
    const eski = eskiler.find((g) => g.kisiId === x.kisiId);
    const alanlar = { tur: "gorevlendirme" as const, yer: (olay!.yer || olay!.baslik).trim(), aciklama: olay!.baslik.trim(), baslangic: x.baslangic, bitis: x.bitis };
    if (eski && (Object.keys(alanlar) as (keyof typeof alanlar)[]).every((a) => eski[a] === alanlar[a])) continue;
    const id = eski?.id ?? kimlik("gr");
    d = eski
      ? { ...d, gorevlendirmeler: d.gorevlendirmeler.map((g) => (g.id === id ? { ...g, ...alanlar } : g)) }
      : { ...d, gorevlendirmeler: [{ id, kisiId: x.kisiId, ...alanlar, durum: "onayli", aylikOlayId: olayId }, ...d.gorevlendirmeler] };
    d = hareketPlanlariEsitle(d, id);
  }
  return d;
};

/*
 * Aylık planla farkı (kullanıcı: aylık plan haftalık ve günlükle tamamen uyuşsun): kendiliğinden yazılamayan fark.
 * Next Day'e geçmiş ya da kesinleşmiş kalem eşitlemede dokunulmadan kalır; öbüründe Planlama'nın yazdığı alan aylıkta da
 * değişmişse. Olaydan en son alınan hal (`aylikSon`) biliniyorsa yalnız aylıkta değişen alan fark sayılır: Planlama'nın
 * kendi düzeltmesi fark değildir. Geçmiş gün sayılmaz. "gun": kalemin olay günü artık olayda yok.
 */
export type AylikFarkAlani = AylikAlan | "gun";
export interface AylikFark {
  alanlar: AylikFarkAlani[];
  olaySilindi?: true;
  /** Olayın bugünkü hali (gün ve silinme farkında yok). */
  hal?: OlayKalemi;
}
const ayniMi = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const aylikKilitli = (h: HaftalikPlan, k: HaftalikKalem) => !!k.aktarim || kalemKilitli(h, k);
export const aylikKalemFarki = (d: Durum, h: HaftalikPlan, k: HaftalikKalem): AylikFark | null => {
  if (!k.aylikOlayId || !k.tarih || k.tarih < bugun() || !(aylikKilitli(h, k) || k.aylikSon)) return null;
  const olay = aylikOlayBul(d, k.aylikOlayId);
  if (!olay) return { alanlar: [], olaySilindi: true };
  const gun = k.aylikGun ?? k.tarih;
  if (!olayGunleri(olay, h).includes(gun)) return { alanlar: ["gun"] };
  const hal = aylikKalemHali(d, h, olay, gun, k.aylikHaric);
  const alanlar = AYLIK_ALANLAR.filter((a) => !alanAyni(a, k, hal) && (!k.aylikSon || !alanAyni(a, k.aylikSon, hal)));
  return alanlar.length ? { alanlar, hal } : null;
};
/* Aktarılmış kalemde uygulanmayan fark: gün ve muhabir görev demek, biçim paketi ya da canlıyı açar/kapatır; Planlama elle yapar. */
export const ELLE_FARKLAR: AylikFarkAlani[] = ["gun", "muhabir", "bicim"];
export const elleFarklar = (h: HaftalikPlan, k: HaftalikKalem, f: AylikFark) => (aylikKilitli(h, k) ? f.alanlar.filter((a) => ELLE_FARKLAR.includes(a)) : f.alanlar.filter((a) => a === "gun"));

/*
 * Aylıktakini uygula: kalemin metni, yeri, Strap'i, ekibi ve notu olayın bugünkü haline; Next Day'e geçmişse
 * oradaki gelişme ve paket de, ama yalnız elle değiştirilmemiş alanı (değeri kalemden geçtiği gibi duruyorsa;
 * Next Day'deki emek ezilmesin). Gün, muhabir ve biçim elle (ELLE_FARKLAR).
 */
export const aylikFarkiniUygula = (ben: Kisi, haftaId: string, kalemId: string): boolean => {
  const d0 = getir();
  const h = haftaBul(d0, haftaId);
  if (!h || !haftalikDuzenler(ben, h)) return false;
  const sonuc = aylikFarkiYaz(d0, haftaId, kalemId);
  if (!sonuc) return false;
  kaydet(hareketYaz(sonuc.d, { kisiId: ben.id, tip: "aylikFarkUygulandi", haftaId, veri: { baslik: sonuc.baslik, kalem: kalemId } }));
  return true;
};

/** "Benimki kalsın": kalem değişmez, aylıktaki bu hal görülmüş sayılır; aylıkta yeniden değişirse fark yine çıkar. */
export const aylikFarkiKalsin = (ben: Kisi, haftaId: string, kalemId: string): boolean => {
  const d = getir();
  const h = haftaBul(d, haftaId);
  const k = h?.kalemler.find((x) => x.id === kalemId);
  const hal = h && k && haftalikDuzenler(ben, h) ? aylikKalemFarki(d, h, k)?.hal : undefined;
  if (!h || !k || !hal) return false;
  const y = kalemGuncelle(d, haftaId, kalemId, (x) => ({ ...x, aylikSon: hal, aylikGun: x.aylikGun ?? x.tarih }));
  return kaydet(hareketYaz(y, { kisiId: ben.id, tip: "aylikFarkUygulandi", haftaId, veri: { baslik: aylikOlayBul(d, k.aylikOlayId)?.baslik ?? "", kalem: kalemId, kalsin: "1" } }));
};

/* Saf çekirdek: farkı yazar (yetki ve hareket çağıranda). Uygulanamayan farkta null. */
const aylikFarkiYaz = (d: Durum, haftaId: string, kalemId: string): { d: Durum; baslik: string } | null => {
  const h = haftaBul(d, haftaId);
  const k = h?.kalemler.find((x) => x.id === kalemId);
  if (!h || !k) return null;
  const fark = aylikKalemFarki(d, h, k);
  if (!fark?.hal) return null;
  const elle = elleFarklar(h, k, fark);
  const alinacak = fark.alanlar.filter((a): a is AylikAlan => a !== "gun" && !elle.includes(a));
  if (!alinacak.length) return null;
  const olay = aylikOlayBul(d, k.aylikOlayId)!;
  const alinan = alinacak.reduce<Partial<OlayKalemi>>((y, a) => ({ ...y, ...alaniAl(a, fark.hal!) }), {});
  const yeni: HaftalikKalem = { ...olayaldan(k, alinan), ...(k.aylikSon && { aylikSon: { ...k.aylikSon, ...alinan } }) };
  d = kalemGuncelle(d, haftaId, k.id, () => yeni);
  const eskiGelisme = satir(k.baslik?.trim(), k.metin.trim());
  d = {
    ...d,
    gelismeler: d.gelismeler.map((g) =>
      g.haftalikKalemId !== k.id
        ? g
        : {
            ...g,
            ...(g.metin === eskiGelisme && { metin: satir(yeni.baslik?.trim(), yeni.metin.trim()) }),
            ...(ayniMi(g.yer, k.yer) && { yer: yeni.yer }),
            ...(ayniMi(g.teams, k.teams?.length ? k.teams : undefined) && { teams: yeni.teams?.length ? yeni.teams : undefined }),
            ...(ayniMi(g.not, k.not?.trim() || undefined) && { not: yeni.not?.trim() || undefined }),
          },
    ),
  };
  const pid = k.aktarim?.paketId;
  const eskiBaslik = kalemPaketBasligi(d, k);
  d = {
    ...d,
    paketler: d.paketler.map((p) =>
      p.id !== pid || p.durum === "iptal"
        ? p
        : {
            ...p,
            ...(p.baslik === eskiBaslik && { baslik: kalemPaketBasligi(d, yeni) }),
            ...(p.aciklama === k.metin && { aciklama: yeni.metin }),
            guncelleme: simdi(),
          },
    ),
  };
  return { d, baslik: olay.baslik };
};

/*
 * Biçim eşitlemesi (sistemin açılış işi): aylık olayın ekibi Teams'e, kapsam süresi ve bağlantılar nota geçince
 * (olaydanKalem) eski kesinleşmiş kalemler yalnız biçimden "Aylık planla farklı" görünüyordu (kullanıcı:
 * düzelt). Farkı yalnız ekip ve not olan kalem sessizce yazılır (Next Day'de elle değişmemiş alanla birlikte);
 * öbür farklar şeritte Planlama'nın "Uygula"sını bekler. Kaç kalemin yazıldığını döndürür.
 */
export const aylikBicimFarklariniEsitle = (): number => {
  let d = getir();
  let n = 0;
  for (const h of d.haftalik)
    for (const k of h.kalemler) {
      const f = aylikKalemFarki(d, haftaBul(d, h.id) ?? h, k);
      if (!f?.hal || !aylikKilitli(h, k) || f.alanlar.some((a) => (a !== "ekip" && a !== "not") || (!!k.aylikSon && !alanAyni(a, k, k.aylikSon)))) continue;
      const sonuc = aylikFarkiYaz(d, h.id, k.id);
      if (sonuc) {
        d = sonuc.d;
        n++;
      }
    }
  if (n) kaydet(d);
  return n;
};

/** Aylık plandaki özel yayın önerisi Özel yayın bölümünde açılır; yayın kendi onayına (ozOnay) tabi. */
export const aylikOlaydanOzel = (ben: Kisi, olayId: string): string | null => {
  const olay = getir().aylik.flatMap((a) => a.olaylar ?? []).find((o) => o.id === olayId);
  if (!olay) return null;
  const ozelId = ozelOlustur(ben, { ad: olay.baslik, tarih: olay.tarih, bitis: olay.bitis, aciklama: [olay.aciklama, olay.onem].filter(Boolean).join("\n") });
  if (!ozelId) return null;
  const d = getir();
  // Kapsam satırları, ekip ve görevlendirme yayının içine (aylik.ts → olaydanOzele); tek yazış.
  const g = olaydanOzele(olay, (e) => (e.kisiId ? kisiAr(kisiBul(d, e.kisiId)) : e.ad ?? ""));
  const nafizeler: CanliYayin[] = g.nafizeler.map((n) => ({ id: kimlik("cy"), planId: "", ozelId, konu: n.konu, aciklama: "", tarih: n.tarih, saatGmt: "", yer: n.yer ?? "", ...(n.muhabirId ? { muhabirId: n.muhabirId } : {}), notlar: "", konuklar: [], ekleyen: { kisiId: ben.id, zaman: simdi() } }));
  // PKG ve Walk & Talk satırı görevlendirilecek iş: o günün yapılacak maddesi (içerik İçerik sekmesinden muhabire verilir).
  const muhabirAdi = (id?: string) => (id ? kisiAr(kisiBul(d, id)) : "TBC");
  const hazirlik: OzelMadde[] = [
    ...g.paketler.map((p): OzelMadde => ({ id: kimlik("oz"), metin: [p.bicim === "walktalk" ? "WALK & TALK" : "PKG", p.baslik, p.tbc ? "TBC" : muhabirAdi(p.muhabirId)].join(" · "), gun: p.sonTarih, tamam: false, iz: [izYaz(ben, "eklendi")] })),
    ...g.hazirlik.map((m): OzelMadde => ({ id: kimlik("oz"), metin: m.metin, ...(m.gun ? { gun: m.gun } : {}), tamam: false, iz: [izYaz(ben, "eklendi")] })),
  ];
  const d1 = ozelKayitlariEsitle({ ...d, canliYayinlar: [...d.canliYayinlar, ...nafizeler] });
  const d2 = ozelGuncelle(d1, ozelId, (o) => ({ ...o, hazirlik: [...o.hazirlik, ...hazirlik] }));
  kaydet({ ...d2, aylik: d2.aylik.map((a) => (a.olaylar?.some((o) => o.id === olayId) ? { ...a, olaylar: a.olaylar.map((o) => (o.id === olayId ? { ...o, ozelId } : o)) } : a)) });
  return ozelId;
};

/** Özel yayın planına: yeni yayın açılıyor ya da var olan yayına hazırlık maddesi giriyor. */
export const faaliyetOzeleEkle = (ben: Kisi, id: string, tarih: string, ozelId?: string): string | null => {
  let d = getir();
  const f = faaliyetBul(d, id);
  if (!f || !yapabilir(ben, "planDuzenle")) return null;
  if (ozelId) {
    if (!d.ozel.some((o) => o.id === ozelId)) return null;
    const maddeId = kimlik("oz");
    d = { ...d, ozel: d.ozel.map((o) => (o.id === ozelId ? { ...o, hazirlik: [...o.hazirlik, { id: maddeId, metin: f.baslik, tamam: false }] } : o)) };
    kaydet(baglantiYaz(d, ben, f, { tur: "ozel", planId: ozelId, kayitId: maddeId, tarih }));
    return ozelId;
  }
  const yeniId = kimlik("oz");
  d = { ...d, ozel: [...d.ozel, { id: yeniId, ad: f.baslik, tarih, hazirlik: [], planaBekliyor: true }] };
  kaydet(baglantiYaz(d, ben, f, { tur: "ozel", planId: yeniId, tarih }));
  return yeniId;
};

/* --- Geri alma ve geçmiş plandan aktarma --- */

/**
 * Kişinin bu plandaki son düzenlemesini geri alıyor (geriAl.ts). Yetki
 * bugünkü yetki: plan o arada kilitlendiyse geri alınmıyor. Değişen
 * kayıt başkasınca yeniden değiştirildiyse "degisti": üzerine yazılmıyor.
 */
/*
 * İmla denetiminin seçilen önerileri (imla.ts): tek yazış, ↶ ile geri alınır.
 * Her öneri satırın şimdiki halinde aynı sözcüğü bulmalı ve kuralı yeniden
 * geçmeli; değilse atlanır (o arada başkası düzenledi). Yetki plan ekranındaki
 * düzenlemeyle aynı: gelişme ve canlı plan içeriği, PKG metni taslakta plan
 * içeriği, onaylıda paket metni düzenlemesi; Weekly'de haftalık düzenleme ve
 * kilitli olmayan kalem. "Önceki gün" işareti kalmaz: imla düzeltmesi başlığın
 * o gün kullanıldığı anlamına gelmiyor.
 */
export const imlaUygula = (ben: Kisi, planId: string, oneriler: ImlaOnerisi[]): number => {
  const d = getir();
  const plan = planBul(d, planId);
  const hafta = plan ? undefined : haftaBul(d, planId);
  if (!plan && !hafta) return 0;
  const gruplar = new Map<string, ImlaOnerisi[]>();
  for (const o of oneriler) gruplar.set(o.id, [...(gruplar.get(o.id) ?? []), o]);
  // Aynı satırın önerileri sondan başa: sözcük sırası kaymıyor ama yine de tek tek denetleniyor.
  const duzelt = (metin: string, l: ImlaOnerisi[]) => {
    let m = metin, n = 0;
    for (const o of [...l].sort((a, b) => b.sira - a.sira)) {
      const y = sozcukDegistir(m, o);
      if (y !== null) (m = y), n++;
    }
    return { m, n };
  };
  let yeni = d, sayi = 0;
  for (const [id, l] of gruplar) {
    const k = imlaKimligi(id);
    if (!k) continue;
    if (plan) {
      if (k.tur === "g" || k.tur === "c") {
        if (!planIcerikDuzenler(ben, plan)) continue;
        if (k.tur === "g") {
          const g = yeni.gelismeler.find((x) => x.id === k.kayit && x.planId === plan.id);
          if (!g) continue;
          const r = duzelt(g.metin, l);
          if (!r.n) continue;
          yeni = { ...yeni, gelismeler: yeni.gelismeler.map((x) => (x === g ? { ...g, metin: r.m } : x)) };
          sayi += r.n;
        } else {
          const c = yeni.canliYayinlar.find((x) => x.id === k.kayit && x.planId === plan.id);
          if (!c) continue;
          const r = duzelt(c.konu, l);
          if (!r.n) continue;
          yeni = { ...yeni, canliYayinlar: yeni.canliYayinlar.map((x) => (x === c ? { ...c, konu: r.m } : x)) };
          sayi += r.n;
        }
      } else if (k.tur === "pb" || k.tur === "pa") {
        const p = yeni.paketler.find((x) => x.id === k.kayit && x.planId === plan.id);
        if (!p) continue;
        const kararsiz = p.durum === "taslak" || p.durum === "degerlendiriliyor";
        if (!(kararsiz ? planIcerikDuzenler(ben, plan) : paketMetniDuzenlenebilir(ben, yeni, p))) continue;
        const alan = k.tur === "pb" ? "baslik" : "aciklama";
        const r = duzelt(p[alan] ?? "", l);
        if (!r.n) continue;
        yeni = paketGuncelle(yeni, p.id, (x) => ({ ...x, [alan]: r.m, guncelleme: simdi() }));
        sayi += r.n;
      }
    } else if (hafta && haftalikDuzenler(ben, hafta)) {
      const h = haftaBul(yeni, hafta.id)!;
      if (k.tur === "a") {
        const a = h.anaKonular.find((x) => x.id === k.kayit);
        if (!a) continue;
        const r = duzelt(a.metin, l);
        if (!r.n) continue;
        yeni = haftaGuncelle(yeni, h.id, (x) => ({ ...x, anaKonular: x.anaKonular.map((y) => (y.id === a.id ? { ...a, metin: r.m } : y)) }));
        sayi += r.n;
      } else if (k.tur === "k" || k.tur === "kp") {
        const kalem = h.kalemler.find((x) => x.id === k.kayit);
        if (!kalem || kalemKilitli(h, kalem)) continue;
        const alan = k.tur === "k" ? "metin" : "paketBasligi";
        const r = duzelt(kalem[alan] ?? "", l);
        if (!r.n) continue;
        yeni = haftaGuncelle(yeni, h.id, (x) => ({ ...x, kalemler: x.kalemler.map((y) => (y.id === kalem.id ? { ...kalem, [alan]: r.m } : y)) }));
        sayi += r.n;
      }
    }
  }
  if (!sayi) return 0;
  const iz = plan ? { planId, veri: { tarih: plan.tarih, sayi: String(sayi) } } : { haftaId: planId, veri: { tarih: hafta!.baslangic, sayi: String(sayi) } };
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "imlaDuzeltildi", ...iz }));
  return sayi;
};

export const planGeriAl = (ben: Kisi, planId: string): "tamam" | "bos" | "yetkisiz" | "degisti" => {
  const d = getir();
  const plan = planBul(d, planId);
  const hafta = plan ? undefined : haftaBul(d, planId);
  if (plan ? !planOperasyonDuzenler(ben, plan) : !hafta || !yapabilir(ben, "haftalikDuzenle")) return "yetkisiz";
  const adim = sonAdimiAl(ben.id, planId);
  if (!adim) return "bos";
  const yeni = geriUygula(d, adim);
  if (!yeni) return "degisti";
  const iz = plan ? { planId, veri: { tarih: plan.tarih } } : { haftaId: planId, veri: { tarih: hafta!.baslangic } };
  sessizce(() => kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "planGeriAlindi", ...iz })));
  // Geri alınan yinelenebilsin (kullanıcı: ↶ görevlendirdiği paketi silmişti, geri getiremedi).
  const ters = farkCikar(d, yeni);
  if (ters) ileriyeEkle(ben.id, planId, ters);
  return "tamam";
};

/* Son geri almayı geri çevirir: geri almanın değiştirdiği öğeler o arada değişmediyse eski hallerine. */
export const planYinele = (ben: Kisi, planId: string): "tamam" | "bos" | "yetkisiz" | "degisti" => {
  const d = getir();
  const plan = planBul(d, planId);
  const hafta = plan ? undefined : haftaBul(d, planId);
  if (plan ? !planOperasyonDuzenler(ben, plan) : !hafta || !yapabilir(ben, "haftalikDuzenle")) return "yetkisiz";
  const adim = ileriAdimiAl(ben.id, planId);
  if (!adim) return "bos";
  const yeni = geriUygula(d, adim);
  if (!yeni) return "degisti";
  const iz = plan ? { planId, veri: { tarih: plan.tarih } } : { haftaId: planId, veri: { tarih: hafta!.baslangic } };
  sessizce(() => kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "planYinelendi", ...iz })));
  const ters = farkCikar(d, yeni);
  if (ters) geriyeEkle(ben.id, planId, ters);
  return "tamam";
};

/**
 * Geçmiş planın belgesinden (planAktar.ts) bugünün taslağına: kayıtlar
 * şablondan gelen gibi `onceki` işaretli, planlamacı gözden geçirip
 * "bugün de geçerli" diyor ya da düzenliyor. Başlık havuzda aynı adla
 * varsa o kullanılıyor (havuz ikiye bölünmesin), yoksa açılıyor; başlık
 * açma yetkisi olmayanın yeni başlığı atlanıyor. Plandaki kayıt
 * çoğalmıyor: aynı kişi, aynı başlık bir kez.
 */
export const planIceAktar = (ben: Kisi, planId: string, t: PlanTaslagi, dosya: string): number => {
  const d = getir();
  const plan = planBul(d, planId);
  if (!plan || !planIcerikDuzenler(ben, plan)) return 0;
  const r = taslakUygula(d, ben, plan, t, dosya, true);
  if (!r.sayi) return 0;
  kaydet(hareketYaz(r.d, { kisiId: ben.id, tip: "planIceAktarildi", planId, veri: { tarih: plan.tarih, dosya, sayi: String(r.sayi) } }));
  return r.sayi;
};

/*
 * Taslağı plana yazan ortak parça (tek plan aktarımı ve toplu geçmiş
 * yüklemesi). `isaretle`: açık plana gelen kayıt "gözden geçirilecek"
 * (onceki) işaretli; kapanmış geçmiş planda işaretin anlamı yok.
 */
const taslakUygula = (d: Durum, ben: Kisi, plan: NextDayPlan, t: PlanTaslagi, dosya: string, isaretle: boolean): { d: Durum; sayi: number } => {
  const planId = plan.id;
  const isaret = isaretle ? ({ onceki: true } as const) : {};
  let sayi = 0;
  const ekip = [...plan.ekip];
  for (const e of t.ekip)
    if (!ekip.some((x) => x.kisiId === e.kisiId)) {
      ekip.push({ ...e, ...isaret });
      sayi++;
    }
  const havuz = [...d.basliklar];
  const pbler = plan.basliklar.map((b) => ({ ...b, muhabirler: [...b.muhabirler] }));
  const gelismeler: Gelisme[] = [];
  const gelisme = (g: { yer?: string; metin: string }, planBaslikId?: string): Gelisme => ({
    id: kimlik("g"),
    planId,
    planBaslikId,
    yer: g.yer,
    metin: g.metin,
    kaynakTuru: "kurum",
    kaynakAdi: dosya,
    tarih: simdi(),
    ...isaret,
  });
  // Aynı belge ikinci kez gelince (muhabir listesi sonradan yüklendi) yalnız eksikler eklensin, gelişme çoğalmasın.
  const varMi = (g: { yer?: string; metin: string }, planBaslikId?: string) =>
    d.gelismeler.some((x) => x.planId === planId && x.planBaslikId === planBaslikId && x.metin === g.metin && (x.yer ?? "") === (g.yer ?? ""));
  for (const b of t.basliklar) {
    const ad = arSade(b.ad);
    const bulunan = havuz.filter((x) => arSade(x.ad) === ad).sort((x, y) => Number(y.aktif) - Number(x.aktif))[0];
    let baslikId = bulunan?.id;
    if (!baslikId) {
      if (!yapabilir(ben, "baslikYonet")) continue;
      baslikId = kimlik("b");
      havuz.push({ id: baslikId, ad: b.ad.trim(), aktif: true });
    }
    let pb = pbler.find((x) => x.baslikId === baslikId);
    if (!pb) {
      pb = { id: kimlik("pb"), baslikId, muhabirler: [] };
      pbler.push(pb);
      sayi++;
    }
    for (const m of b.muhabirler)
      if (!pb.muhabirler.some((x) => x.kisiId === m.kisiId)) {
        pb.muhabirler.push({ kisiId: m.kisiId, ...(m.yer && { yer: m.yer }), ...(m.saat && { saat: m.saat }), ...isaret });
        sayi++;
      }
    for (const g of b.gelismeler) if (!varMi(g, pb.id)) gelismeler.push(gelisme(g, pb.id));
  }
  gelismeler.push(...t.takipler.filter((g) => !varMi(g)).map((g) => gelisme(g)));
  const canlilar: CanliYayin[] = t.canlilar.filter((c) => !d.canliYayinlar.some((x) => x.planId === planId && x.konu === c.konu && x.saatGmt === c.saatGmt)).map((c) => ({ id: kimlik("cy"), planId, konu: c.konu, aciklama: c.aciklama, tarih: plan.tarih, saatGmt: c.saatGmt, yer: c.yer, muhabirId: c.muhabirId, notlar: "", ...isaret }));
  sayi += gelismeler.length + canlilar.length;
  if (!sayi) return { d, sayi };
  // Değişmeyen plan nesnesine dokunulmuyor; burada plan her zaman değişiyor.
  const basliklar = pbler.map((b, i) => {
    const eski = plan.basliklar[i];
    return eski && eski.id === b.id && eski.muhabirler.length === b.muhabirler.length ? eski : b;
  });
  d = planGuncelle({ ...d, basliklar: havuz.length === d.basliklar.length ? d.basliklar : havuz }, planId, (p) => ({ ...p, ekip: ekip.length === p.ekip.length ? p.ekip : ekip, basliklar }));
  return { d: { ...d, gelismeler: [...d.gelismeler, ...gelismeler], canliYayinlar: [...d.canliYayinlar, ...canlilar] }, sayi };
};

/*
 * Ekip görevinden kişi kaydının birimi ve görevi: "Ekibe ekle" onu bu
 * görevin listesinde göstersin. Görevin kuralındaki ilk birim ve ilk ünvan
 * (Organizasyon › Plan ekibi); kural boşsa Newsdesk, ünvansız.
 */
const ekipKisisi = (gorev: EkipGoreviId, y: Yapi): { birim: BirimId; gorev: GorevId } => {
  const g = ekipGorevleri(y).find((x) => x.id === gorev);
  const birim = g?.birimler[0] ?? "newsdesk";
  // Kural ünvan vermiyorsa birimin yönetici olmayan ilk ünvanı: ilk ünvan çoğu birimde "Birim yöneticisi",
  // geçmiş planlardan açılan ekip üyeleri yönetici ünvanıyla kaydediliyordu.
  return { birim, gorev: g?.unvanlar[0] ?? (birimeUygunUnvan(birim, "", y) || "koordinator") };
};

export interface GecmisYukleme {
  plan: number;
  yeniPlan: number;
  kisi: number;
  kayit: number;
}

/**
 * Geçmiş planları toplu yüklemek (tek seferlik, gerçek kipte): her gün
 * belgenin satırlarıyla geliyor (planAktar.ts → planTaslagi okuyor).
 * Ekipte adı geçip kayıtta olmayan kişi hesapsız kişi olarak açılıyor,
 * "kontrol bekliyor" işaretli: belgede çoğu kez tek adı yazılı, yönetici
 * Kullanıcılar'da tam adını düzeltiyor. O günün planı yoksa açılıyor
 * (geçmiş gün devredilmiş sayılıyor), varsa içine ekleniyor; ikinci
 * yüklemede kişi, başlık ve ekip çoğalmıyor. Muhabir yalnız kayıttakiyle
 * eşleşiyor (muhabir listesi Excel'den geliyor, ad çeşitlemesi çift kayıt
 * açmasın). Gerçek kişi adı demoya girmesin diye yalnız gerçek kipte.
 */
export const gecmisPlanlariYukle = (ben: Kisi, gunler: { tarih: string; satirlar: string[] }[], dosya: string): GecmisYukleme | null => {
  if (!GERCEK || !yapabilir(ben, "planDuzenle") || !hesapYetkisi(ben, "hesapsizKisi")) return null;
  let d = getir();
  const sonuc: GecmisYukleme = { plan: 0, yeniPlan: 0, kisi: 0, kayit: 0 };
  // Önce kişiler: bütün günlerin ekibinde bulunamayanlar, ilk göründükleri görevle bir kez.
  const yeniler = new Map<string, { ad: string; gorev: EkipGoreviId }>();
  for (const g of gunler) for (const e of planTaslagi(g.satirlar, d).yeniEkip) if (!yeniler.has(arSade(e.ad))) yeniler.set(arSade(e.ad), e);
  const kisiler: Kisi[] = [...yeniler.values()].map((e) => ({
    ...yeniKisi({ id: kimlik("kh"), ad: { tr: e.ad, ar: e.ad, en: e.ad }, eposta: "", ...ekipKisisi(e.gorev, guncelYapi(d)), rol: "personel", hesapYoneticisi: false }),
    hesapsiz: true,
    kontrolBekliyor: true,
  }));
  if (kisiler.length) d = { ...d, kisiler: [...d.kisiler, ...kisiler] };
  sonuc.kisi = kisiler.length;
  for (const g of [...gunler].sort((x, y) => x.tarih.localeCompare(y.tarih))) {
    let plan = d.planlar.find((p) => p.tarih === g.tarih);
    const vardi = !!plan;
    if (!plan) {
      plan = { id: gunPlaniKimligi(g.tarih), tarih: g.tarih, durum: g.tarih < bugun() ? "devralindi" : "taslak", ekip: [], gorevlendirmeler: [], hazirPaketler: [], basliklar: [], olusturan: ben.id, olusturma: simdi() };
      d = { ...d, planlar: [plan, ...d.planlar] };
      sonuc.yeniPlan++;
    }
    // Kapanmış plana yazmak yalnız bu yüklemede; açık plana gelen "gözden geçirilecek" işaretli.
    const acik = plan.durum === "taslak" || plan.durum === "toplantida";
    const r = taslakUygula(d, ben, plan, planTaslagi(g.satirlar, d), dosya, vardi && acik);
    d = r.d;
    sonuc.plan++;
    sonuc.kayit += r.sayi;
    d = hareketYaz(d, { kisiId: ben.id, tip: "planIceAktarildi", planId: plan.id, veri: { tarih: g.tarih, dosya, sayi: String(r.sayi) } });
  }
  kaydet(d);
  return sonuc;
};

/** Planın ekip satırında kişinin adının hangi parçası yazılsın: bütün planlamacılar seçiyor, kayıtta kişinin üzerinde. */
export const kisiPlanAdi = (ben: Kisi, kisiId: string, secim: PlanAdi | undefined) => {
  if (!yapabilir(ben, "planDuzenle")) return false;
  const d = getir();
  if (!d.kisiler.some((k) => k.id === kisiId)) return false;
  kaydet({
    ...d,
    kisiler: d.kisiler.map((k) => {
      if (k.id !== kisiId) return k;
      const { planAdi: _, ...kalan } = k;
      return secim ? { ...kalan, planAdi: secim } : kalan;
    }),
  });
  return true;
};

/** Kişinin çalışma günleri: kişi kendisi ya da profili düzenleyebilen yazar; Planlama kimin hangi gün çalıştığını görsün. */
export const kisiCalismaGunleri = (ben: Kisi, kisiId: string, gunler: number[]) => {
  const d = getir();
  const kisi = d.kisiler.find((k) => k.id === kisiId);
  if (!kisi || !profilDuzenler(ben, kisi)) return false;
  const temiz = [...new Set(gunler.filter((g) => Number.isInteger(g) && g >= 0 && g <= 6))].sort();
  kaydet({
    ...d,
    kisiler: d.kisiler.map((k) => {
      if (k.id !== kisiId) return k;
      const { calismaGunleri: _, ...kalan } = k;
      return temiz.length ? { ...kalan, calismaGunleri: temiz } : kalan;
    }),
  });
  return true;
};

/* --- Muhabire haber önerisi ve önerinin yazışması --- */

export interface MuhabireOneriGirdisi {
  muhabirId: string;
  haberBasligi: string;
  gelisme: string;
  paketBasligi?: string;
  ulke: Ulke;
  tur: IcerikTuru;
  bicim?: Bicim;
  sahaGerekli: boolean;
  hedefTarih?: string;
}

/**
 * Planlama (ya da yöneticinin izin verdiği birim) muhabire haber önerir.
 * Öneri muhabirin önerileri arasına "yanıt bekleniyor" olarak düşer;
 * muhabir kabul edince Planlama'nın değerlendirmesine girer, geri
 * çevirirse gerekçesiyle kapanır.
 */
export const muhabireOneriGonder = (ben: Kisi, g: MuhabireOneriGirdisi): string | null => {
  let d = getir();
  const m = kisiBul(d, g.muhabirId);
  if (!muhabireOneriGonderebilir(ben, d) || !m || m.birim !== "muhabir" || !g.haberBasligi.trim() || !g.gelisme.trim()) return null;
  const id = kimlik("o");
  const o: Oneri = {
    id,
    muhabirId: m.id,
    giren: ben.id,
    yon: "muhabire",
    ulke: g.ulke,
    haberBasligi: g.haberBasligi.trim(),
    gelisme: g.gelisme.trim(),
    ...(g.paketBasligi?.trim() && { paketBasligi: g.paketBasligi.trim() }),
    tur: g.tur,
    ...(g.bicim && { bicim: g.bicim }),
    sahaGerekli: g.sahaGerekli,
    zaman: simdi(),
    kanal: "sistem",
    ...(g.hedefTarih && { hedefTarih: g.hedefTarih }),
    durum: "teklif",
  };
  d = { ...d, oneriler: [o, ...d.oneriler] };
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "oneriMuhabireGonderildi", oneriId: id, veri: { kime: m.id, muhabir: m.id } }));
  return id;
};

/*
 * Geri çekme: muhabir Planlama dokunmadan önerisini, planlamacı muhabire
 * gönderdiği teklifi. Öneri silinmez, arşive gider; karşı taraf haberdar.
 */
/*
 * Muhabirsiz girilmiş olay önerisine muhabir (kullanıcı: önce olay için öneri,
 * muhabir sonra). Öneri o muhabirin adına girilmiş öneri gibi sürer: doğrudan
 * görev, düzeltme, erişim listesi muhabirden; muhabire haber.
 */
export const oneriMuhabirAta = (ben: Kisi, id: string, muhabirId: string) => {
  const d = getir();
  const o = oneriBul(d, id);
  const m = kisiBul(d, muhabirId);
  if (!o || !m || m.pasif || m.birim !== "muhabir" || !oneriMuhabirAtanabilir(ben, o)) return false;
  kaydet(
    hareketYaz(
      { ...d, oneriler: d.oneriler.map((x) => (x.id === id ? { ...x, muhabirId: m.id, ulke: ulkesi(m.sehir) } : x)) },
      { kisiId: ben.id, tip: "oneriMuhabirAtandi", oneriId: id, veri: { kime: m.id, muhabir: m.id } },
    ),
  );
  return true;
};

export const oneriGeriCek = (ben: Kisi, id: string) => {
  const d = getir();
  const o = oneriBul(d, id);
  if (!o || !oneriGeriCekebilir(ben, o)) return false;
  const muhabir = ben.id === o.muhabirId;
  kaydet(
    hareketYaz(
      { ...d, oneriler: d.oneriler.map((x) => (x.id === id ? { ...x, durum: "geriCekildi" as const } : x)) },
      { kisiId: ben.id, tip: "oneriGeriCekildi", oneriId: id, veri: muhabir ? { sahip: "planlama" } : { kime: o.muhabirId ?? "" } },
    ),
  );
  return true;
};

/* Planlamacı öneriyi günü beklemeden arşive gönderir; kayıt yerinde, yalnız güncel listelerden kalkar. */
export const oneriArsiveGonder = (ben: Kisi, id: string) => {
  const d = getir();
  const o = oneriBul(d, id);
  if (!o || !yapabilir(ben, "oneriDegerlendir") || o.arsiv) return false;
  const { arsivdenCikti: _, ...x } = o;
  kaydet(
    hareketYaz(
      { ...d, oneriler: d.oneriler.map((y) => (y.id === id ? { ...x, arsiv: { zaman: simdi(), kisiId: ben.id } } : y)) },
      { kisiId: ben.id, tip: "oneriArsiveGonderildi", oneriId: id },
    ),
  );
  return true;
};

/*
 * Arşivden çıkarma: elle arşiv kalkar, arşiv günü bu andan sayılır.
 * Reddedilmiş ya da geri çekilmiş öneri yeniden değerlendirmeye açılır;
 * öbürü olduğu aşamada kalır.
 */
export const oneriArsivdenCikar = (ben: Kisi, id: string) => {
  const d = getir();
  const o = oneriBul(d, id);
  if (!o || !arsivdenCikarabilir(ben)) return false;
  const { arsiv: _, ...x } = o;
  const kapali = o.durum === "reddedildi" || o.durum === "geriCekildi";
  // Değerlendirmeye açılan reddedilmiş önerinin eski ret gerekçesi kalmasın: yeniden karar bekliyor.
  const { gerekce: _g, ...acik } = x;
  const yeni: Oneri = { ...(kapali ? acik : x), arsivdenCikti: simdi(), ...(kapali && { durum: "degerlendiriliyor" as const }) };
  kaydet(
    hareketYaz({ ...d, oneriler: d.oneriler.map((y) => (y.id === id ? yeni : y)) }, { kisiId: ben.id, tip: "oneriArsivdenCikarildi", oneriId: id, veri: o.muhabirId ? { kime: o.muhabirId } : undefined }),
  );
  return true;
};

/**
 * Yazışmaya yazmak (mesajlasma.ts): konu öneri ya da önerisiz paket. Yazan
 * işin katılımcısı olmalı; bildirim öbür taraflara (`mesajAlicilari`), konusu
 * Mesajlar'da o konuşma (Hareket.tsx → useHareketKonusu).
 */
export const mesajGonder = (ben: Kisi, konu: MesajKonusu, metin: string) => {
  let d = getir();
  if (!metin.trim() || !konuKatilimcisi(ben, d, konu, yapabilir(ben, "oneriDegerlendir"))) return false;
  const mesaj: Mesaj = { id: kimlik("ms"), ...(konu.oneriId ? { oneriId: konu.oneriId } : { paketId: konu.paketId }), kisiId: ben.id, metin: metin.trim(), zaman: simdi() };
  d = { ...d, mesajlar: [...d.mesajlar, mesaj] };
  d = bahset(d, ben, metin, { yol: `#/anmalar/${konuAnahtari(konu)}`, baslik: konuBasligi(d, konu) });
  const veri = mesajAlicilari(ben, d, konu);
  if (!kaydet(hareketYaz(d, { kisiId: ben.id, tip: "oneriMesaji", ...(konu.oneriId ? { oneriId: konu.oneriId } : { paketId: konu.paketId }), veri }))) return false;
  // Yazan kendi konuşmasını okumuş sayılır.
  mesajOkundu(ben, konuAnahtari(konu), mesaj.zaman);
  yazismadakiVideo(ben, konu, metin);
  return true;
};

/*
 * Paketin yazışmasına atılan video bağlantısı (kullanıcı 22 Aralık 2026: muhabir bazen videonun linkini paketle
 * ilgili yazışmaya atıyor; o zaman hiçbir şey aranmasın, öncelik bu, link doğrudan video olsun). Konuşma tek
 * pakete aitse o paket; öneri konuşmasında birden çok paket varsa yazanın kendi paketi. Önceki video ek listeye
 * geçer (kaybolmaz); postadan yazılmış sayılmaz (`videoPosta` silinir), sonraki postalar değiştirmez. Yazan
 * paketin muhabiriyse ve paket video durağındaysa muhabirin teslimi gibi ilerler.
 */
const yazismadakiVideo = (ben: Kisi, konu: MesajKonusu, metin: string, mesajZamani?: string): boolean => {
  const linkler = videoBaglantilari(metin, true);
  if (!linkler.length) return false;
  const d = getir();
  const acik = (p: Paket) => !p.reddedildi && ["onaylandi", "uretimde", "tamamlandi"].includes(p.durum);
  let adaylar = d.paketler.filter((p) => acik(p) && (konu.paketId ? p.id === konu.paketId : p.oneriId === konu.oneriId));
  if (adaylar.length > 1) adaylar = adaylar.filter((p) => p.muhabirId === ben.id);
  if (adaylar.length !== 1) return false;
  const p = adaylar[0];
  const e = anaVideoSec(metin, linkler);
  if (p.video === e.video) return false;
  // Geçmiş mesaj: bağlantı pakette zaten varsa ya da paketin videosu mesajdan yeniyse dokunulmaz.
  if (mesajZamani && ((p.ekVideolar ?? []).some((x) => x.url === e.video) || (!!p.video?.trim() && (p.videoZamani ?? "") > mesajZamani))) return false;
  // Görevden önceki mesaj (öneri aşamasında paylaşılan kaynak görüntü) paketin videosu sayılmaz.
  if (mesajZamani && mesajZamani < (p.takdirBildirimi?.zaman ?? p.gorevZamani ?? p.olusturma ?? "")) return false;
  const zaman = mesajZamani ?? simdi();
  const ekle = (x: Paket): Paket => {
    const eski = x.video?.trim() && x.video !== e.video ? [{ url: x.video, kisiId: x.muhabirId ?? ben.id, zaman: x.videoZamani ?? zaman }] : [];
    const yeni = [...eski, ...e.digerleri.map((y) => ({ url: y.url, ...(y.rushes && { rushes: true as const }), kisiId: ben.id, zaman }))].filter(
      (y) => y.url !== e.video && !(x.ekVideolar ?? []).some((z) => z.url === y.url),
    );
    return yeni.length ? { ...x, ekVideolar: [...(x.ekVideolar ?? []), ...yeni] } : x;
  };
  if (p.muhabirId === ben.id && adimTuru(p) === "video" && adimYapabilir(ben, p)) {
    if (!adimIlerle(ben, p.id, { video: e.video, ...(mesajZamani && { postaZamani: mesajZamani }) })) return false;
    return kaydet(paketGuncelle(getir(), p.id, (x) => ekle({ ...x, videoPosta: undefined })));
  }
  const y = paketGuncelle(d, p.id, (x) => ({ ...ekle(x), video: e.video, videoZamani: zaman, videoPosta: undefined, videoIade: undefined }));
  return kaydet(hareketYaz(y, { kisiId: ben.id, tip: "videoGeldi", paketId: p.id, planId: p.planId, veri: { yazisma: "1" } }));
};

/*
 * Açılış işi: kural gelmeden önce yazışmaya atılmış video bağlantıları (kullanıcı: muhabir yazışmaya göndermiş,
 * ana sayfaya taşınmamış). Eskiden yeniye; bağlantı pakette varsa ya da paketin videosu mesajdan yeniyse
 * dokunulmaz, bu yüzden her açılışta yeniden çalışması bir şey değiştirmez.
 */
export const yazismaVideolariniIsle = (): number => {
  let n = 0;
  const l = [...getir().mesajlar].filter((m) => /https?:\/\//i.test(m.metin)).sort((a, b) => a.zaman.localeCompare(b.zaman));
  for (const m of l) {
    const yazan = kisiBul(getir(), m.kisiId);
    if (!yazan) continue;
    const konu: MesajKonusu = m.oneriId ? { oneriId: m.oneriId } : { paketId: m.paketId };
    if (yazismadakiVideo(yazan, konu, m.metin, m.zaman)) n++;
  }
  return n;
};

/** Mesaja bırakılabilen emojiler: az ve iş diline uygun (onay, görüldü, teşekkür). */
export const TEPKI_EMOJILERI = ["👍", "✅", "👀", "🙏", "❤️", "😂"] as const;

/*
 * Mesaja emoji tepkisi (veri.ts → MesajTepkisi): aynı emojiye ikinci basış kaldırır. Konunun
 * katılımcısı bırakır, kendi mesajına da; hareket ve bildirim yazılmaz (sohbeti doldurmasın).
 */
export const mesajTepkisi = (ben: Kisi, mesajId: string, emoji: string) => {
  const d = getir();
  const m = d.mesajlar.find((x) => x.id === mesajId);
  if (!m || !(TEPKI_EMOJILERI as readonly string[]).includes(emoji)) return false;
  const konu: MesajKonusu = m.oneriId ? { oneriId: m.oneriId } : { paketId: m.paketId };
  if (!konuKatilimcisi(ben, d, konu, yapabilir(ben, "oneriDegerlendir"))) return false;
  const id = `t-${m.id}-${ben.id}`;
  const liste = d.mesajTepkileri ?? [];
  const eski = liste.find((x) => x.id === id);
  const emojiler = eski?.emojiler.includes(emoji) ? eski.emojiler.filter((e) => e !== emoji) : [...(eski?.emojiler ?? []), emoji];
  const yeni: MesajTepkisi = { id, mesajId: m.id, ...(m.oneriId ? { oneriId: m.oneriId } : { paketId: m.paketId }), kisiId: ben.id, emojiler, zaman: simdi() };
  return kaydet({ ...d, mesajTepkileri: eski ? liste.map((x) => (x.id === id ? yeni : x)) : [...liste, yeni] });
};

export const oneriMesajiGonder = (ben: Kisi, oneriId: string, metin: string) => mesajGonder(ben, { oneriId }, metin);

/*
 * Kişiden kişiye mesaj (dogrudanMesaj.ts). Hareket yazılmaz: hareketleri her personelin tarayıcısı
 * dinliyor, her mesaj açık bütün tarayıcılarda okuma yerdi (kullanıcı: maliyet); alıcının zili
 * mesajın kendisinden kuruluyor (UstCubuk.tsx). Telefona bildirim kapıdan. Yazan kendi
 * konuşmasını okumuş sayılır.
 */
export const dogrudanMesajGonder = (ben: Kisi, kimeId: string, metin: string) => {
  const d = getir();
  const kime = kisiBul(d, kimeId);
  if (!metin.trim() || !dmYazabilir(ben, kime)) return false;
  const mesaj: DogrudanMesaj = { id: kimlik("dm"), kisiId: ben.id, kime: kimeId, metin: metin.trim(), zaman: simdi() };
  if (!kaydet({ ...d, dogrudanMesajlar: [...(d.dogrudanMesajlar ?? []), mesaj] })) return false;
  mesajOkundu(ben, dmAnahtari(kimeId), mesaj.zaman);
  mesajBildir({ kime: kimeId, mesajId: mesaj.id, metin: mesaj.metin });
  return true;
};

/*
 * Konuşma alıcının ekranında göründü: okuma kaydı ve karşının mesajlarına "görüldü" tek yazışta.
 * Sessiz yazış, izlemede ve eşitlenmeden yazılmaz (mesajOkundu gibi); yalnız işaretsiz mesaj
 * değişir (fark nesne kimliğiyle çıkıyor).
 */
export const dmOkundu = (ben: Kisi, karsiId: string, son: string) => {
  if (izlemede() || (GERCEK && !sunucuyaEsitMi())) return;
  const d = getir();
  const anahtar = dmAnahtari(karsiId);
  const eski = d.mesajOkunan?.[ben.id];
  const okunmus = eski && (eski.k[anahtar] ?? eski.taban) >= son;
  const an = simdi();
  let degisti = false;
  const dogrudanMesajlar = (d.dogrudanMesajlar ?? []).map((m) => {
    if (m.kisiId !== karsiId || m.kime !== ben.id || m.goruldu) return m;
    degisti = true;
    return { ...m, goruldu: an };
  });
  if (okunmus && !degisti) return;
  const taban = eski?.taban ?? new Date(Date.now() - 24 * 3600_000).toISOString();
  kaydet({
    ...d,
    ...(degisti ? { dogrudanMesajlar } : {}),
    ...(okunmus ? {} : { mesajOkunan: { ...d.mesajOkunan, [ben.id]: { ...eski, taban, k: { ...eski?.k, [anahtar]: son } } } }),
  });
};

/*
 * Yazışmanın okunduğu an (Mesajlar sayfası, paket kartı): sessiz yazış, izlemede
 * ve eşitlenmeden yazılmaz (postaOkumaYaz gibi). İlk kayıtta taban dün: eski
 * mesajlar birden okunmamış görünmesin.
 */
/**
 * Kişinin kullanım izi (kullanim.ts): açılışta kendiliğinden, kendi belgesine.
 * İzlemede ve eşitlenmeden sessizce geçilir; aynı gün aynı yolla yeniden yazılmaz.
 */
export const kullanimYaz = (ben: Kisi, kanal: KullanimKanali, cihaz: KullanimCihazi) => {
  if (izlemede() || (GERCEK && !sunucuyaEsitMi())) return;
  const d = getir();
  const iz = kullanimIziKur(d.kullanim?.[ben.id], kanal, cihaz, simdi());
  if (iz) kaydet({ ...d, kullanim: { ...d.kullanim, [ben.id]: iz } });
};

export const mesajOkundu = (ben: Kisi, anahtar: string, zaman: string) => {
  if (izlemede() || (GERCEK && !sunucuyaEsitMi())) return;
  const d = getir();
  const eski = d.mesajOkunan?.[ben.id];
  if (eski && (eski.k[anahtar] ?? eski.taban) >= zaman) return;
  const taban = eski?.taban ?? new Date(Date.now() - 24 * 3600_000).toISOString();
  kaydet({ ...d, mesajOkunan: { ...d.mesajOkunan, [ben.id]: { ...eski, taban, k: { ...eski?.k, [anahtar]: zaman } } } });
};

/*
 * "Yanıt gerekmez" (Mesajlar): konu kişinin kutusunda kapalıya iner, okunmuş
 * sayılır; son mesajın zamanıyla tutulur, yeni mesaj gelince kendiliğinden
 * açılır. Kişinin kendi okuma kaydı, başkasının kutusu değişmez.
 */
export const mesajKonusuKapat = (ben: Kisi, anahtar: string, zaman: string | null) => {
  if (izlemede() || (GERCEK && !sunucuyaEsitMi())) return false;
  const d = getir();
  const eski = d.mesajOkunan?.[ben.id];
  const taban = eski?.taban ?? new Date(Date.now() - 24 * 3600_000).toISOString();
  const kapali = { ...eski?.kapali };
  if (zaman) kapali[anahtar] = zaman;
  else delete kapali[anahtar];
  const k = zaman && (eski?.k[anahtar] ?? "") < zaman ? { ...eski?.k, [anahtar]: zaman } : { ...eski?.k };
  return kaydet({ ...d, mesajOkunan: { ...d.mesajOkunan, [ben.id]: { taban, k, ...(Object.keys(kapali).length && { kapali }) } } });
};

/** Muhabire öneri gönderebilecek birimler: yalnız tam yönetici seçiyor. */
/* --- Muhabirin takipleri --- */

export interface TakipGirdisi {
  konu: string;
  aciklama?: string;
  tur: TakipTuru;
  tarih?: string;
}

/**
 * Muhabir izlediği konuyu ekler (takip aşamasında öneri; sonra öneri gibi düzeltilir).
 * Yeni takip Planlama'ya bildirim: işe dönüştürmek ya da muhabirle
 * konuşmak onların kararı.
 */
export const takipKaydet = (ben: Kisi, g: TakipGirdisi): string | null => {
  if (!takipEkleyebilir(ben) || !g.konu.trim()) return null;
  let d = getir();
  const alanlar = { konu: g.konu.trim(), tur: g.tur, ...(g.aciklama?.trim() && { aciklama: g.aciklama.trim() }), ...(g.tarih && { tarih: g.tarih }) };
  // Takip, Takip aşamasında öneri; ayrı takip kaydı yalnız eski düzenden (geçiş çeviriyor).
  const id = kimlik("o");
  const oneri: Oneri = {
    id,
    muhabirId: ben.id,
    ulke: sehirUlkesi(ben.sehir, d),
    haberBasligi: alanlar.konu,
    gelisme: alanlar.aciklama ?? alanlar.konu,
    tur: "haber",
    bicim: TAKIP_BICIMI,
    takipTuru: g.tur,
    sahaGerekli: false,
    zaman: simdi(),
    kanal: "sistem",
    ...(alanlar.tarih && { hedefTarih: alanlar.tarih }),
    durum: "takip",
  };
  d = { ...d, oneriler: [oneri, ...d.oneriler] };
  return kaydet(hareketYaz(d, { kisiId: ben.id, tip: "takipEklendi", oneriId: id, veri: { sahip: "planlama" } })) ? id : null;
};

/*
 * Muhabir kendi takibini öneriye çeviriyor (kurum kararı): takip Planlama'ya
 * "yeni" öneri olarak düşüyor; muhabirin önerisinde strap ve gün zorunlu
 * (oneriGonder'in kuralı). Gelişme satırları önerinin gelişmesine eklenir,
 * kaybolmasın. Çevrilen takip artık silinmeye gitmiyor.
 */
export const takipOneriyeCevir = (ben: Kisi, oneriId: string, g: { paketBasligi: string; bicim: Bicim; hedefTarih: string }) => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  if (!o || o.durum !== "takip" || o.muhabirId !== ben.id || !g.paketBasligi.trim() || !g.hedefTarih) return false;
  const satirlar = (o.satirlar ?? []).map((x) => x.metin).join("\n");
  const { takipTuru: _t, ...kalan } = o;
  const yeni: Oneri = { ...kalan, durum: "yeni", bicim: g.bicim, paketBasligi: g.paketBasligi.trim(), hedefTarih: g.hedefTarih, gelisme: satirlar ? `${o.gelisme}\n${satirlar}` : o.gelisme };
  kaydet(hareketYaz({ ...d, oneriler: d.oneriler.map((x) => (x.id === oneriId ? yeni : x)) }, { kisiId: ben.id, tip: "oneriGeldi", oneriId, veri: { sahip: "planlama" } }));
  return true;
};

/*
 * Takipte muhabir metni değiştirmez, altına tarihli gelişme satırı ekler:
 * önceki satırlar kalır, Planlama neyin yeni olduğunu görür. Son satır
 * arşiv gününü ileri taşır, takip canlı kalır. Planlama'ya bildirim.
 */
export const takipSatiriEkle = (ben: Kisi, oneriId: string, metin: string) => {
  return oneriyeSatirlarEkle(ben, oneriId, [metin]);
};

/** Bir ya da birkaç satır tek yazışla (gündem sepeti); satırların zamanı sırayı korusun diye milisaniye arayla. */
export const oneriyeSatirlarEkle = (ben: Kisi, oneriId: string, metinler: string[]) => {
  const d = getir();
  const o = oneriBul(d, oneriId);
  const temiz = metinler.map((m) => m.trim()).filter(Boolean);
  if (!o || !oneriSatiriEkleyebilir(ben, o) || !temiz.length) return false;
  const t0 = Date.now();
  const yeni: Oneri = { ...o, satirlar: [...(o.satirlar ?? []), ...temiz.map((metin, i) => ({ zaman: new Date(t0 + i).toISOString(), metin }))] };
  return kaydet(hareketYaz({ ...d, oneriler: d.oneriler.map((x) => (x.id === oneriId ? yeni : x)) }, { kisiId: ben.id, tip: "takipSatiriEklendi", oneriId, veri: { sahip: "planlama" } }));
};

/*
 * Eskiden "Takip" türünde gönderilen öneri hem öneri hem takip olarak
 * kaydediliyordu; şimdi yalnız takip. Planlama'nın dokunmadığı ("yeni")
 * ve takibi duran kopya öneri, izleriyle kaldırılıyor (takip kalıyor);
 * Planlama'nın işlediği öneri yerinde. Sistemin açılış işi (App.tsx).
 */
/*
 * Strap kuralından önce Weekly'den aktarılan paketin başlığı kalemin metni
 * (açıklamanın aynısı) olabiliyordu. Sistemin açılış işi: başlığı hâlâ
 * açıklamasıyla aynı olan Weekly paketine strap'i (yoksa dosyanın adını)
 * yazıyor; elle değiştirilmiş başlığa dokunmuyor.
 */
/*
 * Ekonomi (ve masası olan öbür kollar) önce stoka düşüyordu, Planlama'nın
 * stok ekibi üretiyordu; şimdi kendi masasında. Sistemin açılış işi:
 * henüz üretime alınmamış masa paketinin stok işareti kalkar, masasına
 * geçer. Bitmiş (stokta) paket yerinde kalır, Next Day'den yine seçilir.
 */
/*
 * Künyeden önce bitmiş paketin künyesi hareket kaydından (kunye.ts →
 * hareketlerdenKunye): yalnız izi hâlâ duran yakın tarihli paket; sistemin
 * açılış işi, yalnız bir şey bulunca yazar.
 */
export const kunyeleriDoldur = (): number => {
  let d = getir();
  const izli = new Set(d.hareketler.map((h) => h.paketId).filter(Boolean));
  let n = 0;
  for (const p of d.paketler) {
    if (p.durum !== "tamamlandi" || p.kunye || !izli.has(p.id)) continue;
    const y = hareketlerdenKunye(d, p);
    if (y === p) continue;
    d = paketGuncelle(d, p.id, () => y);
    n++;
  }
  if (n) kaydet(d);
  return n;
};

/*
 * Sistemin açılış işi: hazır paketlere girmeden yalnız Stok'a alınmış
 * (o arada yazılmış) stok paketini kendi planının hazır paketlerine koyar;
 * bugünün ve sonraki günlerin açık planında, yayınlanmamışsa. Yalnız bu
 * düzeltmeden önce alınanlar (ONARIM_SINIRI): sonradan hazırdan çıkarılan
 * paket geri gelmesin.
 */
const STOK_ONARIM_SINIRI = "2026-11-13T00:00:00Z";
export const stokPaketleriniHazirlaraAl = (): number => {
  let d = getir();
  let n = 0;
  for (const h of d.hareketler) {
    if (h.tip !== "paketStogaAlindi" || !h.paketId || !h.planId || h.zaman >= STOK_ONARIM_SINIRI) continue;
    const p = paketBul(d, h.paketId);
    const plan = planBul(d, h.planId);
    if (!p || !plan || !p.stok || p.durum !== "tamamlandi" || p.yayinlandi || plan.hazirPaketler.includes(p.id)) continue;
    if (plan.tarih < bugun() || plan.durum === "devralindi") continue;
    d = planGuncelle(d, plan.id, (x) => ({ ...x, hazirPaketler: ekle(x.hazirPaketler, p.id) }));
    n++;
  }
  if (n) kaydet(d);
  return n;
};

/*
 * Planın hazırında durup yayın izi olmayan paket (önceki kuralda onay ya da günün
 * geçmesi bekleniyordu): açılışta eşitlenir, arşive geçer.
 */
export const hazirYayinlariniEsitle = (): number => {
  const ilk = getir();
  let d = ilk;
  for (const plan of ilk.planlar) if (plan.hazirPaketler.some((id) => !paketBul(ilk, id)?.yayinlandi)) d = hazirYayiniEsitle(d, plan.id, SISTEM);
  if (d === ilk) return 0;
  kaydet(d);
  return 1;
};

export const masaPaketleriniStoktanAyir = (): number => {
  let d = getir();
  const tasinacak = d.paketler.filter((p) => p.stok && masaPaketi(p) && p.durum === "onaylandi" && !p.adim);
  for (const p of tasinacak) d = paketGuncelle(d, p.id, (x) => ({ ...x, stok: undefined }));
  if (tasinacak.length) kaydet(d);
  return tasinacak.length;
};

export const haftalikPaketBasliklariniDuzelt = (): number => {
  let d = getir();
  const kalemler = new Map(d.haftalik.flatMap((h) => h.kalemler.map((k) => [k.id, k] as const)));
  let n = 0;
  for (const p of d.paketler) {
    const k = p.haftalikKalemId ? kalemler.get(p.haftalikKalemId) : undefined;
    if (!k || p.baslik !== p.aciklama || p.baslik !== k.metin) continue;
    const yeni = kalemStrapi(d, k);
    if (!yeni || yeni === p.baslik) continue;
    d = paketGuncelle(d, p.id, (x) => ({ ...x, baslik: yeni }));
    n++;
  }
  if (n) kaydet(d);
  return n;
};

/*
 * Önerideki "plana eklendi" (durum, plan, gün, paket) plandaki kayıttan
 * türeyen kopya; sistemin açılış işi onu kayıtla eşitliyor. Kopya ayrı
 * yazıldığı için kayabiliyordu: plana birkaç kez girip çıkan öneri planda
 * durduğu halde "değerlendiriliyor" kalıyor, muhabire onay gönderilemiyordu.
 * Kopyanın kalması muhabir yüzünden: kısıtlı muhabir planı okuyamıyor,
 * kendi ekranı öneriden okuyor. Kural `oneriPlanaGore`'de.
 */
export const onerileriPlanlaEsitle = (): number => {
  const d = getir();
  let n = 0;
  const oneriler = d.oneriler.map((o) => {
    const x = oneriPlanaGore(d, o);
    if (x !== o) n++;
    return x;
  });
  if (n) kaydet({ ...d, oneriler });
  return n;
};

/* --- Özel yayın --- */

/*
 * Özel yayın tek belge (Durum.ozel); nafize, konuk ve talep onun içinde,
 * her biri kendi izini (kim, ne zaman, ne yaptı, not) taşıyor. Paket
 * talepleri gerçek paket (ozelId): dış muhabir onu kendi işi olarak
 * görüyor, in-house paketi Output müdürü dağıtıyor. Dış görevlendirme
 * genel görevlendirme kaydında, "talep" olarak: News Gathering'in
 * görevlendirmeleriyle aynı yerden koordine ediliyor.
 */
const izYaz = (ben: Kisi, olay: OzelIz["olay"], ek: Partial<OzelIz> = {}): OzelIz => ({ kisiId: ben.id, zaman: simdi(), olay, ...ek });
const ozelBul = (d: Durum, id: string) => d.ozel.find((o) => o.id === id);
const ozelGuncelle = (d: Durum, id: string, f: (o: OzelYayin) => OzelYayin): Durum => ({ ...d, ozel: d.ozel.map((o) => (o.id === id ? f(o) : o)) });

export interface OzelKunye {
  ad: string;
  tarih: string;
  bitis?: string;
  aciklama?: string;
  sehir?: string;
}

export const ozelOlustur = (ben: Kisi, g: OzelKunye): string | null => {
  if (!ozelDuzenler(ben) || !g.ad.trim() || !g.tarih) return null;
  const id = kimlik("oz");
  const o: OzelYayin = {
    id,
    ad: g.ad.trim(),
    tarih: g.tarih,
    ...(g.bitis && g.bitis > g.tarih ? { bitis: g.bitis } : {}),
    ...(g.aciklama?.trim() ? { aciklama: g.aciklama.trim() } : {}),
    ...(g.sehir?.trim() ? { sehir: g.sehir.trim() } : {}),
    durum: "hazirlik",
    hazirlik: [],
    nafizeler: [],
    talepler: [],
    planaBekliyor: true,
    iz: [izYaz(ben, "eklendi")],
  };
  const d = getir();
  kaydet(hareketYaz({ ...d, ozel: [...d.ozel, o] }, { kisiId: ben.id, tip: "ozelOlusturuldu", ozelId: id, veri: { tarih: g.tarih } }));
  return id;
};

export const ozelKunyeKaydet = (ben: Kisi, id: string, g: OzelKunye) => {
  const d = getir();
  if (!ozelDuzenler(ben) || !ozelBul(d, id) || !g.ad.trim() || !g.tarih) return false;
  kaydet(
    ozelGuncelle(d, id, (o) => ({
      ...o,
      ad: g.ad.trim(),
      tarih: g.tarih,
      bitis: g.bitis && g.bitis > g.tarih ? g.bitis : undefined,
      aciklama: g.aciklama?.trim() || undefined,
      sehir: g.sehir?.trim() || undefined,
      iz: [...(o.iz ?? []), izYaz(ben, "duzenlendi")],
    })),
  );
  return true;
};

/*
 * Yayının ekibi (kullanıcı: özel plana "Ekip ekle"): pencerede bütün liste birlikte
 * düzenleniyor, tek yazış. Görevi ya da kişisi olmayan satır düşer; aynı kişi bir
 * görevde iki kez yazılmaz.
 */
/* Günün genel planı (kullanıcı: varsayılan yayının genel planı, gün gün değiştirilebilsin); boş ya da genel planla aynıysa varsayılana döner. */
export const ozelGunPlaniKaydet = (ben: Kisi, id: string, gun: string, metin: string) => {
  const d = getir();
  const o = ozelBul(d, id);
  if (!o || !ozelDuzenler(ben) || !/^\d{4}-\d{2}-\d{2}$/.test(gun)) return false;
  const temiz = metin.trim();
  const { [gun]: _eski, ...kalan } = o.gunPlanlari ?? {};
  const yeni = temiz && temiz !== (o.aciklama ?? "").trim() ? { ...kalan, [gun]: temiz } : kalan;
  kaydet(ozelGuncelle(d, id, (x) => ({ ...x, gunPlanlari: Object.keys(yeni).length ? yeni : undefined })));
  return true;
};

/* Günün SCHEDULE'u (kullanıcı: Yapılacaklar'da); boş satır düşer, satırsız gün kayıttan kalkar. */
export const ozelProgramKaydet = (ben: Kisi, id: string, gun: string, satirlar: ProgramSatiri[]) => {
  const d = getir();
  const o = ozelBul(d, id);
  if (!o || !ozelDuzenler(ben) || !/^\d{4}-\d{2}-\d{2}$/.test(gun)) return false;
  const temiz = satirlar.map((x) => ({ saat: x.saat.trim(), olay: x.olay.trim() })).filter((x) => x.olay);
  const { [gun]: _eski, ...kalan } = o.programlar ?? {};
  const yeni = temiz.length ? { ...kalan, [gun]: temiz } : kalan;
  kaydet(ozelKayitlariEsitle(ozelGuncelle(d, id, (x) => ({ ...x, programlar: Object.keys(yeni).length ? yeni : undefined, iz: [...(x.iz ?? []), izYaz(ben, "duzenlendi")] }))));
  return true;
};

/* Genel bakış tablosunun bölüm sırası (kullanıcı: sürükle-bırak); yayının herkes için tek sırası. */
export const ozelGenelSiraKaydet = (ben: Kisi, id: string, sira: string[]) => {
  const d = getir();
  if (!ozelBul(d, id) || !ozelDuzenler(ben)) return false;
  kaydet(ozelGuncelle(d, id, (x) => ({ ...x, genelSira: [...new Set(sira)] })));
  return true;
};

export const ozelEkipKaydet = (ben: Kisi, id: string, ekip: OzelEkipGorevi[]) => {
  const d = getir();
  if (!ozelDuzenler(ben) || !ozelBul(d, id)) return false;
  const temiz = ekip
    .map((g) => {
      const goruldu = new Set<string>();
      const kisiler = g.kisiler
        .map((k) => ("kisiId" in k ? k : { ad: k.ad.trim() }))
        .filter((k) => {
          const anahtar = "kisiId" in k ? `k:${k.kisiId}` : `a:${k.ad}`;
          if (("ad" in k && !k.ad) || goruldu.has(anahtar)) return false;
          goruldu.add(anahtar);
          return true;
        });
      const yerler = Object.fromEntries(Object.entries(g.yerler ?? {}).map(([a, y]) => [a, y.trim()] as const).filter(([a, y]) => y && goruldu.has(a)));
      return { id: g.id || kimlik("oe"), gorev: g.gorev.trim(), kisiler, ...(Object.keys(yerler).length && { yerler }) };
    })
    .filter((g) => g.gorev && g.kisiler.length);
  kaydet(ozelGuncelle(d, id, (o) => ({ ...o, ekip: temiz.length ? temiz : undefined, iz: [...(o.iz ?? []), izYaz(ben, "duzenlendi")] })));
  return true;
};

/* Kaplama malzemesi (kullanıcı: STING, هيدر, PANORAMA, PROMO, SCHEDULE'un yeri olsun): türü başına tek satır; boşalan satır kalkar. */
export const ozelMalzemeKaydet = (ben: Kisi, id: string, m: OzelMalzeme) => {
  const d = getir();
  if (!ozelDuzenler(ben) || !ozelBul(d, id) || !(OZEL_MALZEMELERI as readonly string[]).includes(m.tur)) return false;
  const temiz: OzelMalzeme = { tur: m.tur, ...(m.klip?.trim() && { klip: m.klip.trim() }), ...(m.hazir && { hazir: true as const }), ...(m.not?.trim() && { not: m.not.trim() }) };
  const dolu = !!(temiz.klip || temiz.hazir || temiz.not);
  kaydet(
    ozelGuncelle(d, id, (o) => {
      const l = [...(o.malzemeler ?? []).filter((x) => x.tur !== m.tur), ...(dolu ? [temiz] : [])].sort((a, b) => OZEL_MALZEMELERI.indexOf(a.tur) - OZEL_MALZEMELERI.indexOf(b.tur));
      return { ...o, malzemeler: l.length ? l : undefined, iz: [...(o.iz ?? []), izYaz(ben, "duzenlendi")] };
    }),
  );
  return true;
};

/*
 * Saatli sunucu (kullanıcı: günün tablosunda bir saate sunucu ekleyebileyim): yayının
 * kaydında; günün tablosunda ve belgenin günlük planında o saatte.
 */
export const ozelSunucuKaydet = (ben: Kisi, ozelId: string, g: Omit<OzelSunucu, "id"> & { id?: string }) => {
  const d = getir();
  const kisiler = g.kisiler.filter((k) => ("kisiId" in k ? !!k.kisiId : !!k.ad.trim()));
  if (!ozelDuzenler(ben) || !ozelBul(d, ozelId) || !g.gun || !/^\d{2}:\d{2}$/.test(g.saat) || !kisiler.length) return false;
  const kayit: OzelSunucu = { id: g.id || kimlik("os"), gun: g.gun, saat: g.saat, ...(g.bitis ? { bitis: g.bitis } : {}), kisiler };
  kaydet(ozelGuncelle(d, ozelId, (o) => ({ ...o, sunucular: [...(o.sunucular ?? []).filter((x) => x.id !== kayit.id), kayit] })));
  return true;
};

export const ozelSunucuSil = (ben: Kisi, ozelId: string, id: string) => {
  const d = getir();
  if (!ozelDuzenler(ben) || !ozelBul(d, ozelId)?.sunucular?.some((x) => x.id === id)) return false;
  kaydet(ozelGuncelle(d, ozelId, (o) => ({ ...o, sunucular: (o.sunucular ?? []).filter((x) => x.id !== id) })));
  return true;
};

/*
 * Planın onayı: aşamalardan elle verilen tek adım (öbürleri kayıttan,
 * ozel.ts → ozelAsamaDurumlari). Kural Plan yetkileri'nde (ozOnay). Onay
 * eski düzenin onay bekleyen paket önerilerini de onaylıyor; geri alınınca
 * plan onaysız (eski kayıttaki "uygulandı", "hazır" da).
 */
export const ozelOnayDegisebilir = (ben: Kisi, o: OzelYayin, tamam: boolean) => ozelOnayli(o) !== tamam && planAdimiYapabilir(ben, "ozOnay");

/* Onaylanan paketin görevi: dış muhabire kişisel, in-house Output'a (müdürü dağıtıyor); hangi yayın için olduğu yazılı. */
const ozelPaketGorevi = (d: Durum, ben: Kisi, p: Paket): Durum =>
  hareketYaz(d, {
    kisiId: ben.id,
    tip: "ozelPaketOnaylandi",
    paketId: p.id,
    ozelId: p.ozelId,
    // Dış muhabire görev onayla değil, Planlama görevlendirmeyi işaretleyince gidiyor (ozelPaketGorevVer).
    veri: { ...(p.sonTarih ? { tarih: p.sonTarih } : {}), ...(p.ozelAd ? { ad: p.ozelAd } : {}), ...(p.muhabirId ? {} : { sahip: "output" }) },
  });

/* Öneri kaydından önce doğrudan açılmış taslak paket: onayla görev gidiyor. */
const ozelPaketiOnayla = (d: Durum, ben: Kisi, p: Paket): Durum =>
  ozelPaketGorevi(paketGuncelle(d, p.id, (x) => ({ ...x, durum: "onaylandi", ...(x.muhabirId ? { ozelGorevBekliyor: true as const } : {}), guncelleme: simdi() })), ben, p);

/* Paket önerisinin onayı: paket o an doğuyor, öneri paketine bağlanıyor. */
const paketOnerisiniOnayla = (d: Durum, ben: Kisi, o: OzelYayin, x: OzelPaketOnerisi): Durum => {
  const muhabir = x.kaynak === "dis" ? kisiBul(d, x.muhabirId) : undefined;
  let kod: string;
  [kod, d] = yeniKod(d);
  const id = kimlik("p");
  const paket: Paket = {
    id,
    kod,
    baslik: x.baslik,
    sehir: muhabir?.sehir ?? "istanbul",
    ...(muhabir ? { muhabirId: muhabir.id, ozelGorevBekliyor: true as const } : {}),
    aciklama: x.aciklama,
    tur: x.tur,
    bicim: x.bicim,
    durum: "onaylandi",
    sahaGerekli: false,
    ozelId: o.id,
    ozelKaynak: x.kaynak,
    ozelAd: o.ad,
    ...(x.sonTarih ? { sonTarih: x.sonTarih } : {}),
    notlar: [],
    olusturma: simdi(),
    guncelleme: simdi(),
  };
  d = { ...d, paketler: [paket, ...d.paketler] };
  d = ozelGuncelle(d, o.id, (y) => ({ ...y, paketOnerileri: (y.paketOnerileri ?? []).map((z) => (z.id === x.id ? { ...z, durum: "onaylandi" as const, paketId: id, iz: [...z.iz, izYaz(ben, "durum", { durum: "onayli" })] } : z)) }));
  return ozelPaketGorevi(d, ben, paket);
};

export const ozelOnayla = (ben: Kisi, id: string, tamam: boolean) => {
  let d = getir();
  const o = ozelBul(d, id);
  if (!o || !ozelOnayDegisebilir(ben, o, tamam)) return false;
  const yeni: OzelDurum = tamam ? "onayli" : "hazirlik";
  // Geri alınınca izde kaldırılan onay ("↶"): kim geri aldı görünsün.
  d = ozelGuncelle(d, id, (x) => ({ ...x, durum: yeni, ...(tamam && { planaBekliyor: undefined }), iz: [...(x.iz ?? []), izYaz(ben, "durum", tamam ? { durum: "onayli" } : { durum: yeni, asama: "onayli", not: "↶" })] }));
  if (tamam) d = ozelOnerileriOnayla(d, ben, id);
  kaydet(hareketYaz(tamam ? ozelKayitlariEsitle(d) : d, { kisiId: ben.id, tip: tamam ? "ozelOnaylandi" : "ozelHazirliga", ozelId: id, veri: { tarih: o.tarih, sahip: "planlama", ad: o.ad, asama: "onayli" } }));
  return true;
};

/* Eski düzenin onay bekleyen paket önerileri ve taslak paketleri: planın onayıyla ya da plana eklenince onaylanıyor. */
const ozelOnerileriOnayla = (d: Durum, ben: Kisi, id: string): Durum => {
  for (const x of ozelBul(d, id)!.paketOnerileri ?? []) if (x.durum === "oneri") d = paketOnerisiniOnayla(d, ben, ozelBul(d, id)!, x);
  for (const p of d.paketler.filter((x) => x.ozelId === id && x.durum === "taslak")) d = ozelPaketiOnayla(d, ben, p);
  return d;
};

/*
 * "Plana ekle" (kullanıcı: Planlama, Onay, Uygulama, Teslim aşamaları havada kalıyordu, kalktı; yerine
 * tek seçenek): yayın hangi planların parçasıysa içerikleriyle oraya geçer. İçerikler yayın günlerinin
 * Next Day planına yayının başlığı altında, nafizeler o günün "مباشر"ına (ozelKayitlariEsitle), yayın
 * Weekly'nin "التغطيات الخاصة" bölümüne. Sonradan eklenen içerik ve nafize de kendiliğinden geçer.
 * Eski düzenin onay bekleyen paket önerileri de onaylanır (planın eski onayının işi).
 */
export const ozelPlanaEklenebilir = (ben: Kisi | undefined, o: OzelYayin | undefined) => !!ben && !!o?.planaBekliyor && (ozelDuzenler(ben) || planAdimiYapabilir(ben, "ozOnay"));

export const ozelPlanaEkle = (ben: Kisi, id: string) => {
  let d = getir();
  const o = ozelBul(d, id);
  if (!o || !ozelPlanaEklenebilir(ben, o)) return false;
  d = ozelGuncelle(d, id, (x) => ({ ...x, planaBekliyor: undefined, ...(ozelOnayli(x) ? {} : { durum: "onayli" as const }), iz: [...(x.iz ?? []), izYaz(ben, "durum", { durum: "onayli" })] }));
  d = ozelKayitlariEsitle(ozelOnerileriOnayla(d, ben, id));
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "ozelPlanaEklendi", ozelId: id, veri: { tarih: o.tarih, sahip: "planlama", ad: o.ad } }));
  return true;
};

/*
 * Askıya al / askıdan çıkar (kullanıcı): askıda yayın bugünden sonraki planlardan ve Weekly'den kalkar,
 * kalkınca eşitleme (ozelKayitlariEsitle) içerik ve nafizeleri yeniden yerine koyar. Kayıt silinmez.
 */
export const ozelAskiDegistirebilir = (ben: Kisi | undefined, o: OzelYayin | undefined) => !!ben && !!o && !o.planaBekliyor && (ozelDuzenler(ben) || planAdimiYapabilir(ben, "ozOnay"));

export const ozelAskiyaAl = (ben: Kisi, id: string, askida: boolean) => {
  let d = getir();
  const o = ozelBul(d, id);
  if (!o || !ozelAskiDegistirebilir(ben, o) || !!o.askida === askida) return false;
  d = ozelGuncelle(d, id, (x) => {
    const { askida: _a, ...y } = x;
    return askida ? { ...y, askida: { kisiId: ben.id, zaman: simdi() } } : y;
  });
  d = ozelKayitlariEsitle(d);
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: askida ? "ozelAskiyaAlindi" : "ozelAskidanCikti", ozelId: id, veri: { tarih: o.tarih, sahip: "planlama", ad: o.ad } }));
  return true;
};

/** Yayının planlardaki yeri: içeriklerinin ve nafizelerinin bağlandığı Next Day planları, gün sırasıyla. */
export const ozelPlanlari = (d: Durum, id: string) => {
  const idler = new Set([...d.paketler.filter((p) => p.ozelId === id && p.durum !== "iptal" && p.planId).map((p) => p.planId!), ...d.canliYayinlar.filter((c) => c.ozelId === id && c.planId).map((c) => c.planId)]);
  return d.planlar.filter((p) => idler.has(p.id)).sort((a, b) => a.tarih.localeCompare(b.tarih));
};

/*
 * Yayını geçen özel yayının bitmiş paketleri o yayınla verildi: Stok'ta
 * "yayınlanan"a geçer. Önce "Yayına hazır" elle işaretlenince yapılıyordu;
 * aşamalar kayıttan okununca işaret kalktı, yayının son günü belirliyor
 * (sistemin açılış işi).
 */
export const ozelYayinlananlariIsaretle = (): number => {
  let d = getir();
  const gun = bugun();
  let n = 0;
  for (const o of d.ozel) {
    if ((o.bitis ?? o.tarih) >= gun) continue;
    for (const p of d.paketler.filter((x) => x.ozelId === o.id && x.durum === "tamamlandi" && !x.yayinlandi)) {
      d = paketGuncelle(d, p.id, (x) => ({ ...x, yayinlandi: { ozelId: o.id, tarih: x.yayinGunu ?? o.bitis ?? o.tarih } }));
      n++;
    }
  }
  if (n) kaydet(d);
  return n;
};

/*
 * Sistemin açılış işi: yayını silinmiş ama kayıtta kalmış özel yayın izleri (kullanıcı: silinen özel
 * yayının bilgileri Weekly'de durmaya devam ediyor). Önceki silme Next Day'deki yayın başlığını yalnız
 * boşsa kaldırıyordu; başka yoldan silinen yayının içerikleri, nafizeleri ve görevlendirmeleri de
 * kalabiliyordu. `ozelSil`'in kuralı: hepsi gider, yayına ait olmayan paket başlıksız kalır.
 */
export const yetimOzelKayitlariniTemizle = (): number => {
  let d = getir();
  /*
   * Özel yayın listesi boşken hiçbir şey yetim sayılmaz (kullanıcı: özel yayın içerikleri silindi): yükleme hatasıyla
   * liste boş göründüğünde bütün içerikleri, canlı yayınları ve başlıkları silmişti. Bütün yayınlar gerçekten
   * silindiyse izleri kalır; o seyrek durumda kayıt temizliği elle yapılır.
   */
  if (!d.ozel.length) return 0;
  const var_ = new Set(d.ozel.map((o) => o.id));
  const yetim = (id?: string) => !!id && !var_.has(id);
  const idler = new Set<string>([
    ...d.paketler.filter((p) => yetim(p.ozelId)).map((p) => p.ozelId!),
    ...d.canliYayinlar.filter((c) => yetim(c.ozelId)).map((c) => c.ozelId!),
    ...d.gorevlendirmeler.filter((g) => yetim(g.ozelId)).map((g) => g.ozelId!),
    ...d.planlar.flatMap((p) => p.basliklar.filter((b) => b.id.startsWith(`${p.id}-oz-`)).map((b) => b.id.slice(`${p.id}-oz-`.length))).filter(yetim),
  ]);
  if (!idler.size) return 0;
  const paketler = new Set(d.paketler.filter((p) => p.ozelId && idler.has(p.ozelId)).map((p) => p.id));
  const kalkan = paketler.size + d.canliYayinlar.filter((c) => c.ozelId && idler.has(c.ozelId)).length + d.gorevlendirmeler.filter((g) => g.ozelId && idler.has(g.ozelId)).length;
  d = {
    ...d,
    paketler: paketler.size ? d.paketler.filter((p) => !paketler.has(p.id)) : d.paketler,
    canliYayinlar: d.canliYayinlar.some((c) => c.ozelId && idler.has(c.ozelId)) ? d.canliYayinlar.filter((c) => !c.ozelId || !idler.has(c.ozelId)) : d.canliYayinlar,
    gorevlendirmeler: d.gorevlendirmeler.some((g) => g.ozelId && idler.has(g.ozelId)) ? d.gorevlendirmeler.filter((g) => !g.ozelId || !idler.has(g.ozelId)) : d.gorevlendirmeler,
    planlar: paketler.size ? d.planlar.map((p) => (p.hazirPaketler.some((x) => paketler.has(x)) ? { ...p, hazirPaketler: p.hazirPaketler.filter((x) => !paketler.has(x)) } : p)) : d.planlar,
  };
  let sayi = kalkan;
  for (const id of idler) {
    const b = ozelBasliklariniSil(d, id);
    d = b.yeni;
    sayi += b.sayi;
  }
  if (d.aylik.some((a) => a.olaylar?.some((x) => yetim(x.ozelId))))
    d = { ...d, aylik: d.aylik.map((a) => (a.olaylar?.some((x) => yetim(x.ozelId)) ? { ...a, olaylar: a.olaylar.map((x) => (yetim(x.ozelId) ? { ...x, ozelId: undefined } : x)) } : a)) };
  if (sayi) kaydet(d);
  return sayi;
};

/* Nafize, talep, konuk: aynı kalıp; kalemin kendi izine yazılıyor. */
type KalemTuru = "paketOnerileri";
type KalemOf<T extends KalemTuru> = NonNullable<OzelYayin[T]>[number];

// Onay adımı plan düzenleme yetkisi olmayan onaylayana da açık: izin dışarıdan gelebiliyor.
const kalemDegistir = <T extends KalemTuru>(ben: Kisi, ozelId: string, tur: T, kalemId: string, f: (k: KalemOf<T>) => KalemOf<T>, ek?: (d: Durum, k: KalemOf<T>) => Durum, izin = ozelDuzenler(ben)) => {
  let d = getir();
  const o = ozelBul(d, ozelId);
  const k = (o?.[tur] as KalemOf<T>[] | undefined)?.find((x) => x.id === kalemId);
  if (!o || !k || !izin) return false;
  const yeni = f(k);
  d = ozelGuncelle(d, ozelId, (x) => ({ ...x, [tur]: (x[tur] as KalemOf<T>[]).map((y) => (y.id === kalemId ? yeni : y)) }));
  kaydet(ek ? ek(d, yeni) : d);
  return true;
};

/*
 * Nafize özel yayının canlı yayını (veri.ts → CanliYayin.ozelId): günün Next
 * Day planının "مباشر" bölümünde aynı kayıt. Plan o gün için açıksa ona
 * bağlanır; açılmamışsa `planId` boş bekler, plan açılınca (yarinPlaniniAc,
 * sistemin açılış işi) bağlanır. Tarihi değişen nafize yeni gününün planına
 * geçer; eski planın başlığına bağlıysa o bağ düşer (başlık o plana ait).
 */
const ozelCanlisiPlani = (d: Durum, tarih: string) =>
  d.planlar.filter((p) => p.tarih === tarih).sort((a, b) => Number(a.durum === "devralindi") - Number(b.durum === "devralindi"))[0];

/*
 * Yayının o günkü planda başlığı (kullanıcı: aktif özel yayın Weekly'de görünüyor, Next Day'e yalnız canlı
 * olarak geliyordu): havuzda yayının adıyla dosya, planda kimliği `<plan>-oz-<yayın>`; plan o dosyayı zaten
 * taşıyorsa o başlık.
 */
const ozelPlanBasligi = (d: Durum, planId: string, o: OzelYayin): [string, Durum] => {
  let baslikId: string | undefined;
  [baslikId, d] = dosyaAc(d, o.ad);
  let pb = planBul(d, planId)!.basliklar.find((b) => b.baslikId === baslikId);
  if (!pb) {
    pb = { id: `${planId}-oz-${o.id}`, baslikId: baslikId!, muhabirler: [] };
    const yeni = pb;
    d = planGuncelle(d, planId, (x) => ({ ...x, basliklar: [...x.basliklar, yeni] }));
  }
  return [pb.id, d];
};
/* Yayının o günü planda bir şey taşıyor mu: günün planı, nafize ya da içerik (ekip ve günün planı başlıkta gösterimde, OzelGunOzeti). */
const ozelGunuDolu = (d: Durum, o: OzelYayin, g: string) =>
  !!ozelGunPlani(o, g) ||
  ozelGunProgrami(o, g).length > 0 ||
  d.canliYayinlar.some((c) => c.ozelId === o.id && c.tarih === g) ||
  d.paketler.some((p) => p.ozelId === o.id && ozelIcerikMi(p) && p.durum !== "iptal" && p.yayinGunu === g);
/* Bugün ve sonraki günlerin açık planında aktif yayının başlığı açılır (geçmiş günlerin planına dokunulmaz). */
const ozelBasliklariKur = (d: Durum): Durum => {
  const B = bugun();
  for (const o of d.ozel)
    for (const g of yayinGunleri(o, d)) {
      if (g < B || ozelGunPlanDisi(o, g, B) || !ozelGunuDolu(d, o, g)) continue;
      const plan = ozelCanlisiPlani(d, g);
      if (!plan || plan.durum === "devralindi" || plan.basliklar.some((b) => b.id === `${plan.id}-oz-${o.id}`)) continue;
      [, d] = ozelPlanBasligi(d, plan.id, o);
    }
  return d;
};
/* Askıya alınan, plana eklenmeyen ya da boşalan yayının başlığı (planlamacının eklediği bir şey yoksa) kalkar. */
const ozelBasliklariTemizle = (d: Durum): Durum => {
  const B = bugun();
  for (const plan of d.planlar) {
    if (plan.tarih < B || plan.durum === "devralindi") continue;
    for (const pb of plan.basliklar) {
      if (!pb.id.startsWith(`${plan.id}-oz-`)) continue;
      const o = ozelBul(d, pb.id.slice(`${plan.id}-oz-`.length));
      if (o && !ozelGunPlanDisi(o, plan.tarih, B) && ozelGunuDolu(d, o, plan.tarih)) continue;
      d = ozelBaslikTemizle(d, plan.id, pb.id, o?.id);
    }
  }
  return d;
};

export const ozelCanlilariEsitle = (d: Durum): Durum => {
  let degisti = false;
  const B = bugun();
  const canlilar = d.canliYayinlar.map((c) => {
    if (!c.ozelId) return c;
    const o = ozelBul(d, c.ozelId);
    const disi = !!o && ozelGunPlanDisi(o, c.tarih, B);
    const simdiki = c.planId ? planBul(d, c.planId) : undefined;
    // Plana eklenmemiş yayının nafizesi hiçbir planda değil.
    const planId = disi ? "" : simdiki && simdiki.tarih === c.tarih ? simdiki.id : (ozelCanlisiPlani(d, c.tarih)?.id ?? "");
    // Nafize yayının başlığında (kullanıcı: genel "مباشر"da canlı gibi duruyordu); başlık yoksa genel bölümde.
    const plan = planId ? planBul(d, planId) : undefined;
    const dosya = o ? d.basliklar.find((b) => b.ad === o.ad)?.id : undefined;
    const pbId = o && plan ? (plan.basliklar.find((b) => b.id === `${plan.id}-oz-${o.id}`) ?? plan.basliklar.find((b) => !!dosya && b.baslikId === dosya))?.id : undefined;
    if (planId === (c.planId ?? "") && pbId === c.planBaslikId) return c;
    degisti = true;
    const { planBaslikId: _b, ...k } = c;
    return { ...k, planId, ...(pbId && { planBaslikId: pbId }) };
  });
  return degisti ? { ...d, canliYayinlar: canlilar } : d;
};

/*
 * Özel yayının içeriği (yeni düzen, `ozelIcerikMi`) yayın gününün Next Day
 * planına girer (kullanıcı: paketler özel yayının uygulanacağı günün planına
 * eklenecek): planın içinde yayının adıyla başlık (havuzda aynı adlı varsa o;
 * kimliği plandan ve yayından), paket onun altında, onaylı PKG. Plan yoksa
 * paket plansız bekler, açılınca bağlanır; iptal edilen plandan çıkmaz (iz).
 * Paket plandan silinmez (paketSil reddeder); başlık altında paket varken
 * çıkarılamıyor, bu yüzden başlık da kalır.
 */
/* Yayının plandaki başlığı (`<plan>-oz-<yayın>`) boş kaldıysa kalkar: içerik geri alındı ya da günü değişti. */
/*
 * Özel yayını izleriyle sil (kullanıcı: özel yayınlar silinemiyordu, komple silinsin): kayıt
 * temizliğinin kuralı yalnız bu yayına (temizlik.ts, `idler`): içerik paketleri, nafizeler (canlı),
 * görevlendirmeler ve yayına değen hareketler gider; planların hazır listesinden düşer. Ayrıca Next
 * Day planlarında yayının adıyla açılmış başlık (`<plan>-oz-<yayın>`) içindekilerle kalkar, aylık
 * olayın yayın bağı kopar. Süren işin muhabirine tek hareket (`ozelSilindi`, `kime`).
 */
/*
 * Yayının Next Day'deki başlığı (`<plan>-oz-<yayın>`) yayınla bütünüyle gider (kullanıcı: özel plan
 * silinince ilgili planlardan kalksın). Önce yalnız boşsa kalkıyordu; planlamacının içine eklediği
 * gelişme, muhabir, LIVE, canlı ya da nafize başlığı planda tutuyordu. Yayına ait olmayan paket
 * silinmez (onaylı paket izsiz kaybolmasın), başlıksız (متابعات) kalır.
 */
const ozelBasliklariniSil = (d: Durum, id: string): { yeni: Durum; sayi: number } => {
  const pbler = new Set(d.planlar.flatMap((p) => p.basliklar.filter((b) => b.id === `${p.id}-oz-${id}`).map((b) => b.id)));
  if (!pbler.size) return { yeni: d, sayi: 0 };
  const icinde = (x: { planBaslikId?: string }) => !!x.planBaslikId && pbler.has(x.planBaslikId);
  const gelismeler = d.gelismeler.filter(icinde);
  const canlilar = d.canliYayinlar.filter((c) => icinde(c) && !c.ozelId);
  const nafizeSayisi = d.planlar.reduce((t, p) => t + (p.nafizeler ?? []).filter(icinde).length, 0);
  let yeni: Durum = {
    ...d,
    gelismeler: d.gelismeler.filter((g) => !icinde(g)),
    canliYayinlar: d.canliYayinlar.filter((c) => !icinde(c) || c.ozelId),
    paketler: d.paketler.some((x) => icinde(x) && x.ozelId !== id) ? d.paketler.map((x) => (icinde(x) && x.ozelId !== id ? { ...x, planBaslikId: undefined, gelismeId: undefined } : x)) : d.paketler,
    planlar: d.planlar.map((p) => (p.basliklar.some((b) => pbler.has(b.id)) ? { ...p, basliklar: p.basliklar.filter((b) => !pbler.has(b.id)), ...(p.nafizeler && { nafizeler: p.nafizeler.filter((n) => !icinde(n)) }) } : p)),
  };
  yeni = oneriBaglariniTazele(yeni, [...gelismeler.map((g) => g.oneriId), ...canlilar.map((c) => c.oneriId)]);
  return { yeni, sayi: pbler.size + gelismeler.length + canlilar.length + nafizeSayisi };
};

export const ozelSilmeSayisi = (d: Durum, id: string) => {
  const { yeni, toplam } = temizle(d, { turler: ["aylikOzel"], idler: [id] });
  return toplam + ozelBasliklariniSil(yeni, id).sayi;
};

export const ozelSil = (ben: Kisi, id: string): number | null => {
  const d = getir();
  const o = ozelBul(d, id);
  if (!o || !ozelSilebilir(ben)) return null;
  const muhabirler = [...new Set(d.paketler.filter((p) => p.ozelId === id && p.muhabirId && !bitmisMi(p) && p.durum !== "iptal").map((p) => p.muhabirId!))];
  const temiz = temizle(d, { turler: ["aylikOzel"], idler: [id] });
  const baslik = ozelBasliklariniSil(temiz.yeni, id);
  let yeni = baslik.yeni;
  const toplam = temiz.toplam + baslik.sayi;
  if (yeni.aylik.some((a) => a.olaylar?.some((x) => x.ozelId === id)))
    yeni = { ...yeni, aylik: yeni.aylik.map((a) => (a.olaylar?.some((x) => x.ozelId === id) ? { ...a, olaylar: a.olaylar.map((x) => (x.ozelId === id ? { ...x, ozelId: undefined } : x)) } : a)) };
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "ozelSilindi", veri: { baslik: o.ad, sayi: String(toplam), ...(muhabirler.length && { kime: muhabirler.join(",") }) } }));
  return toplam;
};

const ozelBaslikTemizle = (d: Durum, planId: string | undefined, pbId: string | undefined, ozelId: string | undefined): Durum => {
  const plan = planId ? planBul(d, planId) : undefined;
  if (!plan || !pbId || pbId !== `${plan.id}-oz-${ozelId}`) return d;
  // Planlamacının başlığa eklediği muhabir, LIVE ve nafize de başlığı tutar: yoksa başlıkla birlikte gidiyor (nafize başlıksız kalıyordu).
  const pb = plan.basliklar.find((b) => b.id === pbId);
  const dolu = d.paketler.some((x) => x.planBaslikId === pbId && x.durum !== "iptal") || d.gelismeler.some((x) => x.planBaslikId === pbId) || d.canliYayinlar.some((x) => x.planBaslikId === pbId) || !!pb?.muhabirler?.length || !!pb?.teams?.length || !!pb?.program?.length || !!pb?.live || !!pb?.muhabirTbc || (plan.nafizeler ?? []).some((n) => n.planBaslikId === pbId);
  return dolu ? d : planGuncelle(d, plan.id, (x) => ({ ...x, basliklar: x.basliklar.filter((b) => b.id !== pbId) }));
};

const ozelPaketleriEsitle = (d: Durum): Durum => {
  for (const p of d.paketler) {
    if (!ozelIcerikMi(p) || p.durum === "iptal") continue;
    const o = ozelBul(d, p.ozelId!);
    if (!o) continue;
    // Yayın günü TBC, yayın plana eklenmemiş ya da askıda (bugün ve sonrası): planda değil; bağlandıysa çıkar.
    if (!p.yayinGunu || ozelGunPlanDisi(o, p.yayinGunu, bugun())) {
      if (p.planId) d = ozelBaslikTemizle(paketGuncelle(d, p.id, (x) => ({ ...x, planId: undefined, planBaslikId: undefined })), p.planId, p.planBaslikId, p.ozelId);
      continue;
    }
    const simdiki = p.planId ? planBul(d, p.planId) : undefined;
    if (simdiki && simdiki.tarih === p.yayinGunu && simdiki.basliklar.some((b) => b.id === p.planBaslikId)) continue;
    const plan = ozelCanlisiPlani(d, p.yayinGunu);
    if (!plan) {
      if (p.planId) d = ozelBaslikTemizle(paketGuncelle(d, p.id, (x) => ({ ...x, planId: undefined, planBaslikId: undefined })), p.planId, p.planBaslikId, p.ozelId);
      continue;
    }
    let baslikId: string | undefined;
    [baslikId, d] = dosyaAc(d, o.ad);
    let pb = planBul(d, plan.id)!.basliklar.find((b) => b.baslikId === baslikId);
    if (!pb) {
      pb = { id: `${plan.id}-oz-${o.id}`, baslikId: baslikId!, muhabirler: [] };
      const yeni = pb;
      d = planGuncelle(d, plan.id, (x) => ({ ...x, basliklar: [...x.basliklar, yeni] }));
    }
    const pbId = pb.id;
    d = paketGuncelle(d, p.id, (x) => ({ ...x, planId: plan.id, planBaslikId: pbId }));
    // Günü değişen içeriğin eski planında yayının başlığı boş kaldıysa kalkar.
    if (p.planId && p.planId !== plan.id) d = ozelBaslikTemizle(d, p.planId, p.planBaslikId, p.ozelId);
  }
  return d;
};

export const ozelKayitlariEsitle = (d: Durum): Durum => ozelBasliklariTemizle(ozelPaketleriEsitle(ozelCanlilariEsitle(ozelBasliklariKur(d))));

/** Sistemin açılış işi: plan sonradan açıldıysa (geri getirme, elle) bekleyen nafizeler ona bağlanır. */
export const ozelCanlilariniBagla = (): number => {
  const d = getir();
  const yeni = ozelKayitlariEsitle(d);
  if (yeni === d) return 0;
  kaydet(yeni);
  return 1;
};

export interface NafizeGirdisi {
  id?: string;
  konu: string;
  tarih: string;
  saatGmt: string;
  bitisGmt?: string;
  yer: string;
  muhabirId?: string;
  /** Bütün muhabirler (kullanıcı: birden çok); verilirse ilki `muhabirId`, gerisi `ekMuhabirler`. */
  muhabirler?: string[];
  /** Elle yazılmış, kayıtta olmayan muhabir adları. */
  elleMuhabirler?: string[];
  sunucular?: NafizeSunucusu[];
  /** Formdaki konuklar: var olanın kimliği ve durumu korunur, yenisi "aday". Verilmezse dokunulmaz. */
  konuklar?: (NafizeKonugu & { id?: string })[];
}

export const nafizeKaydet = (ben: Kisi, ozelId: string, g: NafizeGirdisi): string | null => {
  let d = getir();
  // Konu ve konuk zorunlu değil (kullanıcı): konusuz nafizede الملاحظة, konuksuzda "الضيف: TBC".
  if (!ozelBul(d, ozelId) || !ozelDuzenler(ben) || !g.tarih) return null;
  const muhabirler = [...new Set((g.muhabirler ?? [g.muhabirId ?? ""]).filter(Boolean))];
  const elle = [...new Set((g.elleMuhabirler ?? []).map((x) => x.trim()).filter(Boolean))];
  const alanlar = { elleMuhabirler: elle.length ? elle : undefined, konu: g.konu.trim(), tarih: g.tarih, saatGmt: g.saatGmt, bitisGmt: g.bitisGmt || undefined, yer: g.yer.trim(), sunucular: g.sunucular?.length ? g.sunucular : undefined, muhabirId: muhabirler[0], ekMuhabirler: muhabirler.length > 1 ? muhabirler.slice(1) : undefined };
  const konuklariKur = (eski: Konuk[]): Konuk[] =>
    (g.konuklar ?? [])
      .filter((k) => k.ad.trim())
      .map((k) => {
        const e = k.id ? eski.find((x) => x.id === k.id) : undefined;
        return { ...(e ?? { id: kimlik("kn"), durum: "aday" as const }), ad: k.ad.trim(), ...(k.unvan?.trim() ? { unvan: k.unvan.trim() } : { unvan: undefined }) };
      });
  let id = g.id;
  if (id) {
    const c = d.canliYayinlar.find((x) => x.id === id && x.ozelId === ozelId);
    if (!c) return null;
    d = { ...d, canliYayinlar: d.canliYayinlar.map((x) => (x.id === id ? { ...x, ...alanlar, ...(g.konuklar ? { konuklar: konuklariKur(x.konuklar ?? []) } : {}) } : x)) };
  } else {
    id = kimlik("cy");
    const yeni: CanliYayin = { id, planId: "", ozelId, ...alanlar, aciklama: "", notlar: "", konuklar: konuklariKur([]), ekleyen: { kisiId: ben.id, zaman: simdi() } };
    d = { ...d, canliYayinlar: [...d.canliYayinlar, yeni] };
  }
  kaydet(ozelKayitlariEsitle(d));
  return id;
};

/* Nafizenin canlısını değiştirir; yalnız yayının düzenleyeni. */
const nafizeDegistir = (ben: Kisi, id: string, f: (c: CanliYayin) => CanliYayin) => {
  const d = getir();
  const c = d.canliYayinlar.find((x) => x.id === id);
  if (!c?.ozelId || !ozelDuzenler(ben)) return false;
  kaydet({ ...d, canliYayinlar: d.canliYayinlar.map((x) => (x.id === id ? f(x) : x)) });
  return true;
};

/* Satdesk rezervasyonu ve yerin hazır olması: başka kayıtta tutulmuyor, nafizenin işareti. */
export const nafizeIsaret = (ben: Kisi, id: string, alan: "rezervasyon" | "yerHazir", tamam: boolean) =>
  nafizeDegistir(ben, id, (c) => {
    const { [alan]: _, ...k } = c;
    return tamam ? { ...k, [alan]: { kisiId: ben.id, zaman: simdi() } } : k;
  });

/* Hazırlık notu (kullanıcı: tablodaki kutunun altında nafizenin planlanma aşaması not alınsın). */
export const nafizeHazirlikNotu = (ben: Kisi, id: string, metin: string) =>
  nafizeDegistir(ben, id, (c) => {
    const { hazirlikNotu: _, ...k } = c;
    return metin.trim() ? { ...k, hazirlikNotu: metin.trim() } : k;
  });

/* İptal silmek: canlı plandan da kalkar (tek kayıt). */
export const nafizeSil = (ben: Kisi, id: string) => {
  const d = getir();
  const c = d.canliYayinlar.find((x) => x.id === id);
  if (!c?.ozelId || !ozelDuzenler(ben)) return false;
  kaydet({ ...d, canliYayinlar: d.canliYayinlar.filter((x) => x.id !== id) });
  return true;
};

export const konukKaydet = (ben: Kisi, nafizeId: string, g: Omit<Konuk, "id"> & { id?: string }) => {
  const ad = g.ad.trim();
  if (!ad) return false;
  const konuk: Konuk = { id: g.id ?? kimlik("kn"), ad, ...(g.unvan?.trim() ? { unvan: g.unvan.trim() } : {}), ...(g.yer?.trim() ? { yer: g.yer.trim() } : {}), durum: g.durum };
  return nafizeDegistir(ben, nafizeId, (c) => {
    const l = c.konuklar ?? [];
    return { ...c, konuklar: l.some((x) => x.id === konuk.id) ? l.map((x) => (x.id === konuk.id ? konuk : x)) : [...l, konuk] };
  });
};

export const konukSil = (ben: Kisi, nafizeId: string, konukId: string) => nafizeDegistir(ben, nafizeId, (c) => ({ ...c, konuklar: (c.konuklar ?? []).filter((x) => x.id !== konukId) }));

/*
 * Eski düzenin nafizesi (özel yayının içinde, kendi aşamalarıyla) canlı
 * yayına çevrilir; sistemin açılış işi, ikinci kez değişiklik yok. İptal
 * edilen gelmez; yayınlandı → canlının "yapıldı"sı, rezervasyon ve yer
 * hazır işaretleri izden (yoksa nafizenin son izinden). Kimlik nafizeden:
 * iki tarayıcı aynı anda çevirirse aynı belgeyi yazar.
 */
export const ozelNafizeleriCevir = (): number => {
  let d = getir();
  const eskiler = d.ozel.filter((o) => o.nafizeler?.length);
  if (!eskiler.length) return 0;
  const sira = ["planlandi", "onayli", "rezervasyon", "hazir", "yapildi"];
  const yeni: CanliYayin[] = [];
  for (const o of eskiler)
    for (const n of o.nafizeler!) {
      if (n.durum === "iptal" || d.canliYayinlar.some((c) => c.id === `cy-${n.id}`)) continue;
      const iz = (adim: string) => {
        const x = [...n.iz].reverse().find((z) => z.durum === adim) ?? n.iz[n.iz.length - 1];
        return x ? { kisiId: x.kisiId, zaman: x.zaman } : { kisiId: SISTEM, zaman: simdi() };
      };
      const k = sira.indexOf(n.durum);
      yeni.push({
        id: `cy-${n.id}`,
        planId: "",
        ozelId: o.id,
        konu: n.konu,
        aciklama: "",
        tarih: n.tarih,
        saatGmt: n.saat ?? "",
        yer: n.yer ?? "",
        ...(n.muhabirId ? { muhabirId: n.muhabirId } : {}),
        notlar: "",
        konuklar: n.konuklar,
        ...(k >= 2 ? { rezervasyon: iz("rezervasyon") } : {}),
        ...(k >= 3 ? { yerHazir: iz("hazir") } : {}),
        ...(n.durum === "yapildi" ? { sonuc: { durum: "yapildi" as const, ...iz("yapildi") } } : {}),
      });
    }
  d = { ...d, canliYayinlar: [...d.canliYayinlar, ...yeni], ozel: d.ozel.map((o) => (o.nafizeler?.length ? { ...o, nafizeler: undefined } : o)) };
  kaydet(ozelKayitlariEsitle(d));
  return 1;
};

export type MaddeGirdisi = { id?: string; metin: string; gun?: string; birim?: BirimId };

/* Yapılacak madde (hazırlık ve eski talep tek listede): birimi verilirse o birime iş düşüyor. */
export const ozelMaddeKaydet = (ben: Kisi, ozelId: string, g: MaddeGirdisi): string | null => {
  const temiz = { metin: g.metin.trim(), gun: g.gun || undefined, birim: g.birim || undefined };
  let d = getir();
  const o = ozelBul(d, ozelId);
  if (!temiz.metin || !o || !ozelDuzenler(ben)) return null;
  const eski = g.id ? o.hazirlik.find((x) => x.id === g.id) : undefined;
  if (g.id && !eski) return null;
  const id = eski?.id ?? kimlik("oz");
  const madde: OzelMadde = eski ? { ...eski, ...temiz, iz: [...(eski.iz ?? []), izYaz(ben, "duzenlendi")] } : { id, ...temiz, tamam: false, iz: [izYaz(ben, "eklendi")] };
  d = ozelGuncelle(d, ozelId, (x) => ({ ...x, hazirlik: eski ? x.hazirlik.map((y) => (y.id === id ? madde : y)) : [...x.hazirlik, madde] }));
  // Yeni ya da başka birime geçen madde o birime bildirim.
  if (temiz.birim && temiz.birim !== eski?.birim) d = hareketYaz(d, { kisiId: ben.id, tip: "ozelTalep", ozelId, veri: { sahip: temiz.birim, ...(temiz.gun ? { tarih: temiz.gun } : {}) } });
  kaydet(d);
  return id;
};

export const ozelMaddeSil = (ben: Kisi, ozelId: string, id: string) => {
  const d = getir();
  const m = ozelBul(d, ozelId)?.hazirlik.find((x) => x.id === id);
  if (!m || !ozelDuzenler(ben)) return false;
  kaydet(ozelGuncelle(d, ozelId, (x) => ({ ...x, hazirlik: x.hazirlik.filter((y) => y.id !== id), iz: [...(x.iz ?? []), izYaz(ben, "duzenlendi", { not: m.metin })] })));
  return true;
};

/*
 * Eski düzende görevi verilmiş, süren paket yeni içerik oluyor (sistemin
 * açılış işi): masası "Özel yayın", görevi veren son atama ya da onay
 * hareketinden, işi yapan muhabir (in-house'ta hazırlayan), yayın günü son
 * tarih (yayının aralığına çekilir). Böylece günün planına girer, üretim
 * balonu ve "Yapıldı" akışıyla sürer. Onaylanmamış ya da görevi verilmemiş
 * olan eski akışta kalır; görevi verilince bir sonraki açılışta çevrilir.
 * Bitmiş olan geçmiş kayıt olarak kalır.
 */
export const ozelEskiPaketleriCevir = (): number => {
  let d = getir();
  let n = 0;
  for (const p of d.paketler) {
    const kisi = p.muhabirId ?? p.hazirlayanId;
    // Eski in-house talebi (stok ekibinin dağıtacağı, kimseye verilmemiş) yeni in-house içerik olur:
    // dağıtım akışı kalktı (kullanıcı: görevlendiren Output, Planlama yalnız plana ekliyor).
    const inhouse = !kisi && p.ozelKaynak === "inhouse";
    if (!eskiOzelPaket(p) || p.durum !== "onaylandi" || (!kisi && !inhouse) || p.ozelGorevBekliyor) continue;
    const o = ozelBul(d, p.ozelId!);
    if (!o) continue;
    const son = o.bitis && o.bitis > o.tarih ? o.bitis : o.tarih;
    const gun = !p.sonTarih || p.sonTarih < o.tarih ? o.tarih : p.sonTarih > son ? son : p.sonTarih;
    const h = d.hareketler.find((x) => x.paketId === p.id && (x.tip === "ozelPaketAtandi" || x.tip === "ozelPaketOnaylandi"));
    const gorev = h ? { veren: h.kisiId, zaman: h.zaman } : { veren: SISTEM, zaman: p.guncelleme };
    d = paketGuncelle(d, p.id, (x) => ({ ...x, tur: "ozel", gorev, ...(inhouse ? { inhouse: true as const } : { muhabirId: kisi }), yayinGunu: gun, sonTarih: x.sonTarih && x.sonTarih <= gun ? x.sonTarih : gun, stok: undefined, ozelBasladi: undefined }));
    n++;
  }
  if (n) kaydet(ozelKayitlariEsitle(d));
  return n;
};

/*
 * Ekim'de biten özel yayının görevi hiç işaretlenmemiş eski düzen paketleri (kullanıcı: Üretimde duran çok eski
 * paketler yeni düzene geçsin, hepsi kullanıldı, kapat). `ozelEskiPaketleriCevir` görevi verilmemişi atladığı için eski
 * düzende açık kalmışlardı. Yayının öbür paketleri gibi içerik olur, tamamlanır, yayının son günüyle yayınlanmış sayılır.
 * Tek seferlik: hem yayın hem paket o döneme ait olmalı. Muhabire bildirim gitmez (hareket yazılmaz), görevin zamanı
 * paketin açıldığı an ki bugünün sayılarına karışmasın.
 */
const EKIM_SONU = "2026-11-01";
export const ekimOzelPaketleriniKapat = (): number => {
  let d = getir();
  let n = 0;
  for (const p of d.paketler) {
    if (!eskiOzelPaket(p) || p.durum !== "onaylandi" || !p.ozelGorevBekliyor || !p.muhabirId || p.olusturma >= EKIM_SONU) continue;
    const o = ozelBul(d, p.ozelId!);
    const son = o && (o.bitis && o.bitis > o.tarih ? o.bitis : o.tarih);
    if (!o || !son || son >= EKIM_SONU || son >= bugun()) continue;
    const gun = !p.sonTarih || p.sonTarih < o.tarih ? o.tarih : p.sonTarih > son ? son : p.sonTarih;
    d = paketGuncelle(d, p.id, ({ ozelGorevBekliyor: _b, ozelBasladi: _o, stok: _s, isaret: _i, ...x }) => ({
      ...x,
      tur: "ozel",
      gorev: { veren: SISTEM, zaman: p.olusturma },
      yayinGunu: gun,
      sonTarih: x.sonTarih ?? gun,
      durum: "tamamlandi",
      adim: undefined,
      yayinlandi: { ozelId: o.id, tarih: son },
    }));
    n++;
  }
  if (n) kaydet(ozelKayitlariEsitle(d));
  return n;
};

/*
 * Eski "diğer talepler" yapılacak madde oluyor (sistemin açılış işi): son
 * tarih maddenin günü, birim ve iz yerinde; iptal edilen taşınmıyor.
 */
export const ozelTalepleriMaddeyeCevir = (): number => {
  const d = getir();
  if (!d.ozel.some((o) => o.talepler)) return 0;
  kaydet({
    ...d,
    ozel: d.ozel.map((o) =>
      o.talepler
        ? {
            ...o,
            hazirlik: [
              ...o.hazirlik,
              ...o.talepler
                .filter((x) => x.durum !== "iptal" && !o.hazirlik.some((h) => h.id === x.id))
                .map((x): OzelMadde => ({ id: x.id, metin: x.metin, tamam: x.durum === "tamam", ...(x.sonTarih ? { gun: x.sonTarih } : {}), ...(x.birim ? { birim: x.birim } : {}), iz: x.iz })),
            ],
            talepler: undefined,
          }
        : o,
    ),
  });
  return 1;
};

/** Her aşamaya not: kim yazdı, ne zaman; sonradan bakan görsün. */
/** Kalemin notu; aşama verilirse kontrol listesinin o satırına düşüyor. */
export const ozelKalemNotu = (ben: Kisi, ozelId: string, tur: KalemTuru, id: string, metin: string, asama?: string) =>
  !!metin.trim() &&
  kalemDegistir(
    ben,
    ozelId,
    tur,
    id,
    (x) => ({ ...x, iz: [...x.iz, izYaz(ben, "not", { not: metin.trim(), ...(asama ? { asama } : {}) })] }),
    (d) => bahset(d, ben, metin, { yol: `#/ozel/${ozelId}`, baslik: ozelBul(d, ozelId)?.ad }),
    ozelDuzenler(ben) || planAdimiYapabilir(ben, "ozOnay"),
  );

/** Silinen kalem planda iz bırakıyor: ne silindi, kim sildi. */
export const ozelKalemSil = (ben: Kisi, ozelId: string, tur: KalemTuru, id: string) => {
  const d = getir();
  const o = ozelBul(d, ozelId);
  const k = (o?.[tur] as { id: string; konu?: string; metin?: string; baslik?: string; durum?: string }[] | undefined)?.find((x) => x.id === id);
  // Onaylanmış paket önerisi silinmiyor: paketi ve görevi doğdu.
  if (!o || !k || !ozelDuzenler(ben) || (tur === "paketOnerileri" && k.durum !== "oneri")) return false;
  kaydet(ozelGuncelle(d, ozelId, (x) => ({ ...x, [tur]: (x[tur] ?? []).filter((y) => y.id !== id), iz: [...(x.iz ?? []), izYaz(ben, "duzenlendi", { not: k.konu ?? k.metin ?? k.baslik })] })));
  return true;
};

/*
 * Özel yayının içeriği (kullanıcı: içerik kısmında doğrudan muhabir
 * görevlendirmesi): paket onaylı açılır, masası "Özel yayın", yayına bağlı;
 * plansız görev paketi gibi muhabirin işaretiyle ve onayla ya da üretim
 * balonuyla ilerler. Yayın günü yayının aralığında; teslim yayından sonra olmaz.
 * Kalıp posta ayrı adımda (ekranda, kapıdan), izi `takdirBildirimi`.
 */
/* Yayın günü boşsa TBC (kullanıcı: yayın günü sonradan ayarlanabiliyor): içerik hiçbir günün planına girmez, gün verilince girer. */
export interface OzelIcerikGirdisi extends PaketGorevGirdisi {
  yayinGunu?: string;
  /** GMT "SS:DD"; yalnız yayın günü varken. */
  yayinSaati?: string;
}

export const ozelIcerikGunuUygun = (o: Pick<OzelYayin, "tarih" | "bitis">, gun: string) => !!gun && gun >= o.tarih && gun <= (o.bitis || o.tarih);

/*
 * İçeriğin görevini geri al (kullanıcı: özel yayın planında onaylanan paket
 * geri alınabilsin): üretime ve muhabirin sonuç işaretine girmemiş içerik
 * iptal olur, plandan düşer, muhabire bildirim gider; yayının o plandaki
 * başlığı boş kaldıysa o da kalkar. Biten içeriğin geri alınması paket
 * sayfasındakiyle aynı ("Tamamlamayı geri al").
 */
export const ozelIcerikGeriAlinabilir = (ben: Kisi, p: Paket) => ileriGorevVerebilir(ben) && ozelIcerikMi(p) && p.durum === "onaylandi" && !p.uretim && !p.isaret && !p.parcalar?.length;

export const ozelIcerikGeriAl = (ben: Kisi, id: string) => {
  let d = getir();
  const p = paketBul(d, id);
  if (!p || !ozelIcerikGeriAlinabilir(ben, p)) return false;
  d = paketGuncelle(d, id, (x) => ({ ...x, durum: "iptal", planId: undefined, planBaslikId: undefined, guncelleme: simdi() }));
  d = ozelBaslikTemizle(d, p.planId, p.planBaslikId, p.ozelId);
  const plan = p.planId ? planBul(d, p.planId) : undefined;
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "paketIptal", paketId: id, ozelId: p.ozelId, ...(plan ? { planId: plan.id } : {}), veri: { ...(p.muhabirId ? { kime: p.muhabirId } : {}), ...(p.ozelAd ? { ad: p.ozelAd } : {}) } }));
  return true;
};

export const ozelIcerikGorevlendir = (ben: Kisi, ozelId: string, g: OzelIcerikGirdisi): string | null => {
  const d = getir();
  const o = ozelBul(d, ozelId);
  if (!o || !ileriGorevVerebilir(ben) || (g.yayinGunu && !ozelIcerikGunuUygun(o, g.yayinGunu))) return null;
  // TBC'de teslim yayının son gününden sonra olamaz; boşsa yayının ilk günü (bugünden önceyse bugün).
  const sonGun = g.yayinGunu || o.bitis || o.tarih;
  const teslim = g.tarih || g.yayinGunu || (o.tarih < bugun() ? bugun() : o.tarih);
  if (teslim > sonGun || !gorevTarihiUygun(ben, teslim)) return null;
  const z = simdi();
  // Stok paketi değil: yayın gününün planına girer (ozelPaketleriEsitle), Stok'ta kendi kutusunda.
  const k = gorevPaketi(d, ben, { ...g, tarih: teslim }, { durum: "onaylandi", tur: "ozel", ozelId, ozelAd: o.ad, yayinGunu: g.yayinGunu || undefined, ...(g.yayinGunu && g.yayinSaati ? { yayinSaati: g.yayinSaati } : {}), gorev: { veren: ben.id, zaman: z }, gorevZamani: z, stok: undefined });
  if (!k) return null;
  const [p, yeni] = k;
  let son = hareketYaz(yeni, { kisiId: ben.id, tip: "paketGorevVerildi", paketId: p.id, ozelId, veri: { kime: p.muhabirId!, muhabir: p.muhabirId!, tarih: teslim, ad: o.ad } });
  if (g.not?.trim()) son = bahset(son, ben, g.not, { yol: `#/paketler/${p.id}`, baslik: p.baslik });
  kaydet(ozelKayitlariEsitle(son));
  return p.id;
};

/*
 * In-house içerik (kullanıcı: Planlama görevlendirmiyor, talep geçiyor; Output kendisi organize edip yapıyor):
 * muhabirsiz paket, görev postası ve bildirim yok, çıktıda "INHOUSE". Yine de yayının içeriği (`gorev`: kaydı
 * açan ve anı; ozelIcerikMi ona bakıyor) ki yayın gününün planına girsin. Eski düzenin in-house paket
 * önerisi (stok ekibinin dağıttığı) bunun yerine geçti.
 */
export type OzelInhouseGirdisi = Omit<OzelIcerikGirdisi, "muhabirId"> & { ad?: string };
export const ozelIcerikInhouse = (ben: Kisi, ozelId: string, g: OzelInhouseGirdisi): string | null => {
  let d = getir();
  const o = ozelBul(d, ozelId);
  if (!o || !ileriGorevVerebilir(ben) || !g.baslik.trim() || (g.yayinGunu && !ozelIcerikGunuUygun(o, g.yayinGunu))) return null;
  const sonGun = g.yayinGunu || o.bitis || o.tarih;
  const teslim = g.tarih || g.yayinGunu || (o.tarih < bugun() ? bugun() : o.tarih);
  if (teslim > sonGun) return null;
  let kod: string;
  [kod, d] = yeniKod(d);
  const id = kimlik("p");
  const z = simdi();
  const paket: Paket = {
    id,
    kod,
    baslik: g.baslik.trim(),
    aciklama: g.aciklama.trim(),
    sehir: "istanbul",
    inhouse: true,
    ...(g.ad?.trim() ? { muhabirAdi: g.ad.trim() } : {}),
    tur: "ozel",
    ...(g.bicim ? { bicim: g.bicim } : {}),
    sonTarih: teslim,
    sahaGerekli: false,
    durum: "onaylandi",
    ozelId,
    ozelAd: o.ad,
    ...(g.yayinGunu ? { yayinGunu: g.yayinGunu } : {}),
    ...(g.yayinGunu && g.yayinSaati ? { yayinSaati: g.yayinSaati } : {}),
    gorev: { veren: ben.id, zaman: z },
    notlar: formNotuyla([], id, g.not, ben),
    olusturma: z,
    guncelleme: z,
  };
  d = { ...d, paketler: [paket, ...d.paketler] };
  d = hareketYaz(d, { kisiId: ben.id, tip: "paketOlusturuldu", paketId: id, ozelId, veri: { ad: o.ad } });
  kaydet(ozelKayitlariEsitle(d));
  return id;
};

/* In-house içeriği hazır (ya da geri): Output işini kendi yürütüyor, Planlama yalnız sonucu işaretliyor. */
export const inhouseHazirIsaretlenebilir = (ben: Kisi | undefined, p: Paket) =>
  !!ben && !!p.inhouse && ozelIcerikMi(p) && ileriGorevVerebilir(ben) && (p.durum === "onaylandi" || p.durum === "tamamlandi");
export const inhouseHazirIsaretle = (ben: Kisi, id: string, hazir: boolean) => {
  let d = getir();
  const p = paketBul(d, id);
  if (!p || !inhouseHazirIsaretlenebilir(ben, p) || (p.durum === "tamamlandi") === hazir) return false;
  const z = simdi();
  d = paketGuncelle(d, id, (x) => (hazir ? kunyeYaz({ ...x, durum: "tamamlandi", guncelleme: z }, "onaylayan", ben.id, z) : { ...x, durum: "onaylandi", guncelleme: z }));
  d = hareketYaz(d, { kisiId: ben.id, tip: hazir ? "tamamlandi" : "tamamlamaGeriAlindi", paketId: id, ozelId: p.ozelId, ...(p.planId ? { planId: p.planId } : {}) });
  kaydet(ozelKayitlariEsitle(d));
  return true;
};

/*
 * Plansız görev paketini özel yayının içeriğine al (kullanıcı: asistan yayın
 * için görevlendirdiği paketleri plansız görev olarak açtı, yayının İçerik
 * sekmesinde görünmüyordu). Paket yeniden açılmaz, muhabir ve görev aynı kalır:
 * yayına bağlanır, stoktan çıkar, yayın gününün planına girer; teslim yayının
 * son gününden sonraysa ona çekilir. Başka planın hazırında, masanın takibinde
 * ya da planda duran paket bağlanmaz.
 */
export const ozeleBaglanabilir = (ben: Kisi, p: Paket, d: Durum) =>
  ileriGorevVerebilir(ben) &&
  !!p.gorev &&
  !p.ozelId &&
  !p.planId &&
  !p.masaTakibi &&
  !!p.muhabirId &&
  (p.durum === "onaylandi" || p.durum === "uretimde") &&
  !d.planlar.some((x) => x.hazirPaketler.includes(p.id));

export const paketiOzeleBagla = (ben: Kisi, paketId: string, ozelId: string, yayinGunu?: string): boolean => {
  const d = getir();
  const o = ozelBul(d, ozelId);
  const p = d.paketler.find((x) => x.id === paketId);
  if (!o || !p || !ozeleBaglanabilir(ben, p, d) || (yayinGunu && !ozelIcerikGunuUygun(o, yayinGunu))) return false;
  const sonGun = yayinGunu || o.bitis || o.tarih;
  const teslim = !p.sonTarih || p.sonTarih > sonGun ? sonGun : p.sonTarih;
  const { stok: _stok, ...kalan } = p;
  const yeniP: Paket = { ...kalan, tur: "ozel", ozelId: o.id, ozelAd: o.ad, yayinGunu: yayinGunu || undefined, sonTarih: teslim, guncelleme: simdi() };
  let yeni: Durum = { ...d, paketler: d.paketler.map((x) => (x.id === p.id ? yeniP : x)) };
  yeni = hareketYaz(yeni, { kisiId: ben.id, tip: "paketTeslimGunu", paketId: p.id, ozelId: o.id, veri: { kime: p.muhabirId!, yayin: "1", bag: "1", ...(yayinGunu ? { tarih: yayinGunu } : {}), ad: o.ad } });
  kaydet(ozelKayitlariEsitle(yeni));
  return true;
};

/*
 * Yayın gününü sonradan belirle ya da değiştir (boş: TBC). İçerik yeni
 * gününün planına geçer, TBC'de plandan çıkar; teslim yeni günden sonraysa
 * yayın gününe çekilir. Muhabire gün bildirimi.
 */
/*
 * Yayın günü bitmiş içerikte de değişir (kullanıcı: hazır takrir en çok onu bekliyor; plana yazılıp o gün yayına
 * giremeyen içeriğe yeniden gün verilir). Bitmişte teslim günü ve muhabire teslim bildirimi yok, iş bitti.
 */
export const ozelIcerikYayinGunuDegisebilir = (ben: Kisi, p: Paket) =>
  ileriGorevVerebilir(ben) && ozelIcerikMi(p) && (p.durum === "onaylandi" || p.durum === "uretimde" || p.durum === "tamamlandi");

export const ozelIcerikYayinGunu = (ben: Kisi, id: string, gun: string, saat?: string) => {
  const d = getir();
  const p = paketBul(d, id);
  const o = p?.ozelId ? ozelBul(d, p.ozelId) : undefined;
  // Saat yalnız günle: TBC'ye dönen içeriğin saati de düşer; saat verilmezse eskisi kalır.
  const yeniSaat = gun ? (saat ?? p?.yayinSaati ?? "") : "";
  const gunAyni = (p?.yayinGunu ?? "") === gun;
  if (!p || !o || !ozelIcerikYayinGunuDegisebilir(ben, p) || (gun && !ozelIcerikGunuUygun(o, gun)) || (gunAyni && (p.yayinSaati ?? "") === yeniSaat)) return false;
  const bitti = p.durum === "tamamlandi";
  let yeni = paketGuncelle(d, id, (x) => ({
    ...x,
    yayinGunu: gun || undefined,
    yayinSaati: yeniSaat || undefined,
    ...(!bitti && gun && x.sonTarih && x.sonTarih > gun ? { sonTarih: gun } : {}),
    // Yayın bittiğinde "yayınlandı" sayılmış ama yeniden gün verilen içerik yayınlanmamış; yeni günü geçince yine işaretlenir.
    ...(!gunAyni && x.yayinlandi?.ozelId ? { yayinlandi: undefined } : {}),
    guncelleme: simdi(),
  }));
  if (gunAyni) {
    kaydet(yeni);
    return true;
  }
  if (p.muhabirId) yeni = hareketYaz(yeni, { kisiId: ben.id, tip: "paketTeslimGunu", paketId: id, ozelId: o.id, veri: { ...(!bitti && { kime: p.muhabirId }), yayin: "1", ...(gun ? { tarih: gun } : {}), ad: o.ad } });
  kaydet(ozelKayitlariEsitle(yeni));
  return true;
};

/* Kalıp posta gitti (ya da demoda işaretlendi): içerik satırında "gönderildi". */
export const ozelGorevPostasiGitti = (ben: Kisi, paketId: string, e?: { konu: string; metin: string }) => {
  const d = getir();
  const p = paketBul(d, paketId);
  if (!p || !p.ozelId || !ileriGorevVerebilir(ben)) return false;
  kaydet(paketGuncelle(d, paketId, (x) => ({ ...x, takdirBildirimi: postaIzi(ben, e) })));
  return true;
};

/*
 * Paket sayfasındaki görevlendirme postası (takdir.ts → gorevPostasi): muhabiri
 * belli, onaylı ya da üretimdeki paket; görevi veren Planlama (ileri görev
 * verebilen ya da plan düzenleyen) gönderir. İz paketin `takdirBildirimi`'nde,
 * Next Day'in bildirim sayfası ve Görevlendirme kartı aynı izi okuyor.
 */
export const gorevPostasiGonderebilir = (ben: Kisi | undefined, p: Paket) =>
  !!ben &&
  !!p.muhabirId &&
  !p.muhabirTbc &&
  !eskiOzelPaket(p) &&
  (p.durum === "onaylandi" || p.durum === "uretimde") &&
  (p.ozelId ? ileriGorevVerebilir(ben) : ileriGorevVerebilir(ben) || yapabilir(ben, "planDuzenle"));
export const gorevPostasiGitti = (ben: Kisi, paketId: string, e?: { konu: string; metin: string }) => {
  const d = getir();
  const p = paketBul(d, paketId);
  if (!p || !gorevPostasiGonderebilir(ben, p)) return false;
  const yeni = paketGuncelle(d, paketId, (x) => ({ ...x, takdirBildirimi: postaIzi(ben, e) }));
  kaydet(hareketYaz(yeni, { kisiId: ben.id, tip: "takdirBildirildi", paketId, planId: p.planId, ...(p.oneriId && { oneriId: p.oneriId }) }));
  return true;
};

/* --- Özel yayın paketi (eski düzen): in-house (Output'a) ya da dış muhabire, son tarihli talep --- */

export interface OzelPaketGirdisi {
  baslik: string;
  aciklama: string;
  kaynak: "inhouse" | "dis";
  muhabirId?: string;
  sonTarih?: string;
  tur: IcerikTuru;
  bicim?: Bicim;
}

/*
 * Paket önerisi özel yayının içinde kalıyor (genel önerilere karışmıyor);
 * paket ve görev onayla doğuyor. Onaydan önce düzeltilir ve silinir.
 */
export const ozelPaketOnerisiKaydet = (ben: Kisi, ozelId: string, g: OzelPaketGirdisi & { id?: string }): string | null => {
  const d = getir();
  const o = ozelBul(d, ozelId);
  if (!o || !ozelDuzenler(ben) || !g.baslik.trim()) return null;
  if (g.kaynak === "dis" && !kisiBul(d, g.muhabirId)) return null;
  const temiz = {
    baslik: g.baslik.trim(),
    aciklama: g.aciklama.trim(),
    kaynak: g.kaynak,
    muhabirId: g.kaynak === "dis" ? g.muhabirId : undefined,
    sonTarih: g.sonTarih || undefined,
    tur: g.tur,
    bicim: g.bicim ?? "pkg",
  };
  if (g.id) {
    const eski = o.paketOnerileri?.find((x) => x.id === g.id);
    if (!eski || eski.durum !== "oneri") return null;
    return kalemDegistir(ben, ozelId, "paketOnerileri", g.id, (x) => ({ ...x, ...temiz, iz: [...x.iz, izYaz(ben, "duzenlendi")] })) ? g.id : null;
  }
  const id = kimlik("po");
  const oneri: OzelPaketOnerisi = { id, ...temiz, durum: "oneri", iz: [izYaz(ben, "eklendi")] };
  kaydet(hareketYaz(ozelGuncelle(d, ozelId, (x) => ({ ...x, paketOnerileri: [...(x.paketOnerileri ?? []), oneri] })), { kisiId: ben.id, tip: "ozelPaketTalebi", ozelId, veri: { ad: o.ad, ...(temiz.sonTarih ? { tarih: temiz.sonTarih } : {}) } }));
  return id;
};

/** Paket önerisi tek başına onaylanıyor (planın onayını beklemeden); kural planınki (ozOnay). */
export const ozelPaketOnerisiOnaylanabilir = (ben: Kisi | undefined, x: OzelPaketOnerisi) => !!ben && x.durum === "oneri" && planAdimiYapabilir(ben, "ozOnay");

export const ozelPaketOnerisiOnayla = (ben: Kisi, ozelId: string, oneriId: string) => {
  const d = getir();
  const o = ozelBul(d, ozelId);
  const x = o?.paketOnerileri?.find((y) => y.id === oneriId);
  if (!o || !x || !ozelPaketOnerisiOnaylanabilir(ben, x)) return false;
  kaydet(paketOnerisiniOnayla(d, ben, o, x));
  return true;
};

/*
 * Eski düzende onaylanan paketin onayı geri alınıyor (kullanıcı: özel yayın
 * planında onaylanan paket geri alınabilsin): görevi henüz verilmemişse
 * (dış muhabire "Görevlendirildi" işaretlenmemiş, in-house'ta kimseye
 * verilmemiş). Öneriden doğan paket silinir, öneri yeniden onay bekler;
 * önerisiz paket taslağa döner.
 */
export const ozelPaketOnayiGeriAlinabilir = (ben: Kisi | undefined, p?: Paket) => !!ben && !!p && eskiOzelPaket(p) && p.durum === "onaylandi" && ozelPaketAsamasi(p) === "onayli" && planAdimiYapabilir(ben, "ozOnay");

export const ozelPaketOnayGeriAl = (ben: Kisi, ozelId: string, paketId: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  const o = ozelBul(d, ozelId);
  if (!o || !p || p.ozelId !== ozelId || !ozelPaketOnayiGeriAlinabilir(ben, p)) return false;
  const oneri = o.paketOnerileri?.find((x) => x.paketId === paketId);
  if (oneri) {
    d = { ...d, paketler: d.paketler.filter((x) => x.id !== paketId) };
    d = ozelGuncelle(d, ozelId, (y) => ({ ...y, paketOnerileri: (y.paketOnerileri ?? []).map((z) => (z.id === oneri.id ? { ...z, durum: "oneri" as const, paketId: undefined, iz: [...z.iz, izYaz(ben, "durum", { durum: "plan", asama: "onayli", not: "↶" })] } : z)) }));
  } else d = paketGuncelle(d, paketId, (x) => ({ ...x, durum: "taslak", ozelGorevBekliyor: undefined, guncelleme: simdi() }));
  // Hareket yazılmıyor: görev henüz kimseye gitmedi; öneride iz kalıyor.
  kaydet(d);
  return true;
};

/** Öneri kaydından önce doğrudan açılmış taslak paket (eski kayıt) tek başına onaylanıyor. */
export const ozelPaketOnaylanabilir = (ben: Kisi | undefined, p: Paket) => !!ben && !!p.ozelId && p.durum === "taslak" && planAdimiYapabilir(ben, "ozOnay");

export const ozelPaketOnayla = (ben: Kisi, paketId: string) => {
  const d = getir();
  const p = paketBul(d, paketId);
  if (!p || !ozelPaketOnaylanabilir(ben, p)) return false;
  kaydet(ozelPaketiOnayla(d, ben, p));
  return true;
};

/* Paketin ilerleyişi önerinin izine de düşüyor: kontrol listesinde kim, ne zaman. */
const paketOnerisiIzi = (d: Durum, ben: Kisi, p: Paket, durum: string): Durum => {
  const o = p.ozelId ? ozelBul(d, p.ozelId) : undefined;
  if (!o?.paketOnerileri?.some((x) => x.paketId === p.id)) return d;
  return ozelGuncelle(d, o.id, (y) => ({ ...y, paketOnerileri: y.paketOnerileri!.map((x) => (x.paketId === p.id ? { ...x, iz: [...x.iz, izYaz(ben, "durum", { durum })] } : x)) }));
};

/** İşi yapan hazırlamaya başladı: görevlendirildi → hazırlanıyor. Planlama da onun adına işaretleyebiliyor. */
export const ozelPaketBasladi = (ben: Kisi, paketId: string) => {
  const d = getir();
  const p = paketBul(d, paketId);
  if (!p || p.ozelBasladi || !(p.muhabirId ?? p.hazirlayanId) || !ozelPaketTeslimEdebilir(ben, p)) return false;
  const yapan = p.muhabirId ?? p.hazirlayanId;
  const yd = paketOnerisiIzi(paketGuncelle(d, paketId, (x) => ({ ...x, ozelBasladi: simdi(), guncelleme: simdi() })), ben, p, "hazirlaniyor");
  kaydet(hareketYaz(yd, { kisiId: ben.id, tip: "ozelPaketBasladi", paketId, ozelId: p.ozelId, veri: ben.id === yapan ? { sahip: "planlama" } : { kime: yapan! } }));
  return true;
};

/*
 * Dış muhabire görev: onaydan ayrı, Planlama işaretliyor; görev ve
 * bildirim muhabire o an gidiyor. Muhabir başlamadan geri alınabiliyor.
 */
export const ozelGorevVerebilir = (ben: Kisi | undefined, p: Paket, ver: boolean) =>
  !!ben && !!p.ozelId && !!p.muhabirId && p.durum === "onaylandi" && ozelDuzenler(ben) && (ver ? !!p.ozelGorevBekliyor : !p.ozelGorevBekliyor && !p.ozelBasladi);

export const ozelPaketGorevVer = (ben: Kisi, paketId: string, ver: boolean) => {
  let d = getir();
  const p = paketBul(d, paketId);
  if (!p || !ozelGorevVerebilir(ben, p, ver)) return false;
  d = paketGuncelle(d, paketId, (x) => {
    const { ozelGorevBekliyor: _, ...kalan } = x;
    return ver ? kunyeYaz({ ...kalan, guncelleme: simdi() }, "gorevlendiren", ben.id, simdi()) : { ...kalan, ozelGorevBekliyor: true as const, guncelleme: simdi() };
  });
  const o = ozelBul(d, p.ozelId!);
  if (o?.paketOnerileri?.some((x) => x.paketId === p.id))
    d = ozelGuncelle(d, o.id, (y) => ({ ...y, paketOnerileri: y.paketOnerileri!.map((x) => (x.paketId === p.id ? { ...x, iz: [...x.iz, izYaz(ben, "durum", ver ? { durum: "gorevli" } : { durum: "onayli", asama: "gorevli", not: "↶" })] } : x)) }));
  if (ver) d = hareketYaz(d, { kisiId: ben.id, tip: "ozelPaketAtandi", paketId, ozelId: p.ozelId, veri: { kime: p.muhabirId!, ...(p.ozelAd ? { ad: p.ozelAd } : {}), ...(p.sonTarih ? { tarih: p.sonTarih } : {}) } });
  kaydet(d);
  return true;
};

/** Output müdürü in-house paketi ekibinden birine veriyor; değiştirebiliyor da. */
export const ozelPaketAta = (ben: Kisi, paketId: string, kisiId: string) => {
  let d = getir();
  const p = paketBul(d, paketId);
  const k = kisiBul(d, kisiId);
  if (!p || !k || k.pasif || !ozelPaketDagitabilir(ben, p) || p.hazirlayanId === kisiId) return false;
  d = paketOnerisiIzi(paketGuncelle(d, paketId, (x) => kunyeYaz({ ...x, hazirlayanId: kisiId, guncelleme: simdi() }, "gorevlendiren", ben.id, simdi())), ben, p, "gorevli");
  kaydet(hareketYaz(d, { kisiId: ben.id, tip: "ozelPaketAtandi", paketId, ozelId: p.ozelId, veri: { kime: kisiId, ...(p.ozelAd ? { ad: p.ozelAd } : {}), ...(p.sonTarih ? { tarih: p.sonTarih } : {}) } }));
  return true;
};

/** Dış görevlendirme: genel kayıtta "talep", News Gathering'in onayından geçiyor. */
export const ozelGorevlendirme = (ben: Kisi, ozelId: string, g: Omit<Gorevlendirme, "id" | "durum" | "ozelId">): string | null => {
  const d = getir();
  if (!ozelBul(d, ozelId) || !ozelDuzenler(ben) || !g.kisiId || !g.yer.trim()) return null;
  const id = kimlik("gr");
  kaydet(
    hareketYaz(
      { ...d, gorevlendirmeler: [{ ...g, yer: g.yer.trim(), aciklama: g.aciklama.trim(), bitis: g.bitis < g.baslangic ? g.baslangic : g.bitis, id, durum: "talep", ozelId }, ...d.gorevlendirmeler] },
      { kisiId: ben.id, tip: "ozelTalep", ozelId, veri: { sahip: "newsgathering", tarih: g.baslangic } },
    ),
  );
  return id;
};

/** Yapılacak maddeyi işaretle (takvimden ve aylık plandan gelenler de bu listede). */
export const ozelHazirlikIsaretle = (ben: Kisi, ozelId: string, maddeId: string, tamam: boolean) => {
  const d = getir();
  const m = ozelBul(d, ozelId)?.hazirlik.find((x) => x.id === maddeId);
  if (!m || !ozelDuzenler(ben) || m.tamam === tamam) return false;
  kaydet(ozelGuncelle(d, ozelId, (o) => ({ ...o, hazirlik: o.hazirlik.map((x) => (x.id === maddeId ? { ...x, tamam, iz: [...(x.iz ?? []), izYaz(ben, "durum", { durum: tamam ? "tamam" : "acik" })] } : x)) })));
  return true;
};

/* --- Muhasebe (muhasebe.ts). Hareket yazılmaz: hareket kaydını herkes okuyor, anlaşma bilgisi gizli. --- */

const muhasebeYaz = (ben: Kisi, f: (d: Durum) => Durum | null): boolean => {
  if (!muhasebeGorebilir(ben)) return false;
  const d = getir();
  const y = f(d);
  if (!y) return false;
  kaydet(y);
  return true;
};

export const muhasebeTanimKaydet = (ben: Kisi, t: Omit<MuhasebeTanimi, "id"> & { id?: string }) =>
  muhasebeYaz(ben, (d) => {
    const ad = t.ad.trim();
    if (!ad) return null;
    const l = d.muhasebeTanimlari ?? [];
    if (l.some((x) => x.tur === t.tur && x.id !== t.id && x.ad.trim().toLocaleLowerCase("tr") === ad.toLocaleLowerCase("tr"))) return null;
    const yeni: MuhasebeTanimi = { id: t.id ?? kimlik("mt"), tur: t.tur, ad, ...(t.tur === "fiyat" ? { isler: t.isler ?? [] } : {}) };
    return { ...d, muhasebeTanimlari: t.id ? l.map((x) => (x.id === t.id ? yeni : x)) : [...l, yeni] };
  });

export const muhasebeTanimSil = (ben: Kisi, id: string) =>
  muhasebeYaz(ben, (d) => ((d.muhasebeTanimlari ?? []).some((x) => x.id === id) ? { ...d, muhasebeTanimlari: d.muhasebeTanimlari!.filter((x) => x.id !== id) } : null));

export const muhasebeAnlasmaKaydet = (ben: Kisi, a: MuhasebeAnlasmasi) =>
  muhasebeYaz(ben, (d) => {
    const l = d.muhasebeAnlasmalari ?? [];
    const yeni: MuhasebeAnlasmasi = { ...a, degisti: { kisiId: ben.id, zaman: simdi() } };
    return { ...d, muhasebeAnlasmalari: l.some((x) => x.id === a.id) ? l.map((x) => (x.id === a.id ? yeni : x)) : [...l, yeni] };
  });

export const muhasebeAnlasmaSil = (ben: Kisi, kisiId: string) =>
  muhasebeYaz(ben, (d) => ((d.muhasebeAnlasmalari ?? []).some((x) => x.id === kisiId) ? { ...d, muhasebeAnlasmalari: d.muhasebeAnlasmalari!.filter((x) => x.id !== kisiId) } : null));

/** Ayın kapanışı: o aya özel kota, onay ya da ödendi işareti (null kaldırır). */
export const muhasebeKapanisKaydet = (
  ben: Kisi,
  ayi: string,
  kisiId: string,
  degisiklik: { kotaPaket?: number | null; kotaCanli?: number | null; onay?: boolean; odendi?: boolean },
) =>
  muhasebeYaz(ben, (d) => {
    const id = kapanisKimligi(ayi, kisiId);
    const l = d.muhasebeKapanislari ?? [];
    const eski = l.find((x) => x.id === id) ?? { id, ay: ayi, kisiId };
    const iz = { kisiId: ben.id, zaman: simdi() };
    const yeni: MuhasebeKapanisi = { ...eski };
    for (const k of ["kotaPaket", "kotaCanli"] as const)
      if (degisiklik[k] !== undefined) {
        if (degisiklik[k] === null) delete yeni[k];
        else yeni[k] = degisiklik[k]!;
      }
    for (const k of ["onay", "odendi"] as const)
      if (degisiklik[k] !== undefined) {
        if (degisiklik[k]) yeni[k] = iz;
        else delete yeni[k];
      }
    // Ödendi onaydan sonra; onay kalkınca ödendi de kalkar.
    if (yeni.odendi && !yeni.onay) yeni.onay = iz;
    if (degisiklik.onay === false) delete yeni.odendi;
    return { ...d, muhasebeKapanislari: l.some((x) => x.id === id) ? l.map((x) => (x.id === id ? yeni : x)) : [...l, yeni] };
  });

/** İlk kurulum: Excel'den eşlenen satırlar anlaşma olur; listede olmayan para birimi ve ödeme aracı tanım olarak eklenir. */
export const muhasebeIceAktar = (ben: Kisi, satirlar: AnlasmaSatiri[]): number => {
  let n = 0;
  muhasebeYaz(ben, (d) => {
    let tanim = [...(d.muhasebeTanimlari ?? [])];
    const tanimAdi = (tur: "para" | "odeme", ad?: string) => {
      const x = ad?.trim();
      if (!x) return undefined;
      const var_ = tanim.find((t) => t.tur === tur && t.ad.toLocaleLowerCase("tr") === x.toLocaleLowerCase("tr"));
      if (var_) return var_.ad;
      tanim = [...tanim, { id: kimlik("mt"), tur, ad: x }];
      return x;
    };
    const l = [...(d.muhasebeAnlasmalari ?? [])];
    for (const s of satirlar) {
      if (!s.kisiId || !s.tur) continue;
      const eski = l.find((a) => a.id === s.kisiId);
      const yeni: MuhasebeAnlasmasi = {
        ...eski,
        id: s.kisiId,
        tur: s.tur,
        ...(s.tutar !== undefined && { tutar: s.tutar }),
        ...(s.kotaPaket !== undefined && { kotaPaket: s.kotaPaket }),
        ...(s.kotaCanli !== undefined && { kotaCanli: s.kotaCanli }),
        ...(s.para && { para: tanimAdi("para", s.para) }),
        ...(s.odeme && { odeme: tanimAdi("odeme", s.odeme) }),
        degisti: { kisiId: ben.id, zaman: simdi() },
      };
      if (eski) l[l.indexOf(eski)] = yeni;
      else l.push(yeni);
      n++;
    }
    return n ? { ...d, muhasebeAnlasmalari: l, muhasebeTanimlari: tanim } : null;
  });
  return n;
};

/** Newsdesk canlı yayının yapılıp yapılmadığını işaretler (null kaldırır); muhasebe yapılanı sayar. */
export const canliSonuc = (ben: Kisi, canliId: string, durum: "yapildi" | "yapilmadi" | null): boolean => {
  if (!canliSonucIsaretleyebilir(ben)) return false;
  const d = getir();
  const c = d.canliYayinlar.find((x) => x.id === canliId);
  if (!c || (c.sonuc?.durum ?? null) === durum) return false;
  const yeni = { ...c };
  if (durum) yeni.sonuc = { durum, kisiId: ben.id, zaman: simdi() };
  else delete yeni.sonuc;
  kaydet({ ...d, canliYayinlar: d.canliYayinlar.map((x) => (x.id === canliId ? yeni : x)) });
  return true;
};

/*
 * Rotadan çalışma programı (rotaProgrami.ts): dönemin kaydı. Aynı başlangıçlı dönem yenisiyle
 * değişir; eski dönemlerden son üçü kalır (geçmiş program profilde gerekmiyor, kayıt büyümesin).
 */
export const rotaProgramiKaydet = (ben: Kisi, p: Pick<RotaProgrami, "sekme" | "bas" | "bit" | "kisiler" | "eslesmeyen" | "surum">) => {
  if (!(yapabilir(ben, "planDuzenle") || ben.hesapYoneticisi) || !p.bas || !p.bit) return false;
  const d = getir();
  const id = `rota-${p.bas}`;
  const kayit: RotaProgrami = { ...p, id, kisiId: ben.id, zaman: simdi() };
  const kalan = (d.rotaProgramlari ?? []).filter((x) => x.id !== id && x.bit < p.bas).sort((a, b) => b.bas.localeCompare(a.bas)).slice(0, 3);
  kaydet({ ...d, rotaProgramlari: [...kalan, kayit] });
  return true;
};

/*
 * Rapor önerileri tablosunda hücre yerinde düzeltilir (kullanıcı: stok tablosu
 * Excel gibi; stokTablosu.ts). Hücrenin yazıldığı kayıt: teslim günü doğmuş
 * paketin (paketTeslimGunu), yoksa günsüz kalemin, yoksa önerinin tahmini; strap
 * kalem doğduysa kalemin (Weekly ile tablo ayrışmasın), değilse önerinin; işleme,
 * görsel ve masraf önerinin (öneri düzeltme kuralı, ilkHali saklanır).
 */
export type TabloAlani = "strap" | "isleme" | "gorsel" | "masraf" | "teslim" | "program";
type TabloHedefi = { tur: "paket"; p: Paket } | { tur: "kalem"; h: HaftalikPlan; k: HaftalikKalem } | { tur: "oneri"; o: Oneri };

const tabloHedefi = (d: Durum, ben: Kisi, alan: TabloAlani, haftaId: string | undefined, oneriId?: string, kalemId?: string): TabloHedefi | null => {
  const o = oneriId ? oneriBul(d, oneriId) : undefined;
  const h = haftaId ? haftaBul(d, haftaId) : undefined;
  const k = kalemId ? h?.kalemler.find((x) => x.id === kalemId) : undefined;
  const pid = k?.aktarim?.paketId ?? o?.paketId;
  const p = pid ? paketBul(d, pid) : undefined;
  if (alan === "teslim" && p && p.durum !== "iptal") return teslimGunuBelirleyebilir(ben, p) ? { tur: "paket", p } : null;
  if ((alan === "teslim" || alan === "strap") && h && k) {
    if (alan === "teslim" && k.tarih) return null;
    return haftalikDuzenler(ben, h) && !kalemKilitli(h, k) ? { tur: "kalem", h, k } : null;
  }
  // Kalemsiz önerinin metni; paketi doğmuşsa öneri metni artık pakette değil, salt okunur.
  if (o && !p && oneriDuzenleyebilir(ben, o, d)) return { tur: "oneri", o };
  return null;
};

export const tabloHucresiDuzenlenir = (ben: Kisi, alan: TabloAlani, haftaId: string | undefined, oneriId?: string, kalemId?: string) =>
  !!tabloHedefi(getir(), ben, alan, haftaId, oneriId, kalemId);

export const tabloHucresiKaydet = (ben: Kisi, alan: TabloAlani, deger: string, haftaId: string | undefined, oneriId?: string, kalemId?: string): boolean => {
  const d = getir();
  const x = tabloHedefi(d, ben, alan, haftaId, oneriId, kalemId);
  const yeni = deger.trim();
  if (!x) return false;
  if (x.tur === "paket") return !!yeni && paketTeslimGunu(ben, x.p.id, yeni);
  if (x.tur === "kalem") {
    if (alan === "strap" && !yeni && !x.k.metin.trim()) return false;
    if (alan === "teslim" && yeni && !gecerliGun(yeni)) return false;
    kaydet(kalemGuncelle(d, x.h.id, x.k.id, (k) => ({ ...k, ...(alan === "strap" ? { paketBasligi: yeni || undefined } : { teslimGunu: yeni || undefined }) })));
    return true;
  }
  const o = x.o;
  if (alan === "teslim" && yeni && !gecerliGun(yeni)) return false;
  if (alan === "strap" && !yeni && !o.haberBasligi.trim()) return false;
  if (alan === "program" && yeni && !(d.programlar ?? []).some((p) => p.id === yeni)) return false;
  const sinir = alan === "program" ? 64 : alan === "strap" ? ONERI_SINIRI.paketBasligi : alan === "isleme" ? ONERI_SINIRI.islemeFikri : alan === "gorsel" ? ONERI_SINIRI.gorselIsleme : 120;
  if (yeni.length > sinir) return false;
  return oneriDuzenle(ben, o.id, {
    haberBasligi: o.haberBasligi || yeni,
    gelisme: o.gelisme,
    paketBasligi: alan === "strap" ? yeni : o.paketBasligi,
    islemeFikri: alan === "isleme" ? yeni : (o.islemeFikri ?? ""),
    gorselIsleme: alan === "gorsel" ? yeni : (o.gorselIsleme ?? ""),
    teslimTahmini: alan === "teslim" ? yeni : (o.teslimTahmini ?? ""),
    ekMasraf: alan === "masraf" ? yeni : (o.ekMasraf ?? ""),
    programId: alan === "program" ? yeni : (o.programId ?? ""),
    tur: o.tur,
    bicim: o.bicim,
    sahaGerekli: o.sahaGerekli,
  });
};

/*
 * Görevlendirme postasının tablosundan düzeltme (kullanıcı: maildeki tabloda yapılan değişiklik paketin aslında da
 * olsun). Posta kesinleşmeden sonra gidiyor: kalem kilitli, paket doğmuş, tablonun kendi düzeltmesi
 * (tabloHucresiKaydet) o anda kapalı. Burada aynı bilgi durduğu her kayda birlikte yazılır (öneri, kalem, paket);
 * yoksa tablo bir şey, paket sayfası başka şey söylerdi. Yetki postayı gönderenin; posta gittiyse ya da paket
 * bittiyse değişmez.
 */
const gorevTablosuKaydi = (d: Durum, ben: Kisi, haftaId: string, kalemId: string) => {
  const h = haftaBul(d, haftaId);
  const k = h?.kalemler.find((x) => x.id === kalemId);
  if (!k || k.tarih || k.takdirBildirimi || !yapabilir(ben, "haftalikDuzenle")) return null;
  const p = d.paketler.find((x) => x.haftalikKalemId === kalemId && x.durum !== "iptal");
  if (p?.durum === "tamamlandi" || p?.takdirBildirimi) return null;
  const o = oneriBul(d, k.oneriId);
  return { p, o: o && oneriDuzenleyebilir(ben, o, d) ? o : undefined, onerili: !!k.oneriId };
};
export const gorevTablosuDuzenlenir = (ben: Kisi, haftaId: string, kalemId: string, alan: TabloAlani): boolean => {
  const d = getir();
  const x = gorevTablosuKaydi(d, ben, haftaId, kalemId);
  if (!x || (x.onerili && !x.o)) return false;
  if (alan === "teslim") return !x.p || teslimGunuBelirleyebilir(ben, x.p);
  if (alan === "gorsel") return !!x.o;
  // Kalemli masraf (çekim, ulaşım…) serbest metne çevrilmez; kalemler önerinin penceresinde.
  if (alan === "masraf") return !!x.o && !x.o.masraflar?.length && !x.p?.masraflar?.length;
  if (alan === "program") return !x.p?.programBolumu && (d.programlar ?? []).some((p) => !p.pasif);
  return true;
};
export const gorevTablosuKaydet = (ben: Kisi, haftaId: string, kalemId: string, alan: TabloAlani, deger: string): boolean => {
  if (!gorevTablosuDuzenlenir(ben, haftaId, kalemId, alan)) return false;
  let d = getir();
  const { p, o } = gorevTablosuKaydi(d, ben, haftaId, kalemId)!;
  const yeni = deger.trim();
  const bos = yeni || undefined;
  if (alan === "teslim") {
    if (!gecerliGun(yeni) || yeni < bugun()) return false;
    // Doğmuş pakette kendi eylemi: muhabire yeni gün bildirilir.
    if (p && !paketTeslimGunu(ben, p.id, yeni)) return false;
    kaydet(kalemGuncelle(getir(), haftaId, kalemId, (x) => ({ ...x, teslimGunu: yeni })));
    return true;
  }
  if (alan === "strap" && !yeni) return false;
  if (alan === "program" && yeni && !(d.programlar ?? []).some((x) => x.id === yeni)) return false;
  const sinir = alan === "strap" ? ONERI_SINIRI.paketBasligi : alan === "isleme" ? ONERI_SINIRI.islemeFikri : alan === "gorsel" ? ONERI_SINIRI.gorselIsleme : 120;
  if (yeni.length > sinir) return false;
  if (o) {
    const g: Partial<Oneri> = alan === "strap" ? { paketBasligi: yeni } : alan === "isleme" ? { islemeFikri: bos } : alan === "gorsel" ? { gorselIsleme: bos } : alan === "masraf" ? { ekMasraf: bos } : { programId: bos };
    const ilkHali = o.ilkHali ?? { haberBasligi: o.haberBasligi, gelisme: o.gelisme, ...(o.paketBasligi && { paketBasligi: o.paketBasligi }) };
    d = { ...d, oneriler: d.oneriler.map((x) => (x.id === o.id ? { ...x, ilkHali, ...g } : x)) };
    d = hareketYaz(d, { kisiId: ben.id, tip: "oneriDuzenlendi", oneriId: o.id, veri: { onceki: o.haberBasligi } });
  }
  // Önerisi olmayan işin işlemesi kalemin metni (satirKur), paketinki açıklaması.
  const kg: Partial<HaftalikKalem> = alan === "strap" ? { paketBasligi: yeni } : !o && alan === "isleme" ? { metin: yeni } : !o && alan === "program" ? { programId: bos } : {};
  if (Object.keys(kg).length) d = kalemGuncelle(d, haftaId, kalemId, (x) => ({ ...x, ...kg }));
  const pg: Partial<Paket> =
    !p ? {} : alan === "strap" ? { baslik: yeni } : alan === "isleme" ? (o ? (p.planIsleme && { planIsleme: bos }) || {} : { aciklama: yeni }) : alan === "gorsel" && p.planGorsel ? { planGorsel: bos } : {};
  if (p && Object.keys(pg).length) d = paketGuncelle(d, p.id, (x) => ({ ...x, ...pg, guncelleme: simdi() }));
  kaydet(d);
  return true;
};

/* --- Next Day serbest belgesi (serbestBelge.ts, ekranlar/nextday/SerbestPlan.tsx) --- */

/*
 * Belgenin Yjs durumunu yazmak. Birleştirme ekranda (Y.mergeUpdates, yjs ana pakete girmesin diye):
 * gelen durum kayıttakini ve yazanın değişikliğini birlikte taşıyor. Hareket kaydı yalnız belge ilk
 * açılınca: yazı birkaç saniyede bir kaydediliyor, her kayıt geçmişe düşseydi plan geçmişi dolardı.
 * Yetki plan ekranıyla aynı (planın içeriğini düzenleyen).
 */
/*
 * Belgenin sahibi Next Day planı ya da Weekly (kullanıcı: aynı sistem Weekly'de de): yazma yetkisi
 * planın içeriğini ya da haftayı düzenleyenin; varlık (imleç) için Next Day'de operasyon da.
 */
const serbestYazar = (d: Durum, ben: Kisi, belgeId: string, varlik = false) => {
  const plan = planBul(d, belgeId);
  if (plan) return planIcerikDuzenler(ben, plan) || (varlik && planOperasyonDuzenler(ben, plan));
  const hafta = d.haftalik.find((h) => h.id === belgeId);
  return !!hafta && haftalikDuzenler(ben, hafta);
};
export const serbestDurumYaz = (ben: Kisi, planId: string, yjs: string, kaynak?: string): boolean => {
  const d = getir();
  if (!serbestYazar(d, ben, planId) || !yjs) return false;
  const eski = serbestBelgeBul(d, planId);
  if (eski?.yjs === yjs) return true;
  const yeni: SerbestBelge = { ...(eski ?? { id: serbestBelgeKimligi(planId), planId }), yjs, ...(kaynak && { kaynak }), guncelleyen: ben.id, guncelleme: simdi() };
  // Eski sürümün parçaları JSON'a çevrilip Yjs'e geçti: bir daha okunmasın.
  delete yeni.bloklar;
  const liste = d.serbestBelgeler ?? [];
  const sonra: Durum = { ...d, serbestBelgeler: eski ? liste.map((b) => (b === eski ? yeni : b)) : [...liste, yeni] };
  kaydet(eski?.yjs ? sonra : hareketYaz(sonra, { kisiId: ben.id, tip: "serbestBelgeAcildi", planId }));
  return true;
};

/*
 * Belgede yazanın varlığı (imleç ve "şu an burada"): kişi başına tek kayıt, 15 sn'de bir ve imleç
 * değişince. Aynı planın bayatlamış (10 dk) kayıtları da temizlenir: ayrılan tarayıcı silemeden kapandıysa.
 */
export const serbestVarlikYaz = (ben: Kisi, planId: string, istemci: number, imlec?: unknown): boolean => {
  const d = getir();
  if (!serbestYazar(d, ben, planId, true)) return false;
  const id = serbestVarlikKimligi(planId, ben.id, istemci);
  const simdiMs = Date.now();
  const kalan = (d.serbestVarliklar ?? []).filter((x) => x.id !== id && !(x.planId === planId && simdiMs - Date.parse(x.zaman) > 600_000));
  kaydet({ ...d, serbestVarliklar: [...kalan, { id, planId, kisiId: ben.id, istemci, ...(imlec !== undefined && { imlec }), zaman: new Date(simdiMs).toISOString() }] });
  return true;
};
export const serbestVarlikSil = (ben: Kisi, planId: string, istemci: number) => {
  const d = getir();
  const id = serbestVarlikKimligi(planId, ben.id, istemci);
  if (!(d.serbestVarliklar ?? []).some((x) => x.id === id)) return false;
  kaydet({ ...d, serbestVarliklar: (d.serbestVarliklar ?? []).filter((x) => x.id !== id) });
  return true;
};

/*
 * Weekly'nin serbest belgesinde dosya başlığının karşılığı (kullanıcı: Weekly'de de aynı sistem): yeni
 * kalem imlecin üstündeki ara başlığın dosyasına girer; havuzda aynı adlı dosya yoksa açılır, haftanın
 * dosyalarına eklenir. Döner: dosyanın (başlığın) kimliği.
 */
export const haftaDosyasiBagla = (ben: Kisi, haftaId: string, ad: string): string | null => {
  let d = getir();
  const hafta = haftaBul(d, haftaId);
  if (!hafta || !haftalikDuzenler(ben, hafta) || !ad.trim()) return null;
  let baslikId: string | undefined;
  [baslikId, d] = dosyaAc(d, ad.trim());
  if (!baslikId) return null;
  d = haftayaDosya(d, haftaId, baslikId);
  kaydet(d);
  return baslikId;
};

/*
 * Serbest belgenin satırlarından plana (kullanıcı: serbest yazım planın öbür öğeleriyle koordineli; 2. aşama):
 * başlık, gelişme ve başlığın muhabirleri. İşlemleri serbestBag.ts çıkarır (kimlikler orada verilir ki satır
 * aynı kayda bağlansın); burada her biri kendi yetkisiyle (başlık ve muhabir plan içeriği, gelişme operasyon)
 * tek kayıtla uygulanır. Uygulanamayan işlem atlanır.
 */
export const serbestPlanEsitle = (ben: Kisi, planId: string, islemler: SerbestIslem[]) => {
  let d = getir();
  const plan = planBul(d, planId);
  if (!plan || !islemler.length) return false;
  const icerik = planIcerikDuzenler(ben, plan);
  const operasyon = planOperasyonDuzenler(ben, plan);
  const pbVar = (pbId?: string) => !pbId || !!planBul(d, planId)?.basliklar.some((b) => b.id === pbId);
  const muhabirler = (pbId: string, f: (m: PlanMuhabiri[]) => PlanMuhabiri[]) => (d = planGuncelle(d, planId, (p) => pbGuncelle(p, pbId, f)));
  const oneriler: (string | undefined)[] = [];
  for (const x of islemler) {
    if (x.tur === "baslik") {
      if (!icerik) continue;
      if (!baslikBul(d, x.baslikId)) d = { ...d, basliklar: [...d.basliklar, { id: x.baslikId, ad: x.ad.trim(), aktif: true }] };
      else d = { ...d, basliklar: d.basliklar.map((b) => (b.id === x.baslikId && !b.aktif ? { ...b, aktif: true } : b)) };
      d = planGuncelle(d, planId, (p) => (p.basliklar.some((b) => b.id === x.pbId || b.baslikId === x.baslikId) ? p : { ...p, basliklar: [...p.basliklar, { id: x.pbId, baslikId: x.baslikId, muhabirler: [] }] }));
    } else if (x.tur === "gelismeEkle") {
      if (!operasyon || !pbVar(x.pbId) || d.gelismeler.some((g) => g.id === x.id)) continue;
      const g: Gelisme = {
        ...(x.eski ?? { kaynakTuru: "diger", kaynakAdi: "", tarih: new Date(`${plan.tarih}T00:00`).toISOString() }),
        id: x.id,
        planId,
        planBaslikId: x.pbId,
        yer: x.yer,
        metin: x.metin,
        onceki: undefined,
        devir: undefined,
      };
      d = { ...d, gelismeler: [...d.gelismeler, g] };
    } else if (x.tur === "gelismeGuncelle") {
      if (!operasyon || !pbVar(x.pbId)) continue;
      d = { ...d, gelismeler: d.gelismeler.map((g) => (g.id === x.id && g.planId === planId ? { ...g, planBaslikId: x.pbId, yer: x.yer, metin: x.metin, onceki: undefined, devir: undefined } : g)) };
    } else if (x.tur === "gelismeSil") {
      const g = d.gelismeler.find((y) => y.id === x.id && y.planId === planId);
      if (!operasyon || !g || !oneriBagiSilinir(ben, g.oneriId)) continue;
      // Altındaki PKG silinmez, başlığın PKG'sine iner (gelismeSil ile aynı).
      d = { ...d, paketler: d.paketler.map((p) => (p.gelismeId === g.id ? { ...p, gelismeId: undefined } : p)), gelismeler: d.gelismeler.filter((y) => y.id !== g.id) };
      oneriler.push(g.oneriId);
    } else if (x.tur === "muhabirEkle") {
      if (!icerik || !pbVar(x.pbId)) continue;
      muhabirler(x.pbId, (m) => (m.some((y) => y.kisiId === x.kisiId) ? m : [...m, { kisiId: x.kisiId, ...(x.yer && { yer: x.yer }) }]));
      d = planGuncelle(d, planId, (p) => ({ ...p, basliklar: p.basliklar.map((b) => (b.id === x.pbId && b.muhabirTbc ? { ...b, muhabirTbc: undefined } : b)) }));
    } else if (x.tur === "muhabirCikar") {
      if (!icerik) continue;
      muhabirler(x.pbId, (m) => m.filter((y) => y.kisiId !== x.kisiId));
    } else if (x.tur === "muhabirYer") {
      if (!icerik) continue;
      muhabirler(x.pbId, (m) => m.map((y) => (y.kisiId === x.kisiId ? { ...y, yer: x.yer, onceki: undefined, devir: undefined } : y)));
    } else if (x.tur === "paketGuncelle") {
      // Yalnız bu planın, değerlendirmedeki paketi (onaydan sonrası paketin kendi yerinden; serbestBag.ts → paketAcik).
      const p = d.paketler.find((y) => y.id === x.id);
      if (!icerik || !p || p.planId !== planId || (p.durum !== "taslak" && p.durum !== "degerlendiriliyor") || !pbVar(x.alanlar.planBaslikId)) continue;
      d = paketGuncelle(d, p.id, (y) => ({ ...y, ...x.alanlar }));
    }
  }
  kaydet(oneriler.length ? oneriBaglariniTazele(d, oneriler, ben) : d);
  return true;
};

/*
 * Belgedeki başlığın plandaki karşılığı (kullanıcı: yeni paket hangi başlığın altındaysa klasikte de o
 * başlığın altında görünsün). Plan başlığı adından bulunur; planda yoksa başlık havuzundaki aynı adlı
 * (yoksa yeni) başlık plana eklenir. Döner: plan başlığının kimliği.
 */
export const serbestBaslikBagla = (ben: Kisi, planId: string, ad: string): string | null => {
  let d = getir();
  const plan = planBul(d, planId);
  const temiz = ad.trim();
  if (!plan || !planIcerikDuzenler(ben, plan) || !temiz) return null;
  const ayni = (x: string) => x.trim().replace(/\s+/g, " ") === temiz.replace(/\s+/g, " ");
  const var_ = plan.basliklar.find((pb) => ayni(baslikBul(d, pb.baslikId)?.ad ?? ""));
  if (var_) return var_.id;
  let baslikId: string | undefined;
  [baslikId, d] = dosyaAc(d, temiz);
  if (!baslikId) return null;
  const pbId = kimlik("pb");
  const bid = baslikId;
  d = planGuncelle(d, planId, (p) => (p.basliklar.some((b) => b.baslikId === bid) ? p : { ...p, basliklar: [...p.basliklar, { id: pbId, baslikId: bid, muhabirler: [] }] }));
  kaydet(d);
  return planBul(d, planId)?.basliklar.find((b) => b.baslikId === bid)?.id ?? null;
};

/* --- Üretim aşamaları postadan (kullanıcı: planlama dışında kimse sistemi kullanmasa da aşamalar kayda geçsin) --- */

/*
 * Postayla otomatik kayıt hata payı taşır, kimse sorumlu tutulmaz: hareketler sistemin adıyla, aşamaya
 * `postaIle` işareti (kutuda "Posta yoluyla · otomatik", süre kimseye yazılmaz), künye yazılmaz.
 */
const postaIleIsaretle = (x: Paket, asamalar: string[], zaman: string, kimden?: string): Paket =>
  asamalar.length ? { ...x, postaIle: { ...(x.postaIle ?? {}), ...Object.fromEntries(asamalar.map((a) => [a, { zaman, ...(kimden && { kimden }) }])) } } : x;

/* Metin durağının bekleyen parçaları postayla hazır sayılır; metin birleşir. */
const metniPostaIleGec = (d: Durum, paketId: string, zaman: string, kimden?: string): Durum => {
  const p = paketBul(d, paketId);
  if (!p) return d;
  const parcalar = (p.parcalar ?? []).map((y): MetinParcasi => (y.asama === "tamam" ? y : { ...ustlenmesiz(y), asama: "tamam", posta: { zaman, gecti: true } }));
  const metinDuragi = p.adim;
  d = paketGuncelle(d, paketId, (x) => postaIleIsaretle({ ...x, parcalar, ...(parcalar.length && { metin: parcalar.map((y) => `${y.ad}\n${y.metin}`).join("\n\n") }) }, metinDuragi ? [metinDuragi] : [], zaman, kimden));
  return hareketYaz(d, { kisiId: SISTEM, tip: "postaIleGecti", paketId, planId: p.planId, veri: { posta: "1", ...(kimden && { ad: kimden }) } });
};

const PARCA_ADI: Record<"intro" | "metin" | "stand", string> = { intro: "Intro", metin: "Metin", stand: "Stand" };

/*
 * Muhabirin postasındaki metin parçaları (mukaddime, metin, stand) metin durağına, ilgili kontrole düşer
 * (parcaIlkAsama). Yalnız paket metin durağındayken; aynı türden parça zaten gönderilmişse (kontrolde ya da
 * hazır) yazılmaz, muhabire iade edilmiş parçanın yerine geçer. Hareket muhabirin adıyla (işi o gönderdi).
 */
export const postaMetniniIsle = (ben: Kisi | undefined, gelen: GelenEposta, mesajId?: string): boolean => {
  if (!ben || !postaGorebilir(ben)) return false;
  let d = getir();
  const p = postaninPaketi(d, gelen, true);
  if (!p || p.durum !== "uretimde" || adimTuru(p) !== "metin" || !parcaliMi(p)) return false;
  const muhabir = kisiBul(d, p.muhabirId);
  if (!muhabir) return false;
  const gelenler = postaParcalari(yeniMetin(gelen.metin) || gelen.metin);
  if (!gelenler.length) return false;
  const zaman = gelen.zaman ?? simdi();
  const ilk = parcaIlkAsama(p);
  let parcalar = [...(p.parcalar ?? [])];
  const yeni: MetinParcasi[] = [];
  for (const g of gelenler) {
    const eski = parcalar.find((x) => parcaTuru(x) === g.tur);
    if (eski && eski.asama !== "muhabir") continue;
    const parca: MetinParcasi = { id: eski?.id ?? kimlik("mp"), ad: eski?.ad ?? PARCA_ADI[g.tur], metin: g.metin, ilk: g.metin, asama: ilk, tur: g.tur, posta: { zaman } };
    parcalar = eski ? parcalar.map((x) => (x === eski ? parca : x)) : [...parcalar, parca];
    yeni.push(parca);
  }
  if (!yeni.length) return false;
  d = paketGuncelle(d, p.id, (x) => parcalariYaz(x, parcalar));
  for (const parca of yeni) d = parcaHareketi(d, muhabir, p, "parcaGeldi", parca, parcaSahibi(p, ilk), { posta: "1", ...(mesajId && { mesaj: mesajId }) });
  return kaydet(d);
};

/* Postanın günü (yerel): slug geldiği gün yayınlandı. */
const postaGunu = (zaman: string) => yerelGun(zaman);

/*
 * Slug (kullanıcı: yazışmanın son aşaması; Media Manager'ın postasıyla geliyor): yazışmadaki kim gönderirse.
 * Paketin slug'ı yazılır, kalan aşamalar postayla geçilir, üretim tamamlanır (yayına hazır sayılır). Plandaki
 * ya da özel yayındaki paket (stok paketi de plana girmişse) postanın günüyle yayınlandı; plana girmemiş stok
 * paketi stokta bekler. Slug zaten aynıysa bir şey yapılmaz.
 */
/* Slug postasının kapatacağı paket (kural aşağıda); saf: geriye dönük sayım da bunu soruyor. */
const slugKapanisi = (d: Durum, gelen: GelenEposta): { p: Paket; slug: string; yalniz?: true } | null => {
  const slug = slugAyikla(yeniMetin(gelen.metin) || gelen.metin, gelen.ekler ?? []);
  if (!slug) return null;
  /*
   * Kesin bağlar (kullanıcı: tahmin kuralları sağlıklı değil): önce postadaki video bağlantısı paketin videosu
   * (postaVideo.ts → videoBaglantisininPaketi), değilse görev yazışması (konu gönderilen görev postasınınki) ya da
   * slug paketin kayıtlı slug'ı. Şablon konusu ve strap benzerliği kapatmaz.
   */
  const cekirdek = postaKonuCekirdegi(gelen.konu);
  const yazismadan = (x: Paket | null) => !!x && (x.slug?.toUpperCase() === slug || (!!x.takdirBildirimi?.konu && postaKonuCekirdegi(x.takdirBildirimi.konu) === cekirdek));
  const adayYazisma = postaninPaketi(d, gelen, false, slug, true);
  const p = videoBaglantisininPaketi(d, gelen.metin) ?? (yazismadan(adayYazisma) ? adayYazisma : null);
  if (!p) return null;
  /*
   * Kapanış Newsdesk'in ya da Media Manager'ın slug postasıyla (gerçek yazışmalarda sıra: muhabir metin ve video,
   * Newsdesk slug, Media Manager slug). Planlama slug'ı bazen görev postasında baştan yazıyor, muhabir de
   * anabiliyor: onların postası paketi kapatmaz.
   */
  const kimdenAdres = gelen.kimden.trim().toLowerCase();
  const gonderen = d.kisiler.find((k) => [k.eposta, k.kurumEposta, k.kisiselEposta].some((a) => a?.trim().toLowerCase() === kimdenAdres));
  if (gonderen && (gonderen.id === p.muhabirId || izinBirimi(gonderen.birim) === "planlama")) return null;
  const hazirPlanVar = d.planlar.some((x) => x.hazirPaketler.includes(p.id));
  // Zaten kapanmış: slug aynı, tamamlanmış, plandaysa yayını kayıtlı.
  if (p.slug === slug && p.durum === "tamamlandi" && (p.yayinlandi || !(p.planId || p.ozelId || hazirPlanVar))) return null;
  // Başka işin kodu (aynı iplikte geçebiliyor) paketin slug'ının üstüne yazılmaz; düzeltilmiş hali yazılır.
  if (p.slug && !ayniIsinSlugu(p.slug, slug)) return null;
  // Elle girilmiş slug değişmez (kullanıcı: veri kaybı olmasın); postanın değiştirebildiği yalnız postanın yazdığı.
  if (p.slug && p.slug !== slug && !p.postaIle?.slug) return null;
  /*
   * Plana girmemiş stok ve özel yayın paketi (kullanıcı: karıştırma; ama slug postada görünüyorsa çekilsin):
   * yalnız slug yazılır; kapanış ve yayın işareti plana girince.
   */
  if (ayriPaket(d, p)) return p.slug === slug ? null : { p, slug, yalniz: true };
  return { p, slug };
};

export const postaSlugunuIsle = (ben: Kisi | undefined, gelen: GelenEposta): boolean => {
  if (!ben || !postaGorebilir(ben)) return false;
  let d = getir();
  const k = slugKapanisi(d, gelen);
  if (!k) return false;
  const { p, slug } = k;
  if (k.yalniz) return kaydet(paketGuncelle(d, p.id, (x) => ({ ...x, slug, guncelleme: simdi() })));
  const zaman = gelen.zaman ?? simdi();
  // Postayla kapanmış pakete düzeltilmiş slug (Media Manager'ın son hali): yalnız slug, ikinci kapanış hareketi yok.
  if (p.postaIle?.slug && p.durum === "tamamlandi") return kaydet(paketGuncelle(d, p.id, (x) => ({ ...x, slug, guncelleme: simdi() })));
  const kimden = gelen.kimdenAd || gelen.kimden;
  const hazirPlan = d.planlar.find((x) => x.hazirPaketler.includes(p.id));
  const planId = p.planId ?? hazirPlan?.id;
  // Kalan aşamalar: üretimdeyse şimdiki adımdan sonuna; balonsuz pakette sade akışın sonu.
  const liste = asamaListesi(p);
  // Balonsuz pakette muhabirin adımı onundur (postayla teslim etti); otomatik olan yalnız kapanış.
  const kalan = sadeAkis(p) ? ["sade-tamam"] : liste.filter((a) => a.durum !== "gecti").map((a) => a.id);
  const parcalar = p.parcalar?.map((y): MetinParcasi => (y.asama === "tamam" ? y : { ...ustlenmesiz(y), asama: "tamam", posta: { zaman, gecti: true } }));
  d = paketGuncelle(d, p.id, (x) => {
    const { hazirlaniyor: _h, ...y } = x;
    const bitti = x.durum === "tamamlandi";
    return postaIleIsaretle(
      {
        ...y,
        slug,
        ...(parcalar && { parcalar }),
        ...(!bitti && { durum: "tamamlandi" as const, adim: undefined }),
        ...(!x.yayinaHazir && x.uretim && { yayinaHazir: { kisiId: SISTEM, zaman } }),
        // Yayın günü slug'daki gün (gerçek postalarda plan günüyle ayrışabiliyor), yoksa postanın günü.
        ...(!x.yayinlandi && (planId || x.ozelId) && { yayinlandi: { ...(planId && { planId }), ...(x.ozelId && { ozelId: x.ozelId }), tarih: slugGunu(slug, postaGunu(zaman)) ?? postaGunu(zaman), kisiId: SISTEM } }),
        guncelleme: simdi(),
      },
      // "slug": kapanışın kendisi (önceden bitmiş pakette de); Media Manager'ın düzelttiği slug ikinci kez kapatmasın.
      [...(bitti ? [] : kalan), "slug"],
      zaman,
      kimden,
    );
  });
  return kaydet(hareketYaz(d, { kisiId: SISTEM, tip: "postaIleTamamlandi", paketId: p.id, planId: p.planId, veri: { posta: "1", kod: slug, ad: kimden } }));
};

/*
 * Geçmiş postalardan aşamalar (kullanıcı: kayıtlı paketler de görev yazışmalarından güncellensin; gerçek veride
 * önce bellekte denendi, rapor kullanıcıya sunuldu). Yazışma sırasıyla, en eskiden: metin, video, slug; yeni
 * postadaki kuralın aynısı. `say`: yazmadan, slug'la kapanacak paket sayısı (onay penceresi için).
 */
const gelenPostalar = (d: Durum) =>
  (d.postaMesajlari ?? [])
    .filter((m) => !m.giden)
    .sort((a, b) => a.zaman.localeCompare(b.zaman))
    .map((m): GelenEposta & { id: string } => ({ id: m.id, kimden: m.kimden, kimdenAd: m.kimdenAd, konu: m.konu, metin: m.tamMetin || m.metin, zaman: m.zaman, mesajKimligi: m.mesajKimligi, ekler: m.ekler }));

export const gecmisPostaAsamaSayisi = (ben: Kisi): number => {
  if (!postaGorebilir(ben) || !yapabilir(ben, "paketGorevVer")) return 0;
  const d = getir();
  const ids = new Set<string>();
  for (const g of gelenPostalar(d)) {
    const k = slugKapanisi(d, g);
    if (k && !k.yalniz && !k.p.postaIle?.slug) ids.add(k.p.id);
  }
  return ids.size;
};

export const gecmisPostaAsamalari = (ben: Kisi): { kapanan: number; video: number; metin: number } | null => {
  if (!postaGorebilir(ben) || !yapabilir(ben, "paketGorevVer")) return null;
  const once = new Set(getir().paketler.filter((p) => p.postaIle?.slug).map((p) => p.id));
  let video = 0, metin = 0;
  for (const g of gelenPostalar(getir())) {
    if (postaMetniniIsle(ben, g, g.id)) metin++;
    // Geçmiş: telefon çalmaz (günler önceki video "şimdi geldi" demesin).
    const v = postaVideosunuIsle(ben, g, true);
    if (v === "ilerledi" || v === "yazildi") video++;
    postaSlugunuIsle(ben, g);
  }
  const kapanan = getir().paketler.filter((p) => p.postaIle?.slug && !once.has(p.id)).length;
  return { kapanan, video, metin };
};
