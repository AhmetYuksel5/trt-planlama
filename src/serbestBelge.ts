import { turet } from "./turet";
import { baslikBul, type Durum, type NextDayPlan, type SerbestBelge, type SerbestBlok } from "./veri";

/**
 * Next Day'in serbest belgesinin okuma kuralları (saf). Belge Word gibi serbest
 * yazılır; takip gereken iki şey çip: paket görevlendirmesi (PKG) ve muhabir
 * hareketi. Ekip kayıttan gelir, belgede yazılmaz (ekranlar/nextday/SerbestPlan.tsx).
 */

/** Plan başına tek belge: iki tarayıcı ilk açılışta aynı anda kursa da aynı kaydı yazar. */
export const serbestBelgeKimligi = (planId: string) => `sb-${planId}`;

export const serbestBelgeBul = (d: Durum, planId: string): SerbestBelge | undefined =>
  (d.serbestBelgeler ?? []).find((b) => b.planId === planId);

/*
 * Satır başındaki "# " belgenin ara başlığı (kullanıcı: Word gibi; başlık için ayrı form yok).
 * Başka işaret yok: yer ("طهران /") kalınlığı gelişmedeki kuralla (BicimliMetin) zaten geliyor.
 */
export const BASLIK_ISARETI = "# ";
export const baslikSatiriMi = (satir: string) => satir.startsWith(BASLIK_ISARETI);

/*
 * Aktarılan parçanın kimliği kaynağından türer: iki tarayıcı aynı belgeyi aynı anda kurarsa
 * kimlikler de aynı çıkar, sonra yazan öbürünü bozmaz.
 */
const kimlik = (planId: string, ...p: string[]) => `sbb-${turet(planId, p.join("|"))}`;

/* Biten paket ertesi günün belgesine taşınmaz: planda işi kalmadı, her gün birikirdi. */
const paketSurer = (d: Durum, id: string) => {
  const p = d.paketler.find((x) => x.id === id);
  return !!p && p.durum !== "iptal" && p.durum !== "tamamlandi";
};
/* Hareket bitmişse taşınmaz; planın gününe uzanıyorsa çipi kalır. */
const hareketSurer = (d: Durum, id: string, tarih: string) => {
  const g = d.gorevlendirmeler.find((x) => x.id === id);
  return !!g && (g.bitis || g.baslangic) >= tarih;
};

/*
 * İlk açılışta belgenin içeriği (kullanıcı: bir önceki plan zaten metne aktarılır, istenen
 * kullanılır, gerisi silinir). Önceki planın belgesi varsa o: metin soluk ("dünden"), süren
 * paketin ve hareketin çipi aynı kayda bağlı kalır (yeni görevlendirme açılmaz). Belge yoksa
 * (ilk kez serbest belgeye geçen plan) planın kendi içeriği metne dökülür: başlık "# ad",
 * altında gelişmeler, sonra başlığın paket çipleri; başlıksız takipler ve hareketler sonda.
 */
export const ilkBloklar = (d: Durum, plan: NextDayPlan): { bloklar: SerbestBlok[]; kaynak?: string } => {
  const onceki = (d.serbestBelgeler ?? [])
    .map((b) => ({ b, p: d.planlar.find((x) => x.id === b.planId) }))
    .filter((x) => x.p && x.p.tarih < plan.tarih && x.b.bloklar.length)
    .sort((a, b) => b.p!.tarih.localeCompare(a.p!.tarih))[0];
  if (onceki) {
    const bloklar = onceki.b.bloklar.flatMap((b): SerbestBlok[] => {
      if (b.tur === "metin") return b.metin.trim() ? [{ id: kimlik(plan.id, b.id), tur: "metin", metin: b.metin, onceki: true }] : [];
      if (b.tur === "pkg") return paketSurer(d, b.paketId) ? [{ id: kimlik(plan.id, b.id), tur: "pkg", paketId: b.paketId, onceki: true }] : [];
      return hareketSurer(d, b.hareketId, plan.tarih) ? [{ id: kimlik(plan.id, b.id), tur: "hareket", hareketId: b.hareketId, onceki: true }] : [];
    });
    return { bloklar: metinleriBirlestir(bloklar), kaynak: onceki.b.id };
  }
  const bloklar: SerbestBlok[] = [];
  const paketler = d.paketler.filter((p) => p.planId === plan.id && p.durum !== "iptal");
  const gelismeSatiri = (g: { yer?: string; metin: string }) => (g.yer ? `${g.yer} / ${g.metin}` : g.metin);
  for (const pb of plan.basliklar) {
    const ad = baslikBul(d, pb.baslikId)?.ad ?? "";
    const gelismeler = d.gelismeler.filter((g) => g.planId === plan.id && g.planBaslikId === pb.id);
    const satirlar = [ad && `${BASLIK_ISARETI}${ad}`, ...gelismeler.map(gelismeSatiri)].filter(Boolean);
    if (satirlar.length) bloklar.push({ id: kimlik(plan.id, "pb", pb.id), tur: "metin", metin: satirlar.join("\n") });
    for (const p of paketler.filter((x) => x.planBaslikId === pb.id)) bloklar.push({ id: kimlik(plan.id, "p", p.id), tur: "pkg", paketId: p.id });
  }
  const takipler = d.gelismeler.filter((g) => g.planId === plan.id && !g.planBaslikId);
  if (takipler.length) bloklar.push({ id: kimlik(plan.id, "takip"), tur: "metin", metin: takipler.map(gelismeSatiri).join("\n") });
  for (const p of paketler.filter((x) => !plan.basliklar.some((pb) => pb.id === x.planBaslikId) && !plan.hazirPaketler.includes(x.id)))
    bloklar.push({ id: kimlik(plan.id, "p", p.id), tur: "pkg", paketId: p.id });
  for (const id of plan.gorevlendirmeler) bloklar.push({ id: kimlik(plan.id, "h", id), tur: "hareket", hareketId: id });
  return { bloklar: metinleriBirlestir(bloklar) };
};

