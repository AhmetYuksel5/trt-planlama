import { useState, type ReactNode } from "react";
import { CircleCheck, ChevronDown, MapPin, MessageSquareReply, Pencil, Plus, Send, Undo2, X } from "lucide-react";
import { SayacliAlan } from "../../bilesenler/SayacliAlan";
import { Icerik, NotKutu, Pencere, Rozet, bildir } from "../../bilesenler/Parcalar";
import { TarihGirdisi } from "../../bilesenler/TarihSaat";
import { tarihYaz, useDil } from "../../dil";
import { SAHA_EN_AZ_PAKET, SAHA_EN_COK_PAKET, bosSaha, bosSahaPaketi, sahaEksikleri, sahaPaketSayisi, sahaPaketiDolu, sahaPaketiSinirda, sahaPaketiYaz, type SahaEksigi, type SahaPaketMetni } from "../../saha";
import { ONERI_SINIRI, kisiBul, oneriBul, useVeri, type Kisi, type Oneri, type SahaPaketi, type SahaTalebi } from "../../veri";
import { sahaGuncellemeIste, sahaGuncellemeIstegiGeriAl, sahaPaketiKaydet } from "../../eylemler";
import { useBen } from "../../oturum";
import { sahaGuncellemeIsteyebilir, sahaPaketiDuzenleyebilir } from "../../yetki";

/*
 * Saha görevi kutusu, öneri formunun başında (kullanıcı: ek bilgilerde değil, sayfanın en başında bir kutucuk;
 * "bu görev saha görevi istiyor, görevlendirmesi istiyor"). İşaretlenince sırayla: en az dört paket uyarısı, mekan
 * (elle; ülke sorulmuyor), mekanın muhabirin bulunduğu yere uzaklığı, görevin tarih aralığı, ek masraf (kullanıcı:
 * paketlerden önce), paketler. Paketler kapalı satır, basınca açılır (kullanıcı); açılınca normal öneri paketinin
 * alanları (strap, gelişme, işleme fikri, görsel işleme, aynı sınırlarla) ya da "daha sonra belirlenecek" ve
 * açıklaması. Kural saha.ts'te; form ve eylem aynısını okur.
 */
