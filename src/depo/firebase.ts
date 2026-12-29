import { initializeApp } from "firebase/app";
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithEmailLink,
  signOut,
  updatePassword,
  type Auth,
  type User,
} from "firebase/auth";
import {
  CACHE_SIZE_UNLIMITED,
  Timestamp,
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  documentId,
  getDoc,
  getDocFromCache,
  getDocFromServer,
  getDocs,
  getDocsFromCache,
  increment,
  initializeFirestore,
  limit,
  orderBy,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type DocumentReference,
  type Firestore,
  type QuerySnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import type { Metin, Yazi } from "../dil";
import { firebaseAyari } from "../firebase-ayar";
import { karakutuSatirlari, paketSatirlari, yapanKimligi, type KarakutuSatiri } from "../karakutu";
import type { OlcumBelgesi, OlcumDeposu } from "../olcum";
import { bekleyenGecisleriTamamla, dilDenetmenleriniTasi, hesabaGecir, kendiKayitlariniTasi, muhabirUnvanlariniEsitle, yonetimiAgacaTasi } from "../eylemler";
import { baglantiCanli, gercekDurumuYaz, sunucuyaEsitOlunca, sunucuyaEsitlendi } from "../kip";
import { cikisYap, girisYap } from "../oturum";
import { KOD_SURESI_SAAT, girisAdayAdresleri, girisAdi, hesapAdresi, kodSifresi, kullaniciAdresi, yeniKod as girisKoduUret } from "../girisKodu";
import { bosDurum, disaridanGeldi, uzakDepoyuTak, yeniKisi, type BirimId, type Durum, type GorevId, type NextDayPlan, type PlanBasligi, type HesapYetkisi, type Rol, type Sehir } from "../veri";
import { BIRLESEN_ALANLAR, belgeBirlestir, depoHali, duzBaslik, duzdenBaslik, PLAN_BASLIKLARI, pbBelgesi, type DepoHali, type DuzBaslik, DIZI_ALANLARI, GENEL, HARITA_ALANLARI, KISITLI_OKUR, MUHASEBE_ALANLARI, muhasebeOkur, anahtarKimligi, belgeKimligi, erisimListesi, farkAlaniMi, farkCikar, kisiBelgedenOku, kisitliJson, ogeBelgesi, type Islem, type OgeBelgesi, type Siralar } from "./fark";

/**
 * Gerçek kipin Firebase katmanı: oturum (Auth), davet ve etkinleştirme
 * (e-posta bağlantısı), kayıt (Firestore). Yalnız gerçek kipte ve gizli
 * girişte sonradan yükleniyor (kip.ts → firebaseYukle); demo bu kitaplığı
 * hiç indirmiyor.
 *
 * Kayıt düzeni ve yazma kuralı depo/fark.ts'te. Ekranlar bu dosyayı
 * bilmiyor: kayıt veri.ts'in `useVeri`/`kaydet`'inden geçiyor.
 */

let auth: Auth;
let db: Firestore;
/* Açılışın zaman işaretleri (kullanıcı: ilk sayfaya gelme yavaş): ölçümde hangi adımın beklettiği görünsün. */
const isaret = (ad: string) => {
  try {
    performance.mark(`pf:${ad}`);
  } catch {
    /* eski tarayıcı */
  }
};

export const baslat = () => {
  if (auth) return;
  const a = firebaseAyari();
  const app = initializeApp({ apiKey: a.apiKey, authDomain: a.authDomain || `${a.projectId}.firebaseapp.com`, projectId: a.projectId, appId: a.appId });
  auth = getAuth(app);
  // Bağlantı kopunca iş kaybolmasın; workspace bölmeleri ve sekmeler aynı önbelleği paylaşıyor.
  // Sınırsız: fark okuma önbelleği kaydın tamamı sayıyor, Firestore eskiyi kendiliğinden atarsa kayıt eksik kalırdı.
  db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager(), cacheSizeBytes: CACHE_SIZE_UNLIMITED }) });
  if (a.emulator) {
    connectAuthEmulator(auth, a.emulator.auth, { disableWarnings: true });
    connectFirestoreEmulator(db, a.emulator.firestoreHost, a.emulator.firestorePort);
  }
};

const ePosta = (e: string) => e.trim().toLowerCase();

/* --- Kişi ve oturum --- */

export type KisiHali = "etkin" | "pasif" | "yok";

/** Oturumdaki hesabın kişi kaydı; kurallar kişinin kendi kaydını okumasına her zaman izin veriyor. */
export const kisiHali = async (u: User): Promise<KisiHali> => {
  const s = await getDoc(doc(db, "kisiler", u.uid));
  if (!s.exists()) return "yok";
  return (s.data() as OgeBelgesi).pasif ? "pasif" : "etkin";
};

/**
 * Gerçek kipin açılışı: oturum varsa ve kişi etkinse kayıt bağlanıyor.
 * Kişi kaydı yoksa (davet bağlantısıyla yeni gelmiş) giriş ekranı
 * kaydı tamamlıyor; pasif kişi kayda erişemiyor.
 */
let basladi = false;
export const gercekKipiBaslat = () => {
  // Açılışta main.tsx çizimle paralel başlatıyor, App de çağırıyor: oturum dinleyicisi bir kez kurulsun.
  if (basladi) return;
  basladi = true;
  baslat();
  let kopar: (() => void) | null = null;
  isaret("firebase");
  onAuthStateChanged(auth, async (u) => {
    isaret("oturum");
    kopar?.();
    kopar = null;
    if (!u) {
      cikisYap();
      gercekDurumuYaz({ tur: "giris" });
      return;
    }
    try {
      /*
       * Kendi kaydı önce bu cihazın önbelleğinden (kullanıcı: ilk sayfaya gelme yavaş; her açılışta sunucuya bir
       * gidiş-dönüş bekleniyordu). Önbellekte yoksa sunucudan. Önbellekten açıldıysa sunucu teyidi arkadan gelir:
       * bu arada pasife alınmış ya da silinmişse oturum kapanır.
       */
      const onbellekten = await getDocFromCache(doc(db, "kisiler", u.uid)).catch(() => null);
      const ks = onbellekten?.exists() ? onbellekten : await getDoc(doc(db, "kisiler", u.uid));
      const kendi = ks.exists() ? (ks.data() as OgeBelgesi) : undefined;
      isaret(onbellekten?.exists() ? "kendi-onbellek" : "kendi-sunucu");
      if (onbellekten?.exists())
        void getDocFromServer(doc(db, "kisiler", u.uid))
          .then((s) => {
            if (auth.currentUser?.uid !== u.uid) return;
            if (!s.exists() || (s.data() as OgeBelgesi).pasif) {
              kopar?.();
              kopar = null;
              gercekDurumuYaz({ tur: s.exists() ? "pasif" : "giris" });
            }
          })
          .catch(() => {
            /* çevrimdışı: önbellekteki kayıtla devam */
          });
      if (!kendi || kendi.pasif) {
        gercekDurumuYaz({ tur: kendi ? "pasif" : "giris" });
        return;
      }
      kopar = kayitBagla(kendi, (kisitli) => {
        girisYap(u.uid);
        // Hesapsız kaydı bu hesaba bağlandıysa geçmiş bir kez taşınıyor. Kısıtlı kişi yalnız gördüğünü
        // taşıyabiliyor; gerisini ve eski kaydı tam yöneticinin açılışı tamamlıyor. Taşıma yazış: kayıt sunucuyla eşitlenince.
        sunucuyaEsitOlunca(() => {
          if (kisitli) kendiKayitlariniTasi(u.uid);
          else hesabaGecir(u.uid);
          if (!kisitli && kendi.hesapYoneticisi) bekleyenGecisleriTamamla();
        });
        gercekDurumuYaz({ tur: "hazir" });
      });
    } catch (e) {
      // Kodsuz hata ("bilinmeyen") ekranda nedenini söylemiyor; konsolda dursun.
      console.error(e);
      gercekDurumuYaz({ tur: "hata", kod: hataKodu(e) });
    }
  });
};

export const hataKodu = (e: unknown) => (e && typeof e === "object" && "code" in e ? String((e as { code: unknown }).code) : "bilinmeyen");

/* --- Kayıt --- */

/*
 * Bu tarayıcıda sunucudan bir kez tam okunmuş koleksiyonlar (projeye göre).
 * Önbellek silinirse işaret kalsa da önbellek boş görünür, yine tam okunur.
 */
const TAM_OKUNAN = "trt-planlama-tam-okunan";
/* Sorgunun eşiği önbellekteki en son zamanın biraz gerisinde: saat ve görünürlük farkına karşı birkaç belge fazla okunsun. */
const FARK_PAYI = 5 * 60 * 1000;
const tamAnahtari = () => `${TAM_OKUNAN}:${firebaseAyari().projectId}`;
const tamOkunanlar = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(tamAnahtari()) ?? "[]") as string[];
  } catch {
    return [];
  }
};
const tamOkundu = (alan: string) => tamOkunanlar().includes(alan);

/*
 * Silinen belge fark okunan koleksiyonda "silindi" işaretiyle kalıyor; hiç
 * temizlenmediği için işaretler birikiyordu. Tam yöneticinin tarayıcısı
 * IZ_GUNU'nden eski işaretleri siliyor (haftada bir). İşaret silinince onu
 * görmemiş tarayıcı silmeyi hiç öğrenemez: bu yüzden BAYAT_GUN'dür sunucuyla
 * eşitlenmemiş tarayıcı önbelleğe güvenmeyip baştan tam okur (BAYAT_GUN <
 * IZ_GUNU; aradaki pay saat farkına ve uzun kapalı kalan sekmeye).
 */
const IZ_GUNU = 30;
const BAYAT_GUN = 20;
const IZ_ARALIGI_GUN = 7;
const GUN_MS = 864e5;
const esitlikAnahtari = () => `trt-planlama-son-esitlik:${firebaseAyari().projectId}`;
const izAnahtari = () => `trt-planlama-iz-temizligi:${firebaseAyari().projectId}`;
const sayiOku = (anahtar: string): number => {
  try {
    return Number(localStorage.getItem(anahtar)) || 0;
  } catch {
    return 0;
  }
};
const sayiYaz = (anahtar: string, n: number) => {
  try {
    localStorage.setItem(anahtar, String(n));
  } catch {
    /* saklanamazsa bir sonraki açılış yeniden dener */
  }
};
/* Dinleme kurulmadan önce: uzun süredir eşitlenmemiş tarayıcıda "tam okundu" işaretleri silinir, koleksiyonlar baştan okunur. */
const bayatsaTamOku = () => {
  const son = sayiOku(esitlikAnahtari());
  if (!son || Date.now() - son < BAYAT_GUN * GUN_MS) return;
  try {
    localStorage.removeItem(tamAnahtari());
  } catch {
    /* silinemezse fark okuma sürer; eski davranış */
  }
};
let sonEsitlikYazimi = 0;
const esitlikAniYaz = () => {
  // Sık gelen görüntülerde her seferinde yazma: saatte bir yeter.
  if (Date.now() - sonEsitlikYazimi < 3600_000) return;
  sonEsitlikYazimi = Date.now();
  sayiYaz(esitlikAnahtari(), sonEsitlikYazimi);
};
const eskiIzleriSil = async (alanlar: readonly string[]) => {
  if (Date.now() - sayiOku(izAnahtari()) < IZ_ARALIGI_GUN * GUN_MS) return;
  sayiYaz(izAnahtari(), Date.now());
  const esik = Date.now() - IZ_GUNU * GUN_MS;
  for (const alan of alanlar) {
    try {
      const snap = await getDocs(query(collection(db, alan), where("silindi", "==", true)));
      okumaSay(alan, snap.size);
      // Zamanı henüz yazılmamış (bekleyen sunucu zamanı) işaret yeni demek; ona dokunma.
      const eski = snap.docs.filter((b) => {
        const z = (b.data() as { z?: Timestamp | null }).z;
        return !!z && z.toMillis() < esik;
      });
      for (let i = 0; i < eski.length; i += 450) {
        const b = writeBatch(db);
        for (const x of eski.slice(i, i + 450)) b.delete(x.ref);
        await b.commit();
      }
    } catch (e) {
      console.error(e);
    }
  }
};
const tamOkunduYaz = (alan: string) => {
  const l = tamOkunanlar();
  if (l.includes(alan)) return;
  try {
    localStorage.setItem(tamAnahtari(), JSON.stringify([...l, alan]));
  } catch {
    /* saklanamazsa her açılışta tam okunur, eskisi gibi */
  }
};

