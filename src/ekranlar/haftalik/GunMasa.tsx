import { ExternalLink } from "lucide-react";
import { Fragment } from "react";
import { Icerik, MuhabirParcasi, PaketDurumRozeti } from "../../bilesenler/Parcalar";
import { VurguluMetin } from "../../bilesenler/BicimliMetin";
import { useDil } from "../../dil";
import { kisiAr, muhabirParcasi, paketYeri, pkgGruplari } from "../../etiketler";
import { gunMasaPaketleri } from "../../haftaMasa";
import type { HaftaMasasi } from "../../masaDosyasi";
import { kisiBul, useVeri, type HaftalikPlan, type Paket } from "../../veri";
import { IkonDugme } from "../nextday/Bolumler";

/* "YER / Strap / muhabir": belgenin paket satırı. */
export function MasaPaketMetni({ p }: { p: Paket }) {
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
              <MasaPaketMetni p={p} />
            </p>
          ))}
        </Fragment>
      ))}
    </>
  );
}

/** Dosya kartının Paketler kutusunda masanın görevli paketi: durumu ve "Paketi aç". */
export function MasaPaketKaydi({ p }: { p: Paket }) {
  const { t } = useDil();
  return (
    <div className="kayit" data-hafta-masa-paketi={p.id}>
      <div className="kayit-bas">
        <div>
          <Icerik blok>
            <MasaPaketMetni p={p} />
          </Icerik>
          <PaketDurumRozeti paket={p} />
        </div>
        <div className="islemler">
          <IkonDugme ikon={<ExternalLink size={15} />} etiket={t("paketiAc")} onClick={() => (location.hash = `#/paketler/${p.id}`)} />
        </div>
      </div>
    </div>
  );
}
