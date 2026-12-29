import assert from "node:assert/strict";
import { test } from "node:test";
import { ayarBirlestir, bosAyar, type Ayar } from "../src/ayar.ts";
import { isle, type Bagimlilik, type Env } from "../src/index.ts";

/*
 * Worker'ın uçtan uca davranışı: gerçek RSA imzalı oturum belgesiyle,
 * Firestore, Claude ve OpenAI uyumlu uç sahte fetch'le. Ağa çıkılmıyor.
 */

const PROJE = "deneme-proje";
const KOKEN = "https://plannersflow.net";
const SIMDI = Date.UTC(2026, 9, 14, 9, 0, 0);

const ciftler = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const acik = { ...(await crypto.subtle.exportKey("jwk", ciftler.publicKey)), kid: "k1" };
const yabanci = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);

const b64u = (b: Uint8Array | string) => Buffer.from(b).toString("base64url");
const belge = async (uid: string, o: { anahtar?: CryptoKey; aud?: string; exp?: number } = {}) => {
  const bas = b64u(JSON.stringify({ alg: "RS256", kid: "k1", typ: "JWT" }));
  const s = Math.floor(SIMDI / 1000);
  const yuk = b64u(JSON.stringify({ sub: uid, aud: o.aud ?? PROJE, iss: `https://securetoken.google.com/${o.aud ?? PROJE}`, iat: s - 10, exp: o.exp ?? s + 3600, email: `${uid}@ornek.test` }));
  const imza = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", o.anahtar ?? ciftler.privateKey, new TextEncoder().encode(`${bas}.${yuk}`)));
  return `${bas}.${yuk}.${b64u(imza)}`;
};

const GENEL_BIRIMLER: string[] = [];
let FIRESTORE_DURUM = 200;
const KISILER: Record<string, { birim: string; yonetici?: boolean; pasif?: boolean }> = {
  yon: { birim: "planlama", yonetici: true },
  pl: { birim: "planlama" },
  nd: { birim: "newsdesk" },
  pas: { birim: "planlama", pasif: true },
  mb: { birim: "muhabir" },
};

const WT = "https://wetransfer.com/downloads/abcd1234/kod777";
const WT_EK = "https://wetransfer.com/downloads/efgh5678/kod888";
const PAKETLER: Record<string, { m: string[]; j: Record<string, unknown> }> = {
  p1: { m: ["mb"], j: { id: "p1", muhabirId: "mb", video: ` ${WT} `, ekVideolar: [{ url: WT_EK, zaman: "2026-10-14T08:00:00Z" }] } },
  p2: { m: ["baska"], j: { id: "p2", muhabirId: "baska", video: WT } },
};
let paketOkumasi = 0;

