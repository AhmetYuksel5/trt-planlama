import Anthropic from "@anthropic-ai/sdk";
import type { Saglayici } from "./ayar.ts";
import type { Istek, Kaynak } from "./ozellikler.ts";

/*
 * Sağlayıcıya tek çağrı. İki tür: Claude (resmî SDK'yla) ve OpenAI uyumlu
 * uç nokta (OpenAI, Mistral, Groq, OpenRouter, DeepSeek, Gemini'nin uyumlu
 * ucu… aynı istek biçimini kabul ediyor). Yeni sağlayıcı çoğunlukla kod
 * değişmeden ikinciyle ekleniyor.
 */

/* `ayrinti`: sağlayıcının kendi hata metni; yalnız yöneticinin "Dene"sinde gösteriliyor, nedeni tahmin edilmesin. */
export type Sonuc = { tamam: true; metin: string; kaynaklar?: Kaynak[] } | { tamam: false; hata: "anahtar" | "sinir" | "red" | "saglayici" | "bos" | "arama"; ayrinti?: string };

/* Sunucu tarafı yedek (red olursa aynı çağrıda başka modelle sürdürme) yalnız bu modellerde var. */
const YEDEKLI = new Set(["claude-fable-5-2", "claude-fable-5-1", "claude-opus-5-6", "claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-6", "claude-sonnet-5-5"]);

/* Çaba (effort) ayarını tanıyan modeller; eskilerinde istek hatayla dönüyor. */
const EFORLU = /^claude-((fable|mythos|opus|sonnet|haiku)-5|opus-4-[5-8]|sonnet-4-6)/;

/* Düşünmesi geri gönderilebilen modeller: aynı sorunun araç turlarında modele döner. */
const DUSUNEN = /^claude-(fable|mythos|opus|sonnet|haiku)-5/;

const durumHatasi = (s: number): Sonuc => ({ tamam: false, hata: s === 401 || s === 403 ? "anahtar" : s === 429 ? "sinir" : "saglayici" });

/* Uzun aramada sunucu dönüşü yarıda bırakabiliyor (pause_turn); aynı konuşmayla sürdürülüyor. */
const EN_COK_SURDURME = 3;

/* Alana bağlı olmayan anahtarda Anthropic çalışma alanını başlıkta istiyor (ayar.ts → Saglayici.calismaAlani). */
const claudeIstemcisi = (anahtar: string, calismaAlani: string | undefined, fetchFn: typeof fetch, timeout: number) =>
  new Anthropic({ apiKey: anahtar, fetch: fetchFn, maxRetries: 1, timeout, ...(calismaAlani ? { defaultHeaders: { "anthropic-workspace-id": calismaAlani } } : {}) });

const claude = async (s: Saglayici, istek: Istek, fetchFn: typeof fetch): Promise<Sonuc> => {
  // Arama çağrısı uzun sürebiliyor; kısa işlerde bir dakika yetiyor.
  const client = claudeIstemcisi(s.anahtar!, s.calismaAlani, fetchFn, istek.arama ? 180_000 : 60_000);
  try {
    const yedek = YEDEKLI.has(s.model);
    const araclar = istek.arama
      ? [{ type: "web_search_20250305" as const, name: "web_search" as const, max_uses: 5, ...(istek.arama.alanlar.length ? { allowed_domains: istek.arama.alanlar } : {}) }]
      : undefined;
    const mesajlar: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: istek.kullanici }];
    const parcalar: Anthropic.Beta.BetaContentBlock[] = [];
    for (let i = 0; ; i++) {
      const r = await client.beta.messages.create({
        model: s.model,
        max_tokens: istek.enCokCikti,
        system: istek.sistem,
        messages: mesajlar,
        ...(araclar ? { tools: araclar } : {}),
        // Kısa, basit iş: düşük çaba yetiyor, gecikme ve maliyet düşüyor.
        ...(EFORLU.test(s.model) ? { output_config: { effort: "low" as const } } : {}),
        ...(yedek ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
      });
      if (r.stop_reason === "refusal") return { tamam: false, hata: "red" };
      parcalar.push(...r.content);
      if (r.stop_reason !== "pause_turn" || i >= EN_COK_SURDURME) break;
      mesajlar.push({ role: "assistant", content: r.content });
    }
    const metin = parcalar
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim();
    // Kaynak: modelin alıntı yaptığı arama sonuçları; metinde adı geçmeyen sonuç listeye girmiyor.
    const kaynaklar: Kaynak[] = parcalar.flatMap((b) =>
      b.type === "text" ? (b.citations ?? []).flatMap((c) => (c.type === "web_search_result_location" ? [{ url: c.url, baslik: c.title ?? "" }] : [])) : [],
    );
    return metin ? { tamam: true, metin, ...(istek.arama ? { kaynaklar } : {}) } : { tamam: false, hata: "bos" };
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return { tamam: false, hata: "anahtar" };
    if (e instanceof Anthropic.RateLimitError) return { tamam: false, hata: "sinir" };
    if (e instanceof Anthropic.APIError) return { ...durumHatasi(e.status ?? 500), ayrinti: `${e.status ?? ""} ${e.message}`.trim().slice(0, 300) } as Sonuc;
    return { tamam: false, hata: "saglayici", ayrinti: "baglanti" };
  }
};