interface Onbellek {
  s: number;
  j: string;
  o: unknown;
  /** Belgedeki erişim listesi (kişide kısıt işareti), metin olarak; tazelenecek olanı bulmak için. */
  e?: string;
}

/**
 * Koleksiyonları dinler, `Durum`'u kurar. Hepsinden ilk görüntü gelince
 * depo veri.ts'e takılıyor; sonraki değişiklikler (başka kişi ya da bölme)
 * yalnız değişen öğelerle yeniden çiziliyor: değişmeyen öğenin nesnesi
 * aynı kalıyor, fark da nesne kimliğiyle çıktığı için.
 */
/*
 * Sunucudan alınan belgeler, koleksiyon başına (Ayarlar › Okuma sayacı, tam yönetici). Firestore faturasının
 * birebir aynısı değil (uzun kopukluktan sonra sorgunun tamamı faturalanıyor, burada yalnız değişenler sayılıyor)
 * ama kotayı neyin tükettiğini gösteriyor; günlük okuma kotası posta açılmadan doluyordu.
 * Sayı bu tarayıcının bütün sekmelerinde ve açılışlarında birikiyor, kota günü değişince sıfırlanıyor
 * (kullanıcı: sekmeye bağlı sayı her açılışta sıfırdan başladığı için günlük tüketim görünmüyordu). Kota günü
 * ABD Pasifik saatiyle; günlük kota orada gece yarısı yenileniyor.
 */
type OkumaGunu = { gun: string; bas: number; sayilar: Record<string, number> };
const okumaAnahtari = () => `trt-planlama-okuma:${firebaseAyari().projectId}`;
const kotaGunu = (an = Date.now()) => new Date(an).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
const okumaGunuOku = (): OkumaGunu => {
  const gun = kotaGunu();
  try {
    const o = JSON.parse(localStorage.getItem(okumaAnahtari()) ?? "null") as OkumaGunu | null;
    if (o && o.gun === gun && o.sayilar) return o;
  } catch {
    /* bozuk ya da erişilemeyen kayıt: gün baştan */
  }
  return { gun, bas: Date.now(), sayilar: {} };
};
// Pasifik saatinin farkı tam saat olduğu için gün sonu bir UTC saat başında; saat saat ilerleyip gün değişeni bul.
const kotaSifirlanma = () => {
  const gun = kotaGunu();
  let an = Math.ceil(Date.now() / 3600000) * 3600000;
  for (let i = 0; i < 30 && kotaGunu(an) === gun; i++) an += 3600000;
  return an;
};
const okumaSay = (alan: string, n: number) => {
  if (!n) return;
  const o = okumaGunuOku();
  o.sayilar[alan] = (o.sayilar[alan] ?? 0) + n;
  try {
    localStorage.setItem(okumaAnahtari(), JSON.stringify(o));
  } catch {
    /* depo kapalı: sayı bu sefer yazılmaz */
  }
  window.dispatchEvent(new Event("trt-okuma"));
};
export const okumaSayilari = () => {
  const o = okumaGunuOku();
  return { bas: o.bas, sifir: kotaSifirlanma(), liste: Object.entries(o.sayilar).sort((a, b) => b[1] - a[1]) };
};

/*
 * Posta mesajları yalnız postayı kullanan sekmede dinleniyor: bu tarayıcıda Posta sayfası (ya da Postadan
 * kişiler) açılmışsa açılıştan, değilse açıldığı an (postaDinle). Her gelen posta postayı hiç açmayan bütün
 * sekmelerde de okuma harcıyordu. Sayfa çekmeden önce dinlemenin sunucudan gelmesini bekliyor: yarım listeyle
 * postaIsle aynı postayı ikinci kez eklerdi.
 */
const POSTA_KULLANIR = "trt-planlama-posta-kullanir";
let postaBaslat: (() => void) | null = null;
let postaGeldi = false;
const postaBekleyenler: (() => void)[] = [];
const postaKullaniyor = () => {
  try {
    return localStorage.getItem(POSTA_KULLANIR) === "1";
  } catch {
    return false;
  }
};
export const postaDinle = (): Promise<void> => {
  try {
    localStorage.setItem(POSTA_KULLANIR, "1");
  } catch {
    /* tarayıcı saklamaya izin vermiyor: yalnız bu açılışta dinlenir */
  }
  // Dinlenmeyen kişide (kısıtlı, kayıt bağlı değil) beklenecek bir şey yok.
  if (!postaBaslat) return Promise.resolve();
  postaBaslat();
  return postaGeldi ? Promise.resolve() : new Promise((r) => postaBekleyenler.push(r));
};

/*
 * İlk ekranın ihtiyacı (menü, yetki ve ana sayfalar): kişiler, genel ayar, kurum yapısı, şehirler, kişinin kendi
 * ayarları ve plan, öneri, paket kayıtları. Bunlar gelince ekran açılır, öbür koleksiyonlar arkadan.
 */
/* Tek seferlik kurtarmanın kapsamı ve hatalı sürümün yayın penceresi (UTC). */
const KURTARILACAK = new Set<string>(["paketler", "canliYayinlar", "gorevlendirmeler", PLAN_BASLIKLARI]);
const HATA_BAS = Date.parse("2026-12-19T07:37:00Z");
const HATA_SON = Date.parse("2026-12-19T08:17:00Z");
const ONCELIKLI = new Set<string>(["kisiler", GENEL.koleksiyon, "yapilar", "sehirler", "basliklar", PLAN_BASLIKLARI, "planlar", "gelismeler", "oneriler", "paketler", "haftalik", ...HARITA_ALANLARI]);

