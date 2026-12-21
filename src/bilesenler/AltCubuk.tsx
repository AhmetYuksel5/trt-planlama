import { Archive, Binoculars, Calendar, CalendarDays, Clapperboard, Tv, ClipboardList, House, Lightbulb, ListTodo, Mail, MapPinned, Menu, Package, Radio, Send, Users, type LucideIcon } from "lucide-react";
import { useDil, type Anahtar } from "../dil";
import { useVeri, type Durum, type Kisi } from "../veri";
import { MASA_YOLU, masaKararlari, type MasaBirimi } from "../programMasasi";
import { izinBirimi, muhabirEkraniMi } from "../yapi";
import { masaBirimi, newsdeskMasasi, sadeEkranMi, sayfaGorebilir, yonetimdeMi } from "../yetki";
import { newsdeskKararlari } from "../newsdesk";
import { bugun } from "../tarih";
import { kararlariGetir } from "../planlamaKararlari";
import { okunmamisSayisi } from "../postaOkuma";
import { planlamaYeniMi } from "./AnaMenu";
import { useYeniTasarim } from "../tasarimSecimi";
import { bugunkuYapilacakSayisi } from "../yapilacaklar";

/**
 * Telefonda alttaki sekme çubuğu.
 *
 * Masaüstündeki sol menü telefonda yer kaplıyor ve başparmağın
 * ulaşamayacağı yerde kalıyordu. Kişinin yetkili olduğu en sık dört sayfa
 * burada (muhabirde kendi işleri); geri kalan her şey "Menü"nün açtığı
 * panelde. Masaüstünde bu çubuk hiç görünmüyor.
 */
/* Muhabirde öneriler İşlerim'in içinde (düğme); sekmede onların yerine takipleri.
 * Planlama telefonda Next Day'i az açıyor, günün görevlerini çok: onun
 * sekmesinde Next Day yerine Görevler (Next Day Menü'de duruyor). */
const ADAYLAR: { yol: string; ad: Anahtar; adMuhabir?: Anahtar; ikon: LucideIcon; muhabir?: boolean; planlama?: boolean }[] = [
  { yol: "ana", ad: "abAna", adMuhabir: "abIslerim", ikon: House },
  { yol: "nextday", ad: "abNextday", ikon: CalendarDays, planlama: false },
  { yol: "gorevler", ad: "kaGorevler", ikon: ClipboardList, planlama: true },
  { yol: "oneriler", ad: "abOneriler", ikon: Lightbulb, muhabir: false },
  { yol: "takipler", ad: "abTakiplerim", ikon: Binoculars, muhabir: true },
  { yol: "paketler", ad: "abPaketler", adMuhabir: "abPaketlerim", ikon: Package },
  { yol: "muhabirler", ad: "abMuhabirler", ikon: Users },
  { yol: "saha", ad: "abGorevlerim", ikon: MapPinned },
];

/*
 * Muhabirin sekmeleri, masalardaki gibi ana sayfayla başlıyor: Ana sayfa (kutucuklar ve Yapılacaklar),
 * Yapılacaklar, Öneri gönder, Önerilerim; Takiplerim, Haberlerim ve Görevlendirmeler "Menü"de ve kutucuklarda.
 */
const MUHABIR_SEKMELERI: { yol: string; ad: Anahtar; ikon: LucideIcon; say?: (d: Durum, ben: Kisi) => number }[] = [
  { yol: "ana", ad: "abAna", ikon: House },
  { yol: "yapilacaklar", ad: "abYapilacaklar", ikon: ListTodo, say: (d, ben) => bugunkuYapilacakSayisi(d, ben) },
  { yol: "oneriler/yeni", ad: "kaOneriGonder", ikon: Send },
  { yol: "oneriler", ad: "kaOnerilerim", ikon: Lightbulb },
];

/* Masanın sekmeleri (Programlar, Ekonomi, Spor): sayfanın bölümleri; programsız masada dördüncüsü Arşiv. */
const masaSekmeleri = (b: MasaBirimi): { yol: string; ad: Anahtar; ikon: LucideIcon; say?: (d: Durum) => number }[] => [
  { yol: "ana", ad: "abAna", ikon: House },
  { yol: `${MASA_YOLU[b]}/icerikler`, ad: "pmIcerikler", ikon: Clapperboard, say: (d) => masaKararlari(d, b).yayin },
  { yol: `${MASA_YOLU[b]}/oneriler`, ad: "pmOneriler", ikon: Lightbulb, say: (d) => masaKararlari(d, b).soru },
  b === "program" ? { yol: "programlar/programlar", ad: "pmProgramlar", ikon: Tv } : { yol: `${MASA_YOLU[b]}/arsiv`, ad: "pmArsiv", ikon: Archive },
];

/* Newsdesk (masa kalıbı): ana sayfa, sıradaki işler, planın paketleri, canlılar. */
const newsdeskSekmeleri = (): { yol: string; ad: Anahtar; ikon: LucideIcon; say?: (d: Durum, ben: Kisi) => number }[] => [
  { yol: "ana", ad: "abAna", ikon: House },
  { yol: "newsdesk/sira", ad: "nkKisaSira", ikon: ListTodo, say: (d, ben) => newsdeskKararlari(d, ben, bugun()).sira },
  { yol: "newsdesk/yayin", ad: "nkKisaYayin", ikon: Send, say: (d, ben) => newsdeskKararlari(d, ben, bugun()).tbc },
  { yol: "newsdesk/canli", ad: "nkKisaCanli", ikon: Radio, say: (d, ben) => newsdeskKararlari(d, ben, bugun()).canli },
];

