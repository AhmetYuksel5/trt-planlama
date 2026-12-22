import { Check, ExternalLink, Link2, Package, Lightbulb, CalendarDays, CalendarRange, Plus, Tv, X } from "lucide-react";
import { useState } from "react";
import { Icerik, Kart, Pencere, Rozet, bildir } from "../bilesenler/Parcalar";
import { sozcuklerUyar } from "../arama";
import { gecenSure, tarihYaz, useDil, type Dil } from "../dil";
import { talimatAdimBitti, talimatAdimEkle, talimatAdimSil } from "../eylemler";
import { adimHali, adimKoyabilir, adimSilebilir, ayniBag, bagliHareketler, sonIslerim, talimatAdimlari, talimatIlerlemesi, talimatOlaylari, type AdimHali } from "../talimat";
import { bugun, gunEkle } from "../tarih";
import { kisiBul, useVeri, type Durum, type Is, type Kisi, type TalimatBagi } from "../veri";
import { oneriGorebilir, paketGorebilir, sayfaGorebilir } from "../yetki";
import { useHareketKonusu, useHareketMetni, KonuMetni } from "../bilesenler/Hareket";

const BAG_IKONU = { paket: Package, oneri: Lightbulb, nextday: CalendarDays, haftalik: CalendarRange, ozel: Tv, adres: ExternalLink } as const;

/* Bağlı işin adı: içerik Arapça, plan ve Weekly tarihiyle arayüzün dilinde. */
function AdimAdi({ bag, hal }: { bag?: TalimatBagi; hal: AdimHali }) {
  const { t, dil } = useDil();
  if (!bag || bag.tur === "adres") return <span dir="auto">{hal.baslik}</span>;
  if (bag.tur === "nextday" || bag.tur === "haftalik")
    return (
      <span>
        {t(bag.tur === "nextday" ? "nextday" : "mHaftalik")}
        {hal.tarih && ` · ${tarihYaz(hal.tarih, dil, "kisa")}`}
      </span>
    );
  return <Icerik>{hal.baslik}</Icerik>;
}

/** Kaçı bitti: çubuk ve sayı; adımsız talimatta çizilmez. */
export function TalimatIlerleme({ x, eksikler = false }: { x: Is; eksikler?: boolean }) {
  const { t } = useDil();
  const v = useVeri();
  const i = talimatIlerlemesi(v, x);
  if (!i.toplam) return null;
  return (
    <span className="talimat-ilerleme" data-talimat-ilerleme={`${i.biten}/${i.toplam}`}>
      <span className="talimat-cubuk" aria-hidden="true">
        <i style={{ inlineSize: `${(i.biten / i.toplam) * 100}%` }} />
      </span>
      <b>
        {i.biten}/{i.toplam}
      </b>
      {eksikler && i.eksik.length > 0 && x.durum !== "bitti" && (
        <small data-talimat-eksik>
          {t("tlEksik")}:{" "}
          {i.eksik.slice(0, 3).map(({ adim, hal }, n) => (
            <span key={adim.id}>
              {n > 0 && " · "}
              <AdimAdi bag={adim.bag} hal={hal} />
            </span>
          ))}
          {i.eksik.length > 3 && ` +${i.eksik.length - 3}`}
        </small>
      )}
    </span>
  );
}

/*
 * Yapılanlar (kullanıcı: planlamacı yaptığını talimatın içine kendisi koysun, bağlasın): elle yazılan adım
 * işaretlenir, bağlanan işin hali kaydından gelir. Yönetici ne yapılmış, ne eksik burada görür.
 */
