import { birimAdi, gorevAdi, muhabirEkraniMi } from "../yapi";
import {
  Palette,
  Bell,
  BookOpen,
  CircleUser,
  FlaskConical,
  Info,
  Presentation,
  LogIn,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Settings,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBildirimSesi } from "./Ses";
import { bildirimleriOku } from "../eylemler";
import { useDil } from "../dil";
import { GERCEK, YALNIZ_DEMO, demoyuAc, girisiAc } from "../kip";
import { oturumdanCik } from "../oturum";
import { SISTEM, useVeri, type Kisi } from "../veri";
import { UstKisayollar } from "../ekranlar/ortam/Kisayollar";
import { UstSekmeler } from "../ekranlar/ortam/Sekmeler";
import { bildirimAni, masaBirimi, sadeEkranMi, yonetimdeMi } from "../yetki";
import { katmanBaglantisi, useGeriKapatir, type BolmeAramasi } from "../yol";
import DilSecici from "./DilSecici";
import { KonuMetni, useHareketKonusu, useHareketMetni } from "./Hareket";
import { KomutPaleti } from "./KomutPaleti";
import { Avatar, Bos } from "./Parcalar";
import Logo from "./Logo";
import { useYeniTasarim, yeniTasarimKaydet } from "../tasarimSecimi";
import { useYeniSurum, yeniSurumuYukle } from "../surum";

/**
 * Üst çubuk: tek ince satır. Sayfanın üstünde başka satır yok; sekmeler,
 * kısayollar ve genel işler burada, kullanılır alan sayfaya kalıyor.
 *
 * Sıra: menü düğmesi, (menü gizliyken) logo, sekmeler ve "+", kısayollar,
 * prototip etiketi, arama, dil, bildirimler, kullanıcı. Arama büyük bir
 * kutu değil, pencere (Ctrl/⌘+K, "/"): yalnız kişinin görebildiği
 * kayıtlarda geziyor. Bildirimler hareket kaydından süzülüyor
 * (yetki.ts → bildirimAni); zil açılınca okundu sayılıyor.
 */
/*
 * Menü düğmesi masaüstünde sol menüyü gizleyip gösteriyor, tablette
 * çekmeceyi açıyor; etiketi o an ne yapacağını söylüyor.
 */
