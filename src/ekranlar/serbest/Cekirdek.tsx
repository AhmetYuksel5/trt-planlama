import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { EditorContent, NodeViewWrapper, ReactNodeViewRenderer, useEditor, useEditorState, type Editor, type NodeViewProps } from "@tiptap/react";
import { Extension, Node, getSchema, mergeAttributes, type AnyExtension } from "@tiptap/core";
import { Plugin, PluginKey, type EditorState, type Transaction } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { Fragment, Slice, type Node as PmNode } from "@tiptap/pm/model";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Collaboration from "@tiptap/extension-collaboration";
import CollaborationCaret from "@tiptap/extension-collaboration-caret";
import { prosemirrorJSONToYXmlFragment, yXmlFragmentToProsemirrorJSON, ySyncPluginKey } from "@tiptap/y-tiptap";
import * as Y from "yjs";
import { Awareness } from "y-protocols/awareness";
import { AlignCenter, AlignLeft, AlignRight, Bold, Check, ClipboardCopy, Eraser, FileDown, Italic, List, ListOrdered, Printer, Redo2, Underline, Undo2 } from "lucide-react";
import { Icerik, bildir } from "../../bilesenler/Parcalar";
import { epostaHtml, wordIndir, zenginKopyala } from "../../bilesenler/indir";
import { useDil, type Anahtar } from "../../dil";
import { serbestDurumYaz, serbestVarlikSil, serbestVarlikYaz } from "../../eylemler";
import { GERCEK } from "../../kip";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { CIP, bloklardanIcerik, dugumMetni, serbestBelgeBul, tazeVarliklar, yazanRengi, type BlokKaynagi, type PmDugum } from "../../serbestBelge";
import { belgeTanimasi, tamamlamaOnerileri, SATIR_TURLERI, type Oneri, type SatirTanimi, type SatirTuru, type TanimaBlogu } from "../../serbestTanima";
import { getir, kisiBul, useVeri, type Kisi, type SerbestBlok } from "../../veri";
import { onayla } from "../belge/Parcalar";

/**
 * Serbest belgenin çekirdeği (Next Day ve Weekly ortak; kullanıcı: Word gibi, aynı anda yazılır, öbür
 * yazanın imleci görünür; Weekly'de de aynı sistem). Düzenleyici TipTap, içerik Yjs belgesi; kayıt
 * `SerbestBelge.yjs`. Plana özgü olan (çiplerin ne olduğu, ilk içerik, kilitli bölüm, ek düğmeler)
 * sarmalayıcıda: nextday/SerbestPlan.tsx, haftalik/SerbestHafta.tsx. Bu parça lazy yükleniyor.
 */

export const ALAN = "default";
/* Yjs güncellemesi bu kaynakla uygulanınca kayıttan gelmiştir, geri yazılmaz. */
const UZAK = "uzak";
const YAZ_BEKLEME = 700;
const VARLIK_YENILE = 15_000;

const b64 = (u: Uint8Array) => {
  let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
};
const b64Coz = (s: string) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0));

/*
 * Blok kaynağı (dünün belgesinden, Weekly'den): paragraf, başlık ve çipte `kaynak`. Yerel düzenleme
 * değen bloğun kaynağını siler (dünden gelen, yazılınca bugünün olur); öbür yazandan gelen değişiklik
 * (y-sync) silmez. Başlıkta `gun`: Weekly'nin gün başlığının tarihi (yeni kalem o güne girer).
 */
const KaynakIzi = Extension.create({
  name: "kaynakIzi",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          kaynak: { default: null, parseHTML: (el) => el.getAttribute("data-kaynak"), renderHTML: (a) => (a.kaynak ? { "data-kaynak": a.kaynak } : {}) },
        },
      },
      {
        // Satırın elle seçilen türü (serbestTanima.ts): tanıma yanlışsa yazan düzeltir, belgeyle eşitlenir.
        types: ["paragraph", "heading"],
        attributes: {
          tanim: { default: null, parseHTML: (el) => el.getAttribute("data-tanim"), renderHTML: (a) => (a.tanim ? { "data-tanim": a.tanim } : {}) },
          // Satırın bağlandığı plan kaydı (serbestBag.ts): "b:", "g:", "m:" ile.
          // Satır sonunda Enter: yeni satır bağı taşımaz (yazılan yeni satır eski kayda bağlı sanılmasın).
          bag: { default: null, keepOnSplit: false, parseHTML: (el) => el.getAttribute("data-bag"), renderHTML: (a) => (a.bag ? { "data-bag": a.bag } : {}) },
        },
      },
      {
        types: ["heading"],
        attributes: {
          gun: { default: null, parseHTML: (el) => el.getAttribute("data-gun"), renderHTML: (a) => (a.gun ? { "data-gun": a.gun } : {}) },
        },
      },
    ];
  },
  addProseMirrorPlugins() {
    return [
      new Plugin({
        appendTransaction(trs, eski, yeni) {
          if (!trs.some((tr) => tr.docChanged && !tr.getMeta(ySyncPluginKey) && !tr.getMeta("kaynakKorunsun"))) return null;
          const bas = eski.doc.content.findDiffStart(yeni.doc.content);
          if (bas == null) return null;
          const son = eski.doc.content.findDiffEnd(yeni.doc.content)?.b ?? bas;
          let tr: Transaction | null = null;
          yeni.doc.nodesBetween(Math.max(0, bas - 1), Math.min(yeni.doc.content.size, Math.max(son, bas) + 1), (n, pos) => {
            if (n.isTextblock && n.attrs.kaynak) tr = (tr ?? yeni.tr).setNodeAttribute(pos, "kaynak", null);
            return !n.isTextblock;
          });
          return tr;
        },
      }),
      /*
       * Satır taşıma: bağlı satırın yazısı kesilip boş bir satıra yapıştırılınca bağ da gelir (kullanıcı: PKG'yi
       * gelişmenin altına taşımak). Yoksa eski yerde boş bağlı satır, yenide bağsız aynı yazı kalıyordu ve
       * eşitleyici eskisini kayıttan yeniden doldurup çift satır çıkarıyordu. Kopyalamada bağ gelmez: aynı
       * bağlı dolu satır belgede duruyorsa yapıştırılan yeni satırdır.
       */
      new Plugin({
        props: {
          /*
           * Kopya bağ taşımaz: bütün satır (ya da birkaç satır) kopyalanınca yapıştırılan düğümler aslının bağıyla
           * geliyordu; aynı kayda bağlı iki satır eşitleyiciyi şaşırtıp aslındaki yazıyı geri alıyordu (kullanıcı:
           * kopyala yapıştır çift kayıt). Aslı belgede dolu duruyorsa kopyanın bağı silinir; kesmede aslı boşaldığı
           * için bağ yapıştırılan yere gelir.
           */
          transformPasted(dilim, view) {
            const dolu = new Set<string>();
            view.state.doc.descendants((n) => {
              if (n.isTextblock && n.attrs.bag && n.textContent.trim()) dolu.add(String(n.attrs.bag));
              return !n.isTextblock;
            });
            if (!dolu.size) return dilim;
            const temizle = (f: Fragment): Fragment => {
              const l: PmNode[] = [];
              f.forEach((n) => {
                if (n.isTextblock && n.attrs.bag && dolu.has(String(n.attrs.bag))) l.push(n.type.create({ ...n.attrs, bag: null }, n.content, n.marks));
                else l.push(n.isTextblock || n.isLeaf ? n : n.copy(temizle(n.content)));
              });
              return Fragment.fromArray(l);
            };
            return new Slice(temizle(dilim.content), dilim.openStart, dilim.openEnd);
          },
          handlePaste(view, _olay, dilim) {
            const ilk = dilim.content.firstChild;
            if (dilim.content.childCount !== 1 || !ilk?.isTextblock || !ilk.attrs.bag) return false;
            const bag = String(ilk.attrs.bag);
            const { state } = view;
            const $b = state.selection.$from;
            if (!$b.parent.isTextblock || $b.parent.attrs.bag || $b.parent.textContent.trim()) return false;
            let dolu = false;
            state.doc.forEach((n) => {
              if (n.attrs.bag === bag && n.textContent.trim()) dolu = true;
            });
            if (dolu) return false;
            const tr = state.tr.replaceSelection(dilim);
            tr.setNodeAttribute(tr.mapping.map($b.before(), -1), "bag", bag);
            view.dispatch(tr.scrollIntoView().setMeta("uiEvent", "paste"));
            return true;
          },
        },
      }),
    ];
  },
});

