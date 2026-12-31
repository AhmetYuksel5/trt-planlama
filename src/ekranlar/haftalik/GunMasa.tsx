import { gorevGelismesiYaz } from "../../eylemler";
import { haftalikDuzenler } from "../../yetki";
import { BelgeSatiri, SatirSeridi, YerindeMetin, onayla } from "../belge/Parcalar";
import { GelismeYuzu, gorevGelismesiKaydet } from "./GelismeYuzu";
import { PaketYeriDugmesi } from "../../bilesenler/PaketYeri";
import { useBen } from "../../oturum";
import { ExternalLink, Newspaper } from "lucide-react";
import { Fragment } from "react";
import { Icerik, MuhabirParcasi, PaketDurumRozeti } from "../../bilesenler/Parcalar";
import { BicimliMetin, VurguluMetin } from "../../bilesenler/BicimliMetin";
import { useDil } from "../../dil";
import { BicimEki } from "../../bilesenler/Haftalik";
import { bicimEki, kisiAr, muhabirParcasi, muhabirUnvani, paketYeri, pkgGruplari, sehirAr } from "../../etiketler";
import { gorevliMuhabirYeri, gorevGelismeleri, gunMasaPaketleri, type GorevGelismesi } from "../../haftaMasa";
import { gundemde } from "../../haftalik";
import { masaDosyaId, type HaftaMasasi } from "../../masaDosyasi";
import { kisiBul, useVeri, type Durum, type HaftalikPlan, type Kisi, type Paket } from "../../veri";
import { OneriyiAc } from "../oneri/OneriyiAc";
import { IkonDugme } from "../nextday/Bolumler";

/* "YER / Strap / muhabir": belgenin paket satırı. */
export function MasaPaketMetni({ p }: { p: Paket }) {
  const v = useVeri();
  return (
    <>
      <b>{paketYeri(p)} / </b>
      <VurguluMetin metin={p.baslik} vurgu={p.vurgu} />
      <MuhabirParcasi x={muhabirParcasi(p, (id) => kisiAr(kisiBul(v, id)), p.muhabirTbc || (!p.muhabirId && !p.muhabirAdi))} />
      <BicimEki ek={bicimEki(p.bicim)} />
    </>
  );
}