/*
 * Asistanın tek turu (asistan.ts): araç tanımlarıyla çağrı; araçları kapı çalıştırmaz, yanıttaki
 * metin ve araç istekleri olduğu gibi tarayıcıya döner. Şimdilik yalnız Claude: OpenAI uyumlu uçta
 * işlev çağrısı biçimi ayrı, sonraki adım (belgeler/asistan.md).
 */
export type AsistanParcasi =
  | { type: "text"; text: string }
  | { type: "tool_use"; id: string; name: string; input: unknown }
  | { type: "thinking"; thinking: string; signature: string }
  | { type: "redacted_thinking"; data: string };
export type AsistanSonucu =
  | { tamam: true; icerik: AsistanParcasi[]; dur: string }
  | { tamam: false; hata: "anahtar" | "sinir" | "red" | "saglayici" | "sure" | "desteklenmiyor"; ayrinti?: string };

const dusuncesiz = (l: Anthropic.Beta.BetaMessageParam[]): Anthropic.Beta.BetaMessageParam[] =>
  l
    .map((m) => (typeof m.content === "string" ? m : { ...m, content: m.content.filter((b) => b.type !== "thinking" && b.type !== "redacted_thinking") }))
    .filter((m) => m.content.length);

const sonunuOnbellekle = (l: Anthropic.Beta.BetaMessageParam[]): Anthropic.Beta.BetaMessageParam[] =>
  l.map((m, i) => {
    if (i !== l.length - 1) return m;
    const c = typeof m.content === "string" ? [{ type: "text" as const, text: m.content }] : m.content;
    return { ...m, content: c.map((b, j) => (j === c.length - 1 ? ({ ...b, cache_control: { type: "ephemeral" as const } } as typeof b) : b)) };
  });

export const asistanCagir = async (
  s: Saglayici,
  sistem: string,
  mesajlar: Anthropic.Beta.BetaMessageParam[],
  araclar: Anthropic.Beta.BetaTool[],
  fetchFn: typeof fetch,
  derin = false,
): Promise<AsistanSonucu> => {
  if (s.tur !== "anthropic") return { tamam: false, hata: "desteklenmiyor" };
  const client = claudeIstemcisi(s.anahtar!, s.calismaAlani, fetchFn, 150_000);
  const dusuneBilir = DUSUNEN.test(s.model);
  const yedek = YEDEKLI.has(s.model);
  const iste = (dusunen: boolean) =>
    client.beta.messages.create({
      model: s.model,
      // Düşünme de bu sınırın içinde: derin düşünmede yanıta yer kalsın.
      max_tokens: 16_000,
      // Aynı sorunun araç turlarında yönerge ve önceki turlar da önbellekten: dakikalık sınır dolmasın, yanıt gecikmesin.
      system: [{ type: "text", text: sistem, cache_control: { type: "ephemeral" } }],
      messages: sonunuOnbellekle(dusunen ? mesajlar : dusuncesiz(mesajlar)),
      // Araç listesi uzun ve her turda aynı: önbelleğe (sistem metni bugünü ve sayfayı taşıdığı için değişiyor, onun önünde biter).
      tools: araclar.map((a, i) => (i === araclar.length - 1 ? { ...a, cache_control: { type: "ephemeral" as const } } : a)),
      ...(EFORLU.test(s.model) ? { output_config: { effort: derin ? ("high" as const) : ("medium" as const) } } : {}),
      /*
       * Düşünme bloğu onu doğuran konuşmaya bağlı. Kapı uzun konuşmada eski araç sonuçlarını kısaltıyor
       * (asistan.ts); o durumda istek reddedilmesin, yalnız o düşünme düşsün.
       */
      ...(dusunen ? { thinking: { type: "adaptive", block_binding: { prefix_mismatch_behavior: "drop_block" } } as never } : {}),
      ...(yedek ? { fallbacks: "default" as const } : {}),
      ...(yedek || dusunen ? { betas: [...(yedek ? ["server-side-fallback-2026-07-01"] : []), ...(dusunen ? ["thinking-binding-controls-2026-08-01"] : [])] } : {}),
    });
  try {
    // Model düşünme ayarını ya da geri giden düşünmeyi kabul etmezse onlarsız yeniden: kişi hata görmesin.
    const r = await iste(dusuneBilir).catch((e) => {
      if (dusuneBilir && e instanceof Anthropic.BadRequestError && /thinking|signature|beta/i.test(e.message)) return iste(false);
      throw e;
    });
    if (r.stop_reason === "refusal") return { tamam: false, hata: "red" };
    const icerik: AsistanParcasi[] = [];
    for (const b of r.content) {
      if (b.type === "text") icerik.push({ type: "text", text: b.text });
      else if (b.type === "tool_use") icerik.push({ type: "tool_use", id: b.id, name: b.name, input: b.input });
      else if (dusuneBilir && b.type === "thinking") icerik.push({ type: "thinking", thinking: b.thinking, signature: b.signature });
      else if (dusuneBilir && b.type === "redacted_thinking") icerik.push({ type: "redacted_thinking", data: b.data });
    }
    return { tamam: true, icerik, dur: r.stop_reason ?? "" };
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return { tamam: false, hata: "anahtar" };
    if (e instanceof Anthropic.RateLimitError) return { tamam: false, hata: "sinir" };
    if (e instanceof Anthropic.APIConnectionTimeoutError) return { tamam: false, hata: "sure" };
    if (e instanceof Anthropic.APIError) return { tamam: false, hata: (e.status ?? 0) === 529 ? "sinir" : "saglayici", ayrinti: `${e.status ?? ""} ${e.message}`.trim().slice(0, 300) };
    return { tamam: false, hata: "saglayici", ayrinti: "baglanti" };
  }
};

