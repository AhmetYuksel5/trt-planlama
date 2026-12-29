import { KeyRound, Loader2, MessageCircle, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Kart, Rozet, bildir } from "../bilesenler/Parcalar";
import { gecenSure, useDil, type Anahtar } from "../dil";
import { GERCEK } from "../kip";
import { kimlik, useVeri } from "../veri";
import { useWaDurum, waAyarOku, waAyarYaz, waBotHesabiOlustur, waNumaralariEsitle } from "../waVeri";
import { nabizUyarisi, videoAdresiGecerli, type GrupKapsami, type WaAyar, type WaHat, type WaNabiz } from "../whatsapp";

/*
 * Ayarlar › WhatsApp (yalnız tam yönetici; kural da ayar/whatsapp'ı yalnız ona yazdırıyor). Bot hesabı,
 * izlenecek gruplar ve kapsamı, ham kaydın süresi. Grup listesi botun durum belgesinden (botun gördüğü
 * gruplar); seçilmemiş grup hiç kaydedilmez (kullanıcı: kişisel gruplar sisteme girmesin). Kayıtlı
 * numaraların özetleri bölüm açılınca eşitlenir: bot ham numara görmeden "kayıtlı mı" bakar.
 */
const SURELER = [7, 14, 30, 60, 90];
const DURUM_ADI: Record<string, Anahtar> = { bagli: "waBagli", calismiyor: "waUyariCalismiyor", kopuk: "waUyariKopuk", eslestir: "waUyariEslestir", canliYok: "waUyariCanliYok" };

