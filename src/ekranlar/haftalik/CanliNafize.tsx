import { ct } from "../../cikti";
import { Pencil, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Icerik, Pencere, icerikAlani } from "../../bilesenler/Parcalar";
import { useDil } from "../../dil";
import { haftaCanliKaydet, haftaCanliNafizeSil, haftaNafizeKaydet, haftaNafizeleriEkle } from "../../eylemler";
import { kisiAr, satir } from "../../etiketler";
import { haftaninDosyalari } from "../../haftalik";
import { useBen } from "../../oturum";
import { kisiBul, useVeri, type HaftaCanli, type HaftaNafize, type HaftalikPlan, type Kisi } from "../../veri";
import { haftalikDuzenler } from "../../yetki";
import { BelgeSatiri, SatirSeridi } from "../belge/Parcalar";
import { EkleDugmesi, IkonDugme } from "../nextday/Bolumler";
import { saatCoz, vardiyaYaz } from "../../tarih";
import { CanliAlanlari, type CanliFormAlanlari } from "../nextday/Formlar";
import { BagEtiketi, Bagla, BaglaDugmesi, haftaBagi, type BagDuzeni } from "../nextday/Kutular";
import { haftaSuruklenir } from "./haftaSurukle";
import { GunSecici } from "./Kalem";
import { NafizeFormu, YENI_DOSYA, nafizeBasligi, nafizeGorunumu, nafizeSatirlari } from "../nextday/Nafize";

/*
 * Weekly'de günün canlı yayını ve nafizesi (kullanıcı: haftadan günün gündemine
 * canlı yayın ve nafize eklensin). Karar kalemi değil; hafta kesinleşince ya da
 * günün Next Day planı açılınca oraya geçer, geçen kayıt burada kilitli.
 */
export const gunCanlilari = (h: HaftalikPlan, tarih: string) => (h.canlilar ?? []).filter((c) => c.tarih === tarih).sort((a, b) => (a.saat || "99").localeCompare(b.saat || "99"));
export const gunNafizeleri = (h: HaftalikPlan, tarih: string) => (h.nafizeler ?? []).filter((n) => n.tarih === tarih).sort((a, b) => (a.saat || "99").localeCompare(b.saat || "99"));

function useDosyalar(h: HaftalikPlan) {
  const v = useVeri();
  return haftaninDosyalari(h).map((id) => ({ id, ad: v.basliklar.find((b) => b.id === id)?.ad ?? "" }));
}

/*
 * Canlı yayın formu Next Day'inkiyle aynı (kullanıcı); dosyanın kartında kartın içinde açılır, dosya sorulmaz.
 * Günün kendi düğmesinden ve belgeden pencerede, dosya seçimiyle.
 */
export function HaftaCanliFormu({ h, tarih, mevcut, dosya, kapat }: { h: HaftalikPlan; tarih: string; mevcut?: HaftaCanli; dosya?: string; kapat: () => void }) {
  const { t } = useDil();
  const ben = useBen();
  const dosyalar = useDosyalar(h);
  const [f, setF] = useState<CanliFormAlanlari>({ konu: mevcut?.konu ?? "", aciklama: mevcut?.aciklama ?? "", yer: mevcut?.yer ?? "", tarih: mevcut?.tarih ?? tarih, saatGmt: mevcut?.saat ?? "", muhabirId: mevcut?.muhabirId ?? "", notlar: mevcut?.notlar ?? "" });
  const [baslikId, setBaslikId] = useState(mevcut?.baslikId ?? dosya ?? "");
  const [yeniAd, setYeniAd] = useState("");
  const saat = saatCoz(f.saatGmt);
  const eksik = !f.konu.trim() || saat === null || (baslikId === YENI_DOSYA && !yeniAd.trim());
  const kaydet = () => {
    if (!ben || eksik) return;
    const yeni = baslikId === YENI_DOSYA;
    haftaCanliKaydet(ben, h.id, { id: mevcut?.id, tarih: f.tarih, konu: f.konu, yer: f.yer, saat: saat || undefined, muhabirId: f.muhabirId, aciklama: f.aciklama, notlar: f.notlar, baslikId: yeni ? undefined : baslikId }, yeni ? yeniAd : undefined);
    kapat();
  };
  return (
    <div data-hf-canli-formu>
      <CanliAlanlari
        f={f}
        degistir={(g) => setF((x) => ({ ...x, ...g }))}
        tarihAlani={<GunSecici hafta={h} deger={f.tarih} degistir={(x) => setF((y) => ({ ...y, tarih: x }))} />}
        ek={
          !dosya && (
            <>
              <label>
                {t("dosya")}
                <select value={baslikId} onChange={(e) => setBaslikId(e.target.value)} data-hf-canli-dosya>
                  <option value="">—</option>
                  {dosyalar.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.ad}
                    </option>
                  ))}
                  <option value={YENI_DOSYA}>+ {t("yeniDosya")}</option>
                </select>
              </label>
              {baslikId === YENI_DOSYA && (
                <label>
                  {t("yeniDosya")}
                  <input {...icerikAlani} value={yeniAd} onChange={(e) => setYeniAd(e.target.value)} />
                </label>
              )}
            </>
          )
        }
        kapat={kapat}
        kaydet={kaydet}
        devre={eksik}
      />
    </div>
  );
}

