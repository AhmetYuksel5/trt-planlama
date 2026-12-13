import { Tv } from "lucide-react";
import { Icerik } from "../bilesenler/Parcalar";
import { metin, useDil, type Anahtar } from "../dil";
import { paketYeri } from "../etiketler";
import { ciktiDili } from "../ornekDili";
import { ozelGunPlani, ozelGunProgrami, ozelNafizeleri } from "../ozel";
import { useBen } from "../oturum";
import { ozelIcerikMi, useVeri, type NextDayPlan } from "../veri";
import { BelgeSatiri, SatirSeridi } from "./belge/Parcalar";
import { IkonDugme } from "./nextday/Bolumler";
import { NafizeBilgileri, nafizeBasligi } from "./nextday/Nafize";
import { CanliSonucDugmeleri } from "./nextday/SatirIslemleri";
import { BOS, OzelNafizeKaydi, OzelScheduleSatirlari } from "./OzelCikti";
import { ozelEkipMuhabirleri, ozelEkipSatirlari, ozelMuhabirSatiri } from "./OzelEkip";

/*
 * Next Day'de özel yayının başlığı (kullanıcı: aktif özel yayın Weekly'de görünüyor ama Next Day'e yalnız
 * canlı olarak geliyordu). Başlık `<plan>-oz-<yayın>` (eylemler.ts → ozelBasliklariEsitle); altında
 * Weekly'nin gün bölümündeki gibi "ŞEHİR / günün planı" ve ekip, kaydı kopyalanmadan özel yayından
 * okunur: yayında yapılan düzeltme plana hemen yansır. İçerikler planın kendi kaydı. Nafizeler özel yayın
 * planındaki biçimde (kullanıcı; `OzelNafizeKaydi`), başlığın LIVE satırında canlı biçiminde değil.
 */
const c = (k: Anahtar) => metin(k, ciktiDili());

export const ozelBasligininYayini = (v: ReturnType<typeof useVeri>, plan: Pick<NextDayPlan, "id">, pbId: string) => {
  const on = `${plan.id}-oz-`;
  return pbId.startsWith(on) ? v.ozel.find((o) => o.id === pbId.slice(on.length)) : undefined;
};

export function OzelGunOzeti({ plan, pbId, klasik, duzen }: { plan: Pick<NextDayPlan, "id" | "tarih">; pbId: string; klasik?: boolean; duzen?: boolean }) {
  const v = useVeri();
  const ben = useBen();
  const { t } = useDil();
  const o = ozelBasligininYayini(v, plan, pbId);
  if (!o) return null;
  const tarih = plan.tarih;
  const nafizeler = ozelNafizeleri(v, o.id)
    .filter((x) => x.tarih === tarih)
    .sort((a, b) => (a.saatGmt || "99").localeCompare(b.saatGmt || "99"));
  const paketler = v.paketler.filter((p) => p.ozelId === o.id && ozelIcerikMi(p) && p.durum !== "iptal" && p.yayinGunu === tarih);
  const satirlar = ozelGunPlani(o, tarih).split(/\n+/).filter((x) => x.trim());
  // Şehir Weekly'deki gibi: yayının künyesi, yoksa o günün ilk nafizesinin, yoksa ilk içeriğinin yeri.
  const sehir = o.sehir?.trim() || nafizeler.find((n) => n.yer?.trim())?.yer?.trim() || (paketler[0] ? paketYeri(paketler[0]) : "");
  const ekip = ozelEkipSatirlari(v, o);
  const muhabirler = ozelEkipMuhabirleri(o);
  const program = ozelGunProgrami(o, tarih);
  if (!satirlar.length && !ekip.length && !muhabirler.length && !nafizeler.length && !program.length) return null;
  const Sar = ({ children }: { children: React.ReactNode }) => (klasik ? <Icerik blok>{children}</Icerik> : <>{children}</>);
  return (
    <div className="nd-ozel-ozet" data-nd-ozel-ozet={o.id}>
      {satirlar.map((x, i) => (
        <p key={i} data-nd-ozel-plan>
          <Sar>
            {i === 0 && sehir && <b>{sehir} / </b>}
            {x}
          </Sar>
        </p>
      ))}
      {(ekip.length > 0 || muhabirler.length > 0) && (
        <div data-nd-ozel-ekip>
          {/* Ekip ve nafize başlığından önce bir boş satır, başlıkla ilk satır arasında yok (kullanıcı; Weekly'deki gibi). */}
          {!klasik && BOS}
          <p className="alt-baslik">
            <Sar>{c("oyEkip")}</Sar>
          </p>
          <NafizeBilgileri satirlar={ekip} />
          {muhabirler.length > 0 && (
            <p>
              <Sar>
                <b>{c("oyMuhabirler")}:</b> {muhabirler.map((m) => ozelMuhabirSatiri(v, m)).join(" – ")}
              </Sar>
            </p>
          )}
        </div>
      )}
      {/* SCHEDULE ekibin altında, Next Day gelişmesinin biçiminde (kullanıcı). */}
      {program.length > 0 && (
        <div data-nd-ozel-schedule>
          {!klasik && BOS}
          <Sar>
            <OzelScheduleSatirlari gunler={[{ satirlar: program }]} />
          </Sar>
        </div>
      )}
      {nafizeler.length > 0 && (
        <div data-nd-ozel-nafizeler>
          {!klasik && BOS}
          <p className="alt-baslik">
            <Sar>{nafizeBasligi(nafizeler.length)}</Sar>
          </p>
          {nafizeler.map((n, i) => {
            /*
             * Nafize canlı listesinde olmadığından Newsdesk'in yapıldı/yapılmadı düğmeleri burada; düzenleme ve
             * silme yayının sayfasında (tek kayıt). Çıktıda düğme yok.
             */
            const islem = (
              <>
                <IkonDugme ikon={<Tv size={15} />} etiket={t("ozelYayiniAc")} onClick={() => (location.hash = `#/ozel/${o.id}`)} />
                <CanliSonucDugmeleri ben={ben} canli={n} />
              </>
            );
            if (klasik)
              return (
                <div key={n.id} data-nd-ozel-nafize={n.id}>
                  <Icerik blok>
                    <OzelNafizeKaydi n={n} bosluksuz={i === 0} />
                  </Icerik>
                  <div className="islemler canli-sonuc">{islem}</div>
                </div>
              );
            return (
              <BelgeSatiri key={n.id} duzen={!!duzen} serit={<SatirSeridi ek={islem} />}>
                <div data-nd-ozel-nafize={n.id}>
                  <OzelNafizeKaydi n={n} bosluksuz={i === 0} />
                </div>
              </BelgeSatiri>
            );
          })}
        </div>
      )}
    </div>
  );
}
