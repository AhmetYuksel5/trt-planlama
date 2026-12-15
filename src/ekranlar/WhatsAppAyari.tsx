import { KeyRound, Loader2, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Kart, Rozet, bildir } from "../bilesenler/Parcalar";
import { gecenSure, useDil, type Anahtar } from "../dil";
import { GERCEK } from "../kip";
import { useVeri } from "../veri";
import { useWaDurum, waAyarOku, waAyarYaz, waBotHesabiOlustur, waNumaralariEsitle } from "../waVeri";
import { nabizUyarisi, type GrupKapsami, type WaAyar } from "../whatsapp";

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
