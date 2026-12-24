import { postaliyiBirakir } from "./Takdir";
import { BekleyenListesi } from "../../bilesenler/BekleyenListesi";
import { useEkranKaydi } from "../../asistan/ekran";
import { Check, ChevronDown, ChevronUp, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AnmaGirdisi } from "../../bilesenler/Anma";
import { GeriBag } from "../../bilesenler/GeriBag";
import { Avatar, Kart, Pencere, bildir } from "../../bilesenler/Parcalar";
import { aralikYaz, saatYaz, tarihYaz, useDil } from "../../dil";
import { kalemKarar, toplantiNotuDuzenle, toplantiNotuEkle, toplantiNotuSil, toplantiNotuSilebilir } from "../../eylemler";
import { gundemde, haftaSonu, kalemAdi, kararAlir, kararBekleyenler, kararSayisi, karariBekler } from "../../haftalik";
import { useSekmeAdi } from "../../sekmeAdi";
import { yerelGun } from "../../tarih";
import { kisiBul, useVeri, type HaftalikKalem, type HaftalikPlan, type Karar, type Kisi } from "../../veri";
import { useAdimDurumu } from "../../yol";
import { kararVerebilir, planAdimiYapabilir, toplantiNotuGorur } from "../../yetki";
import { IkonDugme } from "../nextday/Bolumler";
import { GozdenGecirme } from "./GozdenGecirme";
import { KalemKarti } from "./Kalem";
import { HaftalikBelgesi } from "../belge/HaftalikBelge";
import { useMedya } from "../takvim/ortak";

/*
 * Weekly toplantısının çalışma ekranı (kullanıcı: toplantıda anlık not alıp
 * paketleri onaylayacağı, sonra gözden geçirip plana son halini vereceği
 * arayüz). Solda gündem kalem kalem (günler sırasıyla, sonra zamana bağlı
 * olmayanlar), ortada seçili kalemin kartı (karar, şartlı kabulün koşulu,
 * karar notu ve ek talep; plan ekranındaki kartın aynısı), sağda toplantının
 * genel notları. Klavye: ↑/↓ (j/k) kalem, 1 kabul, 2 şartlı (koşul formu),
 * 3 bilgi, 4 ret, 0 kararı kaldır, N not. Kararla bir sonraki kaleme geçer.
 */

// 2 (şartlı) koşul, 4 (ret) sebep formunu açar: düğmeye basılır.
const TUS_KARAR: Record<string, Karar> = { "1": "kabul", "3": "bilgi", "5": "nextday", "0": "bekliyor" };

/* Gündemin toplantıdaki sırası: günler sırasıyla, sonra zamana bağlı olmayanlar; günün içinde plandaki sıra. */
export const toplantiSirasi = (h: HaftalikPlan): HaftalikKalem[] =>
  h.kalemler
    .map((k, i) => ({ k, i }))
    .filter(({ k }) => gundemde(k))
    .sort((a, b) => (a.k.tarih || "9999").localeCompare(b.k.tarih || "9999") || a.i - b.i)
    .map(({ k }) => k);

const yaziAlaninda = (e: KeyboardEvent) => {
  const h = e.target as HTMLElement | null;
  return !!h && (h.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(h.tagName));
};

