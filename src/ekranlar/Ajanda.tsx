import { ciktiDili } from "../ornekDili";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Copy, ExternalLink, FileDown, Plus, Trash2, Upload } from "lucide-react";
import {
  AJANDA_BICIMLERI,
  AJANDA_DURUMLARI,
  AJANDA_ISLEMELERI,
  AJANDA_MASALARI,
  ajandaDosyasiOku,
  ajandaListesi,
  ajandaSirasi,
  ajandadaAra,
  ajandaYaklasanlar,
  aralikta,
  ayBasi,
  ayKaydir,
  aySonu,
  gundeMi,
  haftaBasiAjanda,
  islemeSirali,
  kacinciGun,
  masaTonu,
} from "../ajanda";
import { Bos, Icerik, Pencere, bildir, icerikAlani } from "../bilesenler/Parcalar";
import { SaatGirdisi, TarihGirdisi } from "../bilesenler/TarihSaat";
import { wordIndir } from "../bilesenler/indir";
import { aralikYaz, ayAdi, gunAdi, metin, tarihYaz, useDil, type Anahtar } from "../dil";
import { ajandaIceAktar, ajandaKaydet, ajandaSil } from "../eylemler";
import { GERCEK } from "../kip";
import { bugun, gunEkle, simdi } from "../tarih";
import type { AjandaBicimi, AjandaDurumu, AjandaIsleme, AjandaKaydi, AjandaMasasi, Kisi } from "../veri";
import { useVeri } from "../veri";
import { useAdimDurumu } from "../yol";

/*
 * Haber ajandası (kullanıcı: Gündem takibi dursun, kurumun ayrı planlayıcısının yerine ayrı sekme).
 * Planlayıcının düzeni: üstte Gün/Hafta/Ay, önceki/bugün/sonraki, arama, masa çipleri; gün
 * görünümünde öncelik grupları ve yanda yaklaşanlar, haftada yedi sütun, ayda takvim ızgarası.
 * Karta basınca düzenleme penceresi. Kurallar ajanda.ts'te.
 */

type Gorunum = "gun" | "hafta" | "ay";
const GORUNUM_ADI: Record<Gorunum, Anahtar> = { gun: "ajGun", hafta: "ajHafta", ay: "ajAy" };
const masaAdi = (m: AjandaMasasi) => `ajM_${m}` as Anahtar;
const bicimAdi = (b: AjandaBicimi) => `ajB_${b}` as Anahtar;
const durumAdi = (d: AjandaDurumu) => `ajD_${d}` as Anahtar;
const oncelikAdi = (p: 1 | 2 | 3) => `ajP${p}` as Anahtar;
const DURUM_TONU: Record<AjandaDurumu, string> = { idea: "", assigned: "vurgu", progress: "uyari", ready: "iyi", published: "iyi" };
/* Masa rengi tek değişkenden; açık ve koyu temada okunur kalsın diye doygunluk ve açıklık CSS'te. */
const masaRengi = (m: AjandaMasasi) => ({ "--aj-ton": String(masaTonu(m)) }) as CSSProperties;

