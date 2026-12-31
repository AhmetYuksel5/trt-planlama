import { dosyaGorevPaketleri, gorevliMuhabirYeri } from "../../haftaMasa";
import { dosyaMasasi } from "../../masaDosyasi";
import { dosyaBagsizMuhabirleri, teamAnahtari } from "../../planBag";
import { Bagla, BaglaPenceresi, ProgramKutusu, bagIdleri, type BagOgesi, haftaBagi } from "../nextday/Kutular";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { Combine, Lightbulb, Radio, Sparkles, UserPlus, Users } from "lucide-react";
import { Fragment, useState, type ReactNode } from "react";
import { Icerik, Pencere, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { PaylasMenusu } from "../../bilesenler/Paylas";
import { vardiyaYaz } from "../../tarih";
import { YzSonGelismeler, kaynakAdlari } from "../../bilesenler/YzTakip";
import { OneriKaynagi } from "../../bilesenler/Tablolar";
import { metin, tarihYaz, useDil, type Anahtar } from "../../dil";
import { TBC, kisiAr, muhabirUnvani, sehirAr } from "../../etiketler";
import { dosyaSurukle, haftaDosyaCikar, haftaDosyaCikarilabilir, haftaDosyaKat, haftaDosyaMuhabiri, haftaDosyasi, haftaDosyasiDegistir, haftaDosyasiKilitli, haftaMuhabirSehri, kalemKaydet } from "../../eylemler";
import { gundemde } from "../../haftalik";
import { kalemPaketli } from "../../bilesenler/Haftalik";
import { botTakibi, oneriHaftada, oneriYeri } from "../../oneriPlanlari";
import { oneriSekmesi } from "../../oneriSekmeleri";
import { baslikBul, kisiBul, useVeri, type Durum, type HaftalikPlan, type Kisi, type Oneri } from "../../veri";
import { haftalikDuzenler, yapabilir } from "../../yetki";
import { GelismeProgrami, IkonDugme, gelismeTeamAdlari } from "../nextday/Bolumler";
import { BelgeSatiri, SatirSeridi, YerindeMetin, onayla } from "../belge/Parcalar";
import { DosyaCanliNafize, gunCanlilari } from "./CanliNafize";
import { DosyaMuhabirleri, dosyaMuhabirleri } from "./DosyaMuhabirleri";
import { GundemeEkle } from "./Plan";

/*
 * Weekly'de günün dosyası Next Day'in başlığı gibi (kullanıcı: haftalıktaki gün gündemi
 * Next Day'in başlık altı özellikleriyle birebir aynı olsun, Weekly'nin tasarımı kalsın):
 * başlığın muhabirleri (yer, muhabire not), TBC ve LIVE; dosyaya gelen öneriler, öneri ve
 * takiplerden alma, başka dosyaya katma, son gelişmeler (yapay zeka), canlı ve nafize,
 * hızlı ekleme satırı. Next Day'e geçerken dosyanın bilgisi başlığa taşınır (eylemler.ts →
 * haftaliktanAktar).
 */

const c = (k: Anahtar) => metin(k, ciktiDili());

/* Satır: belgede kurumun kağıdının p'si, plan ekranında içerik satırı (bileşenin içinde tanımlanmaz). */
function Satir({ belge, children, className, ...p }: { belge?: boolean; children: ReactNode; className?: string; [k: string]: unknown }) {
  return belge ? (
    <p className={className} {...p}>
      {children}
    </p>
  ) : (
    <span dir={ciktiYonu()} lang={ciktiDili()} className="icerik blok kalem-satiri" {...p}>
      {children}
    </span>
  );
}

/* Dosyanın muhabirleri, TBC ve LIVE; Next Day başlığının satırları gibi. `belge`: kurumun kağıdı (p satırları). */
/* `duzen`: belgede satırlar Next Day'inkiler gibi düzenlenir (bağla, çıkar, sürükle, pencere); plana geçmiş dosyada yok. */
export function DosyaBilgisi({ hafta, tarih, baslikId, belge, duzen }: { hafta: HaftalikPlan; tarih: string; baslikId: string; belge?: boolean; duzen?: { ben: Kisi; ac: (a: Acik) => void } }) {
  const v = useVeri();
  const { t } = useDil();
  const d = haftaDosyasi(hafta, tarih, baslikId);
  /*
   * Paketlere eklenen muhabirler de dosyanın المراسل başlığında (kullanıcı: Next Day'deki gibi, başlıkta
   * kim varsa orada yazılır); dosyanın kendi muhabiri önce, aynı kişi bir kez. Paketsiz gelişmenin
   * muhabiri kendi altında المراسل ile zaten yazılı, burada tekrar etmez (kullanıcı: iki kez çıkıyordu).
   */
  const kalemden = hafta.kalemler
    .filter((k) => (k.tarih ?? "") === tarih && k.baslikId === baslikId && gundemde(k) && k.karar !== "ret" && kalemPaketli(k));
  const gorevli = dosyaGorevPaketleri(v, hafta, tarih, baslikId);
  const paketten = [...kalemden.flatMap((k) => k.muhabirler), ...gorevli.flatMap((p) => p.muhabirId ?? [])];
  const pakettekiYer = (id: string) => kalemden.map((k) => k.muhabirYerleri?.[id]).find(Boolean) ?? gorevliMuhabirYeri(gorevli, id);
  // Gelişmeye bağlanan muhabir o gelişmenin altında yazılı (planBag.ts), burada tekrar etmez.
  const kendi = dosyaBagsizMuhabirleri(hafta, d);
  const x = { ...d, muhabirler: [...kendi, ...[...new Set(paketten)].filter((id) => !d.muhabirler.some((m) => m.kisiId === id)).map((kisiId) => ({ kisiId, yer: pakettekiYer(kisiId) as string | undefined, saat: undefined as string | undefined, not: undefined as string | undefined }))] };
  if (!x.muhabirler.length && !(x.muhabirTbc && !d.muhabirler.length) && !x.live && !x.teams?.length && !x.program?.length) return null;
  const acik = duzen && !haftaDosyasiKilitli(hafta, tarih, baslikId) ? duzen : undefined;
  const bag = haftaBagi(acik?.ben, hafta, tarih, baslikId, !!acik);
  const degis = (f: Parameters<typeof haftaDosyasiDegistir>[4]) => acik && haftaDosyasiDegistir(acik.ben, hafta.id, tarih, baslikId, f);
  const satirEl = (tur: "muhabir" | "team" | "program", id: string, ad: string, cikar: () => unknown, icerik: ReactNode) =>
    acik ? (
      <BelgeSatiri key={`${tur}${id}`} duzen ozellik={bag.sur(tur, id)} serit={<SatirSeridi duzenle={() => acik.ac("muhabir")} ek={<Bagla bag={bag} tur={tur} id={id} ad={ad} ac={acik.ac} />} cikar={onayla(t("silinsinMi"), cikar)} />}>
        {icerik}
      </BelgeSatiri>
    ) : (
      <Fragment key={`${tur}${id}`}>{icerik}</Fragment>
    );
  return (
    <div className={belge ? "dosya-bilgisi" : "kayit dosya-bilgisi"} data-dosya-bilgisi={baslikId}>
      {x.muhabirler.length > 0 && (
        <>
          <Satir belge={belge} className="alt-baslik" data-dosya-muhabir-unvani>
            <b>{muhabirUnvani(x.muhabirler.map((m) => kisiBul(v, m.kisiId)))}</b>
          </Satir>
          {x.muhabirler.map((m) => {
            const ad = kisiAr(kisiBul(v, m.kisiId));
            const yazi = (
              <Satir belge={belge} key={m.kisiId} data-dosya-muhabir={m.kisiId}>
                <b>
                  {duzen ? (
                    <YerindeMetin acik deger={m.yer ?? ""} goster={sehirAr(kisiBul(v, m.kisiId)?.sehir)} etiket={t("yer")} kaydet={(y) => haftaMuhabirSehri(duzen.ben, hafta.id, tarih, baslikId, m.kisiId, y)} />
                  ) : (
                    m.yer || sehirAr(kisiBul(v, m.kisiId)?.sehir)
                  )}{" "}
                  /{" "}
                </b>
                {ad}
                {m.saat && <b> {vardiyaYaz(m.saat)}</b>}
                {/* Muhabire not çıktıya girmez (Next Day'deki gibi); ekranda sönük. */}
                {!belge && m.not && (
                  <small className="sonuk" title={t("muhabireNot")}>
                    {" "}
                    ({m.not})
                  </small>
                )}
              </Satir>
            );
            // Paketten gelen muhabirin satırı pakette düzenlenir.
            return kendi.some((k) => k.kisiId === m.kisiId) ? satirEl("muhabir", m.kisiId, ad, () => haftaDosyaMuhabiri(acik!.ben, hafta.id, tarih, baslikId, m.kisiId, null), yazi) : yazi;
          })}
        </>
      )}
      {!x.muhabirler.length && !d.muhabirler.length && x.muhabirTbc && (
        <>
          <Satir belge={belge} className="alt-baslik">{c("ciktiMuhabir")}</Satir>
          <BelgeSatiri duzen={!!acik} serit={<SatirSeridi ekle={() => acik?.ac("muhabir")} ekleEtiket={t("muhabirAta")} cikar={() => degis((y) => ({ ...y, muhabirTbc: undefined }))} />}>
            <Satir belge={belge} data-tbc-satir>{TBC}</Satir>
          </BelgeSatiri>
        </>
      )}
      {!!x.teams?.length && (
        <>
          <Satir belge={belge} className="alt-baslik" data-baslik-teams>
            <bdi>TEAMS</bdi>
          </Satir>
          {x.teams.map((y) => {
            const [yazi] = gelismeTeamAdlari({ teams: [y] }, v);
            return satirEl("team", teamAnahtari(y), yazi, () => bag.kutuYaz({ teams: (d.teams ?? []).filter((z) => teamAnahtari(z) !== teamAnahtari(y)) }), <Satir belge={belge}>{yazi}</Satir>);
          })}
        </>
      )}
      {!!x.program?.length && satirEl("program", "program", c("schedule"), () => bag.kutuYaz({ program: [] }), <GelismeProgrami g={x} />)}
      {x.live && (
        <BelgeSatiri duzen={!!acik} serit={<SatirSeridi cikar={() => degis((y) => ({ ...y, live: undefined }))} />}>
          <Satir belge={belge}>
            <b data-live-satir>LIVE</b>
          </Satir>
        </BelgeSatiri>
      )}
    </div>
  );
}

type Acik = "muhabir" | "oneri" | "gelen" | "kat" | "son" | "canli" | "nafize" | BagOgesi;

/* Dosyanın açabileceği pencereler; araç düğmeleri ve hızlı ekleme satırının "/" menüsü aynı yeri açar. */
export function useDosyaPenceresi(ben: Kisi | undefined, hafta: HaftalikPlan, tarih: string, baslikId: string): [(a: Acik) => void, ReactNode] {
  const [acik, setAcik] = useState<Acik | null>(null);
  const kapat = () => setAcik(null);
  if (!ben || !acik) return [setAcik, null];
  const el =
    typeof acik === "object" ? (
      <DosyaBaglaPenceresi ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} oge={acik} kapat={kapat} />
    ) : acik === "muhabir" ? (
      <DosyaMuhabirPenceresi ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} kapat={kapat} />
    ) : acik === "oneri" || acik === "gelen" ? (
      <DosyaOneriPenceresi ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} yalnizDosya={acik === "gelen"} kapat={kapat} />
    ) : acik === "kat" ? (
      <DosyaKatPenceresi ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} kapat={kapat} />
    ) : acik === "son" ? (
      <DosyaSonGelismeler ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} kapat={kapat} />
    ) : (
      <DosyaCanliNafize h={hafta} tarih={tarih} baslikId={baslikId} tur={acik} kapat={kapat} />
    );
  return [setAcik, el];
}

