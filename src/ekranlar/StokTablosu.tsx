import { ciktiYani, ciktiYonu } from "../ornekDili";
import { ct } from "../cikti";
import { Check, Circle, ClipboardCopy, Download, MoreHorizontal, Printer, X, Mail } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icerik, Rozet, bildir, icerikAlani } from "../bilesenler/Parcalar";
import { TarihGirdisi } from "../bilesenler/TarihSaat";
import { UretimeAlDugmesi } from "../bilesenler/UretimBalonu";
import { zenginKopyala } from "../bilesenler/indir";
import { metin, useDil, type Anahtar, type Dil } from "../dil";
import { BICIM_ADI, TUR_ADI } from "../etiketler";
import { kac as kacis } from "../eposta";
import { oneriGundemeEkle, sahaPaketiKaydet, tabloHucresiDuzenlenir, tabloHucresiKaydet, type TabloAlani } from "../eylemler";
import { haftaSonu, kalemKilitli, sartliBekleyen, stokPlanDurumu } from "../haftalik";
import { KararSecici } from "./haftalik/Kalem";
import { oneriSekmesi } from "../oneriSekmeleri";
import { acikSoru } from "../masaSorusu";
import {
  TABLO_SUTUNLARI,
  grupBasiMi,
  TABLO_RENKLERI,
  TON_RENGI,
  hucreMetni,
  haftaMasrafi,
  masrafKalemleri,
  masrafYayilimi,
  tabloBasligi,
  GOREVLI_YERLERI,
  tabloBolumleri,
  tabloSatirlari,
  type GorevliYeri,
  satirAdimlari,
  tabloTarihi,
  type AdimAdi,
  type SatirAdimi,
  type TabloDurumu,
  type TabloSatiri,
  type TabloSutunu,
} from "../stokTablosu";
import { bugun } from "../tarih";
import { getir, useVeri, type HaftalikKalem, type HaftalikPlan, type Kisi } from "../veri";
import { XLSX_TURU, xlsxYaz } from "../xlsx";
import { kararVerebilir, sahaGuncellemeIsteyebilir, sahaPaketiDuzenleyebilir, uretimYoluBelirleyebilir, yapabilir } from "../yetki";
import { SahaEtiketi, SahaIstekRozeti, SahaPaketPenceresi } from "./oneri/SahaKutusu";
import { KalemPostaDugmesi } from "./haftalik/Takdir";
import { SartDugmeleri } from "../bilesenler/GorevlendirmeKarti";
import { useTelefon } from "./takvim/ortak";
import { OneriAyrinti } from "./oneri/OneriGovde";
import { HaftaMasrafi, MasrafHucresi, MasrafKatlanir } from "./MasrafDefteri";

/*
 * Rapor önerileri tablosu (kullanıcı: stok haberlerin sistemi kurumun Excel
 * tablosu gibi; aynı biçimde çıktı; planlamacıya işi karmaşıklaştırmayan
 * düğmeler; haftalık öneriler tabloya doğrudan düşsün). Satırlar kayıttan
 * (stokTablosu.ts), hücre yerinde düzeltilir (çift tık ya da Enter), düğmeler
 * yalnız seçili satırda; telefonda muhabire göre gruplu kartlar.
 */

const DURUM_ADI: Record<TabloDurumu, Anahtar> = {
  yeni: "sttYeni",
  duzeltme: "sttDuzeltme",
  baskasinda: "sttBaskasinda",
  gundemde: "sttGundemde",
  kabul: "sttKabul",
  sartli: "sttSartli",
  bilgi: "sttBilgi",
  nextday: "sttNextday",
  planda: "sttPlanda",
  ret: "sttRet",
  iptal: "sttIptal",
  alinacak: "sttAlinacak",
  uretimde: "sttUretimde",
  stokta: "sttStokta",
  yayinlandi: "sttYayinlandi",
};
const ADIM_ADI: Record<AdimAdi, Anahtar> = { kabul: "staKabul", posta: "staPosta", uretim: "staUretim", hazir: "staHazir", yayin: "staYayin" };

/* Paketi doğmuş satırda durum etiketi yerine kontrol listesi (stokTablosu.ts → satirAdimlari); sıradaki adım vurgulu. */
function SatirDurumu({ s }: { s: TabloSatiri }) {
  const { t } = useDil();
  const v = useVeri();
  const adimlar = s.dusuk ? null : satirAdimlari(v, s);
  const durum = adimlar ? <Adimlar adimlar={adimlar} /> : <Rozet ton={DURUM_TONU[s.durum]}>{t(DURUM_ADI[s.durum])}</Rozet>;
  if (!s.devir) return durum;
  // Devreden teklif: asıl haftası geçti ya da kesinleşti, karar bu haftaya kaldı (stokTablosu.ts → teklifHaftasi).
  return (
    <>
      {durum}
      <span data-st-devir={s.devir}>
        <Rozet ton="uyari">{t("stDevreden", { t: tabloTarihi(s.devir).slice(0, 5) })}</Rozet>
      </span>
    </>
  );
}

