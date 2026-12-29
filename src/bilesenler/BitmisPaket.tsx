import { ChevronRight, Lock, Undo2, Mail } from "lucide-react";
import { BICIM_KODU } from "../etiketler";
import { bitmisGorunum, paketGunu, paketSeritTuru } from "../bitmisPaket";
import { paketKapanisi } from "../paketSonucu";
import { paketVideosu } from "../vitrin";
import { durakBul } from "../akis";
import { saatYaz, tarihYaz, useDil, type Anahtar } from "../dil";
import { paketKunyesi } from "../kunye";
import { yerelGun } from "../tarih";
import { kisiBul, useVeri, type Kisi, type KunyeRolu, type Paket } from "../veri";
import { birimAdi } from "../yapi";
import { SON_KUTU, TUR_ROLLERI, listeKur, sureYazisi } from "./AsamaKutulari";
import { KunyeListesi } from "./Kunye";
import { Icerik, sonucAdi } from "./Parcalar";
import { useBen } from "../oturum";

/*
 * Paketin şeridi (kullanıcı: paketler dağınık durmasın, yalnız başlık, tarih ve
 * muhabir; paket öneriden ayırt edilsin). Tek satır: paketin türü (PKG, W&T…; kullanıcı:
 * paket simgesi kargo kutusu gibi duruyordu), başlık, muhabir, tarih ve altında ince aşama
 * çizgisi. Basınca paketin sayfası açılır (kullanıcı: aşağı açılan aşamalar tekrardı, sayfada
 * aşamalara giden yol zaten var; `data-dogrudan`: planlamacıda da kart penceresi araya girmez). Aşama çizgisi dilden bağımsız sağdan başlar: içerik Arapça,
 * Türkçede soldan başlayınca ters okunuyordu.
 */