export default function HaftalikToplanti({ ben, hafta }: { ben: Kisi; hafta: HaftalikPlan }) {
  const { t, dil } = useDil();
  const bas = hafta.baslangic;
  useSekmeAdi(`${t("mHaftalik")} · ${t("toplantiGorunumu")}`);
  const [suzgec, setSuzgec] = useAdimDurumu<"hepsi" | "bekleyen">("toplanti:suzgec", "hepsi");
  const [gozden, setGozden] = useState(false);
  // Dar ekranda belge tam genişlikte; kaleme dokununca karar kartı pencerede.
  const dar = useMedya("(max-width: 1099px)");
  const [pencere, setPencere] = useState(false);
  const sira = toplantiSirasi(hafta);
  const [seciliId, setSeciliId] = useState<string | undefined>(() => (sira.find(karariBekler) ?? sira[0])?.id);
  const secili = sira.find((k) => k.id === seciliId);
  // Seçili gelişme plandan çıkınca seçim boşta kalmasın: listede yerini alan kaleme geçer.
  const seciliSira = useRef(0);
  useEffect(() => {
    const i = sira.findIndex((k) => k.id === seciliId);
    if (i >= 0) seciliSira.current = i;
    else if (sira.length) setSeciliId(sira[Math.min(seciliSira.current, sira.length - 1)].id);
    if (i < 0) setPencere(false);
  }, [sira, seciliId]);
  useEkranKaydi(secili ? `toplantıda seçili Weekly kalemi ${secili.id} (hafta ${hafta.id}) «${(secili.paketBasligi || secili.metin).slice(0, 100)}»` : undefined);
  const karar = kararVerebilir(ben, hafta);
  const bekleyen = kararBekleyenler(hafta).length;
  const ayrinti = useRef<HTMLDivElement>(null);
  const belge = useRef<HTMLDivElement>(null);

  // Gezinme belgedeki sırayla (günler, dosyalar, zamana bağlı olmayanlar); "Karar bekleyen"de yalnız onlar.
  const belgeSirasi = () =>
    [...(belge.current?.querySelectorAll<HTMLElement>("[data-toplanti-kalem]") ?? [])]
      .filter((e) => suzgec === "hepsi" || e.dataset.karar === "bekliyor" || e.dataset.toplantiKalem === secili?.id)
      .map((e) => e.dataset.toplantiKalem!);
  const sec = (id: string | undefined, pencereAc = false) => {
    if (!id) return;
    setSeciliId(id);
    if (pencereAc && dar) setPencere(true);
  };

  // Seçili kalem belgede görünür kalsın (klavyeyle inerken).
  useEffect(() => {
    belge.current?.querySelector(`[data-toplanti-kalem="${seciliId}"]`)?.scrollIntoView({ block: "nearest" });
  }, [seciliId]);

  // Klavye: yazı alanında ve açık pencerede çalışmaz.
  useEffect(() => {
    const dinle = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || yaziAlaninda(e) || document.querySelector("dialog[open]")) return;
      const liste = belgeSirasi();
      const i = secili ? liste.indexOf(secili.id) : -1;
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        sec(liste[Math.min(i + 1, liste.length - 1)]);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        sec(liste[Math.max(i - 1, 0)]);
      } else if (secili && !kararAlir(secili)) {
        // Gelişme seçiliyken karar tuşları yok: 4 plandan çıkarır (onayla), N not açar.
        if (e.key !== "4" && e.key !== "n" && e.key !== "N") return;
        e.preventDefault();
        ayrinti.current?.querySelector<HTMLButtonElement>(e.key === "4" ? "[data-gelisme-cikar]" : "[data-karar-notu-ac]")?.click();
      } else if (secili && karar && TUS_KARAR[e.key]) {
        e.preventDefault();
        const yeni = TUS_KARAR[e.key];
        if (!postaliyiBirakir(secili, t, yeni) || !kalemKarar(ben, hafta.id, secili.id, yeni)) return;
        // Kararla belgedeki sıradaki kaleme; "Karar bekleyen"de sıradaki karar bekleyene.
        if (yeni !== "bekliyor") sec(liste.slice(i + 1).find((id) => suzgec === "hepsi" || sira.some((k) => k.id === id && karariBekler(k))));
      } else if (secili && karar && (e.key === "2" || e.key === "4")) {
        e.preventDefault();
        ayrinti.current?.querySelector<HTMLButtonElement>(`[data-karar-dugme='${e.key === "2" ? "sartli" : "ret"}']`)?.click();
      } else if (secili && (e.key === "n" || e.key === "N")) {
        e.preventDefault();
        ayrinti.current?.querySelector<HTMLButtonElement>("[data-karar-notu-ac]")?.click();
      }
    };
    window.addEventListener("keydown", dinle);
    return () => window.removeEventListener("keydown", dinle);
  });

  // İlerleme yalnız paket önerilerinden: gelişme karar beklemez.
  const { verilen: karariVerilen, toplam } = kararSayisi(hafta);
  const komsu = (yon: 1 | -1) => {
    const liste = belgeSirasi();
    const i = secili ? liste.indexOf(secili.id) : -1;
    return liste[i + yon];
  };
  const kalemKarti = secili ? (
    <div className="toplanti-ayrinti" ref={ayrinti} data-toplanti-ayrinti>
      <div className="toplanti-gezinti">
        <IkonDugme ikon={<ChevronUp size={16} />} etiket={t("onceki")} onClick={() => sec(komsu(-1))} />
        <IkonDugme ikon={<ChevronDown size={16} />} etiket={t("sonraki")} onClick={() => sec(komsu(1))} />
      </div>
      <KalemKarti key={secili.id} ben={ben} hafta={hafta} kalem={secili} dosyaGoster kisayol={karar} />
    </div>
  ) : null;

  return (
    <div className={`toplanti${suzgec === "bekleyen" ? " yalniz-bekleyen" : ""}`} data-toplanti>
      <div className="toplanti-ust">
        <GeriBag href={`#/haftalik/${hafta.id}`} metin={t("haftalikPlanaDon")} />
        <h1 className="toplanti-baslik">
          {t("mHaftalik")} · {aralikYaz(bas, haftaSonu(bas), dil)}
        </h1>
        <span className="toplanti-ilerleme" data-toplanti-ilerleme title={t("kararVerilen", { n: karariVerilen, m: toplam })}>
          <span className="toplanti-cubuk">
            <span style={{ inlineSize: `${toplam ? (karariVerilen / toplam) * 100 : 0}%` }} />
          </span>
          <b>
            {karariVerilen}/{toplam}
          </b>
        </span>
        <div className="nd-gorunum" role="group" aria-label={t("krKarar")}>
          {(["hepsi", "bekleyen"] as const).map((s) => (
            <button key={s} type="button" aria-pressed={suzgec === s} className={suzgec === s ? "secili" : ""} onClick={() => setSuzgec(s)} data-toplanti-suzgec={s}>
              {t(s === "hepsi" ? "hepsi" : "kararBekleyen")}
              {s === "bekleyen" && bekleyen > 0 && ` · ${bekleyen}`}
            </button>
          ))}
        </div>
        {hafta.durum === "toplantida" && planAdimiYapabilir(ben, "hfKesinlestir") && (
          <button type="button" className="dugme" aria-disabled={bekleyen > 0 || undefined} title={bekleyen > 0 ? t("kesinlestirmeIcinKarar", { n: bekleyen }) : undefined} onClick={() => (bekleyen > 0 ? bildir(t("kesinlestirmeIcinKarar", { n: bekleyen })) : setGozden(true))} data-gozden-ac>
            <Check size={16} /> {t("kesinlestir")}
          </button>
        )}
      </div>
      {bekleyen > 0 && (
        <BekleyenListesi ogeler={kararBekleyenler(hafta).map((k) => ({ id: k.id, ad: k.paketBasligi?.trim() || kalemAdi(k), secici: `[data-toplanti-kalem="${k.id}"]` }))} />
      )}

      <div className="toplanti-duzen">
        {/* Planın tam metni: hareketler, ana dosyalar, günler ve dosyalar; kalem tıklanınca seçilir. */}
        <div className="toplanti-belge" ref={belge}>
          <div className="cikti-sarici">
            <HaftalikBelgesi hafta={hafta} toplanti={{ secili: seciliId, sec: (id) => sec(id, true) }} />
          </div>
        </div>
        <div className="toplanti-yan">
          {!dar && (kalemKarti ?? <p className="bos-kucuk">{t("kalemYok")}</p>)}
          {toplantiNotuGorur(ben) && <ToplantiNotlari ben={ben} planId={hafta.id} />}
        </div>
      </div>
      {dar && pencere && kalemKarti && (
        <Pencere baslik={t("toplantiGorunumu")} kapat={() => setPencere(false)}>
          {kalemKarti}
        </Pencere>
      )}
      {gozden && <GozdenGecirme ben={ben} hafta={hafta} kapat={() => setGozden(false)} />}
    </div>
  );
}

