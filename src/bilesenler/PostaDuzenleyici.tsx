import { Mark, Node } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { EditorContent, NodeViewWrapper, ReactNodeViewRenderer, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Baseline, Bold, Eraser, Highlighter, Italic, Underline } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useDil } from "../dil";
import { FON_RENKLERI, TABLO_DUGUMU, YAZI_RENKLERI, belgeMetni, metindenBelge, type PostaBelgesi } from "../postaBicim";
import { icerikYonu, ornekDili } from "../ornekDili";
import type { PostaMetniOz } from "./PostaMetni";

/*
 * Postanın gövdesi: gideceği haliyle düz kâğıtta yazılır (kullanıcı: kalın, renk, fon gibi temel biçimler; işler
 * karışmasın). Bilerek az: başlık, liste, hizalama yok. Stok görevlendirmesinde tablo metnin içinde tek düğüm,
 * hücreleri kayda yazar (TakdirListesi). Belgenin biçimi ve HTML'i postaBicim.ts'te. Lazy yüklenir (TipTap).
 */
const renkIsareti = (name: "renk" | "fon", ozellik: "color" | "background") =>
  Mark.create({
    name,
    addAttributes: () => ({ c: { default: null } }),
    // Yapıştırılan yabancı renk alınmaz: yalnız paletten verilen.
    parseHTML: () => [{ tag: `span[data-${name}]`, getAttrs: (el) => ({ c: (el as HTMLElement).getAttribute(`data-${name}`) }) }],
    renderHTML: ({ mark }) => ["span", { [`data-${name}`]: mark.attrs.c, style: `${ozellik}:${mark.attrs.c}` }, 0],
  });

const TabloBaglami = createContext<ReactNode>(null);
function TabloGorunumu() {
  return (
    <NodeViewWrapper className="posta-tablo" contentEditable={false}>
      {useContext(TabloBaglami)}
    </NodeViewWrapper>
  );
}
const TabloDugumu = Node.create({
  name: TABLO_DUGUMU,
  group: "block",
  atom: true,
  selectable: false,
  parseHTML: () => [{ tag: "div[data-posta-tablo-yeri]" }],
  renderHTML: () => ["div", { "data-posta-tablo-yeri": "" }],
  // Hücredeki tık ve tuşlar tablonun: düzenleyici imleci kapmasın.
  addNodeView: () => ReactNodeViewRenderer(TabloGorunumu, { stopEvent: () => true }),
  addProseMirrorPlugins() {
    const tur = this.type;
    return [
      new Plugin({
        // Metinle birlikte silinen tablo sona geri gelir: görev postası tablosuz gitmez.
        appendTransaction(trs, eski, yeni) {
          if (!trs.some((t) => t.docChanged)) return null;
          const var_ = (d: typeof yeni.doc) => {
            let n = 0;
            d.forEach((x) => (n += x.type === tur ? 1 : 0));
            return n;
          };
          return var_(eski.doc) && !var_(yeni.doc) ? yeni.tr.insert(yeni.doc.content.size, tur.create()) : null;
        },
      }),
    ];
  },
});

