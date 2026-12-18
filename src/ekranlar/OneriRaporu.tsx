import { CloudUpload, FileText, Printer } from "lucide-react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Bos, Icerik, Kart, bildir } from "../bilesenler/Parcalar";
import { aralikYaz, gunAdi, kisaGunAdi, saatYaz, tarihYaz, useDil, type Anahtar } from "../dil";
import { BICIM_ADI, KANAL_ADI, KAYNAK_ADI, RET_NEDENI_ADI, TUR_ADI, ulkeAdi } from "../etiketler";
import { raporuDriveaYukle } from "../gorsel";
import { GERCEK } from "../kip";
import { istanbulGunu, kaynakGrubu, oneriRaporu, raporHaftalari, sonRaporHaftasi, sonucu, type Dikkat, type KaynakGrubu, type OneriRaporu, type Sonuc } from "../oneriRaporu";
import { gunEkle } from "../tarih";
import { kisiBul, useVeri, type Durum, type Kisi, type Oneri, type RetNedeni } from "../veri";
import { SayfaBasi } from "./ana/Planlama";

/*
 * Haftalık öneri raporu (oneriRaporu.ts; kullanıcı: yönetici panelinde, üstte,
 * basınca açılsın, PDF indirilsin, Drive'da "Muhabir raporları" klasörüne
 * haftalık insin). Sayfa #/oneri-raporu/<Perşembe>; PDF tarayıcının baskısı
 * (Raporlar gibi). Drive kopyası bu sayfanın çizilmiş halinden (raporHtml):
 * ekranla aynı rapor, biçim öğelerin üstüne yazılı (Drive'ın PDF çevirisi
 * stil dosyası almıyor).
 */

const SONUC_ADI: Record<Sonuc, Anahtar> = { kabul: "orKabul", ret: "orRet", ertelendi: "orErtelendi", duzeltme: "orDuzeltmede", geriCekildi: "orGeriCekildi", bekliyor: "orBekliyor" };
const SONUC_SINIF: Record<Sonuc, string> = { kabul: "or-iyi", ret: "or-kotu", ertelendi: "", duzeltme: "or-uyari", geriCekildi: "", bekliyor: "or-uyari" };
const kaynakAdi = (k: KaynakGrubu): Anahtar => (k === "talimat" ? "orTalimat" : KAYNAK_ADI[k]);

const yuzde = (x: number | null) => (x === null ? "–" : `%${Math.round(x * 100)}`);
const ondalik = (x: number) => (Math.round(x * 10) / 10).toLocaleString("tr-TR");

/* Geçen haftaya göre: açık yazı (tanıma), kısaltma ve oku yok. */
function FarkYazisi({ bu, once }: { bu: number; once: number }) {
  const { t } = useDil();
  if (!once && bu) return <span className="or-art">{t("orYeni")}</span>;
  const f = bu - once;
  return <span className={f > 0 ? "or-art" : f < 0 ? "or-dus" : "or-soluk"}>{f > 0 ? `+${f}` : f < 0 ? `−${-f}` : "="}</span>;
}

/* Özet şeridinin bir sayısı: ad, büyük sayı, altında geçen hafta ya da pay. */
function SeritSayi({ ad, deger, metin, toplam, once, oran, alt }: { ad: string; deger?: number; metin?: string; toplam?: number; once?: number; oran?: number | null; alt?: string }) {
  const { t } = useDil();
  return (
    <div className="or-serit-sayi">
      <span className="or-serit-ad">{ad}</span>
      <b className="or-serit-deger">
        {metin ?? deger}
        {toplam !== undefined && <small> / {toplam}</small>}
      </b>
      {(once !== undefined || oran !== undefined || alt) && (
        <span className="or-serit-alt">
          {oran !== undefined && oran !== null && <>{t("orGelenin", { oran: yuzde(oran) })} · </>}
          {once !== undefined && deger !== undefined && (
            <>
              {t("orGecenHafta", { n: once })} <FarkYazisi bu={deger} once={once} />
            </>
          )}
          {alt}
        </span>
      )}
    </div>
  );
}

/*
 * Önerinin yolu (iki ajanın araştırması: analitik ürünler ve veri görselleştirme kaynakları konik huniyi
 * değil soldan hizalı basamak çubukları kullanıyor): her aşamanın arkasında ilk aşama kadar soluk iz,
 * elenen kısım taralı, aralarda geçiş oranı, son aşama en güçlü renkte. Üstte büyük "son / ilk".
 */
