import { useState, type ReactNode } from "react";
import { CircleCheck, ChevronDown, MapPin, MoreHorizontal, Pencil, Plus, Send, Undo2, X } from "lucide-react";
import { SayacliAlan } from "../../bilesenler/SayacliAlan";
import { Icerik, NotKutu, Pencere, Rozet, bildir } from "../../bilesenler/Parcalar";
import { TarihGirdisi } from "../../bilesenler/TarihSaat";
import { tarihYaz, useDil, type Anahtar } from "../../dil";
import { BICIM_ADI, TUR_ADI } from "../../etiketler";
import { BicimSecici } from "../nextday/Formlar";
import { SAHA_EN_AZ_PAKET, SAHA_EN_COK_PAKET, bosSaha, bosSahaPaketi, sahaPaketTuru, sahaProgrami, sahaEksikleri, sahaPaketSayisi, sahaPaketiDolu, sahaPaketiSinirda, sahaPaketiYaz, type SahaEksigi, type SahaPaketMetni } from "../../saha";
import { ONERI_SINIRI, SECILEN_TURLER, kisiBul, oneriBul, useVeri, type Bicim, type IcerikTuru, type Kisi, type Oneri, type SahaPaketi, type SahaTalebi } from "../../veri";
import { sahaGuncellemeIste, sahaGuncellemeIstegiGeriAl, sahaPaketNotuEkle, sahaPaketiKaydet, sahaPaketiKabul, sahaPaketiKabulGeriAl, sahaPaketiReddet, sahaPaketiRetGeriAl } from "../../eylemler";
import { useBen } from "../../oturum";
import { paketPlandanKaldirilir, sahaGuncellemeIsteyebilir, sahaPaketiDuzenleyebilir } from "../../yetki";

/* Paketin masası ve türü (kullanıcı: her paket için seçilebilsin); seçilmemişte önerininki görünür. */
function PaketSecimleri({ tur, bicim, programId, degistir }: { tur: IcerikTuru; bicim: Bicim; programId?: string; degistir: (p: { tur?: IcerikTuru; bicim?: Bicim; programId?: string }) => void }) {
  const { t } = useDil();
  const programlar = (useVeri().programlar ?? []).filter((p) => !p.pasif || p.id === programId);
  return (
    <div className="satir saha-paketi-secimler" data-saha-secimler>
      <label>
        {t("tur")}
        <select value={tur} onChange={(e) => degistir({ tur: e.target.value as IcerikTuru })} data-saha-masa>
          {SECILEN_TURLER.map((x) => (
            <option key={x} value={x}>
              {t(TUR_ADI[x])}
            </option>
          ))}
        </select>
      </label>
      {/* Hangi program (kullanıcı): yayın yeri ve görev postasının CC'si o programın. */}
      {tur === "program" && programlar.length > 0 && (
        <label>
          {t(TUR_ADI.program)}
          <select value={programId ?? ""} onChange={(e) => degistir({ programId: e.target.value })} data-saha-program>
            <option value="">{t("seciniz")}</option>
            {programlar.map((p) => (
              <option key={p.id} value={p.id}>
                {p.ad}
              </option>
            ))}
          </select>
        </label>
      )}
      <label data-saha-bicim>
        {t("haberTuru")}
        <BicimSecici deger={bicim} degistir={(b) => degistir({ bicim: b })} />
      </label>
    </div>
  );
}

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
  ana,
  children,
}: {
  acik: boolean;
  saha: SahaTalebi | undefined;
  degistir: (acik: boolean, saha: SahaTalebi) => void;
  /** Önerinin masası ve türü: paketinki seçilmemişse bunlar. */
  ana: Pick<Oneri, "tur" | "bicim"> & { programId?: string; programAdaylari?: string[] };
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
                    <span className="saha-paketi-tur" data-saha-paket-tur>{[t(TUR_ADI[sahaPaketTuru(p, ana).tur]), t(BICIM_ADI(sahaPaketTuru(p, ana).bicim))].join(" · ")}</span>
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
                      <PaketSecimleri {...sahaPaketTuru(p, ana)} programId={sahaProgrami(p, ana)} degistir={(x) => paket(i, x)} />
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
 * Önerinin kimliği verilince paketler tek tek ele alınır (kullanıcı: saha paketleri tek tek düzeltilsin, muhabire
 * dönüp güncelleme istensin, not iletilsin, bazıları reddedilsin): Planlama'da her pakette "Düzenle" ve
 * "İşlemler" (güncelleme iste, not ilet, reddet; tek pencere, satır kalabalık olmasın); muhabir yalnız
 * güncelleme istenmiş paketi düzenleyip gönderir, notları ve reddi görür.
 */
export function SahaGoster({ saha, oneriId }: { saha: SahaTalebi; oneriId?: string }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const ben = useBen();
  const o = oneriId ? oneriBul(v, oneriId) : undefined;
  const isteyebilir = !!o && sahaGuncellemeIsteyebilir(ben, o, v);
  const [islem, setIslem] = useState<number | null>(null);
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
          <SahaPaketSatiri key={i} p={p} i={i} o={o} ben={ben} isteyebilir={isteyebilir} islemAc={() => setIslem(i)} />
        ))}
      </ol>
      {o && islem !== null && <SahaPaketPenceresi oneriId={o.id} sira={islem} kapat={() => setIslem(null)} />}
    </div>
  );
}