export function PaketSeridi({ paket }: { paket: Paket }) {
  const { ad, dil, t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const son = paketKapanisi(paket);
  const tur = paketSeritTuru(paket);
  const bicim = BICIM_KODU[paket.bicim ?? "pkg"] ?? "PKG";
  const cizgi = paket.durum === "iptal" ? [] : listeKur(paket).filter((a) => !SON_KUTU.has(a.id) && a.id !== "gfx");
  return (
    <div className={`bp-serit ${tur}`} data-bitmis-serit={paket.id} data-paket-serit={paket.id} data-serit-tur={tur}>
      <a className="bp-bas" href={`#/paketler/${paket.id}`} data-dogrudan>
        <span className={`bp-ikon ${tur}${uzunluk(bicim)}`} title={son ? sonucAdi(t, son, ben) : t("aktif")} lang="en" data-bp-bicim>
          {bicim}
        </span>
        <span className="bp-baslik">
          <Icerik>{paket.baslik}</Icerik>
        </span>
        <span className="bp-alt">
          <span className="bp-kim">{ad(kisiBul(v, paket.muhabirId ?? paket.hazirlayanId))}</span>
          <span className="bp-tarih">{tarihYaz(paketGunu(v, paket), dil, "kisa")}</span>
        </span>
        <ChevronRight size={16} className="bp-ok yon" aria-hidden="true" />
        {cizgi.length > 0 && (
          <span className="bp-bar" aria-hidden="true">
            {cizgi.map((a) => (
              <i key={a.id} className={a.durum === "gecti" ? "gecti" : a.durum ? "simdi" : ""} />
            ))}
          </span>
        )}
      </a>
    </div>
  );
}

/* Tür etiketi sabit genişlikte: uzun tek kelime ("VideoWall") küçülür, kelime ortadan bölünmez; çok kelimeli ad alt alta. */
const uzunluk = (ad: string) => {
  const enUzun = Math.max(...ad.split(/\s+/).map((x) => x.length));
  return enUzun > 7 ? " cok-uzun" : enUzun > 5 ? " uzun" : "";
};

/*
 * Kapanmış paketin yapım aşamaları, yapım dosyasında (PaketDetay). Paketin sayfasında yazan (video, metin) ve aşamanın
 * yanında adı geçen kişi yinelenmez (kullanıcı: tekrar ve karmaşa olmasın).
 */
export function YapimAsamalari({ ben, paket }: { ben: Kisi; paket: Paket }) {
  const { ad, dil, t } = useDil();
  const v = useVeri();
  const g = bitmisGorunum(ben);
  const kunye = paketKunyesi(v, paket);
  const satirlar = listeKur(paket)
    .filter((a) => !SON_KUTU.has(a.id))
    .map((a) => {
      const tur = durakBul(paket, a.id)?.tur ?? a.id;
      const roller = TUR_ROLLERI[tur] ?? [];
      const izler = kunye.filter((s) => roller.includes(s.rol as KunyeRolu)).flatMap((s) => s.kisiler);
      const kisiler = [...new Set(izler.map((k) => k.kisiId))];
      const zaman = izler.map((k) => k.zaman).filter(Boolean).sort().at(-1);
      return { a, kisiler, zaman, iz: paket.asamaIzi?.[a.id] };
    })
    // Yapılmayan pakette yalnız geçilmiş aşamalar: görevlendirilen muhabirin adı aşamayı yapılmış göstermesin.
    .filter((s) => paket.durum !== "iptal" || s.zaman || s.iz);
  const yazilan = new Set(satirlar.filter((s) => s.kisiler.length).flatMap((s) => TUR_ROLLERI[durakBul(paket, s.a.id)?.tur ?? s.a.id] ?? []));
  const kalan = kunye.filter((s) => !yazilan.has(s.rol as KunyeRolu) && (s.ad || s.kisiler.some((k) => k.kisiId !== paket.muhabirId || s.rol !== "muhabir")));
  const klip = !paketVideosu(v, paket)?.oge && paket.klipKodu;
  const notlar = g.not ? (v.asamaNotlari ?? []).filter((n) => n.paketId === paket.id) : [];
  // İptal edilmiş, hiçbir aşaması geçmemiş paket: boş kutu çizilmez.
  if (!satirlar.length && !kalan.length && !notlar.length && !klip) return null;
  return (
    <div className="bp-ic sayfada" data-bitmis-ic={paket.id}>
      <h2 className="bp-ic-baslik">{t("bpYapim")}</h2>
      <ol className="bp-cizgi">
        {satirlar.map(({ a, kisiler, zaman, iz }) => {
          const sure = g.sure(a.masa) && iz;
          return (
            <li key={a.id} className={a.id === "gfx" ? "yan" : ""} data-bp-asama={a.id} data-bp-durum="gecti">
              <span className="bp-i" aria-hidden="true" />
              <span className="bp-ad">{a.ad}</span>
              <span className="bp-yapan">
                {(() => {
                  // Postayla kendiliğinden geçen aşama: yapan "Posta yoluyla · otomatik" (kimseye sayılmaz).
                  const posta = paket.postaIle?.[a.id];
                  if (posta)
                    return (
                      <span className="bp-posta" data-bp-posta={a.id} title={t("akPostaIleNot")}>
                        <Mail size={12} aria-hidden="true" /> {t("akPostaIle")}
                        {posta.kimden && <small> · <bdi>{posta.kimden}</bdi></small>}
                      </span>
                    );
                  // Yapan kişi varsa adı ve birimi; yoksa birim bir kez.
                  const birim = a.masa;
                  if (kisiler.length)
                    return (
                      <>
                        {kisiler.map((k) => ad(kisiBul(v, k))).join(" · ")}
                        {birim && <small> · {birimAdi(birim)}</small>}
                      </>
                    );
                  return birim ? <small>{birimAdi(birim)}</small> : "—";
                })()}
              </span>
              <span className="bp-zaman">
                {(() => {
                  const z = paket.postaIle?.[a.id]?.zaman ?? zaman;
                  return z && `${tarihYaz(yerelGun(z), dil, "kisa")} ${saatYaz(z, dil)}`;
                })()}
                {sure && !paket.postaIle?.[a.id] && iz.sure >= 60_000 && <span data-bp-sure> · {sureYazisi(iz.sure, t)}</span>}
                {sure && !paket.postaIle?.[a.id] && !!iz.iade && (
                  <span className="bp-iade" title={t("akIade", { n: iz.iade })} aria-label={t("akIade", { n: iz.iade })}>
                    {" "}
                    <Undo2 size={12} /> {iz.iade}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
      {/* Biten pakette aşamalar sade görünüyor: postayla kendiliğinden geçen adım tek satırda (kimseye sayılmaz). */}
      {paket.durum === "tamamlandi" &&
        (() => {
          const son = Object.values(paket.postaIle ?? {}).sort((a, b) => a.zaman.localeCompare(b.zaman)).at(-1);
          return (
            son && (
              <p className="asama-posta" data-bp-posta-not>
                <Mail size={14} aria-hidden="true" /> <b>{t("akPostaIle")}</b>
                {son.kimden && <bdi> · {son.kimden}</bdi>} · {tarihYaz(yerelGun(son.zaman), dil, "kisa")} {saatYaz(son.zaman, dil)}
                <small>{t("akPostaIleNot")}</small>
              </p>
            )
          );
        })()}
      {/* Videosu sayfada oynamayan pakette klip kodu yalnız burada. */}
      {g.cikti && klip && (
        <div className="bp-ciktilar">
          <span className="bp-kod" dir="ltr" title={t("klipKodu")}>
            {klip}
          </span>
        </div>
      )}
      {notlar.map((n) => (
        <p key={n.id} className="bp-not" data-bp-not>
          <Lock size={12} aria-hidden="true" /> <b>{ad(kisiBul(v, n.kisiId))}</b> <span dir="auto">{n.metin}</span>
        </p>
      ))}
      {/* Aşamalarda adı geçmeyen roller (öneren, görevlendiren, onaylayan). */}
      <KunyeListesi satirlar={kalan} />
    </div>
  );
}

export type PaketSirasi = "gun" | "muhabir" | "asama" | "baslik" | "yeni";
export const PAKET_SIRALARI: { id: PaketSirasi; ad: Anahtar }[] = [
  { id: "gun", ad: "psSiraGun" },
  { id: "muhabir", ad: "psSiraMuhabir" },
  { id: "asama", ad: "psSiraAsama" },
  { id: "baslik", ad: "psSiraBaslik" },
  { id: "yeni", ad: "psSiraYeni" },
];

/*
 * Paketlerin şerit listesi, seçilen sırayla (kullanıcı: paketler muhabire,
 * yapılacağı güne göre sıralanabilsin). Gün, muhabir ve aşamada başlıklı
 * gruplar; başlık ve son değişende düz liste. Gün her sekmede yeniden
 * eskiye, aşağı doğru (kullanıcı; önce Aktif'te yakından uzağaydı);
 * `artan` eskiden yeniye isteyen yer için.
 */
export function PaketListesi({ paketler, sira, artan }: { paketler: Paket[]; sira: PaketSirasi; artan: boolean }) {
  const { ad, dil, t } = useDil();
  const v = useVeri();
  const gun = (p: Paket) => paketGunu(v, p);
  const gunSirasi = (a: Paket, b: Paket) => (artan ? gun(a).localeCompare(gun(b)) : gun(b).localeCompare(gun(a)));
  const asamaAdi = (p: Paket) => {
    const tur = paketSeritTuru(p);
    if (tur !== "aktif") return t(paketKapanisi(p)!.ad);
    return listeKur(p).find((a) => a.durum === "simdi" || a.durum === "gecikti")?.ad ?? t("aktif");
  };
  const muhabirAdi = (p: Paket) => (p.muhabirId || p.hazirlayanId ? ad(kisiBul(v, p.muhabirId ?? p.hazirlayanId)) : t("psMuhabirsiz"));
  const satirlar = (l: Paket[]) => l.map((p) => <PaketSeridi key={p.id} paket={p} />);

  if (sira === "baslik" || sira === "yeni") {
    const l = [...paketler].sort((a, b) => (sira === "baslik" ? a.baslik.localeCompare(b.baslik, "ar") : b.guncelleme.localeCompare(a.guncelleme)));
    return (
      <div className="bp-liste" data-bitmis-liste data-paket-listesi={sira}>
        {satirlar(l)}
      </div>
    );
  }
  const anahtar = sira === "gun" ? gun : sira === "muhabir" ? muhabirAdi : asamaAdi;
  const gruplar = new Map<string, Paket[]>();
  for (const p of [...paketler].sort(gunSirasi)) {
    const k = anahtar(p);
    gruplar.set(k, [...(gruplar.get(k) ?? []), p]);
  }
  const sirali = [...gruplar.entries()];
  if (sira === "muhabir") sirali.sort(([a], [b]) => a.localeCompare(b, dil));
  return (
    <div className="bp-gruplar" data-paket-listesi={sira}>
      {sirali.map(([k, l]) => (
        <section key={k} className="bp-grup" data-paket-grup={k}>
          <h3 className="bp-grup-baslik">
            {sira === "gun" ? tarihYaz(k, dil, "tam") : k} <em>{l.length}</em>
          </h3>
          <div className="bp-liste">{satirlar(l)}</div>
        </section>
      ))}
    </div>
  );
}
