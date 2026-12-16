import { useEffect, useRef } from "react";
import { relativePositionToAbsolutePosition, ySyncPluginKey } from "@tiptap/y-tiptap";
import * as Y from "yjs";
import type { Transaction } from "@tiptap/pm/state";
import { serbestHaftaEsitle, serbestPlanEsitle } from "../../eylemler";
import { haftaEsitle } from "../../serbestHaftaBag";
import { esitle, type BagBlogu } from "../../serbestBag";
import type { PmDugum } from "../../serbestBelge";
import type { SatirTanimi } from "../../serbestTanima";
import { CIP } from "../../serbestBelge";
import { getir, haftaBul, kimlik, kisiBul, planBul, useVeri, type HaftalikPlan, type Kisi, type NextDayPlan } from "../../veri";
import { haftalikDuzenler, planIcerikDuzenler } from "../../yetki";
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
/* Yjs'te eşitleyicinin son değerlerinin haritası (düzenleyicinin alanından ayrı). */
const SON_ALANI = "esitlenen";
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

/** Eşitlemenin belgeye dönen sonucu (Next Day serbestBag.ts, Weekly serbestHaftaBag.ts). */
export interface BelgeSonucu {
  baglar: Map<number, string | null>;
  yazilar: Map<number, PmDugum>;
  /** Bloğun kendisi değişir; dizi birden çok bloğa (Weekly'nin birleşik kalem çipi iki satır). */
  degistir: Map<number, PmDugum | PmDugum[]>;
  silinecek: number[];
  eklenecek: { once: number; dugum: PmDugum }[];
  son: Map<string, string>;
  silinen: Map<string, unknown>;
}
export interface EsitlemeGirdisi {
  bloklar: BagBlogu[];
  tanimlar: SatirTanimi[];
  son: ReadonlyMap<string, string>;
  silinen: ReadonlyMap<string, unknown>;
  ilkMetinler: ReadonlySet<string>;
}

/*
 * Ortak eşitleyici: tek eşitleyici seçimi, imleçli satır, bekleme ve belgeye uygulama. `esitle` kuralı
 * çalıştırır ve kayda kendisi yazar (Next Day serbestPlanEsitle, Weekly serbestHaftaEsitle); `aday` kişinin
 * eşitleyici olabilmesi (belgeyi düzenleyebilen); `tetik` kayıttaki değişiklik (öbür görünümlerden).
 */