/*
 * Yan yana iki metin parçası tek parça olur: çip çıkarılınca iki yazı kutusu alt alta
 * kalmasın. Biri soluksa (dünden) birleşen de soluk kalmaz: içine yazılan satır dokunulmuş sayılır.
 */
export const metinleriBirlestir = (bloklar: SerbestBlok[]): SerbestBlok[] =>
  bloklar.reduce<SerbestBlok[]>((acc, b) => {
    const son = acc.at(-1);
    if (son?.tur === "metin" && b.tur === "metin") {
      const metin = [son.metin, b.metin].filter((x) => x.length).join("\n");
      const onceki = son.onceki && b.onceki;
      acc[acc.length - 1] = { id: son.id, tur: "metin", metin, ...(onceki && { onceki: true as const }) };
    } else acc.push(b);
    return acc;
  }, []);

/*
 * Çipin yeri: metin parçasının içinde imlecin olduğu yer. Parça orada ikiye bölünür, çip
 * araya girer; satırın ortası değil satır sonu (imleç satırın içindeyse satırın sonuna kadar
 * önceki parçada kalır), yoksa yazı ikiye kesilirdi.
 */
export const cipiYerlestir = (bloklar: SerbestBlok[], cip: SerbestBlok, yer?: { blokId: string; konum: number }, yeniId?: string): SerbestBlok[] => {
  const i = yer ? bloklar.findIndex((b) => b.id === yer.blokId) : -1;
  const b = bloklar[i];
  if (!yer || i < 0 || b.tur !== "metin") {
    // Yer yoksa çip, belgenin sonunda; çipin ardından yazılabilsin diye sona boş metin parçası.
    return [...bloklar, cip, { id: yeniId ?? `${cip.id}-m`, tur: "metin", metin: "" }];
  }
  const kes = (() => {
    // Eksi konum: parçanın başı (çip ilk satırın önüne).
    if (yer.konum < 0) return 0;
    const n = b.metin.indexOf("\n", Math.min(yer.konum, b.metin.length));
    return n < 0 ? b.metin.length : n;
  })();
  const once = b.metin.slice(0, kes);
  const sonra = b.metin.slice(kes).replace(/^\n/, "");
  const parcalar: SerbestBlok[] = [{ ...b, metin: once }, cip, { id: yeniId ?? `${cip.id}-m`, tur: "metin", metin: sonra, ...(b.onceki && sonra && { onceki: true as const }) }];
  return [...bloklar.slice(0, i), ...parcalar, ...bloklar.slice(i + 1)];
};

/*
 * Planın belgeye girmemiş kayıtları (kullanıcı: aynı plan başka görünümde de doldurulabiliyor):
 * başka görünümde eklenen ya da belgeden çıkarılan PKG ve hareket kaybolmasın, belgenin altında
 * "belgede yok" listesinde dursun. Çipi silmek kaydı silmez (iptal paketin kendi sayfasında).
 */
export const belgedeOlmayanlar = (d: Durum, plan: NextDayPlan, belge?: SerbestBelge) => {
  const bloklar = belge?.bloklar ?? [];
  const paketler = d.paketler.filter(
    (p) => p.planId === plan.id && p.durum !== "iptal" && !plan.hazirPaketler.includes(p.id) && !bloklar.some((b) => b.tur === "pkg" && b.paketId === p.id),
  );
  // Ekipli görevlendirmede çip ekibin tamamını gösteriyor: ekibin bir kaydı belgedeyse hepsi belgede; listede ekip bir kez.
  const belgedeki = new Set(bloklar.flatMap((b) => (b.tur === "hareket" ? [b.hareketId, ...ekipKayitlari(d, b.hareketId).map((g) => g.id)] : [])));
  const hareketler = plan.gorevlendirmeler
    .map((id) => d.gorevlendirmeler.find((g) => g.id === id))
    .filter((g) => g !== undefined)
    .filter((g) => !belgedeki.has(g.id))
    .filter((g, i, l) => !g.ekipId || l.findIndex((x) => x.ekipId === g.ekipId) === i);
  return { paketler, hareketler };
};

/* Hareketin ekibi: aynı ekipId'li kayıtlar (ekipsiz kayıtta yalnız kendisi). */
export const ekipKayitlari = (d: Durum, hareketId: string) => {
  const g = d.gorevlendirmeler.find((x) => x.id === hareketId);
  if (!g) return [];
  return g.ekipId ? d.gorevlendirmeler.filter((x) => x.ekipId === g.ekipId) : [g];
};

/* Belgenin düz metni (arama ve e-posta düz kopyası için): çip satırı kendi okunuşuyla. */
export const belgeSatirlari = (belge: SerbestBelge | undefined, cip: (b: Exclude<SerbestBlok, { tur: "metin" }>) => string): string[] =>
  (belge?.bloklar ?? []).flatMap((b) => (b.tur === "metin" ? (b.metin ? b.metin.split("\n") : []) : [cip(b)]));
