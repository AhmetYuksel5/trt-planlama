import { AlertTriangle, ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Fragment, useMemo, useState, useSyncExternalStore } from "react";
import { Icerik } from "../../bilesenler/Parcalar";
import { SalonPenceresi } from "../../bilesenler/SalonPenceresi";
import { aralikYaz, ayAdi, darGunAdi, tarihYaz, useDil, type Anahtar } from "../../dil";
import { ayEkle, aySonu, bugun, gunEkle } from "../../tarih";
import { kisiBul, useVeri } from "../../veri";
import { yillikTarihYaz } from "../../yillik";
import {
  TAKVIM_KATMANLARI,
  ayHaftalari,
  eksikler,
  gerceklesen,
  gununOgeleri,
  haftaSeritleri,
  takvimOgeleri,
  type Eksik,
  type TakvimKatmani,
  type TakvimOgesi,
} from "../../yoneticiTakvimi";

/*
 * Yönetici takvimi (kullanıcı: yöneticinin en önemli takip yeri, tam sayfa; günlük planın rutini
 * gelmez, aylık ve yıllık plandan devşirilir). Ay görünümünde birkaç güne yayılan olay tek şerit,
 * tek günlük olay günün kutusunda (en çok üç, fazlası günün penceresinde); yıl görünümünde on iki ay.
 * Öğeye basınca takip kartı: kaynağı, sorumlusu, önemi, ekibi, görevlendirmesi, plandan
 * gerçekleşen. Yanda eksik kalanlar, sorumlusuyla. Kurallar yoneticiTakvimi.ts.
 */
const KATMAN_ADI: Record<TakvimKatmani, Anahtar> = { olay: "ytOlaylar", ozel: "ytOzel", saha: "ytSaha", gun: "ytGunler", yillik: "ytYillik" };
const EKSIK_ADI: Record<Eksik["tur"], Anahtar> = { ekip: "ytEksikEkip", gorev: "ytEksikGorev", aylikYok: "ytEksikAylik" };
const GUNDE_EN_COK = 3;
// Yan sütun genişte; dar ekranda takip kartı pencerede (gizli modal sayfayı kilitlerdi, CSS'le saklanmaz).
const GENIS = "(min-width: 1100px)";
const useGenis = () =>
  useSyncExternalStore(
    (d) => {
      const m = matchMedia(GENIS);
      m.addEventListener("change", d);
      return () => m.removeEventListener("change", d);
    },
    () => matchMedia(GENIS).matches,
  );