function CanliPenceresi(p: { h: HaftalikPlan; tarih: string; mevcut?: HaftaCanli; dosya?: string; kapat: () => void }) {
  const { t } = useDil();
  return (
    <Pencere baslik={t("canliEkle")} kapat={p.kapat}>
      <HaftaCanliFormu {...p} />
    </Pencere>
  );
}

/* Dosyanın kartındaki canlılar: satırı ve formu Next Day'in CanliListesi gibi. */
export function DosyaCanlilari({ ben, h, tarih, baslikId, duzenler, nafizeAc, bag }: { bag?: BagDuzeni; ben: Kisi; h: HaftalikPlan; tarih: string; baslikId: string; duzenler: boolean; nafizeAc: () => void }) {
  const { t } = useDil();
  const [form, setForm] = useState("");
  const canlilar = gunCanlilari(h, tarih).filter((c) => c.baslikId === baslikId);
  return (
    <>
      {canlilar.length === 0 && form !== "yeni" && <p className="bos-kucuk">{t("kayitYok")}</p>}
      {canlilar.map((c) => (form === c.id ? <HaftaCanliFormu key={c.id} h={h} tarih={tarih} mevcut={c} dosya={baslikId} kapat={() => setForm("")} /> : <CanliSatiri key={c.id} ben={ben} h={h} c={c} duzenler={duzenler} duzenle={() => setForm(c.id)} bag={bag} />))}
      {duzenler && form === "yeni" && <HaftaCanliFormu h={h} tarih={tarih} dosya={baslikId} kapat={() => setForm("")} />}
      {duzenler && !form && (
        <div className="ara-ust-2 ekle-yanyana">
          <span data-dosya-canli-ekle>
            <EkleDugmesi metin={t("canliEkle")} onClick={() => setForm("yeni")} />
          </span>
          <span data-dosya-nafize-ekle>
            <EkleDugmesi metin={t("nafizeEkle")} onClick={nafizeAc} />
          </span>
        </div>
      )}
    </>
  );
}