const kur = () => {
  const depo = new Map<string, string>();
  const env: Env = {
    YZ: { get: async (k) => depo.get(k) ?? null, put: async (k, v) => void depo.set(k, v) },
    FIREBASE_PROJE: PROJE,
    KOKENLER: KOKEN,
  };
  const istekler: { url: string; govde: any; basliklar: Record<string, string> }[] = [];
  let saglayiciYaniti: { durum: number; govde: unknown } = { durum: 200, govde: null };
  const sahteFetch = (async (girdi: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(girdi as RequestInfo, init);
    const url = req.url;
    if (url.endsWith("/documents/ayar/genel"))
      return Response.json({ fields: { gundemPaylasim: { mapValue: { fields: { birimler: { arrayValue: { values: GENEL_BIRIMLER.map((b) => ({ stringValue: b })) } }, kisiler: { arrayValue: {} } } } } } });
    // Paket belgesi muhabirin kendi oturumuyla: kuralın vermediği (başkasının) paket 403.
    if (url.includes("/documents/paketler/")) {
      const p = PAKETLER[decodeURIComponent(url.split("/").pop()!)];
      const uid = JSON.parse(Buffer.from((req.headers.get("authorization") ?? "").split(".")[1] ?? "", "base64url").toString() || "{}").sub;
      paketOkumasi++;
      return p && p.m.includes(uid) ? Response.json({ fields: { j: { stringValue: JSON.stringify(p.j) } } }) : Response.json({ error: { message: "Missing or insufficient permissions." } }, { status: 403 });
    }
    if (url.startsWith("https://firestore.googleapis.com/")) {
      if (FIRESTORE_DURUM !== 200) return Response.json({ error: { message: "Quota exceeded." } }, { status: FIRESTORE_DURUM });
      const uid = decodeURIComponent(url.split("/").pop()!);
      const k = KISILER[uid];
      if (!k) return new Response("{}", { status: 404 });
      return Response.json({ fields: { pasif: { booleanValue: !!k.pasif }, hesapYoneticisi: { booleanValue: !!k.yonetici }, j: { stringValue: JSON.stringify({ id: uid, birim: k.birim }) } } });
    }
    if (url.endsWith("/prepare-download")) return Response.json({ state: "downloadable", files: [{ id: "f1abc", name: "a.mp4", size: 5 }] });
    const govde = req.method === "POST" ? await req.json() : null;
    istekler.push({ url, govde, basliklar: Object.fromEntries(req.headers) });
    if (saglayiciYaniti.govde) return Response.json(saglayiciYaniti.govde, { status: saglayiciYaniti.durum });
    if (url === "https://api.anthropic.com/v1/messages?beta=true" || url === "https://api.anthropic.com/v1/messages")
      return Response.json({ id: "m1", type: "message", role: "assistant", model: govde.model, content: [{ type: "text", text: "  سطر قصير  " }], stop_reason: "end_turn", usage: { input_tokens: 1, output_tokens: 1 } });
    if (url === "https://api.ornek.test/v1/chat/completions") return Response.json({ choices: [{ message: { content: "سطر من مزود آخر" } }] });
    // OpenAI'ın yeni modelleri gibi: max_tokens reddediliyor, max_completion_tokens isteniyor
    if (url === "https://api.yeni.test/v1/chat/completions")
      return "max_tokens" in govde
        ? Response.json({ error: { message: "Unsupported parameter: 'max_tokens' is not supported with this model. Use 'max_completion_tokens' instead." } }, { status: 400 })
        : Response.json({ choices: [{ message: { content: "سطر من نموذج جديد" } }] });
    if (url === "https://api.ornek.test/v1/models") return Response.json({ data: [{ id: "ornek-mini" }, { id: "text-embedding-3" }, { id: "ornek-buyuk" }, { id: "tts-1" }] });
    if (url.startsWith("https://api.anthropic.com/v1/models"))
      return Response.json({ data: [{ id: "claude-opus-5-5", type: "model", display_name: "Opus", created_at: "2026-01-01T00:00:00Z" }], has_more: false, first_id: "claude-opus-5-5", last_id: "claude-opus-5-5" });
    if (url === "https://api.yok.test/v1/chat/completions") return Response.json({ error: { message: "The model `yok-model` does not exist" } }, { status: 404 });
    if (url === "https://haber.test/makale")
      return new Response(`<html><head><meta property="og:title" content="عنوان الخبر"><script>x()</script></head><body><nav><p>قائمة الموقع الطويلة التي لا علاقة لها بالخبر نفسه إطلاقا</p></nav><article><h1>عنوان</h1><p>الفقرة الأولى من الخبر وهي طويلة بما يكفي لتظهر في القارئ.</p><p>قصير</p><p>الفقرة الثانية من الخبر وهي أيضا طويلة بما يكفي لتظهر هنا.</p></article><aside><p>خبر آخر في الشريط الجانبي لا ينبغي أن يظهر في القارئ أبدا</p></aside></body></html>`);
    if (url === "https://news.google.com/rss/articles/yon")
      return new Response(`<html><body><c-wiz data-n-au="https://haber.test/makale"></c-wiz></body></html>`);
    if (url === "https://haber.test/rss")
      return new Response(`<?xml version="1.0"?><rss><channel><title>Akış</title>
        <item><title><![CDATA[اشتباكات في <b>الفاشر</b>]]></title><link>https://haber.test/1</link><pubDate>Wed, 14 Oct 2026 08:00:00 GMT</pubDate><description>&lt;p&gt;قتلى &amp;amp; جرحى&lt;/p&gt;</description></item>
        <item><title>Kötü bağlantı</title><link>javascript:alert(1)</link></item>
      </channel></rss>`);
    if (url === "https://haber.test/toplayici")
      return new Response(`<rss><channel><item><title>Egypt hosts Gaza talks - Foreign Affairs - Egypt</title><link>https://news.google.com/rss/articles/def</link><pubDate>Wed, 14 Oct 2026 06:00:00 GMT</pubDate><source url="https://english.ahram.org.eg">Ahram Online</source></item><item><title>Talks on Sudan resume in Jeddah - Reuters</title><link>https://news.google.com/rss/articles/abc</link><pubDate>Wed, 14 Oct 2026 06:00:00 GMT</pubDate><description>&lt;a href="https://x"&gt;Talks&lt;/a&gt;</description><source url="https://www.reuters.com">Reuters</source></item></channel></rss>`);
    if (url === "https://t.me/s/ornekkanal")
      return new Response(`<html><head><meta property="og:title" content="قناة الجزيرة"></head><body>
        <div class="tgme_widget_message_wrap js-widget_message_wrap"><div class="tgme_widget_message" data-post="ornekkanal/10"><div class="tgme_widget_message_text js-message_text" dir="auto">🔴 عاجل | مصدر بالجيش السوداني: مسيرة قصفت محطة الكهرباء<br/>تفاصيل أخرى عن الهجوم https://hdth.tv/abc<br/>@ornekkanal</div><time datetime="2026-10-14T07:00:00+00:00"></time></div></div>
        <div class="tgme_widget_message_wrap js-widget_message_wrap"><div class="tgme_widget_message" data-post="ornekkanal/11"><time datetime="2026-10-14T08:00:00+00:00"></time></div></div>
        <div class="tgme_widget_message_wrap js-widget_message_wrap"><div class="tgme_widget_message" data-post="ornekkanal/12"><div class="tgme_widget_message_text js-message_text" dir="auto">&rlm;ترمب: لن أناقش ذلك</div><time datetime="2026-10-14T09:00:00+00:00"></time></div></div>
      </body></html>`);
    if (url === "https://haber.test/atom")
      return new Response(`<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Tigray talks</title><link rel="alternate" href="https://haber.test/a"/><updated>2026-10-14T07:00:00Z</updated><summary>TPLF and federal government</summary></entry></feed>`);
    return new Response("yok", { status: 404 });
  }) as typeof fetch;
  const onbellekDeposu = new Map<string, string>();
  let onbellekBozuk = false;
  const d: Bagimlilik = {
    fetch: sahteFetch,
    simdi: () => SIMDI,
    anahtarBul: async (kid) => (kid === "k1" ? acik : undefined),
    onbellek: {
      get: async (k) => onbellekDeposu.get(k) ?? null,
      put: async (k, v) => {
        if (onbellekBozuk) throw new Error("önbellek yazılamadı");
        onbellekDeposu.set(k, v);
      },
    },
  };
  const cagir = async (yol: string, uid: string | null, govde?: unknown, method = govde === undefined ? "GET" : "POST", b?: string) =>
    isle(
      new Request(`https://yz.plannersflow.net${yol}`, {
        method,
        headers: { origin: KOKEN, ...(uid || b ? { authorization: `Bearer ${b ?? (await belge(uid!))}` } : {}), "content-type": "application/json" },
        body: govde === undefined ? undefined : JSON.stringify(govde),
      }),
      env,
      d,
    );
  return { depo, env, d, cagir, istekler, onbellekDeposu, onbellegiBoz: () => (onbellekBozuk = true), saglayiciYaniti: (y: typeof saglayiciYaniti) => (saglayiciYaniti = y) };
};

const AYAR = {
  saglayicilar: [
    { id: "claude", ad: "Claude", tur: "anthropic", model: "claude-opus-5-5", anahtar: "sk-ant-gizli-1234" },
    { id: "diger", ad: "Diğer", tur: "openai", adres: "https://api.ornek.test/v1/", model: "ornek-model", anahtar: "sk-diger-5678" },
  ],
  ozellikler: { kisalt: { acik: true, saglayici: "claude", birimler: ["planlama"], gunlukSinir: 2 } },
};

test("oturum: imzasız, yabancı anahtarla, süresi geçmiş, başka proje reddedilir", async () => {
  const t = kur();
  assert.equal((await t.cagir("/durum", null)).status, 401);
  assert.equal((await t.cagir("/durum", null, undefined, "GET", await belge("pl", { anahtar: yabanci.privateKey }))).status, 401);
  assert.equal((await t.cagir("/durum", null, undefined, "GET", await belge("pl", { exp: Math.floor(SIMDI / 1000) - 3600 }))).status, 401);
  assert.equal((await t.cagir("/durum", null, undefined, "GET", await belge("pl", { aud: "baska-proje" }))).status, 401);
  assert.equal((await t.cagir("/durum", null, undefined, "GET", "a.b.c")).status, 401);
  // Kayıtsız ve pasif kişi
  assert.equal((await t.cagir("/durum", "yok")).status, 403);
  assert.equal((await t.cagir("/durum", "pas")).status, 403);
  assert.equal((await t.cagir("/durum", "pl")).status, 200);
});

test("CORS: izinli köken yanıtta, başkası ön istekte reddedilir", async () => {
  const t = kur();
  const r = await t.cagir("/durum", "pl");
  assert.equal(r.headers.get("access-control-allow-origin"), KOKEN);
  const on = await isle(new Request("https://yz.plannersflow.net/durum", { method: "OPTIONS", headers: { origin: "https://kotu.test" } }), t.env, t.d);
  assert.equal(on.status, 403);
});

