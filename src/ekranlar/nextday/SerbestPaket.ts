import { Extension } from "@tiptap/core";
import { Plugin, PluginKey, type EditorState } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Node as PmNode } from "@tiptap/pm/model";
import { adimAdi } from "../../akis";
import { PAKET_DURUM_ADI, TBC } from "../../etiketler";
import { paketKaydet, serbestBaslikBagla } from "../../eylemler";
import { arSade } from "../../planAktar";
import { bagOku, paketAcik, paketYazisi, sehirKodu, yerAyir } from "../../serbestBag";
import { getir, kisiBul, paketBul, type Kisi, type NextDayPlan, type Sehir } from "../../veri";
import { TANIMA, tanimaBlogu } from "../serbest/Cekirdek";
import type { Anahtar } from "../../dil";

/**
 * Next Day serbest belgesinde PKG satırı (3. aşama; kullanıcı: paketlerin yeri yeşil zeminli kalsın ama
 * dışarıya kapalı kutu olmasın; tanınan PKG "öneri" olarak bekler, tek tıkla kesinleşir).
 *
 * - Bağlı satır ("p:<paket>"): yeşil zemin, sonunda paketin aşaması ve paketi açma bağlantısı. Satır metin:
 *   değerlendirmedeki paketin yeri, strapı ve muhabiri satırdan düzenlenir (serbestBag.ts).
 * - Tanınan ama bağsız PKG satırı: kesik çizgili zemin, sonunda ✓. Basınca paket TASLAK olarak açılır
 *   (görevlendirme postası, bildirim ve masraf plan onayından sonra; kendiliğinden açılmaz çünkü satır
 *   yanlış tanınmış olabilir). Başlığı imlecin üstündeki başlık, gelişmesi muhabir satırından önceki
 *   gelişme (Next Day'in başlık modülü: gelişmenin altındaki PKG).
 */

export const PKG_YENILE = "pkgYenile";
const ANAHTAR = new PluginKey("sbPaket");

export interface PaketYazilari {
  t: (k: Anahtar) => string;
  /** ✓ basıldı: satırın başındaki konum. */
  onayla: (pos: number) => void;
  /** Bağlı PKG satırı (Next Day "p:", Weekly "kp:"): kaydı, kilidi, rozeti ve bağlantısı; değilse null. */
  bagli: (bag: string) => { id: string; kilitli: boolean; rozet?: string; href?: string } | null;
  /** Kayıtlı metinler (Next Day gelişme, Weekly kalem): aynı metinli satır öneri değil. */
  kayitli: () => Set<string>;
}

/* Next Day'in bağlı PKG satırı: paketin aşaması (üretimde adım, yoksa durum) ve paket sayfası. */
export const planPaketBagi = (t: (k: Anahtar) => string) => (bag: string) => {
  const b = bagOku(bag);
  const p = b?.tur === "p" ? paketBul(getir(), b.id) : undefined;
  if (!p) return null;
  return { id: p.id, kilitli: !paketAcik(p), rozet: p.durum === "uretimde" && p.adim ? adimAdi(p.adim, p) : t(PAKET_DURUM_ADI[p.durum]), href: `#/paketler/${p.id}` };
};

const susle = (st: EditorState, y: PaketYazilari): DecorationSet => {
  const tanimlar = TANIMA.getState(st)?.tanimlar ?? [];
  const deco: Decoration[] = [];
  // Kayıtta aynı metinli gelişmesi olan satır PKG önerisi değil (başlıksız takip "القاهرة / kısa metin" gibi):
  // ✓ yanlışlıkla paket açmasın.
  const gelismeMetinleri = y.kayitli();
  st.doc.forEach((n, pos, i) => {
    if (n.type.name !== "paragraph") return;
    const bagMetni = n.attrs.bag ? String(n.attrs.bag) : "";
    const son = pos + n.nodeSize - 1;
    const p = bagMetni ? y.bagli(bagMetni) : null;
    if (p) {
      deco.push(Decoration.node(pos, pos + n.nodeSize, { class: "sb-pkg-satir", "data-sb-pkg": p.id, ...(p.kilitli && { "data-sb-pkg-kilitli": "" }) }));
      if (p.rozet || p.href)
        deco.push(
          Decoration.widget(
            son,
            () => {
              const s = document.createElement("span");
              s.className = "sb-pkg-uc";
              s.contentEditable = "false";
              if (p.rozet) {
                const r = document.createElement("span");
                r.className = "rozet";
                r.textContent = p.rozet;
                s.append(r);
              }
              if (p.href) {
                const a = document.createElement("a");
                a.className = "sb-pkg-ac";
                a.href = p.href;
                a.title = y.t("sbPaketiAc");
                a.setAttribute("aria-label", y.t("sbPaketiAc"));
                a.textContent = "↗";
                a.setAttribute("data-sb-pkg-ac", p.id);
                s.append(a);
              }
              return s;
            },
            { side: 1, key: `pkg-${p.id}-${p.rozet ?? ""}`, ignoreSelection: true },
          ),
        );
      return;
    }
    const bag = bagOku(n.attrs.bag) ?? (bagMetni ? bagMetni : null);
    if (bag || tanimlar[i]?.tur !== "pkg" || !n.textContent.trim()) return;
    if (gelismeMetinleri.has(arSade(yerAyir(n.textContent).metin))) return;
    deco.push(Decoration.node(pos, pos + n.nodeSize, { class: "sb-pkg-oneri", "data-sb-pkg-oneri": "" }));
    deco.push(
      Decoration.widget(
        son,
        (view, getPos) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "sb-pkg-onayla";
          b.contentEditable = "false";
          b.textContent = "✓";
          b.title = y.t("sbPkgOnayla");
          b.setAttribute("aria-label", y.t("sbPkgOnayla"));
          b.setAttribute("data-sb-pkg-onayla", "");
          // Düğmeye basmak imleci taşımasın (mousedown); konum basıldığı anda (satır üstte değişmiş olabilir).
          b.addEventListener("mousedown", (e) => e.preventDefault());
          b.addEventListener("click", () => {
            const p = getPos();
            if (p !== undefined && view.editable) y.onayla(p);
          });
          return b;
        },
        { side: 1, key: `oneri-${pos}-${n.textContent.length}`, ignoreSelection: true },
      ),
    );
  });
  return DecorationSet.create(st.doc, deco);
};