const kayitBagla = (kendi: OgeBelgesi, hazir: (kisitli: boolean) => void): (() => void) => {
  const uid = auth.currentUser?.uid ?? "";
  // Kısıtlı kişi (muhabir, onay bekleyen kayıt) yalnız erişim listesinde adı geçen belgeleri istiyor; kural da yalnız onları veriyor.
  const kisitli = kisitliJson(kendi.j);
  const kimlikler = [uid, ...(kendi.oncekiKimlik ? [kendi.oncekiKimlik] : [])];
  bayatsaTamOku();
  const onbellek: Record<string, Map<string, Onbellek>> = {};
  let siralar: Siralar = {};
  let d: Durum = bosDurum();
  // Son yazışın depo hali: bir sonraki yazışın temeli (değişmeyen plan aynı nesne kalsın, yazılmasın).
  let depoSon: { kaynak: Durum; hal: DepoHali } | undefined;
  const bekleyen = new Set<string>();
  /*
   * Dinlenen her şey (koleksiyon, kısıtlı kişinin tek belgeleri, genel ayar)
   * sunucudan en az bir kez teyit edilince kayıt "eşit" (kip.ts →
   * sunucuyaEsitlendi): yazışlar ve sistemin işleri ancak ondan sonra.
   * Önbellekten kurulan ilk görüntüye dayanan yazış sunucudaki yeni hali eziyordu.
   */
  const dinlenen = new Set<string>();
  const sunucudan = new Set<string>();
  const bekle = (k: string) => {
    bekleyen.add(k);
    dinlenen.add(k);
  };
  // Her dinlenenin son görüntüsü önbellekten mi: biri bile öyleyse bağlantı canlı sayılmaz (kip.ts → baglantiCanli).
  const onbellekte = new Set<string>();
  const sunucuGeldi = (k: string, snap: { metadata: { fromCache: boolean }; docChanges?: () => unknown[] }) => {
    if (!snap.metadata.fromCache) okumaSay(k.split("/")[0], snap.docChanges ? snap.docChanges().length : 1);
    if (k === "postaMesajlari" && !snap.metadata.fromCache && !postaGeldi) {
      postaGeldi = true;
      postaBekleyenler.splice(0).forEach((f) => f());
    }
    if (snap.metadata.fromCache) onbellekte.add(k);
    else onbellekte.delete(k);
    baglantiCanli(onbellekte.size === 0);
    if (snap.metadata.fromCache || sunucudan.has(k)) return;
    sunucudan.add(k);
    if ([...dinlenen].every((x) => sunucudan.has(x))) {
      esitlikAniYaz();
      sunucuyaEsitlendi();
    }
  };
  /*
   * Tek seferlik kurtarma (kullanıcı: özel yayın içerikleri geri gelmedi): 40dbf70'in açılış onarımı
   * (yetimOzelKayitlariniTemizle) 07:37–08:17 UTC arasında özel yayın listesini boş görüp ona bağlı paketleri,
   * canlı yayınları, görevlendirmeleri ve plan başlıklarını sildi; Firestore'un eski sürümü bir saatten eskiye
   * inmiyor. O saatten beri açılmamış cihazın önbelleğinde eski hal duruyor: silme haberi gelince, o pencerede
   * silinmiş ve özel yayına bağlı belge önbellekteki haliyle, kayıt eşitlenince geri yazılır. Başka silmeye dokunmaz.
   */
  const hataliSilmeleriKurtar = (alan: string, snap: QuerySnapshot<DocumentData>, onceki: Map<string, DocumentData>) => {
    const geri: { ref: DocumentReference; v: DocumentData }[] = [];
    for (const c of snap.docChanges()) {
      const v = c.doc.data() as { silindi?: boolean; z?: Timestamp | null };
      const eski = onceki.get(c.doc.id);
      if (!eski || !v.silindi || !v.z) continue;
      const an = v.z.toMillis();
      if (an < HATA_BAS || an > HATA_SON) continue;
      let bagli = false;
      try {
        bagli = alan === PLAN_BASLIKLARI ? c.doc.id.includes("-oz-") : !!(JSON.parse(String(eski.j)) as { ozelId?: string }).ozelId;
      } catch {
        bagli = false;
      }
      if (!bagli) continue;
      onceki.delete(c.doc.id);
      geri.push({ ref: c.doc.ref, v: eski });
    }
    if (!geri.length) return;
    // Kasaya: muhabir paketi geri yazamaz (kural); kopya kurtarma koleksiyonuna, geri yazma hizmet hesabıyla.
    for (const x of geri) {
      const { z: _z, silindi: _s, ...alanlar } = x.v;
      void setDoc(doc(collection(db, "kurtarma")), { alan, b: x.ref.id, j: JSON.stringify(alanlar), u: uid, z: serverTimestamp() }).catch((e) => console.error("kurtarma kasası", e));
    }
    if (kisitli) return;
    sunucuyaEsitOlunca(() => {
      const b = writeBatch(db);
      for (const x of geri) {
        const { z: _z, silindi: _s, ...alanlar } = x.v;
        b.set(x.ref, { ...alanlar, z: serverTimestamp() });
      }
      void b.commit().then(
        () => console.info(`kurtarma: ${alan} ${geri.length}`),
        (e) => console.error("kurtarma", e),
      );
    });
  };
  let bagli = false;
  let ertelenen: (() => void) | null = null;
  // İlk görüntüsü listeye kurulmuş koleksiyonlar (diziDinle → isle).
  const ilkKurulan = new Set<string>();
  const iptal: Unsubscribe[] = [];

  const geldi = (anahtar: string, degisti: boolean) => {
    if (!bagli) {
      if (bekleyen.has(anahtar)) isaret(`ilk:${anahtar}`);
      bekleyen.delete(anahtar);
      /*
       * Ekran öncelikli takım gelince açılır (kullanıcı: ilk sayfaya gelme yavaş; altmış koleksiyonun hepsi
       * bekleniyordu): gerisi arkadan dolar, gelen her koleksiyon ekranı günceller. Yazış yine bütün kayıt
       * sunucuyla eşitlenince (veri.ts → kaydet, sunucuyaEsitMi). Kısıtlı kişinin dinlediği az: hepsi beklenir.
       */
      if (kisitli ? bekleyen.size : [...bekleyen].some((k) => ONCELIKLI.has(k.split("/")[0]))) return;
      bagli = true;
      isaret("kayit-hazir");
      uzakDepoyuTak({ yaz }, d);
      hazir(kisitli);
      // Ekran açıldı: öncelikli olmayan koleksiyonlar şimdi dinlenir (yukarıda, kayıt bağlanırken).
      setTimeout(() => ertelenen?.());
      // Önbellekten gelen bayat görüntüyle değil, sunucu teyidinden sonra: yoksa eski listeler yeniden yazılırdı.
      if (!kisitli && kendi.hesapYoneticisi)
        setTimeout(() =>
          sunucuyaEsitOlunca(() => {
            erisimiTazele();
            void eskiIzleriSil([...DIZI_ALANLARI.filter(farkAlaniMi), PLAN_BASLIKLARI]);
          }),
        );
    } else if (degisti) {
      disaridanGeldi(d);
      // Muhabir hesaba bağlanınca eski kaydını kendisi taşıyamıyor; açık duran tam yönetici hemen tamamlıyor.
      if (anahtar === "kisiler" && !kisitli && kendi.hesapYoneticisi) {
        setTimeout(() => sunucuyaEsitOlunca(bekleyenGecisleriTamamla));
        // Davetle ya da kayıt bağlantısıyla gelen dış muhabir genel ünvanla kalmasın: ünvanı hemen şehrinden.
        setTimeout(() => sunucuyaEsitOlunca(muhabirUnvanlariniEsitle));
        setTimeout(() => sunucuyaEsitOlunca(dilDenetmenleriniTasi));
        setTimeout(() => sunucuyaEsitOlunca(yonetimiAgacaTasi));
      }
    }
  };

  /*
   * Bağlıyken yetki reddi çoğunlukla hesabın kapatılması: kişi genel bir
   * hata yerine "hesap kapatılmış" görsün. Reddi hata gibi günlüğe yazmıyor;
   * beklenen bir durum.
   */
  let durdu = false;
  const hata = async (e: unknown) => {
    if (durdu) return;
    durdu = true;
    iptal.forEach((f) => f());
    const kod = hataKodu(e);
    if (kod !== "permission-denied") console.error(e);
    const u = auth.currentUser;
    const hal = u && kod === "permission-denied" ? await kisiHali(u).catch(() => null) : null;
    gercekDurumuYaz(hal === "pasif" ? { tur: "pasif" } : { tur: "hata", kod });
  };

  // Kişinin kısıtı değişirse (tayin, onay) okuduğu kayıt da değişiyor: sayfa yeniden açılır.
  const kendimDegisti = (id: string, v: OgeBelgesi) => {
    // Muhasebeyi okuma hakkı da öyle: kalkınca o koleksiyonun reddi bütün dinlemeyi durdururdu.
    if (id === uid && (kisitliJson(v.j) !== kisitli || muhasebeOkur(v) !== muhasebeOkur(kendi))) location.reload();
  };

  const sirali = (alan: string) => [...(onbellek[alan] ?? new Map<string, Onbellek>()).entries()].sort((a, b) => a[1].s - b[1].s || (a[0] < b[0] ? -1 : 1));
  const diziKur = (alan: string) => {
    const liste = sirali(alan);
    siralar = { ...siralar, [alan]: new Map(liste.map(([id, x]) => [id, x.s])) };
    if (alan === "planlar" || alan === PLAN_BASLIKLARI) return planlariKur();
    d = { ...d, [alan]: liste.map(([, x]) => x.o) };
  };
  /*
   * Plan başlıkları ayrı belgelerde (fark.ts → PLAN_BASLIKLARI): plan kurulurken takılır. Başlıkları hâlâ
   * plan belgesinde duran eski planda o liste okunur; belgesi olan başlık belgedeki haliyle, silinmiş
   * (işaretli) başlık düşer, belgede olup listede olmayan sona eklenir. Değişmeyen plan aynı nesne kalır.
   */
  const silinenPb = new Set<string>();
  let silinenSurum = 0;
  const kurulan = new Map<string, { ham: unknown; parcalar: DuzBaslik[]; surum: number; plan: NextDayPlan }>();
  const basliklariTak = (planId: string, eskiler: PlanBasligi[], parcalar: DuzBaslik[]): PlanBasligi[] => {
    const belgeli = new Map(parcalar.map((x) => [x.pbId, duzdenBaslik(x)]));
    const kalan = eskiler.filter((pb) => belgeli.has(pb.id) || !silinenPb.has(pbBelgesi(planId, pb.id)));
    if (kalan.every((pb) => belgeli.has(pb.id))) return parcalar.map(duzdenBaslik);
    const sonuc = kalan.map((pb) => belgeli.get(pb.id) ?? pb);
    for (const x of parcalar) if (!eskiler.some((pb) => pb.id === x.pbId)) sonuc.push(duzdenBaslik(x));
    return sonuc;
  };
  const planlariKur = () => {
    const gruplar = new Map<string, DuzBaslik[]>();
    for (const [, x] of sirali(PLAN_BASLIKLARI)) {
      const b = x.o as DuzBaslik;
      const l = gruplar.get(b.planId);
      if (l) l.push(b);
      else gruplar.set(b.planId, [b]);
    }
    const planlar = sirali("planlar").map(([, x]) => {
      const ham = x.o as NextDayPlan;
      const parcalar = gruplar.get(ham.id) ?? [];
      const o = kurulan.get(ham.id);
      if (o && o.ham === ham && o.surum === silinenSurum && o.parcalar.length === parcalar.length && o.parcalar.every((y, i) => y === parcalar[i])) return o.plan;
      const plan: NextDayPlan = { ...ham, basliklar: basliklariTak(ham.id, ham.basliklar ?? [], parcalar) };
      kurulan.set(ham.id, { ham, parcalar, surum: silinenSurum, plan });
      return plan;
    });
    d = { ...d, planlar };
  };
  /* Belgenin düz alanından tazelenecek olan: erişim listesi, kişide kısıt işareti (erisimiTazele). */
  // Kişide düz yetki alanları da: metin aynı kalıp yalnız düz alan değiştiyse (yönetici yetki verdi) kişi tazelensin.
  const ek = (alan: string, v: OgeBelgesi) =>
    alan === "kisiler"
      ? JSON.stringify([v.kisitli, v.hesapYoneticisi, v.pasif, v.hesapsiz, v.oncekiKimlik, v.yetkiler, v.yeniEposta, v.eposta])
      : JSON.stringify(v.m ?? []);
  const belgeIsle = (alan: string, id: string, v: (OgeBelgesi & { silindi?: boolean }) | undefined): boolean => {
    const m = onbellek[alan];
    // Silinmiş başlık eski plan belgesinin listesinden de düşsün (planlariKur).
    if (alan === PLAN_BASLIKLARI && v && !!v.silindi !== silinenPb.has(id)) {
      if (v.silindi) silinenPb.add(id);
      else silinenPb.delete(id);
      silinenSurum++;
    }
    if (!v || v.silindi) return m.delete(id);
    if (alan === "kisiler") kendimDegisti(id, v);
    const eski = m.get(id);
    if (eski && eski.j === v.j && eski.s === v.s && eski.e === ek(alan, v)) return false;
    const e = ek(alan, v);
    m.set(id, { s: v.s, j: v.j, o: eski && eski.j === v.j && eski.e === e ? eski.o : alan === "kisiler" ? kisiBelgedenOku(v) : JSON.parse(v.j), e });
    return !eski || eski.j !== v.j || eski.s !== v.s || eski.e !== e;
  };

  const diziDinle = (alan: string, mod: "tam" | "fark" | "suz") => {
    onbellek[alan] ??= new Map();
    const fark = mod === "fark";
    /*
     * Zaman sorgusunda "removed" silme değil: silme işaretle yazılıyor ve yeni
     * z'siyle sorguda kalıyor. Belge bu sorgudan yalnız kendi yazışımız
     * sunucuya varana dek çıkıyor (z bekleyen sunucu zamanı, ">" ile
     * karşılaştırılmıyor); silinmiş sayılsaydı kayıt o an ekrandan kalkıyor,
     * sayfa boşalıp başa dönüyordu (haftalık toplantıda her kararda).
     */
    /*
     * Süzülü zaman sorgusunda "removed" iki şey olabilir: kendi bekleyen yazışımız (yukarıdaki gibi, geçici)
     * ya da belgenin erişim listesinden çıkmamız (öneri başka muhabire verildi). İkincisi silme sayılır.
     */
    const isle = (anahtar: string, zamanSorgusu = false, suzulu = false) => (snap: QuerySnapshot<DocumentData>) => {
      let degisti = false;
      for (const c of snap.docChanges()) {
        if (c.type === "removed" && zamanSorgusu && (!suzulu || c.doc.metadata.hasPendingWrites)) continue;
        degisti = belgeIsle(alan, anahtarKimligi(c.doc.id), c.type === "removed" ? undefined : (c.doc.data() as OgeBelgesi)) || degisti;
      }
      /*
       * Koleksiyonun ilk görüntüsü her zaman kurulur: farkla okunanda önbellekteki belgeler önceden işleniyor,
       * fark sorgusu değişiklik getirmeyince "değişmedi" kalıyordu. Ekran bu koleksiyondan önce açıldıysa
       * (öncelikli olmayan) liste hiç kurulmuyor, özel yayınlar ve öbürleri yeniden açılışta kayboluyordu.
       */
      const ilk = !ilkKurulan.has(alan);
      if (degisti || !bagli || ilk) diziKur(alan);
      ilkKurulan.add(alan);
      if (ilk) degisti = true;
      // Sunucudan bir kez tam gelen koleksiyon bu cihazda bundan sonra farkla okunur.
      if (!zamanSorgusu && !snap.metadata.fromCache) {
        if (fark) tamOkunduYaz(alan);
        else if (mod === "suz") tamOkunduYaz(suzAnahtari);
      }
      sunucuGeldi(alan, snap);
      geldi(anahtar, degisti);
    };
    // Süzülü okumanın işareti kişiye bağlı: aynı tarayıcıda başka kişinin süzgeci bu kişinin belgelerini kapsamaz.
    const suzAnahtari = `suz:${uid}:${alan}`;
    bekle(alan);
    if (mod === "suz") {
      // Kısıtlı kişi (ve herkeste kişiden kişiye mesaj): erişim listesinde kendisi (ya da hesaba bağlanmadan önceki kaydı) olan belgeler.
      const kosul = () => (kimlikler.length > 1 ? where("m", "array-contains-any", kimlikler) : where("m", "array-contains", uid));
      const suzTamDinle = () => {
        if (durdu) return;
        iptal.push(onSnapshot(query(collection(db, alan), kosul()), { includeMetadataChanges: true }, isle(alan), hata));
      };
      /*
       * Bir kez tam okunduysa: önce önbellekteki kendi belgeleri, sunucudan yalnız sonra değişenler (z). Muhabir
       * uygulamayı her açışta kendi bütün önerilerini, hareketlerini, mesajlarını baştan okuyordu; okuma
       * faturasının çoğu buydu. Sorgu m + z bileşik dizinini istiyor (firestore.indexes.json); dizin henüz
       * kurulmadıysa (failed-precondition) eski tam okumaya döner, dinleme durmaz.
       */
      if (!tamOkundu(suzAnahtari)) return suzTamDinle();
      getDocsFromCache(query(collection(db, alan), kosul()))
        .then((snap) => {
          if (durdu) return;
          if (snap.empty) return suzTamDinle();
          let enSon = 0;
          const onceki = KURTARILACAK.has(alan) ? new Map<string, DocumentData>() : null;
          for (const b of snap.docs) {
            const v = b.data() as OgeBelgesi & { silindi?: boolean; z?: Timestamp | null };
            if (v.z) enSon = Math.max(enSon, v.z.toMillis());
            if (onceki && !v.silindi && v.j) onceki.set(b.id, v);
            belgeIsle(alan, anahtarKimligi(b.id), v);
          }
          const esik = Timestamp.fromMillis(Math.max(0, enSon - FARK_PAYI));
          const isleyici = isle(alan, true, true);
          iptal.push(
            onSnapshot(
              query(collection(db, alan), kosul(), where("z", ">", esik)),
              { includeMetadataChanges: true },
              (fs) => {
                if (onceki) hataliSilmeleriKurtar(alan, fs, onceki);
                isleyici(fs);
              },
              (e) => (hataKodu(e) === "failed-precondition" ? suzTamDinle() : void hata(e)),
            ),
          );
        })
        .catch(suzTamDinle);
      return;
    }
    const tamDinle = () => {
      if (durdu) return;
      // Önbellekle sunucu aynıysa yalnız "fromCache" değişiyor; o görüntü de gelsin ki tam okunduğu yazılsın.
      // Önbellek görüntüsünden sonra sunucunun teyidi de gelsin (değişiklik olmasa da): sistemin yazışları onu bekliyor.
      iptal.push(onSnapshot(collection(db, alan), { includeMetadataChanges: true }, isle(alan), hata));
    };
    if (!fark || !tamOkundu(alan)) return tamDinle();
    getDocsFromCache(collection(db, alan))
      .then((snap) => {
        if (durdu) return;
        // Önbellek boşsa (silinmiş, başka tarayıcı profili) baştan tam okunur.
        if (snap.empty) return tamDinle();
        let enSon = 0;
        const onceki = KURTARILACAK.has(alan) ? new Map<string, DocumentData>() : null;
        for (const b of snap.docs) {
          const v = b.data() as OgeBelgesi & { silindi?: boolean; z?: Timestamp | null };
          if (v.z) enSon = Math.max(enSon, v.z.toMillis());
          if (onceki && !v.silindi && v.j) onceki.set(b.id, v);
          belgeIsle(alan, anahtarKimligi(b.id), v);
        }
        // Zamansız belge (fark okumadan önce yazılmış) zaten önbellekte; sorgu yalnız zamanlıları getiriyor.
        const esik = Timestamp.fromMillis(Math.max(0, enSon - FARK_PAYI));
        const isleyici = isle(alan, true);
        iptal.push(
          onSnapshot(
            query(collection(db, alan), where("z", ">", esik)),
            { includeMetadataChanges: true },
            (fs) => {
              if (onceki) hataliSilmeleriKurtar(alan, fs, onceki);
              isleyici(fs);
            },
            hata,
          ),
        );
      })
      .catch(tamDinle);
  };

  /* Tek belgeyi dinler (kısıtlı kişinin kendi kaydı ve kendi ayarları). */
  const belgeDinle = (alan: string, anahtar: string, sonra: () => void) => {
    const k = `${alan}/${anahtar}`;
    bekle(k);
    iptal.push(
      onSnapshot(
        doc(db, alan, belgeKimligi(anahtar)),
        { includeMetadataChanges: true },
        (s) => {
          const degisti = belgeIsle(alan, anahtar, s.exists() ? (s.data() as OgeBelgesi) : undefined);
          if (degisti || !bagli) sonra();
          sunucuGeldi(k, s);
          geldi(k, degisti);
        },
        hata,
      ),
    );
  };

  const haritaKur = (alan: string) => {
    d = { ...d, [alan]: Object.fromEntries([...onbellek[alan].entries()].map(([k, x]) => [k, x.o])) };
  };
  const haritaDinle = (alan: string, onEk?: string) => {
    onbellek[alan] ??= new Map();
    bekle(alan);
    iptal.push(
      onSnapshot(
        onEk ? query(collection(db, alan), where(documentId(), ">=", onEk), where(documentId(), "<", `${onEk}\uf8ff`)) : collection(db, alan),
        { includeMetadataChanges: true },
        (snap) => {
          let degisti = false;
          for (const c of snap.docChanges()) {
            const id = anahtarKimligi(c.doc.id);
            const v = c.type === "removed" ? undefined : { s: 0, ...(c.doc.data() as { j: string }) };
            degisti = belgeIsle(alan, id, v) || degisti;
          }
          if (degisti || !bagli) haritaKur(alan);
          sunucuGeldi(alan, snap);
          geldi(alan, degisti);
        },
        hata,
      ),
    );
  };

  // Genel ayar önce: öncelikli takımda (ekran onu bekliyor).
  bekle(GENEL.koleksiyon);
  iptal.push(
    onSnapshot(
      doc(db, GENEL.koleksiyon, GENEL.id),
      { includeMetadataChanges: true },
      (s) => {
        const sayac = (s.data()?.sayac as number | undefined) ?? 0;
        const geriBildirimAyari = s.data()?.geriBildirimAyari as Durum["geriBildirimAyari"];
        const newsdeskDevrede = s.data()?.newsdeskDevrede === true || undefined;
        const sayimBaslangici = (s.data()?.sayimBaslangici as string | undefined) || undefined;
        const gundemPaylasim = s.data()?.gundemPaylasim as Durum["gundemPaylasim"];
        const staffingEslesmeleri = s.data()?.staffingEslesmeleri as Durum["staffingEslesmeleri"];
        const gorselAdresi = (s.data()?.gorselAdresi as string | undefined) || undefined;
        const okumaHizi = (s.data()?.okumaHizi as number | undefined) || undefined;
        const oneriRaporlari = (s.data()?.oneriRaporlari as string[] | undefined)?.length ? (s.data()?.oneriRaporlari as string[]) : undefined;
        const cagriDisi = (s.data()?.cagriDisi as string[] | undefined)?.length ? (s.data()?.cagriDisi as string[]) : undefined;
        const degisti =
          sayac !== d.sayac ||
          JSON.stringify(geriBildirimAyari) !== JSON.stringify(d.geriBildirimAyari) ||
          newsdeskDevrede !== d.newsdeskDevrede ||
          sayimBaslangici !== d.sayimBaslangici ||
          JSON.stringify(gundemPaylasim) !== JSON.stringify(d.gundemPaylasim) ||
          JSON.stringify(staffingEslesmeleri) !== JSON.stringify(d.staffingEslesmeleri) ||
          gorselAdresi !== d.gorselAdresi ||
          JSON.stringify(oneriRaporlari) !== JSON.stringify(d.oneriRaporlari) ||
          okumaHizi !== d.okumaHizi ||
          JSON.stringify(cagriDisi) !== JSON.stringify(d.cagriDisi);
        if (degisti) d = { ...d, sayac, geriBildirimAyari, newsdeskDevrede, sayimBaslangici, gundemPaylasim, staffingEslesmeleri, gorselAdresi, oneriRaporlari, okumaHizi, cagriDisi };
        sunucuGeldi(GENEL.koleksiyon, s);
        geldi(GENEL.koleksiyon, degisti);
      },
      hata,
    ),
  );

  if (!kisitli) {
    // Muhasebenin koleksiyonları yalnız okuyabilene: kuralın reddi bütün dinlemeyi durdururdu.
    const muhasebe = muhasebeOkur(kendi);
    /*
     * Kişiye bağlı ayarlar (ana sayfa düzeni, kısayollar, okundu, posta okuma izi…) yalnız kişinin kendisininki:
     * bu koleksiyonlarda fark sorgusu yok, her sekme her açılışta herkesinkini baştan okuyordu (50 kişide
     * açılış başına ~400 okuma); ücretsiz planın günlük 50.000 okuması posta açılmadan doluyordu. Tam yönetici
     * hepsini okuyor: kayıt temizliği herkesin başlık kısayoluna, hesap geçişi eski kimliğin ayarlarına bakıyor.
     */
    for (const alan of HARITA_ALANLARI) {
        // Asistanın hafızası yalnız kişinin (kural): yönetici koleksiyonu dinlerse reddedilir.
        if (kendi.hesapYoneticisi && alan !== "asistanHafizasi") haritaDinle(alan);
        else if (alan === "anaSayfa") haritaDinle(alan, `${belgeKimligi(uid)}:`);
        else {
          onbellek[alan] = new Map();
          belgeDinle(alan, uid, () => haritaKur(alan));
        }
      }
    // Kişiden kişiye mesajı yalnız iki taraf okur (kural): personel de yalnız kendi konuşmalarını dinler.
    // Öncelikli koleksiyonlar önce dinlenir: Firestore önbellek okumalarını sırayla yapıyor, ekran onları bekliyor.
    /*
     * Öbürleri ekran açılınca dinlenir: farkla okunan koleksiyon önce önbelleği okuyup dinleyicisini sonra kuruyor,
     * o arada sıraya giren kırk küsur okuma öncelikliyi sona itiyordu. Eşitlik (yazış kapısı) onları da beklesin
     * diye dinlenecekler baştan yazılır.
     */
    const dinle = (alan: string) => {
      if (alan === PLAN_BASLIKLARI) diziDinle(alan, "fark");
      else if (alan !== "postaMesajlari" && (muhasebe || !(MUHASEBE_ALANLARI as readonly string[]).includes(alan))) diziDinle(alan, alan === "dogrudanMesajlar" ? "suz" : farkAlaniMi(alan) ? "fark" : "tam");
    };
    const alanlar = [...DIZI_ALANLARI, PLAN_BASLIKLARI].filter((x) => x === PLAN_BASLIKLARI || (x !== "postaMesajlari" && (muhasebe || !(MUHASEBE_ALANLARI as readonly string[]).includes(x))));
    for (const alan of alanlar.filter((x) => ONCELIKLI.has(x))) dinle(alan);
    const sonra = alanlar.filter((x) => !ONCELIKLI.has(x));
    for (const alan of sonra) dinlenen.add(alan);
    ertelenen = () => {
      ertelenen = null;
      for (const alan of sonra) if (!durdu) dinle(alan);
    };
    let postaAcik = false;
    postaBaslat = () => {
      if (postaAcik || durdu) return;
      postaAcik = true;
      diziDinle("postaMesajlari", "fark");
    };
    if (postaKullaniyor()) postaBaslat();
  } else {
    for (const alan of KISITLI_OKUR) diziDinle(alan, "suz");
    // Yapı (birim ve ünvan adları, akış) herkese açık.
    diziDinle("yapilar", "fark");
    // Eklenen şehirler: muhabirin ve paketlerin yeri adlansın diye herkese açık.
    diziDinle("sehirler", "fark");
    // Kişiler: personel ve kendisi; öbür muhabirler yok.
    onbellek.kisiler = new Map();
    bekle("kisiler");
    iptal.push(
      onSnapshot(
        query(collection(db, "kisiler"), where("kisitli", "==", false)),
        { includeMetadataChanges: true },
        (snap) => {
          let degisti = false;
          for (const c of snap.docChanges()) {
            const id = anahtarKimligi(c.doc.id);
            if (id === uid) continue;
            degisti = belgeIsle("kisiler", id, c.type === "removed" ? undefined : (c.doc.data() as OgeBelgesi)) || degisti;
          }
          if (degisti || !bagli) diziKur("kisiler");
          sunucuGeldi("kisiler", snap);
          geldi("kisiler", degisti);
        },
        hata,
      ),
    );
    belgeDinle("kisiler", uid, () => diziKur("kisiler"));
    // Kişiye bağlı ayarlar: yalnız kendi belgesi; ana sayfa düzeni birimin adıyla anahtarlı.
    for (const alan of ["okundu", "oneriGorunumu", "ortamlar", "kisayollar", "mesajOkunan", "kullanim", "bildirimTercihleri"]) {
      onbellek[alan] = new Map();
      belgeDinle(alan, uid, () => haritaKur(alan));
    }
    onbellek.anaSayfa = new Map();
    const birim = (JSON.parse(kendi.j) as { birim?: string }).birim ?? "muhabir";
    for (const anahtar of new Set([`${uid}:muhabir`, `${uid}:${birim}`])) belgeDinle("anaSayfa", anahtar, () => haritaKur("anaSayfa"));
  }


  /*
   * Tam yönetici açılışta erişim listelerini ve kişilerin kısıt işaretini
   * kayıtla eşitliyor: listeden önce yazılmış belgeler muhabire görünsün,
   * önerinin muhabiri değişince mesajı ve hareketi de ona geçsin. Yalnız
   * farklı olan belge yazılıyor.
   */
  function erisimiTazele() {
    const islemler: { alan: string; id: string; veri: Record<string, unknown> }[] = [];
    for (const alan of KISITLI_OKUR)
      for (const o of (d[alan] ?? []) as { id: string }[]) {
        const m = erisimListesi(alan, o, d);
        if (onbellek[alan]?.get(o.id)?.e !== JSON.stringify(m)) islemler.push({ alan, id: o.id, veri: { m } });
      }
    for (const [id, x] of onbellek.kisiler ?? []) {
      const k = kisitliJson(x.j);
      // `e` düz alanların dizisi (ek); ilk öğesi kısıt işareti. Bütün metinle karşılaştırınca her açılışta herkes yeniden yazılıyordu.
      let duz: unknown;
      try {
        duz = (JSON.parse(x.e ?? "[]") as unknown[])[0];
      } catch {
        duz = undefined;
      }
      if (duz !== k) islemler.push({ alan: "kisiler", id, veri: { kisitli: k } });
    }
    for (let i = 0; i < islemler.length; i += 450) {
      const b = writeBatch(db);
      // Fark okunan koleksiyonda zaman da: muhabir yalnız yeni z'li belgeleri istiyor, listesine eklendiğini başka türlü görmezdi.
      for (const x of islemler.slice(i, i + 450)) b.update(doc(db, x.alan, belgeKimligi(x.id)), farkAlaniMi(x.alan) ? { ...x.veri, z: serverTimestamp() } : x.veri);
      b.commit().catch((e) => console.error(e));
    }
  }

  /*
   * Yerel yazış: önce önbellek yeni duruma eşitleniyor; Firestore'un aynı
   * yazıyı geri yankılaması bir şey değiştirmiyor, ekran sıçramıyor.
   */
  function yaz(eski: Durum, yeni: Durum) {
    // Depoya giden hal: plan başlıksız, başlıklar ayrı belgeler (fark.ts → depoHali).
    const E = depoSon?.kaynak === eski ? depoSon.hal : depoHali(eski, depoSon?.hal);
    const Y = depoHali(yeni, E);
    depoSon = { kaynak: yeni, hal: Y };
    // Değişen paketin ve önerinin bağlı belgelerinin erişim listesi de aynı yazışta (fark.ts → bagliDegisenler).
    const sonuc = farkCikar(E, Y, siralar, !kisitli);
    siralar = sonuc.siralar;
    const uid = auth?.currentUser?.uid ?? "";
    const kutu = [...karakutuSatirlari(eski, yeni, uid), ...paketSatirlari(eski, yeni, uid), ...silmeSatirlari(E, sonuc.islemler, uid)];
    d = yeni;
    if (kutu.length) karakutuyaYaz(kutu);
    if (!sonuc.islemler.length) return;
    const nesne = (alan: string, id: string): unknown => {
      const deger = Y[alan as keyof DepoHali];
      return Array.isArray(deger) ? (deger as { id: string }[]).find((o) => o.id === id) : (deger as Record<string, unknown> | undefined)?.[id];
    };
    for (const i of sonuc.islemler) {
      const m = onbellek[i.koleksiyon];
      if (!m) continue;
      const id = anahtarKimligi(i.id);
      if (i.koleksiyon === PLAN_BASLIKLARI && (i.tur === "sil") !== silinenPb.has(id)) {
        if (i.tur === "sil") silinenPb.add(id);
        else silinenPb.delete(id);
        silinenSurum++;
      }
      if (i.tur === "sil") m.delete(id);
      else m.set(id, { s: (i.veri.s as number) ?? 0, j: i.veri.j as string, o: nesne(i.koleksiyon, id), e: ek(i.koleksiyon, i.veri as unknown as OgeBelgesi) });
    }
    /*
     * Plan ve haftalık belgesi sunucudaki son haliyle birleşerek yazılır (fark.ts → belgeBirlestir): eski
     * haliyle bütün belgeyi yazan tarayıcı araya girmiş başlığı, kalemi siliyordu. İşlem (transaction)
     * kurulamazsa (bağlantı yok, kural okutmuyor) doğrudan yazılır, önceki davranış; bağlantı canlı görünmese de
     * önce denenir: dinlemesi gecikmiş tarayıcı tam da eski haliyle yazan tarayıcı.
     */
    const birlesen = sonuc.islemler.filter((i): i is Extract<Islem, { tur: "yaz" }> => i.tur === "yaz" && (BIRLESEN_ALANLAR as readonly string[]).includes(i.koleksiyon));
    const toplu = sonuc.islemler.filter((i) => !(birlesen as Islem[]).includes(i));
    for (const i of birlesen) {
      const id = anahtarKimligi(i.id);
      const eskiOge = (E[i.koleksiyon as keyof DepoHali] as unknown as { id: string }[]).find((o) => o.id === id);
      const yeniOge = nesne(i.koleksiyon, id) as { id: string } | undefined;
      const ref = doc(db, i.koleksiyon, i.id);
      const duz = () => {
        const b = writeBatch(db);
        b.set(ref, farkAlaniMi(i.koleksiyon) ? { ...i.veri, z: serverTimestamp() } : i.veri);
        return b.commit();
      };
      const yazilamadi = (e: unknown) => {
        console.error(e);
        window.dispatchEvent(new CustomEvent("trt-kayit-hatasi", { detail: hataKodu(e) }));
      };
      if (!yeniOge) {
        duz().catch(yazilamadi);
        continue;
      }
      runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        const v = snap.exists() ? (snap.data() as OgeBelgesi & { silindi?: boolean }) : undefined;
        // Bu tarayıcının görmediği plan sunucuda duruyor (iki tarayıcı aynı anda açtı ya da bu sekme bayat): sunucudaki
        // kalır. Birleştirince onayı, ekibi yeni açılan taslağınkiyle eziliyordu.
        if (i.koleksiyon === "planlar" && v && !v.silindi && !eskiOge) return;
        let veri = i.veri;
        if (v && !v.silindi) {
          const sunucu = JSON.parse(v.j) as { id: string; basliklar?: PlanBasligi[] };
          /*
           * Başlıkları hâlâ belgesinde duran eski plan: ayrı belgesi olmayan başlıklar aynı işlemde belgelere
           * geçer, plan belgesi başlıksız yazılır. Bu yazışta ya da önce silinmiş olan geçmez.
           */
          if (i.koleksiyon === "planlar" && sunucu.basliklar) {
            const pbm = onbellek[PLAN_BASLIKLARI] ?? new Map<string, Onbellek>();
            sunucu.basliklar.forEach((pb, k) => {
              const bid = pbBelgesi(id, pb.id);
              if (pbm.has(bid) || silinenPb.has(bid)) return;
              tx.set(doc(db, PLAN_BASLIKLARI, belgeKimligi(bid)), { ...ogeBelgesi(PLAN_BASLIKLARI, duzBaslik(id, pb), k), z: serverTimestamp() });
            });
            delete sunucu.basliklar;
          }
          // Bu tarayıcı belgeyi ilk kez yazıyorsa (yarının planını iki tarayıcı birlikte açtı) temel boş: iki listenin birleşimi.
          const birlesik = belgeBirlestir(eskiOge ?? { id }, yeniOge, sunucu);
          if (JSON.stringify(birlesik) !== JSON.stringify(yeniOge)) veri = ogeBelgesi(i.koleksiyon, birlesik, i.veri.s as number, yeni) as unknown as Record<string, unknown>;
        }
        tx.set(ref, farkAlaniMi(i.koleksiyon) ? { ...veri, z: serverTimestamp() } : veri);
      }).catch((e) => {
        console.warn("birleşik yazış olmadı, doğrudan yazılıyor", e);
        duz().catch(yazilamadi);
      });
    }
    // Bir toplu yazış en çok 500 işlem alıyor.
    for (let k = 0; k < toplu.length; k += 450) {
      const b = writeBatch(db);
      for (const i of toplu.slice(k, k + 450)) {
        const ref = doc(db, i.koleksiyon, i.id);
        // Fark okunan koleksiyonda silme de yazış: belge "silindi" işaretiyle kalıyor, fark sorgusu onu görsün.
        // Erişim listesi işarette kalıyor: kısıtlı kişi de silindiğini görsün, kural da ona yazdırsın.
        if (farkAlaniMi(i.koleksiyon)) b.set(ref, i.tur === "sil" ? { silindi: true, z: serverTimestamp(), ...(i.m ? { m: i.m } : {}) } : { ...i.veri, z: serverTimestamp() });
        else if (i.tur === "sil") b.delete(ref);
        else b.set(ref, i.veri);
      }
      b.commit().catch((e) => {
        console.error(e);
        window.dispatchEvent(new CustomEvent("trt-kayit-hatasi", { detail: hataKodu(e) }));
      });
    }
  }

  return () => {
    // Önbellekten sonra açılan fark dinleyicisi kapanıştan sonra kurulmasın.
    durdu = true;
    postaBaslat = null;
    postaGeldi = false;
    iptal.forEach((f) => f());
  };
};

