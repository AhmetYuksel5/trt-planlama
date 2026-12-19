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
import { GERCEK, firebaseYukle } from "./kip";
import { gercekKipKurulu } from "./firebase-ayar";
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
// Gerçek kipte Firebase kitaplığı ve oturum çizimle paralel başlar (kullanıcı: ilk sayfaya gelme yavaş): App'in
// efektini beklemiyor; App yine çağırıyor, başlatıcı bir kez kurar.
if (GERCEK) {
  if (gercekKipKurulu()) void firebaseYukle().then((f) => f.gercekKipiBaslat());
  ciz();
}
else
  void import("./ornekParcasi").then((p) => {
    ornekVeriyiTak(p);
    ciz();
  });
