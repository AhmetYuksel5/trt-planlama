import type { Metin } from "./dil";

/*
 * Son güncellemeler (kullanıcı: güncelleme gelince her sabah "son güncellemeler" diye tek satırlık,
 * 6-7 kelimelik maddeler görünsün; yalnız önemliler ve orta önemdekiler, minör düzeltmeler yok).
 * Liste elle tutulur: kullanıcının fark edeceği her iş gönderilirken buraya bir satır eklenir
 * (CLAUDE.md › Her işte geçerli). Hata düzeltmesi, test, belge, görünüm rötuşu girmez.
 * `kime`: "herkes" ya da yalnız muhabirler ("muhabir") ya da muhabir dışındakiler ("planlama").
 * Yeni satır en üste; tarih işin gönderildiği gün (İstanbul).
 */
export interface Guncelleme {
  tarih: string;
  kime: "herkes" | "planlama" | "muhabir";
  metin: Metin;
}

const g = (tarih: string, kime: Guncelleme["kime"], tr: string, ar: string, en: string): Guncelleme => ({ tarih, kime, metin: { tr, ar, en } });

export const GUNCELLEMELER: Guncelleme[] = [
  g("2027-01-01", "planlama", "Dünya masası telefonda tam ekran ve akıcı", "مكتب العالم على الهاتف بملء الشاشة وأكثر سلاسة", "World desk is full-screen and smoother on phones"),
  g("2026-12-31", "herkes", "Plandan kaldırılan öneri muhabire sebebiyle bildiriliyor", "يُبلَّغ المراسل بالمقترح المحذوف من الخطة مع السبب", "Reporters are told why a proposal was removed"),
  g("2026-12-31", "planlama", "Görev mailinde eksik adres aynı ekrandan ekleniyor", "إضافة بريد المراسل الناقص من شاشة التكليف نفسها", "Add a reporter's missing address while assigning"),
  g("2026-12-31", "planlama", "Kabul edilen her saha paketi ayrı iş, ayrı mail", "كل تقرير ميداني مقبول مهمة مستقلة وإيميل مستقل", "Each accepted field package is its own assignment"),
  g("2026-12-31", "planlama", "Saha görevinin paketleri tek tek kabul edilebiliyor", "يمكن قبول تقارير المهمة الميدانية كل على حدة", "Field assignment packages can be accepted individually"),
  g("2026-12-31", "herkes", "Plan çıktılarında her sayfanın altında numara var", "رقم الصفحة أسفل كل صفحة في مطبوعات الخطط", "Printed plans show page numbers at bottom"),
  g("2026-12-31", "herkes", "Saha görevinde her pakete masa ve tür seçiliyor", "اختيار القسم ونوع التقرير لكل تقرير في المهمة الميدانية", "Choose desk and format per field package"),
  g("2026-12-31", "planlama", "Çağrı postası muhabirin kurumsal ve kişisel adresine gidiyor", "رسالة طلب المقترحات تصل إلى البريد المؤسسي والشخصي للمراسل", "Calls reach reporters' work and personal addresses"),
  g("2026-12-31", "planlama", "Haftaya gelen öneriler haber, ekonomi, program kutucuklarında", "مقترحات الأسبوع موزعة على الأخبار والاقتصاد والبرامج", "Weekly proposals grouped by news, economy, programs"),
  g("2026-12-31", "planlama", "Haftalıkta kendiliğinden gelen gelişme artık düzenlenebiliyor", "التطور الوارد تلقائيًا في الأسبوعية صار قابلًا للتعديل", "Auto-filled weekly developments can now be edited"),
  g("2026-12-31", "planlama", "Muhabirin şehri her yerde elle değiştirilebiliyor", "يمكن تغيير مدينة المراسل يدويًا في كل مكان", "Change a reporter's city by hand anywhere"),
  g("2026-12-31", "planlama", "Görevlendirilen program paketleri de haftalıkta gününde", "تقارير البرامج المكلَّف بها تظهر أيضًا في يومها بالأسبوعية", "Assigned Programs packages also show in weekly days"),
  g("2026-12-31", "planlama", "Rotadan ayarladığınız personel aynı gün başa dönmüyor", "اختياراتكم من جدول المناوبات تبقى محفوظة طوال اليوم", "Your rota staff choices stay saved that day"),
  g("2026-12-30", "planlama", "Haftalıkta Ekonomi ve Spor başlığına gelişme, muhabir", "إضافة تطور ومراسل تحت الاقتصاد والرياضة في الأسبوعية", "Add developments and reporters under weekly Economy, Sports"),
  g("2026-12-30", "planlama", "Görevlendirilen Ekonomi ve Spor paketleri haftalıkta gününde", "تقارير الاقتصاد والرياضة المكلَّف بها تظهر في يومها بالخطة الأسبوعية", "Assigned Economy and Sports packages show in weekly days"),
  g("2026-12-30", "herkes", "Plana eklenen muhabire yalnız gelişmesinin metni gidiyor", "المراسل المضاف إلى الخطة يصله نص تطوره فقط", "Reporters added to a plan get only their development"),
  g("2026-12-30", "planlama", "İç muhabirler plan çıktılarını kendi menüsünden okuyor", "المراسلون الداخليون يقرؤون الخطط من قائمتهم", "In-house reporters read plan outputs from their menu"),
  g("2026-12-30", "planlama", "Plan listelerinde biten ay ve yıl katlanıyor", "في قوائم الخطط تُطوى الأشهر والسنوات المنتهية", "Past months and years fold in plan lists"),
  g("2026-12-30", "planlama", "Belgede de muhabir, ekip, canlı gelişmeye bağlanıyor", "في المستند أيضًا يُربط المراسل والفريق والبث بالتطور", "Link reporters, teams and live in document view"),
  g("2026-12-30", "planlama", "Biten pakete basınca doğrudan sayfası açılıyor", "الضغط على التقرير المنجز يفتح صفحته مباشرة", "Finished packages open straight to their page"),
  g("2026-12-30", "planlama", "Üretimdeki pakete yapılmadı ya da ertelendi denebiliyor", "يمكن تعليم تقرير قيد الإنتاج: لم يُنجز أو أُجِّل", "Mark packages in production not done or postponed"),
  g("2026-12-29", "planlama", "Dünya masası haberin yerini okuyor, yanlışı düzeltiyorsunuz", "مكتب العالم يقرأ مكان الخبر، ويمكنكم تصحيح الخطأ", "World desk reads news places; you can fix them"),
  g("2026-12-29", "planlama", "WhatsApp videoları hatlarda ve Dünya masasında oynuyor", "فيديوهات واتساب تُشغَّل في الخطوط ومكتب العالم", "WhatsApp videos play in lines and World desk"),
  g("2026-12-29", "planlama", "Weekly'de aylık olayın ayrıntısı açılıyor, seçerek aktarılıyor", "تفاصيل الحدث الشهري في Weekly مع اختيار ما يُنقل", "Monthly event details in Weekly, choose what to carry"),
  g("2026-12-29", "planlama", "Onaylı planda muhabire yazılan not hemen gidiyor", "ملاحظة المراسل في الخطة المعتمدة تصله فورًا", "Notes to reporters on approved plans go out instantly"),
  g("2026-12-28", "planlama", "Asistan tercihlerinizi hatırlıyor, internette kaynak göstererek arıyor", "المساعد يتذكر تفضيلاتك ويبحث في الإنترنت مع ذكر المصادر", "Assistant remembers preferences, searches the web with sources"),
  g("2026-12-28", "planlama", "Gelişme ve pakette kalın, kırmızı, sarı fosforlu yazı", "نص غامق وأحمر وتظليل أصفر في التطور والتقرير", "Bold, red and yellow highlight in plan boxes"),
  g("2026-12-27", "planlama", "Asistan planı inceliyor, geçmişte arıyor, daha derin düşünüyor", "المساعد يراجع الخطة ويبحث في الأرشيف ويفكر بعمق", "Assistant reviews plans, searches history, thinks deeper"),
  g("2026-12-27", "planlama", "Stok mailindeki tablodan paket düzeltiliyor, metin biçimleniyor", "جدول بريد المخزون يعدّل التقرير نفسه، مع تنسيق النص", "Edit packages from the stock email table, format text"),
  g("2026-12-27", "planlama", "Planda muhabir, Teams, canlı sürüklenip gelişmeye bağlanıyor", "في الخطة يُسحب المراسل والفريق والبث لربطها بالتطور", "Drag reporters, teams and live onto a development"),
  g("2026-12-27", "planlama", "Asistan muhabir hatlarını okuyor ve analiz ediyor", "المساعد يقرأ خطوط المراسلين ويحللها", "Assistant reads and analyzes correspondent lines"),
  g("2026-12-27", "planlama", "Dünya masası sokak haritasında, muhabir hatlarının haberleriyle", "مكتب العالم على خريطة الشوارع مع أخبار خطوط المراسلين", "World desk on a street map, with correspondent lines"),
  g("2026-12-27", "planlama", "Weekly'nin gün gün formları artık Next Day'le aynı", "نماذج أيام Weekly صارت مطابقة لنماذج Next Day", "Weekly day forms now match Next Day"),
  g("2026-12-26", "planlama", "Aylık plandaki olaylar yıllık planda da görünüyor", "أحداث الخطة الشهرية تظهر أيضًا في السنوية", "Monthly plan events now also appear in annual"),
  g("2026-12-25", "planlama", "TBC kutusu artık paketin kesin olmadığını gösteriyor", "مربع TBC يعني الآن أن التقرير غير مؤكد", "TBC box now means the package is unconfirmed"),
  g("2026-12-24", "planlama", "Muhabir hatları artık haber sitesi gibi, ülkeye göre", "خطوط المراسلين صارت كموقع إخباري مبوّب حسب الدولة", "Correspondent lines now read like a news site"),
  g("2026-12-24", "planlama", "Şart karşılanınca stok işi kabul, görev postası hazır", "عند تحقق الشرط يُقبل التقرير ويُفتح بريد التكليف", "Condition met: stock item accepted, assignment email ready"),
  g("2026-12-24", "planlama", "Özel yayının paketleri Weekly'de gününde, saat sırasıyla", "تقارير التغطية الخاصة في Weekly بيومها وبترتيب الساعة", "Special coverage packages in Weekly by day and time"),
  g("2026-12-24", "planlama", "Stok teklif tablosunda yalnız görevlendirilmemiş yeni teklifler", "جدول مقترحات المخزون يعرض المقترحات غير المكلَّفة فقط", "Stock proposals table shows only unassigned proposals"),
  g("2026-12-24", "planlama", "Weekly'de kabul ve ret yalnız paket önerilerinde", "القبول والرفض في Weekly لمقترحات التقارير فقط", "Accept and reject in Weekly only for package proposals"),
  g("2026-12-24", "herkes", "Video kapakları yenilendi: kod, yer, muhabir, süre", "أغلفة جديدة للفيديوهات: الرمز والمكان والمراسل والمدة", "New video covers: code, place, reporter, duration"),
  g("2026-12-24", "planlama", "Haftalıktan önceki Feature, Ekonomi, Program, Spor Next Day'de", "الفيتشر والاقتصاد والبرامج والرياضة قبل الأسبوعية في Next Day", "Feature, Economy, Programme, Sport before weekly in Next Day"),
  g("2026-12-24", "planlama", "Planda olmayan görevli paketler Next Day'de görünüyor, ekleniyor", "التقارير المكلَّفة خارج الخطة تظهر في Next Day وتُضاف", "Assigned packages missing from plans now show in Next Day"),
  g("2026-12-24", "planlama", "Yapay zeka metinleri daha sade, kalıp sözlerden uzak", "نصوص الذكاء الاصطناعي أبسط وبلا عبارات جاهزة", "AI texts are plainer, without stock phrases"),
  g("2026-12-23", "planlama", "Weekly'de onaylanan paketin postası toplantıdan önce gönderilebiliyor", "يمكن إرسال بريد تقرير Weekly المقبول قبل الاجتماع", "Email approved Weekly packages before the meeting"),
  g("2026-12-23", "planlama", "Aylık planda ekip seçimi özel yayındaki gibi", "اختيار الفريق في الخطة الشهرية كما في التغطية الخاصة", "Monthly plan team picker now matches special coverage"),
  g("2026-12-23", "planlama", "Weekly'nin gün gün kısmı Next Day düzeninde", "الأجندة اليومية في Weekly بترتيب Next Day", "Weekly day-by-day now uses Next Day layout"),
  g("2026-12-22", "herkes", "Talimatlar tek sayfada; yaptığınız işi talimata bağlayın", "التوجيهات في صفحة واحدة؛ اربطوا عملكم بالتوجيه", "Instructions on one page; link your work to them"),
  g("2026-12-22", "planlama", "Ekonomi, Spor ve Programlar görev postası stok şablonuyla", "بريد تكليف الاقتصاد والرياضة والبرامج بقالب المخزون", "Economy, Sport, Programmes assignments use the stock template"),
  g("2026-12-22", "planlama", "Asistan görev postasını anlattığınız gibi yazıp istediğinize gönderiyor", "المساعد يكتب بريد التكليف كما تصفونه ولمن تختارون", "Assistant writes assignment emails your way, to anyone"),
  g("2026-12-22", "planlama", "Ekonomi görev postaları hep Ekonomi CC'siyle gidiyor", "كل بريد تكليف للاقتصاد يحمل نسخة قسم الاقتصاد", "Economy assignment emails always copy the Economy desk"),
  g("2026-12-22", "planlama", "Özel yayın nafizesinde muhabir ve sunucu seçimi ekipteki gibi", "اختيار مراسلي النافذة ومذيعيها في التغطية الخاصة كما في الفريق", "Special coverage reporters and presenters picked like the team"),
  g("2026-12-22", "planlama", "Özel yayında yayınlanan içerikler ayrı, yeşil bölümde", "المحتوى المبثوث في التغطية الخاصة في قسم أخضر مستقل", "Aired special coverage content in its own green section"),
  g("2026-12-22", "planlama", "WhatsApp, Muhabir takipleri'nde Muhabir hatları sekmesine taşındı", "نُقل واتساب إلى تبويب خطوط المراسلين في المتابعات", "WhatsApp moved to Correspondent lines tab in follow-ups"),
  g("2026-12-22", "planlama", "Muhabir hatlarında son gelişme kartı ve zaman çizgisi", "بطاقة آخر التطورات وخط زمني في خطوط المراسلين", "Latest card and timeline in correspondent lines"),
  g("2026-12-22", "herkes", "Çok videolu bağlantıda haber paketi kendiliğinden açılıyor", "في الرابط متعدد الفيديوهات يُفتح التقرير تلقائياً", "Multi-video links open the news package"),
  g("2026-12-22", "herkes", "Yazışmaya atılan video linki pakete video olur", "رابط الفيديو في المراسلة يصبح فيديو التقرير", "Video link posted in the thread becomes the video"),
  g("2026-12-22", "planlama", "Slug, postadaki video bağlantısından pakete yazılıyor", "يُكتب السلاغ في التقرير من رابط الفيديو في البريد", "Slug matched to package by video link in mail"),
  g("2026-12-21", "planlama", "Postadan video önce gönderen, sonra konuyla eşleşiyor", "فيديو البريد يُطابَق بالمرسِل ثم بالموضوع", "Mail video matched by sender, then subject"),
  g("2026-12-21", "planlama", "Muhabirlere hazır BCC'li duyuru e-postası şablonu", "قالب بريد إعلان جاهز لكل المراسلين", "Ready announcement email to all correspondents"),
  g("2026-12-21", "planlama", "WhatsApp grupları konu hatlarında gelişme kartı olarak", "مجموعات واتساب في خطوط موضوعية كبطاقات تطورات", "WhatsApp groups as topic lines with update cards"),
  g("2026-12-21", "planlama", "Yönetici talimatı bildirimden açılıyor, onayla kapanıyor", "توجيه المدير يُفتح من الإشعار ويُغلق بالموافقة", "Manager instructions open from alerts, close on approval"),
  g("2026-12-21", "planlama", "Yönetici takvimi aylık ve yıllık plandan besleniyor", "تقويم المدير يُبنى من الخطتين الشهرية والسنوية", "Manager calendar built from monthly and annual plans"),
  g("2026-12-21", "planlama", "Yıllık plan ve plan sorumlusu eklendi", "إضافة الخطة السنوية ومسؤول الخطة", "Annual plan and plan owner added"),
  g("2026-12-21", "planlama", "Canlı yayınlar sürüklenerek öncelik sırasına konuyor", "ترتيب البث المباشر حسب الأولوية بالسحب والإفلات", "Live broadcasts reordered by priority via drag"),
  g("2026-12-21", "planlama", "Özel yayın ve stokta slug, video postadan alınıyor", "يؤخذ السلاغ والفيديو من البريد للمخزون والتغطية الخاصة", "Slug and video from mail for stock and specials"),
  g("2026-12-21", "planlama", "Muhabire görev verirken masa da seçiliyor", "يُختار القسم أيضاً عند تكليف المراسل", "Choose the desk when assigning a reporter"),
  g("2026-12-21", "planlama", "Yayınlanmış haberin açıklaması da postadan alınıyor", "يُؤخذ وصف التقرير المنشور أيضاً من البريد", "Published package descriptions can come from mail"),
  g("2026-12-21", "planlama", "Weekly kaleminin notu Next Day gelişmesinde görünüyor", "ملاحظة بند الأسبوعية تظهر في تطوّر Next Day", "Weekly item notes now show in Next Day"),
  g("2026-12-21", "planlama", "Aylık olayda kesin olmayan günlere DATE TBC", "DATE TBC للأيام غير المؤكدة في الخطة الشهرية", "DATE TBC for uncertain days in monthly events"),
  g("2026-12-21", "planlama", "Weekly aylık planla farklı kalemi gösteriyor, uyguluyor", "Weekly يبيّن ما يختلف عن الخطة الشهرية ويطبّقه", "Weekly flags and applies monthly plan differences"),
  g("2026-12-21", "planlama", "Planlama takvimi yöneticinin menüsünde yeniden", "تقويم التخطيط في قائمة المدير مجدداً", "Planning calendar back in the manager menu"),
  g("2026-12-21", "planlama", "Ekonomi, Programlar, Spor yeniden menüde, Masalar grubunda", "الاقتصاد والبرامج والرياضة في القائمة مجدداً", "Economy, Programmes, Sports back in the menu"),
  g("2026-12-21", "planlama", "Teslimi bu hafta olan masa önerisi Next Day'de", "مقترح القسم المستحق هذا الأسبوع في Next Day", "Desk proposals due this week go to Next Day"),
  g("2026-12-21", "planlama", "Spor görev postası stok şablonuyla, birim görüşüyle", "بريد تكليف الرياضة بقالب المخزون ورأي القسم", "Sports assignment mail uses stock template, unit view"),
  g("2026-12-21", "herkes", "SwissTransfer ile gelen videolar uygulamada oynuyor", "فيديوهات SwissTransfer تُشغَّل داخل التطبيق", "SwissTransfer videos now play in the app"),
  g("2026-12-21", "planlama", "Yöneticiye özel Haber masası, sayfalar tek görünümde", "قسم أخبار خاص بالمدير وصفحات بمظهر واحد", "Manager's news desk; pages share one look"),
  g("2026-12-21", "planlama", "Ekip'ten her muhabirin performansına tek dokunuşla", "من الفريق إلى أداء كل مراسل بلمسة واحدة", "From Team to each reporter's performance in one tap"),
  g("2026-12-21", "planlama", "Geçmiş postalardan aşamalar tek düğmeyle işleniyor", "معالجة المراحل من الرسائل السابقة بزر واحد", "Past emails' stages processed with one button"),
  g("2026-12-20", "planlama", "Üretim aşamaları görev yazışmasından kendiliğinden ilerliyor", "مراحل الإنتاج تتقدم تلقائياً من مراسلات التكليف", "Production stages advance from assignment mail"),
  g("2026-12-20", "planlama", "Düzenle penceresinde mukaddime ve slug postadan", "المقدمة والاسم المرجعي من البريد في نافذة التعديل", "Intro and slug from mail in Edit"),
  g("2026-12-20", "planlama", "Menüler sadeleşti, admin maddeleri ayrı grupta", "تبسّطت القوائم، وبنود المسؤول في مجموعة مستقلة", "Menus simplified; admin items in their own group"),
  g("2026-12-20", "planlama", "Weekly'nin ön inceleme adımı tamamen kaldırıldı", "أُزيلت خطوة المراجعة المسبقة من الخطة الأسبوعية", "Weekly pre-review step removed entirely"),
  g("2026-12-19", "planlama", "Yöneticilerin sayfası yeni Yönetim salonu oldu", "صفحة المديرين أصبحت قاعة الإدارة الجديدة", "Managers' page is now the Executive suite"),
  g("2026-12-19", "herkes", "Videolar'da en yeni video artık en üstte", "في الفيديوهات يظهر الأحدث الآن في الأعلى", "Newest videos now appear at the top"),
  g("2026-12-19", "planlama", "Kullanım panosu ve ısı katmanı yöneticiye açıldı", "لوحة الاستخدام وطبقة الحرارة متاحتان للمدير", "Usage dashboard and heat layer for administrators"),
  g("2026-12-19", "planlama", "In-house paketler planda INHOUSE olarak ekleniyor", "تُضاف تقارير In-house إلى الخطة بعلامة INHOUSE", "In-house packages are added to plans as INHOUSE"),
  g("2026-12-19", "planlama", "Yanlış pakete düşen video kaldırılıp taşınabiliyor", "يمكن إزالة الفيديو من التقرير الخطأ ونقله", "Videos in the wrong package can be removed or moved"),
  g("2026-12-18", "herkes", "Video kapaklarında artık yapım bilgileri görünüyor", "تظهر الآن معلومات الإنتاج على أغلفة الفيديو", "Video covers now show production details"),
  g("2026-12-18", "planlama", "Paket görevi artık diğer personele de verilebiliyor", "يمكن الآن إسناد التقرير إلى موظفين آخرين أيضًا", "Package tasks can now go to other staff too"),
  g("2026-12-18", "herkes", "Uygulama daha hızlı açılıyor, sayfalar ihtiyaçta yükleniyor", "التطبيق يفتح أسرع، والصفحات تُحمَّل عند الحاجة", "The app opens faster; pages load on demand"),
  g("2026-12-18", "planlama", "Görev postasında masa değişince CC de değişiyor", "عند تغيير القسم في بريد التكليف تتغير النسخة أيضًا", "Changing desk in assignment mail updates its CC"),
  g("2026-12-18", "herkes", "Sabahları son güncellemeler köşede kısaca görünüyor", "تظهر آخر التحديثات صباحًا باختصار في الزاوية", "Latest updates now appear briefly each morning"),
  g("2026-12-18", "planlama", "Haftalık öneri raporu sadeleşti, tablolar telefonda düzgün", "تقرير المقترحات الأسبوعي أبسط، والجداول واضحة على الهاتف", "Weekly proposal report simplified, tables fit phones"),
  g("2026-12-18", "planlama", "Planlamacının girdiği öneri artık Planlama önerisi sayılıyor", "المقترح الذي يدخله المخطط يُحسب الآن مقترحًا من التخطيط", "Proposals entered by planners now count as Planning's"),
  g("2026-12-18", "planlama", "Plan kartlarında Paylaş: WhatsApp, posta, PDF, metin", "مشاركة بطاقات الخطة: واتساب، بريد، PDF، نص", "Share plan cards via WhatsApp, email, PDF, text"),
  g("2026-12-18", "planlama", "Next Day ve Weekly'ye AP tasarım görünümü eklendi", "إضافة عرض بتصميم AP إلى Next Day والخطة الأسبوعية", "AP-style view added to Next Day and Weekly"),
  g("2026-12-18", "herkes", "Gelişmedeki paket görevleri artık muhabire görev düşüyor", "مهام التقارير داخل التطورات تصل الآن إلى المراسل", "Packages inside developments now reach the reporter as tasks"),
  g("2026-12-17", "muhabir", "Videolarım: kendi paketlerinizin videolarını izleyebilirsiniz", "فيديوهاتي: يمكنكم مشاهدة فيديوهات تقاريركم", "My videos: watch your own packages' videos"),
  g("2026-12-17", "herkes", "Saha paketleri tek tek düzeltilip güncelleme istenebiliyor", "يمكن تصحيح تقارير المهمة الميدانية وطلب تحديثها واحدًا واحدًا", "Field packages can be edited and updated one by one"),
  g("2026-12-17", "planlama", "Dünya masası: olay türleri, yaklaşanlar ve ülke kartı", "طاولة العالم: أنواع الأحداث والقادمة وبطاقة الدولة", "World desk: event types, upcoming and country card"),
  g("2026-12-17", "planlama", "Toplantı sahnesi bütün gündemi harita üstünde sunuyor", "مشهد الاجتماع يعرض الأجندة كاملة على الخريطة", "Meeting scene presents the whole agenda on the map"),
  g("2026-12-16", "planlama", "Serbest belgede satır tek tuşla kayda dönüşüyor", "في المستند الحر يتحول السطر إلى سجل بزر واحد", "Free document lines become records with one click"),
  g("2026-12-16", "planlama", "Rota yalnız basınca çekiliyor, eşleştirmeler hatırlanıyor", "يُسحب الجدول عند الطلب فقط، وتُحفظ المطابقات", "Rota pulled on demand, matches are remembered"),
  g("2026-12-16", "herkes", "MXF videoları artık tarayıcıda önizlenebiliyor", "يمكن الآن معاينة فيديوهات MXF في المتصفح", "MXF videos now preview in the browser"),
];

