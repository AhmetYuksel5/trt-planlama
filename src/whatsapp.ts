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
  /*
   * Muhabirlerin numara özeti → kimlik ve ülke: bot gönderiyi muhabirin günlük takibine yazar (kullanıcı:
   * "bot kendisi yazsın"). Kural botun takip yazabileceği muhabirleri `muhabirIdleri`'nden denetler.
   */
  muhabirler?: Record<string, { id: string; ulke: string }>;
  muhabirIdleri?: string[];
  /** Muhabir hatları (Filistin, Sudan…): izlenen grupları konuya göre toplar; bot okumaz. */
  hatlar?: WaHat[];
}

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

/*
 * Hattaki gelişme: aynı kişinin aynı gruptaki art arda gönderileri (aralarında en çok `BIRLESTIRME_DK`) tek
 * gelişme; ilk metnin ilk cümlesi başlık, kalanı gövde, görsel ve video sayısı. Yalnız işe yarar gönderiler.
 */
export interface WaGelisme {
  id: string;
  numara: string;
  ad?: string;
  sohbetAdi?: string;
  bas: string;
  son: string;
  baslik: string;
  govde: string;
  medya: Partial<Record<WaTur, number>>;
  mesajlar: WhatsAppMesaji[];
}
export const BIRLESTIRME_DK = 15;

/* İlk cümle (Arapça ve Latin noktalama; satır sonu da cümle sonu), çok uzunsa kesilir. */
export const ilkCumle = (metin: string): [string, string] => {
  const t = metin.trim();
  const m = /^(.{12,}?[.!?؟。\n])(\s|$)/s.exec(t);
  const bas = (m ? m[1] : t).replace(/\n/g, " ").trim();
  const kisa = bas.length > 140 ? bas.slice(0, 137).replace(/\s+\S*$/, "") + "…" : bas;
  return [kisa, m ? t.slice(m[0].length).trim() : bas.length > 140 ? t : ""];
};

export const waGelismeleri = (l: WhatsAppMesaji[]): WaGelisme[] => {
  const sirali = l.filter((m) => !m.giden && isimeYarar(m)).sort((a, b) => a.zaman.localeCompare(b.zaman));
  const sonuc: WaGelisme[] = [];
  for (const m of sirali) {
    const s = sonuc[sonuc.length - 1];
    const ayni = s && s.numara === m.numara && s.mesajlar[0].sohbet === m.sohbet && new Date(m.zaman).getTime() - new Date(s.son).getTime() <= BIRLESTIRME_DK * 60_000;
    if (ayni) {
      s.mesajlar.push(m);
      s.son = m.zaman;
    } else sonuc.push({ id: m.id, numara: m.numara, ad: m.ad, sohbetAdi: m.sohbetAdi, bas: m.zaman, son: m.zaman, baslik: "", govde: "", medya: {}, mesajlar: [m] });
  }
  for (const g of sonuc) {
    const metinler = g.mesajlar.map((m) => (m.metin ?? "").trim()).filter(Boolean);
    const [b, kalan] = ilkCumle(metinler[0] ?? "");
    g.baslik = b;
    g.govde = [kalan, ...metinler.slice(1)].filter(Boolean).join("\n\n");
    for (const m of g.mesajlar) if (m.tur !== "metin") g.medya[m.tur] = (g.medya[m.tur] ?? 0) + 1;
  }
  return sonuc.reverse();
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
/* Muhabirlerin özet → { kimlik, ülke } eşlemesi (botun takip yazışı için). */
export const muhabirOzetleri = async (kisiler: Kisi[], ulkesi: (k: Kisi) => string): Promise<Record<string, { id: string; ulke: string }>> => {
  const l = [...numaraHaritasi(kisiler).entries()].filter(([, k]) => k.birim === "muhabir");
  const ozet = await Promise.all(l.map(([a]) => numaraOzeti(a)));
  return Object.fromEntries(l.map(([, k], i) => [ozet[i], { id: k.id, ulke: ulkesi(k) }]));
};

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
