import { TarihGirdisi } from "../../bilesenler/TarihSaat";
import { Check, ChevronDown, ClipboardList, Radio, Send, Share2, X } from "lucide-react";
import { useState } from "react";
import { MasrafOnayKutusu } from "./OneriEkleri";
import { AnmaGirdisi } from "../../bilesenler/Anma";
import { Icerik, Kart, Rozet, bildir } from "../../bilesenler/Parcalar";
import { saatYaz, tarihYaz, useDil } from "../../dil";
import { masaSorusunuYanitla, oneriGorevlendir, oneriMasayaSor } from "../../eylemler";
import { SORU_MASALARI, acikSoru, kabulSoru, masaninSorulari, oneriGorevPaketi, oneriSorulari, sonSoru } from "../../masaSorusu";
import { bugun, gunEkle, yerelGun } from "../../tarih";
import { kisiBul, oneriBul, useVeri, type BirimId, type Kisi, type MasaSorusu, type Oneri, type Paket } from "../../veri";
import { birimAdi, izinBirimi } from "../../yapi";
import { kisitliKisi, masaYanitlar, oneriGorevlendirebilir, yapabilir } from "../../yetki";

/*
 * Önerinin masaya sorulması (kullanıcı: ekonomi ya da programla ilgili öneriyi
 * Planlama o birime iletir, "alırız" derlerse notlarıyla ya da öneriyi
 * düzenleyerek; muhabiri Planlama görevlendirir). Kural masaSorusu.ts,
 * eylemler oneriMasayaSor, masaSorusunuYanitla, oneriGorevlendir. Muhabir bu
 * kartı görmez: masanın notu iç yazışma.
 */

/*
 * Pencerede birim görüşü üç parça (kullanıcı: kart çok yer kaplıyordu,
 * Next Day ve Weekly'de de olsun): bilgi satırında tek rozet (MasaRozeti),
 * Değerlendirme bölümünde soru geçmişi ve yanıt (MasaBolumu), sorma formu
 * ⋯ menüsünden (MasayaSorFormu).
 */
export function MasaRozeti({ ben, oneri }: { ben: Kisi; oneri: Oneri }) {
  const { t } = useDil();
  const v = useVeri();
  const s = sonSoru(v, oneri.id);
  if (!s || kisitliKisi(ben)) return null;
  const paket = oneriGorevPaketi(v, oneri.id);
  const [ton, ad] = paket ? (["iyi", "msGorevlendirildi"] as const) : !s.cevap ? (["uyari", "msYanitBekliyor"] as const) : s.cevap.kabul ? (["iyi", "msAldi"] as const) : (["kotu", "msAlmadi"] as const);
  return (
    <span data-masa-rozeti={s.birim}>
      <Rozet ton={ton}>
        {birimAdi(s.birim)} · {t(ad)}
      </Rozet>
    </span>
  );
}

/** Değerlendirme bölümünde: soruların geçmişi, masanın yanıtı, Planlama'nın görevlendirmesi. */
export function MasaBolumu({ ben, oneri }: { ben: Kisi; oneri: Oneri }) {
  const v = useVeri();
  const sorular = oneriSorulari(v, oneri.id);
  if (kisitliKisi(ben) || !sorular.length) return null;
  return (
    <div className="ara-ust-2" data-masa-bolumu>
      <ul className="liste" data-masa-sorulari>
        {sorular.map((s) => (
          <SoruSatiri key={s.id} s={s} />
        ))}
      </ul>
      {masaYanitlar(ben, oneri, v) && <YanitFormu ben={ben} oneri={oneri} />}
      {oneriGorevlendirebilir(ben, oneri, v) && <GorevlendirFormu ben={ben} oneri={oneri} />}
    </div>
  );
}

/*
 * Soru ve yanıt notu (kullanıcı: masanın yazdığı yanıt satırda "…" ile kesiliyordu, telefonda tamamı
 * görünmüyordu): kendi satırında iki satıra kadar, basınca tamamı açılır, yeniden basınca kapanır.
 */
function MasaNotu({ metin, veri = false }: { metin: string; veri?: boolean }) {
  const { t } = useDil();
  const [acik, setAcik] = useState(false);
  return (
    <button
      type="button"
      className={`masa-notu${acik ? " acik" : ""}`}
      aria-expanded={acik}
      title={t(acik ? "kapat" : "ac")}
      onClick={() => setAcik((x) => !x)}
      {...(veri ? { "data-masa-notu": true } : {})}
    >
      <span dir="auto">{metin}</span>
    </button>
  );
}

