import assert from "node:assert/strict";
import { test } from "node:test";
import { PARCA_SINIRI, aktarimBaglantisi, paketteAktarimVar, aktarimBilgisi, aktarimParcasi, dosyalariOku, indirmeAdresiGecerli, parcaGecerli, weTransferAdresi, weTransferParcala } from "../src/aktarim.ts";

/* WeTransfer önizlemesi (worker/src/aktarim.ts). Ağ yok: WeTransfer sahte fetch'le; kimlikler uydurma. */

const A = "0123456789abcdef0123456789abcdef20261213000000";

test("yalnız WeTransfer adresi kabul edilir", () => {
  assert.ok(weTransferAdresi("https://we.tl/t-AbCdEf1234"));
  assert.ok(weTransferAdresi(`https://wetransfer.com/downloads/${A}/abc123`));
  assert.ok(weTransferAdresi(`https://firma.wetransfer.com/downloads/${A}/abc123`));
  assert.equal(weTransferAdresi("http://we.tl/t-x"), null);
  assert.equal(weTransferAdresi("https://wetransfer.com.ornek.example/downloads/a/b"), null);
  assert.equal(weTransferAdresi("https://169.254.169.254/latest"), null);
  assert.equal(weTransferAdresi(42), null);
});

test("indirme adresinden aktarım, alıcı ve güvenlik kodu", () => {
  assert.deepEqual(weTransferParcala(new URL(`https://wetransfer.com/downloads/${A}/abc123?t_exp=1`)), { aktarim: A, kod: "abc123" });
  assert.deepEqual(weTransferParcala(new URL(`https://wetransfer.com/downloads/${A}/alici99/abc123`)), { aktarim: A, alici: "alici99", kod: "abc123" });
  assert.equal(weTransferParcala(new URL("https://wetransfer.com/")), null);
  assert.equal(weTransferParcala(new URL(`https://wetransfer.com/downloads/${A}/../x`)), null);
});

test("dosya listesi: files ya da items, klasör öğesi atlanır", () => {
  assert.deepEqual(
    dosyalariOku({ expires_at: "2026-12-20T10:00:00Z", files: [{ id: "f1abc", name: "haber.mp4", size: 1200 }, { id: "d1abc", name: "klasor", type: "folder" }] }),
    { sonGun: "2026-12-20T10:00:00Z", dosyalar: [{ id: "f1abc", ad: "haber.mp4", boyut: 1200 }] },
  );
  assert.deepEqual(dosyalariOku({ items: [{ id: "f2abc", name: "ses.m4a", content_identifier: "file" }] }), { dosyalar: [{ id: "f2abc", ad: "ses.m4a" }] });
  // Gerçek yanıtın biçimi (2026-12): items[], item_type, previewable; ham MXF önizlenemez.
  assert.deepEqual(dosyalariOku({ expires_at: "2027-01-12T14:54:15Z", items: [{ id: "f3abc", name: "HABER.mxf", size: 1290826016, item_type: "file", previewable: false, content_identifier: "file" }] }), {
    sonGun: "2027-01-12T14:54:15Z",
    dosyalar: [{ id: "f3abc", ad: "HABER.mxf", boyut: 1290826016, onizlenir: false }],
  });
  assert.deepEqual(dosyalariOku(null), { dosyalar: [] });
});

type Cagri = { adres: string; govde?: Record<string, unknown> };
const sahte = (yanitlar: (c: Cagri) => Response) => {
  const cagrilar: Cagri[] = [];
  const f = (async (adres: string | URL, o?: RequestInit) => {
    const c = { adres: String(adres), govde: o?.body ? JSON.parse(String(o.body)) : undefined };
    cagrilar.push(c);
    return yanitlar(c);
  }) as typeof fetch;
  return { f, cagrilar };
};
const yonlenmis = (url: string) => {
  const r = new Response("<html></html>", { status: 200 });
  Object.defineProperty(r, "url", { value: url });
  return r;
};