function Adimlar({ adimlar }: { adimlar: SatirAdimi[] }) {
  const { t } = useDil();
  const sirada = adimlar.findIndex((a) => !a.tamam && !a.yan);
  return (
    <ol className="st-adimlar" data-st-adimlar>
      {adimlar.map((a, i) => (
        <li key={a.ad} className={[a.tamam ? "tamam" : i === sirada ? "sirada" : "", a.yan ? "yan" : ""].filter(Boolean).join(" ") || undefined} data-st-adim={a.ad} data-tamam={a.tamam || undefined}>
          {a.tamam ? <Check size={12} aria-hidden /> : a.yan ? <Mail size={12} aria-hidden /> : <Circle size={12} aria-hidden />}
          <span>{t(a.yan && !a.tamam ? "staPostaYok" : ADIM_ADI[a.ad])}</span>
          {a.tamam && a.tarih && <bdi dir="ltr">{tabloTarihi(a.tarih).slice(0, 5)}</bdi>}
        </li>
      ))}
    </ol>
  );
}

const YER_ADI: Record<GorevliYeri, Anahtar> = { uretim: "skUretim", stokta: "skStokta", programlar: "stAlanMasa", nextday: "mNextday", arsiv: "pmArsiv" };

const DURUM_TONU: Partial<Record<TabloDurumu, string>> = {
  yeni: "vurgu",
  duzeltme: "uyari",
  baskasinda: "uyari",
  gundemde: "uyari",
  kabul: "iyi",
  sartli: "plan",
  alinacak: "vurgu",
  uretimde: "vurgu",
  stokta: "iyi",
  yayinlandi: "iyi",
};

/* Yerinde düzeltilen sütunlar ve eylemdeki adları. */
/*
 * Yayın yeri koldan geliyorsa ekranda arayüzün dilinde (kullanıcı: Türkçe arayüzde
 * "Feature", "تقرير منوع" değil); kopya ve Excel kurumun tablosu, Arapça kalır.
 */
const jihaEkrani = (s: TabloSatiri, dil: Dil) =>
  !s.jihaTur || dil === "ar" ? s.jiha : metin(s.jihaTur === "feature" ? BICIM_ADI("feature") : TUR_ADI[s.jihaTur], dil);

const ALAN: Partial<Record<TabloSutunu, TabloAlani>> = { strap: "strap", jiha: "program", isleme: "isleme", gorsel: "gorsel", teslim: "teslim", masraf: "masraf" };
/* Karakter cinsinden genişlikler (Excel); ekranda da oranlar bunlardan. */
const GENISLIK: Record<TabloSutunu, number> = { n: 5, muhabir: 18, ulke: 16, strap: 30, jiha: 14, isleme: 48, gorsel: 38, teslim: 13, masraf: 13 };

/* Ekranda sütunlar Excel'deki oranla; durum sütunu kalan yüzde 12. */
const TOPLAM = TABLO_SUTUNLARI.reduce((t, [c]) => t + GENISLIK[c], 0);
const sutunAdi = (c: TabloSutunu) => ct(TABLO_SUTUNLARI.find(([x]) => x === c)![1]);
/* Yayın yerinin rengi (stokTablosu.ts → jihaRengi); kopya ve Excel aynı tonlar (xlsx.ts → TONLAR). */


/*
 * Kopya ve baskı için kurumun tablosunun biçimi, satır içi stille (Google
 * Tablolar ve Excel yapıştırınca bandı, renkleri ve sütunları alıyor).
 */