test("ayar yalnız tam yöneticide; anahtar tarayıcıya gitmez, boş bırakılınca korunur", async () => {
  const t = kur();
  assert.equal((await t.cagir("/ayar", "pl")).status, 403);
  assert.equal((await t.cagir("/ayar", "pl", AYAR, "PUT")).status, 403);
  const yaz = await t.cagir("/ayar", "yon", AYAR, "PUT");
  assert.equal(yaz.status, 200);
  const oku = await (await t.cagir("/ayar", "yon")).json();
  assert.ok(!JSON.stringify(oku).includes("gizli"), "anahtar yanıtta yok");
  assert.equal(oku.saglayicilar[0].anahtarSonu, "1234");
  assert.equal(oku.saglayicilar[1].adres, "https://api.ornek.test/v1", "sondaki eğik çizgi kalkar");
  // Anahtarsız kayıt eskisini korur, boş metin siler
  const ikinci = structuredClone(AYAR) as any;
  delete ikinci.saglayicilar[0].anahtar;
  ikinci.saglayicilar[1].anahtar = "";
  await t.cagir("/ayar", "yon", ikinci, "PUT");
  const depodaki: Ayar = JSON.parse(t.depo.get("ayar")!);
  assert.equal(depodaki.saglayicilar[0].anahtar, "sk-ant-gizli-1234");
  assert.equal(depodaki.saglayicilar[1].anahtar, undefined);
});

test("ayar denetimi: http adres, bilinmeyen tür, olmayan sağlayıcı reddedilir", () => {
  const e = bosAyar();
  const k = (x: unknown) => ("hata" in ayarBirlestir(e, x) ? (ayarBirlestir(e, x) as { hata: string }).hata : "tamam");
  assert.equal(k({ saglayicilar: [{ id: "a", tur: "openai", adres: "http://ornek.test/v1", model: "m" }] }), "adres");
  assert.equal(k({ saglayicilar: [{ id: "a", tur: "baska", model: "m" }] }), "tur");
  assert.equal(k({ saglayicilar: [{ id: "a", tur: "anthropic", model: "" }] }), "model");
  assert.equal(k({ saglayicilar: [{ id: "A B", tur: "anthropic", model: "m" }] }), "kimlik");
  assert.equal(k({ saglayicilar: [], ozellikler: { kisalt: { acik: true, saglayici: "yok" } } }), "saglayici");
  assert.equal(k({ saglayicilar: [{ id: "a", tur: "anthropic", model: "m" }], ozellikler: { kisalt: { acik: true, saglayici: "a", gunlukSinir: 5 } } }), "tamam");
});

test("kısalt: Claude'a SDK ile gider, birim süzgeci ve günlük sınır işler", async () => {
  const t = kur();
  await t.cagir("/ayar", "yon", AYAR, "PUT");
  // Newsdesk listede değil
  const nd = await (await t.cagir("/durum", "nd")).json();
  assert.deepEqual(Object.keys(nd.ozellikler), ["haritaYer"], "yalnız ayarsız açık gelen");
  assert.equal((await t.cagir("/calistir", "nd", { ozellik: "kisalt", girdi: { metin: "نص" } })).status, 403);
  const durum = await (await t.cagir("/durum", "pl")).json();
  assert.deepEqual(durum.ozellikler.kisalt, { sinir: 2, kalan: 2 });
  const r = await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "نص طويل عن التطورات في المنطقة" } });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.sonuc, "سطر قصير");
  assert.equal(j.kalan, 1);
  const istek = t.istekler.at(-1)!;
  assert.match(istek.url, /^https:\/\/api\.anthropic\.com\/v1\/messages/);
  assert.equal(istek.basliklar["x-api-key"], "sk-ant-gizli-1234");
  assert.match(istek.basliklar["anthropic-beta"], /server-side-fallback-2026-07-01/);
  assert.equal(istek.govde.fallbacks, "default");
  assert.equal(istek.govde.model, "claude-opus-5-5");
  assert.deepEqual(istek.govde.output_config, { effort: "low" });
  assert.equal(istek.govde.messages[0].content, "نص طويل عن التطورات في المنطقة");
  await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "نص" } });
  const ucuncu = await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "نص" } });
  assert.equal(ucuncu.status, 429, "günlük sınır doldu");
  // Tam yönetici birim süzgecinden bağımsız; toplam kullanım ayarda
  assert.equal((await t.cagir("/calistir", "yon", { ozellik: "kisalt", girdi: { metin: "نص" } })).status, 200);
  const ayar = await (await t.cagir("/ayar", "yon")).json();
  assert.equal(ayar.kullanim.kisalt, 3);
});

test("OpenAI uyumlu sağlayıcı, red ve anahtar hatası", async () => {
  const t = kur();
  const a = structuredClone(AYAR) as any;
  a.ozellikler.kisalt.saglayici = "diger";
  a.ozellikler.kisalt.gunlukSinir = 10;
  await t.cagir("/ayar", "yon", a, "PUT");
  const r = await (await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "نص" } })).json();
  assert.equal(r.sonuc, "سطر من مزود آخر");
  const istek = t.istekler.at(-1)!;
  assert.equal(istek.url, "https://api.ornek.test/v1/chat/completions");
  assert.equal(istek.basliklar.authorization, "Bearer sk-diger-5678");
  assert.equal(istek.govde.messages[0].role, "system");
  t.saglayiciYaniti({ durum: 401, govde: { error: "bad key" } });
  const h = await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "نص" } });
  assert.equal(h.status, 502);
  assert.equal((await h.json()).hata, "anahtar");
  // Claude reddi
  a.ozellikler.kisalt.saglayici = "claude";
  t.saglayiciYaniti({ durum: 200, govde: null });
  await t.cagir("/ayar", "yon", a, "PUT");
  t.saglayiciYaniti({ durum: 200, govde: { id: "m", type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: "refusal", stop_details: { type: "refusal", category: null, explanation: null }, usage: { input_tokens: 1, output_tokens: 0 } } });
  const red = await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "نص" } });
  assert.equal((await red.json()).hata, "red");
  // Başarısız çağrı hakkı yemez
  const durum = await (await t.cagir("/durum", "pl")).json();
  assert.equal(durum.ozellikler.kisalt.kalan, 9);
});

test("girdi denetimi ve kapalı özellik", async () => {
  const t = kur();
  assert.equal((await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "نص" } })).status, 403, "ayar yokken kapalı");
  await t.cagir("/ayar", "yon", AYAR, "PUT");
  assert.equal((await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "" } })).status, 400);
  assert.equal((await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "x".repeat(5000) } })).status, 400);
  assert.equal((await t.cagir("/calistir", "pl", { ozellik: "baska", girdi: { metin: "x" } })).status, 400);
  const kapali = structuredClone(AYAR) as any;
  kapali.saglayicilar[0].aktif = false;
  await t.cagir("/ayar", "yon", kapali, "PUT");
  assert.equal((await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "نص" } })).status, 403, "sağlayıcı kapalıyken");
});