export default function Ajanda({ ben }: { ben: Kisi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const B = bugun();
  const liste = useMemo(() => ajandaListesi(v, !GERCEK, B), [v, B]);
  const [gorunum, setGorunum] = useAdimDurumu<Gorunum>("ajanda:gorunum", "hafta");
  const [imlec, setImlec] = useAdimDurumu<string>("ajanda:gun", B);
  const [masalar, setMasalar] = useAdimDurumu<AjandaMasasi[]>("ajanda:masalar", []);
  const [q, setQ] = useState("");
  const [form, setForm] = useState<AjandaKaydi | "yeni" | null>(null);
  const dosya = useRef<HTMLInputElement>(null);

  const suzulmus = useMemo(
    () => liste.filter((k) => (!masalar.length || masalar.includes(k.masa)) && ajandadaAra(k, q)),
    [liste, masalar, q],
  );
  const [bas, son] =
    gorunum === "gun" ? [imlec, imlec] : gorunum === "hafta" ? [haftaBasiAjanda(imlec), gunEkle(haftaBasiAjanda(imlec), 6)] : [ayBasi(imlec), aySonu(imlec)];
  const aralik = gorunum === "gun" ? tarihYaz(imlec, dil, "tam") : gorunum === "hafta" ? aralikYaz(bas, son, dil) : ayAdi(imlec, dil, "yil");
  const kaydir = (n: number) => setImlec(gorunum === "gun" ? gunEkle(imlec, n) : gorunum === "hafta" ? gunEkle(imlec, 7 * n) : ayKaydir(imlec, n));
  const masaSec = (m: AjandaMasasi) => setMasalar((l) => (l.includes(m) ? l.filter((x) => x !== m) : [...l, m]));
  const araliktakiler = suzulmus.filter((k) => aralikta(k, bas, son));

  const iceAktar = async (f: File) => {
    const gelen = ajandaDosyasiOku(await f.text(), simdi());
    if (!gelen?.length) return bildir(t("ajDosyaOkunamadi"));
    const r = ajandaIceAktar(ben, gelen);
    bildir(r && (r.yeni || r.guncel) ? t("ajIceAktarildi", { y: String(r.yeni), g: String(r.guncel) }) : t("ajDegisiklikYok"));
  };

  /* Brifing ve Word aynı sıradan: gün gün, gün içinde öncelik ve saat. Belge Arapça (kurumun çıktısı gibi). */
  const gunler = Array.from({ length: Math.round((Date.parse(son) - Date.parse(bas)) / 864e5) + 1 }, (_, i) => gunEkle(bas, i));
  const gunluk = gunler.map((g) => ({ g, l: suzulmus.filter((k) => gundeMi(k, g)).sort(ajandaSirasi) })).filter((x) => x.l.length);
  const ar = (k: Anahtar) => metin(k, ciktiDili());
  const satirAr = (k: AjandaKaydi) =>
    [k.baslik, [k.yer, k.saat ? `${k.saat} GMT` : "", k.tbc ? ar("ajTbc") : ""].filter(Boolean).join(" · ")].filter(Boolean).join(" — ");
  const brifingKopyala = async () => {
    const yazi = [`${ar("gdAjanda")} · ${gorunum === "gun" ? tarihYaz(imlec, ciktiDili(), "tam") : aralikYaz(bas, son, ciktiDili())}`, ""]
      .concat(gunluk.flatMap(({ g, l }) => [`${gunAdi(g, ciktiDili())} ${tarihYaz(g, ciktiDili(), "uzun")}`, ...l.map((k) => `• ${satirAr(k)}`), ""]))
      .join("\n");
    try {
      await navigator.clipboard.writeText(yazi);
      bildir(t("ajKopyalandi"));
    } catch {
      bildir(t("ajDosyaOkunamadi"));
    }
  };
  const kac = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const wordAl = () => {
    const govde =
      `<h1>${kac(ar("gdAjanda"))}</h1><p class="kirmizi ortali">${kac(gorunum === "gun" ? tarihYaz(imlec, ciktiDili(), "tam") : aralikYaz(bas, son, ciktiDili()))}</p>` +
      gunluk
        .map(
          ({ g, l }) =>
            `<h2>${kac(`${gunAdi(g, ciktiDili())} ${tarihYaz(g, ciktiDili(), "uzun")}`)}</h2>` +
            l
              .map(
                (k) =>
                  `<p><b>${kac(k.baslik)}</b>${k.yer || k.saat ? ` — ${kac([k.yer, k.saat ? `${k.saat} GMT` : ""].filter(Boolean).join(" · "))}` : ""}${k.tbc ? ` <span class="kirmizi-yazi">(${kac(ar("ajTbc"))})</span>` : ""}</p>` +
                  (k.ozet ? `<p>${kac(k.ozet)}</p>` : ""),
              )
              .join(""),
        )
        .join("");
    wordIndir(`ajanda-${bas}${son !== bas ? `-${son}` : ""}.doc`, ar("gdAjanda"), govde);
  };

  return (
    <div className="ajanda" data-ajanda>
      <div className="aj-ust">
        <div className="aj-seg" role="group" aria-label={t("gdAjanda")}>
          {(["gun", "hafta", "ay"] as Gorunum[]).map((g) => (
            <button key={g} type="button" aria-pressed={gorunum === g} onClick={() => setGorunum(g)} data-aj-gorunum={g}>
              {t(GORUNUM_ADI[g])}
            </button>
          ))}
        </div>
        <div className="aj-gezin">
          <button type="button" className="dugme dugme-ikincil dugme-ikon" onClick={() => kaydir(-1)} aria-label={t("ajOnceki")} title={t("ajOnceki")}>
            <ChevronLeft size={16} className="yon" />
          </button>
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setImlec(B)} data-aj-bugun>
            {t("bugun")}
          </button>
          <button type="button" className="dugme dugme-ikincil dugme-ikon" onClick={() => kaydir(1)} aria-label={t("ajSonraki")} title={t("ajSonraki")}>
            <ChevronRight size={16} className="yon" />
          </button>
          <h3 className="aj-aralik" aria-live="polite" data-aj-aralik>
            {aralik}
          </h3>
        </div>
        <span className="bosluk-esnek" />
        <div className="aj-araclar">
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => void brifingKopyala()} disabled={!gunluk.length} data-aj-brifing>
            <Copy size={14} /> {t("ajBrifingKopyala")}
          </button>
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={wordAl} disabled={!gunluk.length} data-aj-word>
            <FileDown size={14} /> Word
          </button>
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => dosya.current?.click()} data-aj-ice-aktar>
            <Upload size={14} /> {t("ajIceAktar")}
          </button>
          <input
            ref={dosya}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void iceAktar(f);
            }}
            data-aj-dosya
          />
          <button type="button" className="dugme dugme-kucuk" onClick={() => setForm("yeni")} data-aj-ekle>
            <Plus size={14} /> {t("ajEkle")}
          </button>
        </div>
      </div>
      <input className="girdi aj-ara" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("ajAra")} aria-label={t("ajAra")} dir="auto" data-aj-ara />
      <div className="aj-masalar" role="group" aria-label={t("ajMasa")}>
        <button type="button" className="aj-cip" aria-pressed={!masalar.length} onClick={() => setMasalar([])} data-aj-masa="hepsi">
          {t("ajTumMasalar")}
        </button>
        {AJANDA_MASALARI.map(({ id }) => (
          <button key={id} type="button" className="aj-cip aj-masa" style={masaRengi(id)} aria-pressed={masalar.includes(id)} onClick={() => masaSec(id)} data-aj-masa={id}>
            <i className="aj-nokta" /> {t(masaAdi(id))}
          </button>
        ))}
      </div>
      {gorunum === "gun" && <GunGorunumu liste={suzulmus} tum={liste} gun={imlec} B={B} ac={setForm} haftaya={() => setGorunum("hafta")} />}
      {gorunum === "hafta" && <HaftaGorunumu liste={suzulmus} bas={bas} B={B} ac={setForm} gunAc={(g) => (setImlec(g), setGorunum("gun"))} />}
      {gorunum === "ay" && <AyGorunumu liste={suzulmus} ay={imlec} B={B} gunAc={(g) => (setImlec(g), setGorunum("gun"))} />}
      {gorunum !== "gun" && !araliktakiler.length && <Bos kucuk metin={t("ajBosGun")} />}
      {form && <AjandaPenceresi ben={ben} k={form === "yeni" ? undefined : form} gun={imlec} kapat={() => setForm(null)} />}
    </div>
  );
}