const tabloHtml = (baslik: string, satirlar: TabloSatiri[]) => {
  const hucre = `border:1px solid #bfbfbf;padding:4px 6px;vertical-align:top;text-align:${ciktiYani()};white-space:pre-wrap;font-family:Arial,sans-serif;font-size:11pt;`;
  const bas = `<tr><td colspan="${TABLO_SUTUNLARI.length}" style="background:#e8742a;color:#ffffff;font-weight:bold;font-size:14pt;text-align:center;padding:6px;font-family:Arial,sans-serif;">${kacis(baslik)}</td></tr>`;
  const ust = `<tr>${TABLO_SUTUNLARI.map(([, ad]) => `<th style="${hucre}background:#fbe3d3;font-weight:bold;text-align:center;">${ct(ad)}</th>`).join("")}</tr>`;
  const govde = satirlar
    // Saha görevinin ek masrafı önerinin ve paketlerinin ortak hücresi (rowspan).
    .map(
      (s, i) =>
        `<tr>${TABLO_SUTUNLARI.map(([c]) => {
          const yay = c === "masraf" ? masrafYayilimi(s) : 1;
          if (!yay) return "";
          const ham = c === "masraf" && yay > 1 ? s.masraf : hucreMetni(s, c, i + 1);
          return `<td${yay > 1 ? ` rowspan="${yay}"` : ""} style="${hucre}background:${TON_RENGI[s.renk]};${c === "n" || c === "teslim" ? "text-align:center;" : ""}${yay > 1 ? "vertical-align:middle;" : ""}">${kacis(ham)}</td>`;
        }).join("")}</tr>`,
    )
    .join("");
  return `<table dir="${ciktiYonu()}" style="border-collapse:collapse;direction:${ciktiYonu()};">${TABLO_SUTUNLARI.map(([c]) => `<col style="width:${GENISLIK[c] * 7}px">`).join("")}<thead>${bas}${ust}</thead><tbody>${govde}</tbody></table>`;
};