test("OpenAI yeni model: max_tokens reddedilince max_completion_tokens; Dene sağlayıcının hata metnini döndürür", async () => {
  const t = kur();
  const a = {
    saglayicilar: [
      { id: "yeni", ad: "Yeni", tur: "openai", adres: "https://api.yeni.test/v1", model: "yeni-mini", anahtar: "sk-1" },
      { id: "yok", ad: "Yok", tur: "openai", adres: "https://api.yok.test/v1", model: "yok-model", anahtar: "sk-2" },
    ],
    ozellikler: { kisalt: { acik: true, saglayici: "yeni", birimler: [], gunlukSinir: 5 } },
  };
  await t.cagir("/ayar", "yon", a, "PUT");
  const r = await (await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "نص" } })).json();
  assert.equal(r.sonuc, "سطر من نموذج جديد");
  const son = t.istekler.filter((x) => x.url.includes("api.yeni.test"));
  assert.equal(son.length, 2, "bir kez max_tokens, bir kez max_completion_tokens");
  assert.ok("max_completion_tokens" in son[1].govde && !("max_tokens" in son[1].govde));
  assert.equal((await (await t.cagir("/dene", "yon", { saglayici: "yeni" })).json()).tamam, true);
  const h = await (await t.cagir("/dene", "yon", { saglayici: "yok" })).json();
  assert.equal(h.hata, "saglayici");
  assert.match(h.ayrinti, /404 The model `yok-model` does not exist/);
});

test("model listesi: yalnız tam yönetici, yeni yazılan ya da kayıtlı anahtarla; sohbet dışı modeller ayıklanır", async () => {
  const t = kur();
  await t.cagir("/ayar", "yon", AYAR, "PUT");
  assert.equal((await t.cagir("/modeller", "pl", { tur: "openai", adres: "https://api.ornek.test/v1", anahtar: "x" })).status, 403);
  const yeni = await (await t.cagir("/modeller", "yon", { tur: "openai", adres: "https://api.ornek.test/v1/", anahtar: "sk-yeni" })).json();
  assert.deepEqual(yeni.modeller, ["ornek-buyuk", "ornek-mini"]);
  assert.equal(t.istekler.at(-1)!.basliklar.authorization, "Bearer sk-yeni");
  const kayitli = await (await t.cagir("/modeller", "yon", { saglayici: "diger" })).json();
  assert.deepEqual(kayitli.modeller, ["ornek-buyuk", "ornek-mini"]);
  assert.equal(t.istekler.at(-1)!.basliklar.authorization, "Bearer sk-diger-5678");
  const claude = await (await t.cagir("/modeller", "yon", { saglayici: "claude" })).json();
  assert.deepEqual(claude.modeller, ["claude-opus-5-5"]);
  assert.equal((await t.cagir("/modeller", "yon", { tur: "openai", adres: "http://kotu.test/v1", anahtar: "x" })).status, 400);
  assert.equal((await t.cagir("/modeller", "yon", { tur: "openai", adres: "https://api.ornek.test/v1" })).status, 400, "anahtarsız");
  // Kayıtlı anahtar istekteki yabancı adrese gitmiyor: kayıtlı adres kullanılıyor
  await t.cagir("/modeller", "yon", { saglayici: "diger", tur: "openai", adres: "https://saldirgan.test/v1" });
  assert.ok(!t.istekler.some((x) => x.url.includes("saldirgan.test")), "saklı anahtar başka sunucuya gitmedi");
  assert.equal(t.istekler.at(-1)!.basliklar.authorization, "Bearer sk-diger-5678");
  // Yeni yazılan anahtar saklanmadı
  assert.ok(!t.depo.get("ayar")!.includes("sk-yeni"));
});

test("biçimle: OpenAI'da JSON kipi, tanımayan uçta onsuz; yönerge, başlık havuzu ve örnekler gider; alanlar ayıklanır", async () => {
  const t = kur();
  const a = structuredClone(AYAR) as any;
  a.ozellikler.bicimle = { acik: true, saglayici: "diger", birimler: [], gunlukSinir: 5, yonerge: "اكتب العنوان بلا أفعال" };
  await t.cagir("/ayar", "yon", a, "PUT");
  t.saglayiciYaniti({ durum: 200, govde: { choices: [{ message: { content: '```json\n{"header":"الحرب على غزة","strap":"خيام النازحين","gelisme":"آلاف النازحين","bicim":"pkg","fazla":"x"}\n```' } }] } });
  const girdi = { haberBasligi: "غزة", gelisme: "نص", basliklar: ["الحرب على غزة"], ornekler: [{ once: { haberBasligi: "أ" }, sonra: { haberBasligi: "ب" } }] };
  const r = await t.cagir("/calistir", "pl", { ozellik: "bicimle", girdi });
  assert.equal(r.status, 200);
  assert.deepEqual((await r.json()).sonuc, { haberBasligi: "الحرب على غزة", paketBasligi: "خيام النازحين", gelisme: "آلاف النازحين", bicim: "pkg" });
  const istek = t.istekler.at(-1)!;
  assert.deepEqual(istek.govde.response_format, { type: "json_object" });
  assert.match(istek.govde.messages[0].content, /اكتب العنوان بلا أفعال/, "yöneticinin yönergesi sistemde");
  const k = JSON.parse(istek.govde.messages[1].content);
  assert.deepEqual(k.existing_headers, ["الحرب على غزة"]);
  assert.equal(k.examples[0].planning_final.header, "ب");
  // response_format'ı tanımayan uç: bir kez daha, onsuz
  let sayi = 0;
  t.d.fetch = (async (g: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(g as RequestInfo, init);
    if (req.url.startsWith("https://firestore.googleapis.com/")) return Response.json({ fields: { j: { stringValue: JSON.stringify({ birim: "planlama" }) } } });
    const b = await req.json();
    sayi++;
    return b.response_format
      ? Response.json({ error: { message: "response_format is not supported" } }, { status: 400 })
      : Response.json({ choices: [{ message: { content: '{"header":"ح","strap":"","gelisme":"ج","bicim":"yok"}' } }] });
  }) as typeof fetch;
  const r2 = await (await t.cagir("/calistir", "pl", { ozellik: "bicimle", girdi })).json();
  assert.equal(sayi, 2);
  assert.deepEqual(r2.sonuc, { haberBasligi: "ح", paketBasligi: "", gelisme: "ج" }, "bilinmeyen biçim düşer");
});

