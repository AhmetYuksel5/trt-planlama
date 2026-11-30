import { test } from "node:test";
import assert from "node:assert/strict";
import { istekKur, sonucCoz } from "../src/ozellikler.ts";

test("arapcaAd: Latin ad ve kısa ad yönergeye, adsız istek yok", () => {
  const i = istekKur("arapcaAd", { ad: "Imad Eltavaşi", kisa: "عماد" });
  assert.ok(i && i.kullanici.includes("Imad Eltavaşi") && i.kullanici.includes("عماد"));
  assert.equal(istekKur("arapcaAd", { ad: "" }), null);
});

test("arapcaAd: yalnız Arapça harfli kısa ad geçer", () => {
  assert.equal(sonucCoz("arapcaAd", " عماد الطواشي "), "عماد الطواشي");
  assert.equal(sonucCoz("arapcaAd", "«عماد الطواشي»"), "عماد الطواشي");
  assert.equal(sonucCoz("arapcaAd", "The name is عماد"), null);
  assert.equal(sonucCoz("arapcaAd", ""), null);
});