/* --- Kart: gün görünümünde geniş, haftada dar --- */

function Kart({ k, gun, ac, dar = false }: { k: AjandaKaydi; gun: string; ac: (k: AjandaKaydi) => void; dar?: boolean }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const kacinci = kacinciGun(k, gun);
  const sahip = k.sahip ? v.kisiler.find((x) => x.id === k.sahip) : undefined;
  const isleme = islemeSirali(k);
  const kaynaklar = k.kaynaklar?.length ? k.kaynaklar : k.kaynak ? [{ ad: "", url: k.kaynak }] : [];
  const alan = (u: string) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "");
    } catch {
      return u;
    }
  };
  return (
    <article className={`aj-kart${dar ? " dar" : ""} oncelik-${k.oncelik}`} style={masaRengi(k.masa)} data-aj-kayit={k.id}>
      <button type="button" className="aj-kart-ac" onClick={() => ac(k)} aria-label={`${t("ajDuzenle")}: ${k.baslik}`} />
      {!dar && (
        <div className="aj-kart-saat">
          <b>{k.saat ? `${k.saat} GMT` : t("ajButunGun")}</b>
          <span className={`aj-p p${k.oncelik}`} title={t(oncelikAdi(k.oncelik))}>
            P{k.oncelik}
          </span>
        </div>
      )}
      <div className="aj-kart-govde">
        {dar && (
          <div className="aj-kart-rozetler">
            <span className={`aj-p p${k.oncelik}`} title={t(oncelikAdi(k.oncelik))}>
              P{k.oncelik}
            </span>
            {k.tbc && <span className="aj-etiket kesik">TBC</span>}
          </div>
        )}
        <h4 className="aj-kart-baslik">
          <Icerik>{k.baslik}</Icerik>
        </h4>
        {!dar && k.ozet && (
          <p className="aj-kart-ozet">
            <Icerik blok>{k.ozet}</Icerik>
          </p>
        )}
        {!dar && k.aci && (
          <p className="aj-kart-aci">
            <Icerik blok>{k.aci}</Icerik>
          </p>
        )}
        <div className="aj-kart-alt">
          <span className="aj-etiket aj-masa-etiket">
            <i className="aj-nokta" /> {t(masaAdi(k.masa))}
          </span>
          {dar ? (
            <span className="soluk">{t(durumAdi(k.durum))}</span>
          ) : (
            <>
              <span className="aj-etiket">{t(bicimAdi(k.bicim))}</span>
              {k.yer && (
                <span className="aj-etiket">
                  <Icerik>{k.yer}</Icerik>
                </span>
              )}
              {k.tbc && <span className="aj-etiket kesik">{t("ajTbc")}</span>}
              {kacinci && <span className="aj-etiket">{t("ajKacinci", { i: String(kacinci[0]), n: String(kacinci[1]) })}</span>}
              {isleme.map((x) => (
                <span key={x} className="aj-etiket isleme">
                  {x}
                </span>
              ))}
              {sahip && <span className="aj-etiket">{ad(sahip)}</span>}
              {kaynaklar.map((x) => (
                <a key={x.url} className="aj-kaynak" href={x.url} target="_blank" rel="noopener noreferrer">
                  {x.ad || alan(x.url)} <ExternalLink size={11} />
                </a>
              ))}
            </>
          )}
        </div>
      </div>
      {!dar && <span className={`rozet ${DURUM_TONU[k.durum] ? `rozet-${DURUM_TONU[k.durum]}` : "rozet-cizgi"} aj-durum`}>{t(durumAdi(k.durum))}</span>}
    </article>
  );
}

