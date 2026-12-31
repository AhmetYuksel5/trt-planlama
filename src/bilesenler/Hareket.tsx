import { virgul } from "../cikti";
import { konuAnahtari, konuBasligi } from "../mesajlasma";
import { birimAdi, gorevAdi, muhabirEkraniMi } from "../yapi";
import { hareketKutusu } from "../akis";
import { ArrowRight } from "lucide-react";
import { ADIM_ADI, ASAMALAR, ASAMA_ADI, adimAdi, type UretimAdimi } from "../akis";
import { aralikYaz, gecenSure, saatYaz, tarihYaz, useDil, type Anahtar } from "../dil";
import { haftaSonu, kalemAdi } from "../haftalik";
import { gunEkle, yerelGun } from "../tarih";
import { BICIM_ADI, IS_DURUM_ADI, ONERI_DURUM_ADI, TUR_ADI } from "../etiketler";
import { SISTEM, faaliyetBul, haftaBul, kisiBul, oneriBul, paketBul, planBul, type BaglantiTuru, type Bicim, type Birim, type IcerikTuru, type Durum, type Hareket, type HareketTipi, type IsDurumu, type OneriDurum, type Paket } from "../veri";
import { Avatar, Icerik, Rozet } from "./Parcalar";
import { useBen } from "../oturum";
import { sayfaGorebilir } from "../yetki";

/**
 * Hareket kaydının ekrandaki hali.
 *
 * Kayıt metin saklamıyor; tipi ve verisi dil tablosundaki şablondan
 * cümleye dönüyor. Böylece aynı geçmiş üç dilde de okunuyor ve sonradan
 * bir sözcük değişirse eski kayıtlar da yeni sözcükle görünüyor.
 */

