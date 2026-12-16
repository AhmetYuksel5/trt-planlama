import { aktarimParcasiGetir } from "./aktarimKapi";
import { cozucu, essenceBasi } from "./mxfSerit";

/*
 * Ham yayın videosunun (MXF) oynatılan önizlemesi (kullanıcı: muhabirlere "MXF göndermeyin" demeden MXF'i
 * önizlemede görebilmek; yayına giden dosyaya dokunulmaz). Sunucu yok: dosya kapıdan 4 MB'lık parçalarla iner
 * (WeTransfer'in indirme sunucusu tarayıcıya köken izni vermiyor), tarayıcıda ffmpeg.wasm ile küçük bir
 * videoya çevrilir ve oynarken arkası gelir (MediaSource). Hiçbir yere kaydedilmez.
 *
 * Hız: MPEG-2 görüntü dörtte bir boyda çözülür (-lowres 2; 1920x1080 → 480x270), çözme ve kodlama tarayıcıda
 * gerçek süresinin ~4 katı hızında; darboğaz indirme (50 Mbit/s XDCAM'de dakikası ~400 MB).
 *
 * Parçalar GOP başından kesilir (tam kareyle başlayan resim öğesi, öncesindeki sistem öğesinden): her parça
 * dosyanın başındaki bilgi kısmıyla birleşip ayrı çözülür (film şeridindeki yol). Açık GOP'ta kesimde bir iki
 * kare düşer; parça öncekinin sonuna iki kare bindirilerek eklenir, oynatma boşlukta takılmaz.
 */

export const VEKIL_INDIRME = 4 * 1024 * 1024;
/** İlk parça küçük (oynatma çabuk başlasın), sonrakiler büyük (her çağrının sabit yükü az olsun). */
export const VEKIL_ILK = 12 * 1024 * 1024;
export const VEKIL_PARCA = 48 * 1024 * 1024;
/** Aynı anda kapıdan istenen parça sayısı. */
const ESZAMANLI = 4;
/** Parçanın öncekinin sonuna bindirildiği süre (saniye; 25 kare/sn'de iki kare). */
export const BINDIRME = 0.08;

const ESSENCE = [0x06, 0x0e, 0x2b, 0x34, 0x01, 0x02, 0x01, 0x01, 0x0d, 0x01, 0x03, 0x01];
const SISTEM = [0x06, 0x0e, 0x2b, 0x34, 0x02, 0x05, 0x01, 0x01, 0x0d, 0x01, 0x03, 0x01];
const esit = (b: Uint8Array, i: number, k: number[]) => k.every((x, j) => b[i + j] === x);

/**
 * `bas`tan sonraki ilk GOP başı: resim öğesi (GC anahtarı, öğe türü 0x15) ve verisi MPEG-2 dizi başlığıyla
 * (00 00 01 B3) başlıyor. Önünde (4 KB içinde) içerik paketinin sistem öğesi varsa ondan. Yoksa -1.
 */
export const gopKesimi = (b: Uint8Array, bas: number): number => {
  for (let i = Math.max(0, bas); i + 24 < b.length; i++) {
    if (b[i] !== 0x06 || b[i + 12] !== 0x15 || !esit(b, i, ESSENCE)) continue;
    const l = b[i + 16];
    const p = l & 0x80 ? i + 17 + (l & 0x7f) : i + 17;
    if (b[p] !== 0 || b[p + 1] !== 0 || b[p + 2] !== 1 || b[p + 3] !== 0xb3) continue;
    for (let j = i - 1; j >= Math.max(0, i - 4096); j--) if (b[j] === 0x06 && esit(b, j, SISTEM)) return j;
    return i;
  }
  return -1;
};

