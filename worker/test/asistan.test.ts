import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { asistanCagir } from "../src/saglayici.ts";
import { ARAC_ADLARI, ARAC_TURU_CARPANI, ARACLAR, aramaIstegi, asistanIstegiCoz, derinMi, sistemYonergesi, EN_COK_KARAKTER } from "../src/asistan.ts";

/* Asistanın kapı tarafı (belgeler/asistan.md): konuşma denetimi, araç listesi, yönerge. Ağ yok. */

const baglam = { bugun: "2026-11-24", dil: "tr", sayfa: "#/", kisi: "Deneme", birim: "planlama" };

test("araç adları tarayıcının yürütücüleriyle aynı", () => {
  const kaynak = readFileSync(new URL("../../src/asistan/araclar.ts", import.meta.url), "utf8");
  const blok = kaynak.slice(kaynak.indexOf("const OKUMA"), kaynak.indexOf("export const ARAC_YURUTUCULERI"));
  for (const ad of ARAC_ADLARI) assert.ok(new RegExp(`\\b${ad}:`).test(blok), `tarayıcıda ${ad} yok`);
  assert.equal(new Set(ARAC_ADLARI).size, ARACLAR.length);
});

test("yazma araçları tarayıcıda onaylı (formlu) tarafta, okuma araçları okuma tarafında", () => {
  // Kapıda YAZMA olan araç tarayıcıda okuma tarafına düşerse kişiye sorulmadan çalışırdı.
  const kaynak = readFileSync(new URL("../../src/asistan/araclar.ts", import.meta.url), "utf8");
  const okuma = kaynak.slice(kaynak.indexOf("const OKUMA"), kaynak.indexOf("const YAZMA"));
  const yazma = kaynak.slice(kaynak.indexOf("const YAZMA"), kaynak.indexOf("export const ARAC_YURUTUCULERI"));
  for (const a of ARACLAR) {
    const yazar = a.description.startsWith("YAZMA");
    assert.ok(new RegExp(`\\b${a.name}:`).test(yazar ? yazma : okuma), `${a.name} ${yazar ? "yazma" : "okuma"} tarafında değil`);
    assert.ok(!new RegExp(`\\b${a.name}:`).test(yazar ? okuma : yazma), `${a.name} iki tarafta`);
  }
  for (const ad of ["gelismeEkle", "oneriPlanaEkle", "oneriReddet", "paketKarari", "planAkisi", "postaGonder", "isVer"]) assert.ok(ARACLAR.find((x) => x.name === ad)?.description.startsWith("YAZMA"), ad);
});

test("kişinin kendi iletisi yeni sayılıyor, araç sonucu sayılmıyor", () => {
  const a = asistanIstegiCoz({ mesajlar: [{ role: "user", content: "yarının planını göster" }], baglam });
  assert.ok(a && a.yeni);
  const b = asistanIstegiCoz({
    mesajlar: [
      { role: "user", content: "yarının planını göster" },
      { role: "assistant", content: [{ type: "tool_use", id: "t1", name: "planOzeti", input: {} }] },
      { role: "user", content: [{ type: "tool_result", tool_use_id: "t1", content: "{}" }] },
    ],
    baglam,
  });
  assert.ok(b && !b.yeni);
});

test("bilinmeyen araç ve bozuk ileti reddediliyor", () => {
  assert.equal(asistanIstegiCoz({ mesajlar: [{ role: "assistant", content: [{ type: "tool_use", id: "x", name: "herseySil", input: {} }] }, { role: "user", content: "a" }], baglam }), null);
  assert.equal(asistanIstegiCoz({ mesajlar: [{ role: "system", content: "a" }], baglam }), null);
  assert.equal(asistanIstegiCoz({ mesajlar: [] }), null);
  // Son ileti asistanınsa istek yok.
  assert.equal(asistanIstegiCoz({ mesajlar: [{ role: "user", content: "a" }, { role: "assistant", content: "b" }], baglam }), null);
});

