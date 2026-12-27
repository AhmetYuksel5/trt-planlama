import { Suspense, lazy, type ReactNode } from "react";
import type { PostaBelgesi, PostaVurgusu } from "../postaBicim";
import { Icerik } from "./Parcalar";

/* Posta gövdesinin yazı alanı; düzenleyici (TipTap) yalnız posta yazılırken yüklenir. */
export interface PostaMetniOz {
  /** Şablondan gelen ya da yazılmış metin; `icerik` verilirse (biçimlenmişse) o geçerli. */
  metin: string;
  icerik?: PostaBelgesi;
  vurgular?: PostaVurgusu[];
  degistir: (metin: string, icerik: PostaBelgesi) => void;
  /** Metindeki "{tablo}"nun yerinde çizilen tablo. */
  tablo?: ReactNode;
  etiket: string;
  /** Yazı alanının veri öznitelikleri (testler, arama). */
  veri?: Record<string, string>;
  devre?: boolean;
}
const Duzenleyici = lazy(() => import("./PostaDuzenleyici"));

export function PostaMetni(p: PostaMetniOz) {
  return (
    <Suspense
      fallback={
        <div className="posta-duzenleyici">
          <Icerik blok className="posta-yazi takdir-metin">
            {p.metin}
          </Icerik>
        </div>
      }
    >
      <Duzenleyici {...p} />
    </Suspense>
  );
}