/*
 * Günün planı sunucuda var mı (önbelleğe bakmadan). Sistem yarının planını kurmadan önce sorar: uyuyan sekme
 * uyanınca kaydı bayat, bağlantısı bir an canlı görünüyor, var olan planı "yok" sanıyordu. Sorulamazsa var sayılır.
 */
export const sunucudaPlanVar = async (planId: string): Promise<boolean> => {
  try {
    const s = await getDocFromServer(doc(db, "planlar", belgeKimligi(planId)));
    return s.exists() && s.data().silindi !== true;
  } catch {
    return true;
  }
};

/* --- Kullanım ölçümü (olcum.ts) --- */

/*
 * Günün biriminin sayaç belgesi `olcum/<gün>~<birim>`: artış tek yazışta (increment), aynı anda yazan
 * tarayıcılar birbirini ezmez. Kural yalnız kendi biriminin belgesine yazdırır, yalnız tam yöneticiye okutur.
 */
export const olcumDeposu: OlcumDeposu = {
  yaz: async (g, b, artis) => {
    const alanlar: Record<string, unknown> = { g, b };
    for (const a of ["s", "t", "i", "y"] as const) {
      const m = artis[a];
      if (m && Object.keys(m).length) alanlar[a] = Object.fromEntries(Object.entries(m).map(([k, n]) => [k, increment(n)]));
    }
    await setDoc(doc(db, "olcum", `${g}~${b}`), alanlar, { merge: true });
  },
  oku: async (ilk) => {
    const snap = await getDocs(query(collection(db, "olcum"), where("g", ">=", ilk)));
    okumaSay("olcum", snap.size);
    return snap.docs.map((x) => x.data() as OlcumBelgesi);
  },
};