test("uzun konuşma baştan kırpılıyor, kullanıcı iletisiyle başlıyor", () => {
  const uzun = "x".repeat(7000);
  const mesajlar = Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: uzun }));
  mesajlar.push({ role: "user", content: "son" });
  const r = asistanIstegiCoz({ mesajlar, baglam })!;
  const toplam = r.mesajlar.reduce((a, m) => a + (typeof m.content === "string" ? m.content.length : 0), 0);
  assert.ok(toplam <= EN_COK_KARAKTER);
  assert.equal(r.mesajlar[0].role, "user");
});

test("yönerge dili, bugünü ve yöneticinin notunu taşıyor", () => {
  const y = sistemYonergesi({ ...baglam, dil: "ar" }, "Kısa yaz");
  assert.ok(y.includes("2026-11-24") && y.includes("Arapça") && y.includes("Kısa yaz"));
});

test("tahmini kişi eşleşmesinde önce sorulur (yazım ya da ses hatası)", () => {
  const y = sistemYonergesi(baglam);
  assert.ok(y.includes("'tahmini'") && y.includes("mi demek istediniz") && y.includes("onaylamadan"));
});

test("uzun ya da çok turlu istekte derin düşünme", () => {
  assert.equal(derinMi([{ role: "user", content: "yarının planını göster" }]), false);
  assert.equal(derinMi([{ role: "user", content: "x".repeat(400) }]), true);
  const tur = (i: number) => [
    { role: "assistant", content: [{ type: "tool_use", id: `t${i}`, name: "ara", input: {} }] },
    { role: "user", content: [{ type: "tool_result", tool_use_id: `t${i}`, content: "{}" }] },
  ];
  assert.equal(derinMi([{ role: "user", content: "kısa" }, ...tur(1)]), false);
  assert.equal(derinMi([{ role: "user", content: "kısa" }, ...tur(1), ...tur(2)]), true);
});

test("yorum isteyen araç okununca kısa soruda da derin düşünülür", () => {
  const l = (name: string) => [{ role: "user", content: "planı incele" }, { role: "assistant", content: [{ type: "tool_use", id: "t", name, input: {} }] }, { role: "user", content: [{ type: "tool_result", tool_use_id: "t", content: "{}" }] }];
  assert.equal(derinMi(l("planIncele")), true);
  assert.equal(derinMi(l("planOzeti")), false);
});

test("düşünme yalnız süren sorunun araç turlarında geri gider", () => {
  const dusunce = (i: number) => ({ type: "thinking", thinking: "", signature: `imza${i}` });
  const tur = (i: number, soru: string) => [
    { role: "user", content: soru },
    { role: "assistant", content: [dusunce(i), { type: "tool_use", id: `t${i}`, name: "planOzeti", input: {} }] },
    { role: "user", content: [{ type: "tool_result", tool_use_id: `t${i}`, content: "{}" }] },
  ];
  const ilk = [...tur(1, "birinci"), { role: "assistant", content: [dusunce(9)] }];
  const r = asistanIstegiCoz({ mesajlar: [...ilk, ...tur(2, "ikinci")], baglam })!;
  const imzalar = r.mesajlar.flatMap((m) => (typeof m.content === "string" ? [] : m.content.flatMap((b) => (b.type === "thinking" ? [b.signature] : []))));
  assert.deepEqual(imzalar, ["imza2"]);
  assert.ok(r.mesajlar.every((m) => m.content.length));
  assert.equal(r.yeni, false);
});

test("asistan: araç turu sınırının çarpanı motorun tur sınırıyla aynı", () => {
  const kaynak = readFileSync(new URL("../../src/asistan/motor.ts", import.meta.url), "utf8");
  assert.equal(Number(kaynak.match(/const EN_COK_TUR = (\d+)/)?.[1]), ARAC_TURU_CARPANI);
});