function DosyaBaglaPenceresi({ ben, hafta, tarih, baslikId, oge, kapat }: { ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; oge: BagOgesi; kapat: () => void }) {
  const bag = haftaBagi(ben, hafta, tarih, baslikId, true);
  return <BaglaPenceresi bag={bag} {...oge} idler={bagIdleri(bag, oge.tur, oge.id)} kapat={kapat} />;
}

/* Dosyanın öneri adayları: bu haftaya düşen, karar bekleyen ve gündeme girmemiş öneriler ile takipler; önce bu dosyaya ya da bu güne gelenler. */
export const dosyaAdaylari = (d: Durum, h: HaftalikPlan, tarih: string, baslikId: string) => {
  const aday = (o: Oneri) =>
    !botTakibi(o) && !oneriYeri(d, o) && (oneriSekmesi(d, o) === "karar" || o.durum === "takip") && (oneriHaftada(o, h) || (o.durum === "takip" && !o.arsiv));
  const liste = d.oneriler.filter(aday);
  const dosyanin = liste.filter((o) => !!baslikId && o.baslikId === baslikId);
  const gunun = liste.filter((o) => !dosyanin.includes(o) && !!tarih && (o.hedefTarih === tarih || (!!o.bitisTarih && o.hedefTarih! <= tarih && tarih <= o.bitisTarih)));
  return { dosyanin, gunun, digerleri: liste.filter((o) => !dosyanin.includes(o) && !gunun.includes(o)) };
};