test("we.tl çözülür, dosyalar ve geçici adres alınır", async () => {
  const { f, cagrilar } = sahte((c) => {
    if (c.adres.startsWith("https://we.tl/")) return yonlenmis(`https://wetransfer.com/downloads/${A}/kod777?t_s=link`);
    if (c.adres.endsWith("/prepare-download")) return Response.json({ state: "downloadable", files: [{ id: "f1abc", name: "a.mp4", size: 5 }] });
    if (c.adres.endsWith("/download")) return Response.json({ direct_link: "https://download.wetransfer.com/eu2/abc/a.mp4?token=x" });
    return new Response("", { status: 500 });
  });
  assert.deepEqual(await aktarimBilgisi("https://we.tl/t-AbCdEf1234", f), { dosyalar: [{ id: "f1abc", ad: "a.mp4", boyut: 5 }] });
  assert.equal(cagrilar[1].adres, `https://wetransfer.com/api/v4/transfers/${A}/prepare-download`);
  assert.deepEqual(cagrilar[1].govde, { security_hash: "kod777" });
  assert.deepEqual(await aktarimBaglantisi("https://we.tl/t-AbCdEf1234", "f1abc", f), { baglanti: "https://download.wetransfer.com/eu2/abc/a.mp4?token=x" });
  assert.deepEqual(cagrilar[3].govde, { security_hash: "kod777", intent: "single_file", file_ids: ["f1abc"] });
});

