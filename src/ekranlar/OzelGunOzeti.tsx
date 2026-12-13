import { Icerik } from "../bilesenler/Parcalar";
import { metin, type Anahtar } from "../dil";
import { paketYeri } from "../etiketler";
import { ciktiDili } from "../ornekDili";
import { ozelGunPlani, ozelNafizeleri } from "../ozel";
import { ozelIcerikMi, useVeri, type NextDayPlan } from "../veri";
import { NafizeBilgileri } from "./nextday/Nafize";
import { ozelEkipMuhabirleri, ozelEkipSatirlari, ozelMuhabirSatiri } from "./OzelEkip";

/*
 * Next Day'de özel yayının başlığı (kullanıcı: aktif özel yayın Weekly'de görünüyor ama Next Day'e yalnız
 * canlı olarak geliyordu). Başlık `<plan>-oz-<yayın>` (eylemler.ts → ozelBasliklariEsitle); altında
 * Weekly'nin gün bölümündeki gibi "ŞEHİR / günün planı" ve ekip, kaydı kopyalanmadan özel yayından
 * okunur: yayında yapılan düzeltme plana hemen yansır. İçerikler ve nafizeler planın kendi kaydı.
 */
const c = (k: Anahtar) => metin(k, ciktiDili());

export const ozelBasligininYayini = (v: ReturnType<typeof useVeri>, plan: Pick<NextDayPlan, "id">, pbId: string) => {
  const on = `${plan.id}-oz-`;
  return pbId.startsWith(on) ? v.ozel.find((o) => o.id === pbId.slice(on.length)) : undefined;
};

export function OzelGunOzeti({ plan, pbId, klasik }: { plan: Pick<NextDayPlan, "id" | "tarih">; pbId: string; klasik?: boolean }) {
  const v = useVeri();
  const o = ozelBasligininYayini(v, plan, pbId);
  if (!o) return null;
  const tarih = plan.tarih;
  const nafizeler = ozelNafizeleri(v, o.id).filter((x) => x.tarih === tarih);
  const paketler = v.paketler.filter((p) => p.ozelId === o.id && ozelIcerikMi(p) && p.durum !== "iptal" && p.yayinGunu === tarih);
  const satirlar = ozelGunPlani(o, tarih).split(/\n+/).filter((x) => x.trim());
  // Şehir Weekly'deki gibi: yayının künyesi, yoksa o günün ilk nafizesinin, yoksa ilk içeriğinin yeri.
  const sehir = o.sehir?.trim() || nafizeler.find((n) => n.yer?.trim())?.yer?.trim() || (paketler[0] ? paketYeri(paketler[0]) : "");
  const ekip = ozelEkipSatirlari(v, o);
  const muhabirler = ozelEkipMuhabirleri(o);
  if (!satirlar.length && !ekip.length && !muhabirler.length) return null;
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
    </div>
  );
}