/* Dosyanın araç düğmeleri (plan ekranında dosya başlığının yanında, belgede şeritte). */
export function DosyaAraclari({ ben, hafta, tarih, baslikId, ac }: { ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; ac: (a: Acik) => void }) {
  const { t } = useDil();
  const v = useVeri();
  if (!haftalikDuzenler(ben, hafta)) return null;
  const { dosyanin, gunun, digerleri } = dosyaAdaylari(v, hafta, tarih, baslikId);
  const kilitli = haftaDosyasiKilitli(hafta, tarih, baslikId);
  const degerlendirir = yapabilir(ben, "oneriDegerlendir");
  return (
    <span className="dosya-araclari" data-dosya-araclari={baslikId}>
      {degerlendirir && dosyanin.length > 0 && (
        <span data-dosya-gelen>
          <IkonDugme ikon={<Lightbulb size={15} />} etiket={`${t("buBasligaGelenOneriler")} · ${dosyanin.length}`} onClick={() => ac("gelen")} />
        </span>
      )}
      {degerlendirir && dosyanin.length + gunun.length + digerleri.length > 0 && (
        <span data-dosya-oneriden-al>
          <IkonDugme ikon={<Users size={15} />} etiket={`${t("onerilerdenAl")} · ${dosyanin.length + gunun.length + digerleri.length}`} onClick={() => ac("oneri")} />
        </span>
      )}
      {!kilitli && (
        <span data-dosya-muhabir-ac>
          <IkonDugme ikon={<UserPlus size={15} />} etiket={t("muhabirAta")} onClick={() => ac("muhabir")} />
        </span>
      )}
      {tarih && (
        <span data-dosya-canli-ekle>
          <IkonDugme ikon={<Radio size={15} />} etiket={t("canliEkle")} onClick={() => ac("canli")} />
        </span>
      )}
      {tarih && (
        <span data-dosya-nafize-ekle>
          <IkonDugme ikon={<Radio size={15} className="yon" />} etiket={t("nafizeEkle")} onClick={() => ac("nafize")} />
        </span>
      )}
      <span data-dosya-son-gelismeler>
        <IkonDugme ikon={<Sparkles size={15} />} etiket={t("yzTakipMetni")} onClick={() => ac("son")} />
      </span>
      {!dosyaMasasi(baslikId) && (
        <span data-dosya-kat>
          <IkonDugme ikon={<Combine size={15} />} etiket={t("baslikaKat")} onClick={() => ac("kat")} />
        </span>
      )}
    </span>
  );
}