/* --- Haritada okunan yerler (haritaYerVeri.ts) --- */

/* Harita açılınca okunur, açılışta dinlenmez: haritayı açmayan kimse bu belgeler için okuma harcamasın. */
export const haritaBelgesiOku = async (id: string): Promise<Record<string, unknown>> => {
  const s = await getDoc(doc(db, "haritaYerleri", id));
  okumaSay("haritaYerleri", 1);
  return s.exists() ? s.data() : {};
};
/* Birleştirerek: aynı anda başka tarayıcının yazdığı satırlar durur. */
export const haritaBelgesiYaz = (id: string, alanlar: Record<string, Record<string, string>>) => setDoc(doc(db, "haritaYerleri", id), alanlar, { merge: true });
export const haritaBelgesiSil = (id: string) => deleteDoc(doc(db, "haritaYerleri", id));

/* --- Karakutu (karakutu.ts) --- */

/*
 * Silinen her kaydın tam kopyası kara kutuya (kullanıcı: 19.12.2026'da 51 özel yayın paketi silindi, izi yoktu;
 * silme seyrek, yük getirmez). Hareket kaydı dışarıda: sınırı aşınca eskiler her gün toplu siliniyor (EN_COK_HAREKET).
 * Muhabirli önerinin silinmesi zaten öneri satırında (karakutuSatirlari).
 */
const SILME_DISI = new Set(["hareketler"]);
const silmeSatirlari = (E: DepoHali, islemler: Islem[], uid: string): KarakutuSatiri[] => {
  const l: KarakutuSatiri[] = [];
  for (const i of islemler) {
    if (i.tur !== "sil" || SILME_DISI.has(i.koleksiyon)) continue;
    const id = anahtarKimligi(i.id);
    const deger = E[i.koleksiyon as keyof DepoHali] as unknown;
    const eski = (Array.isArray(deger) ? (deger as { id: string }[]).find((o) => o.id === id) : (deger as Record<string, unknown> | undefined)?.[id]) as
      | (Record<string, unknown> & { muhabirId?: string; oneriId?: string })
      | undefined;
    if (!eski) continue;
    if (i.koleksiyon === "oneriler" && eski.muhabirId) continue;
    l.push({ o: i.koleksiyon === "oneriler" ? id : (eski.oneriId ?? ""), m: typeof eski.muhabirId === "string" ? eski.muhabirId : "", olay: "silindi", h: "", k: yapanKimligi(uid), j: JSON.stringify(eski), a: i.koleksiyon, b: id });
  }
  return l;
};