test("haber değeri: kriterler ve dil gider, puanlar denetlenir; bozuk yanıt hak yemez", async () => {
  const t = kur();
  const a = structuredClone(AYAR) as any;
  a.ozellikler.haberDegeri = { acik: true, saglayici: "claude", birimler: [], gunlukSinir: 3, kriterler: ["Güncellik", "Etki"] };
  await t.cagir("/ayar", "yon", a, "PUT");
  const yanit = (text: string) => ({ id: "m", type: "message", role: "assistant", model: "claude-opus-5-5", content: [{ type: "text", text }], stop_reason: "end_turn", usage: { input_tokens: 1, output_tokens: 1 } });
  t.saglayiciYaniti({ durum: 200, govde: yanit('Görüş: {"kriterler":[{"ad":"Güncellik","puan":4,"gerekce":"Bugün"},{"ad":"Etki","puan":9,"gerekce":"x"}],"genel":"orta","ozet":"Fena değil."}') });
  const r = await (await t.cagir("/calistir", "pl", { ozellik: "haberDegeri", girdi: { haberBasligi: "غزة", gelisme: "نص", dil: "tr" } })).json();
  assert.deepEqual(r.sonuc, { kriterler: [{ ad: "Güncellik", puan: 4, gerekce: "Bugün" }], genel: "orta", ozet: "Fena değil." }, "aralık dışı puan düşer");
  const istek = t.istekler.at(-1)!;
  assert.deepEqual(JSON.parse(istek.govde.messages[0].content).criteria, ["Güncellik", "Etki"]);
  assert.match(istek.govde.system, /Write "gerekce" and "ozet" in Turkish/);
  t.saglayiciYaniti({ durum: 200, govde: yanit("Bu öneri iyi.") });
  const bozuk = await t.cagir("/calistir", "pl", { ozellik: "haberDegeri", girdi: { haberBasligi: "غزة" } });
  assert.equal(bozuk.status, 502);
  assert.equal((await bozuk.json()).hata, "bos");
  const durum = await (await t.cagir("/durum", "pl")).json();
  assert.equal(durum.ozellikler.haberDegeri.kalan, 2);
  assert.equal((await t.cagir("/calistir", "pl", { ozellik: "haberDegeri", girdi: {} })).status, 400, "boş öneri");
});

test("ayar: yönerge ve kriterler saklanır, boşlar düşer", () => {
  const r = ayarBirlestir(bosAyar(), {
    saglayicilar: [{ id: "a", tur: "anthropic", model: "m" }],
    ozellikler: { haberDegeri: { acik: true, kriterler: [" Güncellik ", "", 5], yonerge: "  kısa yaz " }, bicimle: { acik: true, yonerge: "" } },
  }) as { ayar: Ayar };
  assert.deepEqual(r.ayar.ozellikler.haberDegeri.kriterler, ["Güncellik"]);
  assert.equal(r.ayar.ozellikler.haberDegeri.yonerge, "kısa yaz");
  assert.equal(r.ayar.ozellikler.bicimle.yonerge, undefined);
});

const takipGirdisi = { baslik: "الحرب على غزة", gun: 3, bugun: "2026-10-14", gecmis: ["سطر قديم"] };

test("son gelişmeler (OpenAI): Responses API ve web_search, site süzgeci, kaynaklar alıntılardan, metindeki bağlantılar ayıklanır", async () => {
  const t = kur();
  const a = structuredClone(AYAR) as any;
  a.ozellikler.takipMetni = { acik: true, saglayici: "diger", birimler: [], gunlukSinir: 5, alanlar: ["https://www.aa.com.tr/ar/", "reuters.com", "kötü alan"] };
  await t.cagir("/ayar", "yon", a, "PUT");
  assert.deepEqual(JSON.parse(t.depo.get("ayar")!).ozellikler.takipMetni.alanlar, ["aa.com.tr", "reuters.com"], "adres alan adına iner, bozuk düşer");
  const istekler: any[] = [];
  t.d.fetch = (async (g: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(g as RequestInfo, init);
    if (req.url.startsWith("https://firestore.googleapis.com/")) return Response.json({ fields: { j: { stringValue: JSON.stringify({ birim: "planlama" }) } } });
    const b = await req.json();
    istekler.push({ url: req.url, b });
    if (b.tools[0].filters) return Response.json({ error: { message: "Unknown parameter: 'tools[0].filters'." } }, { status: 400 });
    return Response.json({
      status: "completed",
      output: [
        { type: "web_search_call", id: "ws1" },
        {
          type: "message",
          content: [
            {
              type: "output_text",
              text: "أعلن الطرفان هدنة جديدة ([aa.com.tr](https://aa.com.tr/x)). https://ornek.test/y",
              annotations: [
                { type: "url_citation", url: "https://aa.com.tr/x", title: "الأناضول" },
                { type: "url_citation", url: "https://aa.com.tr/x", title: "tekrar" },
                { type: "url_citation", url: "javascript:alert(1)", title: "kötü" },
              ],
            },
          ],
        },
      ],
    });
  }) as typeof fetch;
  const r = await t.cagir("/calistir", "pl", { ozellik: "takipMetni", girdi: takipGirdisi });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.deepEqual(j.sonuc, { metin: "أعلن الطرفان هدنة جديدة.", kaynaklar: [{ url: "https://aa.com.tr/x", baslik: "الأناضول" }] });
  assert.equal(istekler.length, 2, "süzgeç reddedilince süzgeçsiz bir kez daha");
  assert.equal(istekler[0].url, "https://api.ornek.test/v1/responses");
  assert.deepEqual(istekler[0].b.tools[0], { type: "web_search", filters: { allowed_domains: ["aa.com.tr", "reuters.com"] } });
  assert.match(istekler[0].b.instructions, /last 3 days\. Today is 2026-10-14/);
  assert.deepEqual(JSON.parse(istekler[0].b.input).our_coverage, ["سطر قديم"]);
  // Responses ucu olmayan uyumlu sağlayıcı
  t.d.fetch = (async (g: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(g as RequestInfo, init);
    if (req.url.startsWith("https://firestore.googleapis.com/")) return Response.json({ fields: { j: { stringValue: JSON.stringify({ birim: "planlama" }) } } });
    return new Response("not found", { status: 404 });
  }) as typeof fetch;
  const h = await t.cagir("/calistir", "pl", { ozellik: "takipMetni", girdi: takipGirdisi });
  assert.equal((await h.json()).hata, "arama");
  assert.equal((await t.cagir("/calistir", "pl", { ozellik: "takipMetni", girdi: { baslik: "x" } })).status, 400, "tarihsiz girdi");
});