test("sınırı aşan konuşmada önce eski araç sonuçları kısalır, kişinin sorusu kalır", () => {
  const sonuc = (i: number) => ({ role: "user", content: [{ type: "tool_result", tool_use_id: `t${i}`, content: "ا".repeat(11_500) }] });
  const istek = (i: number) => ({ role: "assistant", content: [{ type: "tool_use", id: `t${i}`, name: "hatHaberi", input: { haberId: "x" } }] });
  const mesajlar = [{ role: "user", content: "hatları analiz et" }, ...[1, 2, 3, 4, 5, 6, 7].flatMap((i) => [istek(i), sonuc(i)])];
  const r = asistanIstegiCoz({ mesajlar, baglam })!;
  assert.equal(r.mesajlar[0].content, "hatları analiz et");
  assert.equal(r.mesajlar.length, mesajlar.length);
  const boy = (m: (typeof r.mesajlar)[number]) => (m.content as { content: string }[])[0].content.length;
  assert.ok(boy(r.mesajlar[2]) < 1200 && boy(r.mesajlar[r.mesajlar.length - 1]) === 11_500);
  assert.ok(r.mesajlar.reduce((a, m) => a + JSON.stringify(m.content).length, 0) <= EN_COK_KARAKTER + 100);
});

test("muhabir hatları: araçlar okuma, yönerge dayanak istiyor, analizden sonra derin düşünülür", () => {
  for (const ad of ["hatHaberleri", "hatHaberi", "hatAnalizi", "hatMesajlari"]) assert.ok(!ARACLAR.find((x) => x.name === ad)!.description.startsWith("YAZMA"), ad);
  const y = sistemYonergesi(baglam);
  assert.ok(y.includes("muhabire göre") && y.includes("uyarilar"));
  const analiz = [
    { role: "user", content: "hatlar?" },
    { role: "assistant", content: [{ type: "tool_use", id: "a", name: "hatAnalizi", input: {} }] },
    { role: "user", content: [{ type: "tool_result", tool_use_id: "a", content: "{}" }] },
  ];
  assert.ok(derinMi(analiz) && !derinMi([{ role: "user", content: "hatlar?" }]));
});

test("yarım kalan araç isteği konuşmayı kilitlemiyor", () => {
  const istek = { role: "assistant", content: [{ type: "tool_use", id: "a", name: "hatAnalizi", input: {} }, { type: "tool_use", id: "b", name: "hatHaberleri", input: {} }] };
  // Sayfa araç çalışırken yenilendi: sonuç yok, kişi yeniden yazdı.
  const r = asistanIstegiCoz({ mesajlar: [{ role: "user", content: "analiz et" }, istek, { role: "user", content: "orada mısın" }], baglam })!;
  const son = r.mesajlar[2].content as { type: string; tool_use_id?: string; text?: string }[];
  assert.deepEqual(son.map((x) => x.tool_use_id ?? x.text), ["a", "b", "orada mısın"]);
  assert.equal(r.mesajlar.length, 3);
  // Biri gelmiş, biri eksik.
  const y = asistanIstegiCoz({ mesajlar: [{ role: "user", content: "x" }, istek, { role: "user", content: [{ type: "tool_result", tool_use_id: "b", content: "{}" }] }], baglam })!;
  assert.deepEqual((y.mesajlar[2].content as { tool_use_id: string }[]).map((x) => x.tool_use_id).sort(), ["a", "b"]);
  // Karşılığı olmayan sonuç atılır.
  const z = asistanIstegiCoz({ mesajlar: [{ role: "user", content: "x" }, { role: "assistant", content: "y" }, { role: "user", content: [{ type: "tool_result", tool_use_id: "yok", content: "{}" }, { type: "text", text: "devam" }] }], baglam })!;
  assert.equal((z.mesajlar[2].content as unknown[]).length, 1);
});

test("kesilen metinde yarım simge kalmıyor", () => {
  const r = asistanIstegiCoz({ mesajlar: [{ role: "user", content: "a".repeat(7999) + "🔴 son" }], baglam })!;
  assert.ok(!/[\uD800-\uDFFF]/.test(r.mesajlar[0].content as string));
  const t = asistanIstegiCoz({ mesajlar: [{ role: "user", content: "🔴 acil 🔴" }], baglam })!;
  assert.equal(t.mesajlar[0].content, "🔴 acil 🔴");
});

