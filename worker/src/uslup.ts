/*
 * Doğal yazım (kullanıcı: Wikipedia'nın "Signs of AI writing" sayfasındaki kalıplar Arapçaya ve Türkçeye uyarlansın,
 * sistemdeki yapay zeka bunlardan kaçınsın). Metin üreten her özellik ve asistan aynı kuralı buradan okur.
 *
 * Kalıplar yasak sözcük listesi değil: haber dilinde yeri olan söz (تجدر الإشارة gibi) kaynakta varsa kalır; bilgi, ad,
 * sayı ve adı verilmiş kaynak üslup uğruna düşmez. Yöneticinin yönergesi bunun arkasında gelir, çelişirse o geçerli.
 */
export type UslupDili = "ar" | "tr" | "en";

const GENEL = [
  "Writing style. Write like an experienced newsroom editor, plainly:",
  "- State what happened, who did it, where and when. Do not add sentences or clauses about how important, historic or symbolic it is, what it reflects, or how it shaped a debate.",
  "- No vague authorities (experts, observers, critics) and no claims of wide coverage unless the input says so; name the source when the input names it.",
  "- State links between people, bodies and events directly, not as being associated or connected with each other.",
  "- No 'not only X but also Y', 'not X but Y' or 'Y rather than X' framing, no lists of three added for rhythm, no closing sentence about challenges, hopes or the future, no summary of what was just said.",
  "- Prefer the simple verb and the simple word. Call the same thing by the same name; do not rotate synonyms.",
  "- No promotional adjectives. No chat phrases, no disclaimers about available information, no placeholders in brackets, no emoji, no Markdown inside news text, no em dashes.",
  "- These are habits to avoid, not reasons to lose content: never drop or change a fact, name, number, quote or named source because of them.",
];

const DILDE: Record<UslupDili, string[]> = {
  ar: [
    "In Arabic avoid in particular:",
    "- padding such as يلعب دورًا محوريًا، يكتسب أهمية بالغة، نقطة تحول، مما يعكس، الأمر الذي يؤكد، يسلط الضوء على، في خطوة تُبرز، علاوة على ذلك، في هذا السياق، في الختام، رغم هذه التحديات، ليس فقط … بل أيضًا;",
    "- يُعدّ بمثابة / يُشكّل / يُمثّل where a plain nominal sentence works;",
    "- قام بـ or تم + masdar where the verb itself works (افتُتح، not تم افتتاح); بشكل + adjective where an adverb works (سريعًا، not بشكل سريع);",
    "- comma-separated lists on the English model: write أ وب وج. Use Arabic punctuation (، ؛ ؟) and do not scatter diacritics.",
  ],
  tr: [
    "In Turkish avoid in particular:",
    "- padding such as önemli bir rol oynamaktadır, kritik öneme sahip, dönüm noktası, gözler önüne sermek, vurgulamak, kapsamlı, çok yönlü, derinlemesine, bu bağlamda, sonuç olarak, belirtmek gerekir ki, tüm bu zorluklara rağmen, sadece … değil aynı zamanda;",
    "- ending sentences in -mektedir / -maktadır or stacking passives where -iyor, -di or an active verb works; olarak hizmet vermektedir where a plain -dir works;",
    "- translated English idioms (günün sonunda, oyunun kurallarını değiştiren), a comma before ve, and an unnecessary bir.",
  ],
  en: ["In English avoid in particular: crucial, pivotal, underscore, highlight, showcase, foster, landscape, testament, robust, delve, 'serves as' for 'is', and trailing '-ing' comments such as 'reflecting' or 'underscoring'."],
};

/* Özelliğin yönergesine eklenecek satırlar; yalnız yazılacak dilin kalıpları gider (istem uzamasın). */
export const dogalYazim = (...diller: UslupDili[]): string[] => [...GENEL, ...[...new Set(diller)].flatMap((d) => DILDE[d])];