test("süresi dolmuş ya da bulunmayan aktarım 'yok'; başka adrese gidilmez", async () => {
  const { f, cagrilar } = sahte((c) => (c.adres.startsWith("https://we.tl/") ? yonlenmis("https://www.wetransfer.com/redirect/error") : Response.json({ message: "Transfer not found" }, { status: 404 })));
  assert.deepEqual(await aktarimBilgisi("https://we.tl/t-yok", f), { hata: "yok" });
  assert.deepEqual(await aktarimBilgisi(`https://wetransfer.com/downloads/${A}/kod`, f), { hata: "yok" });
  assert.deepEqual(await aktarimBilgisi("https://ornek.example/x", f), { hata: "girdi" });
  assert.deepEqual(await aktarimBaglantisi(`https://wetransfer.com/downloads/${A}/kod`, "../x", f), { hata: "girdi" });
  assert.ok(cagrilar.every((c) => /^https:\/\/(we\.tl|wetransfer\.com)\//.test(c.adres)));
  const { f: f2 } = sahte(() => Response.json({ direct_link: "http://duz.example/a" }));
  assert.equal((await aktarimBaglantisi(`https://wetransfer.com/downloads/${A}/kod777`, "f1abc", f2) as { hata: string }).hata, "servis");
});

test("ham video önizlemesi: parça sınırı, yalnız WeTransfer'in indirme sunucusu, aralık isteği", async () => {
  assert.ok(parcaGecerli(0, 31744));
  assert.ok(!parcaGecerli(-1, 10) && !parcaGecerli(0, 0) && !parcaGecerli(0, PARCA_SINIRI + 1) && !parcaGecerli("0", 10) && !parcaGecerli(1.5, 10));
  assert.ok(indirmeAdresiGecerli("https://download.wetransfer.com/eu2/abc/a.mxf?token=x"));
  assert.ok(!indirmeAdresiGecerli("https://ornek.example/a.mxf") && !indirmeAdresiGecerli("http://download.wetransfer.com/a"));
  let aralik = "";
  const f = (async (_: string | URL, o?: RequestInit) => {
    aralik = new Headers(o?.headers).get("range") ?? "";
    return new Response(new Uint8Array(100).fill(7), { status: 206, headers: { "content-range": "bytes 10-109/1000" } });
  }) as typeof fetch;
  const r = await aktarimParcasi("https://download.wetransfer.com/eu2/abc/a.mxf", 10, 100, f);
  assert.ok(r instanceof Response);
  assert.equal(aralik, "bytes=10-109");
  assert.equal((await (r as Response).arrayBuffer()).byteLength, 100);
  // Aralığı tanımayan sunucu bütün dosyayı gönderse de yalnız istenen kadar döner.
  const f2 = (async () => new Response(new Uint8Array(5000), { status: 200 })) as typeof fetch;
  assert.equal((await ((await aktarimParcasi("https://download.wetransfer.com/a", 0, 64, f2)) as Response).arrayBuffer()).byteLength, 64);
  assert.deepEqual(await aktarimParcasi("https://ornek.example/a", 0, 64, f2), { hata: "servis", ayrinti: "adres" });
});

test("paketteAktarimVar: yalnız paketin ana ya da ek WeTransfer bağlantısı", () => {
  const j = JSON.stringify({ video: ` https://wetransfer.com/downloads/${A}/kod777 `, ekVideolar: [{ url: "https://we.tl/t-AbCdEf1234" }, { url: 5 }, null] });
  assert.equal(paketteAktarimVar(j, `https://wetransfer.com/downloads/${A}/kod777`), true);
  assert.equal(paketteAktarimVar(j, "https://we.tl/t-AbCdEf1234"), true);
  assert.equal(paketteAktarimVar(j, `https://wetransfer.com/downloads/${A}/kod77`), false, "önek eşleşmez");
  assert.equal(paketteAktarimVar(j, "https://ornek.example/x"), false);
  assert.equal(paketteAktarimVar("bozuk", "https://we.tl/t-AbCdEf1234"), false);
  assert.equal(paketteAktarimVar(JSON.stringify({ video: "https://we.tl/t-baska" }), "https://we.tl/t-AbCdEf1234"), false);
});

/* SwissTransfer (aktarim.ts → swissBaglantisi, swissOku): ağ yok, kimlikler uydurma. */
const L = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";
const F = "6fa459ea-ee8a-4ca4-894e-db77e160355e";
const swissYanit = (hak: number, ek: Record<string, unknown> = {}) => ({
  linkUUID: L,
  downloadCounterCredit: hak,
  expiredDate: "2099-01-01T00:00:00+00:00",
  container: { needPassword: false, files: [{ UUID: F, fileName: "haber.mp4", fileSizeInBytes: 5000, deletedDate: null }], ...ek },
});
const swissFetch = (j: unknown, durum = 200, cagrilar: string[] = []) =>
  (async (u: string | URL | Request) => {
    cagrilar.push(String(u));
    return new Response(JSON.stringify(j), { status: durum, headers: { "content-type": "application/json" } });
  }) as typeof fetch;

test("SwissTransfer: yalnız swisstransfer.com'un /d/ ve /dl/ bağlantısı", async () => {
  const { swissBaglantisi } = await import("../src/aktarim.ts");
  assert.equal(swissBaglantisi(`https://www.swisstransfer.com/d/${L}`), L);
  assert.equal(swissBaglantisi(`https://www.swisstransfer.com/dl/${L}`), L);
  assert.equal(swissBaglantisi(`https://swisstransfer.com.ornek.example/d/${L}`), null);
  assert.equal(swissBaglantisi(`http://www.swisstransfer.com/d/${L}`), null);
  assert.equal(swissBaglantisi("https://www.swisstransfer.com/d/../x"), null);
});

test("SwissTransfer: dosyalar ve kalan hak; çıplak ya da data içinde", async () => {
  const c: string[] = [];
  const b = await aktarimBilgisi(`https://www.swisstransfer.com/d/${L}`, swissFetch(swissYanit(80), 200, c));
  assert.deepEqual(b, { dosyalar: [{ id: F, ad: "haber.mp4", boyut: 5000 }], sonGun: "2099-01-01T00:00:00+00:00", kalanHak: 80 });
  assert.ok(c.every((x) => x.startsWith("https://www.swisstransfer.com/api/")));
  assert.equal("hata" in (await aktarimBilgisi(`https://www.swisstransfer.com/d/${L}`, swissFetch({ data: swissYanit(5) }))), false);
  assert.deepEqual(await aktarimBilgisi(`https://www.swisstransfer.com/d/${L}`, swissFetch(swissYanit(5, { needPassword: true }))), { hata: "yok", ayrinti: "sifre" });
  assert.deepEqual(await aktarimBilgisi(`https://www.swisstransfer.com/d/${L}`, swissFetch({ message: "Object not found" }, 404)), { hata: "yok" });
});

test("SwissTransfer: hak eşiğin üstündeyse oynatma adresi, altındaysa verilmez", async () => {
  const adres = `https://www.swisstransfer.com/d/${L}`;
  assert.deepEqual(await aktarimBaglantisi(adres, F, swissFetch(swissYanit(21))), { baglanti: `https://www.swisstransfer.com/api/download/${L}/${F}` });
  assert.deepEqual(await aktarimBaglantisi(adres, F, swissFetch(swissYanit(20))), { hata: "hak", ayrinti: "20" });
  assert.deepEqual(await aktarimBaglantisi(adres, L, swissFetch(swissYanit(80))), { hata: "yok" });
  assert.deepEqual(await aktarimBaglantisi(adres, "x", swissFetch(swissYanit(80))), { hata: "girdi" });
});

test("paketteAktarimVar: paketin SwissTransfer bağlantısı da", () => {
  assert.equal(paketteAktarimVar(JSON.stringify({ video: `https://www.swisstransfer.com/d/${L}` }), `https://www.swisstransfer.com/d/${L}`), true);
  assert.equal(paketteAktarimVar(JSON.stringify({ video: `https://www.swisstransfer.com/d/${F}` }), `https://www.swisstransfer.com/d/${L}`), false);
});
