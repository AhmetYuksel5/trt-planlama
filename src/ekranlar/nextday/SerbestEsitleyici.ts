import { useEffect, useRef } from "react";
import { relativePositionToAbsolutePosition, ySyncPluginKey } from "@tiptap/y-tiptap";
import * as Y from "yjs";
import { serbestPlanEsitle } from "../../eylemler";
import { esitle, type BagBlogu } from "../../serbestBag";
import { CIP } from "../../serbestBelge";
import { getir, kimlik, kisiBul, planBul, useVeri, type Gelisme, type Kisi, type NextDayPlan } from "../../veri";
import { planIcerikDuzenler } from "../../yetki";
import { ALAN, TANIMA, tanimaBlogu, type useSerbestBelge } from "../serbest/Cekirdek";

/**
 * Next Day serbest belgesinin satırlarını plana bağlayan eşitleyici (2. aşama; kural serbestBag.ts).
 *
 * Tek eşitleyici: belgeyi açık tutan, planı düzenleyebilen yazanlardan istemci kimliği en küçük olan.
 * Herkes eşitleseydi iki tarayıcı aynı yeni satırdan iki ayrı gelişme açardı. Öbür yazanların
 * değişikliği Yjs ile buna da gelir, o yazar. Belge (ya da kayıt) 1,5 sn değişmeden durunca çalışır;
 * içinde bir yazanın imleci olan satıra dokunulmaz (yarım yazılmış başlık havuza girmesin).
 * Belgeye yaptığı değişiklik (bağ, kayıttan yazı, eklenen satır) geri al yığınına girmez.
 */
const BEKLEME = 1500;
const ADAY_OMRU = 20_000;

type Belge = ReturnType<typeof useSerbestBelge>;

/* Yazanların imleçlerinin belgedeki yeri (bizimki ve öbürlerinin, awareness'ten). */
const imlecYerleri = (b: Belge): number[] => {
  const { editor, ydoc, awareness } = b;
  if (!editor) return [];
  const yerler = editor.view.hasFocus() ? [editor.state.selection.from, editor.state.selection.to] : [];
  const mapping = ySyncPluginKey.getState(editor.state)?.binding?.mapping;
  if (!mapping) return yerler;
  for (const [id, st] of awareness.getStates()) {
    if (id === ydoc.clientID) continue;
    const c = (st as { cursor?: { anchor?: unknown; head?: unknown } | null }).cursor;
    for (const r of [c?.anchor, c?.head]) {
      if (!r) continue;
      try {
        const yer = relativePositionToAbsolutePosition(ydoc, ydoc.getXmlFragment(ALAN), Y.createRelativePositionFromJSON(r), mapping);
        if (yer != null) yerler.push(yer);
      } catch {
        /* çözülemeyen imleç (belge değişti): yok sayılır */
      }
    }
  }
  return yerler;
};