const tabloMetni = (baslik: string, satirlar: TabloSatiri[]) => {
  const t = (x: string) => (/[\t\n"]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x);
  return [baslik, TABLO_SUTUNLARI.map(([, ad]) => ct(ad)).join("\t"), ...satirlar.map((s, i) => TABLO_SUTUNLARI.map(([c]) => t(hucreMetni(s, c, i + 1))).join("\t"))].join("\n");
};

/*
 * Dosya adı Latin harfli: Arapça adı bazı tarayıcılar almıyor, dosya uzantısız
 * "download" iniyordu. Bandın metni dosyanın içinde, ilk satırda.
 */
const dosyaAdi = (hafta: string, son: string) => `muqtarahat-taqarir_${hafta}_${son}.xlsx`;

export function StokTablosu({ ben, hafta, hepsi, plan }: { ben: Kisi; hafta: string; hepsi: boolean; plan?: HaftalikPlan }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const telefon = useTelefon();
  const B = bugun();
  const satirlar = tabloSatirlari(v, hafta, hepsi);
  // Görevlendirilmiş iş listelenmez, takip edildiği yere bağlantısıyla sayılır (kullanıcı; stokTablosu.ts → gorevliYeri).
  const { aktif, sonradan, kaldirilan, gorevli, cikti: ciktilik } = tabloBolumleri(v, satirlar, plan);
  const baslik = tabloBasligi(hafta, haftaSonu(hafta));
  const [secili, setSecili] = useState<string | null>(null);
  const [duzen, setDuzen] = useState<{ id: string; c: TabloSutunu } | null>(null);
  const [pencere, setPencere] = useState<{ tur: "ayrinti"; s: TabloSatiri } | { tur: "sahaIstek"; oneriId: string; indeks: number } | null>(null);
  const [baski, setBaski] = useState(false);

  const cikti = () => ciktilik;
  const kopyala = async () => {
    const c = cikti();
    bildir(t((await zenginKopyala(tabloHtml(baslik, c), tabloMetni(baslik, c))) ? "bKopyalandi" : "kopyalanamadi"));
  };
  const excel = () => {
    const c = cikti();
    const veri = xlsxYaz({
      ad: ct("مقترحات"),
      sagdanSola: true,
      genislikler: TABLO_SUTUNLARI.map(([x]) => GENISLIK[x]),
      bant: baslik,
      basliklar: TABLO_SUTUNLARI.map(([, ad]) => ct(ad)),
      satirlar: c.map((s, i) => TABLO_SUTUNLARI.map(([x]) => hucreMetni(s, x, i + 1))),
      tonlar: c.map((s) => TABLO_RENKLERI.indexOf(s.renk)),
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([veri as BlobPart], { type: XLSX_TURU }));
    a.download = dosyaAdi(hafta, haftaSonu(hafta));
    // Belgede olmayan bağlantıda bazı tarayıcılar dosya adını almıyor.
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  // Baskıda yalnız tablonun temiz kopyası (muhabir kılavuzunun PDF'i gibi).
  useEffect(() => {
    if (!baski) return;
    const kok = document.documentElement;
    const kap = document.createElement("div");
    kap.className = "tablo-baski";
    kap.innerHTML = tabloHtml(baslik, cikti());
    document.body.appendChild(kap);
    const eskiAd = document.title;
    document.title = baslik;
    kok.classList.add("tablo-baskisi");
    const bitir = () => setBaski(false);
    window.addEventListener("afterprint", bitir);
    const zaman = window.setTimeout(() => window.print(), 50);
    return () => {
      window.clearTimeout(zaman);
      window.removeEventListener("afterprint", bitir);
      kok.classList.remove("tablo-baskisi");
      kap.remove();
      document.title = eskiAd;
    };
  }, [baski]);

  // Birimin görüşünü bekleyen teklif de karara bağlanır (kullanıcı: birimin görüşü bağlayıcı değil); muhabire
  // teklif ya da düzeltme bekleyen öneri değil.
  const gundemeEklenir = (s: TabloSatiri) => {
    const sekme = s.oneri && oneriSekmesi(v, s.oneri, B);
    const gorusBekliyor = sekme === "baskasinda" && s.oneri!.durum !== "teklif" && s.oneri!.durum !== "duzeltme" && !!acikSoru(v, s.oneri!.id);
    return !!s.oneri && !s.kalem && !s.paket && (sekme === "karar" || gorusBekliyor) && yapabilir(ben, "haftalikDuzenle");
  };
  // Kalem başka haftanın Weekly'sinde olabilir (teslimi bu haftaya düşmüş): karar ve düzeltme onun.
  const satirPlani = (s: TabloSatiri) => (s.haftaId ? v.haftalik.find((h) => h.id === s.haftaId) : undefined) ?? plan;
  const kararVerilir = (s: TabloSatiri) => {
    const h = satirPlani(s);
    // Verilmiş karar da değişebilir (toplantıdaki gibi); ret satırı soluk ama geri alınabilir.
    return !!h && !!s.kalem && kararVerebilir(ben, h) && !kalemKilitli(h, s.kalem);
  };
  /*
   * Karar düğmeleri her satırda aynı (kullanıcı: standart seçenekler; Stok teklifleri artık "+ Weekly"
   * olmadan burada karara bağlanıyor). Weekly'ye alınmamış teklifte düğme önce günsüz kalemi açar
   * (oneriGundemeEkle, teslim önerinin tahmini), kararı ona yazar. Toplantı sürerken her satırda,
   * değilse seçili satırda.
   */
  const toplanti = !!plan && stokPlanDurumu(plan) === "toplantida";
  const kalemAc = (s: TabloSatiri) => (): HaftalikKalem | null => {
    if (!plan || !s.oneri) return null;
    const tahmin = s.oneri.teslimTahmini && s.oneri.teslimTahmini >= B ? s.oneri.teslimTahmini : undefined;
    const id = oneriGundemeEkle(ben, plan.id, s.oneri.id, { teslimGunu: tahmin });
    return (id && getir().haftalik.find((h) => h.id === plan.id)?.kalemler.find((k) => k.id === id)) || null;
  };
  const kararDugmeleri = (s: TabloSatiri) =>
    kararVerilir(s) ? (
      <KararSecici ben={ben} hafta={satirPlani(s)!} kalem={s.kalem!} />
    ) : gundemeEklenir(s) && plan && kararVerebilir(ben, plan) ? (
      <KararSecici ben={ben} hafta={plan} hazirla={kalemAc(s)} />
    ) : null;
  const toplantiKarari = (s: TabloSatiri) => {
    const d = kararDugmeleri(s);
    return d && <span className="st-dugmeler">{d}</span>;
  };

  /*
   * Şartlı kabul edilip kesinleşmiş işin kararı burada (kullanıcı: şart karşılanınca seçenek orada hazır olsun):
   * şartın kendisi ve düğmeleri satır seçilmeden de görünür; kalem kilitli olduğundan karar düğmeleri çıkmıyordu.
   */
  const sartKutusu = (s: TabloSatiri) =>
    s.paket && sartliBekleyen(s.paket) && yapabilir(ben, "paketDegerlendir") ? (
      <div className="st-sart" data-st-sart={s.paket.id}>
        <small dir="auto">{s.paket.kosul}</small>
        <span className="st-dugmeler">
          <SartDugmeleri ben={ben} p={s.paket} />
        </span>
      </div>
    ) : null;
  const dugmeler = (s: TabloSatiri) => (
    <span className="st-dugmeler">
      {kararDugmeleri(s)}
      {/* Kabulden sonra görev postası, sonra "Üretime al" (kullanıcı: Planlama da alır, aşamaları o belirler). */}
      {s.kalem && satirPlani(s) && <KalemPostaDugmesi hafta={satirPlani(s)!} kalem={s.kalem} />}
      {s.paket && s.paket.durum === "onaylandi" && !s.paket.uretim && uretimYoluBelirleyebilir(ben, s.paket) && <UretimeAlDugmesi ben={ben} paket={s.paket} />}
      {s.oneri && (
        <button type="button" className="dugme dugme-ikincil dugme-kucuk dugme-ikon" onClick={() => setPencere({ tur: "ayrinti", s })} title={t("ayrinti")} aria-label={t("ayrinti")} data-tablo-ayrinti={s.id}>
          <MoreHorizontal size={14} />
        </button>
      )}
    </span>
  );

  // Saha paketinin hücresi düzeltilirken ilk metin paketin kendisinden ("daha sonra belirlenecek" etiketi değil).
  const sahaHucreIlki = (s: TabloSatiri, c: TabloSutunu) => {
    const p = s.sahaAlt && s.oneri?.saha?.paketler[s.sahaAlt.indeks];
    if (!p) return undefined;
    return c === "strap" ? (p.strap ?? "") : c === "isleme" ? (p.islemeFikri || p.gelisme || "") : c === "gorsel" ? (p.gorselIsleme ?? "") : undefined;
  };
  // Seçili saha paketinde "İşlemler": güncelleme iste, not ilet, reddet (ret ve istek geri alma da orada).
  const sahaIstegi = (s: TabloSatiri) =>
    s.sahaAlt && s.oneri && sahaGuncellemeIsteyebilir(ben, s.oneri, v) ? (
      <button
        type="button"
        className="dugme dugme-ikincil dugme-kucuk"
        onClick={(e) => (e.stopPropagation(), setPencere({ tur: "sahaIstek", oneriId: s.oneri!.id, indeks: s.sahaAlt!.indeks }))}
        data-st-saha-islem={s.sahaAlt.sira}
      >
        <MoreHorizontal size={14} /> {t("sahaIslemler")}
      </button>
    ) : null;
  const duzenlenir = (s: TabloSatiri, c: TabloSutunu) => {
    // Saha paketinin satırı öneride kalan paket: strap, işleme ve görsel pakete yazılır (kullanıcı: saha paketleri
    // tek tek revize edilsin); öbür hücreler önerinin.
    if (s.sahaAlt) return (c === "strap" || c === "isleme" || c === "gorsel") && !s.dusuk && !!s.oneri && sahaPaketiDuzenleyebilir(ben, s.oneri, s.sahaAlt.indeks, v);
    const a = ALAN[c];
    // Program yoksa seçecek bir şey yok: yayın yeri masanın adı kalır.
    if (c === "jiha" && !(v.programlar ?? []).some((p) => !p.pasif)) return false;
    // Kalemli masraf (çekim, ulaşım…) hücrede serbest metne çevrilmez; kalemler önerinin penceresinde.
    if (c === "masraf" && (s.oneri?.masraflar?.length || s.paket?.masraflar?.length)) return false;
    return !!a && !s.dusuk && tabloHucresiDuzenlenir(ben, a, satirPlani(s)?.id, s.oneri?.id, s.kalem?.id);
  };
  const kaydetHucre = (s: TabloSatiri, c: TabloSutunu, deger: string) => {
    setDuzen(null);
    if (s.sahaAlt && s.oneri) {
      if (deger.trim() === (sahaHucreIlki(s, c) ?? "").trim()) return;
      const alan = c === "strap" ? "strap" : c === "isleme" ? "islemeFikri" : "gorselIsleme";
      if (!sahaPaketiKaydet(ben, s.oneri.id, s.sahaAlt.indeks, { [alan]: deger })) bildir(t("sahaKaydedilemedi"));
      return;
    }
    const a = ALAN[c]!;
    const eski = c === "teslim" ? (s.teslim ?? "") : c === "jiha" ? (s.oneri?.programId ?? "") : c === "masraf" ? (s.oneri?.ekMasraf ?? "") : s[c as "strap" | "isleme" | "gorsel"];
    if (deger.trim() === eski.trim()) return;
    if (!tabloHucresiKaydet(ben, a, deger, satirPlani(s)?.id, s.oneri?.id, s.kalem?.id)) bildir(t("sttKaydedilemedi"));
  };

  const ust = (
    <div className="st-arac">
      <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={kopyala} data-tablo-arac="kopya" title={t("sttKopyala")} aria-label={t("sttKopyala")}>
        <ClipboardCopy size={14} /> <span className="st-arac-ad">{t("sttKopyala")}</span>
      </button>
      <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={excel} data-tablo-arac="excel">
        <Download size={14} /> Excel
      </button>
      {!telefon && (
        <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setBaski(true)} data-tablo-arac="yazdir">
          <Printer size={14} /> {t("yazdir")}
        </button>
      )}
    </div>
  );

  const ciz = (satirlar: TabloSatiri[], bosYaz: boolean) => (satirlar.length === 0 ? (
        !bosYaz ? null : (
        <p className="soluk st-bos">{t("kayitYok")}</p>
      )) : telefon ? (
        <TabloKartlari satirlar={satirlar} secili={secili} setSecili={setSecili} dugmeler={dugmeler} sahaIstegi={sahaIstegi} sart={sartKutusu} karar={toplanti ? toplantiKarari : undefined} />
      ) : (
        <div className="st-kaydirma">
          <table className="st-izgara">
            <colgroup>
              {TABLO_SUTUNLARI.map(([c]) => (
                <col key={c} style={{ inlineSize: `${(GENISLIK[c] / TOPLAM) * 88}%` }} />
              ))}
              <col className="st-durum-sutun" />
            </colgroup>
            <thead>
              <tr>
                {TABLO_SUTUNLARI.map(([c, ad]) => (
                  <th key={c}>
                    <Icerik>{ct(ad)}</Icerik>
                  </th>
                ))}
                <th>{t("durum")}</th>
              </tr>
            </thead>
            <tbody>
              {satirlar.map((s, i) => {
                // Saha paketinin satırı önerisiyle birlikte seçilir; karar ve düğmeler önerinin satırında.
                const anaId = s.sahaAlt?.ana ?? s.id;
                const acik = secili === anaId;
                return (
                  <tr
                    key={s.id}
                    data-renk={s.renk}
                    className={`st-renk-${s.renk}${grupBasiMi(satirlar, i) ? " st-grup-bas" : ""}${acik ? " secili" : ""}${s.dusuk ? " dusuk" : ""}${s.sahaAlt ? " st-saha-alt" : ""}${s.sahaRet ? " st-saha-ret" : ""}`}
                    onClick={() => setSecili(anaId)}
                    data-tablo-satir={s.id}
                    data-durum={s.durum}
                    {...(s.sahaAlt && { "data-st-saha-paket": s.sahaAlt.sira })}
                  >
                    {TABLO_SUTUNLARI.map(([c]) => {
                      const yay = c === "masraf" ? masrafYayilimi(s) : 1;
                      if (!yay) return null;
                      const ed = duzenlenir(s, c);
                      if (duzen?.id === s.id && duzen.c === c)
                        return (
                          <td key={c} className="st-duzen">
                            <HucreDuzeni c={c} ilk={s.sahaAlt ? (sahaHucreIlki(s, c) ?? "") : c === "teslim" ? (s.teslim ?? "") : c === "jiha" ? (s.oneri?.programId ?? "") : c === "masraf" ? (s.oneri?.ekMasraf ?? s.masraf) : s[c as "strap"]} bitir={(x) => (x === null ? setDuzen(null) : kaydetHucre(s, c, x))} />
                          </td>
                        );
                      // Muhabirin adı her satırda (kullanıcı: aynı muhabirin ikinci teklifinde boş kalıyordu); grup ayracı çizgide.
                      const deger = c === "n" ? String(i + 1) : c === "jiha" ? jihaEkrani(s, dil) : c === "strap" ? s.strap : c === "masraf" ? s.masraf : hucreMetni(s, c, i + 1);
                      return (
                        <td
                          key={c}
                          {...(yay > 1 && { rowSpan: yay, "data-st-ortak-masraf": yay })}
                          className={`st-${c}${ed ? " duzenlenir" : ""}${yay > 1 ? " st-ortak" : ""}`}
                          tabIndex={ed ? 0 : undefined}
                          onDoubleClick={ed ? () => setDuzen({ id: s.id, c }) : undefined}
                          onKeyDown={ed ? (e) => e.key === "Enter" && (e.preventDefault(), setDuzen({ id: s.id, c })) : undefined}
                          data-tablo-hucre={c}
                        >
                          {c === "n" || c === "teslim" ? (
                            <bdi dir="ltr">{deger}</bdi>
                          ) : c === "masraf" && masrafKalemleri(s).length ? (
                            <MasrafHucresi s={s} baslik={`${sutunAdi("masraf")} · ${s.strap}`} />
                          ) : (
                            <Icerik blok>
                              {c === "strap" && s.sahaAlt && <SahaEtiketi />}
                              <span className={acik ? undefined : "st-kes"}>{deger}</span>
                              {c === "strap" && s.saha && <span className="st-saha soluk" data-st-saha>{s.saha}</span>}
                            </Icerik>
                          )}
                        </td>
                      );
                    })}
                    <td className="st-durum">
                      {s.sahaAlt && s.oneri && (
                        <>
                          <SahaIstekRozeti p={s.oneri.saha?.paketler[s.sahaAlt.indeks]} />
                          {acik && sahaIstegi(s)}
                        </>
                      )}
                      {!s.sahaAlt && (
                        <>
                          <SatirDurumu s={s} />
                          {sartKutusu(s)}
                          {acik ? dugmeler(s) : toplanti && toplantiKarari(s)}
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ));

  return (
    <div className="stok-tablo" data-stok-tablo={hafta}>
      {ust}
      <div className="st-bant">{baslik}</div>
      {/* Kaldırılanlar listede durmasın (kullanıcı): ayrı, kapalı grupta en altta; geri alınabilir. */}
      {ciz(aktif, true)}
      {sonradan.length > 0 && (
        <details className="st-kaldirilan" data-st-sonradan>
          <summary>{t("stSonradan", { n: sonradan.length })}</summary>
          {ciz(sonradan, false)}
        </details>
      )}
      {gorevli.length > 0 && (
        <p className="st-gorevli" data-st-gorevli={gorevli.length}>
          <span>{t("stGorevli", { n: gorevli.length })}</span>
          {GOREVLI_YERLERI.map((y) => [y, gorevli.filter((x) => x.yer === y).length] as const)
            .filter(([, n]) => n > 0)
            .map(([y, n]) => (
              <a key={y} href={y === "nextday" ? "#/nextday" : `#/stok/${y}`} data-st-gorevli-yer={y}>
                {t(YER_ADI[y])} <em>{n}</em>
              </a>
            ))}
        </p>
      )}
      {/* Haftanın masrafı görevlendirilmiş işi de sayar: onaylanan masraf haftanın toplamından düşmesin. */}
      <HaftaMasrafi {...haftaMasrafi([...aktif, ...sonradan, ...gorevli.map((x) => x.s)])} />
      {kaldirilan.length > 0 && (
        <details className="st-kaldirilan" data-st-kaldirilanlar>
          <summary>{t("stKaldirilanlar", { n: kaldirilan.length })}</summary>
          {ciz(kaldirilan, false)}
        </details>
      )}
      {pencere?.tur === "ayrinti" && pencere.s.oneri && <OneriAyrinti ben={ben} oneri={pencere.s.oneri} kapat={() => setPencere(null)} />}
      {pencere?.tur === "sahaIstek" && <SahaPaketPenceresi oneriId={pencere.oneriId} sira={pencere.indeks} kapat={() => setPencere(null)} />}
    </div>
  );
}

function HucreDuzeni({ c, ilk, bitir }: { c: TabloSutunu; ilk: string; bitir: (x: string | null) => void }) {
  const [x, setX] = useState(ilk);
  const v = useVeri();
  const programlar = (v.programlar ?? []).filter((p) => !p.pasif || p.id === ilk);
  const alan = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const a = alan.current;
    if (!a) return;
    a.focus();
    a.setSelectionRange(a.value.length, a.value.length);
  }, []);
  // Önerilen yayın yeri: Programlar'ın tanımlı programı ya da boş (masa adı görünür).
  if (c === "jiha")
    return (
      <span className="st-tarih" onClick={(e) => e.stopPropagation()}>
        <select
          autoFocus
          value={x}
          onChange={(e) => bitir(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), bitir(null))}
          onBlur={() => bitir(null)}
          data-tablo-duzen={c}
        >
          <option value="">—</option>
          {programlar.map((p) => (
            <option key={p.id} value={p.id}>
              {p.ad}
            </option>
          ))}
        </select>
      </span>
    );
  if (c === "teslim")
    return (
      <span className="st-tarih" onClick={(e) => e.stopPropagation()}>
        <TarihGirdisi value={x} min={bugun()} onChange={(e) => bitir(e.target.value)} data-tablo-duzen={c} />
        <button type="button" className="dugme dugme-ikincil dugme-kucuk dugme-ikon" onClick={() => bitir(null)} aria-label="Esc">
          <X size={14} />
        </button>
      </span>
    );
  // Enter kaydeder, Shift+Enter alt satır, Esc vazgeçer (Excel'in hücresi gibi).
  const tus = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      bitir(null);
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      bitir(x);
    }
  };
  return (
    <textarea
      ref={alan}
      {...(c === "masraf" ? { dir: "auto" } : icerikAlani)}
      value={x}
      rows={c === "isleme" || c === "gorsel" ? 6 : 2}
      onChange={(e) => setX(e.target.value)}
      onKeyDown={tus}
      onBlur={() => bitir(x)}
      onClick={(e) => e.stopPropagation()}
      data-tablo-duzen={c}
    />
  );
}

/* Telefonda dokuz sütun sığmıyor: muhabire göre gruplu kartlar, açık kartta işleme ve görsel. */
function TabloKartlari({
  satirlar,
  secili,
  setSecili,
  dugmeler,
  sahaIstegi,
  sart,
  karar,
}: {
  satirlar: TabloSatiri[];
  secili: string | null;
  setSecili: (id: string | null) => void;
  dugmeler: (s: TabloSatiri) => React.ReactNode;
  sahaIstegi: (s: TabloSatiri) => React.ReactNode;
  sart: (s: TabloSatiri) => React.ReactNode;
  karar?: (s: TabloSatiri) => React.ReactNode;
}) {
  const { dil } = useDil();
  return (
    <div className="st-kartlar">
      {satirlar.map((s, i) => {
        const acik = secili === s.id;
        // Saha paketi: önerinin kartının altında küçük kart (strap; açınca işleme ve görsel), masraf ve karar önerinin kartında.
        if (s.sahaAlt)
          return (
            <div key={s.id} className={`st-renk-${s.renk} st-saha-alt${s.sahaRet ? " st-saha-ret" : ""}`} data-renk={s.renk}>
              <article className={`st-kart${acik ? " acik" : ""}${s.dusuk ? " dusuk" : ""}`} data-tablo-satir={s.id} data-st-saha-paket={s.sahaAlt.sira}>
                <button type="button" className="st-kart-bas" onClick={() => setSecili(acik ? null : s.id)} aria-expanded={acik}>
                  <small>{i + 1}</small>
                  <Icerik blok>
                    <SahaEtiketi />
                    {s.strap || "—"}
                  </Icerik>
                </button>
                <SahaIstekRozeti p={s.oneri?.saha?.paketler[s.sahaAlt.indeks]} />
                {acik && sahaIstegi(s)}
                {acik &&
                  (["isleme", "gorsel"] as const).map(
                    (c) =>
                      s[c] && (
                        <div key={c} className="st-kart-metin">
                          <Icerik blok>
                            <b>{sutunAdi(c)}</b>
                            {s[c]}
                          </Icerik>
                        </div>
                      ),
                  )}
              </article>
            </div>
          );
        return (
          <div key={s.id} className={`st-renk-${s.renk}${grupBasiMi(satirlar, i) && i > 0 ? " st-grup-bas" : ""}`} data-renk={s.renk}>
            <article className={`st-kart${acik ? " acik" : ""}${s.dusuk ? " dusuk" : ""}`} data-tablo-satir={s.id} data-durum={s.durum}>
              <button type="button" className="st-kart-bas" onClick={() => setSecili(acik ? null : s.id)} aria-expanded={acik}>
                <small>{i + 1}</small>
                <Icerik blok>{s.strap || "—"}</Icerik>
              </button>
              {s.saha && (
                <Icerik blok>
                  <span className="st-saha soluk" data-st-saha>{s.saha}</span>
                </Icerik>
              )}
              <Icerik blok>
                {/* Muhabirin adı her kartta (kullanıcı; tablodaki gibi), grubun başında ayrıca değil. */}
                <span className="soluk">{[s.muhabir || "—", s.ulke, jihaEkrani(s, dil)].filter(Boolean).join(" · ")}</span>
              </Icerik>
              <div className="st-kart-alt">
                <SatirDurumu s={s} />
                <span>
                  {s.teslim && <bdi dir="ltr">{tabloTarihi(s.teslim)}</bdi>}
                  {s.masraf && !masrafKalemleri(s).length && (
                    <bdi dir="auto" className="st-kart-masraf" data-st-masraf>
                      {s.masraf}
                    </bdi>
                  )}
                </span>
              </div>
              <MasrafKatlanir s={s} ad={sutunAdi("masraf")} />
              {sart(s)}
              {!acik && karar?.(s)}
              {acik && (
                <>
                  {s.isleme && (
                    <div className="st-kart-metin">
                      <Icerik blok>
                        <b>{sutunAdi("isleme")}</b>
                        {s.isleme}
                      </Icerik>
                    </div>
                  )}
                  {s.gorsel && (
                    <div className="st-kart-metin">
                      <Icerik blok>
                        <b>{sutunAdi("gorsel")}</b>
                        {s.gorsel}
                      </Icerik>
                    </div>
                  )}
                  {dugmeler(s)}
                </>
              )}
            </article>
          </div>
        );
      })}
    </div>
  );
}
