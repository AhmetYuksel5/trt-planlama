import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { EditorContent, NodeViewWrapper, ReactNodeViewRenderer, useEditor, useEditorState, type Editor, type NodeViewProps } from "@tiptap/react";
import { Extension, Node, getSchema, mergeAttributes, type AnyExtension } from "@tiptap/core";
import { Plugin, type Transaction } from "@tiptap/pm/state";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Collaboration from "@tiptap/extension-collaboration";
import CollaborationCaret from "@tiptap/extension-collaboration-caret";
import { prosemirrorJSONToYXmlFragment, yXmlFragmentToProsemirrorJSON, ySyncPluginKey } from "@tiptap/y-tiptap";
import * as Y from "yjs";
import { Awareness } from "y-protocols/awareness";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  ClipboardCopy,
  Eraser,
  ExternalLink,
  FileDown,
  Italic,
  List,
  ListOrdered,
  Lock,
  Package,
  Plane,
  Printer,
  Redo2,
  Underline,
  Undo2,
  X,
} from "lucide-react";
import { GeriBag } from "../../bilesenler/GeriBag";
import GeriAlDugmesi from "../../bilesenler/GeriAl";
import { PlanBasiKalibi } from "../../bilesenler/PlanBasi";
import { PlanGonderDugmesi } from "../../bilesenler/PlanGonder";
import { Bos, PaketDurumRozeti, Pencere, bildir } from "../../bilesenler/Parcalar";
import { epostaHtml, wordIndir, zenginKopyala } from "../../bilesenler/indir";
import { ciktiTarihi, kisaGunAdi, metin, sureYaz, tarihYaz, useDil, type Anahtar } from "../../dil";
import { TBC, bicimEki, ekipAdi, hareketTuruBelge, kisiAr, paketMuhabirAdi, paketYeri } from "../../etiketler";
import { serbestBaslikBagla, serbestDurumYaz, serbestVarlikSil, serbestVarlikYaz } from "../../eylemler";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import {
  CIP,
  belgeCipleri,
  belgedeOlmayanlar,
  bloklardanIcerik,
  dugumMetni,
  ekipKayitlari,
  haftalikEkler,
  oncekiIcerik,
  serbestBelgeBul,
  tazeVarliklar,
  yapidanIcerik,
  yazanRengi,
  type BlokKaynagi,
  type CipTuru,
  type PmDugum,
} from "../../serbestBelge";
import { vardiyaYaz } from "../../tarih";
import { ekipGorevAdi } from "../../yapi";
import { getir, kisiBul, paketBul, useVeri, type Gorevlendirme, type Kisi, type NextDayPlan, type Paket, type SerbestBlok } from "../../veri";
import { planIcerikDuzenler, planOperasyonDuzenler } from "../../yetki";
import { onayla } from "../belge/Parcalar";
import { ekipSirasi, gorevEkibi } from "./Bolumler";
import { GorevlendirmeFormu, PaketFormu } from "./Formlar";
import { useNdAdimlari, useSiradakiIs } from "./Plan";

/**
 * Next Day'in serbest belgesi (kullanıcı: plan Word dosyası gibi açılıp serbest yazılsın, üstte genel
 * geçer biçimler; sistemin zorunlu istediği şey otomasyonla girsin; bir seçenek olarak). Düzenleyici
 * TipTap (ProseMirror), içerik Yjs belgesi: iki kişinin yazdığı birbirini ezmeden birleşir, öbür
 * yazanların imleci adlarıyla metnin üstünde (kullanıcı: Google Drive'daki mantık). Takip gereken iki
 * şey çip: PKG ve muhabir hareketi, gerçek kayda bağlı. Ekip kayıttan, kilitli. Okuma kuralları
 * serbestBelge.ts. Bu dosya ayrı parça (Plan.tsx'te lazy): düzenleyici ve yjs yalnız burada yükleniyor.
 */

type SbPencere = { tur: "pkg"; mevcut?: Paket; pbId?: string } | { tur: "hareket"; mevcut?: Gorevlendirme };
const c = (k: Anahtar) => metin(k, ciktiDili());
const ALAN = "default";
/* Yjs güncellemesi bu kaynakla uygulanınca kayıttan gelmiştir, geri yazılmaz. */
const UZAK = "uzak";
const YAZ_BEKLEME = 700;
const VARLIK_YENILE = 15_000;

