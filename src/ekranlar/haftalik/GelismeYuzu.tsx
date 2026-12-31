import { Pencil, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { BicimliMetin } from "../../bilesenler/BicimliMetin";
import { Icerik, icerikAlani } from "../../bilesenler/Parcalar";
import { VurguluAlan } from "../../bilesenler/VurguluAlan";
import { YzKisalt } from "../../bilesenler/YzKisalt";
import { useDil } from "../../dil";
import { gorevGelismesiYaz, kalemKaydet } from "../../eylemler";
import type { GorevGelismesi } from "../../haftaMasa";
import { vurguTasi, type MetinVurgusu } from "../../metinVurgu";
import type { HaftalikKalem, HaftalikPlan, Kisi } from "../../veri";
import { IkonDugme } from "../nextday/Bolumler";
import { FormAlt } from "../nextday/Formlar";
import { kalemGirdisi } from "./Kalem";

/*
 * Paketle aynı kayıtta (öneriden gelen kalem) ya da paketin önerisinde duran gelişmenin kendi yüzü: Gelişmeler
 * kutusunda satır ve yalnız gelişmenin formu (kullanıcı: belgede yazılan gelişme plan ekranında paketin açıklaması
 * görünüyordu; gelişme gelişmeye, paket pakete).
 */
export interface GelismeYazisi {
  yer: string;
  metin: string;
  vurgu?: MetinVurgusu[];
}
export const kalemGelismesiYaz = (ben: Kisi, hafta: HaftalikPlan, k: HaftalikKalem, g: GelismeYazisi) =>
  kalemKaydet(ben, hafta.id, kalemGirdisi(k, { yer: g.yer, metin: g.metin, baslik: "", ...(g.vurgu && { vurgu: g.vurgu }) }));
export const gorevGelismesiKaydet = (ben: Kisi, hafta: HaftalikPlan, g: GorevGelismesi, x: GelismeYazisi) => gorevGelismesiYaz(ben, hafta.id, g.paket.id, x);

export function GelismeYuzuFormu({ ilk, kaydet, kapat }: { ilk: GelismeYazisi; kaydet: (x: GelismeYazisi) => unknown; kapat: () => void }) {
  const { t } = useDil();
  const [f, setF] = useState({ ...ilk, vurgu: ilk.vurgu ?? [] });
  return (
    <div className="form form-kutu" data-gelisme-yuzu-formu>
      <label>
        {t("yer")}
        <input {...icerikAlani} value={f.yer} onChange={(e) => setF({ ...f, yer: e.target.value })} />
      </label>
      <label>
        {t("gelismeMetni")}
        <VurguluAlan deger={f.metin} vurgu={f.vurgu} degistir={(metin, vurgu) => setF((x) => ({ ...x, metin, vurgu }))} veri={{ "data-gelisme-metni": "" }} />
      </label>
      <YzKisalt metin={f.metin} degistir={(metin) => setF((x) => ({ ...x, metin, vurgu: vurguTasi(x.metin, x.vurgu, metin) }))} />
      <FormAlt
        kapat={kapat}
        devre={!f.metin.trim()}
        kaydet={() => {
          kaydet({ yer: f.yer.trim(), metin: f.metin.trim(), vurgu: f.vurgu });
          kapat();
        }}
      />
    </div>
  );
}

export function GelismeYuzu({ g, duzenler, kaydet, ek, veri }: { g: GelismeYazisi; duzenler: boolean; kaydet: (x: GelismeYazisi) => unknown; ek?: ReactNode; veri?: Record<string, string> }) {
  const { t } = useDil();
  const [form, setForm] = useState(false);
  if (form) return <GelismeYuzuFormu ilk={g} kaydet={kaydet} kapat={() => setForm(false)} />;
  return (
    <div className="kayit kalem-satirda" {...veri}>
      <div className="kayit-bas">
        <div>
          <Icerik blok className="kalem-satiri">
            {g.yer && <b>{g.yer} / </b>}
            <BicimliMetin metin={g.metin} vurgu={g.vurgu} />
          </Icerik>
        </div>
        <div className="islemler">
          {ek}
          {duzenler && (
            <>
              <IkonDugme ikon={<Pencil size={15} />} etiket={t("duzenle")} onClick={() => setForm(true)} />
              {/* Paket kalır, yalnız gelişme satırı çıkar. */}
              <IkonDugme ikon={<Trash2 size={15} />} etiket={t("cikar")} ton="kotu-yazi" onClick={() => confirm(t("silinsinMi")) && kaydet({ yer: g.yer, metin: "" })} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