/* Sağlayıcının hata gövdesinden okunur metin (OpenAI biçimi {error: {message}}; değilse ham metnin başı). */
const hataMetni = async (r: Response) => {
  const ham = await r.text().catch(() => "");
  try {
    const j = JSON.parse(ham) as { error?: { message?: unknown } | string; message?: unknown };
    const m = typeof j.error === "string" ? j.error : (j.error?.message ?? j.message);
    if (typeof m === "string") return m.slice(0, 300);
  } catch {
    /* JSON değil */
  }
  return ham.slice(0, 300);
};

const openaiUyumlu = async (s: Saglayici, istek: Istek, fetchFn: typeof fetch): Promise<Sonuc> => {
  /*
   * OpenAI'ın yeni (akıl yürüten) modelleri max_tokens'ı reddedip
   * max_completion_tokens istiyor; öbür uyumlu sağlayıcıların çoğu yalnız
   * max_tokens'ı tanıyor. JSON kipini (response_format) de her uyumlu uç
   * tanımıyor; yönerge zaten JSON istediği için tanımayan uçta onsuz
   * gidiliyor. Reddedilen parametre bırakılıp en çok iki kez yeniden.
   */
  let sinirAdi: "max_tokens" | "max_completion_tokens" = "max_tokens";
  let jsonKipi = !!istek.json;
  const gonder = () =>
    fetchFn(`${s.adres}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${s.anahtar}` },
      body: JSON.stringify({
        model: s.model,
        [sinirAdi]: istek.enCokCikti,
        ...(jsonKipi ? { response_format: { type: "json_object" } } : {}),
        messages: [
          { role: "system", content: istek.sistem },
          { role: "user", content: istek.kullanici },
        ],
      }),
    });
  let r: Response;
  try {
    r = await gonder();
    for (let i = 0; i < 2 && r.status === 400; i++) {
      const m = await hataMetni(r.clone());
      if (sinirAdi === "max_tokens" && /max_completion_tokens|max_tokens/.test(m)) sinirAdi = "max_completion_tokens";
      else if (jsonKipi && /response_format|json/i.test(m)) jsonKipi = false;
      else break;
      r = await gonder();
    }
  } catch {
    return { tamam: false, hata: "saglayici", ayrinti: "baglanti" };
  }
  if (!r.ok) return { ...durumHatasi(r.status), ayrinti: `${r.status} ${await hataMetni(r)}`.trim() } as Sonuc;
  const j = (await r.json().catch(() => null)) as { choices?: { message?: { content?: unknown }; finish_reason?: string }[] } | null;
  const metin = j?.choices?.[0]?.message?.content;
  return typeof metin === "string" && metin.trim()
    ? { tamam: true, metin: metin.trim() }
    : { tamam: false, hata: "bos", ayrinti: j?.choices?.[0]?.finish_reason ?? "" };
};

/*
 * OpenAI'da internet araması sohbet ucunda değil, Responses API'nin
 * web_search aracında. Uyumlu sağlayıcıların çoğunda bu uç yok; yoksa
 * "arama" hatası: yönetici özelliği aramayı destekleyen sağlayıcıya
 * bağlasın. Site süzgecini (filters) tanımayan uçta süzgeçsiz yeniden.
 */