test("son gelişmeler (Claude): arama aracı ve site listesi gider, pause_turn sürdürülür, kaynaklar alıntılardan", async () => {
  const t = kur();
  const a = structuredClone(AYAR) as any;
  a.ozellikler.takipMetni = { acik: true, saglayici: "claude", birimler: [], gunlukSinir: 5, alanlar: ["aa.com.tr"] };
  await t.cagir("/ayar", "yon", a, "PUT");
  const govdeler: any[] = [];
  const mesaj = (content: unknown[], stop_reason: string) => ({ id: "m", type: "message", role: "assistant", model: "claude-opus-5-5", content, stop_reason, usage: { input_tokens: 1, output_tokens: 1 } });
  t.d.fetch = (async (g: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(g as RequestInfo, init);
    if (req.url.startsWith("https://firestore.googleapis.com/")) return Response.json({ fields: { j: { stringValue: JSON.stringify({ birim: "planlama" }) } } });
    const b = await req.json();
    govdeler.push(b);
    if (govdeler.length === 1) return Response.json(mesaj([{ type: "server_tool_use", id: "s1", name: "web_search", input: { query: "غزة" } }], "pause_turn"));
    return Response.json(
      mesaj(
        [
          { type: "text", text: "تواصلت المفاوضات ", citations: [{ type: "web_search_result_location", url: "https://aa.com.tr/a", title: "AA", cited_text: "…", encrypted_index: "e" }] },
          { type: "text", text: "في القاهرة.", citations: null },
        ],
        "end_turn",
      ),
    );
  }) as typeof fetch;
  const j = await (await t.cagir("/calistir", "pl", { ozellik: "takipMetni", girdi: takipGirdisi })).json();
  assert.deepEqual(j.sonuc, { metin: "تواصلت المفاوضات في القاهرة.", kaynaklar: [{ url: "https://aa.com.tr/a", baslik: "AA" }] });
  assert.equal(govdeler.length, 2, "pause_turn bir kez sürdürüldü");
  assert.deepEqual(govdeler[0].tools, [{ type: "web_search_20250305", name: "web_search", max_uses: 5, allowed_domains: ["aa.com.tr"] }]);
  assert.equal(govdeler[1].messages[1].role, "assistant", "yarım dönüş konuşmaya eklendi");
});

test("asistanın internet araması: kısıtlıya kapalı, bulgu ve kaynak döner, kendi günlük sınırı", async () => {
  const t = kur();
  const a = structuredClone(AYAR) as any;
  a.saglayicilar[0].aktif = true;
  a.ozellikler.asistan = { acik: true, saglayici: "claude", birimler: [], gunlukSinir: 1 };
  t.depo.set("ayar", JSON.stringify(a));
  assert.equal((await t.cagir("/asistan-ara", "mb", { soru: "x" })).status, 403);
  assert.equal((await t.cagir("/asistan-ara", "pl", {})).status, 400);
  const asil = t.d.fetch;
  const govdeler: any[] = [];
  t.d.fetch = (async (g: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(g as RequestInfo, init);
    if (!req.url.includes("anthropic")) return asil(g, init);
    govdeler.push(await req.json());
    const alinti = { type: "web_search_result_location", url: "https://aa.com.tr/a", title: "AA", cited_text: "…", encrypted_index: "e" };
    return Response.json({ id: "m", type: "message", role: "assistant", model: "claude-opus-5-5", content: [{ type: "text", text: "- قمة ([aa](https://aa.com.tr/a))", citations: [alinti, alinti] }], stop_reason: "end_turn", usage: { input_tokens: 1, output_tokens: 1 } });
  }) as typeof fetch;
  const r = await t.cagir("/asistan-ara", "pl", { soru: "قمة" });
  assert.deepEqual(await r.json(), { metin: "- قمة", kaynaklar: [{ url: "https://aa.com.tr/a", baslik: "AA" }] });
  assert.deepEqual(govdeler[0].tools, [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }]);
  assert.equal((await t.cagir("/asistan-ara", "pl", { soru: "قمة" })).status, 429);
  assert.equal(govdeler.length, 1);
});

test("beklenmeyen hata (KV yazışı reddedildi) izin başlığıyla ve nedeniyle döner", async () => {
  const t = kur();
  t.env.YZ.put = async () => {
    throw new Error("KV put() limit exceeded for the day.");
  };
  const r = await t.cagir("/ayar", "yon", AYAR, "PUT");
  assert.equal(r.status, 500);
  assert.equal(r.headers.get("access-control-allow-origin"), KOKEN);
  const j = (await r.json()) as { hata: string; ayrinti: string };
  assert.equal(j.hata, "kapi");
  assert.match(j.ayrinti, /limit exceeded/);
});

test("çalışma alanı: Claude isteğine ve model listesine anthropic-workspace-id başlığı", async () => {
  const t = kur();
  const ayar = { ...AYAR, saglayicilar: [{ ...AYAR.saglayicilar[0], calismaAlani: "wrkspc_01abc" }, AYAR.saglayicilar[1]] };
  assert.equal((await t.cagir("/ayar", "yon", ayar, "PUT")).status, 200);
  await t.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "نص طويل يحتاج إلى اختصار." } });
  const istek = t.istekler.find((x) => x.url.startsWith("https://api.anthropic.com/v1/messages"));
  assert.equal(istek?.basliklar["anthropic-workspace-id"], "wrkspc_01abc");
  await t.cagir("/modeller", "yon", { saglayici: "claude" });
  const liste = t.istekler.find((x) => x.url.startsWith("https://api.anthropic.com/v1/models"));
  assert.equal(liste?.basliklar["anthropic-workspace-id"], "wrkspc_01abc");
  // Görünür (gizli değil), başlığa sızabilecek değer reddediliyor
  const okunan = (await (await t.cagir("/ayar", "yon")).json()) as { saglayicilar: { calismaAlani?: string }[] };
  assert.equal(okunan.saglayicilar[0].calismaAlani, "wrkspc_01abc");
  const kotu = { ...AYAR, saglayicilar: [{ ...AYAR.saglayicilar[0], calismaAlani: "a\r\nx-baska: 1" }] };
  assert.equal((await t.cagir("/ayar", "yon", kotu, "PUT")).status, 400);
  // Alansız sağlayıcıda başlık yok
  const t2 = kur();
  await t2.cagir("/ayar", "yon", AYAR, "PUT");
  await t2.cagir("/calistir", "pl", { ozellik: "kisalt", girdi: { metin: "نص طويل يحتاج إلى اختصار." } });
  assert.equal(t2.istekler.find((x) => x.url.startsWith("https://api.anthropic.com/v1/messages"))?.basliklar["anthropic-workspace-id"], undefined);
});

