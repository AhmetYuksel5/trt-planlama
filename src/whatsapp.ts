import { bosYanitMi } from "./eposta";
import { videoBaglantilari } from "./postaVideo";
import { baglantiAyikla, type Kisi } from "./veri";

/*
 * WhatsApp (kullanıcı: muhabirler gün boyu gelişmeleri WhatsApp gruplarına yazıyor; gruplarda kimin ne
 * gönderdiği önemli, bunlar takip olarak toplanıp planda kullanılsın). Ofis bilgisayarındaki bot
 * (whatsapp/) iş telefonundaki WhatsApp'a bağlı cihaz olarak eklenir, salt okur, mesaj göndermez.
 * Yalnız tam yöneticinin seçtiği grupları ve kayıtlı kişilerin özelden yazdıklarını Firestore'a yazar
 * (`whatsappMesajlari`; kural: yalnız bot hesabı). Mesajlar uygulamanın ortak kaydına girmez: yalnız
 * WhatsApp sayfası açıkken, son günler okunur (okuma kotası). Ham kayıt 30 gün (ayarla), sonra bot siler.
 * Bu dosya saf: tipler, numara eşleşmesi, süzgeçler, botun nabzından uyarılar.
 */

export type WaTur = "metin" | "foto" | "video" | "belge" | "ses" | "konum" | "kisi" | "anket" | "diger";
export const WA_TURLERI: readonly WaTur[] = ["metin", "foto", "video", "belge", "ses", "konum", "kisi", "anket", "diger"];

export interface WhatsAppMesaji {
  /** WhatsApp'ın mesaj kimliği (aynı mesaj iki kez yazılmasın: belge kimliği de bu). */
  id: string;
  /** Gönderildiği an (ISO). */
  zaman: string;
  /** Sohbetin kimliği (grup: …@g.us, kişi: numara@s.whatsapp.net). */
  sohbet: string;
  grup: boolean;
  /** Grubun adı (grupta). */
  sohbetAdi?: string;
  /** Gönderenin numarası: ülke koduyla, yalnız rakam. Çözülemediyse WhatsApp'ın gizli kimliği (lid). */
  numara: string;
  lid?: boolean;
  /** Gönderenin WhatsApp profil adı. */
  ad?: string;
  /** İş telefonundan giden (bizim yazdığımız). */
  giden?: boolean;
  tur: WaTur;
  /** Metin ya da medyanın açıklaması. */
  metin?: string;
  /** Belgenin adı. */
  dosyaAdi?: string;
  /** İzlenen gruptan gelen videonun kurumun Drive'ındaki kimliği; bot yükleyince yazar (whatsapp/video.js). */
  drive?: string;
}

/* Bot ayarı (ayar/whatsapp; yalnız tam yönetici yazar, bot okur). */
export type GrupKapsami = "herkes" | "kayitli";
export interface WaGrupAyari {
  izle: boolean;
  kapsam: GrupKapsami;
}
export interface WaAyar {
  botUid?: string;
  /** Ham kaydın gün sayısı (kullanıcı: 30). */
  saklamaGun: number;
  gruplar: Record<string, WaGrupAyari>;
  /** Kayıtlı kişilerin numara özetleri (numaraOzeti): bot ham numara görmeden "kayıtlı mı" bakar. */
  numaralar: string[];
  /** Eski bot gönderiyi buradan muhabirin takibine yazıyordu; bırakıldı, eski ayardaki liste boşaltılır (waNumaralariEsitle). */
  muhabirler?: Record<string, unknown>;
  /** Muhabir hatları (Filistin, Sudan…): izlenen grupları konuya göre toplar; bot okumaz. */
  hatlar?: WaHat[];
  /** Videoların Drive'a gittiği Apps Script adresi (whatsapp/drive-betigi.gs); boşsa bot video indirmez. */
  videoAdresi?: string;
}

/* Kurum hesabında adres "/a/macros/<alan>/" ile geliyor. Bot aynı deseni arar (whatsapp/cikis.js). */
export const videoAdresiGecerli = (a: string) => /^https:\/\/script\.google\.com\/(a\/)?macros\/([\w.-]+\/)?s\/[\w-]+\/exec$/.test(a);

/* Oynatılabilir video: kimlik çerçevenin adresine giriyor, yalnız Drive kimliği biçimindeyse. */
export const waVideosu = (m: Pick<WhatsAppMesaji, "drive">): string | undefined => (m.drive && /^[\w-]{10,200}$/.test(m.drive) ? m.drive : undefined);

/*
 * Muhabir hattı (kullanıcı: seçilen grupları muhabir masası gibi bir bağlantıda topla, konuya göre; muhabir
 * gönderileri orada WhatsApp mesajı gibi değil gelişme haber gibi görünsün). "Masa" denmedi: haber merkezinin
 * masalarıyla (Ekonomi, Spor) karışıyordu. `#/takipler/hatlar/<id>` (Muhabir takipleri içinde; eski `#/whatsapp/<id>` oraya düşer).
 */
export interface WaHat {
  id: string;
  ad: string;
  gruplar: string[];
}

/* Muhabirin art arda gönderileri (metin, fotoğrafı, devamı) bu süre içindeyse tek haberin parçası (waHaber.ts). */
export const BIRLESTIRME_DK = 15;

/* İlk cümle (Arapça ve Latin noktalama; satır sonu da cümle sonu), çok uzunsa kesilir. */
export const ilkCumle = (metin: string): [string, string] => {
  const t = metin.trim();
  const m = /^(.{12,}?[.!?؟。\n])(\s|$)/s.exec(t);
  const bas = (m ? m[1] : t).replace(/\n/g, " ").trim();
  const kisa = bas.length > 140 ? bas.slice(0, 137).replace(/\s+\S*$/, "") + "…" : bas;
  return [kisa, m ? t.slice(m[0].length).trim() : bas.length > 140 ? t : ""];
};

