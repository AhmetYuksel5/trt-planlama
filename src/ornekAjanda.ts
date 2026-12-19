/*
 * Haber ajandasının örnek kayıtları (ajanda.ts): kurumun planlayıcısından alınmış kamuya açık olaylar
 * (seçim, zirve, faiz kararı, maç); kişi adı yok, sahip boş. Günler 1 Aralık 2026'ya göre fark olarak
 * tutuluyor, demo her gün bugüne göre açılsın.
 */
import type { AjandaBicimi, AjandaIsleme, AjandaKaydi, AjandaMasasi } from "./veri";
import { gunEkle } from "./tarih";

export type OrnekAjanda = {
  id: string;
  baslik: string;
  gun: number;
  bitis?: number;
  saat?: string;
  masa: AjandaMasasi;
  bicim: AjandaBicimi;
  oncelik: 1 | 2 | 3;
  tbc?: boolean;
  yer?: string;
  ozet?: string;
  aci?: string;
  kaynak?: string;
  kaynaklar?: { ad: string; url: string }[];
  isleme?: AjandaIsleme[];
  koken: "takvim" | "arastirma";
};

export const ORNEK_AJANDA: OrnekAjanda[] = [
 {
  "id": "aj-gaza-year-after",
  "baslik": "Gaza one year after the ceasefire: what has actually changed",
  "gun": -48,
  "masa": "palestine",
  "bicim": "video",
  "oncelik": 1,
  "aci": "Set the deal's promises against the ground reality: territory still held by Israel, near-daily strikes, disarmament and withdrawal not started, reconstruction money not yet reaching Gaza.",
  "kaynak": "https://www.omanobserver.om/article/1197515/world/region/year-later-gaza-ceasefire-promises-mostly-unfulfilled",
  "koken": "arastirma"
 },
 {
  "id": "aj-ucl-md2-night2",
  "baslik": "Champions League matchday 2, second night",
  "gun": -48,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "aci": "Results and standout moments in one fast short, plus a table-movement carousel.",
  "kaynak": "https://www.uefa.com/uefachampionsleague/news/02a8-2174c9e9019d-f909a77bd77a-1000--2026-27-champions-league-all-the-league-phase-fixtures/",
  "koken": "arastirma"
 },
 {
  "id": "aj-rural-women-day",
  "baslik": "International Day of Rural Women",
  "gun": -47,
  "masa": "society",
  "bicim": "carousel",
  "oncelik": 3,
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "koken": "arastirma"
 },
 {
  "id": "aj-caf-cl-round2-2026-10-16",
  "baslik": "الدور الثاني التمهيدي لدوري أبطال أفريقيا",
  "gun": -46,
  "bitis": -37,
  "masa": "sports",
  "bicim": "article",
  "oncelik": 3,
  "yer": "تونس",
  "ozet": "مباريات الذهاب من 16 إلى 18 أكتوبر والإياب من 23 إلى 25 أكتوبر 2026. يدخل الترجي التونسي وبركان المغربي وصنداونز الدور الثاني مباشرة، ويخوضه الفائزون من الدور الأول.",
  "kaynak": "https://en.wikipedia.org/wiki/2026%E2%80%9327_CAF_Champions_League",
  "koken": "takvim"
 },
 {
  "id": "aj-world-food-day",
  "baslik": "World Food Day",
  "gun": -46,
  "masa": "society",
  "bicim": "carousel",
  "oncelik": 3,
  "aci": "Link food insecurity to conflict zones, using verified UN figures only.",
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "koken": "arastirma"
 },
 {
  "id": "aj-poverty-day",
  "baslik": "International Day for the Eradication of Poverty",
  "gun": -45,
  "masa": "society",
  "bicim": "carousel",
  "oncelik": 3,
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "koken": "arastirma"
 },
 {
  "id": "aj-beirut-envoy",
  "baslik": "زيارة موفد أمريكي إلى بيروت",
  "gun": -43,
  "masa": "mideast",
  "bicim": "article",
  "oncelik": 2,
  "tbc": true,
  "yer": "بيروت",
  "ozet": "زيارة مرتقبة لموفد أمريكي إلى لبنان، والموعد غير مؤكد.",
  "koken": "arastirma"
 },
 {
  "id": "aj-florida-talks",
  "baslik": "محادثات فلوريدا بشأن غزة",
  "gun": -42,
  "bitis": -40,
  "masa": "palestine",
  "bicim": "video",
  "oncelik": 1,
  "tbc": true,
  "yer": "فلوريدا",
  "ozet": "تُعقد في فلوريدا محادثات تتصل بالوضع في غزة؛ يُراجع الموعد والمشاركون قبل التغطية.",
  "isleme": [
   "PKG"
  ],
  "koken": "arastirma"
 },
 {
  "id": "aj-ucl-md3",
  "baslik": "Champions League matchday 3",
  "gun": -42,
  "bitis": -41,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "ozet": "الجولة الثالثة من دوري أبطال أوروبا بمباريات تهم الجماهير العربية.",
  "kaynak": "https://www.uefa.com/uefachampionsleague/news/02a8-2174c9e9019d-f909a77bd77a-1000--2026-27-champions-league-all-the-league-phase-fixtures/",
  "isleme": [
   "PKG"
  ],
  "koken": "arastirma"
 },
 {
  "id": "aj-morocco-plf-2027",
  "baslik": "Morocco's 2027 Finance Bill (date to confirm)",
  "gun": -41,
  "masa": "maghreb",
  "bicim": "video",
  "oncelik": 2,
  "tbc": true,
  "yer": "الرباط",
  "ozet": "تتواصل مناقشة مشروع قانون المالية للعام 2027 في المغرب.",
  "aci": "The budget was prepared by the outgoing government but will be carried out by the one formed after the 23 September elections. What changes for households?",
  "kaynak": "https://en.le360.ma/politics/moroccos-2027-budget-calls-on-ministries-to-tighten-spending_B76R46GYZBE3PAUCZXBPNR5TPI/",
  "koken": "arastirma"
 },
 {
  "id": "aj-cbrt-oct",
  "baslik": "Central Bank of Türkiye rate decision",
  "gun": -40,
  "masa": "economy",
  "bicim": "carousel",
  "oncelik": 1,
  "yer": "أنقرة",
  "ozet": "تنعقد لجنة السياسة النقدية في البنك المركزي التركي لتحديد سعر الفائدة.",
  "aci": "Decision, inflation context, and what it means for the lira and household credit. Prepare two versions in advance, one for a hold and one for a move.",
  "kaynak": "https://www.turkiyetoday.com/business/turkish-central-bank-unveils-2026-monetary-policy-calendar-reaffirms-5-inflation-targ-3212082",
  "isleme": [
   "GFX"
  ],
  "koken": "arastirma"
 },
 {
  "id": "aj-unsc-au",
  "baslik": "اجتماع مجلس الأمن والاتحاد الأفريقي",
  "gun": -40,
  "masa": "africa",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "نيويورك",
  "ozet": "اجتماع مشترك بين مجلس الأمن ومجلس السلم والأمن الأفريقي، والموعد بين 22 و23 أكتوبر.",
  "koken": "arastirma"
 },
 {
  "id": "aj-gulf-eu-summit",
  "baslik": "القمة الخليجية الأوروبية",
  "gun": -38,
  "masa": "mideast",
  "bicim": "video",
  "oncelik": 2,
  "tbc": true,
  "yer": "الرياض",
  "ozet": "أُجّلت القمة الخليجية الأوروبية التي كانت مقررة في الرياض يوم 24 أكتوبر إلى موعد لاحق يُتفق عليه بين الجانبين، بسبب محاولات الحوثيين المتكررة استهداف السعودية وتعليق الرحلات في مطار الملك خالد. لم يُعلن موعد ولا مكان جديدان.",
  "kaynak": "https://qna.org.qa/en/News-Area/News/2026-10/15/gcc-eu-summit-rescheduled",
  "isleme": [
   "PKG"
  ],
  "koken": "arastirma"
 },
 {
  "id": "aj-un-day",
  "baslik": "United Nations Day (81st anniversary)",
  "gun": -38,
  "masa": "world",
  "bicim": "carousel",
  "oncelik": 3,
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "koken": "arastirma"
 },
 {
  "id": "aj-brazil-runoff",
  "baslik": "الجولة الثانية من الانتخابات الرئاسية في البرازيل",
  "gun": -37,
  "masa": "world",
  "bicim": "video",
  "oncelik": 2,
  "yer": "برازيليا",
  "ozet": "جولة الإعادة في الانتخابات الرئاسية البرازيلية.",
  "isleme": [
   "GFX"
  ],
  "koken": "arastirma"
 },
 {
  "id": "aj-bulgaria-presidential-election-2026-10-25",
  "baslik": "الانتخابات الرئاسية في بلغاريا",
  "gun": -37,
  "masa": "world",
  "bicim": "article",
  "oncelik": 3,
  "yer": "صوفيا",
  "ozet": "يصوّت البلغار لاختيار رئيس جديد للجمهورية في 25 أكتوبر، وفق قائمة الانتخابات العالمية لعام 2026.",
  "kaynak": "https://en.wikipedia.org/wiki/List_of_elections_in_2026",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-clasico-camp-nou-2026-10-25",
  "baslik": "الكلاسيكو: برشلونة يستضيف ريال مدريد في الليغا",
  "gun": -37,
  "saat": "20:00",
  "masa": "sports",
  "bicim": "live",
  "oncelik": 1,
  "yer": "برشلونة",
  "ozet": "يستضيف برشلونة غريمه ريال مدريد على ملعب كامب نو ضمن الدوري الإسباني للموسم 2026-27. انطلاق المباراة عند التاسعة مساءً بتوقيت وسط أوروبا.",
  "kaynak": "https://www.football-espana.net/2026/09/02/2026-27-el-clasico-date",
  "isleme": [
   "LIVE",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-serbia-snap-parliamentary-election-2026-10-25",
  "baslik": "الانتخابات التشريعية المبكرة في صربيا",
  "gun": -37,
  "masa": "world",
  "bicim": "article",
  "oncelik": 3,
  "yer": "بلغراد",
  "ozet": "يدلي الصرب بأصواتهم لانتخاب الجمعية الوطنية في اقتراع مبكر مؤكد الموعد وفق دليل الانتخابات الدولي.",
  "kaynak": "https://www.electionguide.org/elections/type/upcoming/",
  "isleme": [
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-ballon-dor-ceremony-london-2026-10-26",
  "baslik": "حفل الكرة الذهبية الـ70 في لندن",
  "gun": -36,
  "masa": "sports",
  "bicim": "video",
  "oncelik": 2,
  "tbc": true,
  "yer": "لندن",
  "ozet": "يقام حفل جائزة الكرة الذهبية في نسخته السبعين يوم 26 أكتوبر في لندن، وهي المرة الأولى التي تستضيف فيها العاصمة البريطانية الحفل. المصدر الوحيد حتى الآن موقع beIN Sports، والموعد بحاجة إلى تأكيد رسمي من France Football.",
  "kaynak": "https://www.beinsports.com/en-us/american-football/articles/when-is-the-2026-ballon-d-or-ceremony-2026-08-24",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-fii10",
  "baslik": "مبادرة مستقبل الاستثمار (FII10)",
  "gun": -36,
  "bitis": -33,
  "masa": "economy",
  "bicim": "video",
  "oncelik": 2,
  "yer": "الرياض",
  "ozet": "النسخة العاشرة من مبادرة مستقبل الاستثمار بحضور قادة المال والأعمال.",
  "isleme": [
   "GFX"
  ],
  "koken": "arastirma"
 },
 {
  "id": "aj-galatasaray-fenerbahce-derby-2026-10-26",
  "baslik": "ديربي إسطنبول: غلطة سراي أمام فنربخشة في الدوري التركي",
  "gun": -36,
  "saat": "18:30",
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "yer": "إسطنبول",
  "ozet": "يستضيف غلطة سراي غريمه فنربخشة على ملعب رامز بارك ضمن الجولة التاسعة من الدوري التركي الممتاز 2026-27. أبقى الاتحاد التركي على الموعد الأصلي بعد دراسة تقديمه إلى الأحد.",
  "kaynak": "https://www.fanatik.com.tr/en/the-tff-has-made-its-final-decision-here-is-the-date-of-the-galatasaray-fenerbahce-derby-2641720",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-israel-election",
  "baslik": "الانتخابات الإسرائيلية",
  "gun": -35,
  "masa": "palestine",
  "bicim": "live",
  "oncelik": 1,
  "yer": "القدس",
  "ozet": "يتوجه الإسرائيليون إلى صناديق الاقتراع لانتخاب الكنيست بعد حل البرلمان في يوليو؛ الموعد مؤكد في 27 أكتوبر.",
  "kaynak": "https://aljazeera.com/news/2026/7/17/israel-headed-for-october-election-as-parliament-dissolved",
  "isleme": [
   "LIVE",
   "GFX"
  ],
  "koken": "arastirma"
 },
 {
  "id": "aj-fed-oct",
  "baslik": "Fed rate decision and press conference",
  "gun": -34,
  "saat": "18:00",
  "masa": "economy",
  "bicim": "short",
  "oncelik": 2,
  "yer": "واشنطن",
  "ozet": "يعلن الاحتياطي الفيدرالي قراره بشأن أسعار الفائدة، وتتجه الأنظار إلى تعليق رئيسه على مسار التضخم.",
  "aci": "Quick explainer within minutes of the decision (decision 21:00, press conference 21:30 Istanbul time). Link to emerging-market and lira impact.",
  "kaynak": "https://fedratecalc.com/fomc-meeting-schedule/october-2026/",
  "isleme": [
   "GFX"
  ],
  "koken": "arastirma"
 },
 {
  "id": "aj-ecb-oct",
  "baslik": "ECB rate decision",
  "gun": -33,
  "saat": "13:15",
  "masa": "economy",
  "bicim": "short",
  "oncelik": 2,
  "yer": "فرانكفورت",
  "ozet": "يعلن البنك المركزي الأوروبي قراره بشأن الفائدة ويعقد رئيسه مؤتمراً صحفياً.",
  "aci": "Decision 16:15 Istanbul time, press conference 16:45. Pair with the Fed explainer from the day before.",
  "kaynak": "https://admiralmarkets.com/analytics/traders-blog/ecb-meeting-october-2026",
  "isleme": [
   "GFX"
  ],
  "koken": "arastirma"
 },
 {
  "id": "aj-republic-day-tr",
  "baslik": "Republic Day in Türkiye (103rd anniversary)",
  "gun": -33,
  "masa": "turkey",
  "bicim": "video",
  "oncelik": 2,
  "aci": "Archive-led video, with ceremonies and public celebrations on the day.",
  "koken": "arastirma"
 },
 {
  "id": "aj-f1-mexico-city-gp-2026-11-01",
  "baslik": "جائزة المكسيك الكبرى في الفورمولا 1",
  "gun": -32,
  "bitis": -30,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "مكسيكو سيتي",
  "ozet": "تستضيف مدينة مكسيكو سباق جائزة المكسيك الكبرى ضمن بطولة العالم للفورمولا 1، في عطلة 30 أكتوبر إلى 1 نوفمبر.",
  "kaynak": "https://www.formula1.com/en/latest/article/formula-1-reveals-calendar-for-2026-season.YctbMZWqBvrgyddrnauo8",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-manama-dialogue-2026-10-30",
  "baslik": "حوار المنامة الثاني والعشرون للأمن الإقليمي",
  "gun": -32,
  "bitis": -30,
  "masa": "mideast",
  "bicim": "article",
  "oncelik": 2,
  "yer": "المنامة",
  "ozet": "يعقد المعهد الدولي للدراسات الاستراتيجية (IISS) الدورة الـ22 من حوار المنامة بين 30 أكتوبر و1 نوفمبر 2026. المكان المحدد لم يُنشر على صفحة الحدث.",
  "kaynak": "https://www.iiss.org/events/manama-dialogue/manama-dialogue-2026/",
  "isleme": [
   "PKG",
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-minurso-renewal",
  "baslik": "تجديد ولاية بعثة المينورسو",
  "gun": -31,
  "masa": "maghreb",
  "bicim": "article",
  "oncelik": 2,
  "tbc": true,
  "yer": "نيويورك",
  "ozet": "مجلس الأمن ينظر في تجديد ولاية بعثة الأمم المتحدة في الصحراء الغربية.",
  "koken": "arastirma"
 },
 {
  "id": "aj-chogm-antigua-2026-11-01",
  "baslik": "قمة رؤساء حكومات الكومنولث في أنتيغوا وبربودا",
  "gun": -30,
  "bitis": -27,
  "masa": "africa",
  "bicim": "article",
  "oncelik": 3,
  "yer": "سانت جونز",
  "ozet": "تستضيف سانت جونز قمة الكومنولث من 1 إلى 4 نوفمبر 2026. من المتوقع أن يُطرح ملف التعويضات عن الاستعباد، وسبق أن أقرّ ممثلون أفارقة وكاريبيون خطة من 19 نقطة في غانا في يونيو 2026.",
  "kaynak": "https://en.wikipedia.org/wiki/2026_Commonwealth_Heads_of_Government_Meeting",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-opec-plus-seven-countries-meeting-2026-11-01",
  "baslik": "اجتماع الدول السبع في أوبك+ لتحديد إنتاج ديسمبر",
  "gun": -30,
  "masa": "economy",
  "bicim": "article",
  "oncelik": 2,
  "yer": "فيينا (مقر أوبك)",
  "ozet": "أعلنت أوبك في بيانها بتاريخ 4 أكتوبر أن الاجتماع المقبل للدول السبع المشاركة (السعودية وروسيا والعراق والكويت وكازاخستان والجزائر وعُمان) سيُعقد في 1 نوفمبر 2026. وكانت الدول قد قررت الإبقاء على مستويات الإنتاج لشهر نوفمبر.",
  "kaynak": "https://www.opec.org/pr-detail/1891616-4-october-2026.html",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-balfour-anniv",
  "baslik": "Balfour Declaration anniversary (109 years)",
  "gun": -29,
  "masa": "palestine",
  "bicim": "carousel",
  "oncelik": 3,
  "aci": "Explainer carousel built around archival documents.",
  "koken": "arastirma"
 },
 {
  "id": "aj-impunity-day",
  "baslik": "International Day to End Impunity for Crimes against Journalists",
  "gun": -29,
  "masa": "society",
  "bicim": "video",
  "oncelik": 2,
  "aci": "Tie to journalists killed in Gaza and the wider region. Use UNESCO or CPJ figures and cite them.",
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "koken": "arastirma"
 },
 {
  "id": "aj-arab-universities-summit-2026-11-03",
  "baslik": "قمة الجامعات العربية 2026 في بنجرير",
  "gun": -28,
  "bitis": -26,
  "masa": "maghreb",
  "bicim": "article",
  "oncelik": 3,
  "yer": "بنجرير",
  "ozet": "تستضيف جامعة محمد السادس متعددة التخصصات بالشراكة مع Times Higher Education قمة الجامعات العربية بين 3 و5 نوفمبر تحت شعار التعاون والتقدم في التعليم العالي العربي.",
  "kaynak": "https://www.uni-med.net/news/the-arab-universities-summit-2026-november-3-5-2026-ben-guerir-morocco-exclusive-rate-for-unimed-members/",
  "isleme": [
   "PKG"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-ucl-md4",
  "baslik": "Champions League matchday 4",
  "gun": -28,
  "bitis": -27,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "kaynak": "https://www.uefa.com/uefachampionsleague/news/02a8-2174c9e9019d-f909a77bd77a-1000--2026-27-champions-league-all-the-league-phase-fixtures/",
  "koken": "arastirma"
 },
 {
  "id": "aj-us-midterms",
  "baslik": "US midterm elections",
  "gun": -28,
  "bitis": -27,
  "masa": "world",
  "bicim": "live",
  "oncelik": 1,
  "aci": "Results-night live coverage. What a new Congress means for US policy on Gaza, Türkiye and the Gulf.",
  "koken": "arastirma"
 },
 {
  "id": "aj-sharjah-book-fair-45",
  "baslik": "انطلاق معرض الشارقة الدولي للكتاب في دورته الـ45",
  "gun": -27,
  "bitis": -16,
  "masa": "society",
  "bicim": "article",
  "oncelik": 3,
  "yer": "الشارقة",
  "ozet": "يقام المعرض في مركز إكسبو الشارقة من 4 إلى 15 نوفمبر، وسلطنة عُمان ضيف الشرف.",
  "kaynak": "https://www.khaleejtimes.com/uae/sharjah-international-book-fair-2026-november-4-to-15",
  "isleme": [
   "PKG"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-south-africa-municipal-elections-2026-11-04",
  "baslik": "الانتخابات البلدية في جنوب أفريقيا",
  "gun": -27,
  "masa": "africa",
  "bicim": "article",
  "oncelik": 2,
  "yer": "بريتوريا",
  "ozet": "أعلن وزير الحكم التعاوني فيلينكوسيني هلابيسا يوم 4 نوفمبر 2026 موعداً للانتخابات المحلية. أُغلق سجل الناخبين في 7 أغسطس، وتشير اللجنة الانتخابية إلى أكثر من 29 مليون ناخب مسجل.",
  "kaynak": "https://www.ewn.co.za/2026/08/07/minister-hlabisa-proclaims-4-november-as-local-government-election-date",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-boe-rate-decision-2026-11-05",
  "baslik": "قرار بنك إنجلترا بشأن سعر الفائدة",
  "gun": -26,
  "saat": "12:00",
  "masa": "economy",
  "bicim": "short",
  "oncelik": 3,
  "yer": "لندن",
  "ozet": "تعلن لجنة السياسة النقدية قرارها يوم الخميس 5 نوفمبر 2026 عند 12:00 بتوقيت غرينتش، ويصدر تقرير السياسة النقدية في الوقت نفسه، ويعقد المحافظ مؤتمرًا صحفيًا نحو 12:30.",
  "kaynak": "https://www.financecalendar.com/?p=1240",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-f1-sao-paulo-gp-2026-11-08",
  "baslik": "جائزة البرازيل الكبرى في الفورمولا 1",
  "gun": -25,
  "bitis": -23,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "ساو باولو",
  "ozet": "يحتضن مضمار إنترلاغوس في ساو باولو سباق جائزة البرازيل الكبرى، في عطلة 6 إلى 8 نوفمبر ضمن روزنامة 2026.",
  "kaynak": "https://www.formula1.com/en/latest/article/formula-1-reveals-calendar-for-2026-season.YctbMZWqBvrgyddrnauo8",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-green-march",
  "baslik": "Green March anniversary (51 years)",
  "gun": -25,
  "masa": "maghreb",
  "bicim": "video",
  "oncelik": 2,
  "aci": "Archive-led video with testimonies.",
  "koken": "arastirma"
 },
 {
  "id": "aj-new-zealand-general-election-2026-11-07",
  "baslik": "الانتخابات العامة في نيوزيلندا",
  "gun": -24,
  "masa": "world",
  "bicim": "article",
  "oncelik": 3,
  "yer": "ولنغتون",
  "ozet": "يتوجه الناخبون في نيوزيلندا إلى صناديق الاقتراع لاختيار برلمان جديد، بعد أن حدد رئيس الوزراء كريستوفر لاكسون موعد الاقتراع. وتتركز الحملة على كلفة المعيشة، وتواجه حكومة الائتلاف الحالية اختبارًا أمام المعارضة العمالية.",
  "kaynak": "https://elections.nz/media-and-news/2026/key-dates-for-2026-general-election",
  "isleme": [
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-wta-finals-indian-wells-2026-11-08",
  "baslik": "بطولة WTA الختامية في إنديان ويلز",
  "gun": -23,
  "bitis": -16,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "إنديان ويلز",
  "ozet": "تُقام البطولة الختامية لموسم التنس النسائي من 8 إلى 15 نوفمبر 2026 في إنديان ويلز بالولايات المتحدة. كانت البطولة مقررة في الرياض قبل نقلها بسبب مخاوف أمنية مرتبطة بالحرب مع إيران عام 2026.",
  "kaynak": "https://en.wikipedia.org/wiki/2026_WTA_Finals",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-afcon-2027-qualifiers-md3-md4-2026-11-09",
  "baslik": "الجولتان الثالثة والرابعة من تصفيات كأس أمم أفريقيا 2027",
  "gun": -22,
  "bitis": -14,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "tbc": true,
  "yer": "عدة مدن",
  "ozet": "تقام الجولتان الثالثة والرابعة من التصفيات بين 9 و17 نوفمبر 2026، وتلعب فيها منتخبات المغرب (المجموعة الأولى) ومصر (الثانية) والجزائر (التاسعة) وتونس (الثامنة). مواعيد المباريات الفردية لم تُنشر بعد.",
  "kaynak": "https://www.aljazeera.com/amp/sports/2026/9/23/africa-cup-of-nations-afcon-2027-teams-schedule-salah-hakimi-mane",
  "isleme": [
   "GFX",
   "PKG"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-cop31",
  "baslik": "COP31 in Antalya",
  "gun": -22,
  "bitis": -11,
  "masa": "climate",
  "bicim": "live",
  "oncelik": 1,
  "aci": "Daily coverage plan: opening, leaders' summit (11-12 Nov), finance negotiations, closing text. Host-country angle for the Türkiye desk.",
  "kaynak": "https://en.wikipedia.org/wiki/2026_United_Nations_Climate_Change_Conference",
  "koken": "arastirma"
 },
 {
  "id": "aj-itu-plenipotentiary-doha-2026-11-09",
  "baslik": "مؤتمر المندوبين المفوضين للاتحاد الدولي للاتصالات في الدوحة",
  "gun": -22,
  "bitis": -4,
  "masa": "economy",
  "bicim": "article",
  "oncelik": 2,
  "yer": "الدوحة",
  "ozet": "تستضيف الدوحة مؤتمر المندوبين المفوضين للاتحاد الدولي للاتصالات (PP-26) من 9 إلى 27 نوفمبر 2026. المؤتمر أعلى هيئة لوضع سياسات الاتحاد، ويقر الخطتين الاستراتيجية والمالية. وينتخب كبار مسؤولي الاتحاد وأعضاء المجلس ولجنة لوائح الراديو.",
  "kaynak": "https://pp.itu.int",
  "isleme": [
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-ataturk-memorial",
  "baslik": "Atatürk Memorial Day (88 years)",
  "gun": -21,
  "masa": "turkey",
  "bicim": "video",
  "oncelik": 3,
  "koken": "arastirma"
 },
 {
  "id": "aj-knesset-swearing-in-2026-11-10",
  "baslik": "أداء أعضاء الكنيست الجديد اليمين وبدء مشاورات تشكيل الحكومة",
  "gun": -21,
  "masa": "palestine",
  "bicim": "article",
  "oncelik": 2,
  "tbc": true,
  "yer": "القدس",
  "ozet": "أفرزت انتخابات 27 أكتوبر 53 مقعداً لكتلة نتنياهو و48 للمعارضة بقيادة آيزنكوت و19 للأحزاب العربية، دون أغلبية من 61 مقعداً. يؤدي الكنيست الجديد اليمين في 10 نوفمبر، ثم يكلف الرئيس هرتسوغ مرشحاً أمامه 42 يوماً لتشكيل الحكومة. الموعد وارد في مصدر واحد قبل المصادقة الرسمية على النتائج.",
  "kaynak": "https://www.khaleejtimes.com/world/mena/israel-elections-deadlock-explained-final-result-new-government",
  "isleme": [
   "GFX",
   "PKG PROPOSAL"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-paris-peace-forum-9th-2026-11-10",
  "baslik": "منتدى باريس للسلام في دورته التاسعة",
  "gun": -21,
  "bitis": -20,
  "masa": "world",
  "bicim": "article",
  "oncelik": 3,
  "yer": "باريس",
  "ozet": "ينعقد منتدى باريس للسلام يومي 10 و11 نوفمبر 2026، وفق الموقع الرسمي للمنتدى، بمشاركة قادة دول ومنظمات ومجتمع مدني حول قضايا الحوكمة والسلام.",
  "kaynak": "https://parispeaceforum.org/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-algeria-togo-afcon-2027-q-2026-11-11",
  "baslik": "الجزائر وتوغو في تصفيات كأس أمم أفريقيا 2027",
  "gun": -20,
  "masa": "sports",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "الجزائر",
  "ozet": "يستضيف المنتخب الجزائري نظيره التوغولي ضمن المجموعة التاسعة من تصفيات كأس أمم أفريقيا 2027. الموعد مأخوذ من جدول مباريات منشور ولم يؤكده بعد الاتحاد الأفريقي لكرة القدم.",
  "kaynak": "https://www.fotmob.com/teams/6317/fixtures/algeria",
  "isleme": [
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-cairo-international-film-festival-47-2026-11-11",
  "baslik": "مهرجان القاهرة السينمائي الدولي في دورته الـ47",
  "gun": -20,
  "bitis": -11,
  "masa": "society",
  "bicim": "article",
  "oncelik": 3,
  "yer": "القاهرة",
  "ozet": "تُقام الدورة السابعة والأربعون من مهرجان القاهرة السينمائي الدولي من 11 إلى 20 نوفمبر 2026، وفق الموقع الرسمي للمهرجان. مقر المهرجان في دار الأوبرا المصرية.",
  "kaynak": "https://ciff.org.eg/en/media/news/ciff-announces-the-opening-of-submissions-for-its-47th-edition",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-cop31-leaders",
  "baslik": "COP31 World Leaders' Summit",
  "gun": -20,
  "bitis": -19,
  "masa": "climate",
  "bicim": "live",
  "oncelik": 1,
  "aci": "Who attends, who stays away, and what leaders announce on finance.",
  "kaynak": "https://en.wikipedia.org/wiki/2026_United_Nations_Climate_Change_Conference",
  "koken": "arastirma"
 },
 {
  "id": "aj-cbrt-inflation-report-2026-11-12",
  "baslik": "تقرير التضخم الفصلي للبنك المركزي التركي",
  "gun": -19,
  "masa": "turkey",
  "bicim": "carousel",
  "oncelik": 3,
  "yer": "أنقرة",
  "ozet": "يعرض البنك المركزي التركي تقريره الفصلي عن التضخم في 12 نوفمبر وفق روزنامته الرسمية. يتضمن توقعات التضخم ومسار السياسة النقدية بعد قرار الفائدة في 22 أكتوبر.",
  "kaynak": "https://www.tcmb.gov.tr/wps/wcm/connect/en/tcmb+en/main+menu/announcements/calendar",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-morocco-niger-afcon-2027-q-2026-11-13",
  "baslik": "المغرب والنيجر في تصفيات كأس أمم أفريقيا 2027",
  "gun": -18,
  "saat": "19:00",
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "yer": "الدار البيضاء",
  "ozet": "يستضيف المنتخب المغربي نظيره النيجري في الجولة الثالثة من التصفيات على مجمع محمد الخامس بالدار البيضاء، الساعة الثامنة مساءً بتوقيت المغرب. تُقام المباراة في المغرب لأن النيجر لا يملك ملعباً مطابقاً للمعايير الدولية.",
  "kaynak": "https://www.eremnews.com/sports/bo0bywn",
  "isleme": [
   "GFX",
   "LIVE"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-bahrain-general-election-2026-11",
  "baslik": "الانتخابات النيابية في البحرين",
  "gun": -17,
  "masa": "mideast",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "المنامة",
  "ozet": "كانت الانتخابات العامة في البحرين مقررة بحلول نوفمبر 2026، لكن تقريراً حديثاً يفيد بعدم إجراء اقتراع في نوفمبر وبتمديد الدورة التشريعية الحالية حتى أواخر 2027. لم يتأكد ذلك من مصدر رسمي، والموعد غير محدد.",
  "kaynak": "https://www.diplomaticourier.com/posts/november-2026s-elections-to-watch",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-atp-finals-turin-2026-11-15",
  "baslik": "بطولة الماسترز لنهاية موسم التنس في تورينو",
  "gun": -16,
  "bitis": -9,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "تورينو",
  "ozet": "تنطلق بطولة ATP Finals على الملاعب الصلبة المغطاة في صالة إينالبي أرينا بمدينة تورينو الإيطالية، وتستمر حتى 22 نوفمبر. تجمع البطولة أفضل ثمانية لاعبين في موسم 2026.",
  "kaynak": "https://en.wikipedia.org/wiki/2026_ATP_Finals",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-cabo-verde-presidential-2026-11-15",
  "baslik": "الانتخابات الرئاسية في الرأس الأخضر",
  "gun": -16,
  "masa": "africa",
  "bicim": "article",
  "oncelik": 3,
  "yer": "برايا",
  "ozet": "حدد الرئيس خوسيه ماريا نيفيس الدورة الأولى في 15 نوفمبر بمرسوم رئاسي نُشر في 30 يوليو. وفي حال لم يحسم أحد المرشحين النتيجة تُجرى جولة ثانية في 29 نوفمبر.",
  "kaynak": "https://forbesafricalusofona.com/?p=174758",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-palestine-independence-declaration-anniv-2026-11-15",
  "baslik": "الذكرى الـ38 لإعلان الاستقلال الفلسطيني",
  "gun": -16,
  "masa": "palestine",
  "bicim": "carousel",
  "oncelik": 3,
  "yer": "الجزائر العاصمة",
  "ozet": "أعلن المجلس الوطني الفلسطيني وثيقة الاستقلال في الجزائر يوم 15 نوفمبر 1988، وتحل ذكراها الثامنة والثلاثون في 15 نوفمبر 2026.",
  "kaynak": "https://en.wikipedia.org/wiki/Palestinian_Declaration_of_Independence",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-togo-algeria-afcon-2027-q-2026-11-15",
  "baslik": "توغو والجزائر في تصفيات كأس أمم أفريقيا 2027",
  "gun": -16,
  "masa": "sports",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "لومي",
  "ozet": "يخوض المنتخب الجزائري مباراة الإياب أمام توغو ضمن المجموعة التاسعة من التصفيات. الموعد مأخوذ من جدول مباريات منشور ولم يؤكده بعد الاتحاد الأفريقي لكرة القدم.",
  "kaynak": "https://www.fotmob.com/teams/6317/fixtures/algeria",
  "isleme": [
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-iaea-board-of-governors-2026-11-16",
  "baslik": "اجتماع مجلس محافظي الوكالة الدولية للطاقة الذرية",
  "gun": -15,
  "bitis": -11,
  "masa": "mideast",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "فيينا",
  "ozet": "يُدرج تقويم جيوسياسي اجتماع مجلس محافظي الوكالة الدولية للطاقة الذرية في فيينا من 16 إلى 20 نوفمبر 2026. تذكر الوكالة أن المجلس يعقد اجتماعاً في نوفمبر من كل عام، لكن موقعها لا يؤكد تواريخ 2026.",
  "kaynak": "https://petersworld.org/geopolitics-calendar/",
  "isleme": [
   "PKG PROPOSAL"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-morocco-niger-afcon-2027-q-2026-11-17",
  "baslik": "المغرب والنيجر في الجولة الرابعة من تصفيات أمم أفريقيا 2027",
  "gun": -14,
  "saat": "19:00",
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "yer": "الرباط",
  "ozet": "يلتقي المنتخبان في مباراة الإياب على ملعب الأمير مولاي عبد الله بالرباط، الساعة الثامنة مساءً بتوقيت المغرب. المباراة تُقام في المغرب لأن النيجر لا يملك ملعباً مطابقاً للمعايير الدولية.",
  "kaynak": "https://www.eremnews.com/sports/bo0bywn",
  "isleme": [
   "GFX",
   "LIVE"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-unsc-2803-anniversary-2026-11-17",
  "baslik": "الذكرى الأولى للقرار 2803 بشأن غزة",
  "gun": -14,
  "masa": "palestine",
  "bicim": "article",
  "oncelik": 3,
  "yer": "نيويورك",
  "ozet": "اعتمد مجلس الأمن القرار 2803 في 17 نوفمبر 2025 ضمن خطة وقف إطلاق النار في غزة، ويكمل عامه الأول في 17 نوفمبر 2026. الموعد محسوب من تاريخ الاعتماد، ولا يوجد حدث رسمي معلن.",
  "kaynak": "https://www.securitycouncilreport.org/monthly-forecast/2026-10/the-middle-east-including-the-palestinian-question-26.php",
  "isleme": [
   "PKG PROPOSAL"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-apec-shenzhen",
  "baslik": "APEC leaders' meeting in Shenzhen",
  "gun": -13,
  "bitis": -12,
  "masa": "world",
  "bicim": "short",
  "oncelik": 2,
  "aci": "One explainer on the tone between the US and China and what it signals for trade.",
  "kaynak": "https://days.to/apec-summit",
  "koken": "arastirma"
 },
 {
  "id": "aj-fomc-minutes-2026-11-18",
  "baslik": "نشر محضر اجتماع الفيدرالي الأمريكي لشهر أكتوبر",
  "gun": -13,
  "masa": "economy",
  "bicim": "short",
  "oncelik": 3,
  "yer": "واشنطن",
  "ozet": "ينشر مجلس الاحتياطي الفيدرالي محضر اجتماع لجنة السوق المفتوحة المنعقد يومي 27 و28 أكتوبر، وذلك في الثانية ظهراً بتوقيت واشنطن.",
  "kaynak": "https://www.federalreserve.gov/newsevents/2026-november.htm",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-morocco-independence",
  "baslik": "Morocco Independence Day",
  "gun": -13,
  "masa": "maghreb",
  "bicim": "carousel",
  "oncelik": 3,
  "koken": "arastirma"
 },
 {
  "id": "aj-oman-national-day-2026-11-18",
  "baslik": "العيد الوطني لسلطنة عُمان",
  "gun": -13,
  "masa": "mideast",
  "bicim": "short",
  "oncelik": 3,
  "yer": "مسقط",
  "ozet": "تحتفل سلطنة عُمان بعيدها الوطني يوم 18 نوفمبر من كل عام.",
  "kaynak": "https://en.wikipedia.org/wiki/National_Day_(Oman)",
  "koken": "takvim"
 },
 {
  "id": "aj-trump-xi-putin-shenzhen-meeting-2026-11-18",
  "baslik": "لقاء محتمل بين ترامب وشي وبوتين على هامش قمة آبيك",
  "gun": -13,
  "bitis": -12,
  "masa": "world",
  "bicim": "article",
  "oncelik": 1,
  "tbc": true,
  "yer": "شنتشن",
  "ozet": "يُتداول موعد 18 و19 نوفمبر لاجتماع ثلاثي محتمل على هامش قمة آبيك في شنتشن. قالت بكين إنها تتواصل مع الأطراف المعنية، وقال الكرملين إن العمل جارٍ على التنسيق. لم يُؤكَّد الاجتماع رسمياً حتى الآن.",
  "kaynak": "https://www.aljazeera.com/news/2026/11/6/what-a-trump-xi-putin-summit-would-mean-and-what-it-wouldnt",
  "isleme": [
   "PKG PROPOSAL",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-f1-las-vegas-gp-2026-11-21",
  "baslik": "جائزة لاس فيغاس الكبرى في الفورمولا 1",
  "gun": -12,
  "bitis": -10,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "لاس فيغاس",
  "ozet": "سباق لاس فيغاس ضمن روزنامة الفورمولا 1 لموسم 2026، ويليه سباقا قطر وأبوظبي. تشير تقارير إلى شكوك حول إقامة سباقي الخليج بسبب الأوضاع في المنطقة.",
  "kaynak": "https://www.crash.net/f1/news/1073119/1/2026-f1-calendar-full-race-schedule-revealed",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-fifa-u17-world-cup-qatar-2026-11-19",
  "baslik": "انطلاق كأس العالم تحت 17 سنة في قطر",
  "gun": -12,
  "bitis": 12,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "yer": "الدوحة",
  "ozet": "تقام البطولة في قطر من 19 نوفمبر إلى 13 ديسمبر 2026 بمشاركة 48 منتخباً. تلعب دور المجموعات وثُمن النهائي في مجمع أسباير، ويقام النهائي على ملعب خليفة الدولي. يلاقي منتخب قطر نظيره المصري في 22 نوفمبر ضمن المجموعة الأولى.",
  "kaynak": "https://qna.org.qa/en/News-Area/News/2026-6/1/fifa-reveals-u-17-world-cup-schedule",
  "isleme": [
   "GFX",
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-med-dialogues-naples-2026-11-19",
  "baslik": "حوارات المتوسط (MED) في نابولي: الدورة الـ12",
  "gun": -12,
  "bitis": -10,
  "masa": "world",
  "bicim": "article",
  "oncelik": 3,
  "yer": "نابولي",
  "ozet": "تنعقد الدورة الثانية عشرة من حوارات المتوسط في القصر الملكي بنابولي من 19 إلى 21 نوفمبر 2026، بتنظيم وزارة الخارجية الإيطالية ومعهد ISPI. تناقش الأمن والاستقرار والصمود الاقتصادي في المتوسط، ومنها الطاقة والممرات التجارية وسلاسل الإمداد.",
  "kaynak": "https://www.esteri.it/en/eventi/med-2026-dialoghi-mediterranei/",
  "isleme": [
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-children-day",
  "baslik": "Universal Children's Day",
  "gun": -11,
  "masa": "society",
  "bicim": "carousel",
  "oncelik": 3,
  "aci": "Gaza children angle, using verified UNICEF data.",
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "koken": "arastirma"
 },
 {
  "id": "aj-cop31-close",
  "baslik": "COP31 closes: the final decision text",
  "gun": -11,
  "masa": "climate",
  "bicim": "video",
  "oncelik": 1,
  "aci": "What was agreed on finance and adaptation versus what slipped. Scorecard for the Türkiye presidency.",
  "kaynak": "https://en.wikipedia.org/wiki/2026_United_Nations_Climate_Change_Conference",
  "koken": "arastirma"
 },
 {
  "id": "aj-eu-uk-summit-brussels-2026-11-20",
  "baslik": "القمة الأوروبية البريطانية الثانية في بروكسل",
  "gun": -11,
  "masa": "world",
  "bicim": "article",
  "oncelik": 2,
  "yer": "بروكسل",
  "ozet": "يستقبل أنطونيو كوستا وأورسولا فون دير لاين رئيس الوزراء البريطاني أندرو بيرنهام. تشمل الملفات الدفاع والطاقة والمناخ والهجرة، ومن المتوقع صدور إعلان مشترك.",
  "kaynak": "https://consilium.europa.eu/en/press/press-releases/2026/10/12/eu-uk-summit-to-take-place-in-brussels-on-20-november",
  "isleme": [
   "PKG"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-marrakech-film-festival-23-2026-11-20",
  "baslik": "المهرجان الدولي للفيلم بمراكش في دورته الـ23",
  "gun": -11,
  "bitis": -3,
  "masa": "maghreb",
  "bicim": "video",
  "oncelik": 2,
  "yer": "مراكش",
  "ozet": "تُقام الدورة الـ23 من المهرجان الدولي للفيلم بمراكش من 20 إلى 28 نوفمبر. تترأس الممثلة الفرنسية ماريون كوتيار لجنة التحكيم، ويفتتح المهرجان فيلم «Mona» للمخرج جيسي آيزنبرغ. تكريمات لجيف غولدبلوم (21 نوفمبر) وجون تورتورو (22 نوفمبر) والفنان المغربي يونس ميغري (25 نوفمبر).",
  "kaynak": "https://fr.le360.ma/culture/fifm-2026-76-films-trois-hommages-et-dix-rencontres-au-programme-de-la-23eme-edition_YKR2YKZHTND4HKBBIR2VO7ZQQY/",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-unsc-lebanon-1701-consultations-2026-11",
  "baslik": "مشاورات مجلس الأمن حول تقرير الأمين العام عن القرار 1701 في لبنان",
  "gun": -11,
  "masa": "mideast",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "نيويورك",
  "ozet": "يتوقع مجلس الأمن عقد مشاورات في نوفمبر حول تقرير الأمين العام بشأن تنفيذ القرار 1701 ووقف الأعمال العدائية بين إسرائيل وحزب الله، بإحاطة من جان بيار لاكروا وجان أرنو. لم يُحدَّد موعد الجلسة بعد.",
  "kaynak": "https://www.securitycouncilreport.org/monthly-forecast/2026-11/",
  "isleme": [
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-unsc-syria-monthly-briefing-2026-11",
  "baslik": "جلسة مجلس الأمن الشهرية بشأن التطورات السياسية والإنسانية في سوريا",
  "gun": -11,
  "masa": "mideast",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "نيويورك",
  "ozet": "تتضمن توقعات مجلس الأمن لشهر نوفمبر جلسة شهرية حول سوريا يقدّم فيها إحاطات كلاوديو كوردون وممثل عن أوتشا وممثل عن المجتمع المدني. لم يُحدَّد يوم الجلسة بعد، وتتولى لاتفيا رئاسة المجلس هذا الشهر.",
  "kaynak": "https://www.securitycouncilreport.org/monthly-forecast/2026-11/",
  "isleme": [
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-carthage-theatre-days-27-2026-11-21",
  "baslik": "أيام قرطاج المسرحية في دورتها الـ27",
  "gun": -10,
  "bitis": -3,
  "masa": "maghreb",
  "bicim": "article",
  "oncelik": 3,
  "yer": "تونس",
  "ozet": "تنطلق الدورة السابعة والعشرون من أيام قرطاج المسرحية في تونس من 21 إلى 28 نوفمبر، بإدارة سليم صنهاجي، بحسب وزارة الشؤون الثقافية التونسية.",
  "kaynak": "https://www.webdo.tn/fr/actualite/culture/le-ministere-de-la-culture-devoile-les-dates-des-grands-rendez-vous-culturels-de-carthage-en-2026/397823/",
  "isleme": [
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-lebanon-independence-day-2026-11-22",
  "baslik": "الذكرى الـ83 لاستقلال لبنان",
  "gun": -9,
  "masa": "mideast",
  "bicim": "short",
  "oncelik": 3,
  "yer": "بيروت",
  "ozet": "يحيي لبنان عيد الاستقلال في 22 نوفمبر، ذكرى استقلاله عن الانتداب الفرنسي عام 1943.",
  "kaynak": "https://en.wikipedia.org/wiki/Independence_Day_(Lebanon)",
  "koken": "takvim"
 },
 {
  "id": "aj-acl-elite-md5-west-2026-11-23",
  "baslik": "الجولة الخامسة من دوري أبطال آسيا للنخبة: المنطقة الغربية",
  "gun": -8,
  "bitis": -7,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "tbc": true,
  "yer": "عدة مدن",
  "ozet": "تُقام الجولة الخامسة من مرحلة الدوري في المنطقة الغربية بين 23 و24 نوفمبر، وفق جدول منشور وصفته الموسوعة بالمتوقع. تضم المنطقة أندية سعودية وإماراتية وقطرية وعراقية، منها الأهلي والنصر والهلال والاتحاد والقادسية والعين والسد.",
  "kaynak": "https://en.wikipedia.org/wiki/2026%E2%80%9327_AFC_Champions_League_Elite",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-opcw-csp31-2026-11-23",
  "baslik": "مؤتمر الدول الأطراف في منظمة حظر الأسلحة الكيميائية",
  "gun": -8,
  "bitis": -4,
  "masa": "mideast",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "لاهاي",
  "ozet": "يُدرج تقويم جيوسياسي انعقاد الدورة الحادية والثلاثين لمؤتمر الدول الأطراف في منظمة حظر الأسلحة الكيميائية في لاهاي من 23 إلى 27 نوفمبر 2026. لم يؤكد موقع المنظمة التواريخ بعد.",
  "kaynak": "https://petersworld.org/geopolitics-calendar/",
  "isleme": [
   "PKG PROPOSAL"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-davis-cup-finals-bologna-2026-11-24",
  "baslik": "نهائيات كأس ديفيس 2026 في بولونيا",
  "gun": -7,
  "bitis": -2,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "بولونيا",
  "ozet": "تستضيف مدينة بولونيا الإيطالية نهائيات كأس ديفيس (الدور الثماني) على ملعب سوبر تنس أرينا. تشارك إيطاليا المضيفة وسبعة منتخبات تأهلت من تصفيات الدور الثاني.",
  "kaynak": "https://en.wikipedia.org/wiki/2026_Davis_Cup",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-ucl-md5",
  "baslik": "Champions League matchday 5",
  "gun": -7,
  "bitis": -6,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "kaynak": "https://www.uefa.com/uefachampionsleague/news/02a8-2174c9e9019d-f909a77bd77a-1000--2026-27-champions-league-all-the-league-phase-fixtures/",
  "koken": "arastirma"
 },
 {
  "id": "aj-vaw-day",
  "baslik": "International Day for the Elimination of Violence against Women",
  "gun": -6,
  "masa": "society",
  "bicim": "video",
  "oncelik": 2,
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "koken": "arastirma"
 },
 {
  "id": "aj-uel-md5-2026-11-26",
  "baslik": "الدوري الأوروبي: الجولة الخامسة من مرحلة الدوري",
  "gun": -5,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "نيون",
  "ozet": "وفق روزنامة الاتحاد الأوروبي لكرة القدم (يويفا) تُلعب الجولة الخامسة من مرحلة الدوري في الدوري الأوروبي يوم 26 نوفمبر، قبل الجولة السادسة في 10 ديسمبر.",
  "kaynak": "https://www.uefa.com/news-media/news/02a0-1f71bdf70a9a-b6067bd647f2-1000--2026-european-football-calendar-dates-for-all-uefa-competitions/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-caf-cl-groups-md1-2026-11-27",
  "baslik": "انطلاق دور المجموعات في دوري أبطال أفريقيا",
  "gun": -4,
  "bitis": -2,
  "masa": "sports",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "القاهرة",
  "ozet": "الجولة الأولى من دور المجموعات بين 27 و29 نوفمبر 2026. الأندية المتأهلة لم تُحسم بعد، وموعد قرعة المجموعات لم يُعلن.",
  "kaynak": "https://en.wikipedia.org/wiki/2026%E2%80%9327_CAF_Champions_League",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-caf-confederation-cup-groups-md1-2026-11-27",
  "baslik": "انطلاق دور المجموعات في كأس الكونفدرالية الأفريقية",
  "gun": -4,
  "bitis": -2,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "القاهرة",
  "ozet": "تنطلق الجولة الأولى من دور المجموعات في كأس الكونفدرالية الأفريقية 2026-27 بين 27 و29 نوفمبر، وتليها الجولة الثانية بين 4 و6 ديسمبر والثالثة بين 18 و20 ديسمبر، وفق روزنامة الاتحاد الأفريقي.",
  "kaynak": "https://africasoccer.com/caf-confederation-cup-group-stage-fixtures-confirmed-for-2026-27-season/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-f1-qatar-gp-2026-11-29",
  "baslik": "جائزة قطر الكبرى في الفورمولا 1",
  "gun": -4,
  "bitis": -2,
  "saat": "16:00",
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "الدوحة",
  "ozet": "يستضيف مضمار لوسيل سباق جائزة قطر الكبرى من 27 إلى 29 نوفمبر، وفق الموقع الرسمي للفورمولا 1. التجارب التأهيلية يوم السبت 28 نوفمبر والسباق يوم الأحد 29 نوفمبر عند 19:00 بتوقيت الدوحة. الجدول قابل للتغيير بحسب الموقع.",
  "kaynak": "https://www.formula1.com/en/latest/article/formula-1-qatar-airways-qatar-grand-prix-2026.3XJyoYSnpJEcuZovstTdcG",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-algeria-local-elections-2026-11-28",
  "baslik": "الانتخابات المحلية في الجزائر",
  "gun": -3,
  "masa": "maghreb",
  "bicim": "article",
  "oncelik": 2,
  "yer": "الجزائر العاصمة",
  "ozet": "يصوّت الجزائريون لانتخاب أعضاء المجالس الشعبية البلدية والولائية، بعد استدعاء الهيئة الناخبة بمرسوم رئاسي وقّعه الرئيس عبد المجيد تبون. تسجّل السلطة الوطنية المستقلة للانتخابات أكثر من 162 ألف مترشح.",
  "kaynak": "https://www.elbilad.net/s@gh4bvdar145511",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-mauritania-independence-day-2026-11-28",
  "baslik": "الذكرى الـ66 لاستقلال موريتانيا",
  "gun": -3,
  "masa": "maghreb",
  "bicim": "short",
  "oncelik": 3,
  "yer": "نواكشوط",
  "ozet": "تحيي موريتانيا عيد الاستقلال في 28 نوفمبر، ذكرى استقلالها عن فرنسا عام 1960.",
  "kaynak": "https://en.wikipedia.org/wiki/Independence_Day_(Mauritania)",
  "koken": "takvim"
 },
 {
  "id": "aj-taiwan-local-elections-2026-11-28",
  "baslik": "الانتخابات المحلية في تايوان",
  "gun": -3,
  "masa": "world",
  "bicim": "short",
  "oncelik": 3,
  "yer": "تايبيه",
  "ozet": "يصوّت التايوانيون يوم 28 نوفمبر لاختيار رؤساء البلديات ومديري المقاطعات والمجالس المحلية في 6 بلديات و16 مقاطعة ومدينة، بولاية مدتها أربع سنوات. تُعد النتائج مؤشراً على ميزان القوى بين الحزبين الرئيسيين.",
  "kaynak": "https://en.wikipedia.org/wiki/2026_Taiwanese_local_elections",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-opec-plus-seven-countries-meeting-2026-11-29",
  "baslik": "اجتماع الدول السبع في أوبك+ لتحديد إنتاج يناير",
  "gun": -2,
  "masa": "economy",
  "bicim": "article",
  "oncelik": 2,
  "yer": "فيينا",
  "ozet": "أعلنت أوبك أن الدول السبع المشاركة (السعودية وروسيا والعراق والكويت وكازاخستان والجزائر وعُمان) أبقت إنتاج ديسمبر عند مستويات سبتمبر 2026. ويُعقد اجتماعها المقبل في 29 نوفمبر 2026.",
  "kaynak": "https://www.opec.org/pr-detail/2033620-1-november-2026.html",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-palestine-solidarity-day",
  "baslik": "International Day of Solidarity with the Palestinian People",
  "gun": -2,
  "masa": "palestine",
  "bicim": "video",
  "oncelik": 2,
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "koken": "arastirma"
 },
 {
  "id": "aj-spain-election",
  "baslik": "الانتخابات العامة في إسبانيا",
  "gun": -2,
  "masa": "world",
  "bicim": "video",
  "oncelik": 2,
  "yer": "مدريد",
  "ozet": "أعلن رئيس الحكومة الإسباني بيدرو سانشيز في 5 أكتوبر انتخابات عامة مبكرة تُجرى يوم 29 نوفمبر 2026 لانتخاب مجلس النواب ومجلس الشيوخ، بعد احتجاجات على أزمة السكن.",
  "kaynak": "https://www.aljazeera.com/amp/news/2026/10/5/spanish-prime-minister-pedro-sanchez-announces-snap-election",
  "isleme": [
   "GFX"
  ],
  "koken": "arastirma"
 },
 {
  "id": "aj-swiss-federal-referendums-2026-11-29",
  "baslik": "الاستفتاءات الفيدرالية في سويسرا",
  "gun": -2,
  "masa": "world",
  "bicim": "short",
  "oncelik": 3,
  "yer": "برن",
  "ozet": "يصوّت السويسريون في 29 نوفمبر 2026 ضمن موعد الاقتراع الفيدرالي الرابع هذا العام. ويرد في تقرير صحفي أن بين المطروحات تعديلاً لقانون المواد الحربية يخفف قيود تصدير السلاح، ولم تُتحقق قائمة المواضيع من مصدر رسمي.",
  "kaynak": "https://en.wikipedia.org/wiki/2026_Swiss_referendums",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-icc-asp-25th-session-the-hague-2026-11-30",
  "baslik": "الدورة الـ25 لجمعية الدول الأطراف في المحكمة الجنائية الدولية",
  "gun": -1,
  "bitis": 6,
  "masa": "world",
  "bicim": "article",
  "oncelik": 3,
  "yer": "لاهاي",
  "ozet": "تعقد جمعية الدول الأطراف دورتها الـ25 في لاهاي من 30 نوفمبر إلى 7 ديسمبر 2026، بعد نقلها من نيويورك. ذكرت المحكمة أن السبب قيود المشاركة، ومنها العقوبات الأمريكية على مسؤولين منتخبين في المحكمة وقيود التأشيرات على بعض الوفود والمنظمات.",
  "kaynak": "https://www.icc-cpi.int/news/twenty-fifth-session-assembly-states-parties-be-held-hague",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-unesco-intangible-heritage-committee-21st-xiamen-2026-11-30",
  "baslik": "اليونسكو: الدورة الـ21 للجنة التراث الثقافي غير المادي",
  "gun": -1,
  "bitis": 4,
  "masa": "society",
  "bicim": "short",
  "oncelik": 3,
  "yer": "شيامن",
  "ozet": "تعقد لجنة الحكومات الدولية لصون التراث الثقافي غير المادي دورتها الحادية والعشرين في شيامن بالصين من 30 نوفمبر إلى 5 ديسمبر 2026. يبحث الاجتماع 4 ملفات لقائمة الصون العاجل و59 ملفاً للقائمة التمثيلية.",
  "kaynak": "https://ich.unesco.org/en/21com",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-turkstat-gdp-q3-2026-12-01",
  "baslik": "أرقام النمو الاقتصادي في تركيا للربع الثالث",
  "gun": 0,
  "masa": "turkey",
  "bicim": "carousel",
  "oncelik": 3,
  "yer": "أنقرة",
  "ozet": "يعلن معهد الإحصاء التركي بيانات الناتج المحلي الإجمالي للربع الثالث من 2026 يوم 1 ديسمبر، وفق جدول الإصدارات الرسمي للمعهد.",
  "kaynak": "https://www.foreks.com/haber/detay/69566f3367ad3132ebdf7774/PICNEWS/tr/tuik-2026-yili-veri-yayin-takvimini-acikladi-01-01-26/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-world-aids-day-2026-12-01",
  "baslik": "اليوم العالمي للإيدز",
  "gun": 0,
  "masa": "society",
  "bicim": "carousel",
  "oncelik": 3,
  "yer": "جنيف",
  "ozet": "يحيي العالم اليوم العالمي للإيدز في 1 ديسمبر وفق قائمة المناسبات الدولية للأمم المتحدة.",
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-caf-awards-2026-lagos-2026-12-02",
  "baslik": "حفل جوائز الكاف 2026 في لاغوس",
  "gun": 1,
  "saat": "18:00",
  "masa": "sports",
  "bicim": "live",
  "oncelik": 2,
  "yer": "لاغوس",
  "ozet": "يقام حفل جوائز الاتحاد الأفريقي لكرة القدم يوم 2 ديسمبر 2026 في المسرح الوطني بلاغوس بنيجيريا، عند السابعة مساءً بالتوقيت المحلي. تشمل الجوائز 18 فئة، بينها أفضل لاعب وأفضل لاعبة في أفريقيا.",
  "kaynak": "https://www.cafonline.com/news/caf-awards-2026-to-take-place-on-wednesday-night-2-december-2026-in-lagos/",
  "isleme": [
   "LIVE",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-uae-national-day-2026-12-02",
  "baslik": "اليوم الوطني الـ55 لدولة الإمارات",
  "gun": 1,
  "masa": "mideast",
  "bicim": "short",
  "oncelik": 3,
  "yer": "أبوظبي",
  "ozet": "تحتفل دولة الإمارات باليوم الوطني في 2 ديسمبر، ذكرى قيام الاتحاد عام 1971.",
  "kaynak": "https://en.wikipedia.org/wiki/National_Day_(United_Arab_Emirates)",
  "koken": "takvim"
 },
 {
  "id": "aj-abu-dhabi-gp-2026-12-03",
  "baslik": "جائزة أبوظبي الكبرى: ختام موسم الفورمولا 1",
  "gun": 2,
  "bitis": 5,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "أبوظبي",
  "ozet": "تحتضن حلبة ياس مارينا في أبوظبي الجولة الختامية من موسم الفورمولا 1 لعام 2026، ضمن عطلة سباق تمتد من 3 إلى 6 ديسمبر.",
  "kaynak": "https://www.abudhabigp.com/ar/w/abu-dhabi-grand-prix-2026-full-throttle-for-f1-season-finale-on-december-3-6",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-disabilities-day-2026-12-03",
  "baslik": "اليوم الدولي للأشخاص ذوي الإعاقة",
  "gun": 2,
  "masa": "society",
  "bicim": "carousel",
  "oncelik": 3,
  "yer": "نيويورك",
  "ozet": "تحيي الأمم المتحدة اليوم الدولي للأشخاص ذوي الإعاقة في 3 ديسمبر وفق قائمة المناسبات الدولية.",
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "koken": "takvim"
 },
 {
  "id": "aj-osce-ministerial-council-lugano-2026-12-03",
  "baslik": "المجلس الوزاري لمنظمة الأمن والتعاون في أوروبا في لوغانو",
  "gun": 2,
  "bitis": 3,
  "masa": "world",
  "bicim": "article",
  "oncelik": 3,
  "yer": "لوغانو",
  "ozet": "تستضيف سويسرا المجلس الوزاري الـ33 للمنظمة يومي 3 و4 ديسمبر 2026 في لوغانو، وهو ختام رئاستها للمنظمة هذا العام. وتشدد برن على أهمية الحوار والدبلوماسية في ظل التوترات الجيوسياسية.",
  "kaynak": "https://www.eda.admin.ch/en/newnsb/r115SfZQ06Kt",
  "koken": "takvim"
 },
 {
  "id": "aj-turkstat-cpi-november-2026-12-03",
  "baslik": "أرقام التضخم في تركيا لشهر نوفمبر",
  "gun": 2,
  "masa": "turkey",
  "bicim": "short",
  "oncelik": 2,
  "yer": "أنقرة",
  "ozet": "يعلن معهد الإحصاء التركي (تويك) مؤشر أسعار المستهلك لشهر نوفمبر 2026 يوم الخميس 3 ديسمبر، وفق تقويم النشر السنوي للمعهد. تسبق الأرقام اجتماع لجنة السياسة النقدية في البنك المركزي المقرر في 10 ديسمبر.",
  "kaynak": "https://www.foreks.com/haber/detay/69566f3367ad3132ebdf7774/PICNEWS/tr/tuik-2026-yili-veri-yayin-takvimini-acikladi-01-01-26/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-womens-ehf-euro-2026-antalya-2026-12-03",
  "baslik": "بطولة أوروبا لكرة اليد للسيدات 2026",
  "gun": 2,
  "bitis": 19,
  "masa": "sports",
  "bicim": "article",
  "oncelik": 3,
  "yer": "أنطاليا",
  "ozet": "تقام البطولة من 3 إلى 20 ديسمبر 2026 في خمس دول، وتستضيف أنطاليا التركية مجموعة تضم المنتخب التركي، وتلعب تركيا مبارياتها في الدور الأول أيام 3 و5 و7 ديسمبر. ويُقام النهائي في كاتوفيتسه البولندية.",
  "kaynak": "https://ehfeuro.eurohandball.com/women/2026/about-ehf-euro/cities-venues/tuerkiye/antalya/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-doha-forum-2026-12-05",
  "baslik": "منتدى الدوحة 2026",
  "gun": 4,
  "bitis": 5,
  "masa": "mideast",
  "bicim": "article",
  "oncelik": 2,
  "yer": "الدوحة",
  "ozet": "أكد الموقع الرسمي لمنتدى الدوحة انعقاده يومي 5 و6 ديسمبر في فندق شيراتون غراند الدوحة، يليه يوم ثالث في 7 ديسمبر لفعاليات الشركاء وورش العمل والأنشطة الثقافية في أنحاء الدوحة.",
  "kaynak": "https://dohaforum.org/about-us/faq",
  "kaynaklar": [
   {
    "ad": "QNA — Doha Forum 2026 theme announced",
    "url": "https://qna.org.qa/en/News-Area/News/2026-1/19/doha-forum-announces-2026-theme-redefining-global-trust"
   },
   {
    "ad": "Doha Forum — official programme",
    "url": "https://dohaforum.org/program"
   }
  ],
  "isleme": [
   "PKG",
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-gambia-presidential-election-2026-12-05",
  "baslik": "الانتخابات الرئاسية في غامبيا",
  "gun": 4,
  "masa": "africa",
  "bicim": "article",
  "oncelik": 3,
  "yer": "بانجول",
  "ozet": "حددت اللجنة الانتخابية المستقلة يوم 5 ديسمبر 2026 موعداً للانتخابات الرئاسية، ضمن روزنامة 2026-2027. وتليها الانتخابات التشريعية في 10 أبريل 2027.",
  "kaynak": "https://thepoint.gm/africa/gambia/headlines/2026-presidential-election-set-for-dec-5-iec-chairman",
  "kaynaklar": [
   {
    "ad": "Reuters (via Internazionale) — Barrow cleared, vote on 5 Dec",
    "url": "https://www.internazionale.it/ultime-notizie-reuters/2026/11/16/gambia-clears-barrow-to-run-for-third-presidential-term-approves-eight-other-candidates"
   },
   {
    "ad": "Africa Center for Strategic Studies — election profile",
    "url": "https://africacenter.org/spotlight/en-elections-2026/gambia/"
   }
  ],
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-eisenkot-government-formation-deadline-2026-12-06",
  "baslik": "انتهاء مهلة آيزنكوت لتشكيل الحكومة الإسرائيلية",
  "gun": 5,
  "masa": "palestine",
  "bicim": "article",
  "oncelik": 2,
  "tbc": true,
  "yer": "القدس",
  "ozet": "كلّف الرئيس هرتسوغ زعيم حزب ياشار غادي آيزنكوت تشكيل الحكومة بمهلة 28 يوماً قابلة للتمديد 14 يوماً. تُقدَّر نهاية المهلة بنحو 6 ديسمبر باحتساب المدة من 8 نوفمبر، والتاريخ غير مؤكد رسمياً.",
  "kaynak": "https://madhyamamonline.com/middle-east/eisenkot-gets-28-days-to-form-israel-government-as-coalition-talks-face-hurdles-1570409",
  "kaynaklar": [
   {
    "ad": "Al Jazeera — Herzog picks Eisenkot to form government",
    "url": "https://www.aljazeera.com/news/2026/11/7/israels-president-picks-eisenkot-over-netanyahu-to-form-next-government"
   },
   {
    "ad": "i24NEWS — Herzog gives Eisenkot the mandate",
    "url": "https://www.i24news.tv/en/news/israel-election-s-2026/artc-the-eyes-of-the-entire-nation-are-upon-you-herzog-gives-eisenkot-mandate-to-form-next-government"
   }
  ],
  "isleme": [
   "GFX",
   "PKG PROPOSAL"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-euro-2028-qualifying-draw-belfast-2026-12-06",
  "baslik": "قرعة التصفيات المؤهلة إلى يورو 2028",
  "gun": 5,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "بلفاست",
  "ozet": "تُقام قرعة مرحلة المجموعات من تصفيات بطولة أوروبا 2028 في بلفاست يوم 6 ديسمبر، وفق روزنامة الاتحاد الأوروبي لكرة القدم (يويفا).",
  "kaynak": "https://www.uefa.com/news-media/news/02a0-1f71bdf70a9a-b6067bd647f2-1000--2026-european-football-calendar-dates-for-all-uefa-competitions/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-guinea-bissau-general-election-2026-12-06",
  "baslik": "الانتخابات الرئاسية والتشريعية في غينيا بيساو",
  "gun": 5,
  "masa": "africa",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "بيساو",
  "ozet": "كان المجلس العسكري قد حدد 6 ديسمبر 2026 موعداً للانتخابات الرئاسية والتشريعية، لكن رئيس الوزراء إيليديو فييرا تي قال في 8 أكتوبر، بحسب رويترز، إنه لا توجد ظروف لإجرائها في الموعد وإنه سيجري تأجيلها. لم يُعلن موعد بديل بعد.",
  "kaynak": "https://www.aljazeera.com/news/2026/1/22/guinea-bissau-sets-election-date-following-last-years-coup",
  "kaynaklar": [
   {
    "ad": "Reuters (via Internazionale) — elections to be delayed, 8 Oct",
    "url": "https://www.internazionale.it/ultime-notizie-reuters/2026/10/08/guinea-bissau-to-delay-elections-following-last-year-s-coup"
   },
   {
    "ad": "Anadolu — Dec 6 date set by decree, 22 Jan",
    "url": "https://www.aa.com.tr/en/africa/guinea-bissau-sets-presidential-legislative-elections-for-dec-6/3807220"
   }
  ],
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-northern-cyprus-legislative-elections-2026-12-06",
  "baslik": "الانتخابات التشريعية والمحلية في شمال قبرص",
  "gun": 5,
  "masa": "turkey",
  "bicim": "article",
  "oncelik": 3,
  "yer": "نيقوسيا",
  "ozet": "حددت السلطات القبرصية التركية يوم 6 ديسمبر موعداً للانتخابات التشريعية، وستُجرى الانتخابات المحلية في اليوم نفسه. تُظهر استطلاعات الرأي تقدم حزب الشعب الجمهوري (CTP) على حزب الاتحاد الوطني (UBP) الذي يقود الحكومة الحالية بزعامة أونال أوستيل.",
  "kaynak": "https://cyprus-mail.com/2026/10/09/december-date-set-for-turkish-cypriot-legislative-elections",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-abu-dhabi-finance-week-5th-2026-12-07",
  "baslik": "أسبوع أبوظبي المالي في دورته الخامسة",
  "gun": 6,
  "bitis": 9,
  "masa": "economy",
  "bicim": "article",
  "oncelik": 3,
  "yer": "أبوظبي",
  "ozet": "تستضيف جزيرة الماريه في أبوظبي الدورة الخامسة من أسبوع أبوظبي المالي من 7 إلى 10 ديسمبر 2026، بتنظيم سوق أبوظبي العالمي. يحمل الأسبوع شعار «مجتمع رأس المال بقوة الشراكات»، ويتناول الأصول الرقمية والترميز والاستثمارات الخاصة والذكاء الاصطناعي والتجارة والطاقة والعقارات والبنية التحتية.",
  "kaynak": "https://www.investwithabudhabi.com/en/news/abu-dhabi-finance-week-2026",
  "isleme": [
   "PKG"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-seb-i-arus-753rd-konya-2026-12-07",
  "baslik": "إحياء ذكرى وفاة مولانا جلال الدين الرومي في قونية",
  "gun": 6,
  "bitis": 16,
  "masa": "turkey",
  "bicim": "video",
  "oncelik": 3,
  "yer": "قونية",
  "ozet": "تقام مراسم شب عروس بمناسبة الذكرى 753 لوفاة مولانا جلال الدين الرومي في قونية من 7 إلى 17 ديسمبر 2026 بقاعة السماع في مركز مولانا الثقافي. تتوفر عروض السماع (الدراويش المولوية) طوال الفترة.",
  "kaynak": "https://sebiarus.ktb.gov.tr/TR-383045/information-about-ticket-sales.html",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-tbmm-2027-budget-debates-2026-12-07",
  "baslik": "مناقشات موازنة 2027 في البرلمان التركي",
  "gun": 6,
  "bitis": 19,
  "masa": "turkey",
  "bicim": "article",
  "oncelik": 3,
  "yer": "أنقرة",
  "ozet": "بحسب توصية هيئة المشاورات في الجمعية العامة للبرلمان التركي، تبدأ مناقشات موازنة 2027 يوم 7 ديسمبر 2026 وتستمر 14 يوماً متواصلة حتى 20 ديسمبر. لم يُحدد بعد موعد التصويت على مواد مشروع القانون.",
  "kaynak": "https://www.foreks.com/haber/detay/6afc6abe95131d72027deddb/AA/tr/tbmm-genel-kurulunda-butce-takvimine-iliskin-danisma-kurulu-onerisi-kabul-edildi-17-11-26/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-assad-fall-second-anniversary-2026-12-08",
  "baslik": "الذكرى الثانية لسقوط نظام بشار الأسد",
  "gun": 7,
  "masa": "mideast",
  "bicim": "video",
  "oncelik": 2,
  "yer": "دمشق",
  "ozet": "يصادف 8 ديسمبر 2026 مرور عامين على سقوط حكومة بشار الأسد في سوريا.",
  "kaynak": "https://petersworld.org/geopolitics-calendar/",
  "isleme": [
   "PKG",
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-fomc-dec-meeting-2026-12-08",
  "baslik": "اجتماع الفيدرالي الأمريكي وقرار الفائدة لشهر ديسمبر",
  "gun": 7,
  "bitis": 8,
  "masa": "economy",
  "bicim": "article",
  "oncelik": 2,
  "yer": "واشنطن",
  "ozet": "يعقد مجلس الاحتياطي الفيدرالي اجتماع لجنة السوق المفتوحة يومي 8 و9 ديسمبر 2026. يصدر قرار الفائدة ويعقد رئيس البنك مؤتمرًا صحفيًا يوم 9 ديسمبر الساعة 14:30 بتوقيت شرق أمريكا. يُنشر محضر الاجتماع في 30 ديسمبر.",
  "kaynak": "https://www.federalreserve.gov/newsevents/2026-december.htm",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-turkey-africa-summit-tripoli-2026-12-08",
  "baslik": "القمة التركية الأفريقية الرابعة في طرابلس",
  "gun": 7,
  "bitis": 8,
  "masa": "turkey",
  "bicim": "article",
  "oncelik": 2,
  "tbc": true,
  "yer": "طرابلس",
  "ozet": "تستضيف ليبيا القمة الرابعة للشراكة التركية الأفريقية، وتفيد تقارير صحفية تركية بأن الرئيس أردوغان يُتوقع أن يزور طرابلس يومي 8 و9 ديسمبر. لم يصدر تأكيد رسمي من أنقرة أو طرابلس بعد.",
  "kaynak": "https://libyaobserver.ly/news/erdogan-expected-visit-tripoli-december",
  "kaynaklar": [
   {
    "ad": "Anadolu — Libya to host 2026 African-Turkish summit",
    "url": "https://aa.com.tr/en/africa/libya-to-host-2026-african-turkish-summit/3485042"
   },
   {
    "ad": "African Union — Africa-Türkiye partnership",
    "url": "https://au.int/fr/partnerships/africa-turkey-partnership"
   },
   {
    "ad": "Daily Sabah — Libya counts down to the summit",
    "url": "https://www.dailysabah.com/politics/diplomacy/libya-counts-down-to-major-africa-turkiye-summit"
   }
  ],
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-ucl-barcelona-man-city-2026-12-08",
  "baslik": "برشلونة ضد مانشستر سيتي في دوري الأبطال",
  "gun": 7,
  "saat": "20:00",
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "yer": "برشلونة",
  "ozet": "مباراة الجولة السادسة من مرحلة الدوري على ملعب كامب نوو يوم 8 ديسمبر. يعود رودري لمواجهة فريقه السابق بقيادة المدرب إنزو ماريسكا.",
  "kaynak": "https://www.si.com/soccer/2026-27-champions-league-dates-kickoff-times-all-league-phase-fixtures",
  "isleme": [
   "PKG"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-ucl-md6",
  "baslik": "Champions League matchday 6",
  "gun": 7,
  "bitis": 8,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "kaynak": "https://www.uefa.com/uefachampionsleague/news/02a8-2174c9e9019d-f909a77bd77a-1000--2026-27-champions-league-all-the-league-phase-fixtures/",
  "koken": "arastirma"
 },
 {
  "id": "aj-un-water-conference-abu-dhabi-2026-12-08",
  "baslik": "مؤتمر الأمم المتحدة للمياه 2026 في أبوظبي",
  "gun": 7,
  "bitis": 9,
  "masa": "climate",
  "bicim": "video",
  "oncelik": 2,
  "yer": "أبوظبي",
  "ozet": "تستضيف الإمارات والسنغال مؤتمر الأمم المتحدة للمياه من 8 إلى 10 ديسمبر 2026، وتُعقد الجلسات في أبوظبي. هو أول مؤتمر أممي معني بالمياه منذ عام 1977 ويُنتظر أن يناقش تسريع العمل على الهدف السادس من أهداف التنمية المستدامة.",
  "kaynak": "https://sdgs.un.org/conferences/water2026",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-fifa-intercontinental-cup-doha-2026-12-09",
  "baslik": "كأس إنتركونتيننتال 2026: المراحل الختامية في قطر",
  "gun": 8,
  "bitis": 15,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "الدوحة",
  "ozet": "تستضيف قطر المباريات الثلاث الأخيرة من كأس إنتركونتيننتال: ديربي الأميركيتين في 9 ديسمبر بين بطل ليبرتادوريس 2026 وتولوكا في الدوحة، ثم كأس التحدي في 12 ديسمبر بحضور صنداونز، والنهائي في 16 ديسمبر بين باريس سان جيرمان وبطل كأس التحدي في الريان.",
  "kaynak": "https://inside.fifa.com/news/qatar-host-final-matches-intercontinental-cup-2026",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-ucl-arsenal-real-madrid-2026-12-09",
  "baslik": "أرسنال ضد ريال مدريد في دوري الأبطال",
  "gun": 8,
  "saat": "20:00",
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "yer": "لندن",
  "ozet": "مواجهة الجولة السادسة على ملعب الإمارات يوم 9 ديسمبر، وهي أول زيارة لفينيسيوس جونيور إلى الملعب، وعودة المدرب جوزيه مورينيو إلى شمال لندن.",
  "kaynak": "https://www.si.com/soccer/2026-27-champions-league-dates-kickoff-times-all-league-phase-fixtures",
  "isleme": [
   "PKG"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-cbrt-dec",
  "baslik": "Central Bank of Türkiye rate decision",
  "gun": 9,
  "masa": "economy",
  "bicim": "carousel",
  "oncelik": 1,
  "aci": "Year-end read on inflation and the policy path. This is the last meeting of the year.",
  "kaynak": "https://www.turkiyetoday.com/business/turkish-central-bank-unveils-2026-monetary-policy-calendar-reaffirms-5-inflation-targ-3212082",
  "koken": "arastirma"
 },
 {
  "id": "aj-human-rights-day",
  "baslik": "Human Rights Day",
  "gun": 9,
  "masa": "world",
  "bicim": "video",
  "oncelik": 2,
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "koken": "arastirma"
 },
 {
  "id": "aj-nobel-peace-prize-ceremony-oslo-2026-12-10",
  "baslik": "حفل تسليم جائزة نوبل للسلام",
  "gun": 9,
  "masa": "world",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "أوسلو",
  "ozet": "يُقام حفل تسليم جائزة نوبل للسلام في أوسلو في العاشر من ديسمبر، ذكرى وفاة ألفريد نوبل، وفق التقليد المعتمد سنوياً. لم يتسنَّ التحقق من البرنامج الرسمي لأسبوع نوبل 2026، ولذلك يبقى الموعد قيد التأكيد.",
  "kaynak": "https://www.nobelprize.org/ceremonies/nobel-week-2026/",
  "isleme": [
   "PKG"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-snb-rate-decision-2026-12-10",
  "baslik": "قرار البنك الوطني السويسري بشأن أسعار الفائدة",
  "gun": 9,
  "saat": "08:30",
  "masa": "economy",
  "bicim": "article",
  "oncelik": 3,
  "yer": "زيورخ",
  "ozet": "يعلن البنك الوطني السويسري قراره بشأن السياسة النقدية يوم الخميس 10 ديسمبر 2026 عند الساعة 09:30 بتوقيت وسط أوروبا (08:30 بتوقيت غرينيتش).",
  "kaynak": "https://www.financecalendar.com/events/category/central-banks-monetary-policy/2026-12/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-carthage-film-days-37-2026-12-12",
  "baslik": "أيام قرطاج السينمائية في دورتها الـ37",
  "gun": 11,
  "bitis": 18,
  "masa": "maghreb",
  "bicim": "video",
  "oncelik": 2,
  "yer": "تونس",
  "ozet": "تنطلق الدورة الـ37 من أيام قرطاج السينمائية في مدينة الثقافة بتونس من 12 إلى 19 ديسمبر. تستضيف الدورة مصر ضيف شرف، وتضع السينما المصرية في قلب البرنامج.",
  "kaynak": "https://www.lapresse.tn/2026/11/06/journees-cinematographiques-de-carthage-le-cinema-egyptien-a-lhonneur/",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-frmf-elections-2026-12-12",
  "baslik": "انتخابات الجامعة الملكية المغربية لكرة القدم",
  "gun": 11,
  "saat": "15:00",
  "masa": "maghreb",
  "bicim": "article",
  "oncelik": 2,
  "yer": "الرباط",
  "ozet": "حددت الجامعة الملكية المغربية لكرة القدم يوم السبت 12 ديسمبر موعداً للجمع العام الانتخابي لاختيار الرئيس وأعضاء المكتب المديري للولاية المقبلة، على أن ينطلق الجمع في الساعة 16:00 بتوقيت المغرب. وحُدد يوم 4 ديسمبر آخر أجل لتقديم الترشيحات، ولم تُعلن أسماء المرشحين بعد.",
  "kaynak": "https://africasoccer.com/frmf-december-12-date-moroccan-football-elections/",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-g20-miami",
  "baslik": "G20 summit in Doral, Florida (planned dates)",
  "gun": 13,
  "bitis": 14,
  "masa": "world",
  "bicim": "article",
  "oncelik": 2,
  "aci": "أكدت وزارة الخزانة الأمريكية انعقاد القمة يومي 14 و15 ديسمبر في منتجع ترامب الوطني في دورال بمدينة ميامي.",
  "kaynak": "https://www.koreatimes.co.kr/world/20260220/us-to-host-g20-summit-at-trump-resort-in-florida-on-dec-14-15-treasury-dept",
  "koken": "arastirma"
 },
 {
  "id": "aj-egypt-imf-final-review-efF-expiry-2026-12-15",
  "baslik": "انتهاء برنامج صندوق النقد مع مصر والمراجعة الأخيرة",
  "gun": 14,
  "masa": "economy",
  "bicim": "article",
  "oncelik": 2,
  "tbc": true,
  "yer": "القاهرة",
  "ozet": "مُدّد برنامج التسهيل الممدد (EFF) لمصر حتى 15 ديسمبر 2026، ويُستهدف إقرار مجلس الصندوق للمراجعة الأخيرة قبل ذلك. تبلغ الشريحة الأخيرة نحو 2.3 مليار دولار. موعد اجتماع المجلس غير محدد بعد.",
  "kaynak": "https://www.thenationalnews.com/news/us/2026/10/29/imf-sets-december-target-to-clear-egypts-last-programme-review/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-turkey-minimum-wage-2027-decision-2026-12",
  "baslik": "تحديد الحد الأدنى للأجور في تركيا لعام 2027",
  "gun": 14,
  "masa": "turkey",
  "bicim": "short",
  "oncelik": 2,
  "tbc": true,
  "yer": "أنقرة",
  "ozet": "أعلنت وزارة العمل والضمان الاجتماعي أن لجنة تحديد الحد الأدنى للأجور، وتضم ممثلين عن الحكومة والعمال وأصحاب العمل، ستجتمع في ديسمبر لتحديد الأجر لعام 2027. لم يُعلن موعد الاجتماع أو إعلان القرار بعد، والتاريخ المدرج تقديري.",
  "kaynak": "https://csgb.gov.tr/diabgm/en/haberler/03112026/",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-unsc-yemen-panel-of-experts-expiry-2026-12-15",
  "baslik": "انتهاء ولاية فريق الخبراء الأممي المعني باليمن",
  "gun": 14,
  "masa": "mideast",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "نيويورك",
  "ozet": "تشير توقعات مجلس الأمن لشهر نوفمبر إلى أن ولاية فريق الخبراء المعني بالعقوبات على اليمن تنتهي في 15 ديسمبر. ولم يتأكد بعد موعد التصويت على التجديد أو صيغة القرار.",
  "kaynak": "https://www.securitycouncilreport.org/monthly-forecast/2026-11/",
  "isleme": [
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-bahrain-national-day-2026-12-16",
  "baslik": "اليوم الوطني لمملكة البحرين",
  "gun": 15,
  "bitis": 16,
  "masa": "mideast",
  "bicim": "short",
  "oncelik": 3,
  "yer": "المنامة",
  "ozet": "تحتفل البحرين باليوم الوطني في 16 ديسمبر، وتُمنح عطلة إضافية في 17 ديسمبر بحسب الجدول الرسمي للعطل لعام 2026.",
  "kaynak": "https://www.officeholidays.com/countries/bahrain/national_day.php",
  "koken": "takvim"
 },
 {
  "id": "aj-boe-rate-decision-2026-12-17",
  "baslik": "قرار بنك إنجلترا بشأن سعر الفائدة لشهر ديسمبر",
  "gun": 16,
  "saat": "12:00",
  "masa": "economy",
  "bicim": "short",
  "oncelik": 3,
  "yer": "لندن",
  "ozet": "تعلن لجنة السياسة النقدية في بنك إنجلترا قرارها يوم الخميس 17 ديسمبر 2026 مع ملخص الاجتماع ومحاضره، دون تقرير للسياسة النقدية في هذا الموعد وفق جدول البنك.",
  "kaynak": "https://www.bankofengland.co.uk/monetary-policy/upcoming-mpc-dates",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-cbe-mpc-rate-decision-2026-12-17",
  "baslik": "قرار البنك المركزي المصري بشأن أسعار الفائدة",
  "gun": 16,
  "masa": "economy",
  "bicim": "short",
  "oncelik": 2,
  "yer": "القاهرة",
  "ozet": "تعقد لجنة السياسة النقدية بالبنك المركزي المصري اجتماعها الثامن والأخير لعام 2026 يوم الخميس 17 ديسمبر، وفق الجدول المعلن للبنك. يأتي القرار بعد اجتماع 29 أكتوبر في ظل تراجع الجنيه أمام الدولار وتباطؤ التضخم.",
  "kaynak": "https://www.egypttelegraph.com/article/208341/بعد-خفض-الفائدة-7-25-،-مواعيد",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-ecb-rate-decision-2026-12-17",
  "baslik": "قرار البنك المركزي الأوروبي بشأن سعر الفائدة لشهر ديسمبر",
  "gun": 16,
  "saat": "13:15",
  "masa": "economy",
  "bicim": "short",
  "oncelik": 3,
  "yer": "فرانكفورت",
  "ozet": "يعلن البنك المركزي الأوروبي قراره بشأن أسعار الفائدة يوم الخميس 17 ديسمبر 2026 عند 14:15 بتوقيت وسط أوروبا، مع مؤتمر صحفي ومشاركة توقعات خبراء البنك.",
  "kaynak": "https://www.financecalendar.com/ecb-rate-decisions/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-european-council-summit-brussels-2026-12-17",
  "baslik": "قمة المجلس الأوروبي في بروكسل",
  "gun": 16,
  "bitis": 17,
  "masa": "world",
  "bicim": "video",
  "oncelik": 2,
  "yer": "بروكسل",
  "ozet": "يعقد قادة الاتحاد الأوروبي اجتماعهم الأخير لهذا العام يومي 17 و18 ديسمبر 2026 في بروكسل، وفق جدول المجلس الأوروبي الرسمي. لم تُنشر بعد جداول الأعمال التفصيلية.",
  "kaynak": "https://www.consilium.europa.eu/en/meetings/future-euco-meetings/",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-tunisia-revolution-youth-day-2026-12-17",
  "baslik": "الذكرى الـ16 لانطلاق الثورة التونسية",
  "gun": 16,
  "masa": "maghreb",
  "bicim": "carousel",
  "oncelik": 3,
  "yer": "تونس",
  "ozet": "تحيي تونس في 17 ديسمبر ذكرى انطلاق الثورة، وهو التاريخ الذي اعتمده الرئيس قيس سعيّد عام 2021 عيداً للثورة والشباب بدل 14 يناير. وتوافق هذه السنة مرور 16 عاماً على إضرام محمد البوعزيزي النار في نفسه عام 2010.",
  "kaynak": "https://www.africanews.com/2021/12/03/tunisia-president-saied-changes-revolution-commemoration-date-to-december-17/",
  "isleme": [
   "GFX",
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-arabic-language-day",
  "baslik": "World Arabic Language Day",
  "gun": 17,
  "masa": "society",
  "bicim": "video",
  "oncelik": 1,
  "aci": "A signature piece for the Arabic desk. Plan it early.",
  "kaynak": "https://www.un.org/en/observances/list-days-weeks",
  "koken": "arastirma"
 },
 {
  "id": "aj-boj-rate-decision-2026-12-18",
  "baslik": "قرار بنك اليابان بشأن أسعار الفائدة",
  "gun": 17,
  "masa": "economy",
  "bicim": "article",
  "oncelik": 3,
  "yer": "طوكيو",
  "ozet": "يعلن بنك اليابان قراره بشأن السياسة النقدية يوم الجمعة 18 ديسمبر 2026، وفق جدول البنوك المركزية لشهر ديسمبر. لم يُحدَّد توقيت الإعلان في المصدر.",
  "kaynak": "https://www.financecalendar.com/events/category/central-banks-monetary-policy/2026-12/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-global-security-technology-summit-riyadh-2026-12-18",
  "baslik": "القمة العالمية للأمن والتقنية في الرياض",
  "gun": 17,
  "bitis": 19,
  "masa": "mideast",
  "bicim": "article",
  "oncelik": 3,
  "yer": "الرياض",
  "ozet": "تستضيف الرياض القمة العالمية للأمن والتقنية من 18 إلى 20 ديسمبر 2026. تنظمها وزارة الداخلية السعودية بالشراكة مع أكاديمية طويق، برعاية ولي العهد الأمير محمد بن سلمان.",
  "kaynak": "https://english.aawsat.com/gulf/5282866-riyadh-host-global-security-and-technology-summit-december-2026",
  "isleme": [
   "PKG"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-international-migrants-day-2026-12-18",
  "baslik": "اليوم الدولي للمهاجرين",
  "gun": 17,
  "masa": "society",
  "bicim": "carousel",
  "oncelik": 3,
  "yer": "نيويورك",
  "ozet": "تحيي الأمم المتحدة في 18 ديسمبر اليوم الدولي للمهاجرين. مناسبة لتقرير عن الهجرة غير النظامية عبر المتوسط ومسارات شمال أفريقيا وتركيا.",
  "kaynak": "https://www.un.org/en/observances/migrants-day",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-qatar-national-day-2026-12-18",
  "baslik": "اليوم الوطني لدولة قطر",
  "gun": 17,
  "masa": "mideast",
  "bicim": "short",
  "oncelik": 3,
  "yer": "الدوحة",
  "ozet": "تحتفل قطر باليوم الوطني في 18 ديسمبر، ذكرى تولي الشيخ جاسم بن محمد آل ثاني الحكم عام 1878. يصادف الموعد يوم جمعة هذا العام، وقد تُمنح عطلة إضافية يوم الأحد.",
  "kaynak": "https://www.officeholidays.com/countries/qatar/national_day.php",
  "koken": "takvim"
 },
 {
  "id": "aj-saudi-super-cup-kuwait-2026-12-19",
  "baslik": "كأس السوبر السعودي في الكويت بمشاركة النصر والأهلي",
  "gun": 18,
  "bitis": 22,
  "masa": "sports",
  "bicim": "short",
  "oncelik": 2,
  "yer": "الكويت",
  "ozet": "تستضيف الكويت للمرة الأولى كأس السوبر السعودي على استاد جابر الأحمد الدولي بمشاركة النصر والأهلي والقادسية والخلود. تقام نصف النهائي يومي 19 و20 ديسمبر (القادسية والأهلي، ثم النصر والخلود) والنهائي في 23 ديسمبر.",
  "kaynak": "https://www.thenationalnews.com/sport/football/2026/09/14/kuwait-to-host-saudi-super-cup-in-december/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-human-solidarity-day-2026-12-20",
  "baslik": "اليوم الدولي للتضامن الإنساني",
  "gun": 19,
  "masa": "society",
  "bicim": "carousel",
  "oncelik": 3,
  "yer": "نيويورك",
  "ozet": "تحيي الأمم المتحدة في 20 ديسمبر اليوم الدولي للتضامن الإنساني، ويهدف إلى تعزيز التضامن العالمي واحترام التنوع وحث الحكومات على الوفاء بالتزاماتها الدولية ودعم جهود مكافحة الفقر وتحقيق أهداف التنمية المستدامة.",
  "kaynak": "https://www.un.org/en/observances/human-solidarity-day",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-aussom-mandate-renewal-unsc-2026-12",
  "baslik": "مجلس الأمن يبحث تجديد تفويض بعثة الاتحاد الأفريقي في الصومال",
  "gun": 21,
  "masa": "africa",
  "bicim": "article",
  "oncelik": 3,
  "tbc": true,
  "yer": "نيويورك",
  "ozet": "ينتهي تفويض بعثة أوصوم وتمويلها الأمريكي في 31 ديسمبر 2026، ويتعين على مجلس الأمن البت في التجديد خلال ديسمبر. ولم يتحدد موعد الجلسة بعد، فيما أبلغت واشنطن الاتحاد الأفريقي في الأول من يوليو بأن تمويلها سينتهي مع التفويض.",
  "kaynak": "https://opiniojuris.org/2026/11/19/who-decides-who-pays-for-the-au-mission-in-somalia-decembers-test-for-resolution-2719/",
  "isleme": [
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-bethlehem-christmas-eve-2026-12-24",
  "baslik": "بيت لحم تحتفل بعيد الميلاد",
  "gun": 23,
  "bitis": 24,
  "masa": "palestine",
  "bicim": "video",
  "oncelik": 2,
  "yer": "بيت لحم",
  "ozet": "تستقبل بيت لحم عشية عيد الميلاد في 24 ديسمبر، بعد أن شهدت العام الماضي أول احتفال بأجواء احتفالية منذ اندلاع الحرب على غزة. برنامج الاحتفالات لعام 2026 لم يُعلن بعد.",
  "kaynak": "https://www.dawn.com/news/1963099",
  "isleme": [
   "PKG",
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-libya-independence-day-2026-12-24",
  "baslik": "ذكرى استقلال ليبيا الـ75",
  "gun": 23,
  "masa": "maghreb",
  "bicim": "short",
  "oncelik": 3,
  "yer": "طرابلس",
  "ozet": "تحيي ليبيا في 24 ديسمبر ذكرى إعلان استقلالها عام 1951، وهي أول دولة عربية وأفريقية تنال استقلالها عبر الأمم المتحدة. مناسبة لتقرير عن المسار السياسي والانقسام المؤسسي الراهن.",
  "kaynak": "https://www.un.org/en/global-issues/libya",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-premier-league-boxing-day-2026-12-26",
  "baslik": "الدوري الإنجليزي: عودة مباريات بوكسينغ داي",
  "gun": 25,
  "saat": "20:00",
  "masa": "sports",
  "bicim": "short",
  "oncelik": 3,
  "yer": "لندن",
  "ozet": "تعود مباريات الدوري الإنجليزي الممتاز إلى يوم 26 ديسمبر بسبع مواجهات، أبرزها نيوكاسل ومانشستر سيتي في الثامنة مساءً بتوقيت بريطانيا، وليفربول أمام هال سيتي. وتُستكمل الجولة يوم 27 ديسمبر بثلاث مباريات.",
  "kaynak": "https://www.insideworldfootball.com/2026/09/11/premier-league-shows-christmas-love-with-return-to-boxing-day-fixtures/",
  "isleme": [
   "GFX"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-south-sudan-general-election-2026-12-22",
  "baslik": "أول انتخابات عامة في جنوب السودان",
  "gun": 72,
  "masa": "africa",
  "bicim": "video",
  "oncelik": 1,
  "yer": "جوبا",
  "ozet": "أعلنت المفوضية الوطنية للانتخابات في جنوب السودان تأجيل الانتخابات العامة من 22 ديسمبر 2026 إلى 11 فبراير 2027، بحسب ما نقلته رويترز في 16 نوفمبر. وهي أول انتخابات عامة في تاريخ البلاد وسبق تأجيلها مرتين.",
  "kaynak": "https://allafrica.com/stories/202607270019.html",
  "kaynaklar": [
   {
    "ad": "Reuters (via TimesLIVE) — postponement to 11 Feb 2027",
    "url": "https://www.timeslive.co.za/news/africa/2026-11-16-south-sudan-delays-election-to-february-2027/"
   },
   {
    "ad": "Anadolu — NEC sets 22 Dec (original date)",
    "url": "https://www.aa.com.tr/en/africa/south-sudan-sets-dec-22-for-long-awaited-general-elections/3974661"
   }
  ],
  "isleme": [
   "PKG",
   "W&T"
  ],
  "koken": "takvim"
 },
 {
  "id": "aj-palestine-legislative-elections-2026-11-28",
  "baslik": "الانتخابات التشريعية الفلسطينية (مؤجلة)",
  "gun": 284,
  "masa": "palestine",
  "bicim": "live",
  "oncelik": 2,
  "tbc": true,
  "yer": "رام الله",
  "ozet": "أبلغ نائب الرئيس الفلسطيني حسين الشيخ فرنسا في رسالة بتاريخ 8 أكتوبر بتأجيل الانتخابات التشريعية المقررة في 28 نوفمبر 2026، بسبب تدهور الأوضاع وعوائق في القدس الشرقية وغزة. وأفادت تقارير بأن مرسوماً رئاسياً صدر في 10 أكتوبر حدد 11 سبتمبر 2027 موعداً جديداً لإجراء الانتخابات التشريعية والرئاسية معاً، ولم يتأكد ذلك من مصدر رسمي.",
  "kaynak": "https://www.timesofisrael.com/liveblog_entry/palestinian-authority-confirms-it-is-postponing-first-legislative-elections-in-20-years/",
  "isleme": [
   "PKG",
   "GFX"
  ],
  "koken": "takvim"
 }
];

/* Demo: örnek kayıtların günleri bugüne göre (1 Aralık 2026 farkıyla tutuluyor). */
export const ornekAjanda = (B: string): AjandaKaydi[] =>
  ORNEK_AJANDA.map(({ gun, bitis, ...x }) => ({
    ...x,
    tarih: gunEkle(B, gun),
    bitis: bitis === undefined ? undefined : gunEkle(B, bitis),
    durum: "idea",
    olusturma: `${gunEkle(B, Math.min(gun, 0) - 7)}T09:00:00.000Z`,
    guncelleme: `${gunEkle(B, Math.min(gun, 0) - 7)}T09:00:00.000Z`,
  }));