/*
 * Satır tanıma (kullanıcı: serbest yazım planın öbür öğeleriyle koordineli; kurumun biçimini tanısın):
 * her üst düzey satırın türü (serbestTanima.ts) satırın başında etiket, kayıtta bulunamayan ad noktalı
 * altı çizgili. Kayda yazmıyor; durum (kişiler, şehirler, başlıklar) `getir()`'den, değişince
 * `TANIMA_YENILE` ile yeniden hesaplanır. Etiket metni arayüz dilinde (ref'ten).
 */
export const TUR_ETIKETI: Record<SatirTuru, Anahtar> = { baslik: "sbTurBaslik", gelisme: "sbTurGelisme", muhabir: "sbTurMuhabir", pkg: "sbTurPkg", not: "sbTurNot" };
export const TANIMA = new PluginKey<{ tanimlar: SatirTanimi[]; deco: DecorationSet }>("sbTanima");
export const TANIMA_YENILE = "tanimaYenile";
const YAPRAK = "\ufffc";
/* Blok metni, yaprak düğüm bir karakter: metindeki konum düğümdeki konumla örtüşür (blok + 1 + konum). */
const blokMetni = (n: PmNode) => n.textBetween(0, n.content.size, undefined, YAPRAK);
export const tanimaBlogu = (n: PmNode): TanimaBlogu => {
  const tur = n.type.name === "paragraph" ? "paragraph" : n.type.name === "heading" ? "heading" : "diger";
  let metinVar = false;
  let hepsiAlti = true;
  n.descendants((x) => {
    if (x.isText && x.text?.trim()) {
      metinVar = true;
      if (!x.marks.some((m) => m.type.name === "underline")) hepsiAlti = false;
    }
  });
  return { tur, seviye: tur === "heading" ? Number(n.attrs.level) : undefined, metin: tur === "diger" ? "" : blokMetni(n), altiCizili: metinVar && hepsiAlti, tanim: n.attrs.tanim ?? null, bag: n.attrs.bag ?? null };
};
const tanimaHesapla = (doc: PmNode, etiket: (t: SatirTuru) => string, baslik: string) => {
  const bloklar: TanimaBlogu[] = [];
  const konumlar: number[] = [];
  doc.forEach((n, pos) => {
    bloklar.push(tanimaBlogu(n));
    konumlar.push(pos);
  });
  const d = getir();
  const tanimlar = d ? belgeTanimasi(bloklar, d) : bloklar.map(() => ({ tur: null }));
  const deco: Decoration[] = [];
  tanimlar.forEach((x, i) => {
    if (!x.tur) return;
    const pos = konumlar[i];
    const n = doc.child(i);
    // Başlığa etiket yok (kullanıcı: başlık zaten başlık); etiket yalnız sistemin karar verdiği satırda.
    deco.push(Decoration.node(pos, pos + n.nodeSize, { "data-sb-tanim": x.tur, ...(x.tur !== "baslik" && { "data-sb-etiket": etiket(x.tur) }), ...(x.elle && { "data-sb-elle": "" }) }));
    for (const b of x.bilinmeyen ?? []) deco.push(Decoration.inline(pos + 1 + b.bas, pos + 1 + b.son, { class: "sb-bilinmeyen", title: baslik, "data-sb-bilinmeyen": "" }));
  });
  return { tanimlar, deco: DecorationSet.create(doc, deco) };
};
const Tanima = (yazi: { current: { etiket: (t: SatirTuru) => string; bilinmeyen: string } }) =>
  Extension.create({
    name: "tanima",
    addProseMirrorPlugins() {
      return [
        new Plugin({
          key: TANIMA,
          state: {
            init: (_, st: EditorState) => tanimaHesapla(st.doc, yazi.current.etiket, yazi.current.bilinmeyen),
            apply: (tr, eski, _, yeni) => (tr.docChanged || tr.getMeta(TANIMA_YENILE) ? tanimaHesapla(yeni.doc, yazi.current.etiket, yazi.current.bilinmeyen) : eski),
          },
          props: { decorations: (st) => TANIMA.getState(st)?.deco },
        }),
      ];
    },
  });

