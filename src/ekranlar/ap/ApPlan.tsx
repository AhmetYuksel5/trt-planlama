import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AlignRight, ArrowDownWideNarrow, CalendarDays, Film, Mic, PanelTop, Pencil, Radio, Search, SlidersHorizontal, Video, X, type LucideIcon } from "lucide-react";
import { Icerik } from "../../bilesenler/Parcalar";
import { PaylasMenusu, type Paylasilan } from "../../bilesenler/Paylas";
import { bugun } from "../../tarih";
import { gunAdi, tarihYaz, useDil, type Anahtar } from "../../dil";
import { pencereAdimi } from "../../yol";
import { useMedya } from "../takvim/ortak";

/*
 * "AP tasarım" görünümü (kullanıcı: AP'nin planlama sayfası çok sade ve şık; Next Day ve haftalıkta aynısı olsun,
 * renkler bizim). Düzen AP Newsroom Planning'inki: üstte araç satırı (filtre, arama, sayı, sıralama), sekmeler,
 * gün bantlı sade liste (kartta öncelik noktası, başlık, GMT saat, açıklama, yer; sağda renkli tür çipleri),
 * seçilince yanda ayrıntı paneli (öncelik, başlık, saat, açıklama, Düzenle / Paylaş, "Biçimler" sekmeleri ve
 * maddeleri). Telefonda liste tam genişlik, ayrıntı tam ekran. Marka ve logo alınmadı, yalnız düzen; renkler
 * tasarim.css'in bölüm ve masa renkleri. Kayıtları Next Day ve Weekly kendisi kurar (ApNextDay, ApHafta);
 * bu dosya yalnız gösterir, düzenleme mevcut formlardan (kart ve kalem formu) yapılır.
 */

export type ApTur = "gelisme" | "pkg" | "canli" | "nafize" | "ulaySot" | "bicim";
export const AP_TURLERI: ApTur[] = ["gelisme", "pkg", "canli", "nafize", "ulaySot", "bicim"];
const TUR_ADI: Record<ApTur, Anahtar> = { gelisme: "apGelisme", pkg: "apPkg", canli: "apTurCanli", nafize: "apNafize", ulaySot: "apUlaySot", bicim: "apBicim" };
const TUR_SIMGE: Record<ApTur, LucideIcon> = { gelisme: AlignRight, pkg: Video, canli: Radio, nafize: PanelTop, ulaySot: Mic, bicim: Film };

export interface ApOge {
  tur: ApTur;
  /** Türün kendi adı yerine (Weekly'nin biçimi: Vox pop, Stand-up…). */
  ad?: string;
  baslik: string;
  saat?: string;
  aciklama?: string;
}
export interface ApKart {
  id: string;
  /** "YYYY-MM-DD"; yoksa "Günü belirsiz" bandında. */
  gun?: string;
  /** GMT "SS:DD". */
  saat?: string;
  baslik: string;
  aciklama?: string;
  yer?: string;
  /** 1 dolu, 2 yarım, 3 boş nokta. */
  oncelik: 1 | 2 | 3;
  ogeler: ApOge[];
  gecmis?: boolean;
  duzenle?: () => void;
  /** Paylaş: panoya giden adres. */
  adres?: string;
}

type Siralama = "sira" | "saat";
type Sekme = "guncel" | "gecmis";