export function SahaKutusu({
  acik,
  saha,
  degistir,
  min,
  children,
}: {
  acik: boolean;
  saha: SahaTalebi | undefined;
  degistir: (acik: boolean, saha: SahaTalebi) => void;
  /** En erken gün (geçmişe görev açılmaz). */
  min?: string;
  /** Kutunun sonunda: ek masraflar (kullanıcı: saha görevinde masraf da burada, yukarıda doldurulsun). */
  children?: ReactNode;
}) {
  const { t } = useDil();
  const s = saha ?? bosSaha();
  const yaz = (p: Partial<SahaTalebi>) => degistir(true, { ...s, ...p });
  const paket = (i: number, p: Partial<SahaPaketi>) => yaz({ paketler: s.paketler.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const sayi = sahaPaketSayisi(s);
  // Açık paket satırları; yeni eklenen satır açık gelir.
  const [acikPaket, setAcikPaket] = useState<Set<number>>(new Set());
  const cevir = (i: number) => setAcikPaket((a) => (a.has(i) ? new Set([...a].filter((x) => x !== i)) : new Set([...a, i])));
  return (
    <section className={`saha-kutusu${acik ? " acik" : ""}`} data-saha-kutusu>
      <label className="secim saha-secimi">
        <input type="checkbox" checked={acik} onChange={(e) => degistir(e.target.checked, s)} data-oneri-saha />
        <MapPin size={16} aria-hidden="true" /> {t("sahaKutusu")}
      </label>
      {acik && (
        <>
          <NotKutu ton="uyari">
            {t("sahaEnAz", { n: SAHA_EN_AZ_PAKET })} · <span data-saha-sayac>{t("sahaSayac", { n: sayi, en: SAHA_EN_AZ_PAKET })}</span>
          </NotKutu>
          <div className="satir">
            <label>
              {t("sahaMekan")}
              <input dir="auto" value={s.mekan} onChange={(e) => yaz({ mekan: e.target.value })} data-saha-mekan />
            </label>
            <label>
              {t("sahaUzaklik")}
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={s.uzaklikKm ?? ""}
                onChange={(e) => yaz({ uzaklikKm: e.target.value === "" ? undefined : Number(e.target.value) })}
                data-saha-uzaklik
              />
            </label>
          </div>
          <div className="satir">
            <label>
              {t("sahaBaslangic")}
              <TarihGirdisi value={s.baslangic} min={min} onChange={(e) => yaz({ baslangic: e.target.value, ...(s.bitis && e.target.value > s.bitis && { bitis: e.target.value }) })} data-saha-baslangic />
            </label>
            <label>
              {t("sahaBitis")}
              <TarihGirdisi value={s.bitis} min={s.baslangic || min} onChange={(e) => yaz({ bitis: e.target.value })} data-saha-bitis />
            </label>
          </div>
          {children}
          <ol className="saha-paketleri" data-saha-paketleri>
            {s.paketler.map((p, i) => {
              const ac = acikPaket.has(i);
              const ozet = p.sonra ? t("sahaSonra") : (p.strap ?? "").trim();
              return (
                <li key={i} className={`saha-paketi${ac ? " acik" : ""}`} data-saha-paket={i}>
                  <button type="button" className="saha-paketi-bas" aria-expanded={ac} onClick={() => cevir(i)} data-saha-paket-ac>
                    <span className="alan-etiket">{t("sahaPaketNo", { n: i + 1 })}</span>
                    <span className="saha-paketi-ozet">{ozet && <Icerik>{ozet}</Icerik>}</span>
                    {sahaPaketiDolu(p) && sahaPaketiSinirda(p) && <CircleCheck size={16} className="iyi-yazi" aria-hidden="true" data-saha-paket-dolu />}
                    <ChevronDown size={16} className="saha-paketi-ok" aria-hidden="true" />
                  </button>
                  {ac && (
                    <div className="saha-paketi-govde">
                      <div className="saha-paketi-ust">
                        <label className="secim">
                          <input type="checkbox" checked={!!p.sonra} onChange={(e) => paket(i, e.target.checked ? { sonra: true, strap: "" } : { sonra: undefined })} data-saha-sonra />
                          {t("sahaSonra")}
                        </label>
                        {s.paketler.length > SAHA_EN_AZ_PAKET && (
                          <button
                            type="button"
                            className="dugme-ikon dugme dugme-sade"
                            title={t("sahaPaketSil")}
                            aria-label={t("sahaPaketSil")}
                            onClick={() => (yaz({ paketler: s.paketler.filter((_, j) => j !== i) }), setAcikPaket(new Set()))}
                            data-saha-paket-sil
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>
                      {p.sonra ? (
                        <textarea dir="auto" rows={2} value={p.aciklama ?? ""} placeholder={t("sahaAciklama")} aria-label={t("sahaAciklama")} onChange={(e) => paket(i, { aciklama: e.target.value })} data-saha-aciklama />
                      ) : (
                        <>
                          <SayacliAlan etiket="ofStrap" deger={p.strap ?? ""} degistir={(x) => paket(i, { strap: x })} sinir={ONERI_SINIRI.paketBasligi} satir={2} veri="saha-strap" />
                          <SayacliAlan etiket="ofGelisme" deger={p.gelisme ?? ""} degistir={(x) => paket(i, { gelisme: x })} sinir={ONERI_SINIRI.gelisme} satir={3} veri="saha-gelisme" />
                          <SayacliAlan etiket="ofIsleme" deger={p.islemeFikri ?? ""} degistir={(x) => paket(i, { islemeFikri: x })} sinir={ONERI_SINIRI.islemeFikri} satir={2} veri="saha-isleme" />
                          <SayacliAlan etiket="ofGorsel" deger={p.gorselIsleme ?? ""} degistir={(x) => paket(i, { gorselIsleme: x })} sinir={ONERI_SINIRI.gorselIsleme} satir={2} veri="saha-gorsel" />
                        </>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {s.paketler.length < SAHA_EN_COK_PAKET && (
            <button type="button" className="dugme dugme-ikincil" onClick={() => (yaz({ paketler: [...s.paketler, bosSahaPaketi()] }), setAcikPaket(new Set([s.paketler.length])))} data-saha-paket-ekle>
              <Plus size={16} /> {t("sahaPaketEkle")}
            </button>
          )}
        </>
      )}
    </section>
  );
}

/** Eksiklerin adları (formun "eksik alan" satırı için). */
export const sahaEksikMetni = (t: ReturnType<typeof useDil>["t"], s: SahaTalebi): string =>
  sahaEksikleri(s)
    .map((x: SahaEksigi) => (x === "mekan" ? t("sahaEksikMekan") : x === "tarih" ? t("sahaEksikTarih") : x === "uzaklik" ? t("sahaEksikUzaklik") : t("sahaEksikPaket", { n: SAHA_EN_AZ_PAKET })))
    .join(", ");

/*
 * Önerinin saha görevi, ayrıntıda ve kartta: mekan, uzaklık, tarihler, paketler (belirlenecekler açıklamasıyla).
 * Önerinin kimliği verilince paketler tek tek revize edilir (kullanıcı: saha paketleri tek tek düzeltilsin,
 * muhabire dönüp güncelleme istensin): Planlama "Düzenle" ve "Güncelleme iste"; muhabir yalnız güncelleme
 * istenmiş paketi, istek notuyla, düzenleyip gönderir.
 */
export function SahaGoster({ saha, oneriId }: { saha: SahaTalebi; oneriId?: string }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const ben = useBen();
  const o = oneriId ? oneriBul(v, oneriId) : undefined;
  const isteyebilir = !!o && sahaGuncellemeIsteyebilir(ben, o, v);
  const [istenen, setIstenen] = useState<number | null>(null);
  return (
    <div className="saha-goster" data-saha-goster>
      <div className="saha-goster-ust">
        <Rozet ton="uyari">
          <MapPin size={14} aria-hidden="true" /> {t("sahaGorevi")}
        </Rozet>
        <Icerik>
          <b>{saha.mekan}</b>
        </Icerik>
        {saha.uzaklikKm !== undefined && <span className="sonuk-yazi">{t("sahaKm", { km: saha.uzaklikKm })}</span>}
        <span className="sonuk-yazi">
          {tarihYaz(saha.baslangic, dil, "kisa")}
          {saha.bitis !== saha.baslangic && ` – ${tarihYaz(saha.bitis, dil, "kisa")}`}
        </span>
      </div>
      <ol className="saha-goster-paketler">
        {saha.paketler.map((p, i) => (
          <SahaPaketSatiri key={i} p={p} i={i} o={o} ben={ben} isteyebilir={isteyebilir} istekAcik={istenen === i} istekAc={(x) => setIstenen(x ? i : null)} />
        ))}
      </ol>
    </div>
  );
}

function SahaPaketSatiri({
  p,
  i,
  o,
  ben,
  isteyebilir,
  istekAcik,
  istekAc,
}: {
  p: SahaPaketi;
  i: number;
  o: Oneri | undefined;
  ben: Kisi | undefined;
  isteyebilir: boolean;
  istekAcik: boolean;
  istekAc: (acik: boolean) => void;
}) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const duzenleyebilir = !!o && !!ben && sahaPaketiDuzenleyebilir(ben, o, i, v);
  const muhabirYaniti = !!o && !!ben && o.muhabirId === ben.id && !!p.istek;
  const [duzen, setDuzen] = useState<SahaPaketMetni | null>(null);
  const [not, setNot] = useState("");
  const ac = () => setDuzen({ strap: p.strap ?? "", gelisme: p.gelisme ?? "", islemeFikri: p.islemeFikri ?? "", gorselIsleme: p.gorselIsleme ?? "" });
  const kaydet = () => {
    if (!o || !ben || !duzen) return;
    if (sahaPaketiKaydet(ben, o.id, i, duzen)) setDuzen(null);
    else bildir(t("sahaKaydedilemedi"));
  };
  const iste = () => {
    if (!o || !ben) return;
    if (sahaGuncellemeIste(ben, o.id, [i], not)) {
      setNot("");
      istekAc(false);
    } else bildir(t("sahaKaydedilemedi"));
  };
  const isteyen = p.istek && kisiBul(v, p.istek.kisiId);
  const gecerli = !!duzen && !!sahaPaketiYaz(p, duzen);
  return (
    <li data-saha-goster-paket={p.sonra ? "sonra" : "strap"} data-saha-sira={i + 1}>
      <div className="saha-goster-satir">
        <div className="saha-goster-metin">
          {p.sonra ? (
            <>
              <Rozet>{t("sahaSonra")}</Rozet> <Icerik>{p.aciklama}</Icerik>
            </>
          ) : (
            <>
              <Icerik>{p.strap}</Icerik>
              {p.gelisme && (
                <small className="sonuk-yazi saha-goster-gelisme">
                  <Icerik blok>{p.gelisme}</Icerik>
                </small>
              )}
            </>
          )}
          <SahaIstekRozeti p={p} />
        </div>
        {!duzen && (duzenleyebilir || isteyebilir) && (
          <span className="saha-goster-dugmeler">
            {duzenleyebilir && (
              <button type="button" className={`dugme dugme-kucuk ${muhabirYaniti ? "" : "dugme-ikincil"}`} onClick={ac} data-saha-duzenle={i + 1}>
                <Pencil size={14} /> {t(muhabirYaniti ? "sahaGuncelle" : "duzenle")}
              </button>
            )}
            {isteyebilir && !p.istek && (
              <button type="button" className="dugme dugme-ikincil dugme-kucuk" aria-expanded={istekAcik} onClick={() => istekAc(!istekAcik)} data-saha-iste={i + 1}>
                <MessageSquareReply size={14} /> {t("sahaGuncellemeIste")}
              </button>
            )}
            {isteyebilir && p.istek && (
              <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => o && ben && sahaGuncellemeIstegiGeriAl(ben, o.id, i)} data-saha-istek-geri={i + 1}>
                <Undo2 size={14} /> {t("sahaIstegiGeriAl")}
              </button>
            )}
          </span>
        )}
      </div>
      {p.istek && (
        <NotKutu ton="uyari">
          <span className="saha-istek-kim">
            {t("sahaIstekKim", { kisi: isteyen ? ad(isteyen) : "", zaman: tarihYaz(p.istek.zaman.slice(0, 10), dil, "kisa") })}
          </span>{" "}
          <span dir="auto" data-saha-istek-not>
            {p.istek.not}
          </span>
        </NotKutu>
      )}
      {istekAcik && !p.istek && (
        <div className="saha-istek-formu" data-saha-istek-formu>
          <textarea dir="auto" rows={2} value={not} onChange={(e) => setNot(e.target.value)} aria-label={t("sahaIstekNotu")} placeholder={t("sahaIstekNotu")} data-saha-istek-metin />
          <div className="satir-dugmeler">
            <button type="button" className="dugme dugme-kucuk" disabled={!not.trim()} onClick={iste} data-saha-iste-gonder>
              <Send size={14} /> {t("gonder")}
            </button>
            <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => istekAc(false)}>
              {t("sahaVazgec")}
            </button>
          </div>
        </div>
      )}
      {duzen && (
        <div className="saha-paketi-govde" data-saha-duzen={i + 1}>
          <SayacliAlan etiket="ofStrap" deger={duzen.strap ?? ""} degistir={(x) => setDuzen({ ...duzen, strap: x })} sinir={ONERI_SINIRI.paketBasligi} satir={2} veri="saha-strap" />
          <SayacliAlan etiket="ofGelisme" deger={duzen.gelisme ?? ""} degistir={(x) => setDuzen({ ...duzen, gelisme: x })} sinir={ONERI_SINIRI.gelisme} satir={3} veri="saha-gelisme" />
          <SayacliAlan etiket="ofIsleme" deger={duzen.islemeFikri ?? ""} degistir={(x) => setDuzen({ ...duzen, islemeFikri: x })} sinir={ONERI_SINIRI.islemeFikri} satir={2} veri="saha-isleme" />
          <SayacliAlan etiket="ofGorsel" deger={duzen.gorselIsleme ?? ""} degistir={(x) => setDuzen({ ...duzen, gorselIsleme: x })} sinir={ONERI_SINIRI.gorselIsleme} satir={2} veri="saha-gorsel" />
          <div className="satir-dugmeler">
            <button type="button" className="dugme dugme-kucuk" disabled={!gecerli} onClick={kaydet} data-saha-kaydet>
              {muhabirYaniti ? (
                <>
                  <Send size={14} /> {t("gonder")}
                </>
              ) : (
                t("kaydet")
              )}
            </button>
            <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => setDuzen(null)}>
              {t("sahaVazgec")}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

/*
 * Stok tablosundan saha paketi için güncelleme isteği (kullanıcı: muhabire dönüp güncelleme istensin): paketin
 * strap'i, not ve Gönder. Öneri sayfasındaki "Güncelleme iste" ile aynı eylem.
 */
export function SahaIstekPenceresi({ oneriId, sira, kapat }: { oneriId: string; sira: number; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const o = oneriBul(v, oneriId);
  const p = o?.saha?.paketler[sira];
  const [not, setNot] = useState("");
  if (!o || !p || !ben) return null;
  const gonder = () => (sahaGuncellemeIste(ben, o.id, [sira], not) ? kapat() : bildir(t("sahaKaydedilemedi")));
  return (
    <Pencere baslik={`${t("sahaGuncellemeIste")} · ${t("sahaPaketNo", { n: sira + 1 })}`} kapat={kapat}>
      <div className="saha-istek-formu" data-saha-istek-penceresi>
        <Icerik blok>{p.sonra ? p.aciklama : p.strap}</Icerik>
        <textarea dir="auto" rows={3} value={not} onChange={(e) => setNot(e.target.value)} aria-label={t("sahaIstekNotu")} placeholder={t("sahaIstekNotu")} data-saha-istek-metin autoFocus />
        <div className="satir-dugmeler">
          <button type="button" className="dugme" disabled={!not.trim()} onClick={gonder} data-saha-iste-gonder>
            <Send size={16} /> {t("gonder")}
          </button>
          <button type="button" className="dugme dugme-sade" onClick={kapat}>
            {t("sahaVazgec")}
          </button>
        </div>
      </div>
    </Pencere>
  );
}

/* Stok'un paket satırında isteğin durumu: bekleniyor ya da muhabirin güncellediği gün. */
export function SahaIstekRozeti({ p }: { p: SahaPaketi | undefined }) {
  const { t, dil } = useDil();
  if (p?.istek)
    return (
      <span className="saha-rozet" data-saha-istek-rozet>
        <Rozet ton="uyari">{t("sahaIstekBekliyor")}</Rozet>
      </span>
    );
  if (p?.guncelleme)
    return (
      <span className="saha-rozet" data-saha-guncellendi>
        <Rozet ton="iyi">{t("sahaGuncellendi", { zaman: tarihYaz(p.guncelleme.zaman.slice(0, 10), dil, "kisa") })}</Rozet>
      </span>
    );
  return null;
}