test("gündem akışları: yalnız tam yönetici; RSS ve Atom düz metne çevrilir, kötü bağlantı ve geçersiz adres düşer, önbellek", async () => {
  const t = kur();
  const adresler = ["https://haber.test/rss", "https://haber.test/atom", "https://haber.test/yok", "http://haber.test/rss", "https://localhost/x"];
  assert.equal((await t.cagir("/rss", "pl", { adresler })).status, 403);
  // Paylaşılan birim okur
  GENEL_BIRIMLER.push(KISILER.pl.birim);
  assert.equal((await t.cagir("/rss", "pl", { adresler: ["https://haber.test/rss"] })).status, 200);
  GENEL_BIRIMLER.length = 0;
  const r = await t.cagir("/rss", "yon", { adresler });
  assert.equal(r.status, 200);
  const j = (await r.json()) as { akislar: { adres: string; ogeler?: { baslik: string; baglanti: string; zaman?: string; ozet?: string }[]; hata?: string }[] };
  assert.deepEqual(j.akislar.map((a) => a.adres), ["https://haber.test/rss", "https://haber.test/atom", "https://haber.test/yok"]);
  const [rss, atom, yok] = j.akislar;
  assert.equal(rss.ogeler!.length, 1);
  assert.equal(rss.ogeler![0].baslik, "اشتباكات في الفاشر");
  assert.equal(rss.ogeler![0].ozet, "قتلى & جرحى");
  assert.equal(rss.ogeler![0].zaman, "2026-10-14T08:00:00.000Z");
  assert.equal(atom.ogeler![0].baglanti, "https://haber.test/a");
  assert.equal(yok.hata, "http 404");
  const once = t.istekler.length;
  await t.cagir("/rss", "yon", { adresler: ["https://haber.test/rss"] });
  assert.equal(t.istekler.length, once, "ikinci okuma önbellekten");
  assert.ok(![...t.depo.keys()].some((k) => k.startsWith("rss:")), "akışlar KV'ye yazılmıyor (günde 1000 yazma sınırı)");
  // Önbelleğe yazılamasa da haberler döner
  t.onbellekDeposu.clear();
  t.onbellegiBoz();
  const bozuk = (await (await t.cagir("/rss", "yon", { adresler: ["https://haber.test/rss"] })).json()) as { akislar: { ogeler?: unknown[]; hata?: string }[] };
  assert.equal(bozuk.akislar[0].ogeler?.length, 1);
  assert.equal((await t.cagir("/rss", "yon", { adresler: [] })).status, 400);
  // Toplayıcı: asıl yayıncı kaynakta, başlıktaki " - Reuters" eki atılıyor
  const tj = (await (await t.cagir("/rss", "yon", { adresler: ["https://haber.test/toplayici"] })).json()) as { akislar: { ogeler: { baslik: string; kaynak?: string }[] }[] };
  assert.equal(tj.akislar[0].ogeler[0].baslik, "Egypt hosts Gaza talks");
  assert.equal(tj.akislar[0].ogeler[1].baslik, "Talks on Sudan resume in Jeddah");
  assert.equal(tj.akislar[0].ogeler[1].kaynak, "Reuters");
  assert.equal(rss.ogeler![0].kaynak, undefined);
  // Telegram açık kanalı: metinsiz mesaj atılır, en yeni üstte, işaret/bağlantı/imza temizlenir, kaynak kanalın adı
  const tg = (await (await t.cagir("/rss", "yon", { adresler: ["https://t.me/s/ornekkanal"] })).json()) as { akislar: { ogeler: { baslik: string; baglanti: string; zaman: string; ozet?: string; kaynak: string }[] }[] };
  const [son, ilk] = tg.akislar[0].ogeler;
  assert.equal(tg.akislar[0].ogeler.length, 2);
  assert.equal(son.baslik, "ترمب: لن أناقش ذلك");
  assert.equal(ilk.baslik, "مصدر بالجيش السوداني: مسيرة قصفت محطة الكهرباء");
  assert.equal(ilk.ozet, "تفاصيل أخرى عن الهجوم");
  assert.equal(ilk.baglanti, "https://t.me/ornekkanal/10");
  assert.equal(ilk.kaynak, "قناة الجزيرة");
  assert.equal(ilk.zaman, "2026-10-14T07:00:00.000Z");
});

test("makale: tam metin paragrafları, menü ve yan sütun atılır, Google Haberler yönlendirmesi çözülür, yetki", async () => {
  const t = kur();
  assert.equal((await t.cagir("/makale", "pl", { adres: "https://haber.test/makale" })).status, 403);
  for (const adres of ["https://haber.test/makale", "https://news.google.com/rss/articles/yon"]) {
    const r = await t.cagir("/makale", "yon", { adres });
    assert.equal(r.status, 200);
    const j = (await r.json()) as { makale: { baslik: string; paragraflar: string[]; site: string } };
    assert.equal(j.makale.baslik, "عنوان الخبر");
    assert.equal(j.makale.paragraflar.length, 2);
    assert.ok(j.makale.paragraflar[0].startsWith("الفقرة الأولى"));
  }
  assert.equal((await t.cagir("/makale", "yon", { adres: "http://haber.test/makale" })).status, 400);
});

test("Firestore kotası dolunca kişi kaydı önbellekten; önbellekte yoksa 'kota' hatası", async () => {
  const t = kur();
  let firestore = 0;
  const asil = t.d.fetch;
  t.d.fetch = (async (g: RequestInfo | URL, i?: RequestInit) => {
    if (new Request(g as RequestInfo, i).url.startsWith("https://firestore.googleapis.com/")) firestore++;
    return asil(g, i);
  }) as typeof fetch;
  assert.equal((await t.cagir("/durum", "pl")).status, 200);
  assert.equal((await t.cagir("/durum", "pl")).status, 200);
  assert.equal(firestore, 1, "10 dakika içinde ikinci istek Firestore'a gitmiyor");
  t.d.simdi = () => SIMDI + 11 * 60_000;
  FIRESTORE_DURUM = 429;
  try {
    assert.equal((await t.cagir("/durum", "pl")).status, 200, "kota dolunca eski kayıt");
    const r = await t.cagir("/durum", "nd");
    assert.equal(r.status, 503);
    assert.equal(((await r.json()) as { hata: string }).hata, "kota");
  } finally {
    FIRESTORE_DURUM = 200;
  }
  assert.equal((await t.cagir("/durum", "pas")).status, 403, "pasif kişi önbelleğe girmiyor");
});

test("otomatik çağrının içeriğini yalnız Planlama ve tam yönetici yazar; öbür birim okur", async () => {
  const t = kur();
  const govde = { acik: true, bcc: ["x@ornek.test"] };
  assert.equal((await t.cagir("/oto-cagri", "nd", govde, "PUT")).status, 403);
  assert.equal((await t.cagir("/oto-cagri", "nd")).status, 200);
  assert.equal((await t.cagir("/oto-cagri", "pl", govde, "PUT")).status, 200);
  assert.equal((await (await t.cagir("/oto-cagri", "nd")).json()).bccSayi, 1);
});

