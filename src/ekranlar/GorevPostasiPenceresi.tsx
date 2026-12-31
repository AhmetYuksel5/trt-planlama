import { useEffect, useState } from "react";
import { GOREV_POSTASI_OLAYI, useGorevPostasi } from "../bilesenler/GorevlendirmeKarti";
import { haftalikTakdirKalemleri } from "../takdir";
import { useVeri, type Kisi, type Paket } from "../veri";
import { yapabilir } from "../yetki";
import { HaftalikTakdirPenceresi } from "./haftalik/Takdir";

/*
 * Görev postası bulunulan sayfada açılır (kullanıcı: şart karşılanınca posta seçeneği orada hazır olsun; önce paketin
 * sayfasına gidiliyordu). Uygulamada tek yerde duruyor: kabul edilen satır listeden düşünce pencere kapanmasın.
 * Stok toplantısından gelen iş öbür stok görevlendirmeleriyle aynı pencere ve posta (tablolu); muhabiri kabulden önce
 * pakette değişmişse kalemdeki eskidir, posta paketinkiyle gider.
 */
export function GorevPostasiPenceresi({ ben }: { ben: Kisi }) {
  const v = useVeri();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const f = (e: Event) => setId((e as CustomEvent<string>).detail);
    addEventListener(GOREV_POSTASI_OLAYI, f);
    return () => removeEventListener(GOREV_POSTASI_OLAYI, f);
  }, []);
  const p = id ? v.paketler.find((x) => x.id === id) : undefined;
  if (!p) return null;
  const kapat = () => setId(null);
  const hafta = p.haftalikKalemId ? v.haftalik.find((h) => h.kalemler.some((k) => k.id === p.haftalikKalemId)) : undefined;
  const kalem = hafta && yapabilir(ben, "haftalikDuzenle") ? haftalikTakdirKalemleri(hafta, v).find((k) => k.id === p.haftalikKalemId) : undefined;
  if (hafta && kalem && p.sahaNo) return <HaftalikTakdirPenceresi key={p.id} ben={ben} hafta={hafta} stok yalniz={kalem.id} yalnizIs={p.id} kapat={kapat} />;
  if (hafta && kalem && !p.sahaNo && !kalem.tarih && kalem.muhabirler[0] === p.muhabirId) return <HaftalikTakdirPenceresi ben={ben} hafta={hafta} stok yalniz={kalem.id} kapat={kapat} />;
  return <PaketPostasi key={p.id} ben={ben} p={p} kapat={kapat} />;
}

function PaketPostasi({ ben, p, kapat }: { ben: Kisi; p: Paket; kapat: () => void }) {
  return <>{useGorevPostasi(ben, p, kapat).pencere}</>;
}