const SABLON: Record<HareketTipi, Anahtar> = {
  cagriHazirlandi: "hrCagri",
  oneriGeldi: "hrOneriGeldi",
  oneriDegerlendirmede: "hrOneriDegerlendirmede",
  oneriPlandanCikarildi: "hrOneriPlandanCikarildi",
  oneriPlanaEklendi: "hrOneriPlanaEklendi",
  oneriReddedildi: "hrOneriReddedildi",
  oneriSonra: "hrOneriSonra",
  geriDonus: "hrGeriDonus",
  takipTamamlandi: "hrTakipTamamlandi",
  tamamlamaGeriAlindi: "hrTamamlamaGeriAlindi",
  planOlusturuldu: "hrPlanOlusturuldu",
  planKopyalandi: "hrPlanKopyalandi",
  planGeriAlindi: "hrPlanGeriAlindi",
  planYinelendi: "hrPlanYinelendi",
  planIceAktarildi: "hrPlanIceAktarildi",
  imlaDuzeltildi: "hrImlaDuzeltildi",
  kisiSilindi: "hrKisiSilindi",
  kayitTemizlendi: "hrKayitTemizlendi",
  oneriSilindi: "hrOneriSilindi",
  ozelSilindi: "hrOzelSilindi",
  baslikBirlestirildi: "hrBaslikBirlestirildi",
  planlarBirlestirildi: "hrPlanlarBirlestirildi",
  serbestBelgeAcildi: "hrSerbestBelgeAcildi",
  serbestCipEklendi: "hrSerbestCipEklendi",
  serbestCipCikarildi: "hrSerbestCipCikarildi",
  gorevKaydedildi: "hrGorevKaydedildi",
  isAtandi: "hrIsAtandi",
  talimatTeslim: "hrTalimatTeslim",
  talimatKabul: "hrTalimatKabul",
  talimatGeriGonderildi: "hrTalimatGeri",
  talimatMesaji: "hrTalimatMesaji",
  talimatOzelNot: "hrTalimatOzelNot",
  talimatHatirlatma: "hrTalimatHatirlatma",
  isDurumu: "hrIsDurumu",
  kisiTayinEdildi: "hrKisiTayinEdildi",
  kayitOnaylandi: "hrKayitOnaylandi",
  yapiYayinlandi: "hrYapiYayinlandi",
  oneriMuhabireGonderildi: "hrOneriMuhabireGonderildi",
  oneriMuhabirAtandi: "hrOneriMuhabirAtandi",
  teklifKabulEdildi: "hrTeklifKabulEdildi",
  teklifReddedildi: "hrTeklifReddedildi",
  oneriGeriCekildi: "hrOneriGeriCekildi",
  oneriTakibeAlindi: "hrOneriTakipteKaldi",
  takipSatiriEklendi: "hrTakipSatiriEklendi",
  oneriAsamayaDondu: "hrOneriAsamayaDondu",
  paketReddedildi: "hrPaketReddedildi",
  paketSartliKabul: "hrPaketSartliKabul",
  paketGorevVerildi: "hrPaketGorevVerildi",
  paketTeslimGunu: "hrPaketTeslimGunu",
  paketTuruDegisti: "hrPaketTuruDegisti",
  sonucHatirlatildi: "hrSonucHatirlatildi",
  fikraGeldi: "hrFikraGeldi",
  gorevTalebiGeldi: "hrGorevTalebiGeldi",
  gorevTalebiReddedildi: "hrGorevTalebiReddedildi",
  gorevTalebiGeriCekildi: "hrGorevTalebiGeriCekildi",
  oneriMasayaIletildi: "hrOneriMasayaIletildi",
  masaOneriyiAldi: "hrMasaOneriyiAldi",
  masaOneriyiAlmadi: "hrMasaOneriyiAlmadi",
  takdirBildirildi: "hrTakdirBildirildi",
  paketBaskaMuhabire: "hrPaketBaskaMuhabire",
  gecisUygulandi: "hrGecisUygulandi",
  paketIsaretlendi: "hrPaketYapildiDedi",
  paketIsaretOnaylandi: "hrPaketYapildiOnay",
  paketIsaretGeriCevrildi: "hrPaketIsaretGeriCevrildi",
  masaYayinladi: "hrMasaYayinladi",
  programaAktarildi: "hrProgramaAktarildi",
  masaYayinlamadi: "hrMasaYayinlamadi",
  oneriKopyalandi: "hrOneriKopyalandi",
  onerilerBirlestirildi: "hrOnerilerBirlestirildi",
  oneriPlandakineBaglandi: "hrOneriPlandakineBaglandi",
  aylikOlayKaydedildi: "hrAylikOlay",
  aylikFarkUygulandi: "hrAylikFark",
  aylikGundemeAlindi: "hrAylikGundeme",
  aylikHaftaDisi: "hrAylikHaftaDisi",
  aylikOnaylandi: "hrAylikOnaylandi",
  aylikHazirligaAlindi: "hrAylikHazirliga",
  yillikOlayKaydedildi: "hrYillikOlay",
  yillikOnaylandi: "hrYillikOnaylandi",
  yillikHazirligaAlindi: "hrYillikHazirliga",
  yillikOlayAyligaAlindi: "hrYillikAyliga",
  planSorumlusuAtandi: "hrPlanSorumlusu",
  oneriArsiveGonderildi: "hrOneriArsiveGonderildi",
  oneriArsivdenCikarildi: "hrOneriArsivdenCikarildi",
  oneriMesaji: "hrOneriMesaji",
  dogrudanMesaj: "hrDogrudanMesaj",
  takipEklendi: "hrTakipEklendi",
  takipPlanaEklendi: "hrTakipPlanaEklendi",
  planToplantida: "hrPlanToplantida",
  planTaslaga: "hrPlanTaslaga",
  planOnaylandi: "hrPlanOnaylandi",
  planOnayiGeriAlindi: "hrPlanOnayiGeriAlindi",
  planaMuhabirEklendi: "hrPlanaMuhabirEklendi",
  planDevralindi: "hrPlanDevralindi",
  paketOlusturuldu: "hrPaketOlusturuldu",
  yapilmisPaketEklendi: "hrYapilmisPaket",
  yayinaHazir: "hrYayinaHazir",
  teknikIade: "hrTeknikIade",
  paketDegerlendirmede: "hrPaketDegerlendirmede",
  paketOnaylandi: "hrPaketOnaylandi",
  paketIptal: "hrPaketIptal",
  gorevlendirildi: "hrGorevlendirildi",
  gorevVerildi: "hrGorevVerildi",
  metinGeldi: "hrMetinGeldi",
  kontrolEdildi: "hrKontrolEdildi",
  geriGonderildi: "hrGeriGonderildi",
  durakTamamlandi: "hrDurakTamamlandi",
  sonScript: "hrSonScript",
  videoGeldi: "hrVideoGeldi",
  anaVideoDegisti: "hrAnaVideoDegisti",
  videoKaldirildi: "hrVideoKaldirildi",
  mukaddimeAlindi: "hrMukaddimeAlindi",
  postaIleGecti: "hrPostaIleGecti",
  postaIleTamamlandi: "hrPostaIleTamamlandi",
  mukaddimeKaldirildi: "hrMukaddimeKaldirildi",
  parcaGeldi: "hrParcaGeldi",
  parcaDuzeltildi: "hrParcaDuzeltildi",
  parcaIade: "hrParcaIade",
  parcaTamam: "hrParcaTamam",
  parcaStandOnaylandi: "hrParcaStandOnaylandi",
  gfxHazir: "hrGfxHazir",
  gfxSirada: "hrGfxSirada",
  uretimYoluDegisti: "hrUretimYoluDegisti",
  uretimKapatildi: "hrUretimKapatildi",
  videoOnaylandi: "hrVideoOnaylandi",
  mediayaGonderildi: "hrMediayaGonderildi",
  klipKodu: "hrKlipKodu",
  tamamlandi: "hrTamamlandi",
  notEklendi: "hrNotEklendi",
  notSilindi: "hrNotSilindi",
  nitelikPuanlandi: "hrNitelik",
  yanitOneriYok: "hrYanitOneriYok",
  postaOneriyeBaglandi: "hrPostaOneriyeBaglandi",
  oneriSonrakiGuneAlindi: "hrOneriSonrakiGuneAlindi",
  oneriDuzenlendi: "hrOneriDuzenlendi",
  oneriDuzeltmeIstendi: "hrOneriDuzeltmeIstendi",
  sahaGuncellemeIstendi: "hrSahaGuncellemeIstendi",
  sahaPaketiGuncellendi: "hrSahaPaketiGuncellendi",
  sahaPaketiDuzenlendi: "hrSahaPaketiDuzenlendi",
  sahaPaketNotu: "hrSahaPaketNotu",
  sahaPaketiReddedildi: "hrSahaPaketiReddedildi",
  sahaPaketiKabulEdildi: "hrSahaPaketiKabulEdildi",
  sahaPaketiKabulGeriAlindi: "hrSahaPaketiKabulGeriAlindi",
  sahaPaketiRetGeriAlindi: "hrSahaPaketiRetGeriAlindi",
  oneriYenidenGonderildi: "hrOneriYenidenGonderildi",
  profilGuncellendi: "hrProfil",
  talimatVerildi: "hrTalimat",
  paketOncelikli: "hrOncelikli",
  paketOncelikKalkti: "hrOncelikKalkti",
  yoneticiNotu: "hrYoneticiNotu",
  haftalikOlusturuldu: "hrHaftalikOlusturuldu",
  haftalikToplantida: "hrHaftalikToplantida",
  haftalikHazirliga: "hrHaftalikHazirliga",
  haftalikKesinlesti: "hrHaftalikKesinlesti",
  stokToplantida: "hrStokToplantida",
  stokHazirliga: "hrStokHazirliga",
  stokKesinlesti: "hrStokKesinlesti",
  onIncelemeyeGonderildi: "hrOnIncelemeyeGonderildi",
  onIncelemeGorusu: "hrOnIncelemeGorusu",
  onIncelemedeReddedildi: "hrOnIncelemedeReddedildi",
  haftaliktanAktarildi: "hrHaftaliktanAktarildi",
  uretimeAlindi: "hrUretimeAlindi",
  stokYayinlandi: "hrStokYayinlandi",
  stogaGeriAlindi: "hrStogaGeriAlindi",
  paketStogaAlindi: "hrPaketStogaAlindi",
  gorevPlanaEklendi: "hrGorevPlanaEklendi",
  paketStogaDondu: "hrPaketStogaDondu",
  paketTeslimSaati: "hrPaketTeslimSaati",
  paketMuhabirAtandi: "hrPaketMuhabirAtandi",
  paketMuhabirdenAlindi: "hrPaketMuhabirdenAlindi",
  paketTbcOldu: "hrPaketTbcOldu",
  paketNewsdeskReddetti: "hrPaketNewsdeskReddetti",
  newsdeskReddiGeriAlindi: "hrNewsdeskReddiGeriAlindi",
  stokPaketiSilindi: "hrStokPaketiSilindi",
  planGeriGetirildi: "hrPlanGeriGetirildi",
  faaliyetEklendi: "hrFaaliyetEklendi",
  faaliyetPlanaAlindi: "hrFaaliyetPlanaAlindi",
  ozelOlusturuldu: "hrOzelOlusturuldu",
  ozelOnayaGonderildi: "hrOzelOnayaGonderildi",
  ozelOnaylandi: "hrOzelOnaylandi",
  ozelPlanaEklendi: "hrOzelPlanaEklendi",
  ozelAskiyaAlindi: "hrOzelAskiyaAlindi",
  ozelAskidanCikti: "hrOzelAskidanCikti",
  ozelAsama: "hrOzelUygulandi",
  bahsedildi: "hrBahsedildi",
  oneriRaporuHazir: "hrOneriRaporuHazir",
  ozelHazirliga: "hrOzelHazirliga",
  ozelPaketTalebi: "hrOzelPaketTalebi",
  ozelPaketAtandi: "hrOzelPaketAtandi",
  ozelPaketOnaylandi: "hrOzelPaketOnaylandi",
  ozelPaketBasladi: "hrOzelPaketBasladi",
  ozelPaketTeslim: "hrOzelPaketTeslim",
  ozelTalep: "hrOzelTalep",
};

