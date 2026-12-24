import { ciktiDili } from "../../ornekDili";
import { ArrowLeft, Check, ChevronDown, ChevronUp, Loader2, Lock, MailCheck, Pencil, Send } from "lucide-react";
import { YzDuzelt } from "../../bilesenler/YzDuzelt";
import { useState } from "react";
import { Bos, Icerik, Kart, Rozet, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { ciktiTarihi, saatYaz, tarihYaz, useDil } from "../../dil";
import { oneriProgramiSec, takdirBildirildi } from "../../eylemler";
import { GERCEK } from "../../kip";
import { postaGonder } from "../../posta-kapi";
import { muhabirAdresleri } from "../../muhabirIletisim";
import { useGrupAdresi } from "../posta/grupAdresi";
import { ekonomiCcEksik, postaGovdesi, postaProgrami, takdirAdresi, takdirEpostasi, takdirPaketleri, type GorevPostasiTuru, type TakdirEpostasi } from "../../takdir";
import { getir, kisiBul, oneriBul, paketBul, useVeri, type Durum, type Kisi, type NextDayPlan } from "../../veri";
import { geriBildirimSablonuDuzenler, yapabilir } from "../../yetki";
import { TakdirFormu } from "../GeriBildirimSablonlari";
import { SayfaBasi } from "../ana/Planlama";

/*
 * Takdir bildirimi sayfası (`#/nextday/:id/takdir`): plan onaylanınca açılıyor
 * (kullanıcı: kendiliğinden gitmesin, teker teker işaretleyip göndereyim).
 * Kabul edilen her paket bir satır, ayrı posta; gönderilmiş olan işaretli
 * gelmez, "gönderildi" yazar. Gönderim kişinin kendi EWS kimliğiyle kapıdan
 * (posta/gonder; grup adresi CC'ye kapıda ekleniyor). Demoda kapıya gidilmez,
 * yalnız işaretlenir.
 */
export default function TakdirBildirimi({ ben, plan }: { ben: Kisi; plan: NextDayPlan }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const satirlar: TakdirSatiri[] = takdirPaketleri(v, plan.id).map((p) => ({
    id: p.id,
    baslik: p.baslik,
    muhabirId: p.muhabirId,
    gitti: p.takdirBildirimi,
    eposta: (d, k) => takdirEpostasi(d, paketBul(d, p.id) ?? p, k),
    isaretle: (k, e) => takdirBildirildi(k, p.id, e),
    // Program paketi, program belli değil: postada program sorulur (CC adresleri program başına).
    ...(p.tur === "program" && p.oneriId && !postaProgrami(oneriBul(v, p.oneriId), p) && (v.programlar ?? []).length
      ? { programSec: (b: Kisi, id: string) => oneriProgramiSec(b, p.oneriId!, id) }
      : {}),
  }));
  return (
    <>
      <a className="geri-bag" href={`#/nextday/${plan.id}`} data-takdir-plana>
        <ArrowLeft size={14} className="yon" /> {t("tkPlanaDon")}
      </a>
      <SayfaBasi ikon={<MailCheck size={26} />} baslik={`${t("tkBaslik")} · ${tarihYaz(plan.tarih, dil)}`} />
      <Kart baslik={ciktiTarihi(plan.tarih, ciktiDili())} ikon={<Send size={18} />}>
        <TakdirListesi ben={ben} satirlar={satirlar} yetkili={yapabilir(ben, "planDuzenle")} />
      </Kart>
    </>
  );
}

/** Postası gönderilecek bir iş: Next Day'in paketi ya da Weekly'nin kabul edilen kalemi. */
export interface TakdirSatiri {
  id: string;
  baslik: string;
  muhabirId?: string;
  gitti?: { zaman: string };
  /** Gönderim anında en taze kayıttan kuruluyor. */
  eposta: (d: Durum, gonderen: Kisi) => TakdirEpostasi;
  isaretle: (ben: Kisi, e?: TakdirEpostasi) => boolean;
  /** Masa program, program belli değil: postanın CC'si ve metni için program sorulur (seçim öneriye yazılır). */
  programSec?: (ben: Kisi, programId: string) => boolean;
}

/*
 * İşaretlenip tek tek gönderilen posta listesi (Next Day'in sayfası, Weekly'nin
 * "Kabul edilen paketler" penceresi). Her satır ayrı posta; gönderilmiş olan
 * işaretli gelmez, "gönderildi" yazar; adresi olmayan seçilemez.
 */
// `sablonTuru`: "Şablonu düzenle"nin açtığı şablon (Stok sekmesinde stok görevlendirmesi).
export function TakdirListesi({ ben, satirlar, yetkili, sablonTuru = "takdir", onizle }: { ben: Kisi; satirlar: TakdirSatiri[]; yetkili: boolean; sablonTuru?: GorevPostasiTuru; /** Önizlemesi açık başlayan satır. */ onizle?: string }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const adresi = (muhabirId?: string) => takdirAdresi(kisiBul(v, muhabirId));
  const [secili, setSecili] = useState<Set<string>>(() => new Set(satirlar.filter((p) => !p.gitti && adresi(p.muhabirId)).map((p) => p.id)));
  const [acik, setAcik] = useState<string | null>(onizle ?? null);
  const [mesgul, setMesgul] = useState(false);
  // Şablon gönderdiği ekranda düzenlenir (kullanıcı: Ayarlar'a gitmeden, varsayılanın üstüne);
  // önizleme ve gönderim kayıttan okuduğu için kaydedilen hemen geçerli.
  const [sablon, setSablon] = useState(false);
  const grup = useGrupAdresi();
  /*
   * Postanın elle düzeltilmiş konu ve metni (kullanıcı: görevlendirmede şablondan gelen metin
   * o postaya özel değişebilsin). Yalnız bu postaya; şablon değişmez. Gönderim ve izin metni bunu alır.
   */
  const [elle, setElle] = useState<Record<string, { konu: string; metin: string }>>({});
  const postasi = (p: TakdirSatiri, d: Durum): TakdirEpostasi => ({ ...p.eposta(d, ben), ...elle[p.id] });
  const secilebilir = satirlar.filter((p) => adresi(p.muhabirId));
  const gidecek = satirlar.filter((p) => secili.has(p.id) && adresi(p.muhabirId));

  const degistir = (id: string) =>
    setSecili((s) => {
      const y = new Set(s);
      if (!y.delete(id)) y.add(id);
      return y;
    });
  const hepsi = gidecek.length === secilebilir.length;
  const muhabirAdi = (id?: string) => {
    const k = kisiBul(v, id);
    return k ? ad(k) : "";
  };

  const gonder = async () => {
    if (!gidecek.length || !confirm(t("tkGonderOnay", { n: String(gidecek.length) }))) return;
    setMesgul(true);
    let tamam = 0;
    const hatalar: string[] = [];
    // Sırayla: her posta ayrı EWS bağlantısı; aynı anda açılınca kapı sınırına takılıyordu.
    for (const p of gidecek) {
      const e = postasi(p, getir());
      if (ekonomiCcEksik(e)) {
        hatalar.push(t("tkEkonomiCcYok"));
        continue;
      }
      const g = postaGovdesi(e);
      const r = GERCEK ? await postaGonder({ kime: e.kime, cc: e.cc, bcc: e.bcc, konu: e.konu, metin: g.metin, ...(g.html && { html: g.html }) }) : { tamam: true as const };
      if (r.tamam) {
        p.isaretle(ben, e);
        tamam++;
      } else hatalar.push(`${muhabirAdi(p.muhabirId)}: ${r.ayrinti ?? r.hata}`);
    }
    setMesgul(false);
    setSecili(new Set());
    setElle({});
    bildir(hatalar.length ? `${t("tkGonderildi", { n: String(tamam) })} · ${t("tkGonderilemedi")} (${hatalar.join("; ")})` : t("tkGonderildi", { n: String(tamam) }));
  };

  if (!satirlar.length) return <Bos kucuk metin={t("tkPaketYok")} />;
  return (
    <>
      {geriBildirimSablonuDuzenler(ben) && (
        <div className="takdir-sablon" data-takdir-sablon-alani>
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setSablon(!sablon)} aria-expanded={sablon} data-takdir-sablon-ac>
            <Pencil size={14} /> {t("postaSablonDuzenle")}
          </button>
          {sablon && <TakdirFormu ben={ben} tur={sablonTuru} />}
        </div>
      )}
      <ul className="liste takdir-listesi" data-takdir-listesi>
        {satirlar.map((p) => {
          const adres = adresi(p.muhabirId);
          const e = acik === p.id ? postasi(p, v) : null;
          // Gönderilmemiş ve yetkiliyse önizleme yazı alanı; şablondan gelen metin bu postaya özel değişir.
          const duzenlenir = yetkili && !p.gitti && !!adres && !mesgul;
          const yaz = (alan: "konu" | "metin", deger: string) =>
            setElle((x) => {
              const once = x[p.id] ?? { konu: e?.konu ?? "", metin: e?.metin ?? "" };
              return { ...x, [p.id]: { ...once, [alan]: deger } };
            });
          return (
            <li key={p.id} data-takdir-paket={p.id}>
              <label className="takdir-sec">
                <input
                  type="checkbox"
                  checked={secili.has(p.id) && !!adres}
                  disabled={!adres || mesgul || !yetkili}
                  onChange={() => degistir(p.id)}
                  aria-label={p.baslik}
                  data-takdir-secim
                />
              </label>
              <div className="ad">
                <Icerik blok>{p.baslik}</Icerik>
                <small>
                  {muhabirAdi(p.muhabirId)}
                  {adres && <span dir="ltr" data-takdir-kime> · {muhabirAdresleri(kisiBul(v, p.muhabirId)).join(", ")}</span>}
                </small>
                {e && duzenlenir ? (
                  <div className="takdir-onizleme takdir-duzen" data-takdir-onizleme>
                    {p.programSec && (
                      <label className="takdir-program" data-takdir-program>
                        {t("tkProgramSec")}
                        <select value="" onChange={(x) => x.target.value && p.programSec!(ben, x.target.value)}>
                          <option value="">{t("seciniz")}</option>
                          {(v.programlar ?? []).map((pr) => (
                            <option key={pr.id} value={pr.id}>
                              {pr.ad}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <PostaKopyalari e={e} grup={grup} />
                    <input
                      {...icerikAlani}
                      className="girdi takdir-konu"
                      value={e.konu}
                      onChange={(x) => yaz("konu", x.target.value)}
                      aria-label={t("konu")}
                      data-takdir-posta-konu
                    />
                    <textarea
                      {...icerikAlani}
                      className="girdi takdir-metin"
                      rows={Math.min(18, Math.max(6, e.metin.split("\n").length + 1))}
                      value={e.metin}
                      onChange={(x) => yaz("metin", x.target.value)}
                      aria-label={t("postaMetin")}
                      data-takdir-posta-metin
                    />
                    <YzDuzelt metin={e.metin} degistir={(m) => yaz("metin", m)} />
                    <PostaTablosu e={e} />
                    {elle[p.id] && (
                      <div className="takdir-duzen-alt">
                        <Rozet ton="bilgi">{t("tkDuzenlendi")}</Rozet>
                        <button
                          type="button"
                          className="dugme dugme-sade dugme-kucuk"
                          onClick={() =>
                            setElle((x) => {
                              const y = { ...x };
                              delete y[p.id];
                              return y;
                            })
                          }
                          data-takdir-sifirla
                        >
                          {t("tkSablonaDon")}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  e && (
                    <div className="takdir-onizleme" data-takdir-onizleme>
                      <PostaKopyalari e={e} grup={grup} />
                      <Icerik blok className="takdir-konu">{e.konu}</Icerik>
                      <Icerik blok className="takdir-metin">{e.metin}</Icerik>
                      <PostaTablosu e={e} />
                    </div>
                  )
                )}
              </div>
              {p.gitti ? (
                <span data-takdir-gitti>
                  <Rozet ton="iyi">
                    <Check size={12} /> {t("tkGitti")} · {saatYaz(p.gitti.zaman, dil)}
                  </Rozet>
                </span>
              ) : !adres ? (
                <Rozet ton="uyari">{t("tkAdresYok")}</Rozet>
              ) : null}
              <button
                type="button"
                className="dugme dugme-sade dugme-ikon"
                onClick={() => setAcik(acik === p.id ? null : p.id)}
                title={t("tkOnizle")}
                aria-label={t("tkOnizle")}
                aria-expanded={acik === p.id}
                data-takdir-onizle
              >
                {acik === p.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
            </li>
          );
        })}
      </ul>
      {yetkili && (
        <div className="form-alt">
          <button
            type="button"
            className="dugme dugme-ikincil dugme-kucuk"
            disabled={mesgul || !secilebilir.length}
            onClick={() => setSecili(new Set(hepsi ? [] : secilebilir.map((p) => p.id)))}
            data-takdir-hepsi
          >
            {t(hepsi ? "tkHicbiri" : "tkHepsi")}
          </button>
          <button type="button" className="dugme dugme-kucuk" disabled={mesgul || !gidecek.length} onClick={() => void gonder()} data-takdir-gonder>
            {mesgul ? <Loader2 size={14} className="donen" /> : <Send size={14} />} {t("tkGonder", { n: String(gidecek.length) })}
          </button>
        </div>
      )}
    </>
  );
}

/*
 * Önizlemenin başı postanın başlığı gibi (kullanıcı: metnin görüldüğü yerde üstte CC de görünsün; kola ve
 * programa göre değişiyor): Kime, CC her zaman (boşsa —), BCC varsa.
 */
function PostaKopyalari({ e, grup }: { e: TakdirEpostasi; grup: string }) {
  const { t } = useDil();
  // Kapının kendiliğinden eklediği grup (kullanıcı: önizlemede o da görünsün); zaten alıcıysa bir kez.
  const otomatik = grup && !e.kime.includes(grup) && !e.cc.includes(grup) ? grup : "";
  const satir = (ad: string, l: string[], veri: string, oto = "") => (
    <div className="posta-basi-satir" {...{ [veri]: "" }}>
      <span className="alan-etiket">{ad}</span>
      <span dir="ltr">
        {oto && (
          <span className="posta-basi-oto" title={t("postaGrupSabit")} data-takdir-onizleme-grup>
            <Lock size={11} aria-hidden="true" /> {oto}
            {l.length > 0 && ", "}
          </span>
        )}
        {l.length ? l.join(", ") : oto ? "" : "—"}
      </span>
    </div>
  );
  return (
    <div className="posta-basi" data-takdir-kopyalar>
      {satir(t("postaKime"), e.kime, "data-takdir-onizleme-kime")}
      {satir(t("postaCc"), e.cc, "data-takdir-onizleme-cc", otomatik)}
      {e.bcc.length > 0 && satir(t("postaBcc"), e.bcc, "data-takdir-onizleme-bcc")}
    </div>
  );
}

/*
 * Stok görevlendirmesinin gidecek hali (kullanıcı: kurumun postası tablolu ve renkli): metnin altında
 * HTML görünüm; "{tablo}" satırında tablo, yayın yeri, ملاحظة ve حصراً biçimli. Kaçışlı HTML (takdir.ts → postaGovdesi).
 */
function PostaTablosu({ e }: { e: TakdirEpostasi }) {
  if (!e.tablo) return null;
  return <div className="takdir-tablo" data-takdir-tablo dangerouslySetInnerHTML={{ __html: postaGovdesi(e).html ?? "" }} />;
}