test("asistan: kısıtlı kişiye kapalı; araç turu da günlük sınıra tabi", async () => {
  const t = kur();
  const a = structuredClone(AYAR) as any;
  a.saglayicilar[0].aktif = true;
  a.ozellikler.asistan = { acik: true, saglayici: "claude", birimler: [], gunlukSinir: 1 };
  t.depo.set("ayar", JSON.stringify(a));
  const ilk = { role: "user", content: "yarının planı" };
  assert.equal((await t.cagir("/asistan", "mb", { mesajlar: [ilk], baglam: {} })).status, 403, "dış muhabir asistanı kullanamaz");
  assert.equal((await t.cagir("/asistan", "pl", { mesajlar: [ilk], baglam: {} })).status, 200);
  assert.equal((await t.cagir("/asistan", "pl", { mesajlar: [ilk], baglam: {} })).status, 429, "kişinin iletisi sınırda");
  // Uydurulmuş araç sonucuyla her istek araç turu sayılıyordu: sınır hiç dolmuyordu.
  const arac = { mesajlar: [ilk, { role: "assistant", content: [{ type: "tool_use", id: "t1", name: "planOzeti", input: {} }] }, { role: "user", content: [{ type: "tool_result", tool_use_id: "t1", content: "yeni soru" }] }], baglam: {} };
  const durumlar: number[] = [];
  for (let i = 0; i < 13; i++) durumlar.push((await t.cagir("/asistan", "pl", arac)).status);
  assert.deepEqual(durumlar.slice(0, 12), Array(12).fill(200));
  assert.equal(durumlar[12], 429);
});

test("aktarım: muhabir yalnız kendi paketinin videosunu önizler; paket okuması önbellekte ve sınırlı", async () => {
  const t = kur();
  const durum = async (uid: string, g: unknown) => (await t.cagir("/aktarim", uid, g)).status;
  assert.equal(await durum("pl", { adres: WT }), 200, "personel paketsiz");
  assert.equal(await durum("mb", { adres: WT }), 403, "muhabir paket kimliği olmadan");
  assert.equal(await durum("mb", { adres: "https://wetransfer.com/downloads/zzzz9999/kod", paket: "p1" }), 403, "paketinde olmayan adres");
  assert.equal(await durum("mb", { adres: WT, paket: "p2" }), 403, "başkasının paketi (kural vermiyor)");
  assert.equal(await durum("mb", { adres: WT, paket: "yok" }), 403);
  assert.equal(await durum("mb", { adres: WT, paket: "p1" }), 200, "kendi paketinin ana videosu");
  assert.equal(await durum("mb", { adres: WT_EK, paket: "p1" }), 200, "ek video");
  const once = paketOkumasi;
  assert.notEqual(await durum("mb", { adres: WT, paket: "p1", dosya: "f1abc" }), 403, "tek dosyanın adresi de geçer");
  assert.equal(await durum("mb", { adres: WT, paket: "p1" }), 200);
  assert.equal(paketOkumasi, once, "izin önbellekte: aynı adres yeniden okunmaz");
  // Günlük sınır: önbellekte olmayan denetim sayılır, sınırda personel etkilenmez.
  t.env.YZ.put(`kullanim:2026-10-14:aktarim:mb`, "300");
  t.onbellekDeposu.clear();
  assert.equal(await durum("mb", { adres: WT, paket: "p1" }), 403, "günlük sınır doldu");
  assert.equal(await durum("pl", { adres: WT }), 200);
});

const yerYaniti = (l: unknown[]) => ({ durum: 200, govde: { id: "m1", type: "message", role: "assistant", model: "x", content: [{ type: "thinking", thinking: "", signature: "s" }, { type: "text", text: "```json\n" + JSON.stringify({ places: l }) + "\n```" }], stop_reason: "end_turn", usage: { input_tokens: 1, output_tokens: 1 } } });

test("harita: ayarsız açık, küçük modelle; yer ayıklanır, bozuk satır null", async () => {
  const t = kur();
  assert.equal((await t.cagir("/harita-yer", "pl", { haberler: [{ metin: "خبر" }] })).status, 403, "sağlayıcı yokken kapalı");
  await t.cagir("/ayar", "yon", AYAR, "PUT");
  t.saglayiciYaniti(yerYaniti([
    { i: 0, kind: "town", name_ar: "عيتا الشعب", name_en: "Ayta ash Shab", region_en: "Nabatieh", country: "lb" },
    { i: 1, kind: "none" },
    { i: 2, kind: "town", country: "LB" },
    { i: 9, kind: "town", name_ar: "x" },
  ]));
  const r = await t.cagir("/harita-yer", "pl", { haberler: [{ metin: "قصف على عيتا الشعب", muhabir: "Beyrut" }, { metin: "بيان عام" }, { metin: "بلدة" }] });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { yerler: [{ tur: "yerlesim", ar: "عيتا الشعب", en: "Ayta ash Shab", bolge: "Nabatieh", iso: "LB" }, { tur: "yok" }, null], kalan: 997 });
  const i = t.istekler.at(-1)!;
  assert.equal(i.govde.model, "claude-haiku-5-5");
  assert.equal(i.govde.output_config.effort, "low");
  assert.equal(i.govde.fallbacks, undefined);
  assert.equal(((await (await t.cagir("/durum", "pl")).json()) as any).ozellikler.haritaYer.kalan, 997);
  assert.equal(((await (await t.cagir("/ayar", "yon")).json()) as any).kullanim.haritaYer, 3);
  assert.equal((await t.cagir("/harita-yer", "pl", { haberler: Array(11).fill({ metin: "x" }) })).status, 400, "en çok 10");
});

test("harita: sınır kurumun toplamı; model ayardan; kapatılınca ve muhabire kapalı", async () => {
  const t = kur();
  const ayarla = (o: object) => t.cagir("/ayar", "yon", { ...AYAR, ozellikler: { haritaYer: { acik: true, birimler: [], gunlukSinir: 3, ...o } } }, "PUT");
  await ayarla({ model: "claude-sonnet-5-6" });
  t.saglayiciYaniti(yerYaniti([{ i: 0, kind: "country", country: "SD" }]));
  const iki = { haberler: [{ metin: "أ" }, { metin: "ب" }] };
  assert.equal((await t.cagir("/harita-yer", "pl", iki)).status, 200);
  assert.equal(t.istekler.at(-1)!.govde.model, "claude-sonnet-5-6");
  assert.equal((await t.cagir("/harita-yer", "nd", iki)).status, 429, "başka kişi de aynı toplamda");
  await ayarla({ acik: false });
  assert.equal((await t.cagir("/harita-yer", "pl", { haberler: [{ metin: "أ" }] })).status, 403);
  await ayarla({ gunlukSinir: 100 });
  t.saglayiciYaniti({ durum: 200, govde: { id: "m", type: "message", role: "assistant", model: "x", content: [{ type: "text", text: "لا أعرف" }], stop_reason: "end_turn", usage: { input_tokens: 1, output_tokens: 1 } } });
  assert.equal((await t.cagir("/harita-yer", "pl", { haberler: [{ metin: "أ" }] })).status, 502);
});
