import { Briefcase, ExternalLink } from "lucide-react";
import { Fragment } from "react";
import { Icerik, MuhabirParcasi, PaketDurumRozeti } from "../../bilesenler/Parcalar";
import { VurguluMetin } from "../../bilesenler/BicimliMetin";
import { useDil } from "../../dil";
import { kisiAr, muhabirParcasi, paketYeri, pkgGruplari } from "../../etiketler";
import { gunMasaPaketleri, kalemMasasi, type HaftaMasasi } from "../../haftaMasa";
import { ciktiDili } from "../../ornekDili";
import { kisiBul, useVeri, type HaftalikKalem, type HaftalikPlan, type Kisi, type Paket } from "../../veri";
import { birimAdiDilde } from "../../yapi";
import { IkonDugme } from "../nextday/Bolumler";
import { KalemKarti } from "./Kalem";

export const masaBasligi = (m: HaftaMasasi) => birimAdiDilde(m, ciktiDili());

/* "YER / Strap / muhabir": belgenin paket satırı. */
function PaketMetni({ p }: { p: Paket }) {
  const v = useVeri();
  return (
    <>
      <b>{paketYeri(p)} / </b>
      <VurguluMetin metin={p.baslik} vurgu={p.vurgu} />
      <MuhabirParcasi x={muhabirParcasi(p, (id) => kisiAr(kisiBul(v, id)), p.muhabirTbc || (!p.muhabirId && !p.muhabirAdi))} />
    </>
  );
}

/** Belgede ve çıktıda masanın o günkü görevli paketleri (haftaMasa.ts); düzenlemesi paketin kendisinde. */
export function MasaPaketSatirlari({ hafta, tarih, masa, ustEtiket }: { hafta: HaftalikPlan; tarih: string; masa: HaftaMasasi; ustEtiket?: string }) {
  const v = useVeri();
  return (
    <>
      {pkgGruplari(gunMasaPaketleri(v, hafta, tarih, masa)).map(([ad, grup]) => (
        <Fragment key={ad}>
          {/* Hemen üstteki kalemin etiketi aynıysa ikinci kez yazılmaz. */}
          {ad !== ustEtiket && (
            <p className="alt-baslik" data-masa-pkg={ad}>
              <bdi>{ad}</bdi>
            </p>
          )}
          {grup.map((p) => (
            <p key={p.id} data-hafta-masa-paketi={p.id}>
              <PaketMetni p={p} />
            </p>
          ))}
        </Fragment>
      ))}
    </>
  );
}

/** Plan ekranında günün masa kartı, öbür dosyaların kartıyla: masanın kalemleri ve görevli paketleri. */
export function MasaKarti({ ben, hafta, tarih, masa, kalemler }: { ben: Kisi; hafta: HaftalikPlan; tarih: string; masa: HaftaMasasi; kalemler: HaftalikKalem[] }) {
  const { t } = useDil();
  const v = useVeri();
  const paketler = gunMasaPaketleri(v, hafta, tarih, masa);
  const kendi = kalemler.filter((k) => kalemMasasi(k) === masa);
  return (
    <details className="baslik-karti dosya-grubu" data-hafta-masa={masa} data-hafta-masa-gun={tarih}>
      <summary>
        <span className="sira">
          <Briefcase size={14} aria-hidden="true" />
        </span>
        <h3>
          <Icerik>{masaBasligi(masa)}</Icerik>
        </h3>
        <span className="sayimlar">
          <span title={t("mPaketler")} aria-label={`${t("mPaketler")}: ${paketler.length + kendi.length}`}>
            {paketler.length + kendi.length}
          </span>
        </span>
      </summary>
      <div className="baslik-govde">
        <section className="alt-alan alt-alan-genis">
          {kendi.map((k) => (
            <KalemKarti key={k.id} ben={ben} hafta={hafta} kalem={k} satirda />
          ))}
          {paketler.map((p) => (
            <div key={p.id} className="kayit" data-hafta-masa-paketi={p.id}>
              <div className="kayit-bas">
                <div>
                  <Icerik blok>
                    <PaketMetni p={p} />
                  </Icerik>
                  <PaketDurumRozeti paket={p} />
                </div>
                <div className="islemler">
                  <IkonDugme ikon={<ExternalLink size={15} />} etiket={t("paketiAc")} onClick={() => (location.hash = `#/paketler/${p.id}`)} />
                </div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </details>
  );
}