/*
 * Kayıt yazışından ayrı toplu yazış: karakutu yazılamazsa (kural, ağ) asıl iş
 * durmasın. Belge kimliği rastgele; kural yalnız eklemeye izin verdiği için
 * aynı kimlik ikinci kez yazılamıyor, ezilme olmuyor.
 */
const karakutuyaYaz = (satirlar: KarakutuSatiri[]) => {
  const uid = auth?.currentUser?.uid;
  if (!uid) return;
  for (let i = 0; i < satirlar.length; i += 450) {
    const b = writeBatch(db);
    for (const x of satirlar.slice(i, i + 450)) b.set(doc(collection(db, "karakutu")), { ...x, u: uid, z: serverTimestamp() });
    b.commit().catch((e) => console.error("karakutu", e));
  }
};

export interface KarakutuKaydi extends KarakutuSatiri {
  id: string;
  /** Sunucu zamanı, ms */
  zaman: number;
  /** Yazan hesabın uid'si */
  u: string;
}

export interface KarakutuSayfasi {
  kayitlar: KarakutuKaydi[];
  /** Devamı varsa bir sonraki sayfanın başlangıcı */
  devam: unknown;
}

/* Yalnız tam yönetici okur (kural); en yeniden eskiye, sayfa sayfa. Öneri ya da muhabir verilirse ona göre süzülür. */
export const karakutuOku = async (s: { oneriId?: string; muhabirId?: string; kisiId?: string; devam?: unknown; adet?: number }): Promise<KarakutuSayfasi> => {
  const adet = s.adet ?? 100;
  const kosullar = [
    // İşlemi yapan personel (k): Planlama, Newsdesk… muhabir değil (kullanıcı: personel bazlı arama).
    ...(s.oneriId ? [where("o", "==", s.oneriId)] : s.muhabirId ? [where("m", "==", s.muhabirId)] : s.kisiId ? [where("k", "==", s.kisiId)] : []),
    orderBy("z", "desc"),
    ...(s.devam ? [startAfter(s.devam)] : []),
    limit(adet),
  ];
  const snap = await getDocs(query(collection(db, "karakutu"), ...kosullar));
  okumaSay("karakutu", snap.size);
  const kayitlar = snap.docs.map((b) => {
    const v = b.data() as KarakutuSatiri & { u: string; z?: Timestamp | null };
    return { o: v.o, m: v.m, olay: v.olay, h: v.h, k: v.k, j: v.j, u: v.u, ...(v.a ? { a: v.a, b: v.b } : {}), id: b.id, zaman: v.z ? v.z.toMillis() : 0 };
  });
  return { kayitlar, devam: snap.size === adet ? snap.docs[snap.size - 1] : null };
};

/* --- Giriş, etkinleştirme, şifre --- */

export const sifreyleGir = async (eposta: string, sifre: string) => {
  baslat();
  // Kod hesabı kullanıcı adıyla giriyor ("@" yoksa giriş adresine çevriliyor; girisKodu.ts). Yeni kod
  // almış kişinin hesabı "ad+n" adresinde: ad önce kullaniciAdlari'ndan çözülür, olmazsa eski adres.
  const ad = eposta.trim().toLowerCase();
  let eslesen: string | null = null;
  if (ad && !ad.includes("@"))
    eslesen = await getDoc(doc(db, "kullaniciAdlari", ad))
      .then((s) => (s.exists() ? String(s.data().eposta ?? "") : null))
      .catch(() => null);
  const adaylar = girisAdayAdresleri(ad, eslesen);
  let hata: unknown;
  for (const a of adaylar) {
    try {
      return await signInWithEmailAndPassword(auth, a, sifre);
    } catch (x) {
      hata = x;
      const h = hataKodu(x);
      if (h !== "auth/invalid-credential" && h !== "auth/wrong-password" && h !== "auth/user-not-found") throw x;
    }
  }
  throw hata;
};

export const sifreSifirla = (eposta: string, _dil?: string) => {
  baslat();
  // Davetle aynı şablon (İngilizce); bkz. baglantiGonder.
  auth.languageCode = "en";
  return sendPasswordResetEmail(auth, ePosta(eposta));
};

/*
 * Etkinleştirme e-postası artık giriş bağlantısı değil, "şifreni belirle"
 * (şifre sıfırlama) e-postası: Firebase'in ücretsiz planı günde yalnız 5
 * giriş bağlantısı gönderiyor, şifre sıfırlamada sınır 150. Davetliye
 * önce rastgele şifreli bir hesap açılıyor; e-postadaki bağlantıyla
 * şifresini kendisi belirleyip şifreyle giriyor (davet ilkKayit'te).
 *
 * Hesap ikinci bir Firebase örneğinde açılıyor: birincisinde açmak
 * yöneticinin oturumunu yeni hesaba çevirirdi.
 */
let hesapAcici: Auth | null = null;
const ikinciAuth = () => {
  if (hesapAcici) return hesapAcici;
  const a = firebaseAyari();
  const app = initializeApp({ apiKey: a.apiKey, authDomain: a.authDomain || `${a.projectId}.firebaseapp.com`, projectId: a.projectId, appId: a.appId }, "hesap-acici");
  hesapAcici = getAuth(app);
  if (a.emulator) connectAuthEmulator(hesapAcici, a.emulator.auth, { disableWarnings: true });
  return hesapAcici;
};

const rastgeleSifre = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24))));

/** Hesap yoksa rastgele şifreyle açıyor; varsa (daha önce davet edilmiş, kurucu) dokunmuyor. */
const hesapAc = async (e: string) => {
  const ia = ikinciAuth();
  try {
    await createUserWithEmailAndPassword(ia, e, rastgeleSifre());
  } catch (x) {
    if (hataKodu(x) !== "auth/email-already-in-use") throw x;
  } finally {
    await signOut(ia).catch(() => {});
  }
};

/* Şifre belirlendikten sonra Firebase'in sayfası buraya döndürüyor: giriş ekranı, e-posta hazır. */
const sifreDonusu = (eposta: string) => `${location.origin}${location.pathname}?giris=sifre&e=${encodeURIComponent(eposta)}`;

/** Etkinleştirme: davet edilene ya da (kurucu, süresi geçen davetli) kendisine "şifreni belirle" e-postası. */
export const baglantiGonder = async (eposta: string, _dil?: string) => {
  baslat();
  const e = ePosta(eposta);
  await hesapAc(e);
  // Şablon İngilizce (araclar/eposta-sablonu.mjs); dil verilirse Firebase kendi Türkçe/Arapça hazır metnini seçebiliyor.
  auth.languageCode = "en";
  await sendPasswordResetEmail(auth, e, { url: sifreDonusu(e) });
};

/*
 * Yöneticinin gönderdiği şifre yenileme (kullanıcı: kullanıcılara şifre yenileme bağlantısı
 * gönderebileyim). Hesap zaten açık, yeni hesap açılmaz; e-posta davetinkiyle aynı şablon ve
 * dönüş adresi (yeni şifreyle giriş ekranına, adres hazır). Firebase bağlantıyı yalnız adresin
 * sahibine yolladığı için başkasının şifresi tarayıcıdan değişmez.
 */
export const sifreYenilemeGonder = async (eposta: string) => {
  baslat();
  const e = ePosta(eposta);
  auth.languageCode = "en";
  await sendPasswordResetEmail(auth, e, { url: sifreDonusu(e) });
};

export const baglantiMi = () => {
  baslat();
  return isSignInWithEmailLink(auth, location.href);
};

export const baglantiylaGir = (eposta: string) => {
  baslat();
  return signInWithEmailLink(auth, ePosta(eposta), location.href);
};

export const sifreBelirle = (sifre: string) => {
  if (!auth.currentUser) return Promise.reject({ code: "auth/user-signed-out" });
  return updatePassword(auth.currentUser, sifre);
};

export const oturumuKapat = () => {
  baslat();
  return signOut(auth);
};

export const oturumdakiEposta = () => auth?.currentUser?.email ?? "";
/** Yapay zeka kapısına (yz.ts) giden oturum belgesi; Firebase süresi dolanı kendisi yeniliyor. */
export const oturumBelgesi = async () => (auth?.currentUser ? auth.currentUser.getIdToken() : null);

/** Tarayıcıda saklı oturum okununca: demodan "Giriş"e basan, oturumu açıksa şifre girmeden içeri. */
export const sakliOturum = async () => {
  baslat();
  await auth.authStateReady();
  return auth.currentUser?.email ?? "";
};

/* --- Davet --- */

export type DavetDurumu = "bekliyor" | "kullanildi" | "iptal";

export interface Davet {
  eposta: string;
  ad: Yazi;
  birim: BirimId;
  gorev: GorevId;
  rol: Rol;
  hesapYoneticisi: boolean;
  durum: DavetDurumu;
  davetEden: string;
  zaman: string;
  kullanan?: string;
  /** Hesaba bağlanan hesapsız kişinin kimliği; etkinleşince kaydı bu hesaba geçer (eylemler.ts → hesabaGecir). */
  kisiId?: string;
  /** Dış muhabirin şehri: ünvanı ("<Şehir> muhabiri") ondan, kayıt da o şehirle kurulsun. */
  sehir?: Sehir;
  /** E-postası değişen hesabın seçmeli yetkileri: yeni hesap aynı yetkilerle açılsın (kural davetle karşılaştırıyor). */
  yetkiler?: HesapYetkisi[];
  /** Kod davetinde (girisKodu.ts) kod, kullanıcı adı ve son geçerlilik (ms; kural kaydı kurarken karşılaştırıyor). */
  kod?: string;
  kullanici?: string;
  bitis?: number;
}

/**
 * İlk giriş: kişi kaydı davetten (ya da kurucuysa yapılandırmadan) kuruluyor
 * ve davet "kullanıldı" oluyor; ikisi tek yazışta. Kurallar ikisini de
 * denetliyor (firestore.rules).
 */
export const ilkKayit = async (verilen?: KayitBilgisi | null): Promise<KisiHali | "davetYok" | "dogrulanmadi"> => {
  const u = auth.currentUser;
  if (!u?.email) return "davetYok";
  const hal = await kisiHali(u);
  if (hal !== "yok") return hal;
  const eposta = ePosta(u.email);
  const davetRef = doc(db, "davetler", eposta);
  const davet = await getDoc(davetRef).then(
    (s) => (s.exists() ? (s.data() as Davet) : null),
    () => null,
  );
  const kisiRef = doc(db, "kisiler", u.uid);
  // Süresi geçmiş kod daveti: kural da reddediyor, kişiye "davet yok" görünsün.
  if (davet?.durum === "bekliyor" && !(davet.bitis && Date.now() > davet.bitis)) {
    // Kural adresin doğrulanmasını istiyor (davet edilecek adresle önceden hesap açan daveti üstlenmesin);
    // şifre belirleme bağlantısı doğruluyor. Eski şifresiyle giren doğrulanmamış hesap doğrulama e-postasına gider.
    if (!u.emailVerified && !davet.kod) return "dogrulanmadi";
    const k = {
      ...yeniKisi({ id: u.uid, ad: davet.ad, eposta, birim: davet.birim, gorev: davet.gorev, rol: davet.rol, hesapYoneticisi: davet.hesapYoneticisi }),
      ...(davet.kisiId ? { oncekiKimlik: davet.kisiId } : {}),
      ...(davet.sehir ? { sehir: davet.sehir } : {}),
      ...(davet.yetkiler?.length ? { yetkiler: davet.yetkiler } : {}),
    };
    const b = writeBatch(db);
    b.set(kisiRef, ogeBelgesi("kisiler", k, Date.now()));
    b.update(davetRef, { durum: "kullanildi", kullanan: u.uid });
    await b.commit();
    return "etkin";
  }
  const kurucu = ePosta(firebaseAyari().kurucu);
  if (kurucu && eposta === kurucu) {
    const ad = eposta.split("@")[0];
    const k = yeniKisi({ id: u.uid, ad: { tr: ad, ar: ad, en: ad }, eposta, birim: "planlama", gorev: "planlamaci", rol: "yonetici", hesapYoneticisi: true });
    await setDoc(kisiRef, ogeBelgesi("kisiler", k, Date.now()));
    return "etkin";
  }
  // Kayıt bağlantısı: bilgileri kişi girdi; yetkisiz personel olarak açılıyor, yönetici sonra düzeltiyor.
  const kayit = verilen ?? kayitBilgisiOku() ?? (await basvuruOku(eposta).catch(() => null));
  const baglanti = kayit ? await kayitBaglantisiOku(kayit.kod).catch(() => null) : null;
  if (kayit && baglanti && kayitAcik(baglanti)) {
    // Kural e-postanın sahibi olduğunu istiyor; doğrulamadan önce kayıt kurulmuyor.
    if (!u.emailVerified) return "dogrulanmadi";
    const k = {
      ...yeniKisi({ id: u.uid, ad: kayit.ad, eposta, birim: kayit.birim, gorev: kayit.gorev, rol: "personel", hesapYoneticisi: false }),
      kayitKodu: kayit.kod,
      kontrolBekliyor: true,
    };
    await setDoc(kisiRef, ogeBelgesi("kisiler", k, Date.now()));
    try {
      localStorage.removeItem(BEKLEYEN_KAYIT);
    } catch {
      /* yok */
    }
    return "etkin";
  }
  return "davetYok";
};

