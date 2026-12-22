import { AlertTriangle, CheckCheck, FileText, Image, Loader2, MapPin, MessageCircle, Mic, Radio, Search, UserRound, Video } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { BaglantiliMetin } from "../bilesenler/BaglantiliMetin";
import { Avatar, Bos, Icerik, Kart, NotKutu, Rozet } from "../bilesenler/Parcalar";
import { TransferKartlari } from "../bilesenler/TransferKarti";
import { gecenSure, saatYaz, tarihYaz, useDil, type Anahtar } from "../dil";
import { GERCEK } from "../kip";
import { bugun, gunEkle, yerelGun } from "../tarih";
import { useVeri, type Kisi } from "../veri";
import { useWaDurum, useWaMesajlari, waAyarOku } from "../waVeri";
import { WA_TURLERI, maskeliNumara, nabizUyarisi, numaraAnahtari, numaraHaritasi, waGelismeleri, waSuz, type NabizUyarisi, type WaAyar, type WaGelisme, type WaTur, type WhatsAppMesaji } from "../whatsapp";
import { useAdimDurumu } from "../yol";
import { SayfaBasi } from "./ana/Planlama";
import { sehirAdi } from "../etiketler";

/*
 * WhatsApp sayfası (kullanıcı: gruplarda kimin ne gönderdiği önemli). Bot yalnız seçilen grupları ve kayıtlı
 * kişilerin özel mesajlarını yazıyor (whatsapp.ts); burada gönderen numarasıyla kişiye eşlenir, kayıtsızda
 * WhatsApp adı ve numaranın son dört hanesi. Süzgeçler: grup, kişi, tür, "işe yarar" (varsayılan açık:
 * selam, teşekkür, sesli mesaj gizlenir), arama. Görünüm akış ya da kişiye göre. İlk açılışta son 2 gün;
 * "Daha eski günler" 7, sonra 30 (okuma kotası: geçmiş bir kerede yüklenmez).
 */
const GUNLER = [2, 7, 30];
const TUR_ADI: Record<WaTur, Anahtar> = { metin: "waTurMetin", foto: "waTurFoto", video: "waTurVideo", belge: "waTurBelge", ses: "waTurSes", konum: "waTurKonum", kisi: "waTurKisi", anket: "waTurAnket", diger: "waTurDiger" };
const TUR_IKONU: Partial<Record<WaTur, ReactNode>> = { foto: <Image size={14} />, video: <Video size={14} />, belge: <FileText size={14} />, ses: <Mic size={14} />, konum: <MapPin size={14} />, kisi: <UserRound size={14} /> };
const UYARI_ADI: Record<NabizUyarisi, Anahtar> = { calismiyor: "waUyariCalismiyor", kopuk: "waUyariKopuk", eslestir: "waUyariEslestir", canliYok: "waUyariCanliYok" };

/*
 * `gomulu`: Muhabir takipleri › Muhabir hatları içinde (kullanıcı: WhatsApp bölümü kalksın); sayfa başı orada,
 * hat bağlantıları `taban`dan.
 */
