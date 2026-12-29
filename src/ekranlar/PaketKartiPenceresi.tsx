import { useEffect, useRef, useState } from "react";
import { useDil } from "../dil";
import { ozelIcerikMi, useVeri, type Kisi } from "../veri";
import { paketKartiylaAcar } from "../yetki";
import { kartAtlanir } from "../paketSonucu";
import { Pencere } from "../bilesenler/Parcalar";
import { OzelMetniDugmesi, StokKarti } from "./StokSayfasi";
import { OzelIcerikKarti } from "./OzelYayin";

/*
 * Pakete her yerden aynı giriş (kullanıcı: özel yayında, Next Day'de, listede, nerede tıklanırsa tıklansın
 * önce Special Coverage'daki kart açılsın; bilgi ve işlev her yerde aynı, ikilik ve karmaşa olmasın).
 * Yirmiyi aşkın ekrandaki paket bağlantısı (`#/paketler/<id>`) tek tek değiştirilmedi: tıklama belgede
 * yakalanıyor, böylece yeni eklenen ekran da kendiliğinden standarda uyar. Yakalanmayanlar: kartın kendi
 * "Paket sayfası" kutusu (`data-dogrudan`), alt sayfalar (yapım dosyası), değiştirici tuşla ya da orta
 * tıkla açılan, zaten paketin sayfasındayken tıklanan ve kendi işini yapıp yönlendirmeyi kesen bağlantı; biten paketin bağlantısı (kartAtlanir) doğrudan sayfaya.
 */
export function PaketKartiPenceresi({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const [id, setId] = useState<string | null>(null);
  const acar = paketKartiylaAcar(ben);
  // "#/paketler/<sekme>" listenin sekmesi: yalnız kayıtta olan paket kimliği yakalanır.
  const vr = useRef(v);
  vr.current = v;
  useEffect(() => {
    if (!acar) return;
    const f = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a || a.closest("[data-dogrudan]") || a.getAttribute("target")) return;
      const m = /^#\/paketler\/([^/?#]+)$/.exec(a.getAttribute("href") ?? "");
      const hedef = m && vr.current.paketler.find((x) => x.id === decodeURIComponent(m[1]));
      if (!m || !hedef || kartAtlanir(hedef)) return;
      if (location.hash.startsWith(`#/paketler/${m[1]}`)) return;
      e.preventDefault();
      setId(decodeURIComponent(m[1]));
    };
    const g = (e: Event) => {
      const pid = (e as CustomEvent<string>).detail;
      const hedef = vr.current.paketler.find((x) => x.id === pid);
      if (!hedef || kartAtlanir(hedef) || location.hash.startsWith(`#/paketler/${pid}`)) return;
      e.preventDefault();
      setId(pid);
    };
    document.addEventListener("click", f);
    addEventListener("paket-karti", g);
    return () => (document.removeEventListener("click", f), removeEventListener("paket-karti", g));
  }, [acar]);
  // Sayfa değişince (kartın kutusundan pakete gidince de) kart kapanır.
  useEffect(() => {
    const f = () => setId(null);
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  const p = id ? v.paketler.find((x) => x.id === id) : undefined;
  if (!p) return null;
  return (
    <Pencere baslik={t("pkKart")} kapat={() => setId(null)}>
      <div className="paket-karti-pencere" data-paket-karti-pencere={p.id}>
        {ozelIcerikMi(p) ? <OzelIcerikKarti ben={ben} p={p} /> : <StokKarti ben={ben} p={p} ek={<OzelMetniDugmesi ben={ben} p={p} />} />}
      </div>
    </Pencere>
  );
}
