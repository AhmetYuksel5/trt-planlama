import { ciktiDili } from "../ornekDili";
import { muhabirEkraniMi } from "../yapi";
import { TarihGirdisi } from "../bilesenler/TarihSaat";
import { useEsitYazis } from "../bilesenler/esitYazis";
import { Binoculars, Plus } from "lucide-react";
import { Suspense, lazy, useState } from "react";
import { Bos, Icerik, Kart, bildir, icerikAlani } from "../bilesenler/Parcalar";
import { tarihYaz } from "../dil";
import { metin, useDil } from "../dil";
import { takipKaydet, takipOneriyeCevir } from "../eylemler";
import { BICIM_ADI, TAKIP_TUR_ADI } from "../etiketler";
import { bugun, gunEkle } from "../tarih";
import { BICIMLER, TAKIP_TURLERI, useVeri, type Bicim, type Durum, type Hareket, type Kisi, type NextDayPlan, type Oneri, type TakipTuru } from "../veri";
import { botTakibi, oneriArsivde, oneriSonGunu, takibinOnerisi } from "../oneriPlanlari";
import { git } from "../yol";
import { OneriKarti } from "./oneri/OneriKarti";
import PlanaEkle from "./oneri/PlanaEkle";
import { oneriGorebilir, planIcerikDuzenler, sayfaGorebilir, takipEkleyebilir, yapabilir } from "../yetki";
import { SayfaBasi } from "./ana/Planlama";

/**
 * Takipler (`#/takipler`): muhabirin izlediği güncel konular. Takip
 * önerinin aşaması (durum "takip"): muhabir "Yeni takip"le açar, öneri
 * ayrıntısında gelişme satırı ekler; Planlama ve Yönetim bütün muhabirlerinkini
 * görür, plan ekranından plana alır. Eski düzenin ayrı takip kayıtları
 * açılışta takip önerisine çevriliyor (gecis.ts).
 */

const TUR_ADI = TAKIP_TUR_ADI;
// WhatsApp verisi yalnız sekme açılınca yüklensin.
const WhatsAppSayfasi = lazy(() => import("./WhatsAppSayfasi"));

/*
 * Muhabir hatları sekmesi (kullanıcı: WhatsApp bölümünü kaldır, Muhabir takipleri'ne "Muhabir hatları" seçeneği
 * ekle): WhatsApp sayfası gömülü, `#/takipler/hatlar/<hat>`; görebilen WhatsApp iznindekiler (yetki.ts).
 */
export default function Takipler({ ben, sekme, hatId }: { ben: Kisi; sekme?: string; hatId?: string }) {
  const { t } = useDil();
  const muhabir = muhabirEkraniMi(ben);
  const [form, setForm] = useState(false);
  const v = useVeri();
  // İç muhabir bütün önerileri okuyabildiği için başkalarınınki de çıkıyordu (kullanıcı: yalnız kendi takipleri).
  const oneriler = takipOnerileri(ben, v).filter((o) => !muhabir || o.muhabirId === ben.id);
  const hatGorur = !muhabir && sayfaGorebilir(ben, "whatsapp");
  const hatlarda = hatGorur && sekme === "hatlar";
  const sekmeler = hatGorur && (
    <nav className="sekmeler takip-sekmeleri" aria-label={t("mMuhabirTakipleri")} data-takip-sekmeleri>
      <a href="#/takipler" className={hatlarda ? "" : "acik"} aria-current={hatlarda ? undefined : "page"} data-takip-sekme="takipler">
        {t("mMuhabirTakipleri")} <em>{oneriler.length}</em>
      </a>
      <a href="#/takipler/hatlar" className={hatlarda ? "acik" : ""} aria-current={hatlarda ? "page" : undefined} data-takip-sekme="hatlar">
        {t("waHatlar")}
      </a>
    </nav>
  );
  if (hatlarda)
    return (
      <>
        <SayfaBasi ikon={<Binoculars size={26} />} baslik={t("mMuhabirTakipleri")} />
        {sekmeler}
        <Suspense fallback={null}>
          <WhatsAppSayfasi ben={ben} gomulu taban="#/takipler/hatlar" hatId={hatId} />
        </Suspense>
      </>
    );
  return (
    <>
      <SayfaBasi
        ikon={<Binoculars size={26} />}
        baslik={t(muhabir ? "mTakiplerim" : "mMuhabirTakipleri")}
        sagUc={
          takipEkleyebilir(ben) && (
            <button type="button" className="dugme" onClick={() => setForm(true)} data-takip-ekle>
              <Plus size={16} /> {t("mtEkle")}
            </button>
          )
        }
      />
      {sekmeler}
      {form && <TakipFormu ben={ben} kapat={() => setForm(false)} />}
      {muhabir && <PlandaEklendiklerim ben={ben} />}
      <Kart baslik={t(muhabir ? "mTakiplerim" : "mMuhabirTakipleri")} ek={String(oneriler.length)}>
        {oneriler.length ? <TakipOnerileri ben={ben} liste={oneriler} /> : <Bos metin={t("mtYok")} />}
      </Kart>
    </>
  );
}