/* Çipin içini plana özgü sarmalayıcı çizer (bağlamdan); kabuk burada. */
export interface CipCizimi {
  tur: string;
  id: string;
  kaynak: BlokKaynagi | null;
  guncelle: (a: Record<string, unknown>) => void;
  sil: () => void;
}
export interface CipBaglami {
  ciz: (c: CipCizimi) => ReactNode;
  /** Temiz kopyadaki satır (baskı, Word, e-posta, Planı gönder). */
  satir: (tur: string, id: string) => ReactNode;
}
export const CipBag = createContext<CipBaglami | null>(null);

function CipGorunumu({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  const b = useContext(CipBag);
  const tur = String(node.attrs.tur);
  const id = String(node.attrs.kayitId ?? "");
  const kaynak = node.attrs.kaynak as BlokKaynagi | null;
  return (
    <NodeViewWrapper className={`sb-cip sb-cip-${tur}${kaynak ? ` ${kaynak}` : ""}${selected ? " secili" : ""}`} data-sb-cip={tur} data-sb-kayit={id} data-kaynak={kaynak ?? undefined} contentEditable={false}>
      {b?.ciz({ tur, id, kaynak, guncelle: updateAttributes, sil: deleteNode })}
    </NodeViewWrapper>
  );
}

const PlanCip = Node.create({
  name: CIP,
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  addAttributes() {
    return { tur: { default: "pkg" }, kayitId: { default: "" }, kaynak: { default: null } };
  },
  parseHTML() {
    return [{ tag: "div[data-plan-cip]", getAttrs: (el) => ({ tur: el.getAttribute("data-tur"), kayitId: el.getAttribute("data-kayit"), kaynak: el.getAttribute("data-kaynak") }) }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes({ "data-plan-cip": "", "data-tur": HTMLAttributes.tur, "data-kayit": HTMLAttributes.kayitId })];
  },
  addNodeView() {
    return ReactNodeViewRenderer(CipGorunumu);
  },
});

/* Şema (ilk içerik bundan Yjs'e yazılıyor). Başlık 2 bölüm, 3 ara başlık, 4 Weekly'nin gün başlığı. */
const temelUzantilar = (): AnyExtension[] => [
  StarterKit.configure({ undoRedo: false, code: false, codeBlock: false, blockquote: false, horizontalRule: false, link: false, heading: { levels: [2, 3, 4] } }),
  TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["right", "center", "left"] }),
  KaynakIzi,
  PlanCip,
];
let sema: ReturnType<typeof getSchema> | null = null;
const semasi = () => (sema ??= getSchema(temelUzantilar()));

/* Kayıttaki belgenin JSON'u: Yjs durumu ya da birinci sürümün parçaları. */
export const belgeninJsonu = (b: { yjs?: string; bloklar?: SerbestBlok[] } | undefined): PmDugum | undefined => {
  if (b?.yjs) {
    const y = new Y.Doc();
    Y.applyUpdate(y, b64Coz(b.yjs));
    return yXmlFragmentToProsemirrorJSON(y.getXmlFragment(ALAN)) as PmDugum;
  }
  if (b?.bloklar) return bloklardanIcerik(b.bloklar);
  return undefined;
};

/*
 * İlk içeriğin Yjs durumu. Sabit istemci kimliğiyle: iki tarayıcı aynı anda kurarsa aynı kimlikli aynı
 * içerik çıkar, birleşince çift olmaz. `alinanlar`: kendiliğinden eklenenlerin haritaları (ikinci kez eklenmesin).
 */
export const ilkDurum = (json: PmDugum, alinanlar: Record<string, string[]> = {}) => {
  const y = new Y.Doc();
  y.clientID = 1;
  prosemirrorJSONToYXmlFragment(semasi(), json, y.getXmlFragment(ALAN));
  for (const [harita, idler] of Object.entries(alinanlar)) {
    const m = y.getMap<boolean>(harita);
    for (const id of idler) m.set(id, true);
  }
  return b64(Y.encodeStateAsUpdate(y));
};

const bizdeFazlaVar = (doc: Y.Doc, gelen: Uint8Array) => {
  const fark = Y.decodeUpdate(Y.encodeStateAsUpdate(doc, Y.encodeStateVectorFromUpdate(gelen)));
  return fark.structs.length > 0 || fark.ds.clients.size > 0;
};

/*
 * Belgenin işleyişi: Yjs belgesi ve kayıtla eşitlenmesi, ilk içerik, düzenleyici, öbür yazanlar.
 * `ilkIcerik`: belge yoksa (ilk açılış) yazılacak durum; `komut`: "/pkg" gibi satır komutu Enter'la.
 */
