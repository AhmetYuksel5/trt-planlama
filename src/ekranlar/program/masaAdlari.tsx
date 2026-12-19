import { Clapperboard, Landmark, Trophy } from "lucide-react";
import type { ReactNode } from "react";
import type { Anahtar } from "../../dil";
import type { IcerikAlani, MasaBirimi } from "../../programMasasi";

/* Masa adları ve simgeleri ayrı (açılış hızı): App ve ana sayfa bunlar için masa sayfasının bütününü yüklemesin. */
export const MASA_ADI: Record<MasaBirimi, Anahtar> = { program: "biProgram", ekonomi: "biEkonomi", spor: "biSpor" };
export const MASA_IKONU: Record<MasaBirimi, ReactNode> = { program: <Clapperboard size={26} />, ekonomi: <Landmark size={26} />, spor: <Trophy size={26} /> };

/* İçerik alanlarının adı (kokpit ve masa sayfası): ayrı dosyada, kokpit masa sayfasını çekmesin. */
export const ALAN_ADI: Record<IcerikAlani, Anahtar> = { planlamada: "pmAlanPlanlamada", gorevli: "pmAlanGorevli", uretimde: "pmAlanUretimde", hazir: "pmAlanHazir", arsiv: "pmAlanArsiv" };