/* Toplantının genel notları: kaleme bağlı olmayan, o an alınan not. Plan ekranında da (Bolum içinde) aynı parça. */
export function ToplantiNotlari({ ben, planId, kartsiz = false }: { ben: Kisi; planId: string; kartsiz?: boolean }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [metin, setMetin] = useState("");
  const [duzenlenen, setDuzenlenen] = useState<{ id: string; metin: string } | null>(null);
  if (!toplantiNotuGorur(ben)) return null;
  const duzeltmeyiKaydet = () => duzenlenen && toplantiNotuDuzenle(ben, duzenlenen.id, duzenlenen.metin) && setDuzenlenen(null);
  const notlar = (v.toplantiNotlari ?? []).filter((n) => n.planId === planId).sort((a, b) => a.zaman.localeCompare(b.zaman));
  const ekle = () => toplantiNotuEkle(ben, planId, metin) && setMetin("");
  const icerik = (
    <>
      <ul className="toplanti-not-listesi" data-toplanti-notlari>
        {notlar.map((n) => (
          <li key={n.id} data-toplanti-notu={n.id}>
            <Avatar kisi={kisiBul(v, n.kisiId)} boy="kucuk" />
            <div className="ad">
              <small>
                <bdi>{ad(kisiBul(v, n.kisiId))}</bdi> · <bdi>{yerelGun(n.zaman) === yerelGun(new Date().toISOString()) ? saatYaz(n.zaman, dil) : `${tarihYaz(yerelGun(n.zaman), dil, "kisa")} ${saatYaz(n.zaman, dil)}`}</bdi>
              </small>
              {duzenlenen?.id === n.id ? (
                <div className="toplanti-not-yaz" data-toplanti-not-duzen>
                  <AnmaGirdisi
                    cokSatir
                    rows={2}
                    deger={duzenlenen.metin}
                    degistir={(x) => setDuzenlenen({ id: n.id, metin: x })}
                    aria-label={t("duzenle")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                        e.preventDefault();
                        duzeltmeyiKaydet();
                      } else if (e.key === "Escape") setDuzenlenen(null);
                    }}
                    data-toplanti-not-duzen-girdi
                  />
                  <span className="dugmeler">
                    <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setDuzenlenen(null)}>
                      {t("iptal")}
                    </button>
                    <button type="button" className="dugme dugme-kucuk" disabled={!duzenlenen.metin.trim()} onClick={duzeltmeyiKaydet} data-toplanti-not-kaydet>
                      {t("kaydet")}
                    </button>
                  </span>
                </div>
              ) : (
                <p dir="auto">{n.metin}</p>
              )}
            </div>
            {toplantiNotuSilebilir(ben, n) && duzenlenen?.id !== n.id && (
              <span className="dugmeler">
                <IkonDugme ikon={<Pencil size={14} />} etiket={t("duzenle")} onClick={() => setDuzenlenen({ id: n.id, metin: n.metin })} />
                <IkonDugme ikon={<Trash2 size={14} />} etiket={t("sil")} onClick={() => confirm(t("silinsinMi")) && toplantiNotuSil(ben, n.id)} />
              </span>
            )}
          </li>
        ))}
      </ul>
      <div className="toplanti-not-yaz">
        <AnmaGirdisi
          cokSatir
          rows={2}
          deger={metin}
          degistir={setMetin}
          aria-label={t("toplantiNotlari")}
          // Ctrl/⌘+Enter ekler: toplantıda fareye gitmeden.
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              ekle();
            }
          }}
          data-toplanti-not-girdi
        />
        <button type="button" className="dugme dugme-kucuk" disabled={!metin.trim()} onClick={ekle} data-toplanti-not-ekle>
          {t("ekle")}
        </button>
      </div>
    </>
  );
  return kartsiz ? icerik : <Kart baslik={`${t("toplantiNotlari")}${notlar.length ? ` · ${notlar.length}` : ""}`}>{icerik}</Kart>;
}