export function useSerbestBelge(o: {
  ben: Kisi;
  belgeId: string;
  yazabilir: boolean;
  varlikYazar: boolean;
  ilkIcerik: () => { durum: string; kaynak?: string } | null;
  komut?: (satir: string) => boolean;
  /** Sarmalayıcıya özgü düzenleyici eklentileri (Next Day: PKG satırının rozeti ve onayı). Bir kez okunur. */
  ekUzantilar?: AnyExtension[];
}) {
  const { t, ad } = useDil();
  const v = useVeri();
  const { ben, belgeId, yazabilir } = o;
  const belge = serbestBelgeBul(v, belgeId);
  const [json, setJson] = useState<PmDugum | undefined>(undefined);
  const odaklandi = useRef(false);
  const ydoc = useMemo(() => new Y.Doc(), [belgeId]);
  const awareness = useMemo(() => new Awareness(ydoc), [ydoc]);
  useEffect(
    () => () => {
      awareness.destroy();
      ydoc.destroy();
    },
    [awareness, ydoc],
  );

  /*
   * Kayıt ↔ Yjs. Kayıttaki durum gelince uygulanır (UZAK, geri yazılmaz). Yerel değişiklik kısa beklemeyle
   * yazılır; yazılan, kayıttakiyle bizimkinin birleşimi (mergeUpdates). Gelen durumda bizdeki bir şey
   * eksikse (sunucuda son yazan kazandı) yeniden yazılır: iki taraf da sonunda aynı belgeye varır.
   */
  const zaman = useRef<number | undefined>(undefined);
  const yazRef = useRef(() => {});
  yazRef.current = () => {
    window.clearTimeout(zaman.current);
    zaman.current = undefined;
    if (!yazabilir) return;
    const benimki = Y.encodeStateAsUpdate(ydoc);
    const kayitli = serbestBelgeBul(getir(), belgeId)?.yjs;
    serbestDurumYaz(ben, belgeId, b64(kayitli ? Y.mergeUpdates([b64Coz(kayitli), benimki]) : benimki));
  };
  const planlaRef = useRef(() => {
    window.clearTimeout(zaman.current);
    zaman.current = window.setTimeout(() => yazRef.current(), YAZ_BEKLEME);
  });
  const [yuklendi, setYuklendi] = useState(false);
  useEffect(() => {
    if (!belge?.yjs) return;
    const gelen = b64Coz(belge.yjs);
    Y.applyUpdate(ydoc, gelen, UZAK);
    setYuklendi(true);
    if (yazabilir && bizdeFazlaVar(ydoc, gelen)) planlaRef.current();
  }, [belge?.yjs, ydoc, yazabilir]);
  useEffect(() => {
    const f = (_: Uint8Array, kaynak: unknown) => {
      if (kaynak !== UZAK) planlaRef.current();
    };
    // Sayfa kapanırken ya da arka plana geçerken bekleyen yazı hemen (yalnız bileşen kapanınca yazılıyordu:
    // yazıp 0,7 sn dolmadan sayfayı kapatanın son yazdığı kayboluyordu).
    const bosalt = () => {
      if (zaman.current !== undefined) yazRef.current();
    };
    const gizlenince = () => document.visibilityState === "hidden" && bosalt();
    ydoc.on("update", f);
    window.addEventListener("pagehide", bosalt);
    document.addEventListener("visibilitychange", gizlenince);
    return () => {
      ydoc.off("update", f);
      window.removeEventListener("pagehide", bosalt);
      document.removeEventListener("visibilitychange", gizlenince);
      bosalt();
    };
  }, [ydoc]);

  // İlk açılış (ya da birinci sürümün parçaları): sarmalayıcının ilk içeriği yazılır.
  const ilkRef = useRef(o.ilkIcerik);
  ilkRef.current = o.ilkIcerik;
  useEffect(() => {
    if (!yazabilir || belge?.yjs) return;
    if (belge?.bloklar) {
      serbestDurumYaz(ben, belgeId, ilkDurum(bloklardanIcerik(belge.bloklar)));
      return;
    }
    const ilk = ilkRef.current();
    if (ilk) serbestDurumYaz(ben, belgeId, ilk.durum, ilk.kaynak);
  }, [yazabilir, belge, ben, belgeId]);

  const komutRef = useRef(o.komut);
  komutRef.current = o.komut;
  // Tamamlama penceresi açıkken ok, Enter, Tab ve Esc onun (Tamamlama bileşeni doldurur).
  const tamamlamaTus = useRef<((e: KeyboardEvent) => boolean) | null>(null);
  const tanimaYazisi = useRef({ etiket: (x: SatirTuru) => t(TUR_ETIKETI[x]), bilinmeyen: t("sbKayittaYok") });
  tanimaYazisi.current = { etiket: (x: SatirTuru) => t(TUR_ETIKETI[x]), bilinmeyen: t("sbKayittaYok") };
  const editor = useEditor(
    {
      extensions: [...temelUzantilar(), Tanima(tanimaYazisi), ...(o.ekUzantilar ?? []), Collaboration.configure({ document: ydoc, field: ALAN }), CollaborationCaret.configure({ provider: { awareness }, user: { name: ad(ben), color: yazanRengi(ben.id) } })],
      editable: yazabilir,
      editorProps: {
        attributes: { class: "sb-duzenleyici", dir: ciktiYonu(), lang: ciktiDili(), "aria-label": t("sbMetin"), "data-sb-duzenleyici": "" },
        // Satır komutu ("/pkg" gibi) Enter'la: satır silinir, sarmalayıcı ilgili formu açar.
        handleKeyDown: (view, e) => {
          if (tamamlamaTus.current?.(e)) return true;
          if (e.key !== "Enter" || e.shiftKey || !komutRef.current) return false;
          const $f = view.state.selection.$from;
          if (!$f.parent.isTextblock) return false;
          const s = $f.parent.textContent.trim().toLocaleLowerCase();
          if (!s.startsWith("/")) return false;
          const bos = view.state.tr.delete($f.start(), $f.end());
          if (!komutRef.current(s)) return false;
          view.dispatch(bos);
          return true;
        },
        handleDOMEvents: {
          focus: () => {
            odaklandi.current = true;
            return false;
          },
        },
      },
      onUpdate: ({ editor: e }) => setJson(e.getJSON() as PmDugum),
      onCreate: ({ editor: e }) => setJson(e.getJSON() as PmDugum),
    },
    [ydoc],
  );
  useEffect(() => {
    editor?.setEditable(yazabilir);
  }, [editor, yazabilir]);
  // Kişi, şehir ya da başlık eklenince (ya da dil değişince) tanıma yeniden.
  useEffect(() => {
    if (editor && !editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(TANIMA_YENILE, true).setMeta("addToHistory", false));
  }, [editor, v.kisiler, v.basliklar, v.sehirler, t]);

  // Öbür yazanlar: kendi imlecimiz kayda (kısa beklemeyle ve 15 sn'de bir), onlarınki kayıttan awareness'e.
  const varlikYazRef = useRef(() => {});
  varlikYazRef.current = () => {
    const imlec = awareness.getLocalState()?.cursor;
    serbestVarlikYaz(ben, belgeId, ydoc.clientID, imlec ? JSON.parse(JSON.stringify(imlec)) : undefined);
  };
  useEffect(() => {
    if (!o.varlikYazar) return;
    varlikYazRef.current();
    const aralik = window.setInterval(() => varlikYazRef.current(), VARLIK_YENILE);
    let bekle: number | undefined;
    const f = (_: unknown, kaynak: unknown) => {
      if (kaynak !== "local") return;
      window.clearTimeout(bekle);
      bekle = window.setTimeout(() => varlikYazRef.current(), 600);
    };
    awareness.on("update", f);
    // Sayfa yenilenip kapanınca React temizliği çalışmayabiliyor: eski sekme "yazıyor" kalıp eşitleyiciliği tutmasın.
    // Yalnız gerçek kipte (yalnız varlık belgesi silinir); demoda kayıt bütün yazıldığı için kapanışta başka
    // sekmenin yazdığını ezerdi, orada eski sekme eşitleyici adaylığından 20 sn'de düşer.
    const ayril = () => serbestVarlikSil(ben, belgeId, ydoc.clientID);
    if (GERCEK) window.addEventListener("pagehide", ayril);
    return () => {
      window.removeEventListener("pagehide", ayril);
      window.clearInterval(aralik);
      window.clearTimeout(bekle);
      awareness.off("update", f);
      serbestVarlikSil(ben, belgeId, ydoc.clientID);
    };
  }, [awareness, o.varlikYazar, ben, belgeId, ydoc]);
  const yazanlar = tazeVarliklar(v, belgeId, Date.now()).filter((x) => x.istemci !== ydoc.clientID);
  const yazanAnahtari = yazanlar.map((x) => `${x.istemci}:${x.zaman}`).join(",");
  useEffect(() => {
    const eklenen: number[] = [];
    const degisen: number[] = [];
    const giden: number[] = [];
    const simdiki = new Set(yazanlar.map((x) => x.istemci));
    for (const x of yazanlar) {
      const kisi = kisiBul(v, x.kisiId);
      (awareness.states.has(x.istemci) ? degisen : eklenen).push(x.istemci);
      awareness.states.set(x.istemci, { user: { name: kisi ? ad(kisi) : "", color: yazanRengi(x.kisiId) }, cursor: x.imlec ?? null });
      awareness.meta.set(x.istemci, { clock: (awareness.meta.get(x.istemci)?.clock ?? 0) + 1, lastUpdated: Date.now() });
    }
    for (const id of [...awareness.states.keys()])
      if (id !== ydoc.clientID && !simdiki.has(id)) {
        awareness.states.delete(id);
        awareness.meta.delete(id);
        giden.push(id);
      }
    if (eklenen.length || degisen.length || giden.length) {
      const olay = { added: eklenen, updated: degisen, removed: giden };
      awareness.emit("change", [olay, UZAK]);
      awareness.emit("update", [olay, UZAK]);
    }
    // Yalnız yazanlar değişince (anahtar); yazanlar dizisi her çizimde yeni.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yazanAnahtari, awareness]);

  /* Çip imlecin bloğunun altına; imleç boş satırdaysa o satırın yerine. Düzenleyiciye hiç girilmediyse sona. */
  const cipEkle = (tur: string, kayitId: string) => dugumEkle({ type: CIP, attrs: { tur, kayitId, kaynak: null } });
  /* Herhangi bir blok ya da bloklar (Next Day'in PKG satırı, Weekly kaleminin satırları) çipin kuralıyla. */
  const dugumEkle = (dugum: PmDugum | PmDugum[]) => {
    if (!editor) return;
    const { state } = editor;
    if (!odaklandi.current) return void editor.chain().insertContentAt(state.doc.content.size, dugum).run();
    const $f = state.selection.$from;
    if ($f.depth < 1) return void editor.chain().insertContentAt(state.selection.from, dugum).run();
    const blok = $f.node(1);
    const bos = blok.type.name === "paragraph" && blok.content.size === 0;
    editor.chain().insertContentAt(bos ? { from: $f.before(1), to: $f.after(1) } : $f.after(1), dugum).run();
  };
  /* İmlecin üstündeki son başlıklar: yeni kaydın yeri (Next Day'de paketin başlığı, Weekly'de günü ve dosyası). */
  const ustBasliklar = () => {
    const sonuc: { gun?: string; seviye: Record<number, string> } = { seviye: {} };
    if (!editor || !odaklandi.current) return sonuc;
    const sira = editor.state.selection.$from.index(0);
    editor.state.doc.forEach((n, _, i) => {
      if (i > sira || n.type.name !== "heading") return;
      const ad_ = n.textContent.trim();
      const sev = Number(n.attrs.level);
      // Üst seviye başlık gelince alttakiler sıfırlanır (yeni günün dosyası öncekinden kalmasın).
      for (const k of Object.keys(sonuc.seviye)) if (Number(k) > sev) delete sonuc.seviye[Number(k)];
      if (ad_) sonuc.seviye[sev] = ad_;
      // Gün başlığı tarihini taşır; bölüm başlığı (h2) gün bölümünü kapatır.
      if (n.attrs.gun) sonuc.gun = String(n.attrs.gun);
      else if (sev <= 2) sonuc.gun = undefined;
    });
    return sonuc;
  };
  const dunden = (json?.content ?? []).some((n) => n.attrs?.kaynak === "onceki");
  const temizle = () => {
    if (!editor) return;
    const tr = editor.state.tr;
    const silinecek: [number, number][] = [];
    editor.state.doc.forEach((n, pos) => {
      if (n.attrs.kaynak === "onceki") silinecek.push([pos, pos + n.nodeSize]);
    });
    for (const [a, b] of silinecek.reverse()) tr.delete(a, b);
    editor.view.dispatch(tr);
  };
  return { belge, editor, ydoc, awareness, json, yuklendi, yazanlar, cipEkle, dugumEkle, ustBasliklar, dunden, temizle, tamamlamaTus };
}

/*
 * Biçim çubuğu (kullanıcı: yukarıda biçim kısmı, genel geçer şeyler): geri al/yinele (Yjs'in: yalnız kendi
 * yazdığını), Metin / Ara başlık / Bölüm başlığı (Weekly'de Gün başlığı da), kalın, italik, altı çizili,
 * listeler, hizalama.
 */
export function BicimCubugu({ editor, gunBasligi }: { editor: Editor; gunBasligi?: boolean }) {
  const { t } = useDil();
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      kalin: e.isActive("bold"),
      italik: e.isActive("italic"),
      alti: e.isActive("underline"),
      madde: e.isActive("bulletList"),
      numara: e.isActive("orderedList"),
      seviye: [2, 3, 4].find((l) => e.isActive("heading", { level: l })) ?? 0,
      sag: e.isActive({ textAlign: "right" }),
      orta: e.isActive({ textAlign: "center" }),
      sol: e.isActive({ textAlign: "left" }),
      geri: e.can().undo(),
      ileri: e.can().redo(),
      // İmlecin üst düzey satırı: elle seçilen tür ve taninan tür.
      ...(() => {
        const $f = e.state.selection.$from;
        if ($f.depth < 1) return { satir: -1, tanim: "", taninan: "" };
        const n = $f.node(1);
        if (n.type.name !== "paragraph" && n.type.name !== "heading") return { satir: -1, tanim: "", taninan: "" };
        const i = $f.index(0);
        return { satir: i, tanim: String(n.attrs.tanim ?? ""), taninan: TANIMA.getState(e.state)?.tanimlar[i]?.tur ?? "" };
      })(),
    }),
  });
  const zincir = () => editor.chain().focus();
  // Düğmeye basınca seçim kaybolmasın (mousedown odak almasın).
  const d = (etkin: boolean, ikon: ReactNode, etiket: Anahtar, f: () => void, veri: string, kapali = false) => (
    <button type="button" className={`sb-dugme${etkin ? " etkin" : ""}`} aria-pressed={etkin} title={t(etiket)} aria-label={t(etiket)} onMouseDown={(e) => e.preventDefault()} onClick={f} disabled={kapali} data-sb-bicim={veri}>
      {ikon}
    </button>
  );
  const tur = s.seviye ? `h${s.seviye}` : "p";
  return (
    <>
      <span className="sb-arac-grup">
        {d(false, <Undo2 size={16} />, "geriAl", () => zincir().undo().run(), "geri", !s.geri)}
        {d(false, <Redo2 size={16} />, "sbYinele", () => zincir().redo().run(), "ileri", !s.ileri)}
      </span>
      <select
        className="sb-tur"
        value={tur}
        aria-label={t("sbBicim")}
        onChange={(e) => {
          const x = e.target.value;
          if (x === "p") zincir().setParagraph().run();
          else zincir().setHeading({ level: Number(x.slice(1)) as 2 | 3 | 4 }).run();
        }}
        data-sb-bicim="tur"
      >
        <option value="p">{t("sbParagraf")}</option>
        <option value="h3">{t("sbAraBaslik")}</option>
        <option value="h2">{t("sbBolumBasligi")}</option>
        {(gunBasligi || s.seviye === 4) && <option value="h4">{t("sbGunBasligi")}</option>}
      </select>
      <select
        className="sb-tur"
        value={s.tanim}
        aria-label={t("sbSatirTuru")}
        title={t("sbSatirTuru")}
        disabled={s.satir < 0}
        onChange={(e) => {
          const x = e.target.value || null;
          zincir()
            .command(({ tr, state }) => {
              const $f = state.selection.$from;
              if ($f.depth < 1) return false;
              tr.setNodeAttribute($f.before(1), "tanim", x).setMeta("kaynakKorunsun", true);
              return true;
            })
            .run();
        }}
        data-sb-satir-turu
      >
        <option value="">{s.taninan && !s.tanim ? `${t("sbOtomatik")} · ${t(TUR_ETIKETI[s.taninan as SatirTuru])}` : t("sbOtomatik")}</option>
        {SATIR_TURLERI.map((x) => (
          <option key={x} value={x}>
            {t(TUR_ETIKETI[x])}
          </option>
        ))}
      </select>
      <span className="sb-arac-grup">
        {d(s.kalin, <Bold size={16} />, "sbKalin", () => zincir().toggleBold().run(), "kalin")}
        {d(s.italik, <Italic size={16} />, "sbItalik", () => zincir().toggleItalic().run(), "italik")}
        {d(s.alti, <Underline size={16} />, "sbAltiCizili", () => zincir().toggleUnderline().run(), "alti")}
      </span>
      <span className="sb-arac-grup">
        {d(s.madde, <List size={16} />, "sbMaddeListesi", () => zincir().toggleBulletList().run(), "madde")}
        {d(s.numara, <ListOrdered size={16} />, "sbNumaraliListe", () => zincir().toggleOrderedList().run(), "numara")}
      </span>
      <span className="sb-arac-grup">
        {d(s.sag, <AlignRight size={16} />, "sbSagaHizala", () => zincir().setTextAlign("right").run(), "sag")}
        {d(s.orta, <AlignCenter size={16} />, "sbOrtala", () => zincir().setTextAlign("center").run(), "orta")}
        {d(s.sol, <AlignLeft size={16} />, "sbSolaHizala", () => zincir().setTextAlign("left").run(), "sol")}
      </span>
    </>
  );
}