const ANAHTAR = "trt-planlama-guncelleme-gorulen";
const EN_COK = 7;

const okunan = (): string => {
  try {
    return localStorage.getItem(ANAHTAR) ?? "";
  } catch {
    return "";
  }
};

/*
 * Bugün gösterilecekler: dünden ve öncesinden, kişinin görmediği, ona uyan satırlar (o gün yapılanlar
 * ertesi sabah çıkar). Hiç görmemiş kişiye yalnız son günün satırları; en çok yedi satır.
 */
export const gosterilecekGuncellemeler = (bugun: string, muhabir: boolean, son = okunan()): Guncelleme[] => {
  const uyan = GUNCELLEMELER.filter((x) => x.tarih < bugun && (x.kime === "herkes" || (x.kime === "muhabir") === muhabir));
  if (son >= bugun || !uyan.length) return [];
  const sinir = son || uyan.reduce((a, x) => (x.tarih > a ? x.tarih : a), "");
  return uyan.filter((x) => (son ? x.tarih > son : x.tarih === sinir)).slice(0, EN_COK);
};

/** Kişi kutuyu kapattı: bugüne kadarkiler görüldü. */
export const guncellemeleriGordum = (bugun: string) => {
  try {
    localStorage.setItem(ANAHTAR, bugun);
  } catch {
    /* tarayıcı saklamıyor: kutu bu oturumda kapalı kalır */
  }
};
