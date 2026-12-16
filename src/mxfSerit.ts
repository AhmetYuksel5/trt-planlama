import { aktarimParcasiGetir } from "./aktarimKapi";

/*
 * Ham yayın videosunun (MXF; XDCAM HD422, MPEG-2 50 Mbit/s) önizlemesi (kullanıcı: ücretli bir şey
 * değil, yalnız önizleme): tarayıcılar ve WeTransfer MXF'i açmıyor. Dosyanın tamamı (1 GB+) yerine
 * başındaki bilgi kısmı (header partition, ilk görüntü verisinden önceki baytlar; ~30 KB) ve videonun
 * SERIT_ORANLARI noktasından PARCA baytlık parça alınır; ikisi yan yana konunca ffmpeg her parçadan bir
 * tam kare (I-kare) çıkarır. Çözücü ffmpeg'in web sürümü (ffmpeg.wasm), tarayıcıda; çekirdeği (~30 MB)
 * yalnız basınca, sürümü sabit CDN'den yüklenir, tarayıcı saklar. Hiçbir yere kaydedilmez.
 * Saf kısımlar (bilgi kısmının sonu, noktalar) ayrı; ffmpeg yalnız serit()'te.
 */

export const SERIT_ORANLARI = [0.04, 0.2, 0.4, 0.6, 0.8, 0.95];
export const PARCA = 4 * 1024 * 1024;
const BAS_OKUMA = 1024 * 1024;
const CEKIRDEK = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm";

/* MXF'te görüntü verisinin ilk anahtarı (GC essence element: 06 0E 2B 34 01 02 01 01 0D 01 03 01); öncesi bilgi kısmı. */
const ESSENCE = [0x06, 0x0e, 0x2b, 0x34, 0x01, 0x02, 0x01, 0x01, 0x0d, 0x01, 0x03, 0x01];
export const essenceBasi = (b: Uint8Array): number => {
  outer: for (let i = 0; i + ESSENCE.length <= b.length; i++) {
    for (let j = 0; j < ESSENCE.length; j++) if (b[i + j] !== ESSENCE[j]) continue outer;
    return i;
  }
  return -1;
};

export const seritNoktalari = (boyut: number): number[] => SERIT_ORANLARI.map((o) => Math.max(0, Math.min(boyut - PARCA, Math.floor(boyut * o))));

/* "Duration: 00:03:07.48" → saniye. */
export const sureOku = (log: string): number | null => {
  const m = log.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null;
};

export interface SeritKaresi {
  oran: number;
  /** Saniye; süre okunabildiyse. */
  an?: number;
  url: string;
}

type Ffmpeg = import("@ffmpeg/ffmpeg").FFmpeg;
let yukleniyor: Promise<Ffmpeg> | null = null;
/* Tek çözücü: ikinci önizleme yeniden yüklemesin. Test çekirdeği yerelden verir (__ffmpegCekirdek). */
export const cozucu = () =>
  (yukleniyor ??= (async () => {
    const [{ FFmpeg }, { toBlobURL }] = await Promise.all([import("@ffmpeg/ffmpeg"), import("@ffmpeg/util")]);
    const ff = new FFmpeg();
    const kok = (window as unknown as { __ffmpegCekirdek?: string }).__ffmpegCekirdek ?? CEKIRDEK;
    await ff.load({ coreURL: await toBlobURL(`${kok}/ffmpeg-core.js`, "text/javascript"), wasmURL: await toBlobURL(`${kok}/ffmpeg-core.wasm`, "application/wasm") });
    return ff;
  })().catch((e) => {
    yukleniyor = null;
    throw e;
  }));

export type SeritAsamasi = { tur: "cozucu" } | { tur: "kare"; n: number; m: number };

export async function mxfSeridi(adres: string, dosya: string, boyut: number, asama: (a: SeritAsamasi) => void): Promise<SeritKaresi[]> {
  asama({ tur: "cozucu" });
  const [ff, bas] = await Promise.all([cozucu(), aktarimParcasiGetir(adres, dosya, 0, Math.min(BAS_OKUMA, boyut))]);
  if (!bas) throw new Error("parca");
  const son = essenceBasi(bas);
  const ust = son > 0 ? bas.slice(0, son) : bas;
  let log = "";
  const gunluk = !!(window as unknown as { __ffmpegGunluk?: boolean }).__ffmpegGunluk;
  const dinle = ({ message }: { message: string }) => {
    log += message + "\n";
    if (gunluk) console.log("ffmpeg", message);
  };
  ff.on("log", dinle);
  const kareler: SeritKaresi[] = [];
  try {
    const noktalar = son > 0 ? seritNoktalari(boyut) : [0];
    for (let i = 0; i < noktalar.length; i++) {
      asama({ tur: "kare", n: i + 1, m: noktalar.length });
      const parca = son > 0 ? await aktarimParcasiGetir(adres, dosya, noktalar[i], Math.min(PARCA, boyut - noktalar[i])) : bas;
      if (!parca) continue;
      const girdi = new Uint8Array(ust.length + (son > 0 ? parca.length : 0));
      girdi.set(ust);
      if (son > 0) girdi.set(parca, ust.length);
      await ff.writeFile("p.mxf", girdi);
      /*
       * Yalnız ilk görüntü kanalı ve yalnız tam kareler (-skip_frame nokey): gerçek XDCAM dosyasında dört
       * 24 bit ses kanalı ve 50 Mbit/s 4:2:2 görüntünün hepsini çözmek gereksiz yük. Kare PNG: ffmpeg.wasm'ın
       * (5.1) MJPEG kodlayıcısı gerçek XDCAM karesinde "put_bits buffer too small" ile duruyor, sekme
       * çöküyordu (4:2:0'a çevirmek de yetmedi).
       */
      await ff.exec(["-v", "info", "-skip_frame", "nokey", "-i", "p.mxf", "-map", "0:v:0", "-an", "-sn", "-vf", "scale=-2:360", "-frames:v", "1", "-y", "k.png"]);
      const jpg = (await ff.readFile("k.png").catch(() => null)) as Uint8Array | null;
      await ff.deleteFile("k.png").catch(() => {});
      if (jpg && jpg.length) {
        const sure = sureOku(log);
        kareler.push({ oran: SERIT_ORANLARI[i] ?? 0, ...(sure ? { an: Math.round(sure * (SERIT_ORANLARI[i] ?? 0)) } : {}), url: URL.createObjectURL(new Blob([jpg.slice()], { type: "image/png" })) });
      }
    }
  } finally {
    ff.off("log", dinle);
    await ff.deleteFile("p.mxf").catch(() => {});
  }
  return kareler;
}