/*
 * Araç çubuğunun tamamı: biçim, sarmalayıcının ekleme düğmeleri, dünden kalanları temizle, yazanların
 * rozetleri ve çıktı düğmeleri (temiz kopyadan: e-posta için kopyala, Word, yazdır).
 */
export function AracCubugu({
  b,
  yazabilir,
  ekle,
  gunBasligi,
  temiz,
  word,
}: {
  b: ReturnType<typeof useSerbestBelge>;
  yazabilir: boolean;
  ekle?: ReactNode;
  gunBasligi?: boolean;
  temiz: RefObject<HTMLElement | null>;
  word: { ad: string; baslik: string };
}) {
  const { t, ad } = useDil();
  const v = useVeri();
  const [kopyalandi, setKopyalandi] = useState(false);
  const kopyala = async () => {
    const el = temiz.current;
    if (!el) return;
    const oldu = await zenginKopyala(epostaHtml(el.innerHTML), el.innerText);
    bildir(t(oldu ? "bKopyalandi" : "kopyalanamadi"));
    if (oldu) {
      setKopyalandi(true);
      setTimeout(() => setKopyalandi(false), 1600);
    }
  };
  return (
    <div className="sb-arac" role="toolbar" aria-label={t("sbBicim")} data-sb-arac>
      {b.editor && yazabilir && <BicimCubugu editor={b.editor} gunBasligi={gunBasligi} />}
      {yazabilir && (
        <span className="sb-arac-grup">
          {ekle}
          {b.dunden && (
            <button type="button" className="sb-dugme" onClick={onayla(t("sbTemizleSoru"), b.temizle)} title={t("sbTemizle")} aria-label={t("sbTemizle")} data-sb-temizle>
              <Eraser size={16} />
            </button>
          )}
        </span>
      )}
      <span className="bosluk-esnek" />
      {b.yazanlar.length > 0 && (
        <span className="sb-yazanlar" data-sb-yazanlar={b.yazanlar.length}>
          {b.yazanlar.map((x) => {
            const kisi = kisiBul(v, x.kisiId);
            const adi = kisi ? ad(kisi) : "";
            return (
              <span key={x.id} className="sb-yazan" style={{ background: yazanRengi(x.kisiId) }} title={t("sbYaziyor", { ad: adi })} data-sb-yazan={x.kisiId}>
                {adi.slice(0, 1)}
              </span>
            );
          })}
        </span>
      )}
      <span className="sb-arac-grup">
        <button type="button" className="sb-dugme" onClick={kopyala} title={t("metniKopyala")} aria-label={t("metniKopyala")} data-kopyala={kopyalandi ? "oldu" : ""}>
          {kopyalandi ? <Check size={16} /> : <ClipboardCopy size={16} />}
        </button>
        <button type="button" className="sb-dugme" onClick={() => wordIndir(word.ad, word.baslik, temiz.current?.innerHTML ?? "")} title={t("wordIndir")} aria-label={t("wordIndir")} data-sb-word>
          <FileDown size={16} />
        </button>
        <button type="button" className="sb-dugme" onClick={() => window.print()} title={t("yazdir")} aria-label={t("yazdir")} data-sb-yazdir>
          <Printer size={16} />
        </button>
      </span>
    </div>
  );
}

