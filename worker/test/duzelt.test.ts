import assert from "node:assert/strict";
import { test } from "node:test";
import { istekKur, sonucCoz } from "../src/ozellikler.ts";

test("Arapça düzelt: metin gider, doğal dil yönergede", () => {
  const i = istekKur("duzelt", { metin: "ارجو ان تعطوا رايكم في الموضوع" });
  assert.ok(i);
  assert.equal(i.kullanici, "ارجو ان تعطوا رايكم في الموضوع");
  assert.match(i.sistem, /keep it natural/);
  assert.match(i.sistem, /Do not make it more formal/);
  assert.equal(istekKur("duzelt", { metin: "" }), null);
  assert.equal(istekKur("duzelt", { metin: "x".repeat(5000) }), null);
  const y = istekKur("duzelt", { metin: "نص" }, { acik: true, birimler: [], gunlukSinir: 5, yonerge: "لا تغير الأسماء" });
  assert.match(y!.sistem, /لا تغير الأسماء/);
});

test("Arapça düzelt: yanıt metnin kendisi", () => {
  assert.equal(sonucCoz("duzelt", "  أرجو أن تعطوا رأيكم في الموضوع \n"), "أرجو أن تعطوا رأيكم في الموضوع");
  assert.equal(sonucCoz("duzelt", "  "), null);
});