export function ApPlan({ kartlar, bolum, sekmeli, bos, baslik }: { kartlar: ApKart[]; bolum: "nextday" | "haftalik"; sekmeli?: boolean; bos?: ReactNode; /** Planın paylaşımdaki başlığı. */ baslik?: string }) {
  const { t, dil } = useDil();
  const genis = useMedya("(min-width: 1100px)");
  const [ara, setAra] = useState("");
  const [suzgecAcik, setSuzgecAcik] = useState(false);
  const [turler, setTurler] = useState<ApTur[]>([]);
  const [siralama, setSiralama] = useState<Siralama>("sira");
  const [sekme, setSekme] = useState<Sekme>("guncel");
  const [secili, setSecili] = useState<string | null>(null);
  // Masaüstünde ilk kart kendiliğinden ayrıntıda; Kapat'a basınca liste tam genişlik kalır (AP'deki gibi).
  const [kapali, setKapali] = useState(false);
  // Telefonda gün şeridi (AP: "All upcoming ▾ / Today"): boşsa bütün günler.
  const [gun, setGun] = useState("");

  const gorunen = useMemo(() => {
    const q = ara.trim().toLocaleLowerCase();
    const l = kartlar.filter(
      (k) =>
        (!sekmeli || (sekme === "gecmis") === !!k.gecmis) &&
        (genis || !gun || k.gun === gun) &&
        (!turler.length || k.ogeler.some((o) => turler.includes(o.tur))) &&
        (!q || [k.baslik, k.aciklama, k.yer, ...k.ogeler.map((o) => `${o.baslik} ${o.aciklama ?? ""}`)].some((x) => x?.toLocaleLowerCase().includes(q))),
    );
    if (siralama === "saat") return [...l].sort((a, b) => (a.gun ?? "9").localeCompare(b.gun ?? "9") || (a.saat ?? "99").localeCompare(b.saat ?? "99"));
    return l;
  }, [kartlar, ara, turler, siralama, sekme, sekmeli, gun, genis]);
  const gunler = useMemo(
    () => [...new Set(kartlar.filter((k) => !sekmeli || (sekme === "gecmis") === !!k.gecmis).map((k) => k.gun).filter((x): x is string => !!x))].sort(),
    [kartlar, sekme, sekmeli],
  );

  // Gün bantları: kartların sırası korunur, aynı gün tek bant.
  const gruplar = useMemo(() => {
    const m = new Map<string, ApKart[]>();
    for (const k of gorunen) m.set(k.gun ?? "", [...(m.get(k.gun ?? "") ?? []), k]);
    return [...m.entries()];
  }, [gorunen]);

  const sec = gorunen.find((k) => k.id === secili) ?? (genis && !kapali ? gorunen[0] : undefined);
  const kapat = () => {
    setSecili(null);
    setKapali(true);
  };
  // Planın tamamı (görünen kartlar, süzgeç ve arama uygulanmış) tek metin.
  const planPaylasimi: Paylasilan = {
    baslik: baslik ?? "",
    satirlar: gorunen.flatMap((k) => ["", `• ${k.baslik}`, [k.gun && tarihYaz(k.gun, dil, "uzun"), k.saat && `${k.saat} GMT`].filter(Boolean).join(" ") || undefined, k.aciklama, k.yer]),
  };
  // Telefonda ayrıntı tam ekran: Esc, Kapat ve telefonun geri tuşu listeye döndürür (Pencere'nin kalıbı, pencereAdimi).
  useEffect(() => {
    if (!secili) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && setSecili(null);
    addEventListener("keydown", f);
    const adim = genis ? undefined : pencereAdimi(() => setSecili(null));
    return () => {
      removeEventListener("keydown", f);
      adim?.();
    };
  }, [secili, genis]);

  return (
    <div className={`ap-plan ap-${bolum}`} data-ap-plan={bolum}>
      <div className="ap-arac">
        <button type="button" className={`ap-arac-dugme${suzgecAcik ? " acik" : ""}`} aria-expanded={suzgecAcik} onClick={() => setSuzgecAcik(!suzgecAcik)} data-ap-suzgec>
          <SlidersHorizontal size={16} aria-hidden="true" />
          <span className="ap-arac-ad">{t("apFiltreler")}</span>
          {turler.length > 0 && <em className="ap-sayi">{turler.length}</em>}
        </button>
        <label className="ap-ara">
          <Search size={16} aria-hidden="true" />
          <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder={t("apAra")} aria-label={t("apAra")} data-ap-ara />
        </label>
        <span className="ap-adet" data-ap-adet={gorunen.length}>
          {t("apAdet", { n: gorunen.length })}
        </span>
        <label className="ap-sira">
          <ArrowDownWideNarrow size={16} aria-hidden="true" />
          <select value={siralama} onChange={(e) => setSiralama(e.target.value as Siralama)} aria-label={t("apSiralama")} data-ap-siralama>
            <option value="sira">{t("apSiraPlan")}</option>
            <option value="saat">{t("apSiraSaat")}</option>
          </select>
        </label>
        {gorunen.length > 0 && <PaylasMenusu icerik={planPaylasimi} dugmeSinifi="ap-arac-dugme" dosyaAdi={`plan-${bolum}`} />}
      </div>
      {!genis && gunler.length > 0 && (
        <div className="ap-gun-serit" data-ap-gun-serit>
          <label>
            <CalendarDays size={16} aria-hidden="true" />
            <select value={gun} onChange={(e) => setGun(e.target.value)} aria-label={t("apTumGunler")} data-ap-gun-sec>
              <option value="">{t("apTumGunler")}</option>
              {gunler.map((g) => (
                <option key={g} value={g}>
                  {gunAdi(g, dil)}, {tarihYaz(g, dil, "kisa")}
                </option>
              ))}
            </select>
          </label>
          <button type="button" aria-pressed={gun === bugun()} disabled={!gunler.includes(bugun())} onClick={() => setGun(gun === bugun() ? "" : bugun())} data-ap-bugun>
            {t("apBugun")}
          </button>
        </div>
      )}
      {suzgecAcik && (
        <div className="ap-suzgecler" role="group" aria-label={t("apFiltreler")}>
          {AP_TURLERI.filter((x) => kartlar.some((k) => k.ogeler.some((o) => o.tur === x))).map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={turler.includes(x)}
              className={`ap-cip ap-tur-${x}${turler.includes(x) ? "" : " sonuk"}`}
              onClick={() => setTurler(turler.includes(x) ? turler.filter((y) => y !== x) : [...turler, x])}
              data-ap-suzgec-tur={x}
            >
              <TurSimgesi tur={x} /> {t(TUR_ADI[x])}
            </button>
          ))}
        </div>
      )}

      <div className="ap-govde">
        <section className="ap-liste-kutu">
          {sekmeli && (
            <div className="ap-sekmeler" role="tablist">
              {(["guncel", "gecmis"] as const).map((s) => (
                <button key={s} type="button" role="tab" aria-selected={sekme === s} className={sekme === s ? "secili" : ""} onClick={() => { setSekme(s); setGun(""); }} data-ap-sekme={s}>
                  {t(s === "guncel" ? "apGuncel" : "apGecmis")}
                </button>
              ))}
            </div>
          )}
          {gruplar.length === 0 ? (
            <div className="ap-bos">{bos ?? t("kayitYok")}</div>
          ) : (
            gruplar.map(([gun, l]) => (
              <section key={gun || "belirsiz"} className="ap-gun" data-ap-gun={gun || "belirsiz"}>
                <h3 className="ap-gun-bant">{gun ? <GunBasligi gun={gun} /> : t("apGunsuz")}</h3>
                <ul className="ap-liste">
                  {l.map((k) => (
                    <li key={k.id}>
                      <ApKartGorunumu k={k} secili={sec?.id === k.id} sec={() => setSecili(k.id)} />
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </section>
        {sec && (genis || secili) && <ApAyrinti k={sec} kapat={kapat} tamEkran={!genis} />}
      </div>
    </div>
  );
}

function GunBasligi({ gun }: { gun: string }) {
  const { dil } = useDil();
  return (
    <>
      {gunAdi(gun, dil)}, {tarihYaz(gun, dil, "kisa")}
    </>
  );
}

function TurSimgesi({ tur, boy = 14 }: { tur: ApTur; boy?: number }) {
  const S = TUR_SIMGE[tur];
  return <S size={boy} aria-hidden="true" />;
}

/* "17 Ara 2026 04:00 (GMT)": günü ve varsa saati. */
function Zaman({ gun, saat }: { gun?: string; saat?: string }) {
  const { dil } = useDil();
  if (!gun && !saat) return null;
  return (
    <span className="ap-zaman">
      {gun && tarihYaz(gun, dil, "uzun")}
      {saat && (
        <>
          {" "}
          <bdi dir="ltr">{saat} (GMT)</bdi>
        </>
      )}
    </span>
  );
}

function Oncelik({ n }: { n: 1 | 2 | 3 }) {
  const { t } = useDil();
  return <span className="ap-oncelik" data-oncelik={n} role="img" aria-label={t("apOncelik", { n })} title={t("apOncelik", { n })} />;
}

/* Kartın türleri: her tür bir çip (sayı ayrıntıda). */
function Cipler({ k }: { k: ApKart }) {
  const { t } = useDil();
  const turler = AP_TURLERI.filter((x) => k.ogeler.some((o) => o.tur === x));
  if (!turler.length) return null;
  return (
    <span className="ap-cipler">
      {turler.map((x) => (
        <span key={x} className={`ap-cip ap-tur-${x}`} data-ap-cip={x}>
          <TurSimgesi tur={x} /> {t(TUR_ADI[x])}
        </span>
      ))}
    </span>
  );
}

function ApKartGorunumu({ k, secili, sec }: { k: ApKart; secili: boolean; sec: () => void }) {
  return (
    <button type="button" className={`ap-kart${secili ? " secili" : ""}`} aria-pressed={secili} onClick={sec} data-ap-kart={k.id}>
      <span className="ap-kart-sol">
        <span className="ap-kart-bas">
          <Oncelik n={k.oncelik} />
          <Icerik className="ap-kart-baslik">{k.baslik}</Icerik>
        </span>
        <Zaman gun={k.gun} saat={k.saat} />
        {k.aciklama && (
          <Icerik blok className="ap-kart-aciklama">
            {k.aciklama}
          </Icerik>
        )}
        {k.yer && <Icerik className="ap-kart-yer">{k.yer}</Icerik>}
      </span>
      <span className="ap-kart-sag">
        <Cipler k={k} />
      </span>
    </button>
  );
}

function ApAyrinti({ k, kapat, tamEkran }: { k: ApKart; kapat: () => void; tamEkran: boolean }) {
  const { t, dil } = useDil();
  const turler = AP_TURLERI.filter((x) => k.ogeler.some((o) => o.tur === x));
  const [tur, setTur] = useState<ApTur | null>(null);
  const etkin = tur && turler.includes(tur) ? tur : turler[0];
  // Kartın bütün maddeleri (gelişme, PKG, canlı…) türüyle; sonda planın adresi.
  const paylasilan: Paylasilan = {
    baslik: k.baslik,
    satirlar: [
      [k.gun && tarihYaz(k.gun, dil, "uzun"), k.saat && `${k.saat} GMT`].filter(Boolean).join(" ") || undefined,
      k.aciklama,
      k.yer,
      "",
      ...k.ogeler.map((o) => `${o.ad ?? t(TUR_ADI[o.tur])}: ${o.baslik}${o.saat ? ` (${o.saat} GMT)` : ""}${o.aciklama ? ` · ${o.aciklama}` : ""}`),
      ...(k.adres ? ["", k.adres] : []),
    ],
  };
  return (
    <aside className={`ap-ayrinti${tamEkran ? " tam-ekran" : ""}`} data-ap-ayrinti={k.id} aria-label={k.baslik}>
      <div className="ap-ayrinti-ust">
        <div className="ap-ayrinti-satir">
          <span className="ap-ayrinti-oncelik">
            <Oncelik n={k.oncelik} /> {t("apOncelik", { n: k.oncelik })}
          </span>
          <button type="button" className="ap-kapat" onClick={kapat} data-ap-kapat>
            <X size={16} aria-hidden="true" /> {t("kapat")}
          </button>
        </div>
        <h2 className="ap-ayrinti-baslik">
          <Icerik>{k.baslik}</Icerik>
        </h2>
        <Zaman gun={k.gun} saat={k.saat} />
        {k.aciklama && (
          <Icerik blok className="ap-ayrinti-aciklama">
            {k.aciklama}
          </Icerik>
        )}
        <div className="ap-ayrinti-dugmeler">
          {k.duzenle && (
            <button type="button" className="ap-birincil" onClick={k.duzenle} data-ap-duzenle>
              <Pencil size={16} aria-hidden="true" /> {t("duzenle")}
            </button>
          )}
          <span data-ap-paylas>
            <PaylasMenusu icerik={paylasilan} dugmeSinifi="ap-ikincil" yazili dosyaAdi="baslik" />
          </span>
        </div>
      </div>
      {turler.length > 0 && (
        <div className="ap-bicimler">
          <h3>{t("apBicimler")}</h3>
          <div className="ap-bicim-sekmeleri" role="tablist">
            {turler.map((x) => (
              <button key={x} type="button" role="tab" aria-selected={etkin === x} aria-label={t(TUR_ADI[x])} title={t(TUR_ADI[x])} className={`ap-tur-${x}${etkin === x ? " secili" : ""}`} onClick={() => setTur(x)} data-ap-bicim-sekme={x}>
                <TurSimgesi tur={x} boy={16} /> <span className="ap-bicim-sayi">({k.ogeler.filter((o) => o.tur === x).length})</span>
              </button>
            ))}
          </div>
          <ul className="ap-ogeler">
            {k.ogeler
              .filter((o) => o.tur === etkin)
              .map((o, i) => (
                <li key={i} data-ap-oge={o.tur}>
                  <span className={`ap-oge-tur ap-tur-${o.tur}`}>
                    <TurSimgesi tur={o.tur} boy={14} /> {o.ad ?? t(TUR_ADI[o.tur])}
                  </span>
                  <Icerik blok className="ap-oge-baslik">
                    {o.baslik}
                  </Icerik>
                  <Zaman gun={k.gun} saat={o.saat} />
                  {o.aciklama && <Icerik blok>{o.aciklama}</Icerik>}
                </li>
              ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
