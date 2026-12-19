import { Suspense, lazy } from "react";

/*
 * İş postası penceresi açılınca iner (açılış hızı): kişi çipi ve görevlendirme kartı Posta ekranının bütününü
 * açılışa çekmesin. Pencereyi Posta dışında açan yer bunu kullanır.
 */
const Agir = lazy(() => import("../ekranlar/posta/Posta").then((m) => ({ default: m.IsPostasiPenceresi })));
export const IsPostasiPenceresi = (p: Parameters<typeof Agir>[0]) => (
  <Suspense fallback={null}>
    <Agir {...p} />
  </Suspense>
);