function SahaPaketSatiri({
  p,
  i,
  o,
  ben,
  isteyebilir,
  islemAc,
}: {
  p: SahaPaketi;
  i: number;
  o: Oneri | undefined;
  ben: Kisi | undefined;
  isteyebilir: boolean;
  islemAc: () => void;
}) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const duzenleyebilir = !!o && !!ben && sahaPaketiDuzenleyebilir(ben, o, i, v);
  const muhabirYaniti = !!o && !!ben && o.muhabirId === ben.id && !!p.istek;
  const [duzen, setDuzen] = useState<SahaPaketMetni | null>(null);
  const ac = () => setDuzen({ strap: p.strap ?? "", gelisme: p.gelisme ?? "", islemeFikri: p.islemeFikri ?? "", gorselIsleme: p.gorselIsleme ?? "", tur: p.tur, bicim: p.bicim, programId: p.programId });
  const kaydet = () => {
    if (!o || !ben || !duzen) return;
    if (sahaPaketiKaydet(ben, o.id, i, duzen)) setDuzen(null);
    else bildir(t("sahaKaydedilemedi"));
  };
  const kim = (id: string) => {
    const k = kisiBul(v, id);
    return k ? ad(k) : "";
  };
  const gecerli = !!duzen && !!sahaPaketiYaz(p, duzen);
  return (
    <li data-saha-goster-paket={p.sonra ? "sonra" : "strap"} data-saha-sira={i + 1} className={p.ret ? "saha-ret" : undefined}>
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
          <SahaPaketTuru p={p} o={o} />
          <SahaIstekRozeti p={p} />
        </div>
        {!duzen && (duzenleyebilir || isteyebilir) && (
          <span className="saha-goster-dugmeler">
            {duzenleyebilir && (
              <button type="button" className={`dugme dugme-kucuk ${muhabirYaniti ? "" : "dugme-ikincil"}`} onClick={ac} data-saha-duzenle={i + 1}>
                <Pencil size={14} /> {t(muhabirYaniti ? "sahaGuncelle" : "duzenle")}
              </button>
            )}
            {isteyebilir && (
              <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={islemAc} data-saha-islem={i + 1}>
                <MoreHorizontal size={14} /> {t("sahaIslemler")}
              </button>
            )}
          </span>
        )}
      </div>
      {p.ret && (
        <NotKutu ton="uyari">
          <span className="saha-istek-kim">{t("sahaIstekKim", { kisi: kim(p.ret.kisiId), zaman: tarihYaz(p.ret.zaman.slice(0, 10), dil, "kisa") })}</span>{" "}
          {t("sahaReddedildi")}
          {p.ret.gerekce && (
            <>
              {" · "}
              <span dir="auto" data-saha-ret-gerekce>
                {p.ret.gerekce}
              </span>
            </>
          )}
        </NotKutu>
      )}
      {p.istek && (
        <NotKutu ton="uyari">
          <span className="saha-istek-kim">{t("sahaIstekKim", { kisi: kim(p.istek.kisiId), zaman: tarihYaz(p.istek.zaman.slice(0, 10), dil, "kisa") })}</span>{" "}
          <span dir="auto" data-saha-istek-not>
            {p.istek.not}
          </span>
        </NotKutu>
      )}
      {!!p.notlar?.length && (
        <ul className="saha-notlar" aria-label={t("sahaNotlar")} data-saha-notlar>
          {p.notlar.map((n, j) => (
            <li key={j}>
              <span className="saha-istek-kim">{t("sahaIstekKim", { kisi: kim(n.kisiId), zaman: tarihYaz(n.zaman.slice(0, 10), dil, "kisa") })}</span>{" "}
              <span dir="auto">{n.metin}</span>
            </li>
          ))}
        </ul>
      )}
      {duzen && (
        <div className="saha-paketi-govde" data-saha-duzen={i + 1}>
          <PaketSecimleri {...sahaPaketTuru({ ...p, ...duzen }, o!)} programId={sahaProgrami({ ...p, ...duzen }, o!)} degistir={(x) => setDuzen({ ...duzen, ...x })} />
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
 * Saha paketinin işlemleri tek pencerede (Stok'un paket satırı ve öneri sayfası; kullanıcı: üstte kabul ve ret,
 * masa ve türü planlamacı da belirlesin, muhabirden güncelleme istemek zorunlu değil, altta). Basılı karara
 * yeniden basınca geri alınır. Ret gerekçesi isteğe bağlı olduğu için ayrı onay düğmesiyle; kabul hemen.
 */
type SahaIslemi = "istek" | "not";
export function SahaPaketPenceresi({ oneriId, sira, kapat }: { oneriId: string; sira: number; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const o = oneriBul(v, oneriId);
  const p = o?.saha?.paketler[sira];
  const [islem, setIslem] = useState<SahaIslemi>("istek");
  const [metin, setMetin] = useState("");
  const [ret, setRet] = useState<string | null>(null);
  if (!o || !p || !ben) return null;
  const is = p.paketId ? v.paketler.find((x) => x.id === p.paketId && x.durum !== "iptal") : undefined;
  // İşi başlamış paketin kararı ve masası buradan değişmez; iş paketin sayfasından yürür.
  const basladi = !!is && !paketPlandanKaldirilir(is);
  const kaydedildi = (b: boolean) => b || (bildir(t("sahaKaydedilemedi")), false);
  const gonder = () => kaydedildi(islem === "istek" ? sahaGuncellemeIste(ben, o.id, [sira], metin) : sahaPaketNotuEkle(ben, o.id, sira, metin)) && kapat();
  const kabul = () => (setRet(null), kaydedildi(p.onay ? sahaPaketiKabulGeriAl(ben, o.id, sira) : sahaPaketiKabul(ben, o.id, sira)));
  const reddet = () => (p.ret ? kaydedildi(sahaPaketiRetGeriAl(ben, o.id, sira)) : setRet(ret === null ? "" : null));
  const SEKMELER: [SahaIslemi, Anahtar][] = [
    ["istek", "sahaGuncellemeIste"],
    ["not", "sahaNotIlet"],
  ];
  return (
    <Pencere baslik={`${t("sahaPaketNo", { n: sira + 1 })} · ${t("sahaIslemler")}`} kapat={kapat}>
      <div className="saha-istek-formu" data-saha-paket-penceresi>
        <Icerik blok>{p.sonra ? p.aciklama : p.strap}</Icerik>
        <div className="saha-karar" role="group">
          <button type="button" className={`dugme ${p.onay ? "saha-karar-kabul" : "dugme-ikincil"}`} aria-pressed={!!p.onay} disabled={basladi} onClick={kabul} data-saha-kabul>
            <CircleCheck size={16} /> {t(p.onay ? "sahaKabulEdildi" : "sahaKabul")}
          </button>
          <button type="button" className={`dugme ${p.ret ? "saha-karar-ret" : "dugme-ikincil"}`} aria-pressed={!!p.ret} aria-expanded={p.ret ? undefined : ret !== null} disabled={basladi} onClick={reddet} data-saha-ret-ac>
            <X size={16} /> {t(p.ret ? "sahaReddedildi" : "sahaReddet")}
          </button>
        </div>
        {p.ret?.gerekce && <span dir="auto">{p.ret.gerekce}</span>}
        {/* Kabul edilen paketin açılmış işi (saha görevi kesinleşince). */}
        {is && (
          <a href={`#/paketler/${is.id}`} data-saha-isi={is.id}>
            {is.kod}
          </a>
        )}
        {ret !== null && !p.ret && (
          <div className="saha-istek-formu" data-saha-ret-formu>
            <textarea dir="auto" rows={2} value={ret} onChange={(e) => setRet(e.target.value)} aria-label={t("sahaRetGerekce")} placeholder={t("sahaRetGerekce")} data-saha-ret-metin autoFocus />
            <div className="satir-dugmeler">
              <button type="button" className="dugme" onClick={() => kaydedildi(sahaPaketiReddet(ben, o.id, sira, ret)) && setRet(null)} data-saha-ret-gonder>
                <X size={16} /> {t("sahaReddet")}
              </button>
              <button type="button" className="dugme dugme-sade" onClick={() => setRet(null)}>
                {t("sahaVazgec")}
              </button>
            </div>
          </div>
        )}
        {/* Stok'tan da değişsin: seçim hemen kaydedilir. */}
        {!basladi && sahaPaketiDuzenleyebilir(ben, o, sira, v) && <PaketSecimleri {...sahaPaketTuru(p, o)} programId={sahaProgrami(p, o)} degistir={(x) => kaydedildi(sahaPaketiKaydet(ben, o.id, sira, x))} />}
        {!p.ret && (
          <section className="saha-istek-formu saha-muhabire" data-saha-muhabire>
            <b>{t("sahaMuhabire")}</b>
            <div className="saha-islem-sekmeleri" role="tablist">
              {SEKMELER.map(([k, a]) => (
                <button key={k} type="button" role="tab" aria-selected={islem === k} className={`dugme dugme-kucuk ${islem === k ? "" : "dugme-ikincil"}`} onClick={() => setIslem(k)} data-saha-islem-sec={k}>
                  {t(a)}
                </button>
              ))}
            </div>
            {islem === "istek" && p.istek ? (
              <>
                <NotKutu ton="uyari">
                  <span dir="auto">{p.istek.not}</span>
                </NotKutu>
                <div className="satir-dugmeler">
                  <button type="button" className="dugme dugme-sade" onClick={() => kaydedildi(sahaGuncellemeIstegiGeriAl(ben, o.id, sira)) && kapat()} data-saha-istek-geri>
                    <Undo2 size={16} /> {t("sahaIstegiGeriAl")}
                  </button>
                </div>
              </>
            ) : (
              <>
                <textarea dir="auto" rows={3} value={metin} onChange={(e) => setMetin(e.target.value)} aria-label={t(islem === "istek" ? "sahaIstekNotu" : "sahaNotMetni")} placeholder={t(islem === "istek" ? "sahaIstekNotu" : "sahaNotMetni")} data-saha-islem-metin />
                <div className="satir-dugmeler">
                  <button type="button" className="dugme" disabled={!metin.trim()} onClick={gonder} data-saha-islem-gonder>
                    <Send size={16} /> {t("gonder")}
                  </button>
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </Pencere>
  );
}

/* Paketin masası ve türü yazıyla; önerisi bilinmiyorsa (formun özeti) yalnız seçilenler. */
export function SahaPaketTuru({ p, o }: { p: SahaPaketi; o?: Pick<Oneri, "tur" | "bicim"> }) {
  const { t } = useDil();
  const s = o ? sahaPaketTuru(p, o) : p;
  const l = [s.tur && t(TUR_ADI[s.tur]), s.bicim && t(BICIM_ADI(s.bicim))].filter(Boolean);
  return l.length ? (
    <span className="saha-paketi-tur" data-saha-paket-tur>
      {l.join(" · ")}
    </span>
  ) : null;
}

/* Paketin durumu: kararı (kabul ya da ret) ve muhabirden beklenen ya da gelen güncelleme. */
export function SahaIstekRozeti({ p }: { p: SahaPaketi | undefined }) {
  const { t, dil } = useDil();
  if (p?.ret)
    return (
      <span className="saha-rozet" data-saha-ret-rozet>
        <Rozet ton="kotu">{t("sahaReddedildi")}</Rozet>
      </span>
    );
  return (
    <>
      {p?.onay && (
        <span className="saha-rozet" data-saha-onay-rozet>
          <Rozet ton="iyi">{t("sahaKabulEdildi")}</Rozet>
        </span>
      )}
      {p?.istek ? (
        <span className="saha-rozet" data-saha-istek-rozet>
          <Rozet ton="uyari">{t("sahaIstekBekliyor")}</Rozet>
        </span>
      ) : p?.guncelleme ? (
        <span className="saha-rozet" data-saha-guncellendi>
          <Rozet ton="iyi">{t("sahaGuncellendi", { zaman: tarihYaz(p.guncelleme.zaman.slice(0, 10), dil, "kisa") })}</Rozet>
        </span>
      ) : null}
    </>
  );
}

/* Saha paketinin etiketi (kullanıcı: bu paketler için saha görevi etiketi olsun): Stok satırı ve kartı, muhabirin listesi. */
export function SahaEtiketi() {
  const { t } = useDil();
  return (
    <span className="saha-etiket" data-saha-etiket>
      <MapPin size={12} aria-hidden="true" /> {t("sahaPaketEtiketi")}
    </span>
  );
}
