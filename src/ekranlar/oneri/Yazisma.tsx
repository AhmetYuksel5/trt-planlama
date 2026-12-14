import { ciktiDili } from "../../ornekDili";
import { BaglantiliMetin } from "../../bilesenler/BaglantiliMetin";
import { TransferKartlari } from "../../bilesenler/TransferKarti";
import { useSunucuyaEsit } from "../../kip";
import { YzDuzelt } from "../../bilesenler/YzDuzelt";
import { TarihGirdisi } from "../../bilesenler/TarihSaat";
import { useEsitYazis } from "../../bilesenler/esitYazis";
import { Bell, Check, Lightbulb, MessageSquare, Send, SmilePlus } from "lucide-react";
import { useHareketMetni } from "../../bilesenler/Hareket";
import { birimAdi } from "../../yapi";
import { AnmaGirdisi } from "../../bilesenler/Anma";
import { useEffect, useRef, useState } from "react";
import { Avatar, Bos, Icerik, Kart, NotKutu, Pencere, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { OneriDurumRozeti } from "../../bilesenler/Tablolar";
import { metin, saatYaz, tarihYaz, useDil } from "../../dil";
import { TEPKI_EMOJILERI, mesajGonder, mesajOkundu, mesajTepkisi, muhabireOneriGonder, teklifiKabulEt, ulkesi } from "../../eylemler";
import { konuAnahtari, konuKatilimcisi, konuMesajlari, konuMuhabiri, mesajAlicilari, type MesajKonusu } from "../../mesajlasma";
import { SECILEN_TURLER, kisiBul, useVeri, type Durum, type Bicim, type BirimId, type IcerikTuru, type Kisi, type Oneri } from "../../veri";
import { TUR_ADI } from "../../etiketler";
import { bugun, gunEkle, yerelGun } from "../../tarih";
import { teklifKabulEdebilir, yapabilir } from "../../yetki";
import { BicimSecici, MuhabirSecici } from "../nextday/Formlar";

/**
 * İşin yazışması (mesajlasma.ts): muhabir, Planlama ve masa arasında; konu
 * öneri ya da önerisiz paket. Önerinin penceresinde, paket sayfasında ve
 * Mesajlar sayfasında aynı konuşma. Mesaj ayrı kayıt (veri.ts → Mesaj).
 * Ekranda göründüğünde okunmuş sayılır (katlı bölümdeyken değil).
 */
export function IsYazismasi({ ben, konu, kart = true, olaylar = false }: { ben: Kisi; konu: MesajKonusu; kart?: boolean; olaylar?: boolean }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [yazi, setYazi] = useState("");
  const { bekliyor, calistir } = useEsitYazis();
  const kutu = useRef<HTMLDivElement>(null);
  const liste = useRef<HTMLOListElement>(null);
  const hareketMetni = useHareketMetni();
  const mesajlar = konuMesajlari(v, konu);
  const yazabilir = konuKatilimcisi(ben, v, konu, yapabilir(ben, "oneriDegerlendir"));
  const anahtar = konuAnahtari(konu);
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
    if (!el || !son || !yazabilir) return;
    const g = new IntersectionObserver((l) => {
      if (l.some((x) => x.isIntersecting)) mesajOkundu(ben, anahtar, son);
    });
    g.observe(el);
    return () => g.disconnect();
  }, [ben, anahtar, son, yazabilir, esit]);
  // Konuşma sondan okunur: yeni mesajda liste dibe kayar (yalnız listenin kendi kaydırması).
  useEffect(() => {
    const el = liste.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [mesajlar.length]);
  if (!konuMuhabiri(v, konu)) return null;
  // Yazı yalnız yazılınca silinir; kayıt eşitlenmemişse eşitlenince gönderilir (esitYazis.ts).
  const gonder = () =>
    calistir(() => {
      if (mesajGonder(ben, konu, yazi)) setYazi("");
    });
  /*
   * İşin olayları (Mesajlar sayfasında): konuşma başladıktan sonra öneriye ya
   * da paketlerine düşen hareketler, mesajların arasında ince satır. Kişi işin
   * sayfasını açmadan konuşmanın neye göre ilerlediğini görür.
   */
  const paketler = new Set(konu.paketId ? [konu.paketId] : v.paketler.filter((p) => p.oneriId === konu.oneriId).map((p) => p.id));
  const ilk = mesajlar[0]?.zaman ?? "";
  const olayListesi = olaylar && ilk
    ? v.hareketler.filter((h) => h.zaman >= ilk && h.tip !== "oneriMesaji" && h.tip !== "bahsedildi" && ((konu.oneriId && h.oneriId === konu.oneriId) || (!!h.paketId && paketler.has(h.paketId))))
    : [];
  type Oge = { tur: "mesaj"; m: (typeof mesajlar)[number] } | { tur: "olay"; h: (typeof olayListesi)[number] };
  const akis: Oge[] = [...mesajlar.map((m) => ({ tur: "mesaj" as const, m })), ...olayListesi.map((h) => ({ tur: "olay" as const, h }))].sort((a, b) =>
    (a.tur === "mesaj" ? a.m.zaman : a.h.zaman).localeCompare(b.tur === "mesaj" ? b.m.zaman : b.h.zaman),
  );
  const yeniler = ilkBakis ? mesajlar.filter((m) => m.kisiId !== ben.id && m.zaman > ilkBakis) : [];
  const ilkYeni = yeniler[0]?.id;
  const B = bugun();
  const gunAdi = (g: string) => (g === B ? t("bugun") : g === gunEkle(B, -1) ? t("dun") : tarihYaz(g, dil));
  const alicilar = mesajAlicilari(ben, v, konu);
  const kimler = [
    ...(alicilar.kime ?? "").split(",").filter(Boolean).map((id) => ad(kisiBul(v, id))),
    ...(alicilar.sahip ?? "").split(",").filter(Boolean).map((b) => birimAdi(b as BirimId)),
  ];
  let oncekiGun = "";
  let onceki: { kisiId: string; zaman: number } | null = null;
  const govde = (
    <div className="yazisma" data-yazisma={anahtar} ref={kutu}>
      {/* Yazabilen için boş yazışmada "mesaj yok" satırı yer kaplamasın: yazı kutusu yeter. */}
      {mesajlar.length === 0 ? (
        !yazabilir && <Bos kucuk metin={t("mesajYok")} />
      ) : (
        <ol className="mesajlar" ref={liste}>
          {akis.flatMap((o) => {
            const zaman = o.tur === "mesaj" ? o.m.zaman : o.h.zaman;
            const gun = yerelGun(zaman);
            const ek = [];
            if (gun !== oncekiGun) {
              oncekiGun = gun;
              onceki = null;
              ek.push(
                <li key={`g-${gun}`} className="mesaj-gun" data-mesaj-gun={gun}>
                  <span>{gunAdi(gun)}</span>
                </li>,
              );
            }
            if (o.tur === "olay") {
              const hm = hareketMetni(o.h, v);
              onceki = null;
              ek.push(
                <li key={o.h.id} className="mesaj-olay" data-mesaj-olay={o.h.tip}>
                  <span>
                    {hm.once}
                    <b>{hm.kisi ? ad(hm.kisi) : t("sistem")}</b>
                    {hm.sonra}
                  </span>
                  <time dateTime={o.h.zaman}>{saatYaz(o.h.zaman, dil)}</time>
                </li>,
              );
              return ek;
            }
            const m = o.m;
            if (m.id === ilkYeni) {
              onceki = null;
              ek.push(
                <li key="yeni" className="mesaj-yeni" data-mesaj-yeni={yeniler.length}>
                  <span>{t("mjYeni", { n: yeniler.length })}</span>
                </li>,
              );
            }
            const k = kisiBul(v, m.kisiId);
            const ms = new Date(m.zaman).getTime();
            // Aynı kişinin on dakika içindeki ardışık mesajları tek grup: ad ve avatar bir kez.
            const devam = !!onceki && onceki.kisiId === m.kisiId && ms - onceki.zaman < 10 * 60_000;
            onceki = { kisiId: m.kisiId, zaman: ms };
            ek.push(
              <li key={m.id} className={`${m.kisiId === ben.id ? "benim" : ""}${devam ? " devam" : ""}`} data-mesaj>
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
                  {/* Tepkiler saatin satırında: tepkisiz mesaj balonu uzamasın. */}
                  <div className="mesaj-alt">
                    <MesajTepkileri ben={ben} v={v} mesajId={m.id} yazabilir={yazabilir} />
                    <time dateTime={m.zaman}>{saatYaz(m.zaman, dil)}</time>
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
            <AnmaGirdisi
              cokSatir
              rows={mesajlar.length || yazi ? 2 : 1}
              deger={yazi}
              aria-label={t("mesaj")}
              degistir={setYazi}
              onKeyDown={(e) => {
                // Ctrl/⌘+Enter gönderir; düz Enter satır açar (Arapça uzun yazışma).
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) gonder();
              }}
              data-mesaj-yazi
            />
            <button type="button" className="dugme" disabled={!yazi.trim() || bekliyor} onClick={gonder} data-mesaj-gonder>
              <Send size={15} className="yon" /> {bekliyor ? t("esitleninceYazilacak") : t("gonder")}
            </button>
          </div>
          {kimler.length > 0 && (
            <small className="sonuk mesaj-kime" data-mesaj-kime>
              <Bell size={12} /> {t("mjBildirim", { kimler: kimler.join(", ") })}
            </small>
          )}
        </div>
      )}
    </div>
  );
  return kart ? (
    <Kart baslik={t("yazisma")} ikon={<MessageSquare size={18} />} ek={String(mesajlar.length)}>
      {govde}
    </Kart>
  ) : (
    govde
  );
}

/*
 * Mesajın emoji tepkileri (veri.ts → MesajTepkisi): emoji başına sayı, ipucunda kimler; kişinin
 * kendi tepkisi vurgulu, basınca kaldırır. "+" küçük seçiciyi açar. Yazamayan yalnız görür.
 */
function MesajTepkileri({ ben, v, mesajId, yazabilir }: { ben: Kisi; v: Durum; mesajId: string; yazabilir: boolean }) {
  const { t, ad } = useDil();
  const [acik, setAcik] = useState(false);
  const kayitlar = (v.mesajTepkileri ?? []).filter((x) => x.mesajId === mesajId && x.emojiler.length);
  const gruplar = TEPKI_EMOJILERI.map((e) => ({ e, kisiler: kayitlar.filter((x) => x.emojiler.includes(e)).map((x) => x.kisiId) })).filter((g) => g.kisiler.length);
  if (!gruplar.length && !yazabilir) return null;
  const bas = (e: string) => {
    mesajTepkisi(ben, mesajId, e);
    setAcik(false);
  };
  return (
    <div className="mesaj-tepkiler" data-mesaj-tepkiler>
      {gruplar.map((g) => {
        const benim = g.kisiler.includes(ben.id);
        return (
          <button
            key={g.e}
            type="button"
            className={`mesaj-tepki${benim ? " benim" : ""}`}
            title={g.kisiler.map((id) => ad(kisiBul(v, id))).join(", ")}
            aria-pressed={benim}
            disabled={!yazabilir}
            onClick={() => bas(g.e)}
            data-mesaj-tepki={g.e}
          >
            <span aria-hidden>{g.e}</span> {g.kisiler.length}
          </button>
        );
      })}
      {yazabilir && (
        <span className="mesaj-tepki-ekle">
          <button type="button" className="ikon-dugme" title={t("mjTepkiBirak")} aria-label={t("mjTepkiBirak")} aria-expanded={acik} onClick={() => setAcik(!acik)} data-mesaj-tepki-ac>
            <SmilePlus size={14} />
          </button>
          {acik && (
            <span className="mesaj-tepki-secici" role="group" aria-label={t("mjTepkiBirak")} data-mesaj-tepki-secici>
              {TEPKI_EMOJILERI.map((e) => (
                <button key={e} type="button" onClick={() => bas(e)} data-mesaj-tepki-sec={e}>
                  {e}
                </button>
              ))}
            </span>
          )}
        </span>
      )}
    </div>
  );
}

/** Önerinin penceresindeki yazışma: önerinin konuşması. */
export function OneriYazismasi({ ben, oneri, kart = true }: { ben: Kisi; oneri: Oneri; kart?: boolean }) {
  if (!oneri.muhabirId) return null;
  return <IsYazismasi ben={ben} konu={{ oneriId: oneri.id }} kart={kart} />;
}

/*
 * Muhabire gelen teklif: muhabir reddedemez, "tamam" der (kullanıcı: dönüş
 * yolu yoktu) ya da yazışmada konuşur; plana alma kararı planlamacıda.
 */
export function TeklifNotu({ ben, oneri }: { ben: Kisi; oneri: Oneri }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  if (oneri.durum !== "teklif" || oneri.muhabirId !== ben.id) return null;
  return (
    <div className="duzeltme-istegi" data-teklif>
      <NotKutu ton={oneri.teklifKabul ? "iyi" : "uyari"} ikon={oneri.teklifKabul ? <Check size={16} /> : <Lightbulb size={16} />}>
        <b>{t("teklifGeldi", { kisi: ad(kisiBul(v, oneri.giren)) })}</b>
        {oneri.teklifKabul ? (
          <p data-teklif-kabul-edildi>{t("tkKabulEttin", { t: `${tarihYaz(yerelGun(oneri.teklifKabul), dil, "kisa")} ${saatYaz(oneri.teklifKabul)}` })}</p>
        ) : (
          teklifKabulEdebilir(ben, oneri) && (
            <div className="dugmeler ara-ust-2">
              <button type="button" className="dugme" onClick={() => teklifiKabulEt(ben, oneri.id) && bildir(t("bTeklifKabul"))} data-teklif-kabul>
                <Check size={16} /> {t("tkTamam")}
              </button>
            </div>
          )
        )}
      </NotKutu>
    </div>
  );
}

/**
 * Muhabire haber önerme formu: muhabir sabitse (profil sayfası) seçici
 * yok. Hedef gün varsayılan yarın, Next Day'in günü.
 */
export function MuhabireOneriPenceresi({ ben, muhabirId, kapat }: { ben: Kisi; muhabirId?: string; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const sabit = muhabirId;
  const [f, setF] = useState({
    muhabirId: sabit ?? "",
    haberBasligi: "",
    gelisme: "",
    paketBasligi: "",
    tur: "haber" as IcerikTuru,
    bicim: "pkg" as Bicim,
    sahaGerekli: true,
    hedefTarih: gunEkle(bugun(), 1),
  });
  const muhabir = kisiBul(v, f.muhabirId);
  const hazir = !!muhabir && !!f.haberBasligi.trim() && !!f.gelisme.trim();
  const gonder = () => {
    if (!muhabir || !confirm(t("eminMisin"))) return;
    const id = muhabireOneriGonder(ben, { ...f, ulke: ulkesi(muhabir.sehir) });
    if (id) {
      bildir(t("muhabireOnerildi"));
      kapat();
    }
  };
  return (
    <Pencere
      baslik={t("muhabireHaberOner")}
      kapat={kapat}
      altBilgi={
        <button className="dugme" disabled={!hazir} onClick={gonder} data-muhabire-gonder>
          <Send size={15} className="yon" /> {t("gonder")}
        </button>
      }
    >
      <div className="form">
        <div className="satir">
          {!sabit && (
            <label>
              {t("muhabir")}
              <MuhabirSecici deger={f.muhabirId} degistir={(id) => setF({ ...f, muhabirId: id })} ic={false} />
            </label>
          )}
          <label>
            {t("hedefPlan")}
            <TarihGirdisi value={f.hedefTarih} min={bugun()} onChange={(e) => setF({ ...f, hedefTarih: e.target.value })} />
          </label>
          <label>
            {t("tur")}
            <select value={f.tur} onChange={(e) => setF({ ...f, tur: e.target.value as IcerikTuru })}>
              {SECILEN_TURLER.map((x) => (
                <option key={x} value={x}>
                  {t(TUR_ADI[x])}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("haberTuru")}
            <BicimSecici deger={f.bicim} degistir={(b) => setF({ ...f, bicim: b })} />
          </label>
        </div>
        <label>
          {t("haberBasligi")}
          <input {...icerikAlani} value={f.haberBasligi} onChange={(e) => setF({ ...f, haberBasligi: e.target.value })} placeholder={metin("haberBasligiIpucu", ciktiDili())} data-muhabire-baslik />
        </label>
        <label>
          {t("gelismeAciklama")}
          <textarea {...icerikAlani} value={f.gelisme} onChange={(e) => setF({ ...f, gelisme: e.target.value })} placeholder={metin("gelismeIpucu", ciktiDili())} data-muhabire-gelisme />
          <YzDuzelt metin={f.gelisme} degistir={(x) => setF({ ...f, gelisme: x })} />
        </label>
        <label>
          {t("onerilenPaketBasligi")} <span className="ipucu">{t("varsa")}</span>
          <input {...icerikAlani} value={f.paketBasligi} onChange={(e) => setF({ ...f, paketBasligi: e.target.value })} />
        </label>
        <label className="secim">
          <input type="checkbox" checked={f.sahaGerekli} onChange={(e) => setF({ ...f, sahaGerekli: e.target.checked })} />
          {t("sahaGerekli")}
        </label>
      </div>
    </Pencere>
  );
}

/**
 * Profil sayfasında muhabire önerilen haberler: öneriler sayfasını
 * görmeyen birim de (yöneticinin izin verdiği) kendi önerisini ve
 * yazışmasını buradan izliyor.
 */
export function MuhabireOnerilenler({ ben, kisi }: { ben: Kisi; kisi: Kisi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState<string | null>(null);
  const liste = v.oneriler.filter((o) => o.yon === "muhabire" && o.muhabirId === kisi.id).sort((a, b) => b.zaman.localeCompare(a.zaman));
  if (!liste.length) return null;
  const secili = liste.find((o) => o.id === acik);
  return (
    <Kart baslik={t("onerilenHaberler")} ek={String(liste.length)}>
      <ul className="liste" data-onerilenler>
        {liste.map((o) => (
          <li key={o.id}>
            <div className="ad">
              <button type="button" className="bag-dugme" onClick={() => setAcik(o.id)} data-onerilen={o.id}>
                <Icerik>{o.haberBasligi}</Icerik>
              </button>
              <small className="sonuk">
                {tarihYaz(yerelGun(o.zaman), dil, "kisa")} · {v.mesajlar.filter((m) => m.oneriId === o.id).length} <MessageSquare size={12} />
              </small>
            </div>
            <OneriDurumRozeti oneri={o} />
          </li>
        ))}
      </ul>
      {secili && (
        <Pencere icerikBasligi baslik={<Icerik>{secili.haberBasligi}</Icerik>} alt={<OneriDurumRozeti oneri={secili} />} kapat={() => setAcik(null)}>
          <div className="metin-kutu">
            <Icerik blok>{secili.gelisme}</Icerik>
          </div>
          {secili.gerekce && (
            <NotKutu ton="uyari">
              <span dir="auto">{secili.gerekce}</span>
            </NotKutu>
          )}
          <div className="ara-ust-2">
            <div className="alan-etiket">{t("yazisma")}</div>
            <OneriYazismasi ben={ben} oneri={secili} kart={false} />
          </div>
        </Pencere>
      )}
    </Kart>
  );
}