export default function UstCubuk({
  ben,
  onMenu,
  masaustu,
  menuGorunur,
}: {
  ben: Kisi;
  onMenu: () => void;
  masaustu: boolean;
  menuGorunur: boolean;
}) {
  const { t, ad } = useDil();
  const v = useVeri();
  const yeniTasarim = useYeniTasarim();
  const [acik, setAcik] = useState<"" | "bildirim" | "kullanici" | "prototip">(
    "",
  );
  const [palet, setPalet] = useState(false);
  const kap = useRef<HTMLDivElement>(null);
  const araDugmesi = useRef<HTMLButtonElement>(null);
  const yeniSurum = useYeniSurum();
  const metni = useHareketMetni();
  const konusu = useHareketKonusu();
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);

  useEffect(() => {
    const kapat = (e: MouseEvent) => {
      // Telefonda perdeye basış perdenin kendi işi (alttaki öğeye geçmesin).
      if ((e.target as Element).closest?.(".ust-perde")) return;
      if (kap.current && !kap.current.contains(e.target as Node)) setAcik("");
    };
    const tus = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAcik("");
      // Tuşun yeri (code): Arapça klavyede de çalışsın. "/" yazı alanında ve açık pencere varken yazının kendisi.
      const yazi = (e.target as HTMLElement | null)?.closest?.(
        "input, textarea, select, [contenteditable]",
      );
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyK") {
        e.preventDefault();
        setPalet(true);
      } else if (
        e.code === "Slash" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !yazi &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        setPalet(true);
      }
    };
    // Workspace bölmesine (iframe) basmak bu belgeye tıklama göndermiyor; pencere odağı kaybedince de kapansın.
    const odakGitti = () => setAcik("");
    // Bölmenin içindeki Ctrl+K üst pencereye ulaşmıyor; bölme mesajla bildiriyor (yol.ts).
    const mesaj = (e: MessageEvent<BolmeAramasi>) =>
      e.origin === location.origin &&
      e.data?.tur === "trt-bolme-ara" &&
      setPalet(true);
    document.addEventListener("mousedown", kapat);
    document.addEventListener("keydown", tus);
    window.addEventListener("blur", odakGitti);
    window.addEventListener("message", mesaj);
    return () => {
      document.removeEventListener("mousedown", kapat);
      document.removeEventListener("keydown", tus);
      window.removeEventListener("blur", odakGitti);
      window.removeEventListener("message", mesaj);
    };
  }, []);

  // Mesai kuralında ilk vardiyaya düşen bildirim, kayıt değişmese de vardiya başlarken görünsün.
  const [, setDakika] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setDakika((x) => x + 1), 60_000);
    return () => clearInterval(i);
  }, []);
  const sonBakis = v.okundu[ben.id] ?? "";
  /*
   * Görünme anı (yetki.ts → bildirimAni): mesai kuralında ilk vardiyaya düşen bildirim vardiya
   * başlarken görünür ve okunmamış sayılır; vardiyadan önce zile bakılmış olsa da.
   */
  /*
   * Kişiden kişiye mesajın hareketi yok (maliyet: hareketleri herkes okuyor); zile gelen mesajın
   * kendisinden, hareket biçiminde katılır (metin ve bağlantı Hareket.tsx'in "dogrudanMesaj"ından).
   */
  const gelenMesajlar = (v.dogrudanMesajlar ?? [])
    .filter((m) => m.kime === ben.id)
    .map((m) => ({ h: { id: `dm-${m.id}`, zaman: m.zaman, kisiId: m.kisiId, tip: "dogrudanMesaj" as const, veri: { kime: ben.id } }, an: m.zaman }));
  const bildirimler = [
    // İlk sürümün yazdığı mesaj hareketleri ikinci kez çıkmasın.
    ...v.hareketler.filter((h) => h.tip !== "dogrudanMesaj").map((h) => ({ h, an: bildirimAni(ben, h, v) })).filter((x): x is { h: (typeof v.hareketler)[number]; an: string } => x.an !== null),
    ...gelenMesajlar,
  ]
    .sort((a, b) => b.an.localeCompare(a.an))
    .slice(0, 25);
  const okunmamis = bildirimler.filter((x) => x.an > sonBakis).length;
  useBildirimSesi(okunmamis);

  const ac = (n: typeof acik) => {
    setAcik(acik === n ? "" : n);
    if (n === "bildirim" && acik !== n && okunmamis) bildirimleriOku(ben);
  };
  /*
   * Telefonda zil, avatar ve prototip panelleri geri tuşuyla kapanır;
   * dışarı ilk dokunuş yalnız kapatır (saydam perde): alttaki bağlantıyı da
   * çalıştırıyordu. Paneldeki bağlantı önce paneli kapatır, sonra gider.
   */
  const telefon = typeof matchMedia !== "undefined" && matchMedia("(max-width: 760px)").matches;
  useGeriKapatir(!!acik && telefon, () => setAcik(""));
  /*
   * Bildirimler açıkken yalnız panel kayar (kullanıcı: panelin dışında kaydırınca arkadaki
   * sayfa kayıyordu). Dışarıdaki tekerlek ve dokunma kaydırması yutulur; panelin kendi
   * kaydırması ucuna gelince sayfaya geçmesin diye CSS'te overscroll-behavior: contain.
   */
  const bildirimPaneli = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (acik !== "bildirim") return;
    const yut = (e: Event) => {
      if (!bildirimPaneli.current?.contains(e.target as Node)) e.preventDefault();
    };
    document.addEventListener("wheel", yut, { passive: false });
    document.addEventListener("touchmove", yut, { passive: false });
    return () => {
      document.removeEventListener("wheel", yut);
      document.removeEventListener("touchmove", yut);
    };
  }, [acik]);
  const araAdi = t("araTus", { tus: mac ? "⌘K" : "Ctrl K" });
  // Pencere odağı açanın üstüne bırakıyor; açan yoksa (kısayol tuşu, seçimle gezinme) odak boşta kalmasın.
  const paletiKapat = () => {
    setPalet(false);
    requestAnimationFrame(() => {
      const a = document.activeElement;
      if (!a || a === document.body) araDugmesi.current?.focus();
    });
  };

  return (
    <header className="ust" ref={kap} onClick={(e) => telefon && acik && katmanBaglantisi(e, () => setAcik(""))}>
      {telefon && acik && createPortal(<div className="ust-perde" onClick={() => setAcik("")} aria-hidden="true" />, document.body)}
      <button
        className="ikon-dugme menu-dugme"
        onClick={onMenu}
        aria-label={
          masaustu
            ? t(menuGorunur ? "menuyuGizle" : "menuyuGoster")
            : t("menuAc")
        }
        title={
          masaustu ? t(menuGorunur ? "menuyuGizle" : "menuyuGoster") : undefined
        }
        aria-expanded={menuGorunur}
        aria-controls="ana-menu"
      >
        <Menu size={18} />
      </button>
      <a
        className="marka marka-mobil"
        href="#/"
        aria-label={t("uygulama")}
       
      >
        <Logo />
      </a>
      {/* Kurum yöneticisinde workspace ve plan kısayolları yok (kullanıcı: işleyişe girmez; salonun Planlar'ıyla tekrardı). */}
      {!(yeniTasarim && yonetimdeMi(ben)) && <UstSekmeler ben={ben} />}
      {/* Muhabirin kısayolları menüsünün aynısıydı (işleri az): çubukta yalnız sayfanın adı. Masada da (menüsü kendi işi, planlar salt okunur). */}
      {!muhabirEkraniMi(ben) && !sadeEkranMi(ben) && !masaBirimi(ben) && !(yeniTasarim && yonetimdeMi(ben)) && <UstKisayollar ben={ben} />}
      {/*
       * Prototip uyarısı demonun her sayfasında görünmeli (örnek veri gerçek
       * kurum verisi sanılmasın, kalıcılığın sınırı söylensin); bir satır
       * kaplamasın diye çubukta etiket, tam cümle ipucunda ve basınca.
       * Gerçek kipte kayıt gerçek, etiket yok.
       */}
      {yeniTasarim && <UstSaat />}
      {!GERCEK && (
        <div className="acilir-kap">
          <button
            type="button"
            className="prototip"
            data-prototip
            onClick={() => ac("prototip")}
            aria-expanded={acik === "prototip"}
            title={t("demoSerit")}
          >
            <FlaskConical size={14} aria-hidden="true" />
            <span className="prototip-yazi">{t("prototip")}</span>
            <span className="gizli-metin">{t("demoSerit")}</span>
          </button>
          {acik === "prototip" && (
            <div className="acilir prototip-notu" role="note">
              <FlaskConical size={16} /> {t("demoSerit")}
            </div>
          )}
        </div>
      )}
      {/* Gerçek kipte demoya geçiş; oturum kapanmıyor, tanıtımdaki "Giriş" geri getiriyor. */}
      {GERCEK && (
        <button type="button" className="prototip" onClick={demoyuAc} title={t("demoyuDene")} aria-label={t("demoyuDene")} data-demoya-gec>
          <FlaskConical size={14} aria-hidden="true" />
          <span className="prototip-yazi">{t("demo")}</span>
        </button>
      )}
      {yeniSurum && (
        <button type="button" className="yeni-surum" onClick={yeniSurumuYukle} title={t("yeniSurumYenile")} aria-label={t("yeniSurumYenile")} data-yeni-surum>
          <RefreshCw size={14} aria-hidden="true" />
          <span className="yeni-surum-yazi">{t("yeniSurum")}</span>
        </button>
      )}
      <button
        ref={araDugmesi}
        className="ikon-dugme"
        data-ara
        onClick={() => setPalet(true)}
        aria-label={araAdi}
        title={araAdi}
      >
        <Search size={18} />
      </button>
      <span className="ust-dil">
        <DilSecici kompakt />
      </span>
      <div className="acilir-kap">
        <button
          className="ikon-dugme"
          onClick={() => ac("bildirim")}
          aria-label={t("bildirimler")}
          title={t("bildirimler")}
          aria-expanded={acik === "bildirim"}
        >
          <Bell size={18} />
          {okunmamis > 0 && <span className="rozet-say">{okunmamis}</span>}
        </button>
        {acik === "bildirim" && (
          <div className="acilir" ref={bildirimPaneli} data-bildirim-paneli>
            <h4>
              {t("bildirimler")}
              <button onClick={() => setAcik("")} aria-label={t("kapat")}>
                <X size={14} />
              </button>
            </h4>
            {bildirimler.length === 0 ? (
              <Bos kucuk metin={t("bildirimYok")} />
            ) : (
              bildirimler.map(({ h, an }) => {
                const m = metni(h, v);
                const k = konusu(h, v);
                return (
                  <a
                    key={h.id}
                    className={`acilir-satir ${an > sonBakis ? "yeni" : ""}`}
                    data-bildirim={h.id}
                    href={k?.href ?? "#/"}
                    onClick={() => setAcik("")}
                  >
                    {h.kisiId === SISTEM && !m.kisi ? (
                      <span className="avatar kucuk avatar-fazla" aria-hidden="true">
                        <Bell size={13} />
                      </span>
                    ) : (
                      <Avatar kisi={m.kisi} boy="kucuk" />
                    )}
                    <div>
                      {m.once}
                      {/* Sistemin yazdığı (rapor, sonuç hatırlatması) kişisiz: sona "?" düşmesin. */}
                      {(m.kisi || h.kisiId !== SISTEM) && <b>{m.kisi ? ad(m.kisi) : "?"}</b>}
                      {m.sonra}
                      {k && (
                        <small>
                          <KonuMetni k={k} />
                        </small>
                      )}
                    </div>
                  </a>
                );
              })
            )}
          </div>
        )}
      </div>
      <div className="acilir-kap">
        {/* Yalnız avatar: ad, birim ve görev menünün başında (masaüstünde sol menüde de yazıyor). */}
        <button
          className="kullanici"
          onClick={() => ac("kullanici")}
          aria-expanded={acik === "kullanici"}
          aria-label={t("kullaniciMenusu")}
          title={ad(ben)}
        >
          <Avatar kisi={ben} durum />
        </button>
        {acik === "kullanici" && (
          <div className="acilir">
            <div className="kullanici-bas">
              <b>{ad(ben)}</b>
              <small>
                {birimAdi(ben.birim)} · {gorevAdi(ben.gorev)}
              </small>
            </div>
            <a
              className="acilir-satir"
              href="#/profil"
              onClick={() => setAcik("")}
            >
              <CircleUser size={16} /> {t("profilim")}
            </a>
            {/* Eski tasarıma dönüş yalnız Ayarlar'da (kullanıcı: menüde arka kapı gibi duruyordu); eskideki yeniye buradan döner. */}
            {!yeniTasarim && (
              <button
                className="acilir-satir"
                onClick={() => {
                  setAcik("");
                  yeniTasarimKaydet(true);
                }}
                data-tasarim-gecis
              >
                <Palette size={16} /> {t("yeniTasarimiAc")}
              </button>
            )}
            <a
              className="acilir-satir"
              href="#/ayarlar"
              onClick={() => setAcik("")}
            >
              <Settings size={16} /> {t("mAyarlar")}
            </a>
            {GERCEK && (
              <a
                className="acilir-satir"
                href="#/plan"
                onClick={() => setAcik("")}
              >
                <BookOpen size={16} /> {t("mProjePlani")}
              </a>
            )}
            {!GERCEK && (
              <a className="acilir-satir" href="#/egitim" onClick={() => setAcik("")} data-menu-egitim>
                <Presentation size={16} /> {t("egBaslik")}
              </a>
            )}
            <a className="acilir-satir" href="#/tanitim" onClick={() => setAcik("")} data-menu-tanitim>
              <Info size={16} /> {t("tanitimSayfasi")}
            </a>
            {GERCEK ? (
              <button className="acilir-satir" onClick={demoyuAc} data-menu-demo>
                <FlaskConical size={16} /> {t("demoyuDene")}
              </button>
            ) : YALNIZ_DEMO ? null : (
              <button className="acilir-satir" onClick={girisiAc} data-menu-giris>
                <LogIn size={16} className="yon" /> {t("ggBaslik")}
              </button>
            )}
            <button
              className="acilir-satir"
              onClick={() => {
                setAcik("");
                oturumdanCik();
              }}
              data-cikis
            >
              <LogOut size={16} className="yon" />{" "}
              {t(GERCEK ? "cikisYap" : "kisiDegistir")}
            </button>
          </div>
        )}
      </div>
      {palet && <KomutPaleti ben={ben} kapat={paletiKapat} />}
    </header>
  );
}

/*
 * Yeni tasarımda üst çubukta saat (kimlik: "zaman görünürdür"): GMT ve İstanbul,
 * tek genişlikli yazıyla. Yayın akışı GMT'yle konuşuyor, ekip İstanbul'da.
 */
function UstSaat() {
  const { t } = useDil();
  const [an, setAn] = useState(() => new Date());
  useEffect(() => {
    const z = window.setInterval(() => setAn(new Date()), 15000);
    return () => window.clearInterval(z);
  }, []);
  const saat = (tz: string) => an.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz });
  return (
    <span className="ust-saat" data-ust-saat>
      <span>
        <small>{t("ustSaatGmt")}</small> {saat("UTC")}
      </span>
      <span>
        <small>{t("ustSaatIst")}</small> {saat("Europe/Istanbul")}
      </span>
    </span>
  );
}