const openaiArama = async (s: Saglayici, istek: Istek, fetchFn: typeof fetch): Promise<Sonuc> => {
  const alanlar = istek.arama?.alanlar ?? [];
  let suzgecli = alanlar.length > 0;
  const gonder = () =>
    fetchFn(`${s.adres}/responses`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${s.anahtar}` },
      body: JSON.stringify({
        model: s.model,
        instructions: istek.sistem,
        input: istek.kullanici,
        max_output_tokens: istek.enCokCikti,
        tools: [{ type: "web_search", ...(suzgecli ? { filters: { allowed_domains: alanlar } } : {}) }],
      }),
    });
  let r: Response;
  try {
    r = await gonder();
    if (r.status === 400 && suzgecli && /filter|allowed_domains/i.test(await hataMetni(r.clone()))) {
      suzgecli = false;
      r = await gonder();
    }
  } catch {
    return { tamam: false, hata: "saglayici", ayrinti: "baglanti" };
  }
  if (r.status === 404) return { tamam: false, hata: "arama", ayrinti: `404 ${await hataMetni(r)}`.trim() };
  if (!r.ok) {
    const m = await hataMetni(r);
    if (r.status === 400 && /web_search|tool/i.test(m)) return { tamam: false, hata: "arama", ayrinti: `400 ${m}` };
    return { ...durumHatasi(r.status), ayrinti: `${r.status} ${m}`.trim() } as Sonuc;
  }
  type Parca = { type?: string; text?: string; annotations?: { type?: string; url?: string; title?: string }[] };
  const j = (await r.json().catch(() => null)) as { output?: { type?: string; content?: Parca[] }[]; status?: string } | null;
  const parcalar = (j?.output ?? []).filter((o) => o.type === "message").flatMap((o) => o.content ?? []).filter((c) => c.type === "output_text");
  const metin = parcalar.map((c) => c.text ?? "").join("").trim();
  const kaynaklar = parcalar.flatMap((c) => (c.annotations ?? []).flatMap((a) => (a.type === "url_citation" && a.url ? [{ url: a.url, baslik: a.title ?? "" }] : [])));
  return metin ? { tamam: true, metin, kaynaklar } : { tamam: false, hata: "bos", ayrinti: j?.status ?? "" };
};

export const cagir = (s: Saglayici, istek: Istek, fetchFn: typeof fetch) =>
  s.tur === "anthropic" ? claude(s, istek, fetchFn) : istek.arama ? openaiArama(s, istek, fetchFn) : openaiUyumlu(s, istek, fetchFn);

/*
 * Sağlayıcının model listesi: yönetici model adını ezbere yazmasın.
 * OpenAI uyumlu uçta /models sohbet dışı modelleri de veriyor (ses,
 * görsel, embedding…); onlar ayıklanıyor. Claude'da SDK'nın listesi.
 */
const SOHBET_DISI = /embed|whisper|tts|dall-e|image|audio|realtime|moderation|transcribe|search|computer-use|babbage|davinci/i;

export type ModelSonucu = { tamam: true; modeller: string[] } | { tamam: false; hata: "anahtar" | "sinir" | "saglayici"; ayrinti?: string };

export const modelleriGetir = async (tur: Saglayici["tur"], adres: string | undefined, anahtar: string, fetchFn: typeof fetch, calismaAlani?: string): Promise<ModelSonucu> => {
  if (tur === "anthropic") {
    const client = claudeIstemcisi(anahtar, calismaAlani, fetchFn, 30_000);
    try {
      const l: string[] = [];
      for await (const m of client.models.list()) l.push(m.id);
      return { tamam: true, modeller: l };
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return { tamam: false, hata: "anahtar" };
      if (e instanceof Anthropic.APIError) return { ...durumHatasi(e.status ?? 500), ayrinti: `${e.status ?? ""} ${e.message}`.trim().slice(0, 300) } as ModelSonucu;
      return { tamam: false, hata: "saglayici", ayrinti: "baglanti" };
    }
  }
  let r: Response;
  try {
    r = await fetchFn(`${adres}/models`, { headers: { authorization: `Bearer ${anahtar}` } });
  } catch {
    return { tamam: false, hata: "saglayici", ayrinti: "baglanti" };
  }
  if (!r.ok) return { ...durumHatasi(r.status), ayrinti: `${r.status} ${await hataMetni(r)}`.trim() } as ModelSonucu;
  const j = (await r.json().catch(() => null)) as { data?: { id?: unknown }[] } | null;
  const l = (j?.data ?? []).map((m) => m.id).filter((id): id is string => typeof id === "string" && !SOHBET_DISI.test(id));
  return { tamam: true, modeller: [...new Set(l)].sort() };
};