function AdimCubuklari({ asamalar }: { asamalar: { ad: string; n: number }[] }) {
  const { t } = useDil();
  const ilk = asamalar[0]?.n ?? 0;
  const son = asamalar[asamalar.length - 1]?.n ?? 0;
  const g = (n: number) => (ilk ? (n / ilk) * 100 : 0);
  return (
    <div className="or-adim">
      <div className="or-adim-bas">
        <b>
          {son} <small>/ {ilk}</small>
        </b>
        <span>{t("orAdimAlt", { oran: yuzde(ilk ? son / ilk : null), ad: asamalar[asamalar.length - 1]?.ad ?? "" })}</span>
      </div>
      {asamalar.map((a, i) => (
        <Fragment key={a.ad}>
          {i > 0 && (
            <div className="or-adim-gecis">
              <span>{t("orGecti", { oran: yuzde(asamalar[i - 1].n ? a.n / asamalar[i - 1].n : null) })}</span>
            </div>
          )}
          <div className={`or-adim-sat${i === asamalar.length - 1 ? " son" : ""}`} data-or-adim={i}>
            <span className="or-adim-ad">{a.ad}</span>
            <span className="or-adim-iz">
              <span className="or-adim-elenen" style={{ width: `${g(i ? asamalar[i - 1].n : a.n)}%` }} />
              <span className="or-adim-dolu" style={{ width: `${g(a.n)}%` }} />
            </span>
            <b className="or-adim-sayi">{a.n}</b>
          </div>
        </Fragment>
      ))}
    </div>
  );
}


/* Drive kopyası: çizilmiş raporun her öğesine hesaplanmış biçimi yazar; kendi başına açılan HTML. */
const BICIMLER = ["color", "background-color", "font-weight", "font-size", "font-style", "text-align", "direction", "padding", "margin", "border-top", "border-bottom", "border-left", "border-right", "border-radius", "width", "height", "display", "vertical-align", "white-space"] as const;
const raporHtml = (kok: HTMLElement, baslik: string) => {
  const kopya = kok.cloneNode(true) as HTMLElement;
  const asil = [kok, ...kok.querySelectorAll<HTMLElement>("*")];
  const yeni = [kopya, ...kopya.querySelectorAll<HTMLElement>("*")];
  asil.forEach((el, i) => {
    const c = getComputedStyle(el);
    const y = yeni[i];
    const stil = BICIMLER.map((p) => {
      let v = c.getPropertyValue(p);
      // Izgara ve esnek düzeni Drive çizmiyor: blok olarak akar.
      if (p === "display" && (v === "grid" || v === "flex" || v === "inline-flex")) v = "block";
      // Belgenin başlığı ekranda gizli (sayfa başı var), kopyada görünür.
      if (p === "display" && el.classList.contains("or-belge-baslik")) v = "block";
      if ((p === "width" || p === "height") && !el.classList.contains("or-cubuk") && !el.classList.contains("or-sutun-cubuk")) return "";
      return v ? `${p}:${v}` : "";
    })
      .filter(Boolean)
      .join(";");
    y.setAttribute("style", stil);
    y.removeAttribute("class");
  });
  kopya.querySelectorAll("button, details > summary svg, .yazdirma-gizle").forEach((x) => x.remove());
  kopya.querySelectorAll("details").forEach((x) => x.setAttribute("open", ""));
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${baslik}</title></head><body style="font-family:Arial,sans-serif;font-size:12px;color:#17212e">${kopya.outerHTML}</body></html>`;
};

export function OneriRaporuSayfasi({ ben, hafta: istenen }: { ben: Kisi; hafta?: string }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const hafta = istenen && /^\d{4}-\d{2}-\d{2}$/.test(istenen) ? istenen : sonRaporHaftasi();
  const r = useMemo(() => oneriRaporu(v, hafta), [v, hafta]);
  const [yukleniyor, setYukleniyor] = useState(false);
  const aralik = aralikYaz(gunEkle(hafta, -7), hafta, dil);
  const baslik = `${t("orBaslik")} · ${aralik}`;
  const driveVar = GERCEK && !!ben.hesapYoneticisi && !!v.gorselAdresi;
  // Ekler ve açılır satırlar ekranda kapalı; PDF'te (yazdırma) hepsi açık çıksın.
  useEffect(() => {
    const ac = () => document.querySelectorAll("[data-oneri-raporu] details").forEach((x) => x.setAttribute("open", ""));
    addEventListener("beforeprint", ac);
    return () => removeEventListener("beforeprint", ac);
  }, []);

  const driveaKaydet = async () => {
    const kok = document.querySelector<HTMLElement>("[data-oneri-raporu]");
    if (!kok || !v.gorselAdresi) return;
    setYukleniyor(true);
    const s = await raporuDriveaYukle(v.gorselAdresi, raporHtml(kok, baslik), `${t("orDosyaAdi")} ${gunEkle(hafta, -7)} – ${hafta}`);
    setYukleniyor(false);
    bildir(s.tamam ? t("orDriveTamam") : t("orDriveHata", { hata: s.hata }));
  };

  return (
    <>
      <SayfaBasi
        ikon={<FileText size={26} />}
        baslik={t("orBaslik")}
        alt={aralik}
        sagUc={
          <>
            <select className="girdi yazdirma-gizle" value={hafta} onChange={(e) => (location.hash = `#/oneri-raporu/${e.target.value}`)} aria-label={t("orHafta")} title={t("orHafta")}>
              {raporHaftalari(12).map((h) => (
                <option key={h} value={h}>
                  {aralikYaz(gunEkle(h, -7), h, dil)}
                </option>
              ))}
            </select>
            <button type="button" className="dugme dugme-ikincil yazdirma-gizle" onClick={() => window.print()}>
              <Printer size={16} /> {t("orPdf")}
            </button>
            {driveVar && (
              <button type="button" className="dugme dugme-ikincil yazdirma-gizle" disabled={yukleniyor} onClick={() => void driveaKaydet()} data-or-drive>
                <CloudUpload size={16} /> {t("orDrive")}
              </button>
            )}
          </>
        }
      />
      <OneriRaporuGovdesi r={r} v={v} baslik={baslik} kisiAdi={(id) => ad(kisiBul(v, id)) || id} />
    </>
  );
}