export function useSerbestEsitleyici(b: Belge, o: { anahtar: string; yazabilir: boolean; aday: (kisiId: string) => boolean; esitle: (g: EsitlemeGirdisi) => BelgeSonucu | null; tetik: unknown[] }) {
  const son = useRef(new Map<string, string>());
  const silinen = useRef(new Map<string, unknown>());
  const ilkMetinler = useRef<Set<string> | null>(null);
  useEffect(() => {
    son.current = new Map();
    silinen.current = new Map();
    ilkMetinler.current = null;
  }, [o.anahtar]);
  /*
   * Bu tarayıcıda yazılan satırlar hiçbir zaman "açılışta vardı" sayılmaz. Açılış satırları eşitleyicinin ilk
   * turunda alınıyor; tur son tuştan sonra geldiği için (gerçek kipte belge sunucuya yazılıp geri gelene kadar da
   * yüklenmemiş sayılıyor) sayfayı açar açmaz yazılan başlık ve gelişmeler "eski" sayılıp hiç kayda geçmiyordu
   * (dayanıklılık denemesi, gerçek kipte Next Day).
   */
  const dokunulan = useRef(new Set<string>());
  useEffect(() => {
    dokunulan.current = new Set();
  }, [o.anahtar]);

  /*
   * Son eşitlenen değerler belgeyle birlikte saklanır (Yjs'te ayrı harita, geri al yığınında değil).
   * Yalnız bellekte tutulurken: bağlı satıra yazıp imleç satırdayken sayfadan çıkan kişinin yazısı
   * belgeye kaydoluyor ama kayda geçmiyordu (imleçli satıra dokunulmuyor); yeniden açılışta "ilk okumada
   * kayıt kazanır" satırı eski metinle eziyordu. Saklanan değerle açılışta da üç yönlü karşılaştırılır:
   * belge farklıysa yazı kayda, kayıt farklıysa satıra.
   */
  /*
   * Lider: belgeyi düzenleyebilen ve son 20 sn'de kendini yenilemiş yazanlardan (15 sn'de bir yenileniyor; kapanan
   * sekme çabuk düşsün) istemci kimliği en küçüğü. Kayda yazan eşitleme de belgeye kendiliğinden satır ekleyen
   * (sonradan eklenen kalem, Weekly'den gelen) de yalnız onda: herkes eklerse aynı satır ve başlık her tarayıcıdan
   * bir kez girip çoğalıyordu (dayanıklılık denemesi, Weekly'de ayrışma).
   */
  const lider = () => {
    const { ydoc } = b;
    const simdi = Date.now();
    const adaylar = [ydoc.clientID, ...b.yazanlar.filter((x) => simdi - Date.parse(x.zaman) < ADAY_OMRU && o.aday(x.kisiId)).map((x) => x.istemci)];
    return Math.min(...adaylar) === ydoc.clientID;
  };
  const sonYuklendi = useRef<string | null>(null);
  const calis = useRef(() => {});
  calis.current = () => {
    const { editor, ydoc } = b;
    if (!editor || editor.isDestroyed || !o.yazabilir || !b.yuklendi) return;
    const sakli = ydoc.getMap<string>(SON_ALANI);
    if (sonYuklendi.current !== o.anahtar) {
      sonYuklendi.current = o.anahtar;
      if (!son.current.size) son.current = new Map(sakli.entries());
    }
    if (!lider()) return;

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
        ...(n.attrs.gun && { gun: String(n.attrs.gun) }),
      });
    });
    const tanimlar = TANIMA.getState(editor.state)?.tanimlar ?? [];
    ilkMetinler.current ??= new Set(bloklar.map((x) => x.metin.trim()).filter((x) => x && !dokunulan.current.has(x)));
    const e = o.esitle({ bloklar, tanimlar, son: son.current, silinen: silinen.current, ilkMetinler: ilkMetinler.current });
    if (!e) return;
    son.current = e.son;
    silinen.current = e.silinen;
    // Saklı son değerler yalnız farkla (her turda bütün harita yazılmasın).
    const sil = [...sakli.keys()].filter((k) => !e.son.has(k));
    const yaz = [...e.son].filter(([k, v]) => sakli.get(k) !== v);
    if (sil.length || yaz.length)
      ydoc.transact(() => {
        for (const k of sil) sakli.delete(k);
        for (const [k, v] of yaz) sakli.set(k, v);
      }, SON_ALANI);
    if (!e.baglar.size && !e.yazilar.size && !e.degistir.size && !e.silinecek.length && !e.eklenecek.length) return;

    const { schema } = editor.state;
    const tr = editor.state.tr;
    for (const [i, bag] of e.baglar) if (!e.silinecek.includes(i) && !e.degistir.has(i)) tr.setNodeAttribute(tr.mapping.map(konum[i].pos), "bag", bag);
    for (const [i, dugum] of e.yazilar) {
      const { pos, boy } = konum[i];
      const yeni = schema.nodeFromJSON(dugum);
      tr.replaceWith(tr.mapping.map(pos + 1), tr.mapping.map(pos + boy - 1), yeni.content);
      tr.setNodeAttribute(tr.mapping.map(pos), "bag", dugum.attrs?.bag ?? null);
    }
    for (const [i, dugum] of e.degistir) {
      const { pos, boy } = konum[i];
      tr.replaceWith(tr.mapping.map(pos), tr.mapping.map(pos + boy), (Array.isArray(dugum) ? dugum : [dugum]).map((x) => schema.nodeFromJSON(x)));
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

  // Belge ya da kayıt değişince (öbür görünümlerden) bekleyip eşitle.
  const zaman = useRef<number | undefined>(undefined);
  const planla = useRef(() => {
    window.clearTimeout(zaman.current);
    zaman.current = window.setTimeout(() => calis.current(), BEKLEME);
  });
  useEffect(() => {
    const ed = b.editor;
    if (!ed) return;
    const f = planla.current;
    // Yerel yazı (Yjs'ten gelmeyen, eşitleyicinin kendisi olmayan): dokunduğu satırların yazısı.
    const g = ({ transaction: tr }: { transaction: Transaction }) => {
      if (tr.docChanged && !tr.getMeta(ySyncPluginKey) && !tr.getMeta("kaynakKorunsun")) {
        const bas = tr.before.content.findDiffStart(tr.doc.content);
        if (bas != null) {
          const son = Math.max(bas, tr.before.content.findDiffEnd(tr.doc.content)?.b ?? bas);
          tr.doc.nodesBetween(Math.max(0, bas - 1), Math.min(tr.doc.content.size, son + 1), (n) => {
            const t = n.textContent.trim();
            if (n.isTextblock && t) {
              dokunulan.current.add(t);
              ilkMetinler.current?.delete(t);
            }
            return !n.isTextblock;
          });
        }
      }
      f();
    };
    ed.on("update", g);
    ed.on("selectionUpdate", f);
    return () => {
      ed.off("update", g);
      ed.off("selectionUpdate", f);
      window.clearTimeout(zaman.current);
    };
  }, [b.editor]);
  useEffect(() => {
    planla.current();
    // Tetikler kaydın parçaları (dizi her çizimde yeni ama öğeleri değişmedikçe aynı).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...o.tetik, b.yuklendi]);
  return lider;
}

/* Next Day: satırlar plana (serbestBag.ts). */
export function usePlanEsitleyici(b: Belge, ben: Kisi, plan: NextDayPlan, yazabilir: boolean) {
  const v = useVeri();
  return useSerbestEsitleyici(b, {
    anahtar: plan.id,
    yazabilir,
    aday: (kisiId) => {
      const d = getir();
      const p = planBul(d, plan.id);
      return !!p && planIcerikDuzenler(kisiBul(d, kisiId), p);
    },
    esitle: (g) => {
      const d = getir();
      const p = planBul(d, plan.id);
      if (!p) return null;
      const e = esitle({ ...g, d, plan: p, silinen: g.silinen as Parameters<typeof esitle>[0]["silinen"], kimlik });
      if (e.islemler.length) serbestPlanEsitle(ben, plan.id, e.islemler);
      return e as BelgeSonucu;
    },
    tetik: [v.gelismeler, planBul(v, plan.id)],
  });
}

/* Weekly: satırlar haftanın kalemlerine ve dosyalarına (serbestHaftaBag.ts). */
export function useHaftaEsitleyici(b: Belge, ben: Kisi, hafta: HaftalikPlan, yazabilir: boolean) {
  const v = useVeri();
  return useSerbestEsitleyici(b, {
    anahtar: hafta.id,
    yazabilir,
    aday: (kisiId) => {
      const d = getir();
      const h = haftaBul(d, hafta.id);
      const k = kisiBul(d, kisiId);
      return !!h && !!k && haftalikDuzenler(k, h);
    },
    esitle: (g) => {
      const d = getir();
      const h = haftaBul(d, hafta.id);
      if (!h) return null;
      const e = haftaEsitle({ ...g, d, hafta: h, kimlik });
      if (e.islemler.length) serbestHaftaEsitle(ben, hafta.id, e.islemler);
      /*
       * Belgede satırı olan kalem "alınmış" sayılır (Yjs'teki `kalemler`): yazılan satırdan doğan ya da satıra bağlanan
       * kalem listede değildi; satırı silinince sonradan eklenmiş sanılıp başlığıyla belgeye geri giriyordu
       * (dayanıklılık denemesi; "belgeden silinen geri gelmez").
       */
      const alinan = b.ydoc.getMap<boolean>("kalemler");
      const yeni = new Set<string>();
      for (const x of e.islemler) if (x.tur === "kalemEkle") yeni.add(x.id);
      for (const bag of [...g.bloklar.map((x) => x.bag), ...e.baglar.values()]) {
        const m = /^k[gpbn]:(.+)$/.exec(bag ?? "");
        if (m) yeni.add(m[1]);
      }
      const eksik = [...yeni].filter((id) => !alinan.has(id));
      if (eksik.length) b.ydoc.transact(() => eksik.forEach((id) => alinan.set(id, true)));
      return e as BelgeSonucu;
    },
    tetik: [haftaBul(v, hafta.id)],
  });
}