/* Faaliyetin girdiği plan: menüdeki adlarıyla. */
const PLAN_TURU_ADI: Record<BaglantiTuru, Anahtar> = { nextday: "nextday", haftalik: "haftalik", aylik: "aylik", ozel: "ozel" };

/* Aynı tip pakette ve planda farklı cümle istiyor: plan devri bir kez, paketin üretime girişi her pakette. */
const sablonSec = (h: Hareket): Anahtar => {
  if (h.tip === "planaMuhabirEklendi" && h.veri?.notDurumu) return h.veri.notDurumu === "kalkti" ? "hrMuhabirNotuKalkti" : "hrMuhabirNotu";
  // Gelişmeye bağlanan muhabire yalnız gelişmenin metni (kullanıcı); metin bildirimin konusunda.
  if (h.tip === "planaMuhabirEklendi" && h.veri?.metin) return "hrPlanaGelismeEklendi";
  if (h.tip === "aylikFarkUygulandi" && h.veri?.kalsin) return "hrAylikFarkKalsin";
  if (h.tip === "aylikHaftaDisi" && h.veri?.geri) return "hrAylikHaftaGeri";
  if (h.tip === "planDevralindi" && h.paketId) return "hrPaketDevralindi";
  if (h.tip === "paketOnaylandi" && h.veri?.hatirlatma) return "hrPaketHatirlatma";
  if (h.tip === "paketOnaylandi" && h.veri?.toplanti) return "hrPaketToplantidaOnay";
  if (h.tip === "paketOnaylandi" && h.veri?.hafta) return "hrPaketHaftalikOnay";
  if (h.tip === "cagriHazirlandi" && h.veri?.hafta) return "hrHaftalikCagri";
  if (h.tip === "tamamlandi" && h.veri?.stok) return "hrStoga";
  if (h.tip === "paketIptal" && h.veri?.yapilmadi) return h.veri.yapilmadi === "haber" ? "hrPaketHaberDustu" : "hrPaketYapilamadi";
  if (h.tip === "paketTeslimGunu" && h.veri?.ertelendi) return "hrPaketErtelendi";
  if (h.tip === "paketIptal" && h.veri?.not) return "hrPaketIptalSebep";
  if (h.tip === "oneriGeldi" && h.veri?.elle) return "hrOneriGirildi";
  if (h.tip === "oneriPlanaEklendi" && h.veri?.takip) return "hrOneriTakibeAlindi";
  if (h.tip === "paketIsaretlendi" && h.veri?.tur === "yapilmadi") return "hrPaketYapilmadiDedi";
  if (h.tip === "paketIsaretOnaylandi" && h.veri?.tur === "yapilmadi") return "hrPaketYapilmadiOnay";
  if (h.tip === "ozelAsama" && h.veri?.asama === "hazir") return "hrOzelHazir";
  // Özel yayın içeriğinin yayın günü (boşsa TBC) teslimden ayrı.
  if (h.tip === "paketTeslimGunu" && h.veri?.bag) return "hrOzeleBaglandi";
  if (h.tip === "paketTeslimGunu" && h.veri?.yayin) return h.veri.tarih ? "hrOzelYayinGunu" : "hrOzelYayinGunuTbc";
  if (h.tip === "paketTeslimGunu" && h.veri?.kaynak) return "hrPaketTeslimGunuDegisti";
  // Postadan konu tutmadan (muhabirin video bekleyen tek paketi) ya da tarama penceresinde seçilen pakete.
  // Yanlış paketten kaldırılıp bu pakete taşınan video; kaldırılan pakette nereye gittiği.
  if (h.tip === "videoGeldi" && h.veri?.tasiyan) return "hrVideoTasindi";
  if (h.tip === "videoKaldirildi" && h.veri?.baslik) return "hrVideoKaldirildiTasindi";
  if (h.tip === "videoGeldi" && h.veri?.secen) return "hrVideoPostadanSecildi";
  if (h.tip === "videoGeldi" && h.veri?.konusuz) return "hrVideoPostadanKonusuz";
  if (h.tip === "videoGeldi" && h.veri?.posta) return "hrVideoPostadan";
  if (h.tip === "paketTuruDegisti" && !h.veri?.yeniBicim) return "hrPaketKoluDegisti";
  if (h.tip === "paketTuruDegisti" && !h.veri?.eskiBicim) return "hrPaketTuruBelirlendi";
  // Talimat: sorumluya ve bilgi alana ayrı metin; acil önde. Hatırlatma nedenine göre.
  if (h.tip === "isAtandi" && h.veri?.talimat) return h.veri.talimat === "sorumlu" ? (h.veri.acil ? "hrTalimatAcil" : "hrTalimatGeldi") : "hrTalimatBilgi";
  if (h.tip === "talimatHatirlatma") return h.veri?.neden === "gecikti" ? "hrTalimatGecikti" : h.veri?.neden === "yakin" ? "hrTalimatYakin" : "hrTalimatHatirlatma";
  return SABLON[h.tip];
};