/* Dosyanın muhabir kutusu, ekibi, LIVE'ı ve Schedule'u: plan ekranının kartındakilerin aynısı, belgeden açılan pencerede. */
function DosyaMuhabirPenceresi({ ben, hafta, tarih, baslikId, kapat }: { ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const bag = haftaBagi(ben, hafta, tarih, baslikId, true);
  const konu = baslikBul(v, baslikId)?.ad ?? "";
  const liste = hafta.kalemler.filter((k) => (k.tarih ?? "") === tarih && k.baslikId === baslikId);
  return (
    <Pencere baslik={t("muhabirAta")} alt={<Icerik>{konu}</Icerik>} kapat={kapat}>
      <div data-dosya-muhabir-formu>
        <DosyaMuhabirleri ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} muhabirler={dosyaMuhabirleri(bag, liste, dosyaGorevPaketleri(v, hafta, tarih, baslikId))} konu={konu} bag={bag} pencerede />
        <ProgramKutusu bag={bag} />
        <div className="form-alt">
          <button type="button" className="dugme" onClick={kapat} data-muhabir-tamam>
            {t("bagTamam")}
          </button>
        </div>
      </div>
    </Pencere>
  );
}

/* Dosyanın gün içindeki sırası ve plandan çıkarılması; kartta ve belgenin şeridinde aynı. Sıra dosyanın o gün ilk geçtiği
 * kalemden; kalemsiz dosya (yalnız muhabir ya da canlı) sıralanmaz. */