export function YoneticiTakvimi({ alt }: { alt?: string }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const B = bugun();
  const [ay, setAy] = useState(() => (alt && /^\d{4}-\d{2}$/.test(alt) ? alt : B.slice(0, 7)));
  const [gorunum, setGorunum] = useState<"ay" | "yil">(() => (alt && /^\d{4}$/.test(alt) ? "yil" : "ay"));
  const [kapali, setKapali] = useState<TakvimKatmani[]>([]);
  const [secili, setSecili] = useState<TakvimOgesi | null>(null);
  const [gunAcik, setGunAcik] = useState<string | null>(null);
  const genis = useGenis();
  const yil = ay.slice(0, 4);
  const bas = gorunum === "ay" ? ayHaftalari(ay)[0] : `${yil}-01-01`;
  const bit = gorunum === "ay" ? gunEkle(ayHaftalari(ay).slice(-1)[0], 6) : `${yil}-12-31`;
  const ogeler = useMemo(() => takvimOgeleri(v, bas, bit).filter((o) => !kapali.includes(o.katman)), [v, bas, bit, kapali]);
  const eksik = useMemo(() => eksikler(v, B), [v, B]);
  const kaydir = (n: number) => setAy(gorunum === "ay" ? ayEkle(ay + "-01", n).slice(0, 7) : `${Number(yil) + n}${ay.slice(4)}`);
  const katmanDegis = (k: TakvimKatmani) => setKapali((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  // Seçili öğe kayıttan yeniden okunur: kart açıkken plan değişirse güncel kalsın.
  const guncelSecili = secili && (takvimOgeleri(v, secili.bas, secili.bit).find((o) => o.id === secili.id) ?? secili);

  return (
    <div className="yt" data-yt={gorunum}>
      <div className="yt-arac">
        <div className="yt-donem">
          <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => kaydir(-1)} aria-label={t(gorunum === "ay" ? "oncekiAy" : "oncekiYil")} title={t(gorunum === "ay" ? "oncekiAy" : "oncekiYil")}>
            <ChevronLeft size={18} className="yon" />
          </button>
          <h2 aria-live="polite" data-yt-donem={gorunum === "ay" ? ay : yil}>
            {gorunum === "ay" ? ayAdi(ay + "-01", dil, "yil") : yil}
          </h2>
          <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => kaydir(1)} aria-label={t(gorunum === "ay" ? "sonrakiAy" : "sonrakiYil")} title={t(gorunum === "ay" ? "sonrakiAy" : "sonrakiYil")}>
            <ChevronRight size={18} className="yon" />
          </button>
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setAy(B.slice(0, 7))} data-yt-bugun>
            {t("bugun")}
          </button>
        </div>
        <div className="yt-katmanlar" role="group" aria-label={t("ytKatmanlar")}>
          {TAKVIM_KATMANLARI.map((k) => (
            <button key={k} type="button" className={`yt-katman k-${k}`} aria-pressed={!kapali.includes(k)} onClick={() => katmanDegis(k)} data-yt-katman={k}>
              <i aria-hidden="true" /> {t(KATMAN_ADI[k])}
            </button>
          ))}
        </div>
        <div className="secim-grubu" role="tablist">
          {(["ay", "yil"] as const).map((g) => (
            <button key={g} type="button" role="tab" aria-selected={gorunum === g} className={`dugme dugme-kucuk ${gorunum === g ? "" : "dugme-ikincil"}`} onClick={() => setGorunum(g)} data-yt-gorunum={g}>
              {t(g === "ay" ? "ytAy" : "ytYil")}
            </button>
          ))}
        </div>
      </div>

      <div className="yt-govde">
        <div className="yt-ana">
          {gorunum === "ay" ? (
            <AyIzgarasi ay={ay} ogeler={ogeler} sec={setSecili} gunAc={setGunAcik} />
          ) : (
            <YilIzgarasi yil={yil} ogeler={ogeler} ayaGit={(a) => (setAy(a), setGorunum("ay"))} sec={setSecili} />
          )}
          <a className="sl-hepsi yt-planlama" href="#/takvim">
            {t("ytPlanlamaTakvimi")} <ArrowRight size={14} className="yon" aria-hidden="true" />
          </a>
        </div>
        <aside className="yt-yan">
          {genis && guncelSecili ? <TakipKarti oge={guncelSecili} eksik={eksik} kapat={() => setSecili(null)} /> : <EksikListesi eksik={eksik} sec={setSecili} />}
        </aside>
      </div>
      {!genis && guncelSecili && (
        <SalonPenceresi etiket={t("ytTakip")} baslik={<Icerik>{guncelSecili.baslik}</Icerik>} kapat={() => setSecili(null)}>
          <TakipKarti oge={guncelSecili} eksik={eksik} />
        </SalonPenceresi>
      )}
      {gunAcik && (
        <SalonPenceresi etiket={t("ytGun")} baslik={tarihYaz(gunAcik, dil, "tam")} kapat={() => setGunAcik(null)}>
          <div className="yt-gun-listesi" data-yt-gun-penceresi={gunAcik}>
            {ogeler
              .filter((o) => o.bas <= gunAcik && o.bit >= gunAcik)
              .map((o) => (
                <OgeDugmesi key={o.id} o={o} sec={(x) => (setGunAcik(null), setSecili(x))} uzun />
              ))}
          </div>
        </SalonPenceresi>
      )}
    </div>
  );
}

function OgeDugmesi({ o, sec, uzun = false }: { o: TakvimOgesi; sec: (o: TakvimOgesi) => void; uzun?: boolean }) {
  return (
    <button type="button" className={`yt-oge k-${o.katman}${o.ana ? " onemli" : ""}${uzun ? " uzun" : ""}`} onClick={() => sec(o)} data-yt-oge={o.id} title={o.baslik}>
      <i aria-hidden="true" />
      {o.ana && <Star size={11} aria-hidden="true" />}
      <Icerik>{o.baslik}</Icerik>
    </button>
  );
}