/* Genel durağın adı paketin kendi akışından; paket silinmişse kimliği. */
const durakAdi = (id: string, p: Paket | undefined) => (p ? adimAdi(id, p) : id);

export function useHareketMetni() {
  const { t, ad, dil } = useDil();
  return (h: Hareket, d: Durum) => {
    const kisi = kisiBul(d, h.kisiId);
    const muhabir = kisiBul(d, h.veri?.muhabir);
    const degisken = {
      kisi: "\u0000",
      tarih: h.veri?.tarih ? tarihYaz(h.veri.tarih, dil, "kisa") : "",
      kaynak: h.veri?.kaynak ? tarihYaz(h.veri.kaynak, dil, "kisa") : "",
      kod: h.veri?.kod ?? "",
      muhabir: muhabir ? ad(muhabir) : (h.veri?.ad ?? ""),
      sonuc: h.veri?.sonuc ? t(ONERI_DURUM_ADI[h.veri.sonuc as OneriDurum]) : "",
      puan: h.veri?.puan ?? "",
      dosya: h.veri?.dosya ?? "",
      ad: h.veri?.ad ?? "",
      birim: h.veri?.birim ? birimAdi(h.veri.birim) : "",
      durak: h.veri?.durak ? durakAdi(h.veri.durak, paketBul(d, h.paketId)) : "",
      gorev: h.veri?.gorev ? gorevAdi(h.veri.gorev) : "",
      sayi: h.veri?.sayi ?? "",
      // Başlık adları (birleştirme, öneri silme) içerik: Arapça, olduğu gibi.
      baslik: h.veri?.baslik ?? "",
      not: h.veri?.not ?? "",
      // Saha paketinin sırası (1'den), birden çoksa virgüllü.
      sira: h.veri?.sira ?? "",
      anilan: (h.veri?.kime ?? "")
        .split(",")
        .filter(Boolean)
        .map((id) => ad(kisiBul(d, id)))
        .join(virgul()),
      katilan: h.veri?.katilan ?? "",
      hedef: h.veri?.hedef ?? "",
      tasiyan: h.veri?.tasiyan ? ad(kisiBul(d, h.veri.tasiyan)) : "",
      isDurumu: h.veri?.isDurumu && h.veri.isDurumu in IS_DURUM_ADI ? t(IS_DURUM_ADI[h.veri.isDurumu as IsDurumu]) : "",
      // Haber türü ve kol arayüz sözcüğü (PKG, Haber): okuyanın dilinde.
      eskiBicim: h.veri?.eskiBicim ? t(BICIM_ADI(h.veri.eskiBicim as Bicim)) : "",
      yeniBicim: h.veri?.yeniBicim ? t(BICIM_ADI(h.veri.yeniBicim as Bicim)) : "",
      eskiKol: h.veri?.eskiKol && h.veri.eskiKol in TUR_ADI ? t(TUR_ADI[h.veri.eskiKol as IcerikTuru]) : "",
      yeniKol: h.veri?.yeniKol && h.veri.yeniKol in TUR_ADI ? t(TUR_ADI[h.veri.yeniKol as IcerikTuru]) : "",
      plan: h.veri?.tur && h.veri.tur in PLAN_TURU_ADI ? t(PLAN_TURU_ADI[h.veri.tur as BaglantiTuru]) : "",
    };
    const [once, sonra = ""] = t(sablonSec(h), degisken).split("\u0000");
    return { kisi, once, sonra };
  };
}