export default function WhatsAppSayfasi({ hatId, gomulu = false, taban = "#/takipler/hatlar" }: { hatId?: string; gomulu?: boolean; taban?: string }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const [gunSirasi, setGunSirasi] = useState(0);
  const gun = GUNLER[gunSirasi];
  const mesajlar = useWaMesajlari(gun);
  const durum = useWaDurum();
  const [ayar, setAyar] = useState<WaAyar | null>(null);
  useEffect(() => {
    waAyarOku().then(setAyar, () => setAyar(null));
  }, []);
  const [grup, setGrup] = useAdimDurumu("wa:grup", "");
  const [kisi, setKisi] = useAdimDurumu("wa:kisi", "");
  const [tur, setTur] = useAdimDurumu<WaTur | "">("wa:tur", "");
  const [isimeYarar, setIsimeYarar] = useAdimDurumu("wa:yarar", true);
  const [gorunum, setGorunum] = useAdimDurumu<"akis" | "kisi">("wa:gorunum", "akis");
  const [aranan, setAranan] = useState("");
  const kisiler = numaraHaritasi(v.kisiler);
  const uyari = GERCEK && durum !== undefined ? nabizUyarisi(durum?.nabiz) : null;

  // Muhabir hattı seçiliyse yalnız onun grupları; liste gelişme kartı olarak (waGelismeleri).
  const hatlar = ayar?.hatlar ?? [];
  const hat = hatlar.find((h) => h.id === hatId);
  const tum = (mesajlar ?? []).filter((m) => !hat || hat.gruplar.includes(m.sohbet));
  const liste = waSuz(tum, { grup, kisi, tur, isimeYarar, ara: aranan }, kisiler);
  /*
   * Grup süzgeci: Ayarlar'da izlenen gruplar (adı botun listesinden) ve mesajı gelen gruplar (kullanıcı: gruplar
   * Ayarlar'da görünüp seçiliyordu ama sayfada yoktu; liste yalnız gelen mesajlardan çıkıyordu).
   */
  const izlenen = Object.entries(ayar?.gruplar ?? {})
    .filter(([id, g]) => g.izle && (!hat || hat.gruplar.includes(id)))
    .map(([id]) => [id, durum?.gruplar.find((g) => g.id === id)?.ad ?? ""] as [string, string])
    .filter(([, a]) => a);
  const gruplar = [...new Map([...izlenen, ...tum.filter((m) => m.grup).map((m) => [m.sohbet, m.sohbetAdi || m.sohbet] as [string, string])]).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const gonderenler = [...new Map(tum.map((m) => kisiler.get(numaraAnahtari(m.numara))).filter((k): k is Kisi => !!k).map((k) => [k.id, k])).values()].sort((a, b) => ad(a).localeCompare(ad(b)));

  const B = bugun();
  const gunAdi = (g: string) => (g === B ? t("bugun") : g === gunEkle(B, -1) ? t("dun") : tarihYaz(g, dil, "tam"));
  const gunlere = (l: WhatsAppMesaji[]) => {
    const m = new Map<string, WhatsAppMesaji[]>();
    for (const x of l) m.set(yerelGun(x.zaman), [...(m.get(yerelGun(x.zaman)) ?? []), x]);
    return [...m.entries()];
  };

  return (
    <>
      {!gomulu && <SayfaBasi ikon={<MessageCircle size={26} />} baslik={hat ? hat.ad : t("mWhatsApp")} alt={mesajlar ? t("waOzet", { n: liste.length, g: gun }) : undefined} />}
      {hatlar.length > 0 && (
        <nav className="wa-hatlar" aria-label={t("waHatlar")} data-wa-hatlar>
          <a href={taban} className={`cip cip-dugme${hat ? "" : " secili"}`} aria-current={hat ? undefined : "page"}>
            {t("waTumu")}
          </a>
          {hatlar.map((h) => (
            <a key={h.id} href={`${taban}/${h.id}`} className={`cip cip-dugme${hat?.id === h.id ? " secili" : ""}`} aria-current={hat?.id === h.id ? "page" : undefined} data-wa-hat={h.id}>
              <Radio size={14} /> <bdi>{h.ad}</bdi>
            </a>
          ))}
        </nav>
      )}
      {uyari && (
        <NotKutu ton="uyari" ikon={<AlertTriangle size={16} />}>
          <span data-wa-uyari={uyari}>{t(UYARI_ADI[uyari])}</span>
        </NotKutu>
      )}
      <Kart>
        <div className="suzgec wa-suzgec">
          <label className="arama arama-kutu">
            <Search size={16} />
            <input type="search" dir="auto" value={aranan} onChange={(e) => setAranan(e.target.value)} placeholder={t("ara")} aria-label={t("ara")} />
          </label>
          <select className="girdi" value={grup} onChange={(e) => setGrup(e.target.value)} aria-label={t("waGrup")} data-wa-grup-sec>
            <option value="">{t("waTumGruplar")}</option>
            {gruplar.map(([id, a]) => (
              <option key={id} value={id}>
                {a}
              </option>
            ))}
          </select>
          <select className="girdi" value={kisi} onChange={(e) => setKisi(e.target.value)} aria-label={t("waKisi")} data-wa-kisi-sec>
            <option value="">{t("waTumKisiler")}</option>
            {gonderenler.map((k) => (
              <option key={k.id} value={k.id}>
                {ad(k)}
              </option>
            ))}
            <option value="kayitsiz">{t("waKayitsizlar")}</option>
          </select>
          <select className="girdi" value={tur} onChange={(e) => setTur(e.target.value as WaTur | "")} aria-label={t("tur")} data-wa-tur-sec>
            <option value="">{t("waTumTurler")}</option>
            {WA_TURLERI.map((x) => (
              <option key={x} value={x}>
                {t(TUR_ADI[x])}
              </option>
            ))}
          </select>
          <button type="button" className={`cip cip-dugme${isimeYarar ? " secili" : ""}`} aria-pressed={isimeYarar} onClick={() => setIsimeYarar(!isimeYarar)} data-wa-yarar>
            <CheckCheck size={14} /> {t("waIsimeYarar")}
          </button>
          <span className="bosluk-esnek" />
          {!hat && <div className="sekmeler kucuk" role="tablist">
            {(["akis", "kisi"] as const).map((g) => (
              <button key={g} type="button" role="tab" aria-selected={gorunum === g} className={gorunum === g ? "acik" : ""} onClick={() => setGorunum(g)} data-wa-gorunum={g}>
                {t(g === "akis" ? "waAkis" : "waKisiyeGore")}
              </button>
            ))}
          </div>}
        </div>
        {!mesajlar ? (
          <Loader2 size={18} className="donen" />
        ) : liste.length === 0 ? (
          <Bos metin={t("waYok")} />
        ) : hat ? (
          <HatAkisi gelismeler={waGelismeleri(liste)} kisiler={kisiler} gunAdi={gunAdi} />
        ) : gorunum === "akis" ? (
          gunlere(liste).map(([g, l]) => (
            <section key={g} className="wa-gun" data-wa-gun={g}>
              <h3 className="oneri-gun-basi">
                {gunAdi(g)} <em>{l.length}</em>
              </h3>
              {l.map((m) => (
                <MesajSatiri key={m.id} m={m} kisi={kisiler.get(numaraAnahtari(m.numara))} />
              ))}
            </section>
          ))
        ) : (
          <KisiyeGore liste={liste} kisiler={kisiler} />
        )}
        {gunSirasi < GUNLER.length - 1 && mesajlar && (
          <div className="dugmeler ara-ust-3">
            <button type="button" className="dugme dugme-ikincil" onClick={() => setGunSirasi(gunSirasi + 1)} data-wa-daha>
              {t("waDahaEski", { n: GUNLER[gunSirasi + 1] })}
            </button>
          </div>
        )}
      </Kart>
    </>
  );
}

/* Gönderenine göre: kişi başına mesaj sayısı, en yenisi önce; basınca o kişinin akışı. */
function KisiyeGore({ liste, kisiler }: { liste: WhatsAppMesaji[]; kisiler: Map<string, Kisi> }) {
  const { t, ad } = useDil();
  const [acik, setAcik] = useState<string | null>(null);
  const gruplar = new Map<string, WhatsAppMesaji[]>();
  for (const m of liste) {
    if (m.giden) continue;
    const k = kisiler.get(numaraAnahtari(m.numara));
    const a = k ? k.id : `n:${m.numara}`;
    gruplar.set(a, [...(gruplar.get(a) ?? []), m]);
  }
  return (
    <div className="wa-kisiler" data-wa-kisiler>
      {[...gruplar.entries()]
        .sort((a, b) => b[1].length - a[1].length)
        .map(([a, l]) => {
          const k = kisiler.get(numaraAnahtari(l[0].numara));
          return (
            <section key={a} className="wa-kisi" data-wa-kisi={k?.id ?? "kayitsiz"}>
              <button type="button" className="wa-kisi-basi" onClick={() => setAcik(acik === a ? null : a)} aria-expanded={acik === a}>
                <Avatar kisi={k} boy="kucuk" />
                <span className="wa-kisi-ad">{k ? <bdi>{ad(k)}</bdi> : <bdi>{l[0].ad ?? maskeliNumara(l[0].numara)}</bdi>}</span>
                {!k && <Rozet>{t("waKayitsiz")}</Rozet>}
                <em>{l.length}</em>
              </button>
              {acik === a && l.map((m) => <MesajSatiri key={m.id} m={m} kisi={k} kisiGizli />)}
            </section>
          );
        })}
    </div>
  );
}

/*
 * Gelişme kartı (kullanıcı: güzel bir tasarımla, haber gibi): muhabir, şehri, grup ve saat; ilk cümle başlık,
 * kalanı gövde; görsel ve video sayısı; bağlantıdaki transferler. Art arda gönderiler tek kartta.
 */
/*
 * Hattın sunumu (kullanıcı: A ve B taslaklarını birleştir): en yeni gelişme ajans bülteni gibi büyük kart
 * ("şehir — muhabir" satırı, ne kadar önce, büyük başlık), öncekiler canlı akış gibi zaman çizgisinde, gün gün.
 */
function HatAkisi({ gelismeler, kisiler, gunAdi }: { gelismeler: WaGelisme[]; kisiler: Map<string, Kisi>; gunAdi: (g: string) => string }) {
  const { t } = useDil();
  if (!gelismeler.length) return null;
  const [ilk, ...kalan] = gelismeler;
  const gunler: [string, WaGelisme[]][] = [];
  for (const x of kalan) {
    const g = yerelGun(x.son);
    const son = gunler[gunler.length - 1];
    if (son?.[0] === g) son[1].push(x);
    else gunler.push([g, [x]]);
  }
  const kisi = (x: WaGelisme) => kisiler.get(numaraAnahtari(x.numara));
  return (
    <div className="wa-hat-akisi" data-wa-hat-akisi>
      <div className="wa-canli-serit">
        <span className="wa-canli">
          <span aria-hidden="true" /> {t("waCanli")}
        </span>
        <small className="soluk">{t("waSonGuncelleme", { s: saatYaz(ilk.son) })}</small>
      </div>
      <GelismeKarti g={ilk} kisi={kisi(ilk)} onde />
      {gunler.map(([g, l]) => (
        <section key={g} className="wa-gun" data-wa-gun={g}>
          <h3 className="oneri-gun-basi">
            {gunAdi(g)} <em>{l.length}</em>
          </h3>
          <ol className="wa-zaman-cizgisi">
            {l.map((x) => (
              <li key={x.id}>
                <GelismeKarti g={x} kisi={kisi(x)} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

/* Gelişme: `onde` en yenisi (büyük kart), değilse zaman çizgisinin satırı (saat solda, nokta ve çizgi). */
function GelismeKarti({ g, kisi, onde = false }: { g: WaGelisme; kisi?: Kisi; onde?: boolean }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const tumMetin = g.mesajlar.map((m) => m.metin ?? "").join("\n");
  const sehir = kisi?.sehir && sehirAdi(kisi.sehir, undefined, v);
  // Saat farkıyla ileride görünen zamanda göreli süre yazılmaz ("… sonra" anlamsız).
  const fark = Date.now() - Date.parse(g.son);
  const yeni = fark >= 0 && fark < 60 * 60_000;
  const kim = kisi ? (
    <a href={`#/muhabirler/${kisi.id}`} data-wa-gonderen={kisi.id}>
      <bdi>{ad(kisi)}</bdi>
    </a>
  ) : (
    <span data-wa-gonderen="kayitsiz">
      <bdi>{g.ad || maskeliNumara(g.numara)}</bdi>
    </span>
  );
  const medya = Object.keys(g.medya).length > 0 && (
    <div className="wa-gelisme-medya">
      {(Object.entries(g.medya) as [WaTur, number][]).map(([tr, n]) => (
        <span key={tr} className="cip cip-kucuk" data-wa-medya={tr}>
          {TUR_IKONU[tr]} {t(TUR_ADI[tr])}
          {n > 1 ? ` ×${n}` : ""}
        </span>
      ))}
    </div>
  );
  const govde = g.govde && (
    <Icerik blok className="wa-gelisme-govde">
      <BaglantiliMetin>{g.govde}</BaglantiliMetin>
    </Icerik>
  );
  if (onde)
    return (
      <article className="wa-gelisme wa-onde" data-wa-gelisme={g.id} data-wa-onde>
        <div className="wa-onde-ust">
          <span className={`wa-onde-rozet${yeni ? " yeni" : ""}`}>{t("waSonGelisme")}</span>
          {fark >= 0 && <span className={yeni ? "wa-yeni-zaman" : "soluk"}>{gecenSure(g.son)}</span>}
          <time className="wa-gelisme-saat">{saatYaz(g.bas) + (g.son !== g.bas ? `–${saatYaz(g.son)}` : "")}</time>
        </div>
        <p className="wa-satirbasi">
          {sehir && (
            <>
              <bdi>{sehir}</bdi> —{" "}
            </>
          )}
          {kim}
        </p>
        {g.baslik && (
          <h3 className="wa-gelisme-baslik">
            <Icerik>{g.baslik}</Icerik>
          </h3>
        )}
        {govde}
        {medya}
        {tumMetin.trim() && <TransferKartlari metin={tumMetin} zaman={g.bas} />}
        {g.sohbetAdi && (
          <small className="soluk wa-grup-adi">
            <bdi>{g.sohbetAdi}</bdi>
          </small>
        )}
      </article>
    );
  return (
    <article className="wa-gelisme wa-zaman-satiri" data-wa-gelisme={g.id}>
      <time className="wa-zaman-saat">{saatYaz(g.bas)}</time>
      <span className="wa-zaman-ray" aria-hidden="true">
        <span />
      </span>
      <div className="wa-zaman-icerik">
        {g.baslik && (
          <h4 className="wa-gelisme-baslik">
            <Icerik>{g.baslik}</Icerik>
          </h4>
        )}
        {govde}
        <small className="soluk wa-zaman-alt">
          {kim}
          {sehir && (
            <>
              {" · "}
              <bdi>{sehir}</bdi>
            </>
          )}
          {g.sohbetAdi && (
            <>
              {" · "}
              <bdi>{g.sohbetAdi}</bdi>
            </>
          )}
        </small>
        {medya}
        {tumMetin.trim() && <TransferKartlari metin={tumMetin} zaman={g.bas} />}
      </div>
    </article>
  );
}

function MesajSatiri({ m, kisi, kisiGizli = false }: { m: WhatsAppMesaji; kisi?: Kisi; kisiGizli?: boolean }) {
  const { t, ad } = useDil();
  return (
    <article className={`wa-mesaj${m.giden ? " giden" : ""}`} data-wa-mesaj={m.id}>
      {!kisiGizli && <Avatar kisi={m.giden ? undefined : kisi} boy="kucuk" />}
      <div className="wa-govde">
        <div className="wa-ust">
          {!kisiGizli &&
            (m.giden ? (
              <b>{t("waBiz")}</b>
            ) : kisi ? (
              <a href={`#/muhabirler/${kisi.id}`} data-wa-gonderen={kisi.id}>
                <bdi>{ad(kisi)}</bdi>
              </a>
            ) : (
              <span data-wa-gonderen="kayitsiz">
                <bdi>{m.ad ?? ""}</bdi> <span className="soluk">{maskeliNumara(m.numara)}</span> <Rozet>{t("waKayitsiz")}</Rozet>
              </span>
            ))}
          {m.grup && m.sohbetAdi && <span className="wa-grup-adi">{m.sohbetAdi}</span>}
          <time className="soluk">{saatYaz(m.zaman)}</time>
        </div>
        {m.tur !== "metin" && (
          <span className="wa-tur" data-wa-tur={m.tur}>
            {TUR_IKONU[m.tur]} {t(TUR_ADI[m.tur])}
            {m.dosyaAdi && (
              <>
                {" · "}
                <bdi>{m.dosyaAdi}</bdi>
              </>
            )}
          </span>
        )}
        {m.metin && (
          <p className="wa-metin">
            <Icerik blok>
              <BaglantiliMetin>{m.metin}</BaglantiliMetin>
            </Icerik>
          </p>
        )}
        {m.metin && <TransferKartlari metin={m.metin} zaman={m.zaman} />}
      </div>
    </article>
  );
}