function OneriRaporuGovdesi({ r, v, baslik, kisiAdi }: { r: OneriRaporu; v: Durum; baslik: string; kisiAdi: (id: string) => string }) {
  const { t, dil } = useDil();
  const [acikMuhabir, setAcikMuhabir] = useState<string | null>(null);
  const zaman = (z: string) => `${tarihYaz(istanbulGunu(z), dil, "kisa")} ${saatYaz(z, dil)}`;
  const enCokGun = Math.max(1, ...r.gunler.map((g) => g.sayi));
  // Önerinin yolu yalnız üç aşama (kullanıcı: değerlendirilen ve tamamlananın orada önemi yok).
  const huni = [
    { ad: t("orGelen"), n: r.bu.gelen },
    { ad: t("orPlanaGiren"), n: r.bu.kabul },
    { ad: t("orPaketeDonen"), n: r.bu.pakete },
  ];
  // Karar bekleyen türleri raporda yok (kullanıcı: toplantının işi, sayısının anlamı yok).
  const dikkat = r.dikkat.filter((x) => x.tur !== "hedefGecti" && x.tur !== "duzeltmeBekliyor");
  // Ret nedenleri, çoktan aza; nedeni seçilmemiş (eski retler) en sonda.
  const retNedenleri = (() => {
    const m = new Map<RetNedeni | "", number>();
    for (const o of r.ret) m.set(o.retNedeni ?? "", (m.get(o.retNedeni ?? "") ?? 0) + 1);
    return [...m.entries()].sort((a, b) => Number(!a[0]) - Number(!b[0]) || b[1] - a[1]);
  })();
  const gonderenler = r.muhabirler.filter((m) => m.gonderdi > 0).sort((a, b) => b.gonderdi - a.gonderdi);
  const gondermeyenler = r.muhabirler.filter((m) => m.gonderdi === 0);
  const enCokGonderen = Math.max(1, ...gonderenler.map((m) => m.gonderdi));
  // Pareto: önerilerin yarısına ulaşan ilk muhabirler koyu, kesik çizgiden sonrası soluk.
  const yariSinir = (() => {
    let top = 0;
    for (const [i, m] of gonderenler.entries()) {
      top += m.gonderdi;
      if (top * 2 >= r.muhabirOnerisi.gelen) return i + 1;
    }
    return gonderenler.length;
  })();
  const oneCikanlar = r.oneCikanlar.filter((x) => x.tur !== "enCokTamamlanan");
  const dikkatMetni = (x: Dikkat): string => {
    // Adlar açılırda (kademeli açılım): cümle yalnız sayı; metnin sonundaki ":" düşer.
    const adlar = "";
    const kisa = (m: string) => m.replace(/\s*[:：]\s*$/, "");
    if (x.tur === "sessiz") return kisa(t("orDkSessiz", { n: x.sayi, adlar }));
    if (x.tur === "dusus") return kisa(t("orDkDusus", { n: x.sayi, adlar }));
    if (x.tur === "duzeltme") return kisa(t("orDkDuzeltme", { n: x.sayi, adlar }));
    if (x.tur === "tekKol") return kisa(t("orDkTekKol", { n: x.sayi, adlar }));
    if (x.tur === "hedefGecti") return t("orDkHedef", { n: x.sayi });
    if (x.tur === "duzeltmeBekliyor") return t("orDkDuzeltmeBekliyor", { n: x.sayi });
    return t("orDkKolRet", { kol: t(TUR_ADI[x.kol!]), oran: yuzde(x.oran ?? 0), n: x.sayi });
  };
  const dikkatIsik = (x: Dikkat) => (["sessiz", "hedefGecti"].includes(x.tur) ? "kotu" : ["dusus", "kolRet"].includes(x.tur) ? "uyari" : "sari");
  const gozlemler: string[] = [];
  if (r.onceki.gelen) gozlemler.push(t("orGzGelen", { bu: r.bu.gelen, once: r.onceki.gelen }));
  gozlemler.push(t("orGzGonderen", { n: r.gonderenSayisi, top: r.muhabirSayisi }));
  const ilk5 = r.muhabirler.slice(0, 5).reduce((s, m) => s + m.gonderdi, 0);
  if (r.muhabirOnerisi.gelen >= 10) gozlemler.push(t("orGzYogunluk", { oran: yuzde(ilk5 / r.muhabirOnerisi.gelen) }));
  const talimat = r.kaynaklar.find((k) => k.kaynak === "talimat");
  if (talimat) gozlemler.push(t("orGzTalimat", { n: talimat.sayi, kabul: talimat.kabul }));
  const gunlere = (l: Oneri[]) => {
    const m = new Map<string, Oneri[]>();
    for (const o of l) m.set(istanbulGunu(o.zaman), [...(m.get(istanbulGunu(o.zaman)) ?? []), o]);
    return [...m.entries()];
  };
  const kaynakYazisi = (o: Oneri) =>
    kaynakGrubu(o) === "talimat" ? `${t("orTalimat")}: ${kisiAdi(o.talimatVeren!)}` : o.muhabirId ? kisiAdi(o.muhabirId) : `${t(kaynakAdi(kaynakGrubu(o)))}${o.kaynakAdi ? ` · ${o.kaynakAdi}` : ""}`;
  const sonucRozet = (o: Oneri) => {
    const s = sonucu(v, o);
    return <span className={`rozet ${SONUC_SINIF[s]}`}>{t(SONUC_ADI[s])}</span>;
  };

  return (
    <div className="oneri-raporu" data-oneri-raporu>
      <h1 className="or-belge-baslik">{baslik}</h1>

      {/* Özet (tasarım ilkeleri: baş ve son, yakınlık, sade): tek cümlelik manşet, dört sayı tek şeritte. Karar bekleyen
          raporda yok (kullanıcı: toplantının işi, sayısının anlamı yok); reddedilen ret nedenleri görselinde. */}
      <h2 className="or-bolum">{t("orOzet")}</h2>
      <p className="or-manset" data-or-manset>
        {t("orManset", { gelen: r.bu.gelen, kabul: r.bu.kabul, pakete: r.bu.pakete })}
      </p>
      <div className="or-serit" data-or-ozet>
        <SeritSayi ad={t("orGelen")} deger={r.bu.gelen} once={r.onceki.gelen} />
        <SeritSayi ad={t("orPlanaGiren")} deger={r.bu.kabul} once={r.onceki.kabul} oran={r.bu.gelen ? r.bu.kabul / r.bu.gelen : null} />
        <SeritSayi ad={t("orPaketeDonen")} deger={r.bu.pakete} once={r.onceki.pakete} oran={r.bu.gelen ? r.bu.pakete / r.bu.gelen : null} />
        <SeritSayi ad={t("orGonderenMuhabir")} deger={r.gonderenSayisi} toplam={r.muhabirSayisi} once={r.gonderenOnceki} />
      </div>

      {/* Dikkat: sayı ve tek cümle; adlar istenince açılır (kademeli açılım). Karar bekleyen türleri yok. */}
      {dikkat.length > 0 && (
        <>
          <h2 className="or-bolum">{t("orDikkat")}</h2>
          <div className="or-dikkatler" data-or-dikkat>
            {dikkat.map((x, i) =>
              x.kisiler?.length ? (
                <details className="or-dikkat" key={i}>
                  <summary>
                    <span className={`or-isik or-isik-${dikkatIsik(x)}`} aria-hidden="true" />
                    <span className="or-dikkat-metin">{dikkatMetni(x)}</span>
                    <span className="or-ac">{t("orListeyiAc")}</span>
                  </summary>
                  <p className="or-adlar">{x.kisiler.map(kisiAdi).join(" · ")}</p>
                </details>
              ) : (
                <div className="or-dikkat" key={i}>
                  <span className={`or-isik or-isik-${dikkatIsik(x)}`} aria-hidden="true" />
                  <span className="or-dikkat-metin">{dikkatMetni(x)}</span>
                </div>
              ),
            )}
          </div>
        </>
      )}

      <h2 className="or-bolum">{t("orSurec")}</h2>
      <div className="or-iki">
        <div className="kart" data-or-huni>
          <h3>{t("orYol")}</h3>
          <AdimCubuklari asamalar={huni} />
        </div>
        <div className="kart">
          <h3>{t("orGuneGore")}</h3>
          <div className="or-sutunlar">
            {r.gunler.map((g, i) => (
              <div key={g.gun + i}>
                <b>{g.sayi}</b>
                <span className="or-sutun-cubuk" style={{ height: `${Math.round((g.sayi / enCokGun) * 90)}px` }} />
                <small>{kisaGunAdi(g.gun, dil)}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Ret nedenleri: hazır gerekçelerle sınıflanan retler; hiçbirinde neden yoksa (eski retler) kart çizilmez. */}
      {r.ret.some((o) => o.retNedeni) && (
      <div className="kart" data-or-ret-nedenleri>
        <h3>{t("orRetNedenleri", { n: r.ret.length })}</h3>
        {r.ret.length === 0 ? (
          <Bos kucuk metin={t("orRetYok")} />
        ) : (
          <div className="or-yatay">
            {retNedenleri.map(([neden, n]) => (
              <div className={`or-yatay-sat${neden ? "" : " soluk"}`} key={neden || "yok"} data-or-ret-neden={neden || "yok"}>
                <span>{neden ? t(RET_NEDENI_ADI[neden]) : t("rnBelirsiz")}</span>
                <span className="or-yatay-iz">
                  <span style={{ width: `${(n / retNedenleri[0][1]) * 100}%` }} />
                </span>
                <b>{n}</b>
              </div>
            ))}
          </div>
        )}
      </div>
      )}
      <div className="or-iki">
        <div className="kart tablo-sar or-matris-sar">
          <h3>{t("orKolaGore")}</h3>
          <table className="tablo or-matris" data-or-masalar>
            <thead>
              <tr>
                <th>{t("orMasa")}</th>
                <th>{t("orGelen")}</th>
                <th>{t("orPay")}</th>
                <th>{t("orPlanaGiren")}</th>
                <th>{t("orRet")}</th>
              </tr>
            </thead>
            <tbody>
              {r.kollar.map((k) => (
                <tr key={k.kol}>
                  <td>{t(TUR_ADI[k.kol])}</td>
                  <td>{k.sayi}</td>
                  <td>{yuzde(r.bu.gelen ? k.sayi / r.bu.gelen : 0)}</td>
                  <td>{k.kabul}</td>
                  <td>{k.ret}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="kart tablo-sar or-matris-sar">
          <h3>{t("orKaynakKanal")}</h3>
          {/* Kaynak ve kanal ayrı başlıklı iki tablo (ortak alan): sütunları farklı. */}
          <table className="tablo or-matris" data-or-kaynaklar>
            <thead>
              <tr>
                <th>{t("kaynak")}</th>
                <th>{t("orGelen")}</th>
                <th>{t("orPlanaGiren")}</th>
              </tr>
            </thead>
            <tbody>
              {r.kaynaklar.map((k) => (
                <tr key={k.kaynak}>
                  <td>{t(kaynakAdi(k.kaynak))}</td>
                  <td>{k.sayi}</td>
                  <td>{k.kabul}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table className="tablo or-matris ara-ust" data-or-kanallar>
            <thead>
              <tr>
                <th>{t("orKanal")}</th>
                <th>{t("orGelen")}</th>
                <th>{t("orPay")}</th>
              </tr>
            </thead>
            <tbody>
              {r.kanallar.map((k) => (
                <tr key={k.kanal}>
                  <td>{t(KANAL_ADI[k.kanal])}</td>
                  <td>{k.sayi}</td>
                  <td>{yuzde(r.bu.gelen ? k.sayi / r.bu.gelen : 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <h2 className="or-bolum">{t("orMuhabirler")}</h2>
      <div className="or-serit kucuk">
        <SeritSayi ad={t("orMuhabirBasina")} metin={ondalik(r.gonderenSayisi ? r.muhabirOnerisi.gelen / r.gonderenSayisi : 0)} />
        <SeritSayi ad={t("orMuhabirKabul")} metin={yuzde(r.muhabirOnerisi.kabul + r.muhabirOnerisi.ret ? r.muhabirOnerisi.kabul / (r.muhabirOnerisi.kabul + r.muhabirOnerisi.ret) : null)} />
        <SeritSayi ad={t("orDuzeltmeyeGiden")} metin={String(r.duzeltmeyeGiden)} alt={t("orYenidenGelen", { n: r.duzeltmedenDonen })} />
        <SeritSayi ad={t("orEpostaPayi")} metin={yuzde(r.epostaPayi)} />
      </div>
      {gonderenler.length > 0 && r.muhabirOnerisi.gelen > 0 && (
        <div className="kart" data-or-pareto>
          <h3>{t("orKimden")}</h3>
          <div className="or-yatay">
            {gonderenler.map((m, i) => (
              <Fragment key={m.kisi.id}>
                {i === yariSinir && <div className="or-yari">{t("orYarisi")}</div>}
                <div className={`or-yatay-sat${i >= yariSinir ? " soluk" : ""}`}>
                  <span>{kisiAdi(m.kisi.id)}</span>
                  <span className="or-yatay-iz">
                    <span style={{ width: `${(m.gonderdi / gonderenler[0].gonderdi) * 100}%` }} />
                  </span>
                  <b>{m.gonderdi}</b>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      )}
      {/* Beş sütun (bilişsel yük); ayrıntı satıra basınca açılır; göndermeyenler tek satırda (kademeli açılım). */}
      <div className="kart tablo-sar or-matris-sar">
        <table className="tablo or-matris or-muhabir-tablosu" data-or-muhabirler>
          <thead>
            <tr>
              <th>{t("muhabir")}</th>
              <th>{t("orGonderdi")}</th>
              <th>{t("orPlanaGiren")}</th>
              <th>{t("orPaketeDonen")}</th>
              <th>{t("orGecenHaftayaGore")}</th>
            </tr>
          </thead>
          <tbody>
            {gonderenler.map((m) => (
              <Fragment key={m.kisi.id}>
                <tr className="or-acilir" onClick={() => setAcikMuhabir(acikMuhabir === m.kisi.id ? null : m.kisi.id)} aria-expanded={acikMuhabir === m.kisi.id} data-or-muhabir={m.kisi.id}>
                  <td>{kisiAdi(m.kisi.id)}</td>
                  <td>
                    <b>{m.gonderdi}</b> <span className="or-mini" style={{ inlineSize: `${(m.gonderdi / enCokGonderen) * 3}em` }} aria-hidden="true" />
                  </td>
                  <td>{m.kabul}</td>
                  <td>{m.pakete}</td>
                  <td>
                    <FarkYazisi bu={m.gonderdi} once={m.onceki} />
                  </td>
                </tr>
                {acikMuhabir === m.kisi.id && (
                  <tr className="or-ayrinti-satiri" data-or-muhabir-ayrinti>
                    <td colSpan={5}>
                      <dl>
                        <dt>{t("orRet")}</dt>
                        <dd>{m.ret}</dd>
                        <dt>{t("orErtelendi")}</dt>
                        <dd>{m.ertelendi}</dd>
                        <dt>{t("orDuzeltme")}</dt>
                        <dd>{m.duzeltme}</dd>
                        <dt>{t("orKabulOrani")}</dt>
                        <dd>{yuzde(m.kabulOrani)}</dd>
                        <dt>{t("orDortHaftaOrt")}</dt>
                        <dd>{ondalik(m.ort4)}</dd>
                        <dt>{t("orKollar")}</dt>
                        <dd>{m.kollar.map(([k, n]) => `${t(TUR_ADI[k])} ${n}`).join(" · ")}</dd>
                        <dt>{t("kanal")}</dt>
                        <dd>{m.kanallar.map((k) => t(KANAL_ADI[k])).join(", ")}</dd>
                        <dt>{t("orAktifGun")}</dt>
                        <dd>{m.aktifGun}/7</dd>
                      </dl>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {gondermeyenler.length > 0 && (
              <tr className="or-ozet-satiri">
                <td colSpan={5}>
                  <details data-or-gondermeyenler>
                    <summary>{t("orGondermeyenSatiri", { n: gondermeyenler.length })}</summary>
                    <p className="or-adlar">
                      {gondermeyenler.map((m) => kisiAdi(m.kisi.id) + (m.sessizHafta > 1 ? ` (${t("orSessizHafta", { n: m.sessizHafta })})` : "")).join(" · ")}
                    </p>
                  </details>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {oneCikanlar.length > 0 && (
        <div className="kart tablo-sar or-matris-sar">
          <h3>{t("orOneCikanlar")}</h3>
          <table className="tablo or-matris" data-or-one-cikanlar>
            <thead>
              <tr>
                <th>{t("orOlcut")}</th>
                <th>{t("muhabir")}</th>
                <th>{t("orDeger")}</th>
              </tr>
            </thead>
            <tbody>
              {oneCikanlar.map((x) => (
                <tr key={x.tur}>
                  <td>{t(x.tur === "enCok" ? "orOcEnCokAd" : x.tur === "enYuksekKabul" ? "orOcKabulAd" : "orOcArtisAd")}</td>
                  <td>{kisiAdi(x.kisi)}</td>
                  <td>
                    <b>{x.tur === "enYuksekKabul" ? yuzde(x.deger) : x.tur === "enCokArtis" ? `${ondalik(x.onceki ?? 0)} → ${x.deger}` : x.deger}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {gonderenler.length > 0 && (
        <div className="kart tablo-sar or-matris-sar">
          <h3>{t("orMuhabirOnerileri")}</h3>
          <table className="tablo or-matris or-oneri-tablosu" data-or-muhabir-onerileri>
            <thead>
              <tr>
                <th>{t("muhabir")}</th>
                <th>{t("gun")}</th>
                <th>{t("paketBasligi")}</th>
                <th>{t("tur")}</th>
                <th>{t("durum")}</th>
              </tr>
            </thead>
            <tbody>
              {gonderenler.flatMap((m) =>
                m.oneriler.map((o, k) => (
                  <tr key={o.id} className={k === 0 ? "or-kisi-bas" : ""}>
                    <td>{k === 0 ? kisiAdi(m.kisi.id) : ""}</td>
                    <td>{gunAdi(istanbulGunu(o.zaman), dil)}</td>
                    <td className="or-metin">
                      <Icerik>{o.paketBasligi || o.haberBasligi}</Icerik>
                    </td>
                    <td>
                      {t(TUR_ADI[o.tur])}
                      {o.bicim ? ` / ${t(BICIM_ADI(o.bicim))}` : ""}
                    </td>
                    <td>{sonucRozet(o)}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Son: üç-dört numaralı sonuç (doruk ve son); ekler ayrı ve kapalı. */}
      <h2 className="or-bolum">{t("orSonucBaslik")}</h2>
      <ol className="or-sonuc" data-or-sonuc>
        {gozlemler.map((g, i) => (
          <li key={i}>{g}</li>
        ))}
      </ol>

      <details className="or-ek-kutu" data-or-ek="a">
        <summary className="or-bolum or-ek">{t("orEkA", { n: r.oneriler.length })}</summary>
        <div className="kart tablo-sar">
          {r.oneriler.length === 0 ? (
            <Bos kucuk metin={t("kayitYok")} />
          ) : (
            <table className="tablo kartli" data-or-liste>
              <thead>
                <tr>
                  <th>{t("orGelis")}</th>
                  <th>{t("kaynak")}</th>
                  <th>{t("tur")}</th>
                  <th>{t("ulke")}</th>
                  <th className="icerik-sutun">{t("paketBasligi")}</th>
                  <th>{t("durum")}</th>
                </tr>
              </thead>
              {gunlere(r.oneriler).map(([gun, l]) => (
                <tbody key={gun}>
                  <tr className="or-gun-satiri">
                    <td colSpan={6}>
                      <b>
                        {gunAdi(gun, dil)} {tarihYaz(gun, dil, "kisa")}
                      </b>
                    </td>
                  </tr>
                  {l.map((o) => (
                    <tr key={o.id}>
                      <td data-etiket={t("orGelis")}>{saatYaz(o.zaman, dil)}</td>
                      <td data-etiket={t("kaynak")}>
                        {kaynakYazisi(o)} <small className="or-soluk">· {t(KANAL_ADI[o.kanal])}</small>
                      </td>
                      <td data-etiket={t("tur")}>
                        {t(TUR_ADI[o.tur])}
                        {o.bicim ? ` / ${t(BICIM_ADI(o.bicim))}` : ""}
                      </td>
                      <td data-etiket={t("ulke")}>{t(ulkeAdi(o.ulke))}</td>
                      <td className="icerik-sutun birincil" data-etiket={t("paketBasligi")}>
                        <Icerik blok>{o.paketBasligi || o.haberBasligi}</Icerik>
                      </td>
                      <td data-etiket={t("durum")}>{sonucRozet(o)}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          )}
        </div>
      </details>

      <details className="or-ek-kutu" data-or-ek="b">
        <summary className="or-bolum or-ek">{t("orEkB", { n: r.ret.length })}</summary>
        <div className="kart tablo-sar">
          {r.ret.length === 0 ? (
            <Bos kucuk metin={t("kayitYok")} />
          ) : (
            <table className="tablo kartli" data-or-retler>
              <thead>
                <tr>
                  <th>{t("kaynak")}</th>
                  <th className="icerik-sutun">{t("paketBasligi")}</th>
                  <th>{t("retNedeni")}</th>
                  <th>{t("orGerekce")}</th>
                </tr>
              </thead>
              <tbody>
                {r.ret.map((o) => (
                  <tr key={o.id}>
                    <td data-etiket={t("kaynak")}>{kaynakYazisi(o)}</td>
                    <td className="icerik-sutun birincil" data-etiket={t("paketBasligi")}>
                      <Icerik blok>{o.paketBasligi || o.haberBasligi}</Icerik>
                    </td>
                    <td data-etiket={t("retNedeni")}>{o.retNedeni ? t(RET_NEDENI_ADI[o.retNedeni]) : t("rnBelirsiz")}</td>
                    <td data-etiket={t("orGerekce")} dir="auto">
                      {o.gerekce ?? ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </details>

      <details className="or-ek-kutu" data-or-ek="d">
      <summary className="or-bolum or-ek">{t("orEkD", { n: r.oneriler.length })}</summary>
      {r.oneriler.map((o, i) => (
        <div className="kart or-tam" key={o.id} data-or-tam>
          <div className="or-tam-ust">
            <b>#{i + 1}</b>
            <span className="rozet">{zaman(o.zaman)}</span>
            <span className="rozet">{kaynakYazisi(o)}</span>
            <span className="rozet">{t(KANAL_ADI[o.kanal])}</span>
            <span className="rozet">{t(ulkeAdi(o.ulke))}</span>
            <span className="rozet">
              {t(TUR_ADI[o.tur])}
              {o.bicim ? ` / ${t(BICIM_ADI(o.bicim))}` : ""}
            </span>
            {sonucRozet(o)}
          </div>
          <dl className="or-tam-govde">
            <dt>{t("haberBasligi")}</dt>
            <dd>
              <Icerik blok>{o.haberBasligi}</Icerik>
            </dd>
            {o.paketBasligi && (
              <>
                <dt>{t("paketBasligi")}</dt>
                <dd>
                  <Icerik blok>{o.paketBasligi}</Icerik>
                </dd>
              </>
            )}
            {o.gelisme && (
              <>
                <dt>{t("gelismeMetni")}</dt>
                <dd>
                  <Icerik blok>{o.gelisme}</Icerik>
                </dd>
              </>
            )}
            {o.islemeFikri && (
              <>
                <dt>{t("ofIsleme")}</dt>
                <dd>
                  <Icerik blok>{o.islemeFikri}</Icerik>
                </dd>
              </>
            )}
            {o.gorselIsleme && (
              <>
                <dt>{t("ofGorsel")}</dt>
                <dd>
                  <Icerik blok>{o.gorselIsleme}</Icerik>
                </dd>
              </>
            )}
            {o.teslimTahmini && (
              <>
                <dt>{t("orTeslim")}</dt>
                <dd dir="auto">{o.teslimTahmini}</dd>
              </>
            )}
            {(o.ekMasraf || o.masraflar?.length) && (
              <>
                <dt>{t("msMasraf")}</dt>
                <dd dir="auto">{[o.ekMasraf, ...(o.masraflar ?? []).map((x) => `${x.aciklama ?? ""} ${x.gunluk && x.gun ? `${x.gunluk} × ${x.gun} = ` : ""}${x.tutar} ${x.para}`.trim())].filter(Boolean).join(" · ")}</dd>
              </>
            )}
            {o.gerekce && (
              <>
                <dt>{t("orGerekce")}</dt>
                <dd dir="auto">{o.gerekce}</dd>
              </>
            )}
          </dl>
        </div>
      ))}
      </details>
    </div>
  );
}

/* Yönetici panelinin üstündeki kart: son raporun kısa sayıları; basınca rapor açılır, önceki haftalar altta. */
export function OneriRaporuKarti() {
  const { t, dil } = useDil();
  const v = useVeri();
  const haftalar = raporHaftalari(4);
  const r = useMemo(() => oneriRaporu(v, haftalar[0]), [v, haftalar[0]]);
  const sessiz = r.dikkat.find((x) => x.tur === "sessiz")?.sayi ?? 0;
  return (
    <Kart baslik={t("orBaslik")} ikon={<FileText size={18} />} className="or-panel-karti">
      <a className="or-panel-ana" href={`#/oneri-raporu/${haftalar[0]}`} data-or-panel>
        <span className="or-panel-aralik">{aralikYaz(gunEkle(haftalar[0], -7), haftalar[0], dil)}</span>
        <span className="or-panel-sayilar">
          <span>
            <b>{r.bu.gelen}</b> {t("orGelen")}
          </span>
          <span>
            <b>{r.bu.kabul}</b> {t("orPlanaGiren")}
          </span>
          <span>
            <b>
              {r.gonderenSayisi}/{r.muhabirSayisi}
            </b>{" "}
            {t("orGonderenMuhabir")}
          </span>
          {sessiz > 0 && (
            <span className="or-dus">
              <b>{sessiz}</b> {t("orGondermeyen")}
            </span>
          )}
        </span>
        <span className="dugme dugme-kucuk">{t("orAc")}</span>
      </a>
      <div className="or-panel-gecmis">
        {haftalar.slice(1).map((h) => (
          <a key={h} href={`#/oneri-raporu/${h}`}>
            {aralikYaz(gunEkle(h, -7), h, dil)}
          </a>
        ))}
      </div>
    </Kart>
  );
}

/*
 * Otomatik Drive kopyası (App.tsx): haftanın raporunu bu tarayıcı işaretlediyse
 * rapor ekran dışında çizilir, çizilmiş hali Drive'a gider, bileşen kapanır.
 * Yüklenemezse sessiz: tam yönetici rapor sayfasındaki "Drive'a kaydet"le yükler.
 */
export function RaporDriveYukleyici({ hafta, adres, bitti }: { hafta: string; adres: string; bitti: () => void }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const r = useMemo(() => oneriRaporu(v, hafta), [v, hafta]);
  const baslik = `${t("orBaslik")} · ${aralikYaz(gunEkle(hafta, -7), hafta, dil)}`;
  const gitti = useRef(false);
  useEffect(() => {
    if (gitti.current) return;
    gitti.current = true;
    const z = window.setTimeout(() => {
      const kok = document.querySelector<HTMLElement>("[data-drive-yukleyici] [data-oneri-raporu]");
      if (!kok) return bitti();
      void raporuDriveaYukle(adres, raporHtml(kok, baslik), `${t("orDosyaAdi")} ${gunEkle(hafta, -7)} – ${hafta}`)
        .then((s) => !s.tamam && console.error("Drive raporu", s.hata))
        .finally(bitti);
    }, 500);
    return () => window.clearTimeout(z);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="or-ekran-disi" data-drive-yukleyici aria-hidden="true">
      <OneriRaporuGovdesi r={r} v={v} baslik={baslik} kisiAdi={(id) => ad(kisiBul(v, id)) || id} />
    </div>
  );
}