export function WhatsAppAyari() {
  const { t } = useDil();
  const v = useVeri();
  const durum = useWaDurum();
  const [ayar, setAyar] = useState<WaAyar | null>(null);
  const [yeniHesap, setYeniHesap] = useState<{ eposta: string; sifre: string } | null>(null);
  const [mesgul, setMesgul] = useState(false);
  const [yeniHat, setYeniHat] = useState("");
  const [adres, setAdres] = useState<string | null>(null);

  useEffect(() => {
    let iptal = false;
    void waAyarOku().then(async (a) => {
      if (iptal) return;
      setAyar(a);
      const n = await waNumaralariEsitle(v.kisiler, a).catch(() => null);
      if (n && !iptal) setAyar({ ...a, numaralar: n });
    });
    return () => {
      iptal = true;
    };
    // Kişiler değişince yeniden eşitlenir.
  }, [v.kisiler]);

  if (!ayar)
    return (
      <Kart baslik={t("waAyarBaslik")} ikon={<MessageCircle size={18} />}>
        <Loader2 size={18} className="donen" />
      </Kart>
    );

  const yaz = async (a: Partial<WaAyar>) => {
    const yeni = { ...ayar, ...a };
    setAyar(yeni);
    await waAyarYaz(a).then(
      () => bildir(t("bKaydedildi")),
      () => bildir(t("waKaydedilemedi")),
    );
  };
  const grupYaz = (id: string, g: { izle?: boolean; kapsam?: GrupKapsami }) => {
    const eski = ayar.gruplar[id] ?? { izle: false, kapsam: "herkes" as const };
    void yaz({ gruplar: { ...ayar.gruplar, [id]: { ...eski, ...g } } });
  };
  // Muhabir hatları: ad ve izlenen gruplardan seçim; hat silinince gruplar izlenmeye devam eder.
  const hatlar = ayar.hatlar ?? [];
  const hatYaz = (l: WaHat[]) => void yaz({ hatlar: l });
  const hatEkle = () => {
    const ad = yeniHat.trim();
    if (!ad) return;
    hatYaz([...hatlar, { id: kimlik("h"), ad, gruplar: [] }]);
    setYeniHat("");
  };
  const hatDegistir = (id: string, d: Partial<WaHat>) => hatYaz(hatlar.map((h) => (h.id === id ? { ...h, ...d } : h)));
  const hatGrubu = (h: WaHat, g: string, var_: boolean) => hatDegistir(h.id, { gruplar: var_ ? [...h.gruplar, g] : h.gruplar.filter((x) => x !== g) });
  const hesapOlustur = async () => {
    if (ayar.botUid && !confirm(t("waBotYenileOnay"))) return;
    setMesgul(true);
    try {
      const h = await waBotHesabiOlustur();
      setYeniHesap(h);
      setAyar(await waAyarOku());
    } catch {
      bildir(t("waKaydedilemedi"));
    } finally {
      setMesgul(false);
    }
  };

  const uyari = durum === undefined ? null : nabizUyarisi(durum?.nabiz);
  const gruplar = durum?.gruplar ?? [];
  return (
    <Kart baslik={t("waAyarBaslik")} ikon={<MessageCircle size={18} />}>
      <div className="form" data-wa-ayar>
        <div className="satir wa-ayar-durum" data-wa-durum={uyari ?? "bagli"}>
          <Rozet ton={uyari ? "uyari" : "iyi"}>{t(DURUM_ADI[uyari ?? "bagli"])}</Rozet>
          {durum?.nabiz && (
            <small className="soluk">
              {t("waSonNabiz", { t: gecenSure(durum.nabiz.ts) })}
              {durum.nabiz.sonCanli && ` · ${t("waSonCanli", { t: gecenSure(durum.nabiz.sonCanli) })}`}
              {/* Botun sürümü: Mac'teki ya da Windows'taki güncellemenin geçtiği buradan görülür. */}
              {durum.nabiz.surum && ` · ${t("waSurum", { s: durum.nabiz.surum })}`}
            </small>
          )}
        </div>

        <div>
          <div className="alan-etiket">{t("waBotHesabi")}</div>
          {!GERCEK ? (
            <p className="sonuk-yazi">{t("yzDemoda")}</p>
          ) : (
            <div className="dugmeler">
              {ayar.botUid && <Rozet ton="iyi">{t("waBotTanimli")}</Rozet>}
              <button type="button" className="dugme dugme-ikincil" onClick={() => void hesapOlustur()} disabled={mesgul} data-wa-bot-olustur>
                <KeyRound size={16} /> {t(ayar.botUid ? "waBotYenile" : "waBotOlustur")}
              </button>
            </div>
          )}
          {yeniHesap && (
            <div className="wa-hesap" data-wa-yeni-hesap>
              <code dir="ltr">{yeniHesap.eposta}</code>
              <code dir="ltr">{yeniHesap.sifre}</code>
              <small className="soluk">{t("waSifreBirKez")}</small>
            </div>
          )}
        </div>

        <div>
          <div className="alan-etiket">{t("waGruplar")}</div>
          {gruplar.length === 0 ? (
            <p className="sonuk-yazi">{t("waGrupYok")}</p>
          ) : (
            <ul className="liste wa-gruplar">
              {gruplar.map((g) => {
                const a = ayar.gruplar[g.id];
                return (
                  <li key={g.id} className="wa-grup-satiri" data-wa-grup={g.id}>
                    <label className="onay">
                      <input type="checkbox" checked={!!a?.izle} onChange={(e) => grupYaz(g.id, { izle: e.target.checked })} data-wa-izle={g.id} />
                      <bdi>{g.ad}</bdi>
                      {g.uye !== undefined && <small className="soluk"> · {t("waUye", { n: g.uye })}</small>}
                    </label>
                    {a?.izle && (
                      <select className="girdi" value={a.kapsam} onChange={(e) => grupYaz(g.id, { kapsam: e.target.value as GrupKapsami })} aria-label={t("waKapsam")} data-wa-kapsam={g.id}>
                        <option value="herkes">{t("waKapsamHerkes")}</option>
                        <option value="kayitli">{t("waKapsamKayitli")}</option>
                      </select>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div data-wa-hat-ayar>
          <div className="alan-etiket">{t("waHatlar")}</div>
          <ul className="liste wa-hat-listesi">
            {hatlar.map((h) => (
              <li key={h.id} className="wa-hat-ayari" data-wa-hat-ayari={h.id}>
                <div className="satir">
                  <input
                    className="girdi"
                    defaultValue={h.ad}
                    aria-label={t("waHatAdi")}
                    onBlur={(e) => {
                      const ad = e.target.value.trim();
                      if (ad && ad !== h.ad) hatDegistir(h.id, { ad });
                    }}
                    data-wa-hat-adi={h.id}
                  />
                  <button type="button" className="dugme dugme-ikon" aria-label={t("waHatSil")} onClick={() => confirm(t("waHatSilOnay")) && hatYaz(hatlar.filter((x) => x.id !== h.id))} data-wa-hat-sil={h.id}>
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="cipler">
                  {gruplar
                    .filter((g) => ayar.gruplar[g.id]?.izle)
                    .map((g) => (
                      <label key={g.id} className="onay cip">
                        <input type="checkbox" checked={h.gruplar.includes(g.id)} onChange={(e) => hatGrubu(h, g.id, e.target.checked)} data-wa-hat-grup={`${h.id}|${g.id}`} />
                        <bdi>{g.ad}</bdi>
                      </label>
                    ))}
                </div>
              </li>
            ))}
          </ul>
          <form
            className="satir"
            onSubmit={(e) => {
              e.preventDefault();
              hatEkle();
            }}
          >
            <input className="girdi" value={yeniHat} onChange={(e) => setYeniHat(e.target.value)} placeholder={t("waHatAdi")} aria-label={t("waHatAdi")} data-wa-yeni-hat />
            <button type="submit" className="dugme dugme-ikincil" disabled={!yeniHat.trim()} data-wa-hat-ekle>
              <Plus size={16} /> {t("waHatEkle")}
            </button>
          </form>
        </div>

        <div data-wa-video-ayar>
          <label>
            {t("waVideoAdres")}
            <input dir="ltr" value={adres ?? ayar.videoAdresi ?? ""} onChange={(e) => setAdres(e.target.value)} placeholder="https://script.google.com/…/exec" data-wa-video-adres />
          </label>
          <div className="dugmeler ara-ust-2">
            <button
              type="button"
              className="dugme dugme-ikincil"
              disabled={adres === null || adres.trim() === (ayar.videoAdresi ?? "")}
              onClick={() => {
                const a = (adres ?? "").trim();
                if (a && !videoAdresiGecerli(a)) return bildir(t("grAdresHatali"));
                void yaz({ videoAdresi: a });
                setAdres(null);
              }}
              data-wa-video-kaydet
            >
              {t("kaydet")}
            </button>
            {ayar.videoAdresi && <VideoDurumu n={durum?.nabiz} />}
          </div>
        </div>

        <label>
          {t("waSaklama")}
          <select className="girdi" value={ayar.saklamaGun} onChange={(e) => void yaz({ saklamaGun: Number(e.target.value) })} data-wa-saklama>
            {SURELER.map((n) => (
              <option key={n} value={n}>
                {t("waGun", { n })}
              </option>
            ))}
          </select>
        </label>
        <small className="soluk" data-wa-numara-sayisi={ayar.numaralar.length}>
          {t("waNumaralar", { n: ayar.numaralar.length })}
        </small>
      </div>
    </Kart>
  );
}

/* Botun son yüklemesi: kurulumda "geliyor mu" diye bilgisayara bakılmasın. */
function VideoDurumu({ n }: { n?: WaNabiz }) {
  const { t } = useDil();
  const x = n?.video;
  const hata = !!x?.hata;
  const yazi = !x?.acik ? t("waVideoBekle") : x.hata === "paylasim" ? t("waVideoPaylasim") : hata ? t("waVideoHata", { h: x.hata! }) : x.son ? t("waVideoSon", { t: gecenSure(x.son) }) : t("waVideoAcik");
  return (
    <small className={hata ? "uyari-yazi" : "soluk"} data-wa-video-durum>
      {yazi}
      {!!x?.bekleyen && ` · ${t("waVideoSirada", { n: x.bekleyen })}`}
    </small>
  );
}