/*
 * Satır türü etiketleri (Gelişme, PKG, Muhabir…) ve kayıtta olmayan adın altı çizgisi varsayılan olarak gizli
 * (kullanıcı: ekranda kalabalık yapmasın, ama denetleyebileyim): belgenin üzerinde BASILI_TUT kadar basılı tutunca
 * görünür, bırakınca ETIKET_SURESI sonra kaybolur. Basarken kayan (seçen, kaydıran) parmak açmaz. PKG önerisinin ✓'si
 * ve zemini etiket değil, iş: her zaman görünür (SerbestPaket.ts).
 */
const BASILI_TUT = 1500;
const ETIKET_SURESI = 4000;
export function Duzenleyici({ b }: { b: ReturnType<typeof useSerbestBelge> }) {
  const [goster, setGoster] = useState(false);
  const gosterRef = useRef(false);
  gosterRef.current = goster;
  const tut = useRef<number | undefined>(undefined);
  const kapat = useRef<number | undefined>(undefined);
  const nokta = useRef<{ x: number; y: number } | null>(null);
  useEffect(
    () => () => {
      window.clearTimeout(tut.current);
      window.clearTimeout(kapat.current);
    },
    [],
  );
  const bas = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    nokta.current = { x: e.clientX, y: e.clientY };
    window.clearTimeout(tut.current);
    tut.current = window.setTimeout(() => {
      window.clearTimeout(kapat.current);
      setGoster(true);
    }, BASILI_TUT);
  };
  const birak = () => {
    window.clearTimeout(tut.current);
    nokta.current = null;
    if (gosterRef.current) {
      window.clearTimeout(kapat.current);
      kapat.current = window.setTimeout(() => setGoster(false), ETIKET_SURESI);
    }
  };
  const kay = (e: React.PointerEvent) => {
    const n = nokta.current;
    if (n && Math.hypot(e.clientX - n.x, e.clientY - n.y) > 10) {
      window.clearTimeout(tut.current);
      nokta.current = null;
    }
  };
  return (
    <div
      className={goster ? "sb-etiket-goster" : undefined}
      data-sb-etiketler={goster ? "" : undefined}
      onPointerDown={bas}
      onPointerUp={birak}
      onPointerCancel={birak}
      onPointerLeave={birak}
      onPointerMove={kay}
      // Telefonda uzun basma bağlam menüsünü açar; etiketler açıldıysa menü çıkmasın.
      onContextMenu={(e) => gosterRef.current && e.preventDefault()}
    >
      <EditorContent editor={b.editor} />
      {b.editor && <Tamamlama editor={b.editor} tus={b.tamamlamaTus} />}
    </div>
  );
}