/*
 * Paket sayfasında birim görüşü (kullanıcı: ekonomiye sorup yanıt aldığı öneri görevlendirilince yanıt
 * paket sayfasında görünmüyordu): paketin önerisinin soru ve yanıtları, salt okunur; muhabire gitmez.
 */
export function PaketMasaGorusu({ ben, oneriId }: { ben: Kisi; oneriId?: string }) {
  const { t } = useDil();
  const v = useVeri();
  const sorular = oneriId ? oneriSorulari(v, oneriId) : [];
  if (kisitliKisi(ben) || !sorular.length) return null;
  return (
    <details className="kart paket-masa-gorusu" open data-paket-masa-gorusu>
      <summary>
        <b>{t("pyBirimGorusu")}</b>
      </summary>
      <ul className="liste" data-masa-sorulari>
        {sorular.map((s) => (
          <SoruSatiri key={s.id} s={s} />
        ))}
      </ul>
    </details>
  );
}

function SoruSatiri({ s }: { s: MasaSorusu }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const zaman = (z: string) => `${tarihYaz(yerelGun(z), dil, "kisa")} ${saatYaz(z, dil)}`;
  const paket = sonSoru(v, s.oneriId)?.id === s.id ? oneriGorevPaketi(v, s.oneriId) : undefined;
  return (
    <li data-masa-sorusu={s.id}>
      <div className="ad">
        <b>{birimAdi(s.birim)}</b>
        <small>
          <bdi>{ad(kisiBul(v, s.soran))}</bdi> · {zaman(s.zaman)}
        </small>
        {s.not && <MasaNotu metin={s.not} />}
        {s.cevap && (
          <small>
            <bdi>{ad(kisiBul(v, s.cevap.kisiId))}</bdi> · {zaman(s.cevap.zaman)}
          </small>
        )}
        {s.cevap?.not && <MasaNotu metin={s.cevap.not} veri />}
      </div>
      {paket ? (
        <a href={`#/paketler/${paket.id}`} data-masa-paket>
          <Rozet ton="iyi">{t("msGorevlendirildi")}</Rozet>
        </a>
      ) : !s.cevap ? (
        <Rozet ton="uyari">{t("msYanitBekliyor")}</Rozet>
      ) : (
        <Rozet ton={s.cevap.kabul ? "iyi" : "kotu"}>{t(s.cevap.kabul ? "msAldi" : "msAlmadi")}</Rozet>
      )}
    </li>
  );
}

