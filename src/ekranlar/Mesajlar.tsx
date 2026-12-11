import { BaglantiliMetin } from "../bilesenler/BaglantiliMetin";
import { TransferKartlari } from "../bilesenler/TransferKarti";
import { useSunucuyaEsit } from "../kip";
import { YzDuzelt } from "../bilesenler/YzDuzelt";
import { MessagesSquare, PenSquare, Search, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { kisiUyar } from "../arama";
import { useEsitYazis } from "../bilesenler/esitYazis";
import { GeriBag } from "../bilesenler/GeriBag";
import { Avatar, Bos, Kart, Pencere } from "../bilesenler/Parcalar";
import { gecenSure, saatYaz, tarihYaz, useDil } from "../dil";
import { dmAnahtari, dmKonulari, dmKonusmasi, dmYazabilir } from "../dogrudanMesaj";
import { dmOkundu, dogrudanMesajGonder } from "../eylemler";
import { sehirAdi } from "../etiketler";
import { bugun, gunEkle, yerelGun } from "../tarih";
import { kisiBul, useVeri, type Kisi } from "../veri";
import { birimAdi, disMuhabirMi } from "../yapi";
import { penceredenGit } from "../yol";
import { SayfaBasi } from "./ana/Planlama";

/*
 * Mesajlar: kişiden kişiye (kullanıcı: işin yazışması aslında anma, Anmalar'a geçti; Mesajlar
 * birebir olsun, Ayşe Ali'ye yazabilsin; dogrudanMesaj.ts). Solda konuşmalar en yenisi üstte,
 * okunmamış kalın ve sayılı; "Yeni mesaj" kişi seçtirir. Sağda konuşma, balonlar işin
 * yazışmasının biçimiyle (`.yazisma`), altta yazma kutusu. Telefonda tek ekran.
 */

/* Kişinin yanındaki yer: dış muhabirde şehir, ekipte birim. */
const kisiYeri = (k?: Kisi) => (k ? (disMuhabirMi(k) && k.sehir ? sehirAdi(k.sehir) : birimAdi(k.birim)) : "");

export function Mesajlar({ ben, secili }: { ben: Kisi; secili?: string }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [ara, setAra] = useState("");
  const [yeni, setYeni] = useState(false);
  const konular = dmKonulari(v, ben.id);
  const uyan = ara.trim()
    ? konular.filter((k) => {
        const kisi = kisiBul(v, k.karsi);
        return kisi && kisiUyar(kisi, ara, v);
      })
    : konular;
  const karsi = secili ? kisiBul(v, secili) : undefined;
  return (
    <>
      <SayfaBasi ikon={<MessagesSquare size={26} />} baslik={t("mMesajlar")} />
      <div className={`mesaj-duzen${secili ? " secili" : ""}`} data-dm>
        <Kart className="mesaj-liste">
          <div className="mk-ara">
            <label className="arama arama-kutu">
              <Search size={16} aria-hidden />
              <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder={t("ara")} aria-label={t("ara")} data-dm-ara />
            </label>
            <button type="button" className="dugme dugme-kucuk" onClick={() => setYeni(true)} data-dm-yeni>
              <PenSquare size={15} /> {t("dmYeni")}
            </button>
          </div>
          {konular.length === 0 ? (
            <Bos metin={t("dmYok")} />
          ) : uyan.length === 0 ? (
            <Bos metin={t("mjAramaYok")} />
          ) : (
            <ul className="mesaj-konulari">
              {uyan.map((k) => {
                const kisi = kisiBul(v, k.karsi);
                const yer = kisiYeri(kisi);
                const benim = k.son.kisiId === ben.id;
                return (
                  <li key={k.karsi}>
                    <a
                      href={`#/mesajlar/${k.karsi}`}
                      className={`mesaj-konu${k.okunmamis ? " okunmamis" : ""}${k.karsi === secili ? " secili" : ""}`}
                      aria-current={k.karsi === secili ? "true" : undefined}
                      data-dm-konu={k.karsi}
                    >
                      <Avatar kisi={kisi} />
                      <span className="mk-govde">
                        <span className="mk-ust">
                          <span className="mk-kim">
                            <b>{ad(kisi)}</b>
                            {yer && <span className="sonuk"> · {yer}</span>}
                          </span>
                          <span className="mk-bekleme">
                            <time dateTime={k.son.zaman}>{gecenSure(k.son.zaman, dil)}</time>
                          </span>
                        </span>
                        <span className="mk-son">
                          {benim && <small className="mk-yazan">{t("mjSen")}:</small>}
                          <span className="mk-metin" dir="auto">
                            {k.son.metin}
                          </span>
                          {k.okunmamis > 0 && (
                            <em className="dugme-sayi" data-dm-okunmamis>
                              {k.okunmamis}
                            </em>
                          )}
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </Kart>
        {secili && (
          <section className="kart mesaj-konusma" data-dm-konusma={secili}>
            <div className="mesaj-konusma-bas">
              <div className="mkb-ust">
                <GeriBag href="#/mesajlar" metin={t("mMesajlar")} />
              </div>
              {karsi && (
                <span className="mkb-kim" data-dm-karsi={karsi.id}>
                  <Avatar kisi={karsi} boy="kucuk" />
                  <b>{ad(karsi)}</b>
                  {kisiYeri(karsi) && <span className="sonuk">· {kisiYeri(karsi)}</span>}
                </span>
              )}
            </div>
            {karsi ? <Konusma key={karsi.id} ben={ben} karsi={karsi} /> : <Bos metin={t("dmYazamaz")} />}
          </section>
        )}
      </div>
      {yeni && <KisiSec ben={ben} kapat={() => setYeni(false)} />}
    </>
  );
}

/* Konuşma: gün ayracı, aynı kişinin on dakika içindeki mesajları tek grup; görününce okunmuş sayılır. */
function Konusma({ ben, karsi }: { ben: Kisi; karsi: Kisi }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [yazi, setYazi] = useState("");
  const { bekliyor, calistir } = useEsitYazis();
  const kutu = useRef<HTMLDivElement>(null);
  const liste = useRef<HTMLOListElement>(null);
  const mesajlar = dmKonusmasi(v, ben.id, karsi.id);
  const yazabilir = dmYazabilir(ben, karsi);
  const anahtar = dmAnahtari(karsi.id);
  const son = mesajlar.filter((m) => m.kisiId !== ben.id).pop()?.zaman;
  // "n yeni" çizgisi açılıştaki bakışa göre: görünür görünmez okunmuş sayılıyor, çizgi yine de kalsın.
  // Okundu, kayıt sunucuyla eşitlenmeden yazılmıyor (mesajOkundu); gözlemci eşitlenince yeniden kurulur. Yoksa
  // sayfa yenilenip konuşma açık gelince okundu hiç yazılmıyor, her yenilemede okunmamış dönüyordu (kullanıcı).
  const esit = useSunucuyaEsit();
  const [ilkBakis] = useState(() => {
    const o = v.mesajOkunan?.[ben.id];
    return o?.k[anahtar] ?? o?.taban ?? "";
  });
  useEffect(() => {
    const el = kutu.current;
    if (!el || !son) return;
    const g = new IntersectionObserver((l) => {
      if (l.some((x) => x.isIntersecting)) dmOkundu(ben, karsi.id, son);
    });
    g.observe(el);
    return () => g.disconnect();
  }, [ben, karsi.id, son, esit]);
  useEffect(() => {
    const el = liste.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [mesajlar.length]);
  // Yazı yalnız yazılınca silinir; kayıt eşitlenmemişse eşitlenince gönderilir (esitYazis.ts).
  const gonder = () =>
    calistir(() => {
      if (dogrudanMesajGonder(ben, karsi.id, yazi)) setYazi("");
    });
  const yeniler = ilkBakis ? mesajlar.filter((m) => m.kisiId !== ben.id && m.zaman > ilkBakis) : [];
  const ilkYeni = yeniler[0]?.id;
  // "Görüldü" yalnız benim son mesajımın altında, karşı onu gördüyse.
  const benimSon = mesajlar.filter((m) => m.kisiId === ben.id).pop();
  const B = bugun();
  const gunAdi = (g: string) => (g === B ? t("bugun") : g === gunEkle(B, -1) ? t("dun") : tarihYaz(g, dil));
  let oncekiGun = "";
  let onceki: { kisiId: string; zaman: number } | null = null;
  return (
    <div className="yazisma" data-yazisma={anahtar} ref={kutu}>
      {mesajlar.length === 0 ? (
        <Bos kucuk metin={t(yazabilir ? "dmIlkMesaj" : "dmYazamaz")} />
      ) : (
        <ol className="mesajlar" ref={liste}>
          {mesajlar.flatMap((m) => {
            const ek = [];
            const gun = yerelGun(m.zaman);
            if (gun !== oncekiGun) {
              oncekiGun = gun;
              onceki = null;
              ek.push(
                <li key={`g-${gun}`} className="mesaj-gun">
                  <span>{gunAdi(gun)}</span>
                </li>,
              );
            }
            if (m.id === ilkYeni) {
              onceki = null;
              ek.push(
                <li key="yeni" className="mesaj-yeni">
                  <span>{t("mjYeni", { n: yeniler.length })}</span>
                </li>,
              );
            }
            const k = m.kisiId === ben.id ? ben : karsi;
            const ms = new Date(m.zaman).getTime();
            const devam = !!onceki && onceki.kisiId === m.kisiId && ms - onceki.zaman < 10 * 60_000;
            onceki = { kisiId: m.kisiId, zaman: ms };
            ek.push(
              <li key={m.id} className={`${m.kisiId === ben.id ? "benim" : ""}${devam ? " devam" : ""}`} data-dm-mesaj>
                <Avatar kisi={k} boy="kucuk" />
                <div>
                  {!devam && (
                    <small>
                      <b>{ad(k)}</b>
                    </small>
                  )}
                  <p dir="auto">
                    <BaglantiliMetin>{m.metin}</BaglantiliMetin>
                  </p>
                  <TransferKartlari metin={m.metin} zaman={m.zaman} />
                  <div className="mesaj-alt">
                    <time dateTime={m.zaman}>{saatYaz(m.zaman, dil)}</time>
                    {m.id === benimSon?.id && m.goruldu && (
                      <small className="dm-goruldu" data-dm-goruldu title={`${tarihYaz(yerelGun(m.goruldu), dil)} ${saatYaz(m.goruldu, dil)}`}>
                        {t("dmGoruldu", { saat: saatYaz(m.goruldu, dil) })}
                      </small>
                    )}
                  </div>
                </div>
              </li>,
            );
            return ek;
          })}
        </ol>
      )}
      {yazabilir && (
        <div className="mesaj-yaz-alani">
          <div className="mesaj-yaz">
            <textarea
              rows={mesajlar.length || yazi ? 2 : 1}
              dir="auto"
              value={yazi}
              aria-label={t("mesaj")}
              onChange={(e) => setYazi(e.target.value)}
              onKeyDown={(e) => {
                // Ctrl/⌘+Enter gönderir; düz Enter satır açar (işin yazışmasıyla aynı).
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) gonder();
              }}
              data-dm-yazi
            />
            <button type="button" className="dugme" disabled={!yazi.trim() || bekliyor} onClick={gonder} data-dm-gonder>
              <Send size={15} className="yon" /> {bekliyor ? t("esitleninceYazilacak") : t("gonder")}
            </button>
          </div>
          <YzDuzelt metin={yazi} degistir={setYazi} />
        </div>
      )}
    </div>
  );
}

/* "Yeni mesaj": yazılabilen kişiler (dmYazabilir), adla, birimle, şehirle aranır. */
function KisiSec({ ben, kapat }: { ben: Kisi; kapat: () => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const [ara, setAra] = useState("");
  const adaylar = v.kisiler
    .filter((k) => dmYazabilir(ben, k) && (!ara.trim() || kisiUyar(k, ara, v)))
    .sort((a, b) => ad(a).localeCompare(ad(b)))
    .slice(0, 60);
  return (
    <Pencere baslik={t("dmKisiSec")} kapat={kapat}>
      <div className="dm-kisi-sec" data-dm-kisi-sec>
        <label className="arama arama-kutu">
          <Search size={16} aria-hidden />
          <input type="search" autoFocus value={ara} onChange={(e) => setAra(e.target.value)} placeholder={t("ara")} aria-label={t("ara")} data-dm-kisi-ara />
        </label>
        {adaylar.length === 0 ? (
          <Bos kucuk metin={t("dmKisiYok")} />
        ) : (
          <ul className="mesaj-konulari">
            {adaylar.map((k) => (
              <li key={k.id}>
                <a href={`#/mesajlar/${k.id}`} className="mesaj-konu" onClick={(e) => penceredenGit(e, kapat, `#/mesajlar/${k.id}`)} data-dm-aday={k.id}>
                  <Avatar kisi={k} />
                  <span className="mk-govde">
                    <span className="mk-kim">
                      <b>{ad(k)}</b>
                      {kisiYeri(k) && <span className="sonuk"> · {kisiYeri(k)}</span>}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Pencere>
  );
}