/*
 * Hareketin hangi kayda ait olduğu. Kod ve plan adı arayüzün, başlık
 * içeriğin parçası: ayrı tutuluyor ki başlık arayüz cümlesinin içinde de
 * kendi yönünde (sağdan sola) aksın.
 */
export interface Konu {
  href: string;
  kod?: string;
  baslik?: string;
  metin?: string;
}

export function useHareketKonusu() {
  const { t, dil } = useDil();
  const ben = useBen();
  return (h: Hareket, d: Durum): Konu | null => {
    /*
     * Planı göremeyen (muhabir; kural: muhabir planı görmez) "planda başlığa
     * eklendin" bildirimine basınca "erişimin yok"a düşüyordu (kullanıcı):
     * başlık Takiplerim'in "Planda eklendiğin başlıklar"ında.
     */
    if (h.tip === "planaMuhabirEklendi" && (!sayfaGorebilir(ben, "nextday") || (!!ben && muhabirEkraniMi(ben) && h.veri?.kime === ben.id))) {
      const konu = h.veri?.metin || h.veri?.baslik;
      return { baslik: konu || undefined, href: "#/takipler", ...(konu ? {} : { metin: "" }) };
    }
    // Notta anma: konu notun yazıldığı sayfa (özel yayın, paket, öneri, haftalık plan).
    // Haftalık öneri raporu: konu raporun kendisi, haftanın aralığıyla.
    if (h.tip === "oneriRaporuHazir" && h.veri?.yol) return { href: h.veri.yol, metin: h.veri.hafta ? aralikYaz(gunEkle(h.veri.hafta, -7), h.veri.hafta, dil) : "" };
    // Fikra muhabirin ana sayfasında (Yapılacaklar'ın başında); başlık kaynağın dilinde, içerik.
    if (h.tip === "fikraGeldi") return { href: h.veri?.yol ?? "#/", ...(h.veri?.baslik ? { baslik: h.veri.baslik } : { metin: "" }) };
    if (h.tip === "bahsedildi" && h.veri?.yol) return { href: h.veri.yol, ...(h.veri.baslik ? { baslik: h.veri.baslik } : { metin: "" }) };
    /* Takvim hareketinde konu faaliyetin kendisi; plana alındıysa da plan değil, faaliyet. */
    const f = faaliyetBul(d, h.veri?.faaliyetId);
    if (f) return { baslik: f.baslik, href: `#/takvim/faaliyet/${f.id}` };
    // Yazışma: bildirim konuşmanın kendisine götürür (Mesajlar), işin sayfasına değil.
    if (h.tip === "oneriMesaji" && (h.oneriId || h.paketId)) {
      const konu = h.oneriId ? { oneriId: h.oneriId } : { paketId: h.paketId };
      return { baslik: konuBasligi(d, konu), href: `#/anmalar/${konuAnahtari(konu)}` };
    }
    // Talimat ve iş: bildirim işin kendisine (kullanıcı: bildirimden ayrıntısı açılmıyordu).
    if (h.veri?.isId && (d.isler ?? []).some((x) => x.id === h.veri!.isId)) return { baslik: h.veri.baslik || undefined, href: `#/talimat/${h.veri.isId}`, ...(h.veri.baslik ? {} : { metin: "" }) };
    // Kişiden kişiye mesaj: konuşmanın kendisi (metin bildirime yazılmıyor).
    if (h.tip === "dogrudanMesaj") return { href: `#/mesajlar/${h.kisiId}`, metin: "" };
    const tk = d.takipler.find((x) => x.id === h.veri?.takipId);
    if (tk) return { baslik: tk.konu, href: "#/takipler" };
    const p = paketBul(d, h.paketId);
    if (p) {
      const kutu = hareketKutusu(h.tip, p);
      return { kod: p.kod, baslik: p.baslik, href: `#/paketler/${p.id}${kutu ? `/${kutu}` : ""}` };
    }
    const o = oneriBul(d, h.oneriId);
    if (o) return { baslik: o.haberBasligi, href: `#/oneriler/${o.id}` };
    const hafta = haftaBul(d, h.haftaId);
    const kalem = hafta?.kalemler.find((k) => k.id === h.veri?.kalem);
    // Planı göremeyene (muhabir) plan bağlantısı verilmez: ana sayfasına.
    const plani = (y: string, sayfa: string) => (sayfaGorebilir(ben, sayfa) ? y : "#/");
    if (hafta && kalem) return { baslik: kalemAdi(kalem), href: plani(`#/haftalik/${hafta.id}`, "haftalik") };
    const oz = d.ozel.find((x) => x.id === h.ozelId);
    if (oz) return { baslik: oz.ad, href: `#/ozel/${oz.id}` };
    const plan = planBul(d, h.planId);
    if (plan) return { metin: `${t("nextday")} · ${tarihYaz(plan.tarih, dil, "kisa")}`, href: plani(`#/nextday/${plan.id}`, "nextday") };
    if (hafta) return { metin: `${t("haftalik")} · ${aralikYaz(hafta.baslangic, haftaSonu(hafta.baslangic), dil)}`, href: plani(`#/haftalik/${hafta.id}`, "haftalik") };
    return null;
  };
}

