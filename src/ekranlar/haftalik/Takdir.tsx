import { CircleCheck, Mail, MailCheck } from "lucide-react";
import { useState } from "react";
import { tbcKesinlestir } from "../../bilesenler/GorevlendirmeKarti";
import { Pencere, bildir } from "../../bilesenler/Parcalar";
import { saatYaz, useDil, type Anahtar } from "../../dil";
import { acilacakSahaPaketleri, sahaIsleri, sahaProgrami } from "../../saha";
import { sahaPaketiKaydet, sahaTablosuDuzenlenir, sahaTablosuKaydet, gorevPostasiGitti, gorevTablosuDuzenlenir, gorevTablosuKaydet, haftalikTakdirBildirildi, kalemTbcKaldir, kalemProgramiSec, oneriProgramiSec } from "../../eylemler";
import { kalemAdi, kalemYapimTbc } from "../../haftalik";
import { GERCEK } from "../../kip";
import { useBen } from "../../oturum";
import { postaGonder } from "../../posta-kapi";
import { muhabirAdresleri } from "../../muhabirIletisim";
import { haftalikTakdirKalemleri, kalemBildirimi, kalemTakdirEpostasi, sahaGorevEpostasi, postaGovdesi, postaProgrami, ekonomiCcEksik, takdirAdresi, type TakdirEpostasi } from "../../takdir";
import { getir, kisiBul, oneriBul, useVeri, type Durum, type HaftalikKalem, type HaftalikPlan, type Karar, type Kisi, type Paket } from "../../veri";
import { yapabilir } from "../../yetki";
import { TakdirListesi, type TakdirSatiri } from "../nextday/Takdir";

/*
 * Weekly ⋯ › "Kabul edilen paketler" (kullanıcı: kesinleşen haftanın paketleri
 * sıralansın, dilediğine posta göndereyim; gönderilmeyen Next Day hazırlanırken
 * karşıma çıksın). Next Day'in PKG geri bildirimiyle aynı liste ve şablon;
 * paket henüz doğmamış olabildiği için iz kalemde (eylemler.ts →
 * haftalikTakdirBildirildi). Sıra planınki: gün sırası; günsüzler kendi sekmesinde.
 */
// Masa program ama program belli değilse postada program sorulur (CC adresleri program başına).
// Önerisi olmayan (Weekly'de doğrudan girilmiş) kalemde seçim kalemin kendisine yazılır.
const programSecimi = (d: Durum, haftaId: string, k: HaftalikKalem): Pick<TakdirSatiri, "programSec"> => {
  const o = oneriBul(d, k.oneriId);
  if ((o?.tur ?? k.tur) !== "program" || postaProgrami(o) || k.programId || !(d.programlar ?? []).length) return {};
  return { programSec: (ben, id) => (o ? oneriProgramiSec(ben, o.id, id) : kalemProgramiSec(ben, haftaId, k.id, id)) };
};

/* Saha görevinin ayrı işi: her işin postası ayrı, izi paketinde (kullanıcı); masraf ilk gidende (takdir.ts → sahaGorevEpostasi). */
const sahaIsSatiri = (d: Durum, ben: Kisi, p: Paket): TakdirSatiri => {
  const o = oneriBul(d, p.oneriId);
  const sira = o?.saha?.paketler.findIndex((x) => x.paketId === p.id) ?? -1;
  return {
  id: p.id,
  baslik: p.baslik,
  muhabirId: p.muhabirId,
  gitti: p.takdirBildirimi,
  grup: p.oneriId,
  eposta: (d, gonderen, atif) => sahaGorevEpostasi(d, d.paketler.find((x) => x.id === p.id) ?? p, gonderen, atif),
  isaretle: (b, e) => gorevPostasiGitti(b, p.id, e),
  // Masası Programlar ise hangi program (kullanıcı): seçim pakete yazılır, CC ve metin o programdan.
  ...(p.tur === "program" && o && sira >= 0 && !sahaProgrami(o.saha!.paketler[sira], o) && (d.programlar ?? []).length && { programSec: (b: Kisi, id: string) => sahaPaketiKaydet(b, o.id, sira, { programId: id }) }),
  yazici: { duzenlenir: (a) => sahaTablosuDuzenlenir(ben, p.id, a), kaydet: (a, x) => sahaTablosuKaydet(ben, p.id, a, x) },
  };
};