export function MasayaSorFormu({ ben, oneri, kapat }: { ben: Kisi; oneri: Oneri; kapat: () => void }) {
  const { t } = useDil();
  // Önerinin kolu masaysa o önce seçili; yoksa ilk masa.
  const [birim, setBirim] = useState<BirimId>(SORU_MASALARI.includes(oneri.tur) ? oneri.tur : SORU_MASALARI[0]);
  const [not, setNot] = useState("");
  return (
    <div className="form form-kutu" data-masaya-sor>
      <div className="satir">
        <label>
          {t("birim")}
          <select value={birim} onChange={(e) => setBirim(e.target.value)} data-masa-birim>
            {SORU_MASALARI.map((b) => (
              <option key={b} value={b}>
                {birimAdi(b)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        {t("not")}
        <AnmaGirdisi cokSatir rows={2} deger={not} degistir={setNot} data-masa-sor-notu />
      </label>
      <div className="form-alt">
        <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
          {t("iptal")}
        </button>
        <button type="button" className="dugme" onClick={() => oneriMasayaSor(ben, oneri.id, birim, not) && (bildir(t("msIletildi")), kapat())} data-masaya-ilet>
          <Send size={15} className="yon" /> {t("msMasayaIlet")}
        </button>
      </div>
    </div>
  );
}

function YanitFormu({ ben, oneri }: { ben: Kisi; oneri: Oneri }) {
  const { t } = useDil();
  const [not, setNot] = useState("");
  const yanitla = (kabul: boolean) => confirm(t("eminMisin")) && masaSorusunuYanitla(ben, oneri.id, kabul, not) && bildir(t("msYanitlandi"));
  return (
    <div className="form ara-ust-2" data-masa-yanit>
      <label>
        {t("not")}
        <AnmaGirdisi cokSatir rows={2} deger={not} degistir={setNot} data-masa-yanit-notu />
      </label>
      <div className="dugmeler">
        <button type="button" className="dugme dugme-iyi" onClick={() => yanitla(true)} data-masa-al>
          <Check size={15} /> {t("msAliriz")}
        </button>
        <button type="button" className="dugme dugme-ikincil" onClick={() => yanitla(false)} data-masa-alma>
          <X size={15} /> {t("msAlmayiz")}
        </button>
      </div>
    </div>
  );
}

/** Öneriden görev: masanın aldığı öneride ve (öneri penceresinin ⋯'sinden) doğrudan; eylem ikisini ayırıyor. */
export function GorevlendirFormu({ ben, oneri, kapat }: { ben: Kisi; oneri: Oneri; kapat?: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const B = bugun();
  // Görevin günü teslim günü: önerinin teslim tahmini, yoksa olayın günü.
  const ilk = oneri.teslimTahmini || oneri.hedefTarih;
  const [tarih, setTarih] = useState(ilk && ilk > B ? ilk : B);
  // Kimin için: birimin aldığı (ya da yanıtını beklediği) sorudan ya da önerinin masa kolundan; haber merkezi stoğa düşer.
  const [masa, setMasa] = useState<string>((kabulSoru(v, oneri.id) ?? acikSoru(v, oneri.id))?.birim ?? ((SORU_MASALARI as readonly string[]).includes(oneri.tur) ? oneri.tur : ""));
  const [masraf, setMasraf] = useState(true);
  return (
    <>
    <div className="satir-form" data-oneri-gorevlendir-formu>
      <select className="girdi" value={masa} onChange={(e) => setMasa(e.target.value)} aria-label={t("ogGorevMasa")} title={t("ogGorevMasa")} data-oneri-gorev-masa>
        <option value="">{t("ogGorevHaberMerkezi")}</option>
        {SORU_MASALARI.map((m) => (
          <option key={m} value={m}>
            {birimAdi(m)}
          </option>
        ))}
      </select>
      <TarihGirdisi className="girdi" value={tarih} min={B} onChange={(e) => setTarih(e.target.value)} aria-label={t("gvGun")} />
      <button
        type="button"
        className="dugme"
        onClick={() => confirm(t("eminMisin")) && oneriGorevlendir(ben, oneri.id, tarih, masa, masraf) && (bildir(t("gvVerildi")), kapat?.())}
        data-oneri-gorevlendir
      >
        <ClipboardList size={15} /> {t("msGorevlendir")}
      </button>
    </div>
    <MasrafOnayKutusu o={oneri} onay={masraf} setOnay={setMasraf} />
    </>
  );
}

/**
 * Masanın listesi (Ekonomi, Program, Spor): Planlama'nın sorduğu, yanıt
 * bekleyen ve aldığı, görevlendirme bekleyen öneriler. Yoksa çizilmez.
 */
export function MasaOnerileri({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const birim = izinBirimi(ben.birim);
  if (!SORU_MASALARI.includes(birim) || kisitliKisi(ben)) return null;
  const liste = masaninSorulari(v, birim);
  if (!liste.length) return null;
  return (
    <Kart baslik={t("msMasaOnerileri")} ikon={<Share2 size={18} />} ek={String(liste.filter((s) => !s.cevap).length)}>
      <ul className="liste" data-masa-onerileri>
        {liste.map((s) => (
          <OzetSatiri key={s.id} s={s} />
        ))}
      </ul>
    </Kart>
  );
}

/*
 * Masanın takibindeki paketler (kullanıcı: Programlar'a sorulup görevlendirilen
 * paket Planlama'nın planına girmiyor, onu masa yayınlıyor ve takip ediyor):
 * açıklar teslim durumuyla ve "Yayınlandı / Yayınlanmadı" düğmeleriyle, altta
 * son bir haftada kapananlar. Masanın ana sayfasında ve sayfasında.
 */
const KAPANAN_GUN = 7;
export function MasaTakibi({ ben }: { ben: Kisi }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const birim = izinBirimi(ben.birim);
  if (!SORU_MASALARI.includes(birim) || kisitliKisi(ben)) return null;
  const masanin = v.paketler.filter((p) => p.masaTakibi === birim);
  const acik = masanin.filter((p) => p.durum === "onaylandi").sort((a, b) => (a.sonTarih ?? "").localeCompare(b.sonTarih ?? ""));
  const sinir = gunEkle(bugun(), -KAPANAN_GUN);
  const kapanan = masanin
    .filter((p) => (p.durum === "tamamlandi" || p.durum === "iptal") && yerelGun(p.guncelleme) >= sinir)
    .sort((a, b) => b.guncelleme.localeCompare(a.guncelleme));
  if (!acik.length && !kapanan.length) return null;
  const durum = (p: Paket) =>
    p.isaret ? (
      <Rozet ton={p.isaret.tur === "yapildi" ? "iyi" : "uyari"}>{t(p.isaret.tur === "yapildi" ? "mtTeslimEdildi" : "mtYapilmadiDedi")}</Rozet>
    ) : (
      <Rozet>{t("mtMuhabirde")}</Rozet>
    );
  return (
    <Kart baslik={t("mtTakibimdeki")} ikon={<Radio size={18} />} ek={String(acik.length)}>
      <ul className="liste" data-masa-takibi>
        {acik.map((p) => (
          <li key={p.id} data-masa-takip={p.id}>
            <div className="ad">
              <a href={`#/paketler/${p.id}`}>
                <Icerik blok>{p.baslik}</Icerik>
              </a>
              <small>
                {p.muhabirId ? ad(kisiBul(v, p.muhabirId)) : t("atanmadi")}
                {p.sonTarih && ` · ${tarihYaz(p.sonTarih)}`}
                {p.isaret?.sebep && ` · ${p.isaret.sebep}`}
              </small>
            </div>
            {durum(p)}
          </li>
        ))}
      </ul>
      {kapanan.length > 0 && (
        <>
          <div className="alan-etiket ara-ust-2">
            {t("mtSonuclananlar")} <em>{kapanan.length}</em>
          </div>
          <ul className="liste" data-masa-kapanan>
            {kapanan.map((p) => (
              <li key={p.id}>
                <div className="ad">
                  <a href={`#/paketler/${p.id}`}>
                    <Icerik blok>{p.baslik}</Icerik>
                  </a>
                  <small>
                    {p.muhabirId ? ad(kisiBul(v, p.muhabirId)) : t("atanmadi")}
                    {p.yayinlanmadi?.sebep && ` · ${p.yayinlanmadi.sebep}`}
                  </small>
                </div>
                <Rozet ton={p.yayinlanmadi || p.durum === "iptal" ? "kotu" : "iyi"}>{t(p.yayinlanmadi ? "mtYayinlanmadi" : p.yayinlandi ? "mtYayinlandi" : p.durum === "iptal" ? "pmIptal" : "sadeTamam")}</Rozet>
              </li>
            ))}
          </ul>
        </>
      )}
    </Kart>
  );
}

/** Planlama'nın listesi: masalarda yanıt bekleyen ve alınıp görevlendirme bekleyen öneriler.
 * `katli`: Öneriler sayfasının üstünde liste açık dururken sayfa kalabalıklaşıyordu (kullanıcı); orada küçük bir
 * çip, basınca liste altında açılıyor. Çipin kardeşi olarak satır boyu yer kaplasın diye `ust-cipler` içinde durur. */
export function MasalardakiOneriler({ ben, katli = false }: { ben: Kisi; katli?: boolean }) {
  const { t } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState(false);
  if (!yapabilir(ben, "oneriDegerlendir") && !ben.hesapYoneticisi) return null;
  const liste = SORU_MASALARI.flatMap((b) => masaninSorulari(v, b)).sort((a, b) => a.zaman.localeCompare(b.zaman));
  if (!liste.length) return null;
  const ul = (
    <ul className="liste" data-masalardaki-oneriler>
      {liste.map((s) => (
        <OzetSatiri key={s.id} s={s} birimli />
      ))}
    </ul>
  );
  if (!katli)
    return (
      <Kart baslik={t("msMasalardakiler")} ikon={<Share2 size={18} />} ek={String(liste.length)}>
        {ul}
      </Kart>
    );
  return (
    <>
      <button type="button" className="ust-cip" aria-expanded={acik} onClick={() => setAcik(!acik)} data-masalardaki-ac>
        <Share2 size={15} /> {t("msMasalardakiKisa")} <em>{liste.length}</em> <ChevronDown size={15} className="ust-cip-ok" />
      </button>
      {acik && <div className="ust-cip-govde">{ul}</div>}
    </>
  );
}

function OzetSatiri({ s, birimli = false }: { s: MasaSorusu; birimli?: boolean }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const o = oneriBul(v, s.oneriId);
  if (!o) return null;
  return (
    <li data-masa-oneri={o.id}>
      <div className="ad">
        <a href={`#/oneriler/${o.id}`}>
          <Icerik blok>{o.paketBasligi || o.haberBasligi}</Icerik>
        </a>
        <small>
          <bdi>{ad(kisiBul(v, o.muhabirId))}</bdi>
          {birimli && <> · {birimAdi(s.birim)}</>}
        </small>
      </div>
      <Rozet ton={s.cevap ? "iyi" : "uyari"}>{t(s.cevap ? "msGorevBekliyor" : "msYanitBekliyor")}</Rozet>
    </li>
  );
}