function CanliSatiri({ ben, h, c, duzenler, duzenle, bag }: { bag?: BagDuzeni; ben?: Kisi; h: HaftalikPlan; c: HaftaCanli; duzenler: boolean; duzenle: () => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const bagi = bag?.canlilar.flatMap((x) => (x.id === c.id && x.gelismeId ? [x.gelismeId] : [])) ?? [];
  return (
    <div className="kayit" {...(c.baslikId ? haftaSuruklenir("canli", c.id, duzenler && !c.aktarim && !!bag, { tarih: c.tarih, baslikId: c.baslikId, kutuda: true }) : {})} data-hf-cn={c.id} data-aktarildi={!!c.aktarim || undefined}>
      <div className="kayit-bas">
        <div>
          <b>
            <Icerik blok>{satir(c.yer, c.konu, c.saat ? vardiyaYaz(c.saat) : "TBC")}</Icerik>
          </b>
          <Icerik blok className="kayit-metin">
            {[c.aciklama, c.notlar].filter(Boolean).join(" · ")}
          </Icerik>
          <small>{c.muhabirId && <span>{ad(kisiBul(v, c.muhabirId))}</span>}</small>
          {bag && <BagEtiketi bag={bag} idler={bagi} />}
        </div>
        {duzenler && !c.aktarim && (
          <div className="islemler">
            {bag && (
              <span className="bagla-dugmesi">
                <BaglaDugmesi bag={bag} tur="canli" id={c.id} ad={satir(c.yer, c.konu)} idler={bagi} />
              </span>
            )}
            <IkonDugme ikon={<Pencil size={15} />} etiket={t("duzenle")} onClick={duzenle} />
            <IkonDugme ikon={<Trash2 size={15} />} etiket={t("sil")} onClick={() => ben && confirm(t("silinsinMi")) && haftaCanliNafizeSil(ben, h.id, c.id)} />
          </div>
        )}
      </div>
    </div>
  );
}

function NafizePenceresi({ h, tarih, mevcut, dosya, kapat }: { h: HaftalikPlan; tarih: string; mevcut?: HaftaNafize; dosya?: string; kapat: () => void }) {
  const { t } = useDil();
  const ben = useBen();
  const dosyalar = useDosyalar(h);
  return (
    <NafizeFormu
      baslik={t(mevcut ? "nafizeDuzenle" : "nafizeEkle")}
      secenekler={dosyalar}
      ilkBaslik={mevcut?.baslikId ?? dosya ?? dosyalar[0]?.id ?? YENI_DOSYA}
      // Dosyanın kendi düğmesinden açılınca dosya sorulmaz (Next Day'de başlıktan açılan nafize gibi).
      baslikSor={!dosya}
      yeniDosya
      mevcut={mevcut}
      kaydet={(baslikId, kayitlar, yeni) => {
        if (!ben) return;
        if (mevcut) haftaNafizeKaydet(ben, h.id, { ...kayitlar[0], id: mevcut.id, tarih, baslikId }, yeni);
        else haftaNafizeleriEkle(ben, h.id, kayitlar.map((k) => ({ ...k, tarih, baslikId })), yeni);
      }}
      kapat={kapat}
    />
  );
}

export type Acik = { tur: "canli"; mevcut?: HaftaCanli; dosya?: string } | { tur: "nafize"; mevcut?: HaftaNafize; dosya?: string };

/* Dosyanın kendi canlı ve nafize düğmesi (Next Day başlığının canlı kutusu gibi): dosya seçili açılır. */
export function DosyaCanliNafize({ h, tarih, baslikId, tur, kapat }: { h: HaftalikPlan; tarih: string; baslikId: string; tur: "canli" | "nafize"; kapat: () => void }) {
  return <AcikPencere h={h} tarih={tarih} acik={{ tur, dosya: baslikId }} kapat={kapat} />;
}

/* Günün iki ekleme düğmesi (plan ekranında ve belgede). */
export function GunEkleDugmeleri({ h, tarih }: { h: HaftalikPlan; tarih: string }) {
  const { t } = useDil();
  const ben = useBen();
  const [acik, setAcik] = useState<Acik>();
  if (!ben || !haftalikDuzenler(ben, h)) return null;
  return (
    <>
      <span data-hf-canli-ekle={tarih}>
        <EkleDugmesi metin={t("canliEkle")} onClick={() => setAcik({ tur: "canli" })} />
      </span>
      <span data-hf-nafize-ekle={tarih}>
        <EkleDugmesi metin={t("nafizeEkle")} onClick={() => setAcik({ tur: "nafize" })} />
      </span>
      {acik && <AcikPencere h={h} tarih={tarih} acik={acik} kapat={() => setAcik(undefined)} />}
    </>
  );
}

export function AcikPencere({ h, tarih, acik, kapat }: { h: HaftalikPlan; tarih: string; acik: Acik; kapat: () => void }) {
  return acik.tur === "canli" ? <CanliPenceresi h={h} tarih={tarih} mevcut={acik.mevcut} dosya={acik.dosya} kapat={kapat} /> : <NafizePenceresi h={h} tarih={tarih} mevcut={acik.mevcut} dosya={acik.dosya} kapat={kapat} />;
}

/*
 * Günün canlıları ("مباشر", "YER / konu / saat" Next Day'deki gibi) ve nafizeleri
 * ("نافذة", dosyasıyla). Belge ve çıktıda kurumun biçimi; klasik plan ekranında kayıt kutusu.
 */
/*
 * dosya verilince yalnız o dosyanın nafizeleri, dosyanın gelişmelerinin altında (kullanıcı: en altta
 * "الملف: …" diye değil, doğrudan dosyanın altında); verilmezse günün sonunda canlılar ve dosyasız nafizeler.
 */
/* Plan ekranında (klasik) günün sonunda yalnız dosyasız canlılar; dosyanınki kartında (DosyaCanlilari). */
export function GunCanliNafize({ h, tarih, duzen, klasik, dosya }: { h: HaftalikPlan; tarih: string; duzen?: boolean; klasik?: boolean; dosya?: string }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const [acik, setAcik] = useState<Acik>();
  const canlilar = dosya ? [] : gunCanlilari(h, tarih).filter((c) => !klasik || !c.baslikId);
  const nafizeler = gunNafizeleri(h, tarih).filter((n) => (dosya ? n.baslikId === dosya : !n.baslikId));
  if (!canlilar.length && !nafizeler.length) return null;
  const yazar = !!ben && haftalikDuzenler(ben, h);
  const dosyaAdi = (id?: string) => (id ? v.basliklar.find((b) => b.id === id)?.ad ?? "" : "");
  const sil = (id: string) => ben && confirm(t("silinsinMi")) && haftaCanliNafizeSil(ben, h.id, id);
  const canliMetni = (c: HaftaCanli) => (
    <>
      {satir(c.yer, c.konu)} / <b>{c.saat ? vardiyaYaz(c.saat) : "TBC"}</b>
      {c.muhabirId && <> / {kisiAr(kisiBul(v, c.muhabirId))}</>}
    </>
  );
  // Next Day'deki nafizenin satırları; dosyası (Next Day'de altına gireceği başlık) en üstte.
  const nafizeMetni = (n: HaftaNafize): ReactNode[] => [
    ...(!dosya && dosyaAdi(n.baslikId)
      ? [
          <>
            <b>الملف:</b> {dosyaAdi(n.baslikId)}
          </>,
        ]
      : []),
    ...nafizeSatirlari(v, nafizeGorunumu(n)),
  ];
  const kayit = (id: string, aktarim: boolean, ac: () => void, satirlar: ReactNode[], ek?: ReactNode) =>
    klasik ? (
      <div key={id} className="kayit" data-hf-cn={id} data-aktarildi={aktarim || undefined}>
        <div className="kayit-bas">
          <div>
            {satirlar.map((x, i) => (
              <Icerik key={i} blok className="kayit-metin">
                {x}
              </Icerik>
            ))}
          </div>
          {yazar && !aktarim && (
            <div className="islemler">
              <IkonDugme ikon={<Pencil size={15} />} etiket={t("duzenle")} onClick={ac} />
              <IkonDugme ikon={<Trash2 size={15} />} etiket={t("sil")} onClick={() => sil(id)} />
            </div>
          )}
        </div>
      </div>
    ) : (
      <BelgeSatiri key={id} duzen={!!duzen && yazar && !aktarim} serit={<SatirSeridi duzenle={ac} ek={ek} cikar={() => sil(id)} />}>
        <div data-hf-cn={id}>
          {satirlar.map((x, i) => (
            <p key={i}>{x}</p>
          ))}
        </div>
      </BelgeSatiri>
    );
  const altBaslik = (metin: string, tur: string) =>
    klasik ? (
      <Icerik blok>
        <b data-hf-cn-baslik={tur}>{metin}</b>
      </Icerik>
    ) : (
      <p className="alt-baslik" data-hf-cn-baslik={tur}>
        {metin}
      </p>
    );
  return (
    <div data-hf-gun-cn={tarih} data-hf-dosya-cn={dosya}>
      {canlilar.length > 0 && altBaslik(ct("مباشر"), "canli")}
      {canlilar.map((c) => klasik ? <CanliSatiri key={c.id} ben={ben ?? undefined} h={h} c={c} duzenler={yazar} duzenle={() => setAcik({ tur: "canli", mevcut: c })} /> : kayit(c.id, !!c.aktarim, () => setAcik({ tur: "canli", mevcut: c }), [canliMetni(c)], c.baslikId && yazar && <Bagla bag={haftaBagi(ben ?? undefined, h, tarih, c.baslikId, true)} tur="canli" id={c.id} ad={satir(c.yer, c.konu)} />))}
      {nafizeler.length > 0 && altBaslik(nafizeBasligi(nafizeler.length), "nafize")}
      {nafizeler.map((n) => kayit(n.id, !!n.aktarim, () => setAcik({ tur: "nafize", mevcut: n }), nafizeMetni(n).filter(Boolean) as ReactNode[]))}
      {acik && <AcikPencere h={h} tarih={tarih} acik={acik} kapat={() => setAcik(undefined)} />}
    </div>
  );
}
