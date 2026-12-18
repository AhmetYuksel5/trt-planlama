import assert from "node:assert/strict";
import { test } from "node:test";
import { RET_ANKETI } from "../src/anket.ts";
import { isle, type Bagimlilik, type Env } from "../src/index.ts";

/* Girişsiz ret gerekçeleri anketi (src/anket.ts): oturum yok, köken denetimi, kişi başına anahtar. Adlar kurgusal. */
const KOKEN = "https://plannersflow.net";
const kur = () => {
  const depo = new Map<string, string>();
  const env: Env = {
    YZ: {
      get: async (k) => depo.get(k) ?? null,
      put: async (k, v) => void depo.set(k, v),
      list: async ({ prefix }) => ({ keys: [...depo.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }),
    },
    FIREBASE_PROJE: "deneme",
    KOKENLER: KOKEN,
  };
  const d = { fetch: (async () => new Response("", { status: 500 })) as typeof fetch, simdi: () => 1_800_000_000_000, anahtarBul: async () => null } as unknown as Bagimlilik;
  const iste = (yontem: string, yol: string, govde?: unknown, koken = KOKEN) =>
    isle(new Request(`https://yz.plannersflow.net${yol}`, { method: yontem, headers: { origin: koken, "content-type": "application/json" }, ...(govde !== undefined && { body: JSON.stringify(govde) }) }), env, d);
  return { iste, depo };
};
const tam = (v: "kal" | "cik") => Object.fromEntries(RET_ANKETI.map((n) => [n, v]));

test("oturumsuz oy kaydedilir, okunur ve kişi kendi oyunu değiştirir", async () => {
  const { iste } = kur();
  let r = await iste("POST", "/anket/ret", { id: "abcdefgh12345", ad: "Deneme Kişi", secim: tam("kal"), not: "8 ile 9 birleşsin" });
  assert.equal(r.status, 200);
  r = await iste("POST", "/anket/ret", { id: "zzzzzzzz99999", ad: "Öbür Kişi", secim: tam("cik") });
  assert.equal(r.status, 200);
  r = await iste("POST", "/anket/ret", { id: "abcdefgh12345", ad: "Deneme Kişi", secim: tam("cik"), not: "" });
  assert.equal(r.status, 200);
  const j = (await (await iste("GET", "/anket/ret?ben=abcdefgh12345")).json()) as { oylar: { ad: string; secim: Record<string, string>; benim: boolean }[] };
  assert.equal(j.oylar.length, 2);
  const ben = j.oylar.find((o) => o.benim)!;
  assert.equal(ben.ad, "Deneme Kişi");
  assert.equal(ben.secim.haberDegeri, "cik");
  assert.ok(!JSON.stringify(j).includes("zzzzzzzz99999"), "başkasının kimliği dışarı verilmez");
});

test("eksik ya da bozuk oy reddedilir", async () => {
  const { iste, depo } = kur();
  for (const g of [
    { id: "kisa", ad: "Ad Soyad", secim: tam("kal") },
    { id: "abcdefgh12345", ad: "A", secim: tam("kal") },
    { id: "abcdefgh12345", ad: "Ad Soyad", secim: { ...tam("kal"), politika: "belki" } },
    { id: "abcdefgh12345", ad: "Ad Soyad", secim: { haberDegeri: "kal" } },
  ]) assert.equal((await iste("POST", "/anket/ret", g)).status, 400, JSON.stringify(g));
  assert.equal(depo.size, 0);
});

test("izinsiz kökenden okunmaz ve yazılmaz", async () => {
  const { iste } = kur();
  assert.equal((await iste("GET", "/anket/ret", undefined, "https://baska.example")).status, 403);
  assert.equal((await iste("POST", "/anket/ret", { id: "abcdefgh12345", ad: "Ad Soyad", secim: tam("kal") }, "https://baska.example")).status, 403);
});