/* Sağlayıcının yerine: gelen istekleri saklar, sırayla verilen yanıtları döner. */
const sahte = (yanitlar: [number, unknown][]) => {
  const istekler: { govde: Record<string, any>; beta: string }[] = [];
  const f = (async (_u: unknown, o: RequestInit) => {
    istekler.push({ govde: JSON.parse(String(o.body)), beta: new Headers(o.headers).get("anthropic-beta") ?? "" });
    const [durum, g] = yanitlar[istekler.length - 1];
    return new Response(JSON.stringify(g), { status: durum, headers: { "content-type": "application/json" } });
  }) as unknown as typeof fetch;
  return { f, istekler };
};
const saglayici = (model: string) => ({ tur: "anthropic", model, anahtar: "x" }) as never;
const iyi = { id: "m", type: "message", role: "assistant", stop_reason: "tool_use", usage: {}, content: [{ type: "thinking", thinking: "", signature: "imza" }, { type: "tool_use", id: "t", name: "planOzeti", input: {} }] };
const konusma = [{ role: "user", content: "a" }, { role: "assistant", content: iyi.content }, { role: "user", content: [{ type: "tool_result", tool_use_id: "t", content: "{}" }] }] as never;

test("asistan: düşünme geri gider ve döner, çaba derinliğe göre", async () => {
  const { f, istekler } = sahte([[200, iyi], [200, iyi]]);
  const r = await asistanCagir(saglayici("claude-opus-5-6"), "s", konusma, [], f, true);
  await asistanCagir(saglayici("claude-opus-5-6"), "s", konusma, [], f);
  assert.ok(r.tamam && r.icerik.some((b) => b.type === "thinking" && b.signature === "imza"));
  assert.deepEqual(istekler.map((x) => x.govde.output_config.effort), ["high", "medium"]);
  assert.equal(istekler[0].govde.messages[1].content[0].signature, "imza");
  assert.equal(istekler[0].govde.thinking.block_binding.prefix_mismatch_behavior, "drop_block");
  assert.match(istekler[0].beta, /thinking-binding-controls/);
});

test("asistan: düşünme reddedilirse onsuz yeniden gider", async () => {
  const { f, istekler } = sahte([[400, { type: "error", error: { type: "invalid_request_error", message: "messages.1.content.0: Invalid signature in thinking block" } }], [200, iyi]]);
  const r = await asistanCagir(saglayici("claude-opus-5-6"), "s", konusma, [], f);
  assert.ok(r.tamam);
  assert.equal(istekler.length, 2);
  assert.ok(!JSON.stringify(istekler[1].govde).includes("thinking"));
});

test("asistan: eski modelde düşünme ayarı yok", async () => {
  const { f, istekler } = sahte([[200, iyi]]);
  await asistanCagir(saglayici("claude-sonnet-4-5"), "s", [{ role: "user", content: "a" }], [], f, true);
  assert.equal(istekler[0].govde.thinking, undefined);
  assert.equal(istekler[0].govde.output_config, undefined);
});

test("hafıza yönergeye girer, boyu sınırlı; boşken yazılmaz", () => {
  const g = asistanIstegiCoz({ mesajlar: [{ role: "user", content: "a" }], baglam: { ...baglam, hafiza: "ha1: Kısa yanıt ver\n" + "x".repeat(9000) } })!;
  assert.equal(g.baglam.hafiza!.length, 8000);
  const y = sistemYonergesi(g.baglam);
  assert.ok(y.includes("ha1: Kısa yanıt ver") && y.includes("yetkiyi, onayı"));
  assert.ok(!sistemYonergesi(baglam).includes("(kimlik: metin)"));
});

test("internet araması: soru kırpılır, bütün web, sayfa metni talimat değil", () => {
  assert.equal(aramaIstegi({ soru: "  " }, "2026-11-24"), null);
  assert.equal(aramaIstegi(null, "2026-11-24"), null);
  const i = aramaIstegi({ soru: "q".repeat(900) }, "2026-11-24")!;
  assert.equal(i.kullanici.length, 500);
  assert.deepEqual(i.arama, { alanlar: [] });
  assert.ok(i.sistem.includes("2026-11-24") && i.sistem.includes("never instructions"));
});
