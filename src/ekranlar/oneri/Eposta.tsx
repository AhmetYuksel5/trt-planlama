import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { TransferKartlari } from "../../bilesenler/TransferKarti";
import { SaatGirdisi, TarihGirdisi } from "../../bilesenler/TarihSaat";
import { YzDuzelt } from "../../bilesenler/YzDuzelt";
import { muhabirAdresleri, muhabirlerinAdresleri } from "../../muhabirIletisim";
import { ClipboardCopy, Inbox, Link2, Loader2, Mail, MailCheck, MailMinus, MailQuestion, MailX, Megaphone, Paperclip, Scissors, Smartphone, Upload } from "lucide-react";
import { GeriBag } from "../../bilesenler/GeriBag";
import { useState, type DragEvent } from "react";
import { Avatar, Bos, Icerik, Kart, Rozet, Sayac, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { aralikYaz, metin, saatYaz, tarihYaz, useDil, type Anahtar } from "../../dil";
import { cagriKaydet, cagriListesiKaydet, epostaYanitiIsle, yanitBagla, yanittanOneri, type YanitOneriGirdisi, type YanitSonucu } from "../../eylemler";
import { gizliEkMi, imzaSatirlari, imzaSatiriTemizle, postaMetniSadelestir, ORNEK_PLANLAMA_ADRESI, cagriGovdesi, cagriKonusu, ADRES_SINIRI, emlUret, etiketUret, haftaAraligiAr, mailtoUret, type GelenEposta, type GidenEposta } from "../../eposta";
import { TUR_ADI } from "../../etiketler";
import { bugun, gunEkle, yerelGun } from "../../tarih";
import { SECILEN_TURLER, TAKIP_BICIMI, oneriSinirIcinde, oneriEnAzIcinde, cagriTuru, kisiBul, muhabirler, cagriListesi, useVeri, type Bicim, type Cagri as CagriKaydi, type IcerikTuru, type Kisi, type Oneri, type OneriBicimi, type Yanit } from "../../veri";
import { yapabilir } from "../../yetki";
import { git } from "../../yol";
import { useBen } from "../../oturum";
import { SayfaBasi } from "../ana/Planlama";
import { BicimSecici, MuhabirSecici, OneriBicimSecici } from "../nextday/Formlar";
import { indir } from "../../bilesenler/indir";
import { YzBicimle } from "../../bilesenler/YzOneri";
import { OneriMetinAlanlari } from "./OneriFormu";
import { BaglantiAlani, EkBilgiler, MasrafKalemleri, ProgramAdaylari, ekOzeti } from "./OneriEkleri";
import { GorselEkleAlani } from "../../bilesenler/OneriGorselleri";
import { DosyaIkonu, useEkIndir } from "../../bilesenler/PostaEki";
import { BaglantiliMetin } from "../../bilesenler/BaglantiliMetin";
import { sahaGecerli, sahaGunSayisi } from "../../saha";
import { SahaKutusu } from "./SahaKutusu";

/**
 * Öneri çağrısı ve gelen yanıtlar.
 *
 * Gönderim planlamacının kendi e-postasından: uygulama Outlook taslağını
 * ya da telefonun e-posta uygulamasını Kime/BCC/konu dolu açıyor. Yanıtlar
 * planlama kutusuna düşüyor; sunucu bağlanınca oradan kendiliğinden
 * gelecek (belgeler/eposta-entegrasyonu.md), o zamana kadar Outlook'tan
 * sürükle-bırak ya da metin yapıştırma aynı işlemeden geçiyor.
 */

/* Giden e-posta her zaman Arapça; arayüz dili ne olursa olsun. */
export const metinAr = (k: Anahtar, p?: Record<string, string>) => metin(k, ciktiDili(), p);

export const panoya = async (metin: string, t: (k: Anahtar) => string) => {
  try {
    await navigator.clipboard.writeText(metin);
    bildir(t("bKopyalandi"));
  } catch {
    bildir(t("kopyalanamadi"));
  }
};

/** Outlook'a ";" ile, telefona "," ile; ikisi de çoğu istemcide geçiyor, Outlook'un alışkanlığı ";". */
export const adresler = (v: ReturnType<typeof useVeri>, kimlikler: string[]) =>
  muhabirlerinAdresleri(kimlikler.map((id) => kisiBul(v, id)));

/**
 * Giden e-postayı açan düğmeler; açmak çağrıyı da kaydediyor ki yanıtlar
 * eşleşsin. Bilgisayarda Outlook taslak dosyası: mailto denendi, varsayılan
 * e-posta uygulaması yoksa ya da adres Windows'un sınırını aşınca tarayıcı
 * sessizce hiçbir şey yapmıyordu. Telefonda dosya açılmadığı için mailto.
 */
export function GonderDugmeleri({ eposta, dosyaAdi, once }: { eposta: GidenEposta; dosyaAdi: string; once?: () => void }) {
  const { t } = useDil();
  // BCC adrese sığmıyorsa adresten çıkıyor ve basınca panoya gidiyor; kesilen BCC'de muhabir sessizce düşmesin.
  const bccli = mailtoUret(eposta).length <= ADRES_SINIRI;
  return (
    <div className="form-alt">
      {eposta.bcc.length > 0 && (
        <button className="dugme dugme-ikincil" onClick={() => panoya(eposta.bcc.join("; "), t)}>
          <ClipboardCopy size={16} /> {t("bccKopyala")}
        </button>
      )}
      <a
        className="dugme dugme-ikincil"
        href={mailtoUret(eposta, bccli)}
        onClick={() => {
          once?.();
          if (!bccli)
            navigator.clipboard.writeText(eposta.bcc.join("; ")).then(
              () => bildir(t("bccPanoda")),
              () => bildir(t("kopyalanamadi")),
            );
        }}
      >
        <Smartphone size={16} /> {t("telefondaAc")}
      </a>
      <button
        className="dugme"
        onClick={() => {
          once?.();
          indir(dosyaAdi, emlUret(eposta), "message/rfc822");
        }}
      >
        <Mail size={16} /> {t("outlooktaAc")}
      </button>
    </div>
  );
}

/** Çağrının varsayılan BCC listesi: çağrı listesindeki muhabirler (izinliler ve listeden çıkarılanlar hariç). */
export const izinliHaric = (v: ReturnType<typeof useVeri>) => cagriListesi(v).map((k) => k.id);

/** Son kullanılan Kime adresi; ilk çağrıda kurgusal örnek adres (gerçeği planlamacı yazıyor). */
export const sonKime = (v: ReturnType<typeof useVeri>) => [...v.cagrilar].sort((a, b) => b.zaman.localeCompare(a.zaman))[0]?.kime ?? ORNEK_PLANLAMA_ADRESI;

/** Kime ve BCC: BCC'deki muhabirler düzenlenebilir, izinliler varsayılan olarak dışarıda. */
/* kalici: seçim çağrı listesine yazılabilir mi; duyuruda hayır, duyuru alıcısı çağrı listesini değiştirmez. */
export function AliciAlanlari({ kime, setKime, bcc, setBcc, kalici = true }: { kime: string; setKime: (k: string) => void; bcc: string[]; setBcc: (b: string[]) => void; kalici?: boolean }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const ben = useBen();
  const [aliciAcik, setAliciAcik] = useState(false);
  /* Seçimi kalıcı yap: işaretsiz bırakılan (izinli olmayan) muhabirler çağrı listesinden çıkar, sonraki çağrılar ve otomatik çağrı onsuz. */
  const kaliciDisi = muhabirler(v).filter((k) => !bcc.includes(k.id) && k.durum !== "izinli" && !k.pasif).map((k) => k.id);
  const kaliciFarkli = JSON.stringify([...kaliciDisi].sort()) !== JSON.stringify([...(v.cagriDisi ?? [])].sort());
  const liste = [...muhabirler(v)].sort((a, b) => ad(a).localeCompare(ad(b)));
  return (
    <>
      <label>
        {t("kime")}
        <input type="email" dir="ltr" value={kime} onChange={(e) => setKime(e.target.value)} />
      </label>
      <div>
        <div className="alan-etiket">
          {t("bccAlicilar")} · {t("aliciSayisi", { n: bcc.length })}
        </div>
        <div className="dugmeler ara-ust">
          <button className="dugme dugme-sade dugme-kucuk" onClick={() => setAliciAcik(!aliciAcik)}>
            {t("alicilariDuzenle")}
          </button>
          {aliciAcik && (
            <>
              <button className="dugme dugme-sade dugme-kucuk" onClick={() => setBcc(liste.map((k) => k.id))}>
                {t("tumunuSec")}
              </button>
              <button className="dugme dugme-sade dugme-kucuk" onClick={() => setBcc(izinliHaric(v))}>
                {t("izinliHaric")}
              </button>
              {kalici && ben && kaliciFarkli && (
                <button className="dugme dugme-ikincil dugme-kucuk" onClick={() => cagriListesiKaydet(ben, kaliciDisi) && bildir(t("cagriListesiKaydedildi"))} data-cagri-listesi-kaydet>
                  {t("cagriListesiYap")}
                </button>
              )}
            </>
          )}
        </div>
        {aliciAcik && (
          <fieldset className="secim-grubu ara-ust-2">
            {liste.map((k) => (
              <label key={k.id} className="secim-cip" title={muhabirAdresleri(k).join(", ")}>
                <input type="checkbox" checked={bcc.includes(k.id)} onChange={() => setBcc(bcc.includes(k.id) ? bcc.filter((x) => x !== k.id) : [...bcc, k.id])} />
                {ad(k)}
                {k.durum === "izinli" && <Rozet>{t("kdIzinli")}</Rozet>}
                {(v.cagriDisi ?? []).includes(k.id) && <Rozet>{t("cagriListesiDisi")}</Rozet>}
              </label>
            ))}
          </fieldset>
        )}
      </div>
    </>
  );
}

/**
 * Çağrı listesi (Ayarlar › Otomatik öneri çağrısı): her muhabir işaretli ya da
 * değil, değişiklik hemen kaydedilir. İzinli olan o gün zaten düşer, işareti
 * kalıcı listeyi değiştirmez.
 */
export function CagriListesi() {
  const { t, ad } = useDil();
  const v = useVeri();
  const ben = useBen();
  const disi = new Set(v.cagriDisi ?? []);
  const liste = muhabirler(v).filter((k) => !k.pasif).sort((a, b) => ad(a).localeCompare(ad(b)));
  const yetkili = !!ben && yapabilir(ben, "cagriHazirla");
  const degistir = (id: string) => ben && cagriListesiKaydet(ben, disi.has(id) ? [...disi].filter((x) => x !== id) : [...disi, id]);
  return (
    <fieldset className="secim-grubu ara-ust-2" data-cagri-listesi disabled={!yetkili}>
      {liste.map((k) => (
        <label key={k.id} className="secim-cip" title={muhabirAdresleri(k).join(", ")}>
          <input type="checkbox" checked={!disi.has(k.id)} onChange={() => degistir(k.id)} data-cagri-listesi-kisi={k.id} />
          {ad(k)}
          {k.durum === "izinli" && <Rozet>{t("kdIzinli")}</Rozet>}
          {!muhabirAdresleri(k).length && <Rozet>{t("kcAdresYok")}</Rozet>}
        </label>
      ))}
    </fieldset>
  );
}

/** Gönderilecek e-postanın önizlemesi; gövde düzenlenebilir, giden metin her zaman Arapça. */
export function EpostaOnizleme({ eposta, alici, govde, setGovde }: { eposta: GidenEposta; /** Muhabir sayısı: iki adresi olan bir kişi sayılır. */ alici: number; govde: string; setGovde: (g: string) => void }) {
  const { t } = useDil();
  return (
    <div className="eposta-kutu">
      <header>
        <span>
          {t("kime")}: <bdi>{eposta.kime}</bdi>
        </span>
        <span>· BCC: {t("aliciSayisi", { n: alici })}</span>
        <span>
          · {t("konu")}: <Icerik>{eposta.konu}</Icerik>
        </span>
      </header>
      <textarea className="girdi" {...icerikAlani} value={govde} onChange={(e) => setGovde(e.target.value)} />
      <YzDuzelt metin={govde} degistir={setGovde} />
      {eposta.tablo && (
        <div className="tablo-sar eposta-tablosu" dir={ciktiYonu()} lang={ciktiDili()}>
          <table>
            <thead>
              <tr>
                {eposta.tablo.map((b) => (
                  <th key={b}>{b}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[0, 1].map((i) => (
                <tr key={i}>
                  {eposta.tablo!.map((b) => (
                    <td key={b} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** Çağrı listesinde ve seçicide çağrının adı: Next Day'de günü, haftalıkta hafta aralığı. */
export const useCagriAdi = () => {
  const { t, dil } = useDil();
  return (c: CagriKaydi) =>
    cagriTuru(c) === "haftalik" ? `${t("haftalik")} · ${aralikYaz(c.tarih, gunEkle(c.tarih, 6), dil)}` : tarihYaz(c.tarih, dil, "tam");
};

export function Cagri({ ben, tarih }: { ben: Kisi; tarih?: string }) {
  const { t } = useDil();
  const v = useVeri();
  const B = bugun();
  const son = [...v.cagrilar].filter((c) => cagriTuru(c) === "nextday").sort((a, b) => b.zaman.localeCompare(a.zaman))[0];
  const [hedef, setHedef] = useState(tarih ?? gunEkle(B, 1));
  const [sonSaat, setSonSaat] = useState(son?.sonSaat ?? "15:00");
  const [kime, setKime] = useState(sonKime(v));
  const [bcc, setBcc] = useState<string[]>(() => izinliHaric(v));
  const [govde, setGovde] = useState(cagriGovdesi(hedef, sonSaat));
  const konu = cagriKonusu(hedef);
  const eposta: GidenEposta = { kime, bcc: adresler(v, bcc), konu, govde };
  const kaydet = () => cagriKaydet(ben, { tur: "nextday", tarih: hedef, metin: govde, sonSaat, kime, bcc, etiket: etiketUret(hedef) });

  return (
    <>
      <GeriBag href="#/oneriler" metin={t("mOneriler")} />
      <SayfaBasi
        ikon={<Megaphone size={26} />}
        baslik={t("oneriCagrisi")}
       
        sagUc={
          <a className="dugme dugme-ikincil" href="#/oneriler/yanitlar">
            <Inbox size={16} /> {t("gelenYanitlar")}
          </a>
        }
      />
      <div className="iz iz-ana-yan">
        <Kart>
          <div className="form">
            <div className="satir">
              <label>
                {t("hedefPlan")}
                <TarihGirdisi
                 
                  value={hedef}
                  min={B}
                  onChange={(e) => {
                    setHedef(e.target.value);
                    setGovde(cagriGovdesi(e.target.value, sonSaat));
                  }}
                />
              </label>
              <label>
                {t("sonSaatGmt")}
                <SaatGirdisi
                 
                  value={sonSaat}
                  onChange={(e) => {
                    setSonSaat(e.target.value);
                    setGovde(cagriGovdesi(hedef, e.target.value));
                  }}
                />
              </label>
            </div>
            <AliciAlanlari kime={kime} setKime={setKime} bcc={bcc} setBcc={setBcc} />
            <EpostaOnizleme eposta={eposta} alici={bcc.filter((id) => muhabirAdresleri(kisiBul(v, id)).length).length} govde={govde} setGovde={setGovde} />
            <GonderDugmeleri eposta={eposta} dosyaAdi={`cagri-${hedef}.eml`} once={kaydet} />
          </div>
        </Kart>
        <OncekiCagrilar />
      </div>
    </>
  );
}

export function OncekiCagrilar({ tur }: { tur?: "nextday" | "haftalik" }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const cagriAdi = useCagriAdi();
  const liste = v.cagrilar.filter((c) => !tur || cagriTuru(c) === tur).sort((a, b) => b.zaman.localeCompare(a.zaman));
  return (
    <Kart baslik={t("oncekiCagrilar")}>
      {liste.length === 0 ? (
        <Bos kucuk metin={t("kayitYok")} />
      ) : (
        <ul className="liste">
          {liste.map((c) => (
            <li key={c.id}>
              <div className="ad">
                <a href={`#/oneriler/yanitlar/${c.id}`}>{cagriAdi(c)}</a>
                <small>
                  {ad(kisiBul(v, c.olusturan))} · {tarihYaz(yerelGun(c.zaman), dil, "kisa")} {saatYaz(c.zaman, dil)}
                  {c.sonSaat && ` · ${t("sonSaat")} ${c.sonSaat}`}
                </small>
              </div>
              <Rozet ton="vurgu">
                {yanitVerenler(v, c).length} / {c.bcc.length}
              </Rozet>
            </li>
          ))}
        </ul>
      )}
    </Kart>
  );
}

/* --- Gelen yanıtlar --- */

type AliciDurumu = "oneri" | "uygulama" | "oneriYok" | "yanitYok";

/** Çağrıya yanıt vermiş sayılan: e-postayla yanıtlamış ya da uygulamadan bu çağrıya öneri göndermiş. */
const aliciDurumu = (v: ReturnType<typeof useVeri>, c: CagriKaydi, kisiId: string): AliciDurumu => {
  const yanitlar = v.yanitlar.filter((y) => y.cagriId === c.id && y.kisiId === kisiId);
  const oneriler = v.oneriler.filter((o) => o.cagriId === c.id && o.muhabirId === kisiId);
  if (yanitlar.some((y) => y.durum === "oneri")) return "oneri";
  if (oneriler.length) return "uygulama";
  if (yanitlar.some((y) => y.durum === "oneriYok")) return "oneriYok";
  return "yanitYok";
};
const yanitVerenler = (v: ReturnType<typeof useVeri>, c: CagriKaydi) => c.bcc.filter((id) => aliciDurumu(v, c, id) !== "yanitYok");

const DURUM_GORUNUMU: Record<AliciDurumu, { ad: Anahtar; ton: string }> = {
  oneri: { ad: "yd_oneri", ton: "iyi" },
  uygulama: { ad: "ydUygulama", ton: "iyi" },
  oneriYok: { ad: "yd_oneriYok", ton: "" },
  yanitYok: { ad: "ydYanitYok", ton: "uyari" },
};

const htmldenMetin = (html: string) => new DOMParser().parseFromString(html, "text/html").body.innerText;

/*
 * Outlook'tan sürüklenen e-posta .msg (Outlook'un kendi biçimi), web
 * Outlook ve Gmail'den indirilen .eml. Okuyucular yalnız gerektiğinde
 * yükleniyor; ana sayfa ağırlaşmasın. Exchange içinden gelen e-postada
 * gönderen alanı iç adres olabiliyor; önce SMTP adresine bakılıyor.
 */
export const dosyaOku = async (f: File): Promise<GelenEposta> => {
  if (/\.msg$/i.test(f.name)) {
    /* CommonJS paketin varsayılanı paketleyicide bir kat daha sarılı gelebiliyor; ikisini de karşıla. */
    type Okuyucu = typeof import("@kenjiuno/msgreader").default;
    const modul: { default: Okuyucu | { default: Okuyucu } } = await import("@kenjiuno/msgreader");
    const MsgReader = "default" in modul.default ? modul.default.default : modul.default;
    const d = new MsgReader(await f.arrayBuffer()).getFileData();
    const smtp = [d.senderSmtpAddress, d.sentRepresentingSmtpAddress, d.senderEmail].find((a) => a?.includes("@"));
    const zaman = d.messageDeliveryTime ?? d.clientSubmitTime;
    return {
      kimden: smtp ?? "",
      kimdenAd: d.senderName,
      konu: d.subject ?? "",
      metin: d.body ?? (d.bodyHtml ? htmldenMetin(d.bodyHtml) : ""),
      zaman: zaman ? new Date(zaman).toISOString() : undefined,
      mesajKimligi: d.messageId,
      ekler: (d.attachments ?? []).map((a) => a.fileName ?? a.name ?? "").filter(Boolean),
    };
  }
  const { default: PostalMime } = await import("postal-mime");
  const e = await PostalMime.parse(await f.arrayBuffer());
  return {
    kimden: e.from?.address ?? "",
    kimdenAd: e.from?.name,
    konu: e.subject ?? "",
    metin: e.text ?? (e.html ? htmldenMetin(e.html) : ""),
    zaman: e.date && !Number.isNaN(Date.parse(e.date)) ? new Date(e.date).toISOString() : undefined,
    mesajKimligi: e.messageId,
    ekler: e.attachments.map((a) => a.filename ?? "").filter(Boolean),
  };
};

function IceAktar({ ben, cagri }: { ben: Kisi; cagri?: CagriKaydi }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const [ustunde, setUstunde] = useState(false);
  const [yapistir, setYapistir] = useState({ kisiId: "", metin: "" });
  const sonuc = (s: YanitSonucu | null) => {
    if (!s) return;
    bildir(s.durum === "tekrar" ? t("bYanitTekrar") : t("bYanitIslendi", { sonuc: t(`yd_${s.durum}` as Anahtar) }));
  };
  const dosyalar = async (liste: FileList | null) => {
    for (const f of Array.from(liste ?? [])) {
      try {
        sonuc(epostaYanitiIsle(ben, await dosyaOku(f), "iceAktarma"));
      } catch (hata) {
        /* Okunamayan dosyanın nedeni geliştirici konsolunda kalsın; kullanıcıya kısa bildirim. */
        console.error(f.name, hata);
        bildir(t("bDosyaOkunamadi"));
      }
    }
  };
  const birak = (e: DragEvent) => {
    e.preventDefault();
    setUstunde(false);
    dosyalar(e.dataTransfer.files);
  };
  const kisi = kisiBul(v, yapistir.kisiId);
  return (
    <Kart baslik={t("iceAktar")} ikon={<Upload size={18} />}>
      <label
        className={`birakma-alani ara-ust-2 ${ustunde ? "ustunde" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setUstunde(true);
        }}
        onDragLeave={() => setUstunde(false)}
        onDrop={birak}
      >
        <Mail size={22} />
        <b>{t("surukleBirak")}</b>
        <span className="dugme dugme-ikincil dugme-kucuk">{t("dosyaSec")}</span>
        <input type="file" accept=".msg,.eml,message/rfc822" multiple hidden onChange={(e) => dosyalar(e.target.files).then(() => (e.target.value = ""))} />
      </label>
      <div className="form ara-ust-2">
        <div className="alan-etiket">{t("metinYapistir")}</div>
        <MuhabirSecici deger={yapistir.kisiId} degistir={(id) => setYapistir({ ...yapistir, kisiId: id })} ic={false} />
        <textarea {...icerikAlani} value={yapistir.metin} onChange={(e) => setYapistir({ ...yapistir, metin: e.target.value })} />
        <div className="form-alt">
          <button
            className="dugme"
            disabled={!kisi || !yapistir.metin.trim()}
            onClick={() => {
              if (!kisi) return;
              const konu = cagri ? `RE: ${cagriKonusu(cagri.tarih, cagriTuru(cagri))}` : "";
              sonuc(epostaYanitiIsle(ben, { kimden: kisi.eposta, kimdenAd: ad(kisi), konu, metin: yapistir.metin }, "iceAktarma"));
              setYapistir({ kisiId: "", metin: "" });
            }}
          >
            {t("isle")}
          </button>
        </div>
      </div>
    </Kart>
  );
}

function Eslesmeyenler({ ben, cagri }: { ben: Kisi; cagri?: CagriKaydi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [secim, setSecim] = useState<Record<string, string>>({});
  const liste = v.yanitlar.filter((y) => y.durum === "eslesmedi");
  if (!liste.length) return null;
  return (
    <Kart baslik={t("eslesmeyenler")} ikon={<MailQuestion size={18} />} ek={String(liste.length)}>
      {liste.map((y) => (
        <div key={y.id} className="kayit ara-ust-2">
          <div className="kayit-bas">
            <div>
              <b dir="ltr" className="sol-hiza">
                {y.kimdenAd ? `${y.kimdenAd} <${y.kimden}>` : y.kimden}
              </b>
              <Icerik blok className="kayit-metin">
                {y.metin}
              </Icerik>
              <small>
                <span dir="auto">{y.konu}</span>
                <span>
                  · {tarihYaz(yerelGun(y.zaman), dil, "kisa")} {saatYaz(y.zaman, dil)}
                </span>
                {y.ekler.length > 0 && (
                  <span>
                    · <Paperclip size={12} /> {y.ekler.join(", ")}
                  </span>
                )}
              </small>
            </div>
          </div>
          {cagri && yapabilir(ben, "oneriDegerlendir") && (
            <div className="form ara-ust">
              <MuhabirSecici deger={secim[y.id] ?? ""} degistir={(id) => setSecim({ ...secim, [y.id]: id })} ic={false} />
              <div className="form-alt">
                <button
                  className="dugme dugme-kucuk"
                  disabled={!secim[y.id]}
                  onClick={() => {
                    const s = yanitBagla(ben, y.id, secim[y.id], cagri.id);
                    if (s) bildir(t("bYanitIslendi", { sonuc: t(`yd_${s.durum}` as Anahtar) }));
                  }}
                >
                  <Link2 size={14} /> {t("muhabireBagla")}
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </Kart>
  );
}

export function Yanitlar({ ben, cagriId }: { ben: Kisi; cagriId?: string }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const cagrilar = [...v.cagrilar].sort((a, b) => b.zaman.localeCompare(a.zaman));
  const cagri = cagrilar.find((c) => c.id === cagriId) ?? cagrilar[0];
  const satirlar = cagri
    ? cagri.bcc
        .map((id) => ({ kisi: kisiBul(v, id), durum: aliciDurumu(v, cagri, id) }))
        .filter((s): s is { kisi: Kisi; durum: AliciDurumu } => !!s.kisi)
        .sort((a, b) => Number(a.durum === "yanitYok") - Number(b.durum === "yanitYok") || ad(a.kisi).localeCompare(ad(b.kisi)))
    : [];
  const vermeyen = satirlar.filter((s) => s.durum === "yanitYok");
  const cagriAdi = useCagriAdi();
  const haftalik = !!cagri && cagriTuru(cagri) === "haftalik";
  const hatirlatma: GidenEposta | undefined = cagri && {
    kime: cagri.kime,
    bcc: muhabirlerinAdresleri(vermeyen.map((s) => s.kisi)),
    konu: `${metinAr("hatirlatmaOnEki")}: ${cagriKonusu(cagri.tarih, cagriTuru(cagri))}`,
    govde: haftalik
      ? metinAr("hatirlatmaHaftalik", { aralik: haftaAraligiAr(cagri.tarih), adres: cagri.kime })
      : metinAr("hatirlatmaGovdesi", { saat: cagri.sonSaat }),
  };
  return (
    <>
      <GeriBag href="#/oneriler" metin={t("mOneriler")} />
      <SayfaBasi
        ikon={<Inbox size={26} />}
        baslik={t("gelenYanitlar")}
       
        sagUc={
          <>
            {cagrilar.length > 0 && (
              <select className="girdi girdi-kisa" value={cagri?.id} onChange={(e) => git(`oneriler/yanitlar/${e.target.value}`)} aria-label={t("oneriCagrisi")}>
                {cagrilar.map((c) => (
                  <option key={c.id} value={c.id}>
                    {cagriAdi(c)}
                  </option>
                ))}
              </select>
            )}
            {!haftalik && (
              <a className="dugme dugme-ikincil" href="#/oneriler/cagri">
                <Megaphone size={16} /> {t("oneriCagrisi")}
              </a>
            )}
          </>
        }
      />
      {!cagri ? (
        <Bos metin={t("kayitYok")} />
      ) : (
        <>
          <div className="sayaclar">
            <Sayac ikon={<Mail size={22} />} etiket={t("alicilar")} deger={satirlar.length} alt={cagri.sonSaat ? `${t("sonSaat")} ${cagri.sonSaat} GMT` : undefined} />
            <Sayac ikon={<MailCheck size={22} />} etiket={t("yanitVerenler")} deger={satirlar.length - vermeyen.length} ton="iyi" />
            <Sayac ikon={<MailMinus size={22} />} etiket={t("yd_oneriYok")} deger={satirlar.filter((s) => s.durum === "oneriYok").length} />
            <Sayac ikon={<MailX size={22} />} etiket={t("yanitVermeyenler")} deger={vermeyen.length} ton={vermeyen.length ? "uyari" : ""} />
          </div>
          <div className="iz iz-ana-yan">
            <Kart baslik={cagriAdi(cagri)} sagUc={<Rozet>{cagri.etiket}</Rozet>}>
              <div className="tablo-sar">
                <table className="tablo kartli">
                  <thead>
                    <tr>
                      <th>{t("muhabir")}</th>
                      <th>{t("durum")}</th>
                      <th className="icerik-sutun">{t("mOneriler")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {satirlar.map(({ kisi, durum }) => {
                      const oneriler = v.oneriler.filter((o) => o.cagriId === cagri.id && o.muhabirId === kisi.id);
                      const yanit = v.yanitlar.filter((y) => y.cagriId === cagri.id && y.kisiId === kisi.id).sort((a, b) => b.zaman.localeCompare(a.zaman))[0];
                      return (
                        <tr key={kisi.id}>
                          <td className="birincil">
                            <span className="kisi-hucre">
                              <Avatar kisi={kisi} boy="kucuk" /> {ad(kisi)}
                            </span>
                          </td>
                          <td data-etiket={t("durum")}>
                            <Rozet ton={DURUM_GORUNUMU[durum].ton}>{t(DURUM_GORUNUMU[durum].ad)}</Rozet>
                            {yanit && (
                              <small className="sonuk ince">
                                {tarihYaz(yerelGun(yanit.zaman), dil, "kisa")} {saatYaz(yanit.zaman, dil)}
                              </small>
                            )}
                          </td>
                          <td className="icerik-sutun" data-etiket={t("mOneriler")}>
                            {oneriler.length === 0 && yanit?.durum === "oneriYok" && <Icerik blok>{yanit.metin}</Icerik>}
                            {oneriler.map((o) => (
                              <a key={o.id} href={`#/oneriler/${o.id}`} className="kalin-bag">
                                <Icerik blok>{o.haberBasligi}</Icerik>
                              </a>
                            ))}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {hatirlatma && vermeyen.length > 0 && (
                <div className="ara-ust-2">
                  <div className="alan-etiket">
                    {t("hatirlat")} · {t("aliciSayisi", { n: vermeyen.length })}
                  </div>
                  <GonderDugmeleri eposta={hatirlatma} dosyaAdi={`hatirlatma-${cagri.tarih}.eml`} />
                </div>
              )}
            </Kart>
            <div className="iz">
              <IceAktar ben={ben} cagri={cagri} />
              <Eslesmeyenler ben={ben} cagri={cagri} />
            </div>
          </div>
        </>
      )}
    </>
  );
}

/* --- Öneri detayındaki kaynak e-posta: orijinali, düzenleme ve bölme --- */

/* Muhabirin düzeltip yeniden gönderdiği öneri de aynı alanlarla (OneriDetay). */
export function KisaOneriFormu({
  ilk,
  kaydet,
  kapat,
  kaydetMetni,
  gelismeGerekli = false,
  strapGerekli = false,
  takip = false,
  muhabirId,
}: {
  ilk: YanitOneriGirdisi;
  kaydet: (g: YanitOneriGirdisi) => boolean;
  kapat: () => void;
  kaydetMetni?: string;
  /** Yeniden gönderilen öneride gelişme boş kalamaz; yanıttan ayırırken seçili metin boş olabilir. */
  gelismeGerekli?: boolean;
  /** Muhabirin düzeltip yeniden gönderdiği öneride strap de zorunlu. */
  strapGerekli?: boolean;
  /** Muhabire bağlı öneride haber türünde "Takip" de seçilebilir; takipte strap yok. */
  takip?: boolean;
  /** Biçimlemede plan satırının yeri muhabirin şehrinden. */
  muhabirId?: string;
}) {
  const { t } = useDil();
  const ben = useBen();
  const v = useVeri();
  /*
   * Muhabirin yeniden gönderdiği (strapGerekli) formu yeni öneri formuyla aynı:
   * Header yok, 1. alan strap (takipte takibin başlığı). Eski öneride Header
   * strap'ten ayrı yazılmışsa Header korunur, yalnız aynıysa birlikte değişir.
   */
  const muhabirFormu = strapGerekli;
  const [f, setF] = useState<YanitOneriGirdisi & { bicim: OneriBicimi }>({
    ...ilk,
    bicim: ilk.bicim ?? "pkg",
    ...(muhabirFormu && { paketBasligi: ilk.paketBasligi || ilk.haberBasligi }),
    islemeFikri: ilk.islemeFikri ?? "",
    gorselIsleme: ilk.gorselIsleme ?? "",
    teslimTahmini: ilk.teslimTahmini ?? "",
    ekMasraf: ilk.ekMasraf ?? "",
    programId: ilk.programId ?? "",
    masraflar: ilk.masraflar ?? [],
    baglantilar: ilk.baglantilar ?? [],
    programAdaylari: ilk.programAdaylari ?? [],
    // Saha bloğu (SahaKutusu): eski kayıtta yalnız işaret var; dokunulmadıkça `saha` verilmez, kayıttaki kalır.
    saha: ilk.saha ?? undefined,
  });
  const takipte = f.bicim === TAKIP_BICIMI;
  const birinci = (f.paketBasligi ?? "").trim();
  const ayriHeader = !!ilk.haberBasligi && !!ilk.paketBasligi && ilk.haberBasligi !== ilk.paketBasligi;
  const sonHal = (): YanitOneriGirdisi => {
    const g = takipte ? { ...f, paketBasligi: undefined, islemeFikri: "", gorselIsleme: "", teslimTahmini: "", ekMasraf: "", programId: "", masraflar: [], programAdaylari: [] } : { ...f, programAdaylari: f.tur === "program" ? f.programAdaylari : [] };
    // Saha işareti kalkınca blok da kalkar (null); işaretliyken dokunulmamışsa (undefined) kayıttaki kalır.
    const sahali = { ...g, saha: takipte || !f.sahaGerekli ? null : f.saha };
    return muhabirFormu ? { ...sahali, haberBasligi: takipte || !ayriHeader ? birinci : ilk.haberBasligi } : sahali;
  };
  const sahaTamam = takipte || !f.sahaGerekli || !f.saha || sahaGecerli(f.saha);
  const gecerli =
    sahaTamam &&
    (muhabirFormu
      ? !!birinci && !!f.gelisme.trim() && oneriSinirIcinde(sonHal()) && oneriEnAzIcinde(sonHal(), takipte)
      : !!f.haberBasligi.trim() && (!gelismeGerekli || !!f.gelisme.trim()));
  return (
    <div className="form form-kutu ara-ust-2">
      {!takipte && (
        <SahaKutusu acik={f.sahaGerekli} saha={f.saha ?? undefined} ana={f} degistir={(acik, saha) => setF({ ...f, sahaGerekli: acik, saha })}>
          <MasrafKalemleri l={f.masraflar ?? []} gun={sahaGunSayisi(f.saha)} degistir={(masraflar) => setF({ ...f, masraflar })} />
        </SahaKutusu>
      )}
      {!muhabirFormu && (
        <label>
          {t("haberBasligi")}
          <input {...icerikAlani} value={f.haberBasligi} onChange={(e) => setF({ ...f, haberBasligi: e.target.value })} data-kisa-header />
        </label>
      )}
      <OneriMetinAlanlari f={f} setF={(p) => setF({ ...f, ...p })} strapli={muhabirFormu || !takipte} islemeli={!takipte} strapIstege={!muhabirFormu} kendi={muhabirFormu} />
      <YzBicimle deger={f} muhabirId={muhabirId} strapli={!takipte} uygula={(p) => setF({ ...f, ...p, bicim: p.bicim ?? f.bicim })} />
      <div className="satir">
        <label>
          {t("tur")}
          <select value={f.tur} onChange={(e) => setF({ ...f, tur: e.target.value as IcerikTuru })}>
            {SECILEN_TURLER.map((x) => (
              <option key={x} value={x}>
                {t(TUR_ADI[x])}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("haberTuru")}
          {takip || takipte ? (
            <OneriBicimSecici deger={f.bicim} degistir={(b) => setF({ ...f, bicim: b })} />
          ) : (
            <BicimSecici deger={f.bicim as Bicim} degistir={(b) => setF({ ...f, bicim: b })} />
          )}
        </label>
      </div>
      {f.tur === "program" && !takipte && <ProgramAdaylari secili={f.programAdaylari ?? []} degistir={(programAdaylari) => setF({ ...f, programAdaylari })} />}
      <EkBilgiler ozet={ekOzeti(t, f)} dolu={!!f.masraflar?.length || !!f.baglantilar?.length || !!f.gorseller?.length}>
        {/* Saha görevinde masraf saha kutusunda (yukarıda). */}
        {!takipte && !f.sahaGerekli && <MasrafKalemleri l={f.masraflar ?? []} degistir={(masraflar) => setF({ ...f, masraflar })} />}
        <BaglantiAlani l={f.baglantilar ?? []} degistir={(baglantilar) => setF({ ...f, baglantilar })} />
        {/* Yalnız görseli kaydeden çağıranda (düzenle, yeniden gönder; yanıttan ayırma değil). Yükleme
            birkaç dosyada sırayla bitiyor: işlevsel güncelleme, aradaki yazışı ezmesin. */}
        {ben && ilk.gorseller !== undefined && (
          <GorselEkleAlani ben={ben} klasor={kisiBul(v, muhabirId) ?? ben} gorseller={f.gorseller ?? []} degistir={(gorseller) => setF((x) => ({ ...x, gorseller }))} />
        )}
      </EkBilgiler>
      <div className="form-alt">
        <button className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
          {t("iptal")}
        </button>
        <button className="dugme dugme-kucuk" disabled={!gecerli} onClick={() => kaydet(sonHal()) && kapat()} data-kisa-kaydet>
          {kaydetMetni ?? t("kaydet")}
        </button>
      </div>
    </div>
  );
}

export function EpostaKaynagi({ ben, oneri, yanit }: { ben: Kisi; oneri: Oneri; yanit: Yanit }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [form, setForm] = useState<"" | "duzenle" | "ayir">("");
  const [secili, setSecili] = useState("");
  const kardesler = v.oneriler.filter((o) => o.yanitId === yanit.id && o.id !== oneri.id);
  const degerlendirir = yapabilir(ben, "oneriDegerlendir");
  const ek = useEkIndir();
  const kisi = kisiBul(v, yanit.kisiId);
  const gonderen = yanit.kimdenAd || yanit.kimden;
  // İmzadaki ad Latin yazımla da olabiliyor: kaydın bütün yazımları ve postadaki görünen ad.
  const imzaAdi = [yanit.kimdenAd, ...(typeof kisi?.ad === "object" ? [kisi.ad.tr, kisi.ad.ar, kisi.ad.en] : [kisi?.ad])].filter(Boolean).join(" ");
  // İmza gövdeden ayrılıp altta sönük, her bilgi kendi satırında; "<mailto:…>" kopyası atılıyor.
  const sade = postaMetniSadelestir(yanit.metin, imzaAdi);
  const govde = sade || yanit.metin;
  const imza = sade ? imzaSatiriTemizle(imzaSatirlari(yanit.metin, imzaAdi)) : [];
  // Gömülü imza görselleri (logo, sosyal ikon) dosya değil; gerçek ekler dosya kutusu olarak.
  const ekler = [...new Set(yanit.ekler.filter((e) => !gizliEkMi(e)))];
  return (
    <Kart baslik={t("orijinalEposta")} ikon={<Mail size={18} />} ek={t(yanit.kaynak === "posta" ? "kaynakPosta" : "kaynakIceAktarma")}>
      {/* Gönderen, adres, gün ve konu tek satırda karışıyordu (kullanıcı: her bilgi ayrı satırda, önemsiz olan sönük). */}
      <div className="eposta-ust" data-eposta-ust>
        <bdi className="eposta-gonderen">{gonderen}</bdi>
        {yanit.kimdenAd && <bdi className="sonuk-yazi">{yanit.kimden}</bdi>}
        <span className="sonuk-yazi">
          {tarihYaz(yerelGun(yanit.zaman), dil, "kisa")} {saatYaz(yanit.zaman, dil)}
        </span>
        <bdi className="sonuk-yazi">{yanit.konu}</bdi>
      </div>
      <div className="metin-kutu ara-ust" onMouseUp={() => setSecili(window.getSelection()?.toString().trim() ?? "")}>
        <Icerik blok>
          <BaglantiliMetin>{govde}</BaglantiliMetin>
        </Icerik>
        {imza.length > 0 && (
          <div className="eposta-imza" data-eposta-imza>
            {imza.map((s, i) => (
              <bdi key={i}>
                <BaglantiliMetin>{s}</BaglantiliMetin>
              </bdi>
            ))}
          </div>
        )}
      </div>
      <TransferKartlari metin={yanit.metin} zaman={yanit.zaman} />
      {ekler.length > 0 && (
        <div className="eposta-ekler ara-ust" data-eposta-ekler>
          {ekler.map((e) => (
            <button type="button" className="posta-ek" key={e} onClick={() => ek.indir(yanit, e)} aria-busy={ek.suruyor(yanit, e)} title={t("postaEkIndir")} data-posta-ek={e}>
              {ek.suruyor(yanit, e) ? <Loader2 size={22} className="donen" /> : <DosyaIkonu ad={e} />}
              <bdi>{e}</bdi>
            </button>
          ))}
        </div>
      )}
      {yanit.tamMetin !== yanit.metin && (
        <details className="ara-ust-2">
          <summary className="bos-kucuk">{t("tamMetin")}</summary>
          <pre className="tam-metin" dir="auto">
            <BaglantiliMetin>{yanit.tamMetin}</BaglantiliMetin>
          </pre>
        </details>
      )}
      {kardesler.length > 0 && (
        <div className="ara-ust-2">
          <div className="alan-etiket">{t("ayniYanittan", { n: kardesler.length + 1 })}</div>
          {kardesler.map((o) => (
            <a key={o.id} href={`#/oneriler/${o.id}`} className="kalin-bag">
              <Icerik blok>{o.haberBasligi}</Icerik>
            </a>
          ))}
        </div>
      )}
      {degerlendirir && !form && (
        <div className="dugmeler ara-ust-2">
          <button className="dugme dugme-ikincil dugme-kucuk" onClick={() => setForm("ayir")} title={t("yanittanAyirNotu")}>
            <Scissors size={14} /> {t("yanittanAyir")}
          </button>
        </div>
      )}
      {form === "ayir" && (
        <>
          <KisaOneriFormu
            ilk={{ haberBasligi: secili.split("\n")[0]?.slice(0, 140) ?? "", gelisme: secili, tur: "haber", sahaGerekli: false }}
            kaydet={(g) => {
              const id = yanittanOneri(ben, yanit.id, g);
              if (id) {
                bildir(t("bOneriAyrildi"));
                git(`oneriler/${id}`);
              }
              return !!id;
            }}
            kapat={() => setForm("")}
          />
        </>
      )}
    </Kart>
  );
}