/*
 * Otomatik tamamlama (kullanıcı: muhabir, şehir yazarken tamamlasın): imlecin parçasında ("/"dan sonra ya
 * da satır başında) kişi ve şehir, ara başlıkta başlık havuzu. Seçilen ad parçanın yerine; satırın ilk
 * parçasındaysa arkasına " / ". Ok tuşları, Enter/Tab seçer, Esc kapatır; dokunarak da seçilir.
 */
interface TamamlamaDurumu {
  oneriler: Oneri[];
  from: number;
  to: number;
  ilk: boolean;
  secili: number;
  x: number;
  y: number;
}
const PARCA_KELIME = 3;
function Tamamlama({ editor, tus }: { editor: Editor; tus: { current: ((e: KeyboardEvent) => boolean) | null } }) {
  const { t } = useDil();
  const [d, setD] = useState<TamamlamaDurumu | null>(null);
  const kapali = useRef("");
  useEffect(() => {
    const hesapla = () => {
      const { state, view } = editor;
      const sel = state.selection;
      const veri = getir();
      if (!editor.isEditable || !view.hasFocus() || !sel.empty || sel.$from.depth !== 1 || !veri) return setD(null);
      const $f = sel.$from;
      const blok = $f.parent;
      const baslik = blok.type.name === "heading" && blok.attrs.level === 3;
      if (blok.type.name !== "paragraph" && !baslik) return setD(null);
      const once = blok.textBetween(0, $f.parentOffset, undefined, YAPRAK);
      const cizgi = once.lastIndexOf("/");
      const ham = once.slice(cizgi + 1);
      const yazilan = ham.trimStart();
      const parca = baslik ? 0 : once.split("/").length - 1;
      const from = $f.start() + cizgi + 1 + (ham.length - yazilan.length);
      const anahtar = `${from}`;
      if (kapali.current === anahtar || yazilan.split(/\s+/).filter(Boolean).length > PARCA_KELIME) return setD(null);
      kapali.current = "";
      const oneriler = tamamlamaOnerileri(veri, { baslik, parca, yazilan });
      if (!oneriler.length) return setD(null);
      const k = view.coordsAtPos($f.pos);
      setD((eski) => ({ oneriler, from, to: $f.pos, ilk: !baslik && parca === 0, secili: eski && eski.from === from ? Math.min(eski.secili, oneriler.length - 1) : 0, x: k.left, y: k.bottom }));
    };
    const kapat = () => setD(null);
    editor.on("selectionUpdate", hesapla);
    editor.on("update", hesapla);
    editor.on("blur", kapat);
    window.addEventListener("scroll", kapat, true);
    return () => {
      editor.off("selectionUpdate", hesapla);
      editor.off("update", hesapla);
      editor.off("blur", kapat);
      window.removeEventListener("scroll", kapat, true);
    };
  }, [editor]);
  const sec = (o: Oneri) => {
    if (!d) return;
    editor
      .chain()
      .focus()
      .insertContentAt({ from: d.from, to: d.to }, o.ad + (d.ilk ? " / " : ""))
      .run();
    setD(null);
  };
  tus.current = d
    ? (e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          const n = d.oneriler.length;
          setD({ ...d, secili: (d.secili + (e.key === "ArrowDown" ? 1 : n - 1)) % n });
          return true;
        }
        if (e.key === "Enter" || e.key === "Tab") {
          sec(d.oneriler[d.secili]);
          return true;
        }
        if (e.key === "Escape") {
          kapali.current = `${d.from}`;
          setD(null);
          return true;
        }
        return false;
      }
    : null;
  if (!d) return null;
  const genislik = Math.min(300, window.innerWidth - 16);
  const sol = Math.max(8, Math.min(d.x - genislik / 2, window.innerWidth - genislik - 8));
  return (
    <ul className="sb-tamamlama" role="listbox" aria-label={t("sbTamamlama")} style={{ top: d.y + 4, left: sol, width: genislik }} data-sb-tamamlama>
      {d.oneriler.map((o, i) => (
        <li key={o.tur + o.ad} role="option" aria-selected={i === d.secili} className={i === d.secili ? "secili" : ""} onMouseDown={(e) => e.preventDefault()} onClick={() => sec(o)} data-sb-oneri={o.tur}>
          <Icerik>{o.ad}</Icerik>
          <small>{t(o.tur === "kisi" ? "sbOneriKisi" : o.tur === "sehir" ? "sbOneriSehir" : "sbTurBaslik")}</small>
        </li>
      ))}
    </ul>
  );
}