// `stok`: Stok sayfasından (kesinleştirmenin ardından) yalnız "Stok ve programlar" listesi. `yalniz`: tek kalemin
// postası, önizlemesi açık (şartı yeni karşılanan iş; GorevPostasiPenceresi).
export function HaftalikTakdirPenceresi({ ben, hafta, kapat, stok, yalniz, yalnizIs }: { ben: Kisi; hafta: HaftalikPlan; kapat: () => void; stok?: boolean; yalniz?: string; /** Saha görevinin tek ayrı işi (paket). */ yalnizIs?: string }) {
  const { t } = useDil();
  const v = useVeri();
  const kalemler = haftalikTakdirKalemleri(hafta, v).filter((k) => !yalniz || k.id === yalniz).sort((a, b) => (a.tarih ?? "9").localeCompare(b.tarih ?? "9"));
  // İki ayrı liste (kullanıcı): günlük haberler Next Day'e gidiyor, "Stok ve programlar"ın
  // günsüz paketleri stoka ve masalara; görev postaları toplantıdan sonra ayrı ayrı gönderiliyor.
  const gruplar = { gunluk: kalemler.filter((k) => k.tarih), stok: kalemler.filter((k) => !k.tarih) };
  const [sekme, setSekme] = useState<keyof typeof gruplar>(stok || (!gruplar.gunluk.length && gruplar.stok.length) ? "stok" : "gunluk");
  const satirlar: TakdirSatiri[] = gruplar[sekme].flatMap((k): TakdirSatiri[] => {
    const isler = sahaIsleri(v, k.oneriId).filter((p) => p.haftalikKalemId === k.id && p.durum !== "iptal");
    if (isler.length) return isler.filter((p) => !yalnizIs || p.id === yalnizIs).map((p) => sahaIsSatiri(v, ben, p));
    return [{
    id: k.id,
    baslik: k.paketBasligi || kalemAdi(k),
    muhabirId: k.muhabirler[0],
    gitti: kalemBildirimi(v, k),
    eposta: (d, gonderen) => kalemTakdirEpostasi(d, d.haftalik.find((h) => h.id === hafta.id)?.kalemler.find((x) => x.id === k.id) ?? k, gonderen),
    isaretle: (b, e) => haftalikTakdirBildirildi(b, hafta.id, k.id, e),
    ...programSecimi(v, hafta.id, k),
    // Günsüz (stok) işin postasında tablo var: hücresinden düzeltilen, paketin kaydına yazılır.
    ...(!k.tarih && { yazici: { duzenlenir: (a) => gorevTablosuDuzenlenir(ben, hafta.id, k.id, a), kaydet: (a, x) => gorevTablosuKaydet(ben, hafta.id, k.id, a, x) } }),
    }];
  });
  return (
    <Pencere baslik={t(yalniz ? "gpDugme" : "kabulEdilenPaketler")} kapat={kapat} genis>
      {!stok && <div className="sekmeler" role="tablist" aria-label={t("kabulEdilenPaketler")}>
        {(["gunluk", "stok"] as const).map((x) => (
          <button key={x} type="button" role="tab" aria-selected={sekme === x} className={sekme === x ? "acik" : ""} onClick={() => setSekme(x)} data-takdir-sekme={x}>
            {t(x === "gunluk" ? "tkGunluk" : "stokVeProgramlar")} <em>{gruplar[x].reduce((n, k) => n + (sahaIsleri(v, k.oneriId).filter((p) => p.haftalikKalemId === k.id && p.durum !== "iptal").length || 1), 0)}</em>
          </button>
        ))}
      </div>}
      {/* Seçim listenin ilk halinden kuruluyor; sekme değişince liste yeniden kurulsun. */}
      <TakdirListesi key={sekme} ben={ben} satirlar={satirlar} yetkili={yapabilir(ben, "haftalikDuzenle")} sablonTuru={sekme === "stok" ? "stok" : "takdir"} onizle={yalnizIs ?? yalniz} />
    </Pencere>
  );
}

/*
 * Toplantı görünümünde kabul edilen paketin satırındaki zarf (kullanıcı: geri
 * bildirim orada da olsun, basınca onaylansın gitsin). Weekly'nin kalemi ve
 * Next Day'in paketi aynı düğmeyi kullanıyor; tek posta, listedekiyle aynı
 * şablon ve iz; gönderilmişse saatiyle onay işareti.
 */