export const dosyaSirasi = (t: (k: Anahtar) => string, ben: Kisi, hafta: HaftalikPlan, tarih: string, baslikId: string, sirali: string[]) => {
  const yer = sirali.indexOf(baslikId);
  const cikabilir = haftaDosyaCikarilabilir(hafta, tarih, baslikId);
  return {
    yukari: yer > 0,
    asagi: yer >= 0 && yer < sirali.length - 1,
    tasi: (yon: -1 | 1) => {
      const komsu = sirali[yer + yon];
      if (yer < 0 || !komsu) return;
      if (yon < 0) dosyaSurukle(ben, hafta.id, { tarih, baslikId }, { tarih, onceBaslikId: komsu });
      else dosyaSurukle(ben, hafta.id, { tarih, baslikId: komsu }, { tarih, onceBaslikId: baslikId });
    },
    cikabilir,
    cikar: () => {
      if (!cikabilir) return bildir(t("paketliBaslikCikmaz"));
      if (confirm(t("baslikCikarilsinMi"))) haftaDosyaCikar(ben, hafta.id, tarih, baslikId);
    },
  };
};

export function DosyaPaylas({ hafta, tarih, baslikId }: { hafta: HaftalikPlan; tarih: string; baslikId: string }) {
  const v = useVeri();
  return (
    <PaylasMenusu
      dugmeSinifi="dugme dugme-sade dugme-ikon"
      dosyaAdi="dosya"
      icerik={{
        baslik: baslikBul(v, baslikId)?.ad ?? "",
        satirlar: hafta.kalemler
          .filter((k) => (k.tarih ?? "") === tarih && k.baslikId === baslikId && gundemde(k))
          .flatMap((k) => [k.metin.trim() && [k.yer, k.metin].filter(Boolean).join(" / "), k.paketBasligi && `PKG: ${k.paketBasligi}`])
          .filter((x): x is string => !!x)
          .concat(
            gunCanlilari(hafta, tarih)
              .filter((c) => c.baslikId === baslikId)
              .map((c) => `LIVE: ${[c.konu, c.yer, c.saat && `${c.saat} GMT`].filter(Boolean).join(" · ")}`),
          ),
      }}
    />
  );
}

/* Öneri ve takiplerden al: seçilen öneri bu gün ve dosyayla gündeme eklenir (Weekly'nin "Gündeme ekle" formu). */
function OneriSatiri({ o, sec }: { o: Oneri; sec: (o: Oneri) => void }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  return (
    <li className="oneriden-al-satir" data-oneriden-al={o.id}>
      <div className="ad">
        <small>
          {o.muhabirId ? ad(kisiBul(v, o.muhabirId)) : <OneriKaynagi oneri={o} d={v} />}
          {o.hedefTarih && ` · ${tarihYaz(o.hedefTarih, dil, "kisa")}`}
        </small>
        <b>
          <Icerik blok>{o.haberBasligi}</Icerik>
        </b>
        {o.gelisme && <Icerik blok>{o.gelisme}</Icerik>}
        {o.paketBasligi && (
          <small>
            PKG · <Icerik>{o.paketBasligi}</Icerik>
          </small>
        )}
      </div>
      <button type="button" className="dugme dugme-kucuk" onClick={() => sec(o)} data-oneriden-ekle={o.id}>
        {t("gundemeEkle")}
      </button>
    </li>
  );
}

