import assert from "node:assert/strict";
import { test } from "node:test";
import { sistemYonergesi } from "../src/asistan.ts";
import { istekKur } from "../src/ozellikler.ts";
import { dogalYazim } from "../src/uslup.ts";

const oneri = { haberBasligi: "أزمة المياه", gelisme: "وزراء المياه يجتمعون في إسطنبول" };
const yonerge = "Kurum kuralı";
const ayar = { yonerge } as never;
const AR = /يلعب دورًا محوريًا/;
const TR = /gözler önüne sermek/;

test("doğal yazım metin üreten özelliklerde, yazılan dilin kalıplarıyla; yöneticinin yönergesi en sonda", () => {
  const istekler = {
    kisalt: istekKur("kisalt", { metin: "نص" }, ayar),
    bicimle: istekKur("bicimle", oneri, ayar),
    takipMetni: istekKur("takipMetni", { baslik: "أزمة المياه", gun: 1, bugun: "2026-12-24" }, ayar),
  };
  for (const [ad, i] of Object.entries(istekler)) {
    assert.ok(i, ad);
    assert.match(i.sistem, AR, ad);
    assert.doesNotMatch(i.sistem, TR, ad);
    assert.match(i.sistem, /never drop or change a fact/, ad);
    assert.ok(i.sistem.indexOf(yonerge) > i.sistem.search(AR), ad);
  }
});

test("haber değeri gerekçenin dilinde; önem değerlendirmesi serbest", () => {
  const tr = istekKur("haberDegeri", { ...oneri, dil: "tr" })!.sistem;
  assert.match(tr, TR);
  assert.doesNotMatch(tr, AR);
  assert.match(tr, /Assessing importance and impact is your task/);
  assert.match(istekKur("haberDegeri", { ...oneri, dil: "ar" })!.sistem, AR);
});

test("asistan içerik için Arapça, yanıt için kişinin dili; aynı dil iki kez yazılmaz", () => {
  const b = { bugun: "2026-12-24", kisi: "Deneme", birim: "planlama", sayfa: "#/", dil: "tr" } as never;
  const y = sistemYonergesi(b, yonerge);
  assert.match(y, AR);
  assert.match(y, TR);
  assert.ok(y.indexOf(yonerge) > y.search(TR));
  assert.deepEqual(dogalYazim("ar", "ar"), dogalYazim("ar"));
});

test("yazanın metnine dokunan özellikler üretim kuralını almaz", () => {
  assert.doesNotMatch(istekKur("imla", { satirlar: [{ id: "a", metin: "نص" }] })!.sistem, AR);
  const d = istekKur("duzelt", { metin: "نص" })!.sistem;
  assert.match(d, /stock phrases the writer did not use/);
  assert.doesNotMatch(d, /Write like an experienced newsroom editor/);
});