export function TalimatAdimlari({ ben, x }: { ben: Kisi; x: Is }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const [metin, setMetin] = useState("");
  const [bagla, setBagla] = useState(false);
  const koyar = adimKoyabilir(x, ben);
  const l = talimatAdimlari(x);
  if (!l.length && !koyar) return null;
  const ekle = () => {
    const m = metin.trim();
    // Yapıştırılan bağlantı adım değil iş: doğrudan bağlanır.
    if (talimatAdimEkle(ben, x.id, /^https?:\/\/\S+$/i.test(m) ? { bag: { tur: "adres", id: m } } : { metin: m })) setMetin("");
  };
  return (
    <Kart baslik={t("tlAdimlar")} ikon={<Check size={16} />} sagUc={<TalimatIlerleme x={x} />}>
      <ul className="talimat-adimlar" data-talimat-adimlar>
        {l.map((a) => {
          const hal = adimHali(v, a);
          const Ikon = a.bag ? BAG_IKONU[a.bag.tur] : null;
          const kisi = kisiBul(v, a.bitti?.kisiId ?? a.ekleyen);
          return (
            <li key={a.id} className={hal.hal} data-talimat-adim={a.id} data-adim-hal={hal.hal}>
              {Ikon ? (
                <span className="talimat-adim-isaret">{hal.hal === "bitti" ? <Check size={16} /> : <Ikon size={16} />}</span>
              ) : (
                <label className="talimat-adim-isaret">
                  <input type="checkbox" checked={!!a.bitti} disabled={!koyar} onChange={(e) => talimatAdimBitti(ben, x.id, a.id, e.target.checked)} aria-label={hal.baslik} data-adim-bitti />
                </label>
              )}
              <span className="talimat-adim-metin">
                {hal.href ? (
                  <a href={hal.href} {...(a.bag?.tur === "adres" ? { target: "_blank", rel: "noreferrer" } : {})} data-adim-bag={a.bag!.tur}>
                    <AdimAdi bag={a.bag} hal={hal} />
                  </a>
                ) : hal.hal === "kayip" ? (
                  <span className="sonuk">{t("tlIsBulunamadi")}</span>
                ) : (
                  <AdimAdi bag={a.bag} hal={hal} />
                )}
                <small>{ad(kisi)}</small>
              </span>
              {hal.durum && <Rozet ton={hal.hal === "bitti" ? "iyi" : hal.hal === "iptal" ? "kotu" : "vurgu"}>{t(hal.durum)}</Rozet>}
              {adimSilebilir(x, a, ben) && (
                <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => confirm(t("silinsinMi")) && talimatAdimSil(ben, x.id, a.id)} aria-label={t("cikar")} title={t("cikar")} data-adim-sil>
                  <X size={15} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {koyar && (
        <div className="talimat-adim-ekle">
          <input dir="auto" className="girdi" value={metin} onChange={(e) => setMetin(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && ekle()} placeholder={t("tlAdimYaz")} aria-label={t("tlAdimYaz")} data-adim-yaz />
          <button type="button" className="dugme dugme-ikincil" disabled={!metin.trim()} onClick={ekle} data-adim-ekle>
            <Plus size={16} /> {t("ekle")}
          </button>
          <button type="button" className="dugme" onClick={() => setBagla(true)} data-adim-bagla>
            <Link2 size={16} /> {t("tlIsBagla")}
          </button>
        </div>
      )}
      {bagla && <BaglaPenceresi ben={ben} x={x} kapat={() => setBagla(false)} />}
    </Kart>
  );
}

/* Aranan işler: kişinin görebildiği paket, öneri, Next Day, Weekly, özel yayın. */
const isAra = (d: Durum, ben: Kisi, sorgu: string, dil: Dil, adlar: { nextday: string; haftalik: string }): TalimatBagi[] => {
  const uyar = (...p: (string | undefined)[]) => sozcuklerUyar(p.filter(Boolean).join(" "), sorgu);
  const tarih = (g: string) => `${g} ${tarihYaz(g, dil, "kisa")} ${tarihYaz(g, dil, "uzun")}`;
  return [
    ...(sayfaGorebilir(ben, "nextday") ? d.planlar.filter((p) => uyar(adlar.nextday, "next day", tarih(p.tarih))).sort((a, b) => b.tarih.localeCompare(a.tarih)).slice(0, 5).map((p) => ({ tur: "nextday" as const, id: p.id })) : []),
    ...(sayfaGorebilir(ben, "haftalik") ? d.haftalik.filter((h) => uyar(adlar.haftalik, "weekly", tarih(h.baslangic))).sort((a, b) => b.baslangic.localeCompare(a.baslangic)).slice(0, 4).map((h) => ({ tur: "haftalik" as const, id: h.id })) : []),
    ...(sayfaGorebilir(ben, "ozel") ? d.ozel.filter((o) => uyar(o.ad)).slice(0, 5).map((o) => ({ tur: "ozel" as const, id: o.id })) : []),
    ...d.paketler.filter((p) => paketGorebilir(ben, p, d) && uyar(p.baslik, p.kod, ...Object.values(kisiBul(d, p.muhabirId)?.ad ?? {}).map(String))).slice(0, 10).map((p) => ({ tur: "paket" as const, id: p.id })),
    ...d.oneriler.filter((o) => oneriGorebilir(ben, o) && !o.paketId && uyar(o.haberBasligi, o.paketBasligi)).slice(0, 6).map((o) => ({ tur: "oneri" as const, id: o.id })),
  ];
};

function BaglaPenceresi({ ben, x, kapat }: { ben: Kisi; x: Is; kapat: () => void }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [sorgu, setSorgu] = useState("");
  const adres = /^https?:\/\/\S+$/i.test(sorgu.trim()) ? sorgu.trim() : "";
  const bos = sorgu.trim().length < 2;
  // Aramadan önce: kişinin son dokunduğu işler ve yakın planlar.
  const yakin = v.planlar.filter((p) => p.tarih >= bugun() && p.tarih <= gunEkle(bugun(), 2)).map((p): TalimatBagi => ({ tur: "nextday", id: p.id }));
  const son = sonIslerim(v, ben.id, x);
  const adaylar = (adres ? [{ tur: "adres" as const, id: adres }] : bos ? [...son, ...(sayfaGorebilir(ben, "nextday") ? yakin.filter((y) => !son.some((s) => ayniBag(s, y))) : [])] : isAra(v, ben, sorgu, dil, { nextday: t("nextday"), haftalik: t("mHaftalik") })).filter(
    (b) => !talimatAdimlari(x).some((a) => ayniBag(a.bag, b)),
  );
  return (
    <Pencere baslik={t("tlIsBagla")} alt={<span dir="auto">{x.baslik}</span>} kapat={kapat}>
      <div className="form">
        <input type="search" dir="auto" className="girdi" autoFocus value={sorgu} onChange={(e) => setSorgu(e.target.value)} placeholder={t("tlBaglaAra")} aria-label={t("tlBaglaAra")} data-bagla-ara />
        {bos && adaylar.length > 0 && <span className="alan-etiket">{t("tlSonIslerim")}</span>}
        <ul className="talimat-adaylar" data-bagla-adaylar>
          {adaylar.map((b) => {
            const hal = adimHali(v, { bag: b });
            const Ikon = BAG_IKONU[b.tur];
            return (
              <li key={`${b.tur}-${b.id}`}>
                <button type="button" onClick={() => talimatAdimEkle(ben, x.id, { bag: b }) && (bildir(t("bTlBaglandi")), kapat())} data-bagla={b.tur === "adres" ? "adres" : b.id}>
                  <Ikon size={16} />
                  <AdimAdi bag={b} hal={hal} />
                  {hal.durum && <Rozet ton={hal.hal === "bitti" ? "iyi" : undefined}>{t(hal.durum)}</Rozet>}
                </button>
              </li>
            );
          })}
        </ul>
        {!adaylar.length && <p className="bos-kucuk">{t("kayitYok")}</p>}
      </div>
    </Pencere>
  );
}

/** Gelişmeler: talimatın kendi izleri ve bağlı işlerin hareketleri tek sırada, yenisi üstte. */
export function TalimatGelismeleri({ x }: { x: Is }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [hepsi, setHepsi] = useState(false);
  const metni = useHareketMetni();
  const konusu = useHareketKonusu();
  const olaylar = talimatOlaylari(x).map((o, i) => ({
    id: `o${i}`,
    zaman: o.zaman,
    icerik: (
      <>
        <b>{ad(kisiBul(v, o.kisiId))}</b> {t(`tlOlay_${o.tur}`)}
        {o.adim && (
          <>
            {": "}
            <AdimAdi bag={o.adim.bag} hal={adimHali(v, o.adim)} />
          </>
        )}
        {o.metin && <em dir="auto">{o.metin}</em>}
      </>
    ),
  }));
  const isler = bagliHareketler(v, x).map((h) => {
    const m = metni(h, v);
    const k = konusu(h, v);
    return {
      id: h.id,
      zaman: h.zaman,
      icerik: (
        <>
          {m.once}
          <b>{m.kisi ? ad(m.kisi) : t("sistem")}</b>
          {m.sonra}{" "}
          {k && (
            <a href={k.href}>
              <KonuMetni k={k} />
            </a>
          )}
        </>
      ),
    };
  });
  const l = [...olaylar, ...isler].sort((a, b) => b.zaman.localeCompare(a.zaman));
  const gorunen = hepsi ? l : l.slice(0, 12);
  return (
    <Kart baslik={t("tlGelismeler")}>
      <ol className="talimat-olaylar" data-talimat-olaylar>
        {gorunen.map((o) => (
          <li key={o.id}>
            <span>{o.icerik}</span>
            <time dateTime={o.zaman}>{gecenSure(o.zaman, dil)}</time>
          </li>
        ))}
      </ol>
      {l.length > gorunen.length && (
        <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => setHepsi(true)}>
          {t("tlTumGelismeler", { n: String(l.length) })}
        </button>
      )}
    </Kart>
  );
}