export const PaketSatiri = (yazi: { current: PaketYazilari }) => {
  // Süsleme durum tam kurulduktan sonra (tanıma eklentisinin bu işlemdeki sonucu hazır): eklentilerin işlenme
  // sırasına bağlı kalmasın. Aynı belge, tanıma ve kayıt sürümü için önbellekten.
  let onbellek: { doc: unknown; tanima: unknown; surum: number; deco: DecorationSet } | null = null;
  let surum = 0;
  return Extension.create({
    name: "sbPaket",
    addProseMirrorPlugins() {
      return [
        new Plugin({
          key: ANAHTAR,
          state: {
            init: () => 0,
            // Kayıt değişince (PKG_YENILE) rozet tazelenir.
            apply: (tr, eski: number) => (tr.getMeta(PKG_YENILE) ? ++surum : eski),
          },
          props: {
            decorations: (st) => {
              const tanima = TANIMA.getState(st);
              const s = ANAHTAR.getState(st) as number;
              if (onbellek && onbellek.doc === st.doc && onbellek.tanima === tanima && onbellek.surum === s) return onbellek.deco;
              const deco = susle(st, yazi.current);
              onbellek = { doc: st.doc, tanima, surum: s, deco };
              return deco;
            },
          },
        }),
      ];
    },
  });
};

/*
 * ✓: tanınan satırdan TASLAK paket. Başlık imlecin üstündeki başlıktan (bağlıysa onun plan başlığı, değilse
 * adından; yoksa havuzdan), gelişme aynı başlıkta, araya muhabir satırı girmeden üstteki gelişme. Yer bir
 * şehirse şehir, değilse elle yer; muhabir tanınan ad (TBC işareti de). Döner: paketin kimliği.
 */
export const satirdanPaket = (ben: Kisi, plan: NextDayPlan, doc: PmNode, tanimlar: { tur: string | null; kisiIdleri?: string[] }[], i: number): string | null => {
  const n = doc.child(i);
  const y = paketYazisi(tanimaBlogu(n).metin);
  if (!y.strap) return null;
  let pbId: string | undefined;
  let gelismeId: string | undefined;
  let muhabirGecti = false;
  for (let j = i - 1; j >= 0; j--) {
    const x = doc.child(j);
    const bag = bagOku(x.attrs.bag);
    const tur = tanimlar[j]?.tur;
    if (x.type.name === "heading" && x.attrs.level !== 3) break;
    if (bag?.tur === "b" || tur === "baslik") {
      pbId = bag?.tur === "b" ? bag.pbId : (serbestBaslikBagla(ben, plan.id, x.textContent) ?? undefined);
      break;
    }
    if (bag?.tur === "m" || tur === "muhabir") muhabirGecti = true;
    if (!gelismeId && !muhabirGecti && bag?.tur === "g") gelismeId = bag.id;
  }
  const d = getir();
  const t = tanimlar[i];
  const muhabirId = y.muhabir && y.muhabir !== TBC ? t?.kisiIdleri?.[0] : undefined;
  const sehir = (y.yer && sehirKodu(d, y.yer)) || (kisiBul(d, muhabirId)?.sehir as Sehir | undefined) || "istanbul";
  return paketKaydet(ben, {
    planId: plan.id,
    planBaslikId: pbId,
    baslik: y.strap,
    sehir,
    yer: y.yer && !sehirKodu(d, y.yer) ? y.yer : undefined,
    muhabirId,
    muhabirTbc: y.muhabir === TBC,
    yapimTbc: !!y.yapimTbc,
    aciklama: "",
    tur: "haber",
    sahaGerekli: false,
    bicim: "pkg",
    ...(pbId && gelismeId && { gelismeId }),
  });
};