/* Dosyaya gelen öneriler, dosya kartının içinde (Next Day başlığının "Bu başlığa gelen öneriler"i gibi). */
export function DosyaGelenOneriler({ ben, hafta, tarih, baslikId, oneriler }: { ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; oneriler: Oneri[] }) {
  const { t } = useDil();
  const [secili, setSecili] = useState<Oneri | null>(null);
  return (
    <>
      <ul className="liste oneriden-al">{oneriler.map((o) => <OneriSatiri key={o.id} o={o} sec={setSecili} />)}</ul>
      {secili && (
        <Pencere baslik={t("gundemeEkle")} kapat={() => setSecili(null)}>
          <GundemeEkle ben={ben} hafta={hafta} oneri={secili} yer={{ tarih, baslikId }} kapat={() => setSecili(null)} />
        </Pencere>
      )}
    </>
  );
}

function DosyaOneriPenceresi({ ben, hafta, tarih, baslikId, yalnizDosya, kapat }: { ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; yalnizDosya: boolean; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const [secili, setSecili] = useState<Oneri | null>(null);
  const { dosyanin, gunun, digerleri } = dosyaAdaylari(v, hafta, tarih, baslikId);
  if (secili)
    return (
      <Pencere baslik={t("gundemeEkle")} kapat={() => setSecili(null)}>
        <GundemeEkle ben={ben} hafta={hafta} oneri={secili} yer={{ tarih, baslikId }} kapat={kapat} />
      </Pencere>
    );
  const grup = (baslik: Anahtar, l: Oneri[]) =>
    l.length > 0 && (
      <>
        <h3 className="pencere-ara-baslik">{t(baslik)}</h3>
        <ul className="liste oneriden-al">{l.map((o) => <OneriSatiri key={o.id} o={o} sec={setSecili} />)}</ul>
      </>
    );
  return (
    <Pencere baslik={t(yalnizDosya ? "buBasligaGelenOneriler" : "onerilerdenAl")} alt={<Icerik>{baslikBul(v, baslikId)?.ad}</Icerik>} kapat={kapat}>
      {grup("buBasligaGelenOneriler", dosyanin)}
      {!yalnizDosya && grup("buPlanaGelenOneriler", gunun)}
      {!yalnizDosya && grup("digerGunlerinOnerileri", digerleri)}
    </Pencere>
  );
}

/* Dosyayı aynı günün başka dosyasına katar (Next Day'in "Başka başlığa kat"ı). */
function DosyaKatPenceresi({ ben, hafta, tarih, baslikId, kapat }: { ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const adi = (id: string) => baslikBul(v, id)?.ad ?? "";
  const hedefler = [
    ...new Set(
      [...hafta.kalemler, ...(hafta.canlilar ?? []), ...(hafta.nafizeler ?? [])]
        .filter((x) => (x.tarih ?? "") === tarih && x.baslikId && x.baslikId !== baslikId)
        .map((x) => x.baslikId as string),
    ),
  ];
  return (
    <Pencere baslik={t("baslikaKat")} alt={<Icerik>{adi(baslikId)}</Icerik>} kapat={kapat}>
      <div className="dugmeler dikey" data-kat-hedefleri>
        {hedefler.map((id) => (
          <button
            key={id}
            type="button"
            className="dugme dugme-ikincil"
            data-kat-hedef={id}
            onClick={() => {
              kapat();
              if (!confirm(t("baslikKatilsinMi", { katilan: adi(baslikId), hedef: adi(id) }))) return;
              if (haftaDosyaKat(ben, hafta.id, tarih, baslikId, id)) bildir(t("baslikKatildi"));
            }}
          >
            <Icerik>{adi(id)}</Icerik>
          </button>
        ))}
      </div>
    </Pencere>
  );
}

/* Son gelişmeler (yapay zeka) dosyaya kalem olarak; kaynak alıntılanan siteler (medya). */
function DosyaSonGelismeler({ ben, hafta, tarih, baslikId, kapat }: { ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const b = baslikBul(v, baslikId);
  if (!b) return null;
  return (
    <Pencere baslik={t("yzTakipMetni")} alt={<Icerik>{b.ad}</Icerik>} kapat={kapat}>
      <YzSonGelismeler
        baslik={b.ad}
        baslikId={b.id}
        ekleMetni={t("yzGelismeOlarakEkle")}
        ekle={(s) => {
          const id = kalemKaydet(ben, hafta.id, { tarih, baslikId, metin: s.metin, tur: "haber", bicimler: [], muhabirler: [], kaynakTuru: "medya", kaynakAdi: kaynakAdlari(s) });
          if (id) {
            bildir(t("bKaydedildi"));
            kapat();
          }
        }}
      />
    </Pencere>
  );
}

/*
 * Dosyanın hızlı ekleme satırı (Next Day belgesindeki gibi): yazıp Enter kalem ("YER / metin"
 * ise yer ayrılır); "/" menüsü kalem, PKG, muhabir ve canlı pencerelerini açar.
 */
export function HizliKalem({ ben, hafta, tarih, baslikId, sonra, kalemAc, ac }: { ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; sonra?: string; kalemAc: (pkg: boolean) => void; ac: (a: Acik) => void }) {
  const { t } = useDil();
  const [yazi, setYazi] = useState("");
  const [secili, setSecili] = useState(0);
  if (!haftalikDuzenler(ben, hafta)) return null;
  const menu = yazi.startsWith("/");
  const secenekler: [Anahtar, () => void][] = [
    ["kalemEkle", () => kalemAc(false)],
    ["pkgEkle", () => kalemAc(true)],
    ["muhabirAta", () => ac("muhabir")],
    ...(tarih ? ([["canliEkle", () => ac("canli")], ["nafizeEkle", () => ac("nafize")]] as [Anahtar, () => void][]) : []),
  ];
  const ara = yazi.slice(1).trim().toLocaleLowerCase();
  const uyan = secenekler.filter(([k]) => !ara || t(k).toLocaleLowerCase().includes(ara));
  const sec = (f: () => void) => {
    setYazi("");
    f();
  };
  const ekle = () => {
    const ham = yazi.trim();
    if (!ham) return;
    const i = ham.indexOf(" / ");
    const yer = i > 0 && i < 30 ? ham.slice(0, i).trim() : undefined;
    const govde = yer ? ham.slice(i + 3).trim() : ham;
    if (!govde) return;
    if (kalemKaydet(ben, hafta.id, { tarih, baslikId: baslikId || undefined, yer, metin: govde, tur: "haber", bicimler: [], muhabirler: [] }, sonra)) setYazi("");
  };
  return (
    <div className="hizli-ekle">
      <input
        {...icerikAlani}
        value={yazi}
        placeholder={t("hizliEkleYer")}
        aria-label={t("hizliEkleYer")}
        onChange={(e) => {
          setYazi(e.target.value);
          setSecili(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setYazi("");
          if (menu && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            setSecili((x) => (x + (e.key === "ArrowDown" ? 1 : uyan.length - 1)) % Math.max(uyan.length, 1));
          }
          if (e.key === "Enter") {
            e.preventDefault();
            if (menu) uyan[secili] && sec(uyan[secili][1]);
            else ekle();
          }
        }}
        data-hf-hizli-ekle={`${tarih}|${baslikId}`}
      />
      {menu && uyan.length > 0 && (
        <div className="hizli-menu" role="listbox">
          {uyan.map(([k, f], i) => (
            <button key={k} type="button" role="option" aria-selected={i === secili} className={i === secili ? "secili" : ""} onMouseDown={(e) => e.preventDefault()} onClick={() => sec(f)} data-hizli-secenek={k}>
              {t(k)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