export function usePlanEsitleyici(b: Belge, ben: Kisi, plan: NextDayPlan, yazabilir: boolean) {
  const v = useVeri();
  const son = useRef(new Map<string, string>());
  const silinen = useRef(new Map<string, Gelisme | { pbId: string; kisiler: string[] }>());
  const ilkMetinler = useRef<Set<string> | null>(null);
  useEffect(() => {
    son.current = new Map();
    silinen.current = new Map();
    ilkMetinler.current = null;
  }, [plan.id]);

  const calis = useRef(() => {});
  calis.current = () => {
    const { editor, ydoc } = b;
    if (!editor || editor.isDestroyed || !yazabilir || !b.yuklendi) return;
    const d = getir();
    const p = planBul(d, plan.id);
    if (!p) return;
    // Aday: planı düzenleyebilen ve son 20 sn'de kendini yenilemiş yazan (15 sn'de bir yenileniyor; kapanan sekme çabuk düşsün).
    const simdi = Date.now();
    const adaylar = [ydoc.clientID, ...b.yazanlar.filter((x) => simdi - Date.parse(x.zaman) < ADAY_OMRU && planIcerikDuzenler(kisiBul(d, x.kisiId), p)).map((x) => x.istemci)];
    if (Math.min(...adaylar) !== ydoc.clientID) return;

    const doc = editor.state.doc;
    const imlecler = imlecYerleri(b);
    const konum: { pos: number; boy: number }[] = [];
    const bloklar: BagBlogu[] = [];
    doc.forEach((n, pos) => {
      const t = tanimaBlogu(n);
      konum.push({ pos, boy: n.nodeSize });
      bloklar.push({
        tur: t.tur,
        seviye: t.seviye,
        metin: t.metin,
        bag: n.attrs.bag ?? null,
        kaynak: n.attrs.kaynak ?? null,
        imlecli: imlecler.some((x) => x > pos && x < pos + n.nodeSize),
        ...(n.type.name === CIP && { cip: { tur: String(n.attrs.tur), id: String(n.attrs.kayitId ?? "") } }),
      });
    });
    const tanimlar = TANIMA.getState(editor.state)?.tanimlar ?? [];
    ilkMetinler.current ??= new Set(bloklar.map((x) => x.metin.trim()).filter(Boolean));
    const e = esitle({ bloklar, tanimlar, d, plan: p, son: son.current, silinen: silinen.current, ilkMetinler: ilkMetinler.current, kimlik });
    son.current = e.son;
    silinen.current = e.silinen;
    if (e.islemler.length) serbestPlanEsitle(ben, plan.id, e.islemler);
    if (!e.baglar.size && !e.yazilar.size && !e.degistir.size && !e.silinecek.length && !e.eklenecek.length) return;

    const { schema } = editor.state;
    const tr = editor.state.tr;
    for (const [i, bag] of e.baglar) if (!e.silinecek.includes(i)) tr.setNodeAttribute(tr.mapping.map(konum[i].pos), "bag", bag);
    for (const [i, dugum] of e.yazilar) {
      const { pos, boy } = konum[i];
      const yeni = schema.nodeFromJSON(dugum);
      tr.replaceWith(tr.mapping.map(pos + 1), tr.mapping.map(pos + boy - 1), yeni.content);
      tr.setNodeAttribute(tr.mapping.map(pos), "bag", dugum.attrs?.bag ?? null);
    }
    for (const [i, dugum] of e.degistir) {
      const { pos, boy } = konum[i];
      tr.replaceWith(tr.mapping.map(pos), tr.mapping.map(pos + boy), schema.nodeFromJSON(dugum));
    }
    for (const i of [...e.silinecek].sort((a, c) => c - a)) {
      const { pos, boy } = konum[i];
      tr.delete(tr.mapping.map(pos), tr.mapping.map(pos + boy));
    }
    for (const x of e.eklenecek) {
      // Aynı yere eklenenler sırasını korusun (eşlemede sağa yaslı).
      const yer = x.once < konum.length ? tr.mapping.map(konum[x.once].pos, 1) : tr.mapping.map(doc.content.size, 1);
      tr.insert(yer, schema.nodeFromJSON(x.dugum));
    }
    editor.view.dispatch(tr.setMeta("kaynakKorunsun", true).setMeta("addToHistory", false));
  };

  // Belge ya da plan kaydı değişince (öbür görünümlerden) bekleyip eşitle.
  const zaman = useRef<number | undefined>(undefined);
  const planla = useRef(() => {
    window.clearTimeout(zaman.current);
    zaman.current = window.setTimeout(() => calis.current(), BEKLEME);
  });
  useEffect(() => {
    const ed = b.editor;
    if (!ed) return;
    const f = planla.current;
    ed.on("update", f);
    ed.on("selectionUpdate", f);
    return () => {
      ed.off("update", f);
      ed.off("selectionUpdate", f);
      window.clearTimeout(zaman.current);
    };
  }, [b.editor]);
  const gelismeleri = v.gelismeler;
  const plani = planBul(v, plan.id);
  useEffect(() => {
    planla.current();
  }, [gelismeleri, plani, b.yuklendi]);
}