/*
 * Yeni tasarımda Planlama: ana sayfa (kararlar orada), karar bekleyen
 * öneriler, Next Day, Posta. Posta gün içinde en sık dönülen yerdi ama iki
 * dokunma uzaktaydı (mobil denetim); muhabirler kişi çipinden ve aramadan
 * açılıyor, Menü'de de duruyor.
 */
const planlamaSekmeleri = (): { yol: string; ad: Anahtar; ikon: LucideIcon; say?: (d: Durum, ben: Kisi) => number }[] => [
  { yol: "ana", ad: "abAna", ikon: House },
  { yol: "oneriler", ad: "abOneriler", ikon: Lightbulb, say: (d, ben) => kararlariGetir(d, ben).oneri },
  { yol: "nextday", ad: "abNextday", ikon: CalendarDays },
  { yol: "posta", ad: "kaPosta", ikon: Mail, say: (d, ben) => okunmamisSayisi(d, ben.id) },
];

/*
 * Yönetim salonu: Özet, Takvim, Planlar, İçerikler (kullanıcı: takvim yöneticinin en önemli takip yeri);
 * öbür rollerdeki gibi dört sekme ve Menü, Ekip ve Raporlar Menü'de.
 */
const salonSekmeleri = (): { yol: string; ad: Anahtar; ikon: LucideIcon; say?: (d: Durum, ben: Kisi) => number }[] => [
  { yol: "ana", ad: "slOzet", ikon: House },
  { yol: "salon/takvim", ad: "slTakvim", ikon: Calendar },
  { yol: "salon/planlar", ad: "slPlanlar", ikon: CalendarDays },
  { yol: "salon/icerikler", ad: "slIcerikler", ikon: Clapperboard },
];

/* Next Day sekmesi doğrudan yarının planını açar: liste sayfasından 19 piksellik bağlantıya basmak gerekiyordu. */
const sekmeAdresi = (yol: string) => (yol === "ana" ? "#/" : yol === "nextday" ? "#/nextday/yarin" : `#/${yol}`);

type AltSekme = { yol: string; ad: Anahtar; ikon: LucideIcon; say?: (d: Durum, ben: Kisi) => number };

/* Alt çubuğun sekmeleri; Menü paneli bunları tekrar etmesin diye dışarıda (MobilMenu). */
export const altSekmeler = (ben: Kisi, yeniTasarim: boolean): AltSekme[] => {
  const muhabir = muhabirEkraniMi(ben);
  const planlama = izinBirimi(ben.birim) === "planlama";
  const masa = masaBirimi(ben);
  return sadeEkranMi(ben)
    ? []
    : muhabir
    ? MUHABIR_SEKMELERI
    : masa
    ? masaSekmeleri(masa)
    : newsdeskMasasi(ben)
    ? newsdeskSekmeleri()
    : yeniTasarim && yonetimdeMi(ben) && sayfaGorebilir(ben, "salon")
    ? salonSekmeleri()
    : planlamaYeniMi(ben, yeniTasarim)
    ? planlamaSekmeleri()
    : ADAYLAR.map((s) => ({ ...s, ad: muhabir && s.adMuhabir ? s.adMuhabir : s.ad })).filter((s) => sayfaGorebilir(ben, s.yol) && (s.muhabir === undefined || s.muhabir === muhabir) && (s.planlama === undefined || s.planlama === planlama)).slice(0, 4);
};

/* Alt çubukta duran adresler (Menü paneli bunları göstermez; kullanıcı: telefonda aynı sayfa iki yerde). */
export const altCubukAdresleri = (ben: Kisi, yeniTasarim: boolean): string[] => altSekmeler(ben, yeniTasarim).map((s) => sekmeAdresi(s.yol));

export default function AltCubuk({ ben, acik, menuAcik, onMenu }: { ben: Kisi; acik: string; menuAcik: boolean; onMenu: () => void }) {
  const { t } = useDil();
  const muhabir = muhabirEkraniMi(ben);
  const yeni = typeof location !== "undefined" && location.hash.startsWith("#/oneriler/yeni");
  const v = useVeri();
  const yeniTasarim = useYeniTasarim();
  const sekmeler = altSekmeler(ben, yeniTasarim);
  const hash = typeof location !== "undefined" ? location.hash : "";
  // Muhabirin takibi de öneri sayfasında açılıyor; o zaman vurgulu sekme Takiplerim (M-58), Önerilerim değil.
  const acilan = muhabir ? /^#\/oneriler\/([^/?]+)$/.exec(hash)?.[1] : undefined;
  const acikYol = acilan && acilan !== "yeni" && v.oneriler.find((o) => o.id === acilan)?.durum === "takip" ? "takipler" : acik;
  const etkin = (y: string) => (y === "oneriler/yeni" ? yeni : y.includes("/") ? hash.startsWith(`#/${y}`) || (y.endsWith("/icerikler") && hash === `#/${y.split("/")[0]}`) : acikYol === y && !(y === "oneriler" && yeni));
  return (
    <nav className="alt-cubuk" aria-label={t("abMenu")}>
      {sekmeler.map((s) => {
        const Ikon = s.ikon;
        return (
          <a key={s.yol} href={sekmeAdresi(s.yol)} className={!menuAcik && etkin(s.yol) ? "acik" : ""}>
            <span className="hap">
              <Ikon size={21} />
              {!!s.say?.(v, ben) && <span className="say">{s.say(v, ben)}</span>}
            </span>
            {t(s.ad)}
          </a>
        );
      })}
      <button type="button" className={menuAcik ? "acik" : ""} onClick={onMenu} aria-expanded={menuAcik}>
        <span className="hap">
          <Menu size={21} />
        </span>
        {t("abMenu")}
      </button>
    </nav>
  );
}