/** Bilgi kısmının günlüğünden ses kanalı sayısı ("Stream #0:1: Audio: pcm_s24le"). */
export const sesSayisi = (log: string) => (log.match(/Stream #0:\d+[^\n]*: Audio:/g) ?? []).length;

/* Tarayıcının MediaSource'u: iPhone Safari'de yok (orada film şeridi kalır). */
export const mxfOynatilir = () => typeof window !== "undefined" && typeof MediaSource !== "undefined";

/*
 * Kendiliğinden hazırlanır mı (kullanıcı: Wi-Fi'de kendisi yapsın, yüksek harcama varsa değil): Wi-Fi ya da
 * kablo evet; mobil veri ya da veri tasarrufu hayır; bağlantı türünü söylemeyen tarayıcıda (masaüstü Chrome,
 * Safari, Firefox) bilgisayarda evet, telefonda hayır (düğmeyle, boyutu yazılı).
 */
export const mxfKendiligindenKural = (b: { type?: string; saveData?: boolean } | undefined, telefon: boolean): boolean => {
  if (b?.saveData || b?.type === "cellular") return false;
  if (b?.type === "wifi" || b?.type === "ethernet") return true;
  return !telefon;
};
export const mxfKendiliginden = () =>
  mxfKendiligindenKural((navigator as Navigator & { connection?: { type?: string; saveData?: boolean } }).connection, matchMedia("(max-width: 760px), (pointer: coarse)").matches);

/*
 * Çıkış biçimi: H.264 + AAC (Chrome, Edge, Safari, Firefox). Tarayıcı H.264'ü MediaSource'ta açmıyorsa VP8 +
 * Vorbis WebM (ffmpeg.wasm'da Opus, ses birleştirilince sekmeyi çöktürüyordu).
 */
export interface VekilBicimi {
  mime: string;
  kodlama: string[];
}
export const vekilBicimi = (ses: boolean): VekilBicimi => {
  const h264 = `video/mp4; codecs="avc1.42E01E${ses ? ", mp4a.40.2" : ""}"`;
  if (MediaSource.isTypeSupported(h264))
    return {
      mime: h264,
      kodlama: ["-c:v", "libx264", "-preset", "ultrafast", "-profile:v", "baseline", "-level", "3.0", "-pix_fmt", "yuv420p", "-crf", "28", ...(ses ? ["-c:a", "aac", "-b:a", "96k"] : []), "-movflags", "frag_keyframe+empty_moov+default_base_moof", "-f", "mp4"],
    };
  return {
    mime: `video/webm; codecs="vp8${ses ? ", vorbis" : ""}"`,
    kodlama: ["-c:v", "libvpx", "-deadline", "realtime", "-cpu-used", "8", "-b:v", "600k", ...(ses ? ["-c:a", "libvorbis"] : []), "-f", "webm"],
  };
};

export interface VekilOlaylari {
  sinyal: AbortSignal;
  /** İnen bayt (yüzde için). */
  ilerleme: (inen: number) => void;
  /** İlk parçadan önce bir kez: çıkışın MIME türü (MediaSource bu türle açılır). */
  bicim: (mime: string) => void;
  /** Hazır parça; oynatıcı ekler. */
  parca: (veri: Uint8Array) => Promise<void>;
}

const parcaGetir = async (adres: string, dosya: string, bas: number, uz: number) => {
  // Kapı ya da WeTransfer bir an yanıt vermezse bir kez daha (geçici adres kapıda yenilenir).
  for (let d = 0; d < 2; d++) {
    const p = await aktarimParcasiGetir(adres, dosya, bas, uz).catch(() => null);
    if (p && p.length) return p;
  }
  throw new Error("parca");
};

export async function mxfVekili(adres: string, dosya: string, boyut: number, o: VekilOlaylari): Promise<void> {
  const ff = await cozucu();
  // İndirme sırası: önden ESZAMANLI istek, sırayla tüketilir.
  let sonraki = 0;
  const kuyruk: Promise<Uint8Array>[] = [];
  const doldur = () => {
    while (kuyruk.length < ESZAMANLI && sonraki < boyut) {
      const uz = Math.min(VEKIL_INDIRME, boyut - sonraki);
      const pr = parcaGetir(adres, dosya, sonraki, uz);
      // Önden istenen parça, iş durduktan (hata ya da sayfadan çıkış) sonra düşerse yakalanmamış hata olmasın.
      pr.catch(() => {});
      kuyruk.push(pr);
      sonraki += uz;
    }
  };
  let inen = 0;
  const al = async () => {
    doldur();
    const p = await kuyruk.shift()!;
    inen += p.length;
    o.ilerleme(inen);
    doldur();
    return p;
  };
  let log = "";
  const dinle = ({ message }: { message: string }) => void (log += message + "\n");
  ff.on("log", dinle);
  try {
    // Bilgi kısmı: ilk görüntü verisine dek.
    let tampon = await al();
    const ilk = essenceBasi(tampon);
    if (ilk <= 0) throw new Error("mxf");
    const ust = tampon.slice(0, ilk);
    tampon = tampon.slice(ilk);
    let bicim: VekilBicimi | null = null;
    let ses = 0;
    let lowres = true;
    let n = 0;
    const isle = async (veri: Uint8Array) => {
      const girdi = new Uint8Array(ust.length + veri.length);
      girdi.set(ust);
      girdi.set(veri, ust.length);
      await ff.writeFile("v.mxf", girdi);
      if (!bicim) {
        log = "";
        await ff.exec(["-hide_banner", "-i", "v.mxf"]).catch(() => {});
        ses = sesSayisi(log);
        bicim = vekilBicimi(ses > 0);
        o.bicim(bicim.mime);
      }
      // İlk iki ses kanalı birlikte (XDCAM'de genelde muhabirin sesi ve ortam sesi, her biri tek kanal).
      const sesArg = ses >= 2 ? ["-filter_complex", "[0:a:0][0:a:1]amerge=inputs=2[a]", "-map", "0:v:0", "-map", "[a]", "-ac", "2"] : ses === 1 ? ["-map", "0:v:0", "-map", "0:a:0", "-ac", "2"] : ["-map", "0:v:0", "-an"];
      const calistir = (dusuk: boolean) =>
        ff.exec(["-v", "error", ...(dusuk ? ["-lowres", "2"] : []), "-i", "v.mxf", ...sesArg, "-vf", dusuk ? "scale=trunc(iw/2)*2:trunc(ih/2)*2" : "scale=-2:360", ...bicim!.kodlama, "-y", "c.out"]);
      let rc = await calistir(lowres);
      // -lowres yalnız MPEG ailesinde: başka sıkıştırmalı MXF'te (AVC-Intra, DNxHD) küçültmeyle.
      if (rc !== 0 && lowres) {
        lowres = false;
        rc = await calistir(false);
      }
      const c = (await ff.readFile("c.out").catch(() => null)) as Uint8Array | null;
      await ff.deleteFile("c.out").catch(() => {});
      if (rc !== 0 || !c || !c.length) throw new Error("donusum");
      await o.parca(c);
      n++;
    };
    let okunan = ilk + tampon.length;
    for (;;) {
      if (o.sinyal.aborted) return;
      const hedef = n === 0 ? VEKIL_ILK : VEKIL_PARCA;
      const bitti = okunan >= boyut;
      if (tampon.length >= hedef + VEKIL_INDIRME || bitti) {
        const k = bitti ? -1 : gopKesimi(tampon, hedef);
        if (k > 0 || bitti) {
          const kes = k > 0 ? k : tampon.length;
          await isle(tampon.subarray(0, kes));
          tampon = tampon.slice(kes);
          if (bitti && !tampon.length) return;
          continue;
        }
      }
      const p = await al();
      const yeni = new Uint8Array(tampon.length + p.length);
      yeni.set(tampon);
      yeni.set(p, tampon.length);
      tampon = yeni;
      okunan += p.length;
    }
  } finally {
    ff.off("log", dinle);
    await ff.deleteFile("v.mxf").catch(() => {});
  }
}