function TakipFormu({ ben, kapat }: { ben: Kisi; kapat: () => void }) {
  const { t } = useDil();
  const [f, setF] = useState({ konu: "", aciklama: "", tur: "olay" as TakipTuru, tarih: "" });
  const { bekliyor, calistir } = useEsitYazis();
  // Form yalnız yazılınca kapanır; kayıt eşitlenmemişse eşitlenince yazılır (esitYazis.ts).
  const kaydet = () => {
    if (!confirm(t("eminMisin"))) return;
    calistir(() => {
      if (!takipKaydet(ben, f)) return;
      bildir(t("mtKaydedildi"));
      kapat();
    });
  };
  return (
    <Kart baslik={t("mtEkle")}>
      <div className="form" data-takip-formu>
        <div className="satir">
          <label>
            {t("mtTur")}
            <select value={f.tur} onChange={(e) => setF({ ...f, tur: e.target.value as TakipTuru })} data-takip-tur>
              {TAKIP_TURLERI.map((x) => (
                <option key={x} value={x}>
                  {t(TUR_ADI[x])}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("mtTarih")} <span className="ipucu">{t("varsa")}</span>
            <TarihGirdisi value={f.tarih} min={bugun()} onChange={(e) => setF({ ...f, tarih: e.target.value })} data-takip-tarih />
          </label>
        </div>
        <label>
          {t("mtKonu")}
          <input {...icerikAlani} value={f.konu} onChange={(e) => setF({ ...f, konu: e.target.value })} placeholder={metin("mtKonuIpucu", ciktiDili())} data-takip-konu />
        </label>
        <label>
          {t("mtAciklama")} <span className="ipucu">{t("varsa")}</span>
          <textarea {...icerikAlani} value={f.aciklama} onChange={(e) => setF({ ...f, aciklama: e.target.value })} data-takip-aciklama />
        </label>
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
            {t("iptal")}
          </button>
          <button type="button" className="dugme" disabled={!f.konu.trim() || bekliyor} onClick={kaydet} data-takip-kaydet>
            {bekliyor ? t("esitleninceYazilacak") : t("kaydet")}
          </button>
        </div>
      </div>
    </Kart>
  );
}

/* Takip aşamasındaki öneriler; öneriye dönüşmüş takip (ikinci kart olurdu) listede yok. */
export const takipOnerileri = (ben: Kisi, d: Durum) =>
  d.oneriler.filter((o) => o.durum === "takip" && !botTakibi(o) && oneriGorebilir(ben, o) && !oneriArsivde(o, bugun()) && !takibinOnerisi(d, o)).sort((a, b) => oneriSonGunu(b).localeCompare(oneriSonGunu(a)) || b.zaman.localeCompare(a.zaman));

/** Takip önerilerinin kartları; plan verilince planlamacı takibi oradan plana alır. */
function TakipOnerileri({ ben, liste, plan }: { ben: Kisi; liste: Oneri[]; plan?: NextDayPlan }) {
  const { t } = useDil();
  const v = useVeri();
  const [ekle, setEkle] = useState<string | null>(null);
  const ekler = !!plan && yapabilir(ben, "oneriDegerlendir") && planIcerikDuzenler(ben, plan);
  const [cevir, setCevir] = useState<string | null>(null);
  return (
    <div className="oneri-kartlari" data-takip-onerileri>
      {liste.map((o) => (
        <div key={o.id}>
          <OneriKarti
            oneri={o}
            d={v}
            ac={() => git(`oneriler/${o.id}`)}
            eylemler={
              ekler ? (
                <button type="button" className="dugme dugme-iyi dugme-kucuk" onClick={() => setEkle(ekle === o.id ? null : o.id)} data-takip-plana-ekle={o.id}>
                  {t("planaEkle")}
                </button>
              ) : (
                o.muhabirId === ben.id && (
                  <button type="button" className="dugme dugme-kucuk" onClick={() => setCevir(cevir === o.id ? null : o.id)} data-takip-oneriye={o.id}>
                    {t("mtOneriyeCevir")}
                  </button>
                )
              )
            }
          />
          {ekle === o.id && plan && <PlanaEkle ben={ben} oneri={o} planId={plan.id} kapat={() => setEkle(null)} />}
          {cevir === o.id && <OneriyeCevirFormu ben={ben} oneri={o} kapat={() => setCevir(null)} />}
        </div>
      ))}
    </div>
  );
}

/*
 * Plan ekranında takipler gelen önerilerden ayrı pencerede: yalnız gelişme
 * bildiren takip öneri listesini kalabalıklaştırmasın.
 */
export function PlanTakipleri({ ben, plan }: { ben: Kisi; plan?: NextDayPlan }) {
  const { t } = useDil();
  const v = useVeri();
  const oneriler = takipOnerileri(ben, v);
  return oneriler.length ? <TakipOnerileri ben={ben} liste={oneriler} plan={plan} /> : <Bos metin={t("mtYok")} />;
}

/** Muhabirin profilinde açık takipleri: Planlama muhabire bakarken neyi izlediğini de görsün. */
export function ProfilTakipleri({ ben, kisi }: { ben: Kisi; kisi: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const oneriler = takipOnerileri(ben, v).filter((o) => o.muhabirId === kisi.id);
  if (!oneriler.length || ben.id === kisi.id) return null;
  return (
    <Kart baslik={t("mMuhabirTakipleri")} ek={String(oneriler.length)}>
      <div data-profil-takipleri>
        <TakipOnerileri ben={ben} liste={oneriler} />
      </div>
    </Kart>
  );
}

/* Muhabir takibini öneriye çeviriyor: muhabirin önerisinde strap, haber türü ve gün zorunlu. */
function OneriyeCevirFormu({ ben, oneri: o, kapat }: { ben: Kisi; oneri: Oneri; kapat: () => void }) {
  const { t } = useDil();
  const [f, setF] = useState({ paketBasligi: "", bicim: "pkg" as Bicim, hedefTarih: o.hedefTarih && o.hedefTarih >= bugun() ? o.hedefTarih : gunEkle(bugun(), 1) });
  const gonder = () => {
    if (!confirm(t("eminMisin"))) return;
    if (takipOneriyeCevir(ben, o.id, f)) {
      bildir(t("bOneriGonderildi"));
      kapat();
    }
  };
  return (
    <div className="form form-kutu" data-oneriye-cevir={o.id}>
      <label>
        {t("onerilenPaketBasligi")}
        <input {...icerikAlani} value={f.paketBasligi} onChange={(e) => setF({ ...f, paketBasligi: e.target.value })} placeholder={metin("mtKonuIpucu", ciktiDili())} data-cevir-strap />
      </label>
      <div className="satir">
        <label>
          {t("haberTuru")}
          <select value={f.bicim} onChange={(e) => setF({ ...f, bicim: e.target.value as Bicim })} data-cevir-bicim>
            {BICIMLER.map((b) => (
              <option key={b} value={b}>
                {t(BICIM_ADI(b))}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("gun")}
          <TarihGirdisi value={f.hedefTarih} min={bugun()} onChange={(e) => setF({ ...f, hedefTarih: e.target.value })} data-cevir-gun />
        </label>
      </div>
      <div className="form-alt">
        <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
          {t("iptal")}
        </button>
        <button type="button" className="dugme" disabled={!f.paketBasligi.trim() || !f.hedefTarih} onClick={gonder} data-cevir-gonder>
          {t("oneriGonder")}
        </button>
      </div>
    </div>
  );
}

/*
 * Onaylanan planda muhabirin eklendiği başlıklar ve planlamacının notu.
 * Muhabir planı okuyamıyor; bilgi ona yazılan hareketin içinde. Geçmiş
 * günlerin planı burada kalmaz; aynı başlığa iki kez yazıldıysa (not
 * değişti) yalnız sonuncusu.
 */
function PlandaEklendiklerim({ ben }: { ben: Kisi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  // Kayıt eklenişinden 7 gün sonra listeden kendiliğinden düşer (kurumun isteği);
  // hareket kaydı yerinde kalır, yalnız muhabirin listesi sadeleşir.
  const sinir = gunEkle(bugun(), -7);
  const son = new Map<string, Hareket>();
  for (const h of v.hareketler)
    if (h.tip === "planaMuhabirEklendi" && h.veri?.kime === ben.id && h.zaman.slice(0, 10) > sinir) {
      const a = `${h.planId}|${h.veri?.pb}`;
      const e = son.get(a);
      if (!e || e.zaman < h.zaman) son.set(a, h);
    }
  const liste = [...son.values()].sort((a, b) => b.zaman.localeCompare(a.zaman));
  if (!liste.length) return null;
  return (
    <Kart baslik={t("mtPlandakiler")} ek={String(liste.length)}>
      {liste.map((h) => (
        <div key={h.id} className="kayit" data-plana-eklendin>
          {/* Gelişmeye bağlıysa yalnız onun metni; başlığın adı bağsız eklenende. */}
          {h.veri?.metin ? (
            <>
              <b>{t("mtPlandaGelismen", { tarih: tarihYaz(h.veri?.tarih ?? "", dil, "kisa") })}</b>
              {h.veri.metin.split("\n\n").map((x, i) => (
                <Icerik key={i} blok>
                  {x}
                </Icerik>
              ))}
            </>
          ) : (
          <b>{t("mtPlanaEklendin", { tarih: tarihYaz(h.veri?.tarih ?? "", dil, "kisa"), baslik: `\u2068${h.veri?.baslik ?? ""}\u2069` })}</b>
          )}
          {h.veri?.not && <p dir="auto">{h.veri.not}</p>}
        </div>
      ))}
    </Kart>
  );
}