/*
 * Belgenin temiz okunuşu (baskı, Word, e-posta, Planı gönder): ProseMirror JSON'undan HTML. Bölüm başlığı
 * kırmızı ortalı ya da yeşil (h2), ara başlık altı çizili (h3), gün başlığı (h4) kurumun çıktısındaki gibi;
 * çip satırı sarmalayıcının okunuşu (bağlamdan).
 */
export function SerbestIcerik({ json }: { json?: PmDugum }) {
  return <>{(json?.content ?? []).map((n, i) => <TemizDugum key={i} n={n} />)}</>;
}
const hizasi = (n: PmDugum) => (n.attrs?.textAlign ? { textAlign: n.attrs.textAlign as "right" | "center" | "left" } : undefined);
function TemizDugum({ n }: { n: PmDugum }): ReactNode {
  const b = useContext(CipBag);
  const ic = (n.content ?? []).map((x, i) => <TemizDugum key={i} n={x} />);
  switch (n.type) {
    case "paragraph":
      return <p style={hizasi(n)}>{ic.length ? ic : <br />}</p>;
    case "heading":
      // Ortalı bölüm başlığı kurumun kırmızı başlığı (الأجندة اليومية gibi), öbürü yeşil.
      return n.attrs?.level === 2 ? (
        <h2 className={n.attrs?.textAlign === "center" ? "kirmizi ortali" : "yesil"} style={hizasi(n)}>
          {ic}
        </h2>
      ) : n.attrs?.level === 4 ? (
        <h4 className="gun" style={hizasi(n)}>
          {ic}
        </h4>
      ) : (
        <h3 style={hizasi(n)}>{ic}</h3>
      );
    case "bulletList":
      return <ul>{ic}</ul>;
    case "orderedList":
      return <ol>{ic}</ol>;
    case "listItem":
      return <li>{ic}</li>;
    case "hardBreak":
      return <br />;
    case CIP: {
      // Birden çok satırlı bloklar (beklenen paketler, Weekly'nin canlı/nafize ve özel yayın blokları) kendi paragraflarıyla.
      const tur = String(n.attrs?.tur);
      const ic = b?.satir(tur, String(n.attrs?.kayitId));
      return ["bkl", "hcn", "hoz"].includes(tur) ? <div>{ic}</div> : <p>{ic}</p>;
    }
    case "text": {
      let x: ReactNode = n.text;
      for (const m of n.marks ?? []) {
        if (m.type === "bold") x = <b>{x}</b>;
        else if (m.type === "italic") x = <i>{x}</i>;
        else if (m.type === "underline") x = <u>{x}</u>;
        else if (m.type === "strike") x = <s>{x}</s>;
      }
      return x;
    }
    default:
      return ic.length ? <>{ic}</> : dugumMetni(n) || null;
  }
}

/* Kayıttaki belgenin temiz okunuşu (Planı gönder pencereleri; belge açık olmasa da). */
export function KayitliIcerik({ belgeId }: { belgeId: string }) {
  const v = useVeri();
  const json = useMemo(() => belgeninJsonu(serbestBelgeBul(v, belgeId)), [v, belgeId]);
  return <SerbestIcerik json={json} />;
}