export const davetEt = async (d: Omit<Davet, "durum" | "zaman" | "eposta"> & { eposta: string }, dil: string) => {
  const eposta = ePosta(d.eposta);
  // Firestore undefined saklamıyor: kisiId yoksa alan hiç yazılmıyor.
  const { kisiId, yetkiler, ...geri } = d;
  const kayit: Davet = { ...geri, ...(kisiId ? { kisiId } : {}), ...(yetkiler?.length ? { yetkiler } : {}), eposta, durum: "bekliyor", zaman: new Date().toISOString() };
  await setDoc(doc(db, "davetler", eposta), kayit);
  await baglantiGonder(eposta, dil);
};

export const davetIptal = async (eposta: string) => {
  const r = doc(db, "davetler", ePosta(eposta));
  const d = await getDoc(r).then((s) => (s.exists() ? (s.data() as Davet) : null));
  await updateDoc(r, { durum: "iptal" });
  // Kod davetinde kodun okuma belgesi de gitsin: iptal edilen kod "geçerli" görünmesin.
  if (d?.kod) await deleteDoc(doc(db, "girisKodlari", d.kod)).catch(() => {});
};

/**
 * Silinen kişinin bekleyen davetleri, giriş kodu ve kullanıcı adı eşlemesi de gider:
 * kalırsa kişi "aktivasyon bekleniyor" satırıyla listeye döner, daveti kullanıp
 * kaydını yeniden kurabilirdi. Davet yetkisi olmayanda kural reddeder; sessiz geçilir.
 */
export const kisiIzleriniTemizle = async (kisi: { id: string; eposta?: string; yeniEposta?: string }) => {
  const adresler = new Set([kisi.eposta, kisi.yeniEposta].filter((e): e is string => !!e).map(ePosta));
  const bekleyen = await getDocs(query(collection(db, "davetler"), where("durum", "==", "bekliyor"))).catch(() => null);
  for (const s of bekleyen?.docs ?? []) {
    const d = s.data() as Davet;
    if (d.kisiId === kisi.id || adresler.has(s.id)) await davetIptal(s.id).catch(() => {});
  }
  for (const e of adresler) {
    const adi = girisAdi(e);
    if (!adi) continue;
    const r = doc(db, "kullaniciAdlari", adi);
    const m = await getDoc(r).catch(() => null);
    // Ad başka kişiye geçmişse dokunma: yalnız silinen kişinin hesabını gösteren eşleme.
    if (m?.exists() && adresler.has(ePosta(String(m.data().eposta ?? "")))) await deleteDoc(r).catch(() => {});
  }
};

/* --- Giriş kodu (girisKodu.ts): e-postasız hesap --- */

/** Kodu bilenin (oturumsuz) okuduğu belge: hangi hesaba ait, ne zamana kadar geçerli. */
export interface GirisKodu {
  eposta: string;
  kullanici: string;
  bitis: number;
}

export interface KodDaveti extends Omit<Davet, "durum" | "zaman" | "eposta"> {
  kullanici: string;
}

/*
 * Şifresini unutana yeni kod (Kullanicilar.tsx → YeniKodPenceresi): ad aynı kalır, hesap
 * "ad+n" adresinde açılır (dolu sıra atlanır). `isaretle` hesap açılınca, davetten önce
 * kişinin kaydını yeni adresle işaretler; işaret yazılamazsa davet ve kod yazılmaz.
 */
export interface YeniKodSecenegi {
  isaretle: (eposta: string) => boolean;
}

/*
 * Kod davetiyle hesap: ikinci Firebase örneğinde hesap koddan türeyen şifreyle
 * açılıyor, davet ve kodun okuma belgesi yazılıyor. Kullanıcı adı alınmışsa
 * (hesap zaten var) hata: başkasının hesabına yeni kod yazılmasın.
 */
export const kodlaDavetEt = async (d: KodDaveti, yeni?: YeniKodSecenegi): Promise<GirisKodu & { kod: string }> => {
  baslat();
  const kod = girisKoduUret();
  const bitis = Date.now() + KOD_SURESI_SAAT * 3600_000;
  const ia = ikinciAuth();
  let eposta = kullaniciAdresi(d.kullanici);
  try {
    for (let sira = 0; ; sira++) {
      eposta = yeni ? hesapAdresi(d.kullanici, sira) : kullaniciAdresi(d.kullanici);
      try {
        await createUserWithEmailAndPassword(ia, eposta, kodSifresi(kod));
        break;
      } catch (x) {
        if (hataKodu(x) !== "auth/email-already-in-use") throw x;
        if (!yeni || sira >= 50) throw { code: "kod/kullanici-var" };
      }
    }
  } finally {
    await signOut(ia).catch(() => {});
  }
  if (yeni && !yeni.isaretle(eposta)) throw { code: "kod/isaretlenemedi" };
  const { kisiId, yetkiler, kullanici, ...geri } = d;
  const davet: Davet = {
    ...geri,
    ...(kisiId ? { kisiId } : {}),
    ...(yetkiler?.length ? { yetkiler } : {}),
    eposta,
    durum: "bekliyor",
    zaman: new Date().toISOString(),
    kod,
    kullanici,
    bitis,
  };
  await setDoc(doc(db, "davetler", eposta), davet);
  await setDoc(doc(db, "girisKodlari", kod), { eposta, kullanici, bitis } satisfies GirisKodu);
  if (yeni) await setDoc(doc(db, "kullaniciAdlari", kullanici), { eposta });
  return { kod, eposta, kullanici, bitis };
};

/*
 * Kullanılmamış kod davetine yeni kod (süresi geçti, kişiye ulaşmadı): hesabın
 * şifresi hâlâ eski koddan, yöneticinin tarayıcısı onunla girip şifreyi yeni
 * koda çeviriyor. Kişi şifresini belirlemişse eski kod girmez; o zaman yeni
 * kullanıcı adıyla yeni kod verilir (Kullanicilar.tsx → YeniKodPenceresi).
 */
export const kodYenile = async (eposta: string): Promise<GirisKodu & { kod: string }> => {
  baslat();
  const r = doc(db, "davetler", ePosta(eposta));
  const d = await getDoc(r).then((s) => (s.exists() ? (s.data() as Davet) : null));
  if (!d?.kod || d.durum !== "bekliyor") throw { code: "kod/kullanilmis" };
  const kod = girisKoduUret();
  const bitis = Date.now() + KOD_SURESI_SAAT * 3600_000;
  const ia = ikinciAuth();
  try {
    const u = await signInWithEmailAndPassword(ia, d.eposta, kodSifresi(d.kod)).catch(() => {
      throw { code: "kod/kullanilmis" };
    });
    await updatePassword(u.user, kodSifresi(kod));
  } finally {
    await signOut(ia).catch(() => {});
  }
  await updateDoc(r, { kod, bitis });
  await deleteDoc(doc(db, "girisKodlari", d.kod)).catch(() => {});
  const kullanici = d.kullanici ?? d.eposta.split("@")[0];
  await setDoc(doc(db, "girisKodlari", kod), { eposta: d.eposta, kullanici, bitis } satisfies GirisKodu);
  return { kod, eposta: d.eposta, kullanici, bitis };
};

export const koduOku = async (kod: string): Promise<GirisKodu | null> => {
  baslat();
  const s = await getDoc(doc(db, "girisKodlari", kod));
  return s.exists() ? (s.data() as GirisKodu) : null;
};

/** Kodla giriş: şifresi koddan; yanlışsa kod kullanılmış (kişi şifresini belirlemiş). */
export const kodlaGir = async (kod: string, k: GirisKodu) => {
  baslat();
  await signInWithEmailAndPassword(auth, k.eposta, kodSifresi(kod)).catch((x) => {
    const h = hataKodu(x);
    throw h === "auth/invalid-credential" || h === "auth/wrong-password" ? { code: "kod/kullanilmis" } : x;
  });
};

/** Şifresini belirleyen kişi kodun okuma belgesini siliyor: kod artık hiçbir işe yaramıyor. */
export const koduKapat = (kod: string) => deleteDoc(doc(db, "girisKodlari", kod));

export const davetleriIzle = (f: (l: Davet[]) => void, hataGeldi: (kod: string) => void) =>
  onSnapshot(
    collection(db, "davetler"),
    (s) => f(s.docs.map((x) => x.data() as Davet).sort((a, b) => b.zaman.localeCompare(a.zaman))),
    (e) => hataGeldi(hataKodu(e)),
  );

/* --- Kayıt bağlantısı --- */

/**
 * Davetin yanında ikinci yol: hesap yöneticisi paylaşılabilir bir bağlantı
 * açıyor; bağlantıyı açan kişi adını, birimini ve görevini kendisi girip
 * e-postasına gelen bağlantıyla etkinleşiyor. Rolü personel, hesap
 * yöneticisi değil; yönetici "Düzenle" ile düzeltiyor. Bağlantı süreli ve
 * yönetici istediğinde kapatıyor (firestore.rules → kayitGecerli).
 */
export interface KayitBaglantisi {
  kod: string;
  acik: boolean;
  /** Son geçerlilik, milisaniye; kural `request.time` ile karşılaştırıyor. */
  bitis: number;
  olusturan: string;
  zaman: string;
}

/** Kişinin kendi girdiği bilgiler; e-posta bağlantısının dönüş adresinde taşınıyor, başka cihazda açılsa da kaybolmasın. */
export interface KayitBilgisi {
  kod: string;
  ad: Metin;
  birim: BirimId;
  gorev: GorevId;
}

export const KAYIT_SURESI_GUN = 7;

export const kayitAcik = (b: KayitBaglantisi) => b.acik && Date.now() < b.bitis;

export const kayitAdresi = (kod: string) => `${location.origin}${location.pathname}#/kayit/${kod}`;

/* Tahmin edilemeyen kod: bağlantıyı bilen kayıt olabiliyor. */
const yeniKod = () => {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return [...a].map((x) => x.toString(16).padStart(2, "0")).join("");
};

export const kayitBaglantisiOlustur = async (olusturan: string) => {
  const kod = yeniKod();
  const b: KayitBaglantisi = { kod, acik: true, bitis: Date.now() + KAYIT_SURESI_GUN * 864e5, olusturan, zaman: new Date().toISOString() };
  await setDoc(doc(db, "kayitBaglantilari", kod), b);
  return b;
};

export const kayitBaglantisiKapat = (kod: string) => updateDoc(doc(db, "kayitBaglantilari", kod), { acik: false });

export const kayitBaglantilariIzle = (f: (l: KayitBaglantisi[]) => void, hataGeldi: (kod: string) => void) =>
  onSnapshot(
    collection(db, "kayitBaglantilari"),
    (s) => f(s.docs.map((x) => x.data() as KayitBaglantisi).sort((a, b) => b.zaman.localeCompare(a.zaman))),
    (e) => hataGeldi(hataKodu(e)),
  );