function GunGorunumu({ liste, tum, gun, B, ac, haftaya }: { liste: AjandaKaydi[]; tum: AjandaKaydi[]; gun: string; B: string; ac: (k: AjandaKaydi) => void; haftaya: () => void }) {
  const { t, dil } = useDil();
  const l = liste.filter((k) => gundeMi(k, gun)).sort(ajandaSirasi);
  const yaklasan = ajandaYaklasanlar(tum, B);
  return (
    <div className="aj-gun" data-aj-gun={gun}>
      <div className="aj-gun-ana">
        {l.length ? (
          <>
            <div className="aj-sayilar">
              <span>
                <b>{l.length}</b> {t("ajSayKayit")}
              </span>
              <span>
                <b>{l.filter((k) => k.oncelik === 1).length}</b> {t("ajSayManset")}
              </span>
              <span>
                <b>{l.filter((k) => !k.sahip).length}</b> {t("ajSaySahipsiz")}
              </span>
              <span>
                <b>{l.filter((k) => k.durum === "ready" || k.durum === "published" || k.bicim === "live").length}</b> {t("ajSayHazir")}
              </span>
            </div>
            {([1, 2, 3] as const).map((p) => {
              const g = l.filter((k) => k.oncelik === p);
              return g.length ? (
                <section key={p} className="aj-grup" data-aj-oncelik={p}>
                  <h4 className="aj-grup-bas">
                    {t(oncelikAdi(p))} <span>{g.length}</span>
                  </h4>
                  {g.map((k) => (
                    <Kart key={k.id} k={k} gun={gun} ac={ac} />
                  ))}
                </section>
              ) : null;
            })}
          </>
        ) : (
          <div className="aj-bos">
            <b>{t("ajBosGun")}</b>
            <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={haftaya}>
              {t("ajHaftayiGor")}
            </button>
          </div>
        )}
      </div>
      <aside className="aj-yaklasan" data-aj-yaklasan>
        <h4>{t("ajYaklasanlar")}</h4>
        <p className="soluk">{t("ajYaklasanAlt")}</p>
        <ol>
          {yaklasan.map((k) => (
            <li key={k.id} style={masaRengi(k.masa)}>
              <button type="button" onClick={() => ac(k)}>
                <span className="aj-yaklasan-gun">
                  <b>{tarihYaz(k.tarih, dil)}</b>
                  <small>{t("ajGunSonra", { n: String(Math.round((Date.parse(k.tarih) - Date.parse(B)) / 864e5)) })}</small>
                </span>
                <span className="aj-yaklasan-ad">
                  <Icerik>{k.baslik}</Icerik>
                  <span className="aj-etiket aj-masa-etiket">
                    <i className="aj-nokta" /> {t(masaAdi(k.masa))}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}

function HaftaGorunumu({ liste, bas, B, ac, gunAc }: { liste: AjandaKaydi[]; bas: string; B: string; ac: (k: AjandaKaydi) => void; gunAc: (g: string) => void }) {
  const { t, dil } = useDil();
  return (
    <div className="aj-hafta" data-aj-hafta={bas}>
      {Array.from({ length: 7 }, (_, i) => gunEkle(bas, i)).map((g) => {
        const l = liste.filter((k) => gundeMi(k, g)).sort(ajandaSirasi);
        return (
          <section key={g} className={`aj-hafta-gun${g === B ? " bugun" : ""}`} data-aj-hafta-gun={g}>
            <button type="button" className="aj-hafta-bas" onClick={() => gunAc(g)}>
              <small>{gunAdi(g, dil)}</small>
              <b>{tarihYaz(g, dil)}</b>
              {l.length > 0 && <span className="aj-say">{l.length}</span>}
            </button>
            {l.map((k) => (
              <Kart key={k.id} k={k} gun={g} ac={ac} dar />
            ))}
            {!l.length && <span className="soluk aj-hafta-bos">{t("ajBosGun")}</span>}
          </section>
        );
      })}
    </div>
  );
}

function AyGorunumu({ liste, ay, B, gunAc }: { liste: AjandaKaydi[]; ay: string; B: string; gunAc: (g: string) => void }) {
  const { dil } = useDil();
  const ilk = haftaBasiAjanda(ayBasi(ay));
  const son = aySonu(ay);
  const hafta = Math.ceil((Math.round((Date.parse(son) - Date.parse(ilk)) / 864e5) + 1) / 7);
  const gunler = Array.from({ length: hafta * 7 }, (_, i) => gunEkle(ilk, i));
  return (
    <div className="aj-ay" data-aj-ay={ay.slice(0, 7)}>
      {gunler.slice(0, 7).map((g) => (
        <div key={g} className="aj-ay-gunadi">
          {new Intl.DateTimeFormat(dil === "ar" ? "ar" : dil === "en" ? "en-GB" : "tr", { weekday: "short" }).format(new Date(`${g}T12:00:00`))}
        </div>
      ))}
      {gunler.map((g) => {
        const l = liste.filter((k) => gundeMi(k, g)).sort(ajandaSirasi);
        return (
          <button
            key={g}
            type="button"
            className={`aj-ay-gun${g.slice(0, 7) !== ay.slice(0, 7) ? " disari" : ""}${g === B ? " bugun" : ""}`}
            onClick={() => gunAc(g)}
            data-aj-ay-gun={g}
          >
            <span className="aj-ay-no">{Number(g.slice(8))}</span>
            {l.slice(0, 3).map((k) => (
              <span key={k.id} className={`aj-ay-satir p${k.oncelik}`} style={masaRengi(k.masa)}>
                <i className="aj-nokta" />
                <Icerik>{k.baslik}</Icerik>
              </span>
            ))}
            {l.length > 3 && <small className="soluk">+{l.length - 3}</small>}
          </button>
        );
      })}
    </div>
  );
}

/* --- Ekle ve düzenle --- */

function AjandaPenceresi({ ben, k, gun, kapat }: { ben: Kisi; k?: AjandaKaydi; gun: string; kapat: () => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const [f, setF] = useState({
    baslik: k?.baslik ?? "",
    tarih: k?.tarih ?? gun,
    bitis: k?.bitis ?? "",
    saat: k?.saat ?? "",
    masa: k?.masa ?? ("world" as AjandaMasasi),
    bicim: k?.bicim ?? ("article" as AjandaBicimi),
    durum: k?.durum ?? ("idea" as AjandaDurumu),
    oncelik: k?.oncelik ?? (2 as 1 | 2 | 3),
    tbc: !!k?.tbc,
    yer: k?.yer ?? "",
    ozet: k?.ozet ?? "",
    aci: k?.aci ?? "",
    kaynak: k?.kaynak ?? "",
    isleme: k?.isleme ?? ([] as AjandaIsleme[]),
    sahip: k?.sahip ?? "",
  });
  const ayarla = <A extends keyof typeof f>(a: A, x: (typeof f)[A]) => setF((o) => ({ ...o, [a]: x }));
  const kisiler = v.kisiler.filter((x) => !x.pasif && x.birim !== "muhabir").sort((a, b) => ad(a).localeCompare(ad(b)));
  const kaydet = () => {
    const id = ajandaKaydet(ben, {
      ...k,
      id: k?.id,
      baslik: f.baslik,
      tarih: f.tarih,
      bitis: f.bitis || undefined,
      saat: f.saat || undefined,
      masa: f.masa,
      bicim: f.bicim,
      durum: f.durum,
      oncelik: f.oncelik,
      tbc: f.tbc || undefined,
      yer: f.yer.trim() || undefined,
      ozet: f.ozet.trim() || undefined,
      aci: f.aci.trim() || undefined,
      kaynak: f.kaynak.trim() || undefined,
      isleme: f.isleme.length ? f.isleme : undefined,
      sahip: f.sahip || undefined,
    });
    if (id) {
      bildir(t("bKaydedildi"));
      kapat();
    }
  };
  const sil = () => {
    if (k && confirm(t("ajSilSoru")) && ajandaSil(ben, k.id)) kapat();
  };
  return (
    <Pencere
      baslik={k ? t("ajDuzenle") : t("ajEkle")}
      kapat={kapat}
      genis
      altBilgi={
        <div className="form-alt">
          {k && (
            <button type="button" className="dugme dugme-sade kotu-yazi" onClick={sil} data-aj-sil>
              <Trash2 size={14} /> {t("sil")}
            </button>
          )}
          <span className="bosluk-esnek" />
          <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
            {t("iptal")}
          </button>
          <button type="button" className="dugme" onClick={kaydet} disabled={!f.baslik.trim() || !f.tarih} data-aj-kaydet>
            {t("kaydet")}
          </button>
        </div>
      }
    >
      <div className="form aj-form" data-aj-form>
        <label>
          {t("ajBaslik")}
          <input {...icerikAlani} className="girdi" value={f.baslik} onChange={(e) => ayarla("baslik", e.target.value)} data-aj-baslik />
        </label>
        <div className="aj-form-sira">
          <label>
            {t("ajTarih")}
            <TarihGirdisi value={f.tarih} onChange={(e) => ayarla("tarih", e.target.value)} data-aj-tarih />
          </label>
          <label>
            {t("ajBitis")}
            <TarihGirdisi value={f.bitis} min={f.tarih} onChange={(e) => ayarla("bitis", e.target.value)} />
          </label>
          <label>
            {t("ajSaat")}
            <SaatGirdisi value={f.saat} onChange={(e) => ayarla("saat", e.target.value)} />
          </label>
        </div>
        <div className="aj-form-sira">
          <label>
            {t("ajMasa")}
            <select value={f.masa} onChange={(e) => ayarla("masa", e.target.value as AjandaMasasi)} data-aj-form-masa>
              {AJANDA_MASALARI.map(({ id }) => (
                <option key={id} value={id}>
                  {t(masaAdi(id))}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("ajBicim")}
            <select value={f.bicim} onChange={(e) => ayarla("bicim", e.target.value as AjandaBicimi)}>
              {AJANDA_BICIMLERI.map((b) => (
                <option key={b} value={b}>
                  {t(bicimAdi(b))}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("ajOncelik")}
            <select value={f.oncelik} onChange={(e) => ayarla("oncelik", Number(e.target.value) as 1 | 2 | 3)}>
              {([1, 2, 3] as const).map((p) => (
                <option key={p} value={p}>
                  P{p} · {t(oncelikAdi(p))}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("ajDurum")}
            <select value={f.durum} onChange={(e) => ayarla("durum", e.target.value as AjandaDurumu)} data-aj-form-durum>
              {AJANDA_DURUMLARI.map((d) => (
                <option key={d} value={d}>
                  {t(durumAdi(d))}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="aj-form-sira">
          <label>
            {t("ajYer")}
            <input {...icerikAlani} className="girdi" value={f.yer} onChange={(e) => ayarla("yer", e.target.value)} />
          </label>
          <label>
            {t("ajSahip")}
            <select value={f.sahip} onChange={(e) => ayarla("sahip", e.target.value)}>
              <option value="">{t("ajSahipYok")}</option>
              {kisiler.map((x) => (
                <option key={x.id} value={x.id}>
                  {ad(x)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="aj-onay">
          <input type="checkbox" checked={f.tbc} onChange={(e) => ayarla("tbc", e.target.checked)} /> {t("ajTbc")}
        </label>
        <fieldset className="aj-isleme">
          <legend>{t("ajIsleme")}</legend>
          {AJANDA_ISLEMELERI.map((x) => (
            <label key={x} className="aj-onay">
              <input
                type="checkbox"
                checked={f.isleme.includes(x)}
                onChange={(e) => ayarla("isleme", e.target.checked ? [...f.isleme, x] : f.isleme.filter((y) => y !== x))}
              />{" "}
              {x}
            </label>
          ))}
        </fieldset>
        <label>
          {t("ajOzet")}
          <textarea {...icerikAlani} className="girdi" rows={3} value={f.ozet} onChange={(e) => ayarla("ozet", e.target.value)} />
        </label>
        <label>
          {t("ajAci")}
          <textarea {...icerikAlani} className="girdi" rows={2} value={f.aci} onChange={(e) => ayarla("aci", e.target.value)} />
        </label>
        <label>
          {t("ajKaynak")}
          <input className="girdi" type="url" dir="ltr" value={f.kaynak} onChange={(e) => ayarla("kaynak", e.target.value)} />
        </label>
      </div>
    </Pencere>
  );
}