export default function PostaDuzenleyici({ metin, icerik, vurgular, degistir, tablo, etiket, veri, devre }: PostaMetniOz) {
  const { t } = useDil();
  const [palet, setPalet] = useState<"renk" | "fon" | null>(null);
  // Son verdiğimiz belge: üst bileşenden aynısı geri gelince yeniden kurulmaz (imleç başa dönmesin).
  const verilen = useRef<PostaBelgesi | undefined>(undefined);
  const degistirRef = useRef(degistir);
  degistirRef.current = degistir;
  const hedef = () => icerik ?? metindenBelge(metin, vurgular, !!tablo);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ blockquote: false, bulletList: false, orderedList: false, listItem: false, listKeymap: false, heading: false, code: false, codeBlock: false, horizontalRule: false, link: false, strike: false, trailingNode: false }),
      renkIsareti("renk", "color"),
      renkIsareti("fon", "background"),
      TabloDugumu,
    ],
    content: hedef(),
    editable: !devre,
    editorProps: { attributes: { class: "posta-yazi", dir: icerikYonu(), lang: ornekDili(), role: "textbox", "aria-multiline": "true", "aria-label": etiket, ...veri } },
    onUpdate: ({ editor: e }) => {
      const b = e.getJSON() as unknown as PostaBelgesi;
      verilen.current = b;
      degistirRef.current(belgeMetni(b), b);
    },
  });
  const vurguAnahtari = JSON.stringify(vurgular ?? null);
  useEffect(() => {
    // Lazy yüklemede ilk kurulan düzenleyici ekrana gelmeden atılabiliyor; yenisi gelince burası yeniden çalışır.
    if (!editor || editor.isDestroyed || (icerik && icerik === verilen.current)) return;
    editor.commands.setContent(hedef() as never, { emitUpdate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, icerik, icerik ? "" : metin, icerik ? "" : vurguAnahtari]);
  const hal = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: !!e?.isActive("bold"),
      italic: !!e?.isActive("italic"),
      underline: !!e?.isActive("underline"),
      renk: e?.getAttributes("renk").c as string | undefined,
      fon: e?.getAttributes("fon").c as string | undefined,
    }),
  });
  if (!editor || editor.isDestroyed) return null;
  const dugme = (ad: string, ikon: ReactNode, basili: boolean, f: () => void, anahtar: string, renk?: string) => (
    // Basınca seçim kaybolmasın: odak yazıda kalır.
    <button type="button" className="posta-arac-dugme" aria-pressed={basili} title={ad} aria-label={ad} onMouseDown={(e) => e.preventDefault()} onClick={f} data-posta-bicim={anahtar} style={renk ? { borderBlockEndColor: renk } : undefined}>
      {ikon}
    </button>
  );
  const renkVer = (tur: "renk" | "fon", c: string | null) => {
    if (c) editor.chain().focus().setMark(tur, { c }).run();
    else editor.chain().focus().unsetMark(tur, { extendEmptyMarkRange: true }).run();
    setPalet(null);
  };
  return (
    <div className="posta-duzenleyici">
      {!devre && (
        <div className="posta-arac" role="toolbar" aria-label={t("pbBicim")}>
          {dugme(t("pbKalin"), <Bold size={16} />, !!hal?.bold, () => editor.chain().focus().toggleBold().run(), "kalin")}
          {dugme(t("pbItalik"), <Italic size={16} />, !!hal?.italic, () => editor.chain().focus().toggleItalic().run(), "italik")}
          {dugme(t("pbAlti"), <Underline size={16} />, !!hal?.underline, () => editor.chain().focus().toggleUnderline().run(), "alti")}
          {dugme(t("pbRenk"), <Baseline size={16} />, palet === "renk", () => setPalet(palet === "renk" ? null : "renk"), "renk", hal?.renk)}
          {dugme(t("pbFon"), <Highlighter size={16} />, palet === "fon", () => setPalet(palet === "fon" ? null : "fon"), "fon", hal?.fon)}
          {dugme(t("pbTemizle"), <Eraser size={16} />, false, () => editor.chain().focus().unsetAllMarks().run(), "temizle")}
          {palet && (
            <div className="posta-palet" role="group" aria-label={t(palet === "renk" ? "pbRenk" : "pbFon")} data-posta-palet={palet}>
              {(palet === "renk" ? YAZI_RENKLERI : FON_RENKLERI).map((c) => (
                <button key={c} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => renkVer(palet, c)} aria-label={c} title={c} data-posta-renk={c}>
                  <i style={{ background: c }} />
                </button>
              ))}
              <button type="button" className="posta-palet-yok" onMouseDown={(e) => e.preventDefault()} onClick={() => renkVer(palet, null)} data-posta-renk="yok">
                {t("pbYok")}
              </button>
            </div>
          )}
        </div>
      )}
      <TabloBaglami.Provider value={tablo}>
        <EditorContent editor={editor} />
      </TabloBaglami.Provider>
    </div>
  );
}