/* "YER / gelişme": gündeme alınan önerinin satırıyla aynı (yer muhabirin şehri). */
export const gorevGelismeYeri = (v: Durum, g: GorevGelismesi) => (g.paket.inhouse ? sehirAr(kisiBul(v, g.paket.muhabirId)?.sehir) : paketYeri(g.paket));
export function GorevGelismeMetni({ g }: { g: GorevGelismesi }) {
  const v = useVeri();
  const yer = gorevGelismeYeri(v, g);
  return (
    <>
      {yer && <b>{yer} / </b>}
      <BicimliMetin metin={g.metin} vurgu={g.vurgu} />
    </>
  );
}
/* `duzenleyen`: belgede yer ve metin satırın üstünde düzelir, satır çıkarılır; çıktıda verilmez. */
export function MasaGelismeSatirlari({ hafta, tarih, masa, duzenleyen }: { hafta: HaftalikPlan; tarih: string; masa: HaftaMasasi; duzenleyen?: Kisi | null }) {
  const v = useVeri();
  const { t } = useDil();
  const ben = duzenleyen && haftalikDuzenler(duzenleyen, hafta) ? duzenleyen : undefined;
  return (
    <>
      {gorevGelismeleri(v, hafta, tarih, masaDosyaId(masa), gunMasaPaketleri(v, hafta, tarih, masa)).map((g) => (
        <BelgeSatiri
          key={g.paket.id}
          duzen={!!ben}
          serit={
            ben && (
              <SatirSeridi
                ek={<OneriyiAc oneriId={g.paket.oneriId} kisa />}
                cikar={onayla(t("silinsinMi"), () => gorevGelismesiYaz(ben, hafta.id, g.paket.id, { metin: "" }))}
              />
            )
          }
        >
          <p data-masa-gelisme={g.paket.id}>
            {ben ? (
              <>
                <b>
                  <YerindeMetin acik deger={gorevGelismeYeri(v, g)} etiket={t("yer")} kaydet={(yer) => gorevGelismesiYaz(ben, hafta.id, g.paket.id, { yer, metin: g.metin, vurgu: g.vurgu })} /> /{" "}
                </b>
                <YerindeMetin acik cokSatir bicimli vurgu={g.vurgu} deger={g.metin} etiket={t("gelismeMetni")} kaydet={(metin) => metin && gorevGelismesiYaz(ben, hafta.id, g.paket.id, { metin })} />
              </>
            ) : (
              <GorevGelismeMetni g={g} />
            )}
          </p>
        </BelgeSatiri>
      ))}
    </>
  );
}
/** Dosya kartının Gelişmeler kutusunda; düzeltmesi haftalığın, öneri değişmez. */
export function MasaGelismeKaydi({ g, hafta, duzenler }: { g: GorevGelismesi; hafta: HaftalikPlan; duzenler: boolean }) {
  const v = useVeri();
  const ben = useBen();
  return (
    <GelismeYuzu
      g={{ yer: gorevGelismeYeri(v, g), metin: g.metin, vurgu: g.vurgu }}
      duzenler={duzenler && !!ben}
      kaydet={(x) => ben && gorevGelismesiKaydet(ben, hafta, g, x)}
      veri={{ "data-masa-gelisme": g.paket.id }}
      ek={<OneriyiAc oneriId={g.paket.oneriId} kisa />}
    />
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

/*
 * Serbest belgenin günün bloğunda görevli paketlerin muhabirleri, klasikteki المراسل satırları gibi. Belgenin kendi
 * satırlarında yazılı olan (dosyanın ya da masanın kalemlerinin muhabiri) tekrar etmez.
 */
export function MasaMuhabirleri({ hafta, tarih, masa }: { hafta: HaftalikPlan; tarih: string; masa: HaftaMasasi }) {
  const v = useVeri();
  const dosya = masaDosyaId(masa);
  const yazili = new Set([
    ...(hafta.dosyaBilgileri ?? []).filter((x) => x.tarih === tarih && x.baslikId === dosya).flatMap((x) => x.muhabirler.map((m) => m.kisiId)),
    ...hafta.kalemler.filter((k) => k.tarih === tarih && k.baslikId === dosya && gundemde(k) && k.karar !== "ret").flatMap((k) => k.muhabirler),
  ]);
  const gorevli = gunMasaPaketleri(v, hafta, tarih, masa);
  const idler = [...new Set(gorevli.flatMap((p) => p.muhabirId ?? []))].filter((x) => !yazili.has(x));
  if (!idler.length) return null;
  return (
    <>
      <p className="alt-baslik">
        <b>{muhabirUnvani(idler.map((x) => kisiBul(v, x)))}</b>
      </p>
      {idler.map((x) => (
        <p key={x} data-masa-muhabir={x}>
          <b>{gorevliMuhabirYeri(gorevli, x) ?? sehirAr(kisiBul(v, x)?.sehir)} / </b>
          {kisiAr(kisiBul(v, x))}
        </p>
      ))}
    </>
  );
}

/** Dosya kartının Paketler kutusunda masanın görevli paketi: durumu ve "Paketi aç". */
export function MasaPaketKaydi({ p, hafta }: { p: Paket; hafta?: HaftalikPlan }) {
  const { t } = useDil();
  const ben = useBen();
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
          {/* Gelişmesi satırdan çıkarılmışsa önerisindeki metinle geri gelir. */}
          {hafta && ben && p.haftaGelismesi && !p.haftaGelismesi.metin && (
            <span data-gorev-gelisme-geri={p.id}>
              <IkonDugme ikon={<Newspaper size={15} />} etiket={t("gelismeEkle")} onClick={() => gorevGelismesiYaz(ben, hafta.id, p.id, null)} />
            </span>
          )}
          <PaketYeriDugmesi ben={ben} p={p} />
          <IkonDugme ikon={<ExternalLink size={15} />} etiket={t("paketiAc")} onClick={() => (location.hash = `#/paketler/${p.id}`)} />
        </div>
      </div>
    </div>
  );
}
