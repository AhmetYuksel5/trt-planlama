import { CloudUpload, FileText, Printer } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Bos, Icerik, Kart, bildir } from "../bilesenler/Parcalar";
import { aralikYaz, gunAdi, kisaGunAdi, saatYaz, tarihYaz, useDil, type Anahtar } from "../dil";
import { BICIM_ADI, KANAL_ADI, KAYNAK_ADI, TUR_ADI, ulkeAdi } from "../etiketler";
import { raporuDriveaYukle } from "../gorsel";
import { GERCEK } from "../kip";
import { istanbulGunu, kaynakGrubu, oneriRaporu, raporHaftalari, sonRaporHaftasi, sonucu, type Dikkat, type KaynakGrubu, type OneriRaporu, type Sonuc } from "../oneriRaporu";
import { gunEkle } from "../tarih";
import { kisiBul, useVeri, type Durum, type Kisi, type Oneri } from "../veri";
import { SayfaBasi } from "./ana/Planlama";
import { HuniSecimi, OneriHunisi, type HuniTasarimi } from "../bilesenler/OneriHunisi";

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

function Degisim({ bu, once, puan = false }: { bu: number; once: number; puan?: boolean }) {
  if (puan) {
    const f = Math.round((bu - once) * 100);
    return <i className={f > 0 ? "or-art" : f < 0 ? "or-dus" : ""}>{f > 0 ? "▲" : f < 0 ? "▼" : "="} {Math.abs(f)}</i>;
  }
  if (!once) return null;
  const f = Math.round(((bu - once) / once) * 100);
  return <i className={f > 0 ? "or-art" : f < 0 ? "or-dus" : ""}>{f > 0 ? "▲" : f < 0 ? "▼" : "="} %{Math.abs(f)}</i>;
}