/* --- base64 (Yjs durumu kayıtta metin) --- */
const b64 = (u: Uint8Array) => {
  let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
};
const b64Coz = (s: string) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0));

/* --- Düzenleyicinin şeması --- */

/*
 * Blok kaynağı (dünün belgesinden, Weekly'den): paragraf, başlık ve çipte `kaynak`. Yerel düzenleme
 * değen bloğun kaynağını siler (dünden gelen, yazılınca bugünün olur); öbür yazandan gelen değişiklik
 * (y-sync) silmez, yoksa bir kişinin yazdığı herkeste ayrıca işlenirdi.
 */
const KaynakIzi = Extension.create({
  name: "kaynakIzi",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          kaynak: {
            default: null,
            parseHTML: (el) => el.getAttribute("data-kaynak"),
            renderHTML: (a) => (a.kaynak ? { "data-kaynak": a.kaynak } : {}),
          },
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
    ];
  },
});

/* Çip düğümü: blok, bölünmez; içeriği gerçek kayıttan çizilir (CipGorunumu). */
const PlanCip = Node.create({
  name: CIP,
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  addAttributes() {
    return {
      tur: { default: "pkg" },
      kayitId: { default: "" },
      kaynak: { default: null },
    };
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

/* Şema (ilk içerik bundan Yjs'e yazılıyor; düzenleyiciyle aynı olmalı). Kod, alıntı ve bağlantı yok: plan metni. */
const temelUzantilar = (): AnyExtension[] => [
  StarterKit.configure({ undoRedo: false, code: false, codeBlock: false, blockquote: false, horizontalRule: false, link: false, heading: { levels: [2, 3] } }),
  TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["right", "center", "left"] }),
  KaynakIzi,
  PlanCip,
];
let sema: ReturnType<typeof getSchema> | null = null;
const semasi = () => (sema ??= getSchema(temelUzantilar()));

/* Kayıttaki belgenin JSON'u: Yjs durumu ya da birinci sürümün parçaları. */
const belgeninJsonu = (b: { yjs?: string; bloklar?: SerbestBlok[] } | undefined): PmDugum | undefined => {
  if (b?.yjs) {
    const y = new Y.Doc();
    Y.applyUpdate(y, b64Coz(b.yjs));
    return yXmlFragmentToProsemirrorJSON(y.getXmlFragment(ALAN)) as PmDugum;
  }
  if (b?.bloklar) return bloklardanIcerik(b.bloklar);
  return undefined;
};

/*
 * İlk içeriğin Yjs durumu. Sabit istemci kimliğiyle: iki tarayıcı aynı anda kurarsa aynı kimlikli
 * aynı içerik çıkar, birleşince çift olmaz.
 */
const ilkDurum = (json: PmDugum, haftalik: string[]) => {
  const y = new Y.Doc();
  y.clientID = 1;
  prosemirrorJSONToYXmlFragment(semasi(), json, y.getXmlFragment(ALAN));
  const m = y.getMap<boolean>("haftalik");
  for (const id of haftalik) m.set(id, true);
  return b64(Y.encodeStateAsUpdate(y));
};

/* Gelen durumda bizim bildiğimiz ama onda olmayan bir şey var mı: varsa yeniden yazarız (son yazan ötekini ezmesin). */
const bizdeFazlaVar = (doc: Y.Doc, gelen: Uint8Array) => {
  const fark = Y.decodeUpdate(Y.encodeStateAsUpdate(doc, Y.encodeStateVectorFromUpdate(gelen)));
  return fark.structs.length > 0 || fark.ds.clients.size > 0;
};

/* --- Çiplerin bağlamı (düğüm görünümü portalla çiziliyor, bağlam geçiyor) --- */
interface CipBaglami {
  duzenler: boolean;
  ac: (p: SbPencere) => void;
}
const CipBag = createContext<CipBaglami | null>(null);

export default function SerbestPlan({ ben, plan, secim }: { ben: Kisi; plan: NextDayPlan; secim: ReactNode }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const icerik = planIcerikDuzenler(ben, plan);
  const operasyon = planOperasyonDuzenler(ben, plan);
  const belge = serbestBelgeBul(v, plan.id);
  const [pencere, setPencere] = useState<SbPencere | null>(null);
  const [json, setJson] = useState<PmDugum | undefined>(undefined);
  const [kopyalandi, setKopyalandi] = useState(false);
  const odaklandi = useRef(false);
  const is = useSiradakiIs(ben, plan);
  const adimlar = useNdAdimlari(plan);

  // Plan başına bir Yjs belgesi ve "kim nerede" (awareness).
  const ydoc = useMemo(() => new Y.Doc(), [plan.id]);
  const awareness = useMemo(() => new Awareness(ydoc), [ydoc]);
  useEffect(
    () => () => {
      awareness.destroy();
      ydoc.destroy();
    },
    [awareness, ydoc],
  );

  /*
   * Kayıt ↔ Yjs. Kayıttaki durum gelince belgeye uygulanır (UZAK kaynağıyla, geri yazılmaz). Yerel
   * değişiklik kısa beklemeyle yazılır; yazılan, kayıttakiyle bizimkinin birleşimi (mergeUpdates):
   * arada başkası yazdıysa onunki de içinde. Gelen durumda bizdeki bir şey eksikse (aynı anda yazıldı,
   * sunucuda son yazan kazandı) yeniden yazılır: iki taraf da sonunda aynı belgeye varır.
   */
  const zaman = useRef<number | undefined>(undefined);
  const yazRef = useRef(() => {});
  yazRef.current = () => {
    window.clearTimeout(zaman.current);
    zaman.current = undefined;
    if (!icerik) return;
    const benimki = Y.encodeStateAsUpdate(ydoc);
    const kayitli = serbestBelgeBul(getir(), plan.id)?.yjs;
    serbestDurumYaz(ben, plan.id, b64(kayitli ? Y.mergeUpdates([b64Coz(kayitli), benimki]) : benimki));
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
    if (icerik && bizdeFazlaVar(ydoc, gelen)) planlaRef.current();
  }, [belge?.yjs, ydoc, icerik]);
  useEffect(() => {
    const f = (_: Uint8Array, kaynak: unknown) => {
      if (kaynak !== UZAK) planlaRef.current();
    };
    ydoc.on("update", f);
    return () => {
      ydoc.off("update", f);
      // Sayfadan çıkarken bekleyen yazı gitmesin.
      if (zaman.current !== undefined) yazRef.current();
    };
  }, [ydoc]);

  /*
   * İlk açılış: önceki planın belgesi (soluk) ya da planın kendi içeriği Yjs'e yazılır. Birinci
   * sürümün parçalarıyla kayıtlı belge de bir kez Yjs'e çevrilir.
   */
  useEffect(() => {
    if (!icerik || belge?.yjs) return;
    const d = getir();
    if (belge?.bloklar) {
      serbestDurumYaz(ben, plan.id, ilkDurum(bloklardanIcerik(belge.bloklar), []));
      return;
    }
    const onceki = (d.serbestBelgeler ?? [])
      .map((b) => ({ b, p: d.planlar.find((x) => x.id === b.planId) }))
      .filter((x) => x.p && x.p.tarih < plan.tarih && (x.b.yjs || x.b.bloklar?.length))
      .sort((a, b) => b.p!.tarih.localeCompare(a.p!.tarih))[0];
    const oncekiJson = onceki && belgeninJsonu(onceki.b);
    if (onceki && oncekiJson) serbestDurumYaz(ben, plan.id, ilkDurum(oncekiIcerik(d, plan, oncekiJson), []), onceki.b.id);
    else {
      const y = yapidanIcerik(d, plan);
      serbestDurumYaz(ben, plan.id, ilkDurum(y.belge, y.haftalik));
    }
  }, [icerik, belge, ben, plan]);

  const renk = yazanRengi(ben.id);
  const acRef = useRef<(tur: SbPencere["tur"]) => void>(() => {});
  const editor = useEditor(
    {
      extensions: [
        ...temelUzantilar(),
        Collaboration.configure({ document: ydoc, field: ALAN }),
        CollaborationCaret.configure({ provider: { awareness }, user: { name: ad(ben), color: renk } }),
      ],
      editable: icerik,
      editorProps: {
        attributes: { class: "sb-duzenleyici", dir: ciktiYonu(), lang: ciktiDili(), "aria-label": t("sbMetin"), "data-sb-duzenleyici": "" },
        // "/pkg" ya da "/h" yazılıp Enter: satır silinir, ilgili form açılır, çip o satırın yerine girer.
        handleKeyDown: (view, e) => {
          if (e.key !== "Enter" || e.shiftKey) return false;
          const $f = view.state.selection.$from;
          const s = $f.parent.textContent.trim().toLocaleLowerCase();
          const tur = /^\/(p|pk|pkg)$/.test(s) ? "pkg" : /^\/(h|ha|har|hareket|m)$/.test(s) ? "hareket" : null;
          if (!tur || !$f.parent.isTextblock) return false;
          view.dispatch(view.state.tr.delete($f.start(), $f.end()));
          acRef.current(tur);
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
    editor?.setEditable(icerik);
  }, [editor, icerik]);

  /*
   * Weekly'den gelenler (kullanıcı: kendiliğinden gelsin, olmazsa olmaz): plana aktarılmış ve belgede
   * olmayan kalem aktarımın başlığının bölümünün sonuna (başlık belgede yoksa sona, başlığıyla) Weekly
   * işaretiyle girer. Alınanlar Yjs'te (`haftalik` haritası): iki tarayıcı aynı kalemi iki kez eklemesin.
   */
  useEffect(() => {
    if (!editor || !icerik || !yuklendi) return;
    const alinan = ydoc.getMap<boolean>("haftalik");
    const ekler = haftalikEkler(v, plan, new Set(alinan.keys()));
    for (const ek of ekler) {
      const doc = editor.state.doc;
      let yer = doc.content.size;
      let bulundu = -1;
      if (ek.baslikAdi)
        doc.forEach((n, pos) => {
          if (n.type.name !== "heading") return;
          if (bulundu >= 0) {
            if (yer === doc.content.size && pos > bulundu) yer = pos;
          } else if (n.textContent.trim() === ek.baslikAdi!.trim()) bulundu = pos;
        });
      const dugumler = ek.baslikAdi && bulundu < 0 ? [{ type: "heading", attrs: { level: 3, kaynak: "haftalik" }, content: [{ type: "text", text: ek.baslikAdi }] }, ...ek.dugumler] : ek.dugumler;
      editor.chain().insertContentAt(yer, dugumler).setMeta("kaynakKorunsun", true).run();
      ydoc.transact(() => alinan.set(ek.kalemId, true));
    }
  }, [editor, icerik, yuklendi, v, plan, ydoc]);

  /*
   * Varlık: kendi imlecimiz kayda (kısa beklemeyle ve 15 sn'de bir), öbür yazanlarınki kayıttan
   * awareness'e; imleçleri CollaborationCaret çiziyor.
   */
  const varlikYazRef = useRef(() => {});
  varlikYazRef.current = () => {
    const imlec = awareness.getLocalState()?.cursor;
    serbestVarlikYaz(ben, plan.id, ydoc.clientID, imlec ? JSON.parse(JSON.stringify(imlec)) : undefined);
  };
  const yazar = icerik || operasyon;
  useEffect(() => {
    if (!yazar) return;
    varlikYazRef.current();
    const aralik = window.setInterval(() => varlikYazRef.current(), VARLIK_YENILE);
    let bekle: number | undefined;
    const f = (_: unknown, kaynak: unknown) => {
      if (kaynak !== "local") return;
      window.clearTimeout(bekle);
      bekle = window.setTimeout(() => varlikYazRef.current(), 600);
    };
    awareness.on("update", f);
    return () => {
      window.clearInterval(aralik);
      window.clearTimeout(bekle);
      awareness.off("update", f);
      serbestVarlikSil(ben, plan.id, ydoc.clientID);
    };
  }, [awareness, yazar, ben, plan.id, ydoc]);
  const yazanlar = tazeVarliklar(v, plan.id, Date.now()).filter((x) => x.istemci !== ydoc.clientID);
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

  const ac = (tur: SbPencere["tur"]) => {
    if (tur === "hareket") return setPencere({ tur });
    // Paketin başlığı: imlecin üstündeki son başlık (kullanıcı: hangi başlığın altındaysa klasikte de orada).
    let adi: string | undefined;
    if (editor && odaklandi.current) {
      const sira = editor.state.selection.$from.index(0);
      editor.state.doc.forEach((n, _, i) => {
        if (i <= sira && n.type.name === "heading" && n.textContent.trim()) adi = n.textContent.trim();
      });
    }
    setPencere({ tur, pbId: adi ? (serbestBaslikBagla(ben, plan.id, adi) ?? undefined) : undefined });
  };
  acRef.current = ac;

  /* Çip imlecin bloğunun altına; imleç boş satırdaysa o satırın yerine. Düzenleyiciye hiç girilmediyse sona. */
  const cipEkle = (tur: CipTuru, kayitId: string) => {
    if (!editor) return;
    const { state } = editor;
    const dugum = { type: CIP, attrs: { tur, kayitId, kaynak: null } };
    if (!odaklandi.current) {
      editor.chain().insertContentAt(state.doc.content.size, dugum).run();
      return;
    }
    const $f = state.selection.$from;
    if ($f.depth < 1) {
      editor.chain().insertContentAt(state.selection.from, dugum).run();
      return;
    }
    const blok = $f.node(1);
    const bos = blok.type.name === "paragraph" && blok.content.size === 0;
    editor
      .chain()
      .insertContentAt(bos ? { from: $f.before(1), to: $f.after(1) } : $f.after(1), dugum)
      .run();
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
  const cipler = belgeCipleri(json);
  const disarda = belgedeOlmayanlar(v, plan, cipler);

  const temiz = useRef<HTMLElement>(null);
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
  const baslik = `${t("nextday")} · ${tarihYaz(plan.tarih, dil, "kisa")} ${kisaGunAdi(plan.tarih, dil)}`;
  const baglam = useMemo<CipBaglami>(() => ({ duzenler: icerik, ac: setPencere }), [icerik]);
  // Gönderilen ve kopyalanan belge: temiz kopya (Planı gönder de bunu gönderir; kullanıcı).
  const temizBelge = (ref: RefObject<HTMLElement | null>) => (
    <article className="cikti sb-temiz" ref={ref} dir={ciktiYonu()} lang={ciktiDili()} data-sb-temiz>
      <h1>
        {c("nextday")} · {ciktiTarihi(plan.tarih, ciktiDili())}
      </h1>
      <EkipBolumu plan={plan} temiz />
      <SerbestIcerik json={json} />
    </article>
  );

  return (
    <CipBag.Provider value={baglam}>
      <div className="serbest-plan" data-serbest-plan>
        <div className="yazdirma-gizle">
          <PlanBasiKalibi
            geri={<GeriBag ikon href="#/nextday" metin={t("nextdayPlanlari")} />}
            baslik={baslik}
            uc={
              <>
                {(icerik || operasyon) && <GeriAlDugmesi ben={ben} planId={plan.id} />}
                <PlanGonderDugmesi ben={ben} hedef={{ tur: "nextday", plan }} onizleme={temizBelge} />
              </>
            }
            adimlar={adimlar}
            metin={is.metin}
            dugmeler={is.dugmeler}
            araclar={secim}
          />
          <div className="sb-arac" role="toolbar" aria-label={t("sbBicim")} data-sb-arac>
            {editor && icerik && <BicimCubugu editor={editor} />}
            {icerik && (
              <span className="sb-arac-grup">
                <button type="button" className="sb-dugme sb-yazili" onClick={() => ac("pkg")} title={t("paketOnerisiEkle")} data-sb-ekle="pkg">
                  <Package size={16} /> {t("sbPkgEkle")}
                </button>
                <button type="button" className="sb-dugme" onClick={() => ac("hareket")} title={t("sbHareket")} aria-label={t("sbHareket")} data-sb-ekle="hareket">
                  <Plane size={16} />
                </button>
                {dunden && (
                  <button type="button" className="sb-dugme" onClick={onayla(t("sbTemizleSoru"), temizle)} title={t("sbTemizle")} aria-label={t("sbTemizle")} data-sb-temizle>
                    <Eraser size={16} />
                  </button>
                )}
              </span>
            )}
            <span className="bosluk-esnek" />
            {yazanlar.length > 0 && (
              <span className="sb-yazanlar" data-sb-yazanlar={yazanlar.length}>
                {yazanlar.map((x) => {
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
              <button type="button" className="sb-dugme" onClick={() => wordIndir(`next-day-${plan.tarih}`, baslik, temiz.current?.innerHTML ?? "")} title={t("wordIndir")} aria-label={t("wordIndir")} data-sb-word>
                <FileDown size={16} />
              </button>
              <button type="button" className="sb-dugme" onClick={() => window.print()} title={t("yazdir")} aria-label={t("yazdir")} data-sb-yazdir>
                <Printer size={16} />
              </button>
            </span>
          </div>

          <article className="cikti sb-kagit" dir={ciktiYonu()} lang={ciktiDili()} data-sb-kagit>
            <h1 className="sb-kagit-bas">
              {c("nextday")} · {ciktiTarihi(plan.tarih, ciktiDili())}
            </h1>
            <EkipBolumu plan={plan} />
            {!belge && !icerik ? <Bos metin={t("sbBelgeYok")} /> : <EditorContent editor={editor} />}
          </article>

          {icerik && (disarda.paketler.length > 0 || disarda.hareketler.length > 0) && (
            <section className="sb-disarda" data-sb-disarda>
              <h2>{t("sbBelgedeYok")}</h2>
              <ul>
                {disarda.paketler.map((p) => (
                  <li key={p.id} data-sb-disarda-pkg={p.id}>
                    <Icerikli>
                      <PaketOkunusu p={p} />
                    </Icerikli>
                    <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => cipEkle("pkg", p.id)} data-sb-yerlestir>
                      {t("sbBelgeyeEkle")}
                    </button>
                  </li>
                ))}
                {disarda.hareketler.map((g) => (
                  <li key={g.id} data-sb-disarda-hareket={g.id}>
                    <Icerikli>
                      <HareketOkunusu g={g} />
                    </Icerikli>
                    <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => cipEkle("hareket", g.id)} data-sb-yerlestir>
                      {t("sbBelgeyeEkle")}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Baskı, Word ve e-posta kopyası bu temiz kopyadan: araç çubuğu, renkli şerit ve çip denetimleri yok. */}
        <div className="cikti-sarici belge-temiz" aria-hidden="true">
          {temizBelge(temiz)}
        </div>

        {pencere?.tur === "pkg" && (
          <Pencere baslik={t(pencere.mevcut ? "duzenle" : "paketOnerisiEkle")} kapat={() => setPencere(null)}>
            <PaketFormu plan={plan} planBaslikId={pencere.mevcut ? pencere.mevcut.planBaslikId : pencere.pbId} mevcut={pencere.mevcut} kapat={() => setPencere(null)} kaydedildi={(id) => cipEkle("pkg", id)} />
          </Pencere>
        )}
        {pencere?.tur === "hareket" && (
          <Pencere baslik={t(pencere.mevcut ? "hareketDuzenle" : "yeniHareket")} kapat={() => setPencere(null)}>
            <GorevlendirmeFormu plan={plan} mevcut={pencere.mevcut} kapat={() => setPencere(null)} kaydedildi={(id) => cipEkle("hareket", id)} />
          </Pencere>
        )}
      </div>
    </CipBag.Provider>
  );
}

/*
 * Biçim çubuğu (kullanıcı: yukarıda biçim kısmı, genel geçer şeyler): paragraf / ara başlık / bölüm başlığı,
 * kalın, italik, altı çizili, madde ve numaralı liste, hizalama, geri al ve yinele (Yjs'in geri alması:
 * yalnız kendi yazdığını geri alır, başkasınınkini değil).
 */
function BicimCubugu({ editor }: { editor: Editor }) {
  const { t } = useDil();
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      kalin: e.isActive("bold"),
      italik: e.isActive("italic"),
      alti: e.isActive("underline"),
      madde: e.isActive("bulletList"),
      numara: e.isActive("orderedList"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      sag: e.isActive({ textAlign: "right" }),
      orta: e.isActive({ textAlign: "center" }),
      sol: e.isActive({ textAlign: "left" }),
      geri: e.can().undo(),
      ileri: e.can().redo(),
    }),
  });
  const zincir = () => editor.chain().focus();
  // Düğmeye basınca seçim kaybolmasın (mousedown odak almasın).
  const d = (etkin: boolean, ikon: ReactNode, etiket: Anahtar, f: () => void, veri: string, kapali = false) => (
    <button type="button" className={`sb-dugme${etkin ? " etkin" : ""}`} aria-pressed={etkin} title={t(etiket)} aria-label={t(etiket)} onMouseDown={(e) => e.preventDefault()} onClick={f} disabled={kapali} data-sb-bicim={veri}>
      {ikon}
    </button>
  );
  const tur = s.h2 ? "h2" : s.h3 ? "h3" : "p";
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
          else zincir().setHeading({ level: x === "h2" ? 2 : 3 }).run();
        }}
        data-sb-bicim="tur"
      >
        <option value="p">{t("sbParagraf")}</option>
        <option value="h3">{t("sbAraBaslik")}</option>
        <option value="h2">{t("sbBolumBasligi")}</option>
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

/* Arapça içerik bloğu (belgenin dışındaki listede): yön içeriğin. */
function Icerikli({ children }: { children: ReactNode }) {
  return (
    <span className="sb-icerik" dir={ciktiYonu()} lang={ciktiDili()}>
      {children}
    </span>
  );
}

/*
 * Ekip kilitli: staffing postasından ya da rotadan plana yazılan ekip (kullanıcı: ekipler
 * otomatik gelir, değişmez). Belgede düzenlenmez; değişiklik ekibin kendi yerinde.
 */
function EkipBolumu({ plan, temiz }: { plan: NextDayPlan; temiz?: boolean }) {
  const { t } = useDil();
  const v = useVeri();
  const satirlar = ekipSirasi(plan)
    .map((g) => ({ g, uyeler: gorevEkibi(plan, g) }))
    .filter((x) => x.uyeler.length);
  if (temiz && !satirlar.length) return null;
  return (
    <section className={temiz ? undefined : "sb-kilitli"} data-sb-ekip={temiz ? undefined : ""}>
      <h2 className="yesil">
        {c("calismaEkibi")}
        {!temiz && (
          <span className="sb-kilit" title={t("sbKilitli")} aria-label={t("sbKilitli")}>
            <Lock size={14} />
          </span>
        )}
      </h2>
      {!satirlar.length && <p className="sonuk-yazi">{t("ekipBos")}</p>}
      {satirlar.map(({ g, uyeler }) => (
        <p key={g}>
          <b>{ekipGorevAdi(g)}: </b>
          {uyeler.map((e) => `${ekipAdi(kisiBul(v, e.kisiId))} ${vardiyaYaz(e.vardiya)}`.trim()).join(" | ")}
        </p>
      ))}
    </section>
  );
}

/* PKG satırının okunuşu: "YER / Strap / muhabir" ve biçim; çıktıdaki satır gibi. */
function PaketOkunusu({ p }: { p: Paket }) {
  const v = useVeri();
  const muhabir = paketMuhabirAdi(p, (id) => kisiAr(kisiBul(v, id))) || (p.muhabirTbc ? TBC : "");
  return (
    <>
      <b>{paketYeri(p)} / </b>
      {p.baslik}
      {muhabir && ` / ${muhabir}`} <b>{bicimEki(p.bicim) || "PKG"}</b>
    </>
  );
}
/* Hareketin satırı; ekipli görevlendirmede bütün ekip, görevleriyle ("ad (مصور)، ad"). */
function HareketOkunusu({ g }: { g: Gorevlendirme }) {
  const v = useVeri();
  const ekip = ekipKayitlari(v, g.id);
  const kisiler =
    ekip.length > 1 || ekip[0]?.gorev || g.ekipElle?.length
      ? [...ekip.map((x) => ({ ad: kisiAr(kisiBul(v, x.kisiId)), gorev: x.gorev })), ...(g.ekipElle ?? [])].map((x) => (x.gorev ? `${x.ad} (${x.gorev})` : x.ad)).join("، ")
      : kisiAr(kisiBul(v, g.kisiId));
  return (
    <>
      <b>{g.yer} / </b>
      {kisiler} / {hareketTuruBelge(g)} / {sureYaz(g.baslangic, g.bitis, ciktiDili())}
    </>
  );
}

/*
 * Çip düğümünün görünümü: gerçek kayda bağlı satır. PKG değerlendirmedeyken formu açılır, ilerlemişse
 * paketin sayfası. Silmek yalnız belgeden çıkarır (kayıt "belgede olmayanlar"a düşer).
 */
function CipGorunumu({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  const { t } = useDil();
  const v = useVeri();
  const b = useContext(CipBag);
  const tur = node.attrs.tur as CipTuru;
  const id = String(node.attrs.kayitId ?? "");
  const kaynak = node.attrs.kaynak as BlokKaynagi | null;
  const p = tur === "pkg" ? paketBul(v, id) : undefined;
  const g = tur === "hareket" ? v.gorevlendirmeler.find((x) => x.id === id) : undefined;
  const duzenler = !!b?.duzenler;
  const acikPaket = !!p && (p.durum === "taslak" || p.durum === "degerlendiriliyor");
  const govde = p ? <PaketOkunusu p={p} /> : g ? <HareketOkunusu g={g} /> : null;
  return (
    <NodeViewWrapper
      className={`sb-cip sb-cip-${tur}${kaynak ? ` ${kaynak}` : ""}${selected ? " secili" : ""}`}
      data-sb-cip={tur}
      data-sb-kayit={id}
      data-kaynak={kaynak ?? undefined}
      contentEditable={false}
    >
      <span className="sb-cip-ikon" aria-hidden="true">
        {tur === "pkg" ? <Package size={16} /> : <Plane size={16} />}
      </span>
      {!govde ? (
        <span className="sb-cip-govde sonuk-yazi">{t("sbKayitYok")}</span>
      ) : duzenler && (g || acikPaket) ? (
        <button type="button" className="sb-cip-govde" onClick={() => b?.ac(p ? { tur: "pkg", mevcut: p } : { tur: "hareket", mevcut: g })} title={t("duzenle")} data-sb-cip-duzenle>
          {govde}
        </button>
      ) : (
        <span className="sb-cip-govde">{govde}</span>
      )}
      <span className="sb-cip-uc">
        {p && <PaketDurumRozeti paket={p} />}
        {p && (
          <a className="dugme-ikon dugme dugme-sade" href={`#/paketler/${p.id}`} title={t("sbPaketiAc")} aria-label={t("sbPaketiAc")}>
            <ExternalLink size={16} />
          </a>
        )}
        {duzenler && kaynak && (
          <button type="button" className="dugme-ikon dugme dugme-sade" onClick={() => updateAttributes({ kaynak: null })} title={t("bugunDeGecerli")} aria-label={t("bugunDeGecerli")} data-sb-onayla>
            <Check size={16} />
          </button>
        )}
        {duzenler && (
          <button type="button" className="dugme-ikon dugme dugme-sade" onClick={() => deleteNode()} title={t("sbBelgedenCikar")} aria-label={t("sbBelgedenCikar")} data-sb-cikar>
            <X size={16} />
          </button>
        )}
      </span>
    </NodeViewWrapper>
  );
}

/*
 * Belgenin temiz okunuşu (baskı, Word, e-posta, Planı gönder): ProseMirror JSON'undan HTML. Bölüm
 * başlığı yeşil (h2), ara başlık altı çizili (h3), kurumun çıktısındaki gibi; çip satırı kaydın okunuşu.
 */
function SerbestIcerik({ json }: { json?: PmDugum }) {
  return <>{(json?.content ?? []).map((n, i) => <TemizDugum key={i} n={n} />)}</>;
}
const hizasi = (n: PmDugum) => (n.attrs?.textAlign ? { textAlign: n.attrs.textAlign as "right" | "center" | "left" } : undefined);
function TemizDugum({ n }: { n: PmDugum }): ReactNode {
  const ic = (n.content ?? []).map((x, i) => <TemizDugum key={i} n={x} />);
  switch (n.type) {
    case "paragraph":
      return <p style={hizasi(n)}>{ic.length ? ic : <br />}</p>;
    case "heading":
      return n.attrs?.level === 2 ? (
        <h2 className="yesil" style={hizasi(n)}>
          {ic}
        </h2>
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
    case CIP:
      return <p>{n.attrs?.tur === "pkg" ? <PaketSatiri id={String(n.attrs?.kayitId)} /> : <HareketSatiri id={String(n.attrs?.kayitId)} />}</p>;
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
function PaketSatiri({ id }: { id: string }) {
  const p = paketBul(useVeri(), id);
  return p ? <PaketOkunusu p={p} /> : null;
}
function HareketSatiri({ id }: { id: string }) {
  const g = useVeri().gorevlendirmeler.find((x) => x.id === id);
  return g ? <HareketOkunusu g={g} /> : null;
}
