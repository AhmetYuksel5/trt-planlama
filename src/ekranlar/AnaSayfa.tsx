import type { Kisi } from "../veri";
import { lazy } from "react";
// Yönetici paneli yalnız yöneticinin ana sayfası: öbürlerinin açılışına inmesin (App içeriği Suspense içinde).
const YoneticiPaneli = lazy(() => import("./YoneticiPaneli"));
import { masaBirimi, yonetimdeMi } from "../yetki";
import { GenelAna, MasaAna, MediaAna, NewsGatheringAna, NewsdeskAna, OutputAna } from "./ana/Birimler";
import MuhabirAna from "./ana/Muhabir";
import { muhabirEkraniMi } from "../yapi";
import PlanlamaAna from "./ana/Planlama";
import YeniPlanlamaAna from "./yeni/PlanlamaAna";
import { planlamaYeniMi } from "../bilesenler/AnaMenu";
import { useYeniTasarim } from "../tasarimSecimi";

/**
 * Ana sayfa sabit bir ekran değil, kişinin birimine göre şekillenen bir
 * çalışma masası (rapor bölüm 6). Yönetim biriminin masası yönetici paneli;
 * birim yöneticileri ona menüden ulaşıyor, kendi masaları değişmiyor.
 */
export default function AnaSayfa({ ben }: { ben: Kisi }) {
  const yeniTasarim = useYeniTasarim();
  // Tam yönetici yeni tasarımda Planlama'nın kutulu ana sayfasında (kullanıcı isteği); yönetici paneli menüde.
  if (ben.hesapYoneticisi && !yonetimdeMi(ben) && planlamaYeniMi(ben, yeniTasarim)) return <YeniPlanlamaAna ben={ben} />;
  // Kademedeki müdür (Input, Output… düğümünde) ve koordinatör de Yönetim gibi: masası yönetici paneli.
  if (yonetimdeMi(ben)) return <YoneticiPaneli ben={ben} ana />;
  // İç muhabirin sayfası dış muhabirinki gibi (kullanıcı; yapi.ts → muhabirEkraniMi).
  if (muhabirEkraniMi(ben)) return <MuhabirAna ben={ben} />;
  // Programlar, Ekonomi, Spor (ve onlar "gibi" çalışan birim): masanın sayfası.
  const masa = masaBirimi(ben);
  if (masa) return <MasaAna ben={ben} birim={masa} />;
  // Yeni tasarımda Planlama (ve onun "gibi" çalışan birim): kutulu ana sayfa (belgeler/planlama-yeni-mimari.md).
  if (planlamaYeniMi(ben, yeniTasarim)) return <YeniPlanlamaAna ben={ben} />;
  switch (ben.birim) {
    case "planlama":
      return <PlanlamaAna ben={ben} />;
    case "muhabir":
      return <MuhabirAna ben={ben} />;
    case "newsdesk":
      return <NewsdeskAna ben={ben} />;
    case "newsgathering":
      return <NewsGatheringAna ben={ben} />;
    case "output":
      return <OutputAna ben={ben} />;
    case "scriptEditor":
      return <OutputAna ben={ben} birim="scriptEditor" />;
    case "media":
      return <MediaAna ben={ben} />;
    case "yonetim":
      return <YoneticiPaneli ben={ben} ana />;
    default:
      return <GenelAna ben={ben} />;
  }
}