function Kutu({ ad, deger, ek }: { ad: string; deger: ReactNode; ek?: ReactNode }) {
  return (
    <div className="or-kutu">
      <span>{ad}</span>
      <b>{deger}</b>
      {ek && <small>{ek}</small>}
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

/*
 * Muhabirlerin öneri performansı telefonda kişi başına kart oluyordu (kullanıcı: hepsi ayrı ayrı açık
 * duruyor; solda isimler, üstte veriler olan tablo istiyor, onaylarsa kart kalkacak). Deneme süresince
 * iki görünüm her ekranda seçilebilir; tabloda isim sütunu yapışık, veriler yana kayar.
 */
type MuhabirGorunum = "tablo" | "kart";
function MuhabirTablosuSecimi({ deger, degistir }: { deger: MuhabirGorunum; degistir: (g: MuhabirGorunum) => void }) {
  const { t } = useDil();
  return (
    <div className="sekmeler ara-ust yazdirma-gizle" role="tablist" aria-label={t("orMuhabirler")}>
      {(["tablo", "kart"] as const).map((g) => (
        <button key={g} type="button" role="tab" aria-selected={deger === g} className={deger === g ? "acik" : ""} onClick={() => degistir(g)} data-or-gorunum-sec={g}>
          {t(g === "tablo" ? "orTabloGorunum" : "orKartGorunum")}
        </button>
      ))}
    </div>
  );
}

function OneriRaporuGovdesi({ r, v, baslik, kisiAdi }: { r: OneriRaporu; v: Durum; baslik: string; kisiAdi: (id: string) => string }) {
  const { t, dil } = useDil();
  const [muhabirGorunum, setMuhabirGorunum] = useState<MuhabirGorunum>("tablo");
  const matris = muhabirGorunum === "tablo";
  // Önerinin yolu: üç huni tasarımından biri seçilecek (kullanıcı); o güne kadar eski çubuklar da seçilebilir.
  const [huniTasarimi, setHuniTasarimi] = useState<HuniTasarimi | "cubuk">("huni");
  const zaman = (z: string) => `${tarihYaz(istanbulGunu(z), dil, "kisa")} ${saatYaz(z, dil)}`;
  const enCokGun = Math.max(1, ...r.gunler.map((g) => g.sayi));
  const huni: [Anahtar, number][] = [
    ["orGelen", r.bu.gelen],
    ["orDegerlendirilen", r.bu.degerlendirilen],
    ["orPlanaGiren", r.bu.kabul],
    ["orPaketeDonen", r.bu.pakete],
    ["orTamamlanan", r.bu.tamamlanan],
  ];
  const dikkatMetni = (x: Dikkat): string => {
    const adlar = (x.kisiler ?? []).slice(0, 6).map(kisiAdi).join(", ") + ((x.kisiler?.length ?? 0) > 6 ? "…" : "");
    if (x.tur === "sessiz") return t("orDkSessiz", { n: x.sayi, adlar });
    if (x.tur === "dusus") return t("orDkDusus", { n: x.sayi, adlar });
    if (x.tur === "duzeltme") return t("orDkDuzeltme", { n: x.sayi, adlar });
    if (x.tur === "tekKol") return t("orDkTekKol", { n: x.sayi, adlar });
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

      <h2 className="or-bolum">{t("orOzet")}</h2>
      <div className="or-kutular" data-or-ozet>
        <Kutu ad={t("orGelen")} deger={r.bu.gelen} ek={<><Degisim bu={r.bu.gelen} once={r.onceki.gelen} /> {t("orOncekiOrt", { once: r.onceki.gelen, ort: ondalik(r.ort4.gelen) })}</>} />
        <Kutu ad={t("orPlanaGiren")} deger={r.bu.kabul} ek={<Degisim bu={r.bu.kabul} once={r.onceki.kabul} />} />
        <Kutu ad={t("orRet")} deger={r.bu.ret} ek={<Degisim bu={r.bu.ret} once={r.onceki.ret} />} />
        <Kutu ad={t("orBekliyor")} deger={r.bekleyen.length} />
        <Kutu ad={t("orTamamlanan")} deger={r.bu.tamamlanan} ek={<Degisim bu={r.bu.tamamlanan} once={r.onceki.tamamlanan} />} />
        <Kutu ad={t("orGonderenMuhabir")} deger={`${r.gonderenSayisi} / ${r.muhabirSayisi}`} ek={<Degisim bu={r.gonderenSayisi} once={r.gonderenOnceki} />} />
      </div>

      <h2 className="or-bolum">{t("orDikkat")}</h2>
      <div className="kart">
        {r.dikkat.length === 0 ? (
          <Bos kucuk metin={t("orDikkatYok")} />
        ) : (
          <ul className="or-liste" data-or-dikkat>
            {r.dikkat.map((x, i) => (
              <li key={i}>
                <span className={`or-isik or-isik-${dikkatIsik(x)}`} aria-hidden="true" />
                {dikkatMetni(x)}
              </li>
            ))}
          </ul>
        )}
      </div>

      <h2 className="or-bolum">{t("orSurec")}</h2>
      <div className="or-iki">
        <div className="kart">
          <h3>{t("orYol")}</h3>
          <HuniSecimi deger={huniTasarimi} degistir={setHuniTasarimi} />
          {huniTasarimi !== "cubuk" && <OneriHunisi tasarim={huniTasarimi} asamalar={huni.map(([k, n]) => ({ ad: t(k), n }))} />}
          {huniTasarimi === "cubuk" && huni.map(([k, n]) => (
            <div className="or-huni" key={k}>
              <span>{t(k)}</span>
              <span className="or-cubuk-kap">
                <span className="or-cubuk" style={{ width: `${r.bu.gelen ? Math.max(2, (n / r.bu.gelen) * 100) : 0}%` }} />
              </span>
              <b>
                {n} {r.bu.gelen ? <small>{yuzde(n / r.bu.gelen)}</small> : null}
              </b>
            </div>
          ))}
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
      <div className="or-iki">
        <div className={`kart tablo-sar${matris ? " or-matris-sar" : ""}`}>
          <h3>{t("orKolaGore")}</h3>
          <MuhabirTablosuSecimi deger={muhabirGorunum} degistir={setMuhabirGorunum} />
          <table className={matris ? "tablo or-matris" : "tablo kartli"} data-or-masalar>
            <thead>
              <tr>
                <th>{t("tur")}</th>
                <th>{t("orGelen")}</th>
                <th>{t("orPay")}</th>
                <th>{t("orPlanaGiren")}</th>
                <th>{t("orRet")}</th>
              </tr>
            </thead>
            <tbody>
              {r.kollar.map((k) => (
                <tr key={k.kol}>
                  <td className="birincil" data-etiket={t("tur")}>{t(TUR_ADI[k.kol])}</td>
                  <td data-etiket={t("orGelen")}>{k.sayi}</td>
                  <td data-etiket={t("orPay")}>
                    {yuzde(r.bu.gelen ? k.sayi / r.bu.gelen : 0)} <small className="or-soluk">({yuzde(k.pay4)})</small>
                  </td>
                  <td data-etiket={t("orPlanaGiren")}>{k.kabul}</td>
                  <td data-etiket={t("orRet")}>{k.ret}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`kart tablo-sar${matris ? " or-matris-sar" : ""}`}>
          <h3>{t("orKaynakKanal")}</h3>
          {/* Tabloda kaynak ve kanal ayrı başlıklı iki tablo: sütunları farklı (kaynakta plana giren, kanalda pay). */}
          <table className={matris ? "tablo or-matris" : "tablo kartli"} data-or-kaynaklar>
            {matris && (
              <thead>
                <tr>
                  <th>{t("kaynak")}</th>
                  <th>{t("orGelen")}</th>
                  <th>{t("orPlanaGiren")}</th>
                </tr>
              </thead>
            )}
            <tbody>
              {r.kaynaklar.map((k) => (
                <tr key={k.kaynak}>
                  <td className="birincil" data-etiket={t("kaynak")}>{t(kaynakAdi(k.kaynak))}</td>
                  <td data-etiket={t("orGelen")}>{k.sayi}</td>
                  <td data-etiket={t("orPlanaGiren")}>{k.kabul}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table className={matris ? "tablo or-matris ara-ust" : "tablo kartli"} data-or-kanallar>
            {matris && (
              <thead>
                <tr>
                  <th>{t("orKanal")}</th>
                  <th>{t("orGelen")}</th>
                  <th>{t("orPay")}</th>
                </tr>
              </thead>
            )}
            <tbody>
              {r.kanallar.map((k) => (
                <tr key={k.kanal}>
                  <td className="birincil" data-etiket={t("kanal")}>{t(KANAL_ADI[k.kanal])}</td>
                  <td data-etiket={t("orGelen")}>{k.sayi}</td>
                  <td data-etiket={t("orPay")}>{yuzde(r.bu.gelen ? k.sayi / r.bu.gelen : 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <h2 className="or-bolum">{t("orMuhabirler")}</h2>
      <div className="or-kutular">
        <Kutu ad={t("orGonderenMuhabir")} deger={`${r.gonderenSayisi} / ${r.muhabirSayisi}`} />
        <Kutu ad={t("orMuhabirBasina")} deger={ondalik(r.gonderenSayisi ? r.muhabirOnerisi.gelen / r.gonderenSayisi : 0)} />
        <Kutu
          ad={t("orMuhabirKabul")}
          deger={yuzde(r.muhabirOnerisi.kabul + r.muhabirOnerisi.ret ? r.muhabirOnerisi.kabul / (r.muhabirOnerisi.kabul + r.muhabirOnerisi.ret) : null)}
        />
        <Kutu ad={t("orDuzeltmeyeGiden")} deger={r.duzeltmeyeGiden} ek={t("orYenidenGelen", { n: r.duzeltmedenDonen })} />
        <Kutu ad={t("orEpostaPayi")} deger={yuzde(r.epostaPayi)} />
      </div>
      <MuhabirTablosuSecimi deger={muhabirGorunum} degistir={setMuhabirGorunum} />
      <div className={`kart tablo-sar${matris ? " or-matris-sar" : ""}`}>
        <table className={matris ? "tablo or-matris" : "tablo kartli"} data-or-muhabirler data-or-gorunum={matris ? "tablo" : "kart"}>
          <thead>
            <tr>
              <th>{t("muhabir")}</th>
              <th>{t("orGonderdi")}</th>
              <th>{t("orOncekiHafta")}</th>
              <th>{t("or4Hafta")}</th>
              <th>{t("orPlanaGiren")}</th>
              <th>{t("orPaketeDonen")}</th>
              <th>{t("orTamamlanan")}</th>
              <th>{t("orRet")}</th>
              <th>{t("orErtelendi")}</th>
              <th>{t("orDuzeltme")}</th>
              <th>{t("orKabulOrani")}</th>
              <th>{t("orKollar")}</th>
              <th>{t("kanal")}</th>
              <th>{t("orAktifGun")}</th>
            </tr>
          </thead>
          <tbody>
            {r.muhabirler.map((m) => (
              <tr key={m.kisi.id} className={m.gonderdi ? "" : "or-soluk"}>
                <td className="birincil" data-etiket={t("muhabir")}>
                  {kisiAdi(m.kisi.id)}
                  {m.sessizHafta > 1 && <small> · {t("orSessizHafta", { n: m.sessizHafta })}</small>}
                </td>
                <td data-etiket={t("orGonderdi")}>
                  <b>{m.gonderdi}</b>
                </td>
                <td data-etiket={t("orOncekiHafta")}>{m.onceki}</td>
                <td data-etiket={t("or4Hafta")}>
                  {ondalik(m.ort4)} <i className={m.gonderdi > m.ort4 ? "or-art" : m.gonderdi < m.ort4 ? "or-dus" : ""}>{m.gonderdi > m.ort4 ? "▲" : m.gonderdi < m.ort4 ? "▼" : "="}</i>
                </td>
                <td data-etiket={t("orPlanaGiren")}>{m.kabul}</td>
                <td data-etiket={t("orPaketeDonen")}>{m.pakete}</td>
                <td data-etiket={t("orTamamlanan")}>{m.tamamlanan}</td>
                <td data-etiket={t("orRet")}>{m.ret}</td>
                <td data-etiket={t("orErtelendi")}>{m.ertelendi}</td>
                <td data-etiket={t("orDuzeltme")}>{m.duzeltme}</td>
                <td data-etiket={t("orKabulOrani")}>{yuzde(m.kabulOrani)}</td>
                <td data-etiket={t("orKollar")}>{m.kollar.map(([k, n]) => `${t(TUR_ADI[k])} ${n}`).join(" · ")}</td>
                <td data-etiket={t("kanal")}>{m.kanallar.map((k) => t(KANAL_ADI[k])).join(", ")}</td>
                <td data-etiket={t("orAktifGun")}>{m.gonderdi ? `${m.aktifGun}/7` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Tablo görünümünde öne çıkanlar ve muhabirlerin önerileri tek tablo (kullanıcı: ayrı ayrı değil, temiz tablo). */}
      {matris && r.oneCikanlar.length > 0 && (
        <div className="kart tablo-sar or-matris-sar">
          <h3 className="or-art">{t("orOneCikanlar")}</h3>
          <table className="tablo or-matris" data-or-one-cikanlar>
            <thead>
              <tr>
                <th>{t("orOlcut")}</th>
                <th>{t("muhabir")}</th>
                <th>{t("orDeger")}</th>
              </tr>
            </thead>
            <tbody>
              {r.oneCikanlar.map((x) => (
                <tr key={x.tur}>
                  <td>{t(x.tur === "enCok" ? "orOcEnCokAd" : x.tur === "enYuksekKabul" ? "orOcKabulAd" : x.tur === "enCokTamamlanan" ? "orOcTamamAd" : "orOcArtisAd")}</td>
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
      {matris && r.muhabirler.some((m) => m.gonderdi > 0) && (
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
              {r.muhabirler
                .filter((m) => m.gonderdi > 0)
                .flatMap((m) =>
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
      {!matris && (
        <>
      {r.oneCikanlar.length > 0 && (
        <div className="kart">
          <h3 className="or-art">{t("orOneCikanlar")}</h3>
          <ul className="or-liste">
            {r.oneCikanlar.map((x) => (
              <li key={x.tur}>
                {x.tur === "enCok"
                  ? t("orOcEnCok", { ad: kisiAdi(x.kisi), n: x.deger })
                  : x.tur === "enYuksekKabul"
                    ? t("orOcKabul", { ad: kisiAdi(x.kisi), oran: yuzde(x.deger) })
                    : x.tur === "enCokTamamlanan"
                      ? t("orOcTamam", { ad: kisiAdi(x.kisi), n: x.deger })
                      : t("orOcArtis", { ad: kisiAdi(x.kisi), once: ondalik(x.onceki ?? 0), n: x.deger })}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="or-muhabir-kartlari">
        {r.muhabirler
          .filter((m) => m.gonderdi > 0)
          .map((m) => (
            <details className="kart or-muhabir-karti" key={m.kisi.id} data-or-muhabir-karti>
              <summary>
                <b>{kisiAdi(m.kisi.id)}</b> · {t("orOneriSayisi", { n: m.gonderdi })} · {t("orKabulOrani")} {yuzde(m.kabulOrani)}
              </summary>
              <table className="tablo kartli">
                <tbody>
                  {m.oneriler.map((o) => (
                    <tr key={o.id}>
                      <td data-etiket={t("gun")}>{gunAdi(istanbulGunu(o.zaman), dil)}</td>
                      <td className="icerik-sutun birincil" data-etiket={t("paketBasligi")}>
                        <Icerik blok>{o.paketBasligi || o.haberBasligi}</Icerik>
                      </td>
                      <td data-etiket={t("tur")}>
                        {t(TUR_ADI[o.tur])}
                        {o.bicim ? ` / ${t(BICIM_ADI(o.bicim))}` : ""}
                      </td>
                      <td data-etiket={t("durum")}>{sonucRozet(o)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          ))}
      </div>

        </>
      )}
      <h2 className="or-bolum">{t("orGozlemler")}</h2>
      <div className="kart">
        <ul className="or-liste">
          {gozlemler.map((g, i) => (
            <li key={i}>{g}</li>
          ))}
        </ul>
      </div>

      <h2 className="or-bolum or-ek">{t("orEkA", { n: r.oneriler.length })}</h2>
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

      <h2 className="or-bolum or-ek">{t("orEkB", { n: r.ret.length })}</h2>
      <div className="kart tablo-sar">
        {r.ret.length === 0 ? (
          <Bos kucuk metin={t("kayitYok")} />
        ) : (
          <table className="tablo kartli">
            <thead>
              <tr>
                <th>{t("kaynak")}</th>
                <th className="icerik-sutun">{t("paketBasligi")}</th>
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
                  <td data-etiket={t("orGerekce")} dir="auto">
                    {o.gerekce ?? ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <h2 className="or-bolum or-ek">{t("orEkC", { n: r.bekleyen.length })}</h2>
      <div className="kart tablo-sar">
        {r.bekleyen.length === 0 ? (
          <Bos kucuk metin={t("kayitYok")} />
        ) : (
          <table className="tablo kartli">
            <thead>
              <tr>
                <th>{t("orGelis")}</th>
                <th>{t("kaynak")}</th>
                <th className="icerik-sutun">{t("paketBasligi")}</th>
                <th>{t("durum")}</th>
              </tr>
            </thead>
            <tbody>
              {r.bekleyen.map((o) => (
                <tr key={o.id}>
                  <td data-etiket={t("orGelis")}>{zaman(o.zaman)}</td>
                  <td data-etiket={t("kaynak")}>{kaynakYazisi(o)}</td>
                  <td className="icerik-sutun birincil" data-etiket={t("paketBasligi")}>
                    <Icerik blok>{o.paketBasligi || o.haberBasligi}</Icerik>
                  </td>
                  <td data-etiket={t("durum")}>{sonucRozet(o)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <h2 className="or-bolum or-ek">{t("orEkD", { n: r.oneriler.length })}</h2>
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