export function KonuMetni({ k }: { k: Konu }) {
  return (
    <>
      {k.kod && `${k.kod} · `}
      {k.baslik !== undefined ? <Icerik>{k.baslik}</Icerik> : k.metin}
    </>
  );
}

/** Panolardaki kısa akış: kim, ne yaptı, hangi kayıtta, ne zaman. */
export function HareketAkisi({ hareketler, d, konu = true }: { hareketler: Hareket[]; d: Durum; konu?: boolean }) {
  const { t, dil, ad } = useDil();
  const metni = useHareketMetni();
  const konusu = useHareketKonusu();
  return (
    <ul className="akis">
      {hareketler.map((h) => {
        const m = metni(h, d);
        const k = konu ? konusu(h, d) : null;
        return (
          <li key={h.id}>
            <Avatar kisi={m.kisi} boy="kucuk" />
            <div className="metin">
              {m.once}
              <b>{m.kisi ? ad(m.kisi) : h.kisiId === SISTEM ? t("sistem") : "?"}</b>
              {m.sonra}
              {k && (
                <a href={k.href}>
                  <KonuMetni k={k} />
                </a>
              )}
            </div>
            <time dateTime={h.zaman}>{gecenSure(h.zaman, dil)}</time>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Kaydın tam geçmişi: ne zaman, kim, hangi birimden, işi kime bıraktı,
 * paket hangi aşamaya geçti. Rapor bölüm 7'deki "haber nerede bekliyor,
 * en son kim işlem yaptı, hangi birimden hangisine devredildi" soruları.
 */
export function HareketGecmisi({ hareketler, d }: { hareketler: Hareket[]; d: Durum }) {
  const { t, ad, dil } = useDil();
  const metni = useHareketMetni();
  const sirali = [...hareketler].sort((a, b) => a.zaman.localeCompare(b.zaman));
  return (
    <ol className="gecmis">
      {sirali.map((h) => {
        const m = metni(h, d);
        const sahip = h.veri?.sahip as Birim | undefined;
        const adim = h.veri?.adim as UretimAdimi | "tamam" | "metin" | undefined;
        const paket = paketBul(d, h.paketId);
        const nokta = h.tip === "geriGonderildi" || h.tip === "oneriReddedildi" || h.tip === "oneriDuzeltmeIstendi" || h.tip === "paketIptal" ? "geri" : h.tip === "tamamlandi" ? "tamam" : "";
        return (
          <li key={h.id}>
            <time dateTime={h.zaman}>
              <b>{saatYaz(h.zaman, dil)}</b>
              {tarihYaz(yerelGun(h.zaman), dil, "kisa")}
            </time>
            <span className="cizgi-kol">
              <i className={nokta} />
            </span>
            <div className="olay">
              <p>
                {m.once}
                <b>{m.kisi ? ad(m.kisi) : h.kisiId === SISTEM ? t("sistem") : "?"}</b>
                {m.sonra}
              </p>
              <small>
                {m.kisi && <span>{birimAdi(m.kisi.birim)}</span>}
                {sahip && m.kisi && sahip !== m.kisi.birim && (
                  <>
                    <ArrowRight size={12} className="yon" />
                    <span>{birimAdi(sahip)}</span>
                  </>
                )}
                {adim && adim !== "tamam" && adim in ADIM_ADI && (
                  <Rozet ton="vurgu">{paket ? adimAdi(adim, paket) : t(ADIM_ADI[adim as UretimAdimi])}</Rozet>
                )}
                {adim === "tamam" && <Rozet ton="iyi">{t(h.veri?.stok ? "sdStokta" : ASAMA_ADI[ASAMALAR[4]])}</Rozet>}
              </small>
              {(h.veri?.gerekce || h.veri?.not) && <blockquote dir="auto">{h.veri.gerekce || h.veri.not}</blockquote>}
              {/* Yeniden gönderilen önerinin önceki hali; öneri aynı kayıtta güncellendiği için yalnız burada kalıyor. */}
              {h.tip === "oneriYenidenGonderildi" && h.veri?.haberBasligi && (
                <details className="onceki-hal">
                  <summary>{t("oncekiHali")}</summary>
                  <Icerik blok>{h.veri.haberBasligi}</Icerik>
                  <Icerik blok className="sonuk-yazi">
                    {h.veri.gelisme}
                  </Icerik>
                  {h.veri.paketBasligi && <Icerik blok>{h.veri.paketBasligi}</Icerik>}
                </details>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
