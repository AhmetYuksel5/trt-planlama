import { Suspense } from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { HataSiniri } from "./bilesenler/HataSiniri";
import "./tasarim.css";
import "./tasarimSecimi";
import "./tema";
import "./egitimVurgu";
import { servisBetiginiKaydet } from "./bildirim";
import { surumIzle } from "./surum";
import { kanalHatirla } from "./kullanim";
import { iosSabitDuzelt } from "./iosSabit";
import { GERCEK } from "./kip";
import { ornekVeriyiTak } from "./veri";

servisBetiginiKaydet();
surumIzle();
// Android uygulamasının izi yalnız ilk yüklemede (document.referrer); sekmeye yazılsın.
kanalHatirla();
iosSabitDuzelt();

const kok = document.getElementById("kok");
if (!kok) throw new Error("Kök eleman bulunamadı.");

const ciz = () =>
  createRoot(kok).render(
    <StrictMode>
      <HataSiniri>
        {/* Kabuk dışında çizilen tembel ekranlar (tanıtım, kayıt, eğitim) için. */}
        <Suspense fallback={null}>
          <App />
        </Suspense>
      </HataSiniri>
    </StrictMode>,
  );

// Demoda örnek veri ayrı parçadan, çizimden önce (veri.ts → ornekVeriyiTak); gerçek kip indirmez.
if (GERCEK) ciz();
else
  void import("./ornek").then(({ ORNEK }) => {
    ornekVeriyiTak(ORNEK);
    ciz();
  });