function AyIzgarasi({ ay, ogeler, sec, gunAc }: { ay: string; ogeler: TakvimOgesi[]; sec: (o: TakvimOgesi) => void; gunAc: (g: string) => void }) {
  const { t, dil } = useDil();
  const B = bugun();
  const haftalar = ayHaftalari(ay);
  return (
    <div className="yt-ay" data-yt-ay={ay}>
      <div className="yt-gun-adlari" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i}>{darGunAdi(gunEkle(haftalar[0], i), dil)}</span>
        ))}
      </div>
      {haftalar.map((h) => {
        const { yerler, gizli } = haftaSeritleri(ogeler, h);
        const siraSayisi = Math.max(0, ...yerler.map((y) => y.sira + 1));
        return (
          <div key={h} className="yt-hafta" style={{ gridTemplateRows: `auto repeat(${siraSayisi}, var(--yt-serit)) 1fr` }} data-yt-hafta={h}>
            {Array.from({ length: 7 }, (_, i) => {
              const g = gunEkle(h, i);
              return (
                // Arka plan bütün sıraları kaplar ve günün penceresini açar (telefonda şerit 44 pikselden küçük,
                // dokunma güne düşer); gün numarası ilk sırada ayrı (şerit üstüne binmesin).
                <Fragment key={g}>
                  <button
                    type="button"
                    className={`yt-gun${g === B ? " bugun" : ""}${g.slice(0, 7) !== ay ? " disarida" : ""}`}
                    style={{ gridColumn: i + 1, gridRow: "1 / -1" }}
                    onClick={() => gunAc(g)}
                    aria-label={tarihYaz(g, dil, "tam")}
                    data-yt-gun={g}
                  />
                  <span className={`yt-gun-no${g === B ? " bugun" : ""}${g.slice(0, 7) !== ay ? " disarida" : ""}`} style={{ gridColumn: i + 1, gridRow: 1 }} aria-hidden="true">
                    <span>{Number(g.slice(8))}</span>
                  </span>
                </Fragment>
              );
            })}
            {yerler.map((y) => (
              <button
                key={y.oge.id}
                type="button"
                className={`yt-serit k-${y.oge.katman}${y.oge.ana ? " onemli" : ""}${y.oge.yalnizAy ? " belirsiz" : ""}${y.oncedenGelir ? " onceden" : ""}${y.sonraGider ? " sonra" : ""}`}
                style={{ gridColumn: `${y.sutun + 1} / span ${y.gun}`, gridRow: y.sira + 2 }}
                onClick={() => sec(y.oge)}
                title={y.oge.baslik}
                data-yt-serit={y.oge.id}
              >
                {y.oge.ana && <Star size={11} aria-hidden="true" />}
                <Icerik>{y.oge.baslik}</Icerik>
              </button>
            ))}
            {Array.from({ length: 7 }, (_, i) => {
              const g = gunEkle(h, i);
              const l = gununOgeleri(ogeler, g);
              const fazla = Math.max(0, l.length - GUNDE_EN_COK) + gizli.filter((o) => o.bas <= g && o.bit >= g).length;
              if (!l.length && !fazla) return null;
              return (
                <div key={g} className="yt-gun-ogeleri" style={{ gridColumn: i + 1, gridRow: siraSayisi + 2 }}>
                  {l.slice(0, GUNDE_EN_COK).map((o) => (
                    <OgeDugmesi key={o.id} o={o} sec={sec} />
                  ))}
                  {fazla > 0 && (
                    <button type="button" className="yt-fazla" onClick={() => gunAc(g)} data-yt-fazla={g}>
                      {t("ytFazla", { n: fazla })}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function YilIzgarasi({ yil, ogeler, ayaGit, sec }: { yil: string; ogeler: TakvimOgesi[]; ayaGit: (ay: string) => void; sec: (o: TakvimOgesi) => void }) {
  const { t, dil } = useDil();
  return (
    <div className="yt-yil" data-yt-yil={yil}>
      {Array.from({ length: 12 }, (_, i) => {
        const ay = `${yil}-${String(i + 1).padStart(2, "0")}`;
        const l = ogeler.filter((o) => o.bas <= aySonu(ay + "-01") && o.bit >= ay + "-01").sort((a, b) => +b.ana - +a.ana);
        return (
          <section key={ay} className={`yt-yil-ay${ay === bugun().slice(0, 7) ? " bu" : ""}`} data-yt-yil-ay={ay}>
            <button type="button" className="yt-yil-ay-bas" onClick={() => ayaGit(ay)}>
              <b>{ayAdi(ay + "-01", dil)}</b>
              <span className="sayi-hap">{l.length}</span>
            </button>
            {l.slice(0, 5).map((o) => (
              <OgeDugmesi key={o.id} o={o} sec={sec} uzun />
            ))}
            {l.length > 5 && (
              <button type="button" className="yt-fazla" onClick={() => ayaGit(ay)}>
                {t("ytFazla", { n: l.length - 5 })}
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}

function TakipKarti({ oge, eksik, kapat }: { oge: TakvimOgesi; eksik: Eksik[]; kapat?: () => void }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const a = oge.aylik?.olay;
  const y = oge.yillik?.olay;
  const plan = oge.aylik?.plan ?? oge.yillik?.plan;
  const sorumlu = plan?.sorumluId ? kisiBul(v, plan.sorumluId) : undefined;
  const zaman = y ? yillikTarihYaz(y, dil) : oge.bit > oge.bas ? aralikYaz(oge.bas, oge.bit, dil) : tarihYaz(oge.bas, dil, "uzun");
  const g = a ? gerceklesen(v, a.id) : null;
  const benimEksiklerim = eksik.filter((e) => e.oge.id === oge.id);
  const kaynak = oge.aylik
    ? { href: `#/aylik/${oge.aylik.plan.id}`, metin: `${t("mAylik")} · ${ayAdi(oge.aylik.plan.ay + "-01", dil, "yil")}` }
    : { href: `#/yillik/${oge.yillik!.plan.id}`, metin: `${t("mYillik")} · ${oge.yillik!.plan.yil}` };
  return (
    <article className={`yt-kart k-${oge.katman}`} data-yt-kart={oge.id}>
      <header>
        <span className="yt-kart-katman">
          <i aria-hidden="true" /> {t(KATMAN_ADI[oge.katman])}
          {oge.ana && (
            <>
              {" · "}
              <Star size={12} aria-hidden="true" /> {t("ayAnaKapsam")}
            </>
          )}
        </span>
        {kapat && (
          <button type="button" className="dugme dugme-sade dugme-ikon" onClick={kapat} aria-label={t("kapat")} title={t("kapat")}>
            ×
          </button>
        )}
      </header>
      <h3>
        <Icerik blok>{oge.baslik}</Icerik>
      </h3>
      <p className="yt-kart-zaman">
        {zaman}
        {oge.tbc && <b> · DATE TBC</b>}
        {oge.yer && (
          <>
            {" · "}
            <Icerik>{oge.yer}</Icerik>
          </>
        )}
      </p>
      {benimEksiklerim.map((e) => (
        <p key={e.tur} className="yt-uyari" data-yt-kart-eksik={e.tur}>
          <AlertTriangle size={14} aria-hidden="true" /> {t(EKSIK_ADI[e.tur])}
        </p>
      ))}
      <dl className="yt-kart-bilgi">
        <dt>{t("planSorumlusu")}</dt>
        <dd data-yt-sorumlu={plan?.sorumluId ?? ""}>{sorumlu ? ad(sorumlu) : "—"}</dd>
        {(a?.onem || y?.onem) && (
          <>
            <dt>{t("ayOnem")}</dt>
            <dd>
              <Icerik blok>{a?.onem ?? y?.onem}</Icerik>
            </dd>
          </>
        )}
        {(a?.aciklama || y?.aciklama) && (
          <>
            <dt>{t("ayAciklama")}</dt>
            <dd>
              <Icerik blok>{a?.aciklama ?? y?.aciklama}</Icerik>
            </dd>
          </>
        )}
        {a && a.tur !== "gun" && (
          <>
            <dt>{t("ayEkipBolum")}</dt>
            <dd>{a.ekip.length ? a.ekip.map((e) => (e.tbc ? "TBC" : e.ad || ad(kisiBul(v, e.kisiId ?? "")) || "TBC")).join(", ") : "—"}</dd>
          </>
        )}
        {a?.gorev && (
          <>
            <dt>{t("ayGorev")}</dt>
            <dd>{[a.gorev.gidis && tarihYaz(a.gorev.gidis, dil), a.gorev.donus && tarihYaz(a.gorev.donus, dil)].filter(Boolean).join(" → ") || "—"}</dd>
          </>
        )}
        {g && (
          <>
            <dt>{t("ytGerceklesen")}</dt>
            <dd data-yt-gerceklesen>{t("ytGerceklesenDeger", { w: g.weekly, n: g.nextDay })}</dd>
          </>
        )}
      </dl>
      <a className="sl-hepsi" href={kaynak.href} data-yt-kaynak>
        {kaynak.metin} <ArrowRight size={14} className="yon" aria-hidden="true" />
      </a>
    </article>
  );
}

function EksikListesi({ eksik, sec }: { eksik: Eksik[]; sec: (o: TakvimOgesi) => void }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  return (
    <section className="yt-eksikler" data-yt-eksikler={eksik.length}>
      <h3>
        <AlertTriangle size={16} aria-hidden="true" /> {t("ytEksikler")} <span className="sayi-hap">{eksik.length}</span>
      </h3>
      {eksik.length === 0 ? (
        <p className="sl-bos">{t("ytEksikYok")}</p>
      ) : (
        eksik.map((e) => (
          <button key={e.oge.id + e.tur} type="button" className="yt-eksik" onClick={() => sec(e.oge)} data-yt-eksik={e.oge.id}>
            <span className="yt-eksik-ust">
              <span>{tarihYaz(e.oge.bas, dil)}</span>
              <span className="yt-eksik-tur">{t(EKSIK_ADI[e.tur])}</span>
            </span>
            <Icerik blok>{e.oge.baslik}</Icerik>
            <small className="sonuk-yazi">
              {t("planSorumlusu")}: {e.sorumluId ? ad(kisiBul(v, e.sorumluId)) : "—"}
            </small>
          </button>
        ))
      )}
    </section>
  );
}