export const SAKLAMA_GUN = 30;
export const bosWaAyar = (): WaAyar => ({ saklamaGun: SAKLAMA_GUN, gruplar: {}, numaralar: [] });

/* Botun durum belgesi (ayar/whatsappDurum; yalnız bot yazar): nabız ve gördüğü gruplar. */
export interface WaGrup {
  id: string;
  ad: string;
  uye?: number;
}
export interface WaNabiz {
  /** Son yazılış (10 dakikada bir). */
  ts: string;
  durum: "bagli" | "kopuk" | "baslatiliyor";
  kopukBas?: string;
  /** "qr-gerekli" ya da "kapali": telefondan yeniden eşleştirme gerekiyor. */
  oturum?: "" | "qr-gerekli" | "kapali";
  sonCanli?: string;
  /** "yok": bot kendini yeniledi, yine canlı mesaj gelmiyor. */
  canli?: "" | "yok";
  surum?: string;
  /** Drive'a giden videolar: `hata` son yüklemenin nedeni; "paylasim": yüklendi ama kurum dışarı paylaşımı kapatmış. */
  video?: { acik?: boolean; bekleyen?: number; hata?: string; son?: string };
}
export interface WaDurum {
  nabiz?: WaNabiz;
  gruplar: WaGrup[];
}

/*
 * Numara: son 10 hane (Türkiye'de 0 ile, 90 ile ya da boşluklu yazılan aynı numara; belgenin dersi de bu).
 * Kısa numara (10 haneden az) eşleşmez.
 */
export const numaraAnahtari = (n: string | undefined): string => {
  const r = (n ?? "").replace(/\D/g, "");
  return r.length >= 10 ? r.slice(-10) : "";
};

/* Botla paylaşılan özet: ham numara ayar belgesine yazılmasın (SHA-256, ilk 16 hane; bot aynısını hesaplar). */
export const numaraOzeti = async (anahtar: string): Promise<string> => {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("wa:" + anahtar)));
  return [...h.slice(0, 8)].map((b) => b.toString(16).padStart(2, "0")).join("");
};

/* Kayıtlı kişiler numaralarıyla (pasif ve numarasız değil). */
export const numaraHaritasi = (kisiler: Kisi[]): Map<string, Kisi> => {
  const m = new Map<string, Kisi>();
  for (const k of kisiler) {
    const a = numaraAnahtari(k.telefon);
    if (a && !k.pasif && !m.has(a)) m.set(a, k);
  }
  return m;
};
export const kayitliOzetler = async (kisiler: Kisi[]): Promise<string[]> => (await Promise.all([...numaraHaritasi(kisiler).keys()].map(numaraOzeti))).sort();

/* Ekranda numaranın yalnız son dört hanesi (belgenin güvenlik kuralı). */
export const maskeliNumara = (n: string) => "••" + n.replace(/\D/g, "").slice(-4);

/*
 * İşe yarar mı: bağlantı (özellikle video) ya da selam/teşekkür olmayan, en az birkaç sözcüklük metin;
 * medya (foto, video, belge) da. Sesli mesaj ve çıkartma değil.
 */
export const isimeYarar = (m: WhatsAppMesaji): boolean => {
  if (m.tur === "foto" || m.tur === "video" || m.tur === "belge" || m.tur === "konum") return true;
  const t = (m.metin ?? "").trim();
  if (!t) return false;
  if (baglantiAyikla(t).length) return true;
  return !bosYanitMi(t) && t.split(/\s+/).length >= 4;
};
export const mesajVideolari = (m: WhatsAppMesaji) => (m.metin ? videoBaglantilari(m.metin) : []);

export interface WaSuzgec {
  grup?: string;
  /** Kişi kimliği ya da "kayitsiz". */
  kisi?: string;
  tur?: WaTur | "";
  isimeYarar?: boolean;
  ara?: string;
}
export const waSuz = (l: WhatsAppMesaji[], s: WaSuzgec, kisiler: Map<string, Kisi>): WhatsAppMesaji[] => {
  const q = (s.ara ?? "").trim().toLocaleLowerCase();
  return l.filter((m) => {
    if (s.grup && m.sohbet !== s.grup) return false;
    const k = kisiler.get(numaraAnahtari(m.numara));
    if (s.kisi === "kayitsiz" ? !!k || m.giden : s.kisi && k?.id !== s.kisi) return false;
    if (s.tur && m.tur !== s.tur) return false;
    if (s.isimeYarar && !isimeYarar(m)) return false;
    if (q && !`${m.metin ?? ""} ${m.ad ?? ""} ${m.sohbetAdi ?? ""} ${m.dosyaAdi ?? ""}`.toLocaleLowerCase().includes(q)) return false;
    return true;
  });
};

/*
 * Botun nabzından uyarı (belgenin 8. bölümü, onların sahada kullandığı eşikler). null: sorun yok.
 * Belge okunamadıysa durum bilinmiyor; "düzeldi" sayılmaz (çağıran ayrıca bilir).
 */
export type NabizUyarisi = "calismiyor" | "kopuk" | "eslestir" | "canliYok";
export const nabizUyarisi = (n: WaNabiz | undefined, simdi = Date.now()): NabizUyarisi | null => {
  if (!n) return "calismiyor";
  if (n.oturum === "kapali" || n.oturum === "qr-gerekli") return "eslestir";
  if (simdi - Date.parse(n.ts) > 45 * 60_000) return "calismiyor";
  if (n.durum === "kopuk" && n.kopukBas && simdi - Date.parse(n.kopukBas) > 30 * 60_000) return "kopuk";
  if (n.canli === "yok") return "canliYok";
  return null;
};
