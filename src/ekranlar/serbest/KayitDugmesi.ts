import { Extension } from "@tiptap/core";
import { Plugin, PluginKey, type EditorState } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Anahtar } from "../../dil";
import { TANIMA } from "./Cekirdek";

/**
 * Serbest belgede satırı kayda elle dönüştürme (kullanıcı: serbest düzen çok yere bağlanmaya çalışıyor, stabil
 * değil; bağları elle yapalım, düğmeyle kayda dönüştürsün). Eskiden eşitleyici satırları kendiliğinden kayda
 * bağlıyor, kayıttan geri yazıyordu. Şimdi imlecin bulunduğu satırın sonunda tek düğme: kayıtlı olmayan tanınmış
 * satırda "… olarak kaydet", kayıtlı satır kayıttan ayrıldıysa "Kaydı güncelle". Basmadan hiçbir şey kayda
 * yazılmaz, kayıttan da satıra bir şey yazılmaz. Next Day ve Weekly ortak; ne yapılacağı görünümün `yazilari`nda.
 */
export interface KayitYazilari {
  t: (k: Anahtar) => string;
  /** i. satırın düğmesi: etiketi ve türü; yoksa null (düğme çıkmaz). */
  dugme: (st: EditorState, i: number) => { etiket: Anahtar; tur: string } | null;
  /** Basıldı: satırın başındaki konum. */
  kaydet: (pos: number) => void;
  /** Bağlı satırın kaydı başka yerde silinmiş ya da iptal edilmiş mi (satır üstü çizili; belgeye dokunulmaz). */
  yetim?: (bag: string) => boolean;
  /** Bağlı satırın kaydı öneriden geldiyse önerinin kimliği (satır sonunda 💡). */
  oneri?: (bag: string) => string | undefined;
  /** 💡'ye basıldı: önerinin penceresi. */
  oneriAc?: (oneriId: string) => void;
}

const ANAHTAR = new PluginKey("sbKayit");
export const KAYIT_YENILE = "kayitYenile";

/*
 * Kaydı başka yerde silinen satır (kullanıcı: klasikte sildiğim paket serbestte yazılı kalıyordu): eskiden eşitleyici
 * satırı siliyordu; elle modelde belgeye kendiliğinden dokunulmaz, satır üstü çizili ve soluk görünür, kişi siler.
 */
const yetimler = (st: EditorState, y: KayitYazilari): Decoration[] => {
  if (!y.yetim) return [];
  const l: Decoration[] = [];
  st.doc.forEach((n, pos) => {
    if (n.attrs.bag && y.yetim!(String(n.attrs.bag))) l.push(Decoration.node(pos, pos + n.nodeSize, { class: "sb-kayitsiz", title: y.t("sbKayitsiz"), "data-sb-kayitsiz": "" }));
  });
  return l;
};

/*
 * Öneriden gelen kayda bağlı satırın sonunda öneri simgesi (kullanıcı: plandaki gelişme ya da paketin hangi öneriden
 * geldiğini görmek istiyorum): klasik görünümdeki 💡'nin aynısı, basınca önerinin penceresi. Lucide Lightbulb.
 */
const LAMBA =
  '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>';
const oneriSimgeleri = (st: EditorState, y: KayitYazilari): Decoration[] => {
  if (!y.oneri || !y.oneriAc) return [];
  const l: Decoration[] = [];
  st.doc.forEach((n, pos) => {
    const id = n.attrs.bag ? y.oneri!(String(n.attrs.bag)) : undefined;
    if (!id) return;
    l.push(
      Decoration.widget(
        pos + n.nodeSize - 1,
        () => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "oneri-cipi sb-oneri-simge";
          b.dir = document.documentElement.dir || "ltr";
          b.contentEditable = "false";
          b.innerHTML = LAMBA;
          // Diğer görünümlerdeki çiple aynı: yazılı, simge tek başına gözden kaçıyordu.
          const yazi = document.createElement("span");
          yazi.textContent = y.t("oneriCipi");
          b.append(yazi);
          b.title = y.t("oneriyiAc");
          b.setAttribute("aria-label", y.t("oneriyiAc"));
          b.setAttribute("data-plan-oneri", id);
          b.addEventListener("mousedown", (e) => e.preventDefault());
          b.addEventListener("click", () => y.oneriAc!(id));
          return b;
        },
        { side: 2, key: `oneri-${id}`, ignoreSelection: true },
      ),
    );
  });
  return l;
};

const susle = (st: EditorState, y: KayitYazilari): DecorationSet => {
  const yetim = [...yetimler(st, y), ...oneriSimgeleri(st, y)];
  const bos = yetim.length ? DecorationSet.create(st.doc, yetim) : DecorationSet.empty;
  // Düğme yalnız imlecin satırında (kullanıcı: ekranda kalabalık yapmasın).
  const $h = st.selection.$head;
  if ($h.depth < 1) return bos;
  const i = $h.index(0);
  const n = st.doc.child(i);
  if (!n.isTextblock || !n.textContent.trim()) return bos;
  const d = y.dugme(st, i);
  if (!d) return bos;
  const pos = $h.before(1);
  return DecorationSet.create(st.doc, [
    ...yetim,
    Decoration.widget(
      pos + n.nodeSize - 1,
      (view, getPos) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sb-kayit-dugme";
        b.contentEditable = "false";
        b.textContent = y.t(d.etiket);
        b.setAttribute("data-sb-kaydet", d.tur);
        // Düğmeye basmak imleci taşımasın; konum basıldığı an.
        b.addEventListener("mousedown", (e) => e.preventDefault());
        b.addEventListener("click", () => {
          const p = getPos();
          if (p === undefined || !view.editable) return;
          y.kaydet(view.state.doc.resolve(p).before(1));
        });
        return b;
      },
      { side: 1, key: `kayit-${i}-${d.tur}-${n.textContent.length}`, ignoreSelection: true },
    ),
  ]);
};

export const KayitDugmesi = (yazi: { current: KayitYazilari }) => {
  let surum = 0;
  return Extension.create({
    name: "sbKayit",
    addProseMirrorPlugins() {
      return [
        new Plugin({
          key: ANAHTAR,
          state: {
            init: () => 0,
            // Kayıt değişince (KAYIT_YENILE) düğme yeniden hesaplanır (kayıtlı satır kayıttan ayrıldı mı).
            apply: (tr, eski: number) => (tr.getMeta(KAYIT_YENILE) ? ++surum : eski),
          },
          props: {
            decorations: (st) => (TANIMA.getState(st) ? susle(st, yazi.current) : DecorationSet.empty),
          },
        }),
      ];
    },
  });
};