export function ZarfDugmesi({
  gitti,
  muhabirId,
  eposta,
  isaretle,
}: {
  gitti?: { zaman: string };
  muhabirId?: string;
  /** Gönderim anında en taze kayıttan. */
  eposta: (d: Durum, gonderen: Kisi) => TakdirEpostasi;
  isaretle: (ben: Kisi, e?: TakdirEpostasi) => boolean;
}) {
  const { t, dil } = useDil();
  const v = useVeri();
  const ben = useBen();
  const [mesgul, setMesgul] = useState(false);
  if (!ben) return null;
  if (gitti) {
    const etiket = `${t("tkGitti")} · ${saatYaz(gitti.zaman, dil)}`;
    return (
      <span className="kalem-posta gitti" title={etiket} aria-label={etiket} data-kalem-posta-gitti>
        <MailCheck size={16} />
      </span>
    );
  }
  const adres = takdirAdresi(kisiBul(v, muhabirId));
  const etiket = adres ? `${t("tkGonder", { n: "1" })} · ${muhabirAdresleri(kisiBul(v, muhabirId)).join(", ")}` : t("tkAdresYok");
  const gonder = async (e: React.MouseEvent) => {
    // Kalemi seçmesin: satırın kendisi toplantıda seçim düğmesi.
    e.stopPropagation();
    if (!adres) return bildir(t("tkAdresYok"));
    if (ekonomiCcEksik(eposta(getir(), ben))) return bildir(t("tkEkonomiCcYok"));
    if (mesgul || !confirm(t("tkGonderOnay", { n: "1" }))) return;
    setMesgul(true);
    const p = eposta(getir(), ben);
    const g = postaGovdesi(p);
    const r = GERCEK ? await postaGonder({ kime: p.kime, cc: p.cc, bcc: p.bcc, konu: p.konu, metin: g.metin, ...(g.html && { html: g.html }) }) : { tamam: true as const };
    setMesgul(false);
    if (r.tamam && isaretle(ben, p)) bildir(t("tkGonderildi", { n: "1" }));
    else if (!r.tamam) bildir(`${t("tkGonderilemedi")} (${r.ayrinti ?? r.hata})`);
  };
  return (
    <button
      type="button"
      className="kalem-posta"
      title={etiket}
      aria-label={etiket}
      aria-disabled={!adres || mesgul || undefined}
      onClick={(e) => void gonder(e)}
      onKeyDown={(e) => e.stopPropagation()}
      data-kalem-posta
    >
      <Mail size={16} />
    </button>
  );
}

/*
 * Postası gitmiş paketin kabulü geri alınıyor ya da kaydı siliniyor: muhabir görevi almış, sessizce düşmesin.
 * Kabulde kalan karar sormaz.
 */
export const postaliyiBirakir = (k: Pick<HaftalikKalem, "takdirBildirimi">, t: (a: Anahtar) => string, karar?: Karar) => !k.takdirBildirimi || karar === "kabul" || confirm(t("tkPostaGittiOnay"));

/* Paketi doğmuşsa paket kesinleşir (görev ve posta), doğmamışsa yalnız kalemin işareti kalkar; posta düğmesi yerine gelir. */
const kalemTbcKesinlestir = (ben: Kisi, haftaId: string, kalemId: string, t: (a: Anahtar) => string) => {
  const p = getir().paketler.find((x) => x.haftalikKalemId === kalemId && x.yapimTbc && (x.durum === "taslak" || x.durum === "degerlendiriliyor"));
  if (p) return tbcKesinlestir(ben, p.id, t);
  if (kalemTbcKaldir(ben, haftaId, kalemId)) bildir(t("bKaydedildi"));
};

/* Kabul edilen kalem: kesinleşmiş haftada, günü olan pakette toplantıdan önce de. */
export function KalemPostaDugmesi({ hafta, kalem }: { hafta: HaftalikPlan; kalem: HaftalikKalem }) {
  const v = useVeri();
  const ben = useBen();
  const { t } = useDil();
  // Ayrı işlere dönüşen (ya da dönüşecek) saha görevinde tek posta yok: her iş kendi satırından.
  const ayri = sahaIsleri(v, kalem.oneriId).length > 0 || acilacakSahaPaketleri(v, oneriBul(v, kalem.oneriId)).length > 0;
  const posta = ayri ? undefined : haftalikTakdirKalemleri(hafta, v).find((k) => k.id === kalem.id);
  // Kabul edilmiş TBC paket (kullanıcı: kesinleşince görev düşsün, posta hazır gelsin): postanın yerinde "Kesinleşti".
  if (ben && kalem.karar === "kabul" && kalemYapimTbc(v, kalem) && yapabilir(ben, "haftalikDuzenle"))
    return (
      <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => kalemTbcKesinlestir(ben, hafta.id, kalem.id, t)} data-kalem-tbc-kesinlesti={kalem.id}>
        <CircleCheck size={14} /> {t("tbcKesinlesti")}
      </button>
    );
  if (!ben || !yapabilir(ben, "haftalikDuzenle") || !posta) return null;
  return (
    <ZarfDugmesi
      gitti={kalemBildirimi(v, kalem)}
      muhabirId={posta.muhabirler[0]}
      eposta={(d, g) => kalemTakdirEpostasi(d, d.haftalik.find((h) => h.id === hafta.id)?.kalemler.find((x) => x.id === kalem.id) ?? kalem, g)}
      isaretle={(b, e) => haftalikTakdirBildirildi(b, hafta.id, kalem.id, e)}
    />
  );
}