export const kayitBaglantisiOku = async (kod: string) => {
  baslat();
  const s = await getDoc(doc(db, "kayitBaglantilari", kod));
  return s.exists() ? (s.data() as KayitBaglantisi) : null;
};

/*
 * Kayıt bağlantısıyla gelen kişi şifresini formda belirliyor; hesabı açılıp
 * adresine doğrulama e-postası gidiyor (günlük sınırı 1000; giriş bağlantısı
 * 5). Doğrulayıp şifreyle girince kaydı kuruluyor (ilkKayit, kural
 * e-postanın doğrulanmasını istiyor). Bilgiler hem doğrulamanın dönüş
 * adresinde hem bu tarayıcıda: kişi bağlantıya başka cihazda basabilir.
 */
const BEKLEYEN_KAYIT = "trt-planlama-kayit-bekleyen";
const kayitAdresi_ = (e: string, bilgi: KayitBilgisi) => `${sifreDonusu(e)}&kayit=${encodeURIComponent(JSON.stringify(bilgi))}`;

export const kayitOl = async (eposta: string, sifre: string, bilgi: KayitBilgisi, dil: string) => {
  baslat();
  auth.languageCode = dil;
  const e = ePosta(eposta);
  // Önce başvuru: hesap zaten varsa da bilgiler kalsın, kişi şifresiyle girince kaydı kurulsun.
  await basvuruKaydet(e, bilgi);
  let user: User;
  try {
    user = (await createUserWithEmailAndPassword(auth, e, sifre)).user;
  } catch (x) {
    if (hataKodu(x) !== "auth/email-already-in-use") throw x;
    // Önceki deneme hesabı açıp e-postayı gönderemediyse: aynı şifreyle doğrulanmamış hesaba yeniden gönderiliyor.
    const u = await signInWithEmailAndPassword(auth, e, sifre).then(
      (c) => c.user,
      () => null,
    );
    // Aynı şifre ve doğrulanmış e-posta: kişi zaten kendisi; oturum açık kalıyor, sayfa kaydı kurup içeri alıyor.
    if (u?.emailVerified) return "girildi" as const;
    if (!u) {
      /*
       * Hesap önceki bir denemede (davet ya da başka şifreyle) açılmış. Kişiyi "Şifremi unuttum"a
       * yollamak yerine şifre belirleme e-postası buradan gidiyor; o bağlantı e-postayı da
       * doğrulanmış sayıyor, kişi yeni şifresiyle girince kaydı başvurudan kuruluyor.
       */
      auth.languageCode = "en";
      await sendPasswordResetEmail(auth, e, { url: sifreDonusu(e) });
      throw { code: "kayit/sifre-gitti" };
    }
    user = u;
  }
  try {
    localStorage.setItem(BEKLEYEN_KAYIT, JSON.stringify(bilgi));
  } catch {
    /* özel pencere: bilgi yine dönüş adresinde */
  }
  try {
    await sendEmailVerification(user, { url: kayitAdresi_(e, bilgi) });
  } finally {
    // Kişi doğrulayıp şifresiyle girecek; demo açıkken oturum açık kalmasın.
    await signOut(auth).catch(() => {});
  }
  return "gonderildi" as const;
};

/** Doğrulama e-postası gitmediyse ya da kaybolduysa: oturumdaki (doğrulanmamış) kişiye yeniden. */
export const dogrulamaGonder = async (dil: string) => {
  const u = auth.currentUser;
  if (!u?.email) throw { code: "auth/user-signed-out" };
  auth.languageCode = dil;
  const bilgi = kayitBilgisiOku();
  await sendEmailVerification(u, { url: bilgi ? kayitAdresi_(ePosta(u.email), bilgi) : sifreDonusu(ePosta(u.email)) });
};

/* Bilgi kişinin elinden geçti (adres, tarayıcı, başvuru belgesi): yalnız biçimi tutan birim ve görev kabul. */
const kayitBilgisiCoz = (b: Partial<KayitBilgisi> | null | undefined): KayitBilgisi | null => {
  if (!b) return null;
  // Birim ve ünvan yöneticinin açtıkları da olabilir (yapi.ts); yalnız biçim denetleniyor.
  const kimlikGibi = (x: unknown): x is string => typeof x === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(x);
  if (typeof b.kod !== "string" || !kimlikGibi(b.birim) || !kimlikGibi(b.gorev)) return null;
  const ad = (x: unknown) => (typeof x === "string" ? x.trim().slice(0, 80) : "");
  const m = (typeof b.ad === "object" ? b.ad : {}) as Partial<Metin>;
  const tr = ad(m.tr) || ad(m.en) || ad(m.ar);
  if (!tr) return null;
  return { kod: b.kod, birim: b.birim, gorev: b.gorev, ad: { tr, ar: ad(m.ar) || tr, en: ad(m.en) || tr } };
};

export const kayitBilgisiOku = (): KayitBilgisi | null => {
  try {
    let ham = new URLSearchParams(location.search).get("kayit");
    if (!ham)
      try {
        ham = localStorage.getItem(BEKLEYEN_KAYIT);
      } catch {
        ham = null;
      }
    return ham ? kayitBilgisiCoz(JSON.parse(ham)) : null;
  } catch {
    return null;
  }
};

/*
 * Başvuru: formdaki bilgiler e-posta adresiyle Firestore'da da duruyor
 * (`kayitBasvurulari/<e-posta>`). Kişi doğrulama bağlantısına başka cihazda
 * basabilir, hesabı önceden açılmış olabilir ya da şifresini "Şifremi
 * unuttum"la belirleyebilir; hangi yoldan girerse girsin kaydı bununla
 * kuruluyor. Kural yalnız açık kayıt bağlantısıyla yazdırıyor; kaydı
 * kurmak yine e-postanın doğrulanmasını istiyor (kişiler kuralı).
 */
const basvuruKaydet = (e: string, b: KayitBilgisi) => setDoc(doc(db, "kayitBasvurulari", e), { ...b, zaman: new Date().toISOString() });
const basvuruOku = async (e: string) => kayitBilgisiCoz((await getDoc(doc(db, "kayitBasvurulari", e))).data() as Partial<KayitBilgisi> | undefined);

/*
 * WhatsApp (src/whatsapp.ts): mesajlar ortak kayda girmiyor, yalnız WhatsApp sayfası açıkken dinleniyor.
 * Önce bu tarayıcının Firestore önbelleğinden (ücretsiz), sunucudan yalnız önbellekteki en yeniden sonrası:
 * her açılışta son günlerin bütün mesajlarını yeniden okumak kotayı yerdi. Pencere dışına düşen (bot silmiş
 * olsa da önbellekte kalan) mesaj süzülür.
 *
 * Önbelleğin nereye kadar geri gittiği ayrıca saklanır (`WA_KAPSAM`): iki günlük pencereyle açan ekrandan (Dünya
 * masası) sonra yedi günlük istenince önbellekteki en yeni mesajdan sonrası okunuyor, aradaki günler hiç gelmiyordu.
 * `tamam`: önbellek değil sunucunun yanıtı da geldi (asistan eksik veriyle cevap vermesin).
 */
const WA_KAPSAM = "trt-planlama-wa-kapsam";
const waKapsam = () => {
  try {
    return Number(localStorage.getItem(WA_KAPSAM)) || Infinity;
  } catch {
    return Infinity;
  }
};
export const waMesajlariDinle = (gun: number, cb: (l: import("../whatsapp").WhatsAppMesaji[]) => void, tamam?: (geldi: boolean) => void): (() => void) => {
  const col = collection(db, "whatsappMesajlari");
  const sinir = Timestamp.fromMillis(Date.now() - gun * 86_400_000);
  const harita = new Map<string, { m: import("../whatsapp").WhatsAppMesaji; z: number }>();
  let durdu = false;
  let dinle: Unsubscribe | null = null;
  const yay = () => {
    const alt = sinir.toMillis();
    cb([...harita.values()].filter((x) => x.z >= alt).map((x) => x.m).sort((a, b) => b.zaman.localeCompare(a.zaman)));
  };
  const al = (id: string, v: DocumentData) => {
    try {
      const z = v.z instanceof Timestamp ? v.z.toMillis() : 0;
      harita.set(id, { m: JSON.parse(v.j), z });
      return z;
    } catch {
      return 0;
    }
  };
  void (async () => {
    let son = sinir.toMillis();
    const o = await getDocsFromCache(query(col, where("z", ">=", sinir))).catch(() => null);
    for (const d of o?.docs ?? []) son = Math.max(son, al(d.id, d.data()));
    if (durdu) return;
    yay();
    const kapsam = harita.size ? waKapsam() : Infinity;
    // Kapsamı bilinmeyen önbelleğe güvenilmez: pencere baştan okunur (bir kez).
    if (kapsam === Infinity) son = sinir.toMillis();
    let bosluk = kapsam === Infinity || kapsam <= sinir.toMillis();
    const bitti = () => {
      if (!bosluk) return;
      try {
        localStorage.setItem(WA_KAPSAM, String(Math.min(sinir.toMillis(), kapsam)));
      } catch {
        /* kapalı: sonraki açılışta yeniden okunur */
      }
      tamam?.(true);
    };
    let sunucu = false;
    if (!bosluk)
      void getDocs(query(col, where("z", ">=", sinir), where("z", "<", Timestamp.fromMillis(kapsam))))
        .then((eski) => {
          if (durdu || eski.metadata.fromCache) return;
          okumaSay("whatsappMesajlari", eski.size);
          for (const d of eski.docs) al(d.id, d.data());
          bosluk = true;
          yay();
          if (sunucu) bitti();
        })
        .catch(() => tamam?.(false));
    dinle = onSnapshot(
      query(col, where("z", ">", Timestamp.fromMillis(son))),
      { includeMetadataChanges: true },
      (snap) => {
        if (!snap.metadata.fromCache) okumaSay("whatsappMesajlari", snap.docChanges().length);
        for (const c of snap.docChanges()) {
          if (c.type === "removed") harita.delete(c.doc.id);
          else al(c.doc.id, c.doc.data());
        }
        yay();
        if (!snap.metadata.fromCache && !sunucu) {
          sunucu = true;
          bitti();
        }
      },
      () => {
        yay();
        tamam?.(false);
      },
    );
  })();
  return () => {
    durdu = true;
    dinle?.();
  };
};

/* Botun durumu (nabız, gördüğü gruplar): yalnız WhatsApp sayfası ya da ayarı açıkken. */
export const waDurumDinle = (cb: (d: import("../whatsapp").WaDurum | null) => void): (() => void) =>
  onSnapshot(
    doc(db, "ayar", "whatsappDurum"),
    (s) => {
      if (!s.metadata.fromCache) okumaSay("ayar", 1);
      try {
        cb(s.exists() ? (JSON.parse(s.data().j) as import("../whatsapp").WaDurum) : null);
      } catch {
        cb(null);
      }
    },
    () => cb(null),
  );

export const waAyarGetir = async (): Promise<import("../whatsapp").WaAyar | null> => {
  const s = await getDoc(doc(db, "ayar", "whatsapp")).catch(() => null);
  return s?.exists() ? (s.data() as import("../whatsapp").WaAyar) : null;
};
/* Yalnız tam yönetici (kural). */
export const waAyarKaydet = (a: Partial<import("../whatsapp").WaAyar>) => setDoc(doc(db, "ayar", "whatsapp"), a, { merge: true });

/*
 * Bot hesabı: kişi kaydı olmayan ayrı Firebase hesabı (kural genel izinleri ona vermiyor). İkinci oturumla
 * açılır (tam yöneticinin oturumu bozulmasın); şifre bir kez gösterilir, kayda girmez. Yeniden oluşturmak
 * eskisini geçersiz kılar (kural kimliğe bakıyor).
 */
export const waBotHesabiOlustur = async (): Promise<{ eposta: string; sifre: string }> => {
  const ia = ikinciAuth();
  const rastgele = [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const eposta = `whatsapp-bot-${rastgele}@bot.plannersflow.net`;
  const sifre = rastgeleSifre();
  try {
    const u = await createUserWithEmailAndPassword(ia, eposta, sifre);
    await waAyarKaydet({ botUid: u.user.uid });
    return { eposta, sifre };
  } finally {
    await signOut(ia).catch(() => {});
  }
};
