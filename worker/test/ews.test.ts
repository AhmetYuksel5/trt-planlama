import assert from "node:assert/strict";
import { test } from "node:test";
import { baslikliHtml, mesajKimligiGecerli, findItemIstegi, getItemIstegi, createItemIstegi, findItemCoz, getItemCoz, grubaUygun, yeniMetin, faultMetni, httpCerceveCoz, postalariCek, postalariCekOtomatik, postaGonderOtomatik, ekIndirOtomatik, ekListesiCoz, ekIcerikCoz, imidBulIstegi, staffingAramaIstegi, okunmamisIstegi, okunmamisCoz, yanitIstegi, metinHtml, htmlMetin, satirYonu, type Soket, type EwsAyar } from "../src/ews.ts";

/*
 * EWS istemcisinin saf parçaları (SOAP kurucu/çözücü, gövde temizleme, HTTP
 * çerçeve çözme) ve sahte soketle NTLM el sıkışması + çekme sırası. Ağ yok.
 */

const GERCEK_TYPE2 = "TlRMTVNTUAACAAAABgAGADgAAAAFgokCHgJCAGTJSh4AAAAAAAAAAKwArAA+AAAACgB8TwAAAA9UAFIAVAACAAYAVABSAFQAAQAWAFQAUgBUAFMAMAA2AEUAWABDAEgAMwAEABwAaQBuAHQALgB0AHIAdAAuAG4AZQB0AC4AdAByAAMANABUAFIAVABTADAANgBFAFgAQwBIADMALgBpAG4AdAAuAHQAcgB0AC4AbgBlAHQALgB0AHIABQAcAGkAbgB0AC4AdAByAHQALgBuAGUAdAAuAHQAcgAHAAgA7eIoRa1u3QEAAAAA";

test("FindItem isteği gelen kutusunu en yeni önce istiyor", () => {
  const x = findItemIstegi(25);
  assert.ok(x.includes('DistinguishedFolderId Id="inbox"'));
  assert.ok(x.includes('MaxEntriesReturned="25"'));
  // SortOrder çıkarıldı (EWS "The request is invalid" veriyordu); sıralama istemcide.
  assert.ok(!x.includes("SortOrder"));
});

test("GetItem isteği düz metin gövde ve gerekli alanları istiyor", () => {
  const x = getItemIstegi([{ id: "AAA", degisim: "CK1" }]);
  assert.ok(x.includes("<t:BaseShape>AllProperties</t:BaseShape>"));
  assert.ok(x.includes("<t:BodyType>Text</t:BodyType>"));
  assert.ok(!x.includes("AdditionalProperties"));
  assert.ok(x.includes('Id="AAA"') && x.includes('ChangeKey="CK1"'));
});

test("FindItem yanıtı kimliklere çözülüyor", () => {
  const xml = `<m:Items><t:Message><t:ItemId Id="ID1" ChangeKey="CK1"/></t:Message><t:Message><t:ItemId Id="ID2" ChangeKey="CK2"/></t:Message></m:Items>`;
  const idler = findItemCoz(xml);
  assert.equal(idler.length, 2);
  assert.deepEqual(idler[0], { id: "ID1", degisim: "CK1" });
});

test("GetItem yanıtı mesaja çözülüyor; alıntı ayıklanıyor, ekler ad olarak", () => {
  const govde = "Yarın Gazze'den paket önerim var.\n\nOn Mon, 3 Nov 2026 at 10:00, Planlama &lt;planning@trt.net.tr&gt; wrote:\n&gt; eski";
  const xml =
    `<m:GetItemResponse><m:ResponseMessages><m:GetItemResponseMessage ResponseClass="Success"><m:Items>` +
    `<t:Message>` +
    `<t:Subject>RE: Gazze önerisi</t:Subject>` +
    `<t:DateTimeReceived>2026-11-03T10:05:00Z</t:DateTimeReceived>` +
    `<t:Body BodyType="Text">${govde}</t:Body>` +
    `<t:InternetMessageId>&lt;abc123@trt.net.tr&gt;</t:InternetMessageId>` +
    `<t:ConversationId Id="CONV99"/>` +
    `<t:From><t:Mailbox><t:Name>Omar Haddad</t:Name><t:EmailAddress>omar@trt.net.tr</t:EmailAddress></t:Mailbox></t:From>` +
    `<t:Attachments><t:FileAttachment><t:Name>brief.pdf</t:Name></t:FileAttachment></t:Attachments>` +
    `</t:Message></m:Items></m:GetItemResponseMessage></m:ResponseMessages></m:GetItemResponse>`;
  const m = getItemCoz(xml);
  assert.equal(m.length, 1);
  assert.equal(m[0].kimden, "omar@trt.net.tr");
  assert.equal(m[0].kimdenAd, "Omar Haddad");
  assert.equal(m[0].konu, "RE: Gazze önerisi");
  assert.equal(m[0].konuKimligi, "CONV99");
  assert.equal(m[0].mesajKimligi, "abc123@trt.net.tr");
  assert.deepEqual(m[0].ekler, ["brief.pdf"]);
  assert.ok(m[0].metin.includes("paket önerim var"));
  assert.ok(!m[0].metin.includes("wrote:") && !m[0].metin.includes("eski"), "alıntı ayıklandı");
  assert.ok(m[0].tamMetin.includes("wrote:"), "tam metin korunuyor");
});

test("CreateItem isteği: gönderilip kopyalanır, konu/gövde/alıcı XML'de", () => {
  const x = createItemIstegi({ kime: ["planning@trtarabi.com"], konu: "RE: <selam>", metin: "merhaba & hoşçakal" });
  assert.ok(x.includes('MessageDisposition="SendAndSaveCopy"'));
  assert.ok(x.includes('<t:Body BodyType="HTML">'), "gövde yönlü HTML");
  assert.ok(x.includes("merhaba &amp;amp; hoşçakal"), "metin HTML'de, XML'de bir kez daha kaçmış");
  assert.ok(x.includes("RE: &lt;selam&gt;"));
  assert.ok(x.includes("<t:EmailAddress>planning@trtarabi.com</t:EmailAddress>"));
  assert.ok(!x.includes("CcRecipients") && !x.includes("BccRecipients"), "boş CC/BCC yazılmıyor");
});

test("CreateItem isteği: birden çok alıcı, CC ve BCC şemanın sırasıyla", () => {
  const x = createItemIstegi({ kime: ["a@trt.net.tr", "b@trt.net.tr"], cc: ["planning@trtarabi.com"], bcc: ["gizli@trt.net.tr"], konu: "k", metin: "m" });
  const to = x.indexOf("<t:ToRecipients>"), cc = x.indexOf("<t:CcRecipients>"), bcc = x.indexOf("<t:BccRecipients>");
  assert.ok(to > 0 && cc > to && bcc > cc, "sıra To, Cc, Bcc");
  assert.equal((x.match(/<t:Mailbox>/g) ?? []).length, 4);
  assert.ok(x.slice(cc, bcc).includes("planning@trtarabi.com"));
  assert.ok(x.slice(bcc).includes("gizli@trt.net.tr"));
});

test("postaGonderOtomatik: el sıkışması + CreateItem başarı", async () => {
  const ayar: EwsAyar = { sunucu: "posta.trt.net.tr", kullanici: "u", parola: "p", alan: "TRT" };
  const auth = `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\nWWW-Authenticate: Negotiate\r\n`;
  const basari = `<m:CreateItemResponse><m:ResponseMessages><m:CreateItemResponseMessage ResponseClass="Success"><m:ResponseCode>NoError</m:ResponseCode></m:CreateItemResponseMessage></m:ResponseMessages></m:CreateItemResponse>`;
  const { soket } = sahteSoket([`HTTP/1.1 401 Unauthorized\r\n${auth}Content-Length: 0\r\n\r\n`, httpYanit("200 OK", basari)]);
  const r = await postaGonderOtomatik(ayar, async () => soket, Date.now(), { kime: ["a@trt.net.tr"], konu: "RE: x", metin: "selam" });
  assert.ok("tamam" in r && r.tamam, JSON.stringify(r));
});

test("faultMetni: SOAP fault ve EWS MessageText çıkarılıyor", () => {
  assert.match(faultMetni("<soap:Fault><faultstring>The request failed schema validation</faultstring></soap:Fault>"), /schema validation/);
  assert.match(faultMetni('<m:ResponseCode>ErrorInvalidServerVersion</m:ResponseCode>'), /ErrorInvalidServerVersion/);
  assert.match(faultMetni("<html><body>Server Error</body></html>"), /Server Error/);
});

test("grup adresi süzgeci: To/Cc'de grup adresi arıyor", () => {
  const xml =
    `<t:Message><t:Subject>k</t:Subject><t:Body BodyType="Text">x</t:Body>` +
    `<t:From><t:Mailbox><t:EmailAddress>omar@trt.net.tr</t:EmailAddress></t:Mailbox></t:From>` +
    `<t:ToRecipients><t:Mailbox><t:EmailAddress>Planning@trtarabi.com</t:EmailAddress></t:Mailbox><t:Mailbox><t:EmailAddress>x@trt.net.tr</t:EmailAddress></t:Mailbox></t:ToRecipients>` +
    `</t:Message>`;
  const m = getItemCoz(xml)[0];
  assert.deepEqual(m.alicilar, ["planning@trtarabi.com", "x@trt.net.tr"]);
  assert.deepEqual(m.kime, ["planning@trtarabi.com", "x@trt.net.tr"]);
  assert.deepEqual(m.cc, []);
  assert.equal(grubaUygun(m, "planning@trtarabi.com"), true);
  assert.equal(grubaUygun(m, "baska@trtarabi.com"), false);
  assert.equal(grubaUygun(m, ""), true, "boş grupta hepsi geçer");
  assert.equal(grubaUygun({ ...m, konu: "TRT Arabi News Staffing Tuesday 17th Nov 2026" }, "baska@trtarabi.com"), true, "staffing postası grup adresi olmadan da geçer");
});

test("To ve Cc ayrı okunuyor (kim kime yazdı)", () => {
  const xml =
    `<t:Message><t:Subject>k</t:Subject><t:Body BodyType="Text">x</t:Body>` +
    `<t:From><t:Mailbox><t:EmailAddress>omar@trt.net.tr</t:EmailAddress></t:Mailbox></t:From>` +
    `<t:ToRecipients><t:Mailbox><t:EmailAddress>Ali@trt.net.tr</t:EmailAddress></t:Mailbox></t:ToRecipients>` +
    `<t:CcRecipients><t:Mailbox><t:EmailAddress>planning@trtarabi.com</t:EmailAddress></t:Mailbox><t:Mailbox><t:EmailAddress>veli@trt.net.tr</t:EmailAddress></t:Mailbox></t:CcRecipients>` +
    `</t:Message>`;
  const m = getItemCoz(xml)[0];
  assert.deepEqual(m.kime, ["ali@trt.net.tr"]);
  assert.deepEqual(m.cc, ["planning@trtarabi.com", "veli@trt.net.tr"]);
  assert.equal(grubaUygun(m, "planning@trtarabi.com"), true, "CC'deki grup da süzgeçten geçer");
});

test("gövde temizleme Arapça imzayı da atıyor", () => {
  assert.equal(yeniMetin("اقتراح مهم\n\nأُرسلت من هاتفي"), "اقتراح مهم");
});

test("HTTP çerçeve: content-length", () => {
  const ham = new TextEncoder().encode("HTTP/1.1 200 OK\r\nContent-Length: 5\r\n\r\nhello");
  const y = httpCerceveCoz(ham);
  assert.equal(y?.durum, 200);
  assert.equal(new TextDecoder().decode(y!.govde), "hello");
});

test("HTTP çerçeve: yinelenen WWW-Authenticate birleşiyor (NTLM Negotiate'in altında kaybolmasın)", () => {
  const ham = new TextEncoder().encode("HTTP/1.1 401 Unauthorized\r\nWWW-Authenticate: NTLM TlRMTVNTUAAC\r\nWWW-Authenticate: Negotiate\r\nContent-Length: 0\r\n\r\n");
  const y = httpCerceveCoz(ham);
  assert.equal(y?.durum, 401);
  assert.match(y!.basliklar["www-authenticate"], /NTLM TlRMTVNTUAAC/);
});

test("HTTP çerçeve: chunked ve eksik veride null", () => {
  assert.equal(httpCerceveCoz(new TextEncoder().encode("HTTP/1.1 200 OK\r\nContent-Length: 10\r\n\r\nkisa")), null);
  const chunked = "HTTP/1.1 200 OK\r\nTransfer-Encoding: chunked\r\n\r\n4\r\nWiki\r\n5\r\npedia\r\n0\r\n\r\n";
  const y = httpCerceveCoz(new TextEncoder().encode(chunked));
  assert.equal(new TextDecoder().decode(y!.govde), "Wikipedia");
});

/* Sahte soket: sıradaki HTTP yanıtlarını döndürür, yazılan istekleri kaydeder. */
const sahteSoket = (yanitlar: string[]): { soket: Soket; istekler: string[] } => {
  const istekler: string[] = [];
  let i = 0;
  const soket: Soket = {
    yaz: async (u) => { istekler.push(new TextDecoder().decode(u)); },
    oku: async () => (i < yanitlar.length ? new TextEncoder().encode(yanitlar[i++]) : null),
    kapat: async () => {},
  };
  return { soket, istekler };
};

const httpYanit = (durum: string, govde: string, ekBaslik = ""): string => {
  const b = new TextEncoder().encode(govde);
  return `HTTP/1.1 ${durum}\r\n${ekBaslik}Content-Length: ${b.length}\r\n\r\n${govde}`;
};

/* Staffing araması (ana FindItem'dan sonra) boş döner. */
const BOS_ARAMA = httpYanit("200 OK", `<m:FindItemResponse><t:Items/></m:FindItemResponse>`);

test("postalariCek: NTLM el sıkışması (Type1→401→Type3→200) ve GetItem", async () => {
  const ayar: EwsAyar = { sunucu: "posta.trt.net.tr", kullanici: "mehmetsafa.bicer", parola: "sahte", alan: "TRT" };
  const findXml = `<t:Message><t:ItemId Id="ID1" ChangeKey="CK1"/></t:Message>`;
  const getXml = `<t:Message><t:Subject>Deneme</t:Subject><t:Body BodyType="Text">merhaba</t:Body><t:From><t:Mailbox><t:EmailAddress>a@trt.net.tr</t:EmailAddress></t:Mailbox></t:From></t:Message>`;
  const { soket, istekler } = sahteSoket([
    // Gerçek Exchange 401'i gibi: NTLM challenge'ın ardından ayrı bir Negotiate satırı.
    httpYanit("401 Unauthorized", "", `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\nWWW-Authenticate: Negotiate\r\n`),
    httpYanit("200 OK", findXml),
    BOS_ARAMA,
    httpYanit("200 OK", getXml),
  ]);
  const sonuc = await postalariCek(ayar, async () => soket, Date.UTC(2026, 10, 7), 25);
  assert.ok("mesajlar" in sonuc, "hata değil: " + JSON.stringify(sonuc));
  assert.equal(sonuc.mesajlar.length, 1);
  assert.equal(sonuc.mesajlar[0].kimden, "a@trt.net.tr");
  // İlk istek Type1, ikinci Type3 (handshake), üçüncü staffing araması, dördüncü GetItem (handshake yok).
  assert.ok(istekler[0].includes("Authorization: NTLM TlRMTVNTUAABAAAA"), "Type1 gönderildi");
  assert.ok(istekler[1].includes("Authorization: NTLM TlRMTVNTUAADAAAA"), "Type3 gönderildi");
  assert.ok(istekler[2].includes("News Staffing") && istekler[2].indexOf("Restriction") < istekler[2].indexOf("ParentFolderIds"), "staffing araması, şema sırasıyla");
  assert.ok(istekler[3].includes("GetItem") && !istekler[3].includes("Authorization: NTLM TlRMTVNTUAAB"), "GetItem aynı bağlantıda, yeni handshake yok");
});

test("postalariCekOtomatik: MIC'siz kimlik reddedilince MIC'li yeni bağlantıda yeniden dener", async () => {
  const ayar: EwsAyar = { sunucu: "posta.trt.net.tr", kullanici: "mehmetsafa.bicer", parola: "p", alan: "TRT" };
  const findXml = `<t:Message><t:ItemId Id="ID1" ChangeKey="CK1"/></t:Message>`;
  const getXml = `<t:Message><t:Subject>x</t:Subject><t:Body BodyType="Text">m</t:Body><t:From><t:Mailbox><t:EmailAddress>a@trt.net.tr</t:EmailAddress></t:Mailbox></t:From></t:Message>`;
  const auth = `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\nWWW-Authenticate: Negotiate\r\n`;
  let baglanti = 0;
  const baglan = async () => {
    baglanti++;
    // İlk bağlantı (MIC'siz): Type3 sonrası 401 (reddedildi). İkinci (MIC'li): 401 challenge → 200 → 200.
    return baglanti === 1
      ? sahteSoket([httpYanit("401 Unauthorized", "", auth), httpYanit("401 Unauthorized", "", auth)]).soket
      : sahteSoket([httpYanit("401 Unauthorized", "", auth), httpYanit("200 OK", findXml), BOS_ARAMA, httpYanit("200 OK", getXml)]).soket;
  };
  const sonuc = await postalariCekOtomatik(ayar, baglan, Date.now(), 25);
  assert.ok("mesajlar" in sonuc && sonuc.mesajlar.length === 1, "MIC'li ikinci denemede bağlandı");
  assert.equal(baglanti, 2, "iki bağlantı denendi");
});

test("postalariCek: 500 yanıtı bağlantı sıfırlanınca da fault metnini veriyor", async () => {
  const ayar: EwsAyar = { sunucu: "posta.trt.net.tr", kullanici: "u", parola: "p", alan: "TRT" };
  const auth = `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\nWWW-Authenticate: Negotiate\r\n`;
  const fault = "<soap:Fault><faultstring>ErrorInternalServerError</faultstring></soap:Fault>";
  // 500'ün Content-Length'i gövdeden büyük (eksik), ardından soket sıfırlanıyor (oku → null).
  const eksik500 = `HTTP/1.1 500 Internal Server Error\r\nContent-Length: 9999\r\n\r\n${fault}`;
  const { soket } = sahteSoket([`HTTP/1.1 401 Unauthorized\r\n${auth}Content-Length: 0\r\n\r\n`, eksik500]);
  const sonuc = await postalariCek(ayar, async () => soket, Date.now(), 25);
  assert.ok("hata" in sonuc && /500/.test(sonuc.hata) && /ErrorInternalServerError/.test(sonuc.hata), "500 ve fault metni: " + JSON.stringify(sonuc));
});

test("postalariCek: yanlış kimlikte 401 → hata metni", async () => {
  const ayar: EwsAyar = { sunucu: "posta.trt.net.tr", kullanici: "x", parola: "y", alan: "TRT" };
  const { soket } = sahteSoket([
    httpYanit("401 Unauthorized", "", `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`),
    httpYanit("401 Unauthorized", "", `WWW-Authenticate: NTLM\r\n`),
  ]);
  const sonuc = await postalariCek(ayar, async () => soket, Date.now(), 25);
  assert.ok("hata" in sonuc && sonuc.hata.includes("doğrulanamadı"));
});

/* --- Ek indirme (kurgusal posta ve dosya) --- */

test("ek: Message-ID ile arama, ek listesi ve içerik çözülüyor", () => {
  const x = imidBulIstegi("<abc@ornek.test>");
  assert.ok(x.includes('FieldURI="message:InternetMessageId"') && x.includes('Value="&lt;abc@ornek.test&gt;"') && x.includes('Id="inbox"'));
  assert.ok(x.indexOf("Restriction") < x.indexOf("ParentFolderIds"), "şema sırası: Restriction önce");
  const liste = ekListesiCoz(`<t:Attachments><t:FileAttachment><t:AttachmentId Id="EK1"/><t:Name>işe giriş bildirgesi.pdf</t:Name><t:Size>1234</t:Size></t:FileAttachment><t:ItemAttachment><t:AttachmentId Id="IT"/><t:Name>ileti</t:Name></t:ItemAttachment></t:Attachments>`);
  assert.deepEqual(liste, [{ id: "EK1", ad: "işe giriş bildirgesi.pdf", boyut: 1234 }]);
  const veri = new Uint8Array([0, 1, 2, 250, 255, 60, 62]);
  const xml = `<m:Attachments><t:FileAttachment><t:Name>a.pdf</t:Name><t:ContentType>application/pdf</t:ContentType><t:ContentId>x</t:ContentId><t:Content>${Buffer.from(veri).toString("base64")}</t:Content></t:FileAttachment></m:Attachments>`;
  const c = ekIcerikCoz(new TextEncoder().encode(xml));
  assert.equal(c?.tur, "application/pdf");
  assert.deepEqual([...c!.veri], [...veri]);
});

test("ekIndirOtomatik: el sıkışması, arama, liste, GetAttachment (parça parça gelen chunked yanıt)", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  const dosya = new Uint8Array(200_000).map((_, i) => (i * 7) % 256);
  const ekXml = `<m:GetAttachmentResponse><t:FileAttachment><t:Name>bordro.xlsx</t:Name><t:ContentType>application/vnd.ms-excel</t:ContentType><t:Content>${Buffer.from(dosya).toString("base64")}</t:Content></t:FileAttachment></m:GetAttachmentResponse>`;
  // Chunked gövde, 16 KB'lık soket okumalarına bölünmüş: okuyucu tamamlanınca çözmeli.
  const parcala = (s: string, n: number) => Array.from({ length: Math.ceil(s.length / n) }, (_, i) => s.slice(i * n, (i + 1) * n));
  const chunkli = `HTTP/1.1 200 OK\r\nTransfer-Encoding: chunked\r\n\r\n` + parcala(ekXml, 30_000).map((p) => `${Buffer.byteLength(p).toString(16)}\r\n${p}\r\n`).join("") + "0\r\n\r\n";
  const okumalar = [
    httpYanit("401 Unauthorized", "", `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`),
    httpYanit("200 OK", `<t:Message><t:ItemId Id="IT1" ChangeKey="CK"/></t:Message>`),
    httpYanit("200 OK", `<t:Attachments><t:FileAttachment><t:AttachmentId Id="EK9"/><t:Name>bordro.xlsx</t:Name><t:Size>200000</t:Size></t:FileAttachment></t:Attachments>`),
    ...parcala(chunkli, 16_384),
  ];
  const { soket, istekler } = sahteSoket(okumalar);
  const r = await ekIndirOtomatik(ayar, async () => soket, Date.now(), "abc@ornek.test", "bordro.xlsx");
  assert.ok("veri" in r, JSON.stringify(r).slice(0, 200));
  assert.equal(r.tur, "application/vnd.ms-excel");
  assert.equal(r.veri.length, dosya.length);
  assert.deepEqual(r.veri.subarray(0, 50), dosya.subarray(0, 50));
  assert.ok(istekler[1].includes("InternetMessageId") && istekler[2].includes("item:Attachments") && istekler[3].includes('AttachmentId Id="EK9"'));
});

test("ekIndirOtomatik: posta kutuda yoksa 'yok'", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  const { soket } = sahteSoket([httpYanit("401 Unauthorized", "", `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`), httpYanit("200 OK", `<m:FindItemResponse><t:Items/></m:FindItemResponse>`)]);
  const r = await ekIndirOtomatik(ayar, async () => soket, Date.now(), "yok@ornek.test", "a.pdf");
  assert.ok("hata" in r && r.yok);
});

test("postalariCek: sunucu bağlantıyı yanıt vermeden kapatınca yeni bağlantıyla sürdürür", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  const auth = `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`;
  const findXml = `<t:Message><t:ItemId Id="ID1" ChangeKey="CK1"/></t:Message>`;
  const getXml = `<t:Message><t:Subject>Deneme</t:Subject><t:Body BodyType="Text">merhaba</t:Body><t:From><t:Mailbox><t:EmailAddress>a@ornek.test</t:EmailAddress></t:Mailbox></t:From></t:Message>`;
  // İlk bağlantı FindItem'dan sonra kapanıyor (GetItem'a yanıt yok); ikincisi el sıkışıp GetItem'ı yanıtlıyor.
  const birinci = sahteSoket([httpYanit("401 Unauthorized", "", auth), httpYanit("200 OK", findXml), BOS_ARAMA]);
  const ikinci = sahteSoket([httpYanit("401 Unauthorized", "", auth), httpYanit("200 OK", getXml)]);
  let n = 0;
  const r = await postalariCek(ayar, async () => (n++ === 0 ? birinci.soket : ikinci.soket), Date.now(), 25);
  assert.ok("mesajlar" in r, JSON.stringify(r));
  assert.equal(r.mesajlar.length, 1);
  assert.equal(n, 2, "ikinci bağlantı açıldı");
  assert.ok(ikinci.istekler[0].includes("GetItem") && ikinci.istekler[0].includes("Authorization: NTLM TlRMTVNTUAAB"), "yeni bağlantıda el sıkışması aynı GetItem'la");
});

test("postalariCek: bağlantılar hep kapanırsa adımı yazılı hata döner (sonsuz deneme yok)", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  let n = 0;
  const r = await postalariCek(ayar, async () => (n++, sahteSoket([]).soket), Date.now(), 25);
  assert.ok("hata" in r && /^FindItem: .*kapandı \(0 bayt\).*3 bağlantı denendi/.test(r.hata), JSON.stringify(r));
  assert.equal(n, 3);
});

test("postalariCek: bir GetItem grubu alınamazsa alınanlar uyarıyla döner", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  const auth = `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`;
  const findXml = Array.from({ length: 8 }, (_, i) => `<t:Message><t:ItemId Id="ID${i}" ChangeKey="CK"/></t:Message>`).join("");
  const getXml = `<t:Message><t:Subject>Deneme</t:Subject><t:Body BodyType="Text">merhaba</t:Body><t:From><t:Mailbox><t:EmailAddress>a@ornek.test</t:EmailAddress></t:Mailbox></t:From></t:Message>`;
  // İlk bağlantı FindItem ve ilk grubu yanıtlıyor, ikinci grupta kapanıyor; yenilemeler de kapalı.
  const birinci = sahteSoket([httpYanit("401 Unauthorized", "", auth), httpYanit("200 OK", findXml), BOS_ARAMA, httpYanit("200 OK", getXml)]);
  let n = 0;
  const r = await postalariCek(ayar, async () => (n++ === 0 ? birinci.soket : sahteSoket([]).soket), Date.now(), 25);
  assert.ok("mesajlar" in r, JSON.stringify(r));
  assert.equal(r.mesajlar.length, 1);
  assert.ok(r.uyari && /^GetItem 2\/2: .*kapandı/.test(r.uyari), r.uyari);
});

test("postalariCek: ana listede olmayan staffing postası aranıp tek başına önce okunur", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  const auth = `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`;
  const posta = (konu: string) => `<t:Message><t:Subject>${konu}</t:Subject><t:Body BodyType="Text">x</t:Body><t:From><t:Mailbox><t:EmailAddress>a@ornek.test</t:EmailAddress></t:Mailbox></t:From></t:Message>`;
  const { soket, istekler } = sahteSoket([
    httpYanit("401 Unauthorized", "", auth),
    httpYanit("200 OK", `<t:Message><t:ItemId Id="A1" ChangeKey="C"/></t:Message><t:Message><t:ItemId Id="ST" ChangeKey="C"/></t:Message>`),
    httpYanit("200 OK", `<t:Message><t:ItemId Id="ST" ChangeKey="C"/></t:Message><t:Message><t:ItemId Id="ST2" ChangeKey="C"/></t:Message>`),
    httpYanit("200 OK", posta("TRT Arabi News Staffing Sunday 22nd Nov 2026")),
    httpYanit("200 OK", posta("TRT Arabi News Staffing Saturday 21st Nov 2026")),
    httpYanit("200 OK", posta("Deneme")),
  ]);
  const r = await postalariCek(ayar, async () => soket, Date.now(), 25);
  assert.ok("mesajlar" in r && !r.uyari, JSON.stringify(r));
  assert.equal(r.mesajlar.length, 3);
  assert.ok(istekler[3].includes('Id="ST"') && !istekler[3].includes('Id="A1"'), "staffing tek başına, önce");
  assert.ok(istekler[5].includes('Id="A1"') && !istekler[5].includes('Id="ST"'), "ana listede ikinci kez okunmaz");
  assert.ok(!istekler[2].includes("junkemail"), "yalnız gelen kutusu aranır");
  assert.equal(r.staffing?.bulunan, 2, "tanı: bulunan");
  assert.equal(r.staffing?.okunan.length, 2, "tanı: okunan");
});

test("postalariCek: staffing araması reddedilirse yinelenmez, ana liste yine okunur", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  const auth = `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`;
  const posta = `<t:Message><t:Subject>Deneme</t:Subject><t:Body BodyType="Text">x</t:Body><t:From><t:Mailbox><t:EmailAddress>a@ornek.test</t:EmailAddress></t:Mailbox></t:From></t:Message>`;
  const { soket, istekler } = sahteSoket([
    httpYanit("401 Unauthorized", "", auth),
    httpYanit("200 OK", `<t:Message><t:ItemId Id="A1" ChangeKey="C"/></t:Message>`),
    httpYanit("200 OK", `<m:FindItemResponseMessage ResponseClass="Error"><m:MessageText>ErrorInvalidOperation</m:MessageText></m:FindItemResponseMessage>`),
    httpYanit("200 OK", posta),
  ]);
  const r = await postalariCek(ayar, async () => soket, Date.now(), 25);
  assert.ok("mesajlar" in r, JSON.stringify(r));
  assert.equal(r.mesajlar.length, 1);
  assert.equal(istekler.filter((x) => x.includes("News Staffing")).length, 1, "staffing araması ikinci kez gönderilmez");
  assert.ok(istekler[4]?.includes("message:IsRead"), "en sonda okunmamışlar soruldu (aynı bağlantıda, bir kez)");
  assert.equal(r.okunmamis, undefined, "yanıtsız okunmamış sorusu yok sayıldı");
  assert.ok(r.staffing?.hata?.startsWith("News Staffing"), JSON.stringify(r.staffing));
});

test("postalariCek: okunamayan grup tek tek denenir, sonraki gruplar da okunur", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  const auth = `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`;
  const findXml = Array.from({ length: 8 }, (_, i) => `<t:Message><t:ItemId Id="ID${i}" ChangeKey="CK"/></t:Message>`).join("");
  const posta = `<t:Message><t:Subject>Deneme</t:Subject><t:Body BodyType="Text">x</t:Body><t:From><t:Mailbox><t:EmailAddress>a@ornek.test</t:EmailAddress></t:Mailbox></t:From></t:Message>`;
  const fault = httpYanit("500 Internal Server Error", "<faultstring>ErrorItemCorrupt</faultstring>");
  // İlk grup (6) 500 verir; tek tek denemede yalnız ikinci posta bozuk; ikinci grup (2) gelir.
  const { soket } = sahteSoket([
    httpYanit("401 Unauthorized", "", auth), httpYanit("200 OK", findXml), BOS_ARAMA,
    fault,
    httpYanit("200 OK", posta), fault, httpYanit("200 OK", posta), httpYanit("200 OK", posta), httpYanit("200 OK", posta), httpYanit("200 OK", posta),
    httpYanit("200 OK", posta + posta),
  ]);
  const r = await postalariCek(ayar, async () => soket, Date.now(), 25);
  assert.ok("mesajlar" in r, JSON.stringify(r));
  assert.equal(r.mesajlar.length, 7, "bozuk tek posta dışında hepsi");
  assert.ok(r.uyari && /^GetItem 1\/2: 500/.test(r.uyari), r.uyari);
});

test("postalariCek: staffing postası metne çevrilemezse HTML'den okunur, posta hatası uyarıda", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  const auth = `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`;
  const hata = (kod: string) => `<m:GetItemResponseMessage ResponseClass="Error"><m:MessageText>${kod}</m:MessageText><m:ResponseCode>${kod}</m:ResponseCode><m:Items/></m:GetItemResponseMessage>`;
  const html = "&lt;html&gt;&lt;head&gt;&lt;style&gt;td{}&lt;/style&gt;&lt;/head&gt;&lt;body&gt;&lt;table&gt;&lt;tr&gt;&lt;td&gt;PRESENTER&lt;/td&gt;&lt;/tr&gt;&lt;tr&gt;&lt;td&gt;0700-1500&lt;/td&gt;&lt;td&gt;Ali&amp;nbsp;Veli&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;&lt;/body&gt;&lt;/html&gt;";
  const st = `<m:GetItemResponseMessage ResponseClass="Success"><m:Items><t:Message><t:Subject>TRT Arabi News Staffing Sunday 22nd Nov 2026</t:Subject><t:Body BodyType="HTML">${html}</t:Body><t:From><t:Mailbox><t:EmailAddress>k@ornek.test</t:EmailAddress></t:Mailbox></t:From></t:Message></m:Items></m:GetItemResponseMessage>`;
  const { soket, istekler } = sahteSoket([
    httpYanit("401 Unauthorized", "", auth),
    httpYanit("200 OK", `<t:Message><t:ItemId Id="A1" ChangeKey="C"/></t:Message>`),
    httpYanit("200 OK", `<t:Message><t:ItemId Id="ST" ChangeKey="C"/></t:Message>`),
    httpYanit("200 OK", hata("ErrorContentConversionFailed")),
    httpYanit("200 OK", st),
    httpYanit("200 OK", hata("ErrorItemNotFound")),
  ]);
  const r = await postalariCek(ayar, async () => soket, Date.now(), 25);
  assert.ok("mesajlar" in r, JSON.stringify(r));
  assert.equal(r.mesajlar.length, 1);
  assert.ok(istekler[4].includes("<t:BodyType>HTML</t:BodyType>"), "ikinci deneme HTML");
  assert.equal(r.mesajlar[0].tamMetin, "PRESENTER\n0700-1500\nAli Veli", "tablo satır satır");
  assert.ok(r.uyari && r.uyari.includes("ErrorItemNotFound"), "öbür postanın hatası görünür: " + r.uyari);
});

test("Giden posta yönlü HTML: Arapça satır sağa, Türkçe sola yaslı", async () => {
  assert.equal(satirYonu("مرحبا بكم"), "rtl");
  assert.equal(satirYonu("Merhaba, şöyle"), "ltr");
  assert.equal(satirYonu("15:00 تقرير"), "rtl", "baştaki rakam yönü belirlemez");
  assert.equal(satirYonu("Plannersflow ننتظر مقترحاتكم الأسبوعية عبر"), "rtl", "Latin adla başlayan Arapça satır");
  assert.equal(satirYonu("Haftalık önerilerinizi bekliyoruz عبر"), "ltr", "Arapça sözcük geçen Türkçe satır");
  const h = metinHtml("مرحبا\n\nNATO toplantısı\n12345");
  const p = (y: string, ic: string) => `<p dir="${y}" align="${y === "rtl" ? "right" : "left"}" style="margin:0;direction:${y};text-align:${y === "rtl" ? "right" : "left"}">${ic}</p>`;
  assert.ok(h.includes(p("rtl", "مرحبا")), h);
  assert.ok(h.includes(p("rtl", "&nbsp;")), "boş satır önceki yönde");
  assert.ok(h.includes(p("ltr", "NATO toplantısı")));
  assert.ok(h.includes(p("ltr", "12345")));
  const { guvenliHtml } = await import("../src/ews.ts");
  assert.ok(guvenliHtml('<p align="left" dir="ltr">x</p><p align="javascript:x">y</p>').includes('<p align="left" dir="ltr">x</p><p>y'), "align süzgeçte kalır");
  assert.ok(metinHtml("<b>&").includes("&lt;b&gt;&amp;"), "metin kaçar");
  const x = createItemIstegi({ kime: ["a@ornek.test"], konu: "k", metin: "شكرا" });
  assert.ok(x.includes("dir=&quot;rtl&quot;"));
});

test("hatırlatma: kırmızı başlık ve yanıt bağı şema sırasıyla", () => {
  const x = createItemIstegi({ kime: ["planning@ornek.test"], bcc: ["m@ornek.test"], konu: "RE: k [HP-20261128]", metin: "نص", baslik: "تذكير", yanitlanan: "<abc@ornek.test>" });
  assert.ok(x.indexOf("</t:Body>") < x.indexOf("<t:InReplyTo>&lt;abc@ornek.test&gt;</t:InReplyTo>") && x.indexOf("</t:InReplyTo>") < x.indexOf("<t:ToRecipients>"), "InReplyTo Body ile alıcılar arasında");
  assert.ok(x.indexOf("</t:BccRecipients>") < x.indexOf("<t:References>"), "References alıcılardan sonra");
  assert.match(x, /color:#C00000;font-weight:bold;font-size:28pt/);
  assert.match(baslikliHtml("تذكير", "x"), /dir="rtl"/);
  assert.ok(!createItemIstegi({ kime: ["a@ornek.test"], konu: "k", metin: "m" }).includes("InReplyTo"));
  assert.ok(mesajKimligiGecerli("<a.b@c.d>") && !mesajKimligiGecerli("a@b") && !mesajKimligiGecerli("<a@b>\r\nX: y") && !mesajKimligiGecerli(5));
});

test("staffing araması son 36 saatle sınırlı (FindItem sıralamıyor, eskiler yeniyi örtmesin)", () => {
  const x = staffingAramaIstegi(Date.UTC(2026, 10, 21, 17, 0, 0));
  assert.ok(x.includes("<t:And>") && x.includes('Value="News Staffing"'));
  assert.ok(x.includes('FieldURI="item:DateTimeReceived"') && x.includes('Value="2026-11-20T05:00:00Z"'));
  assert.ok(x.indexOf("<m:Restriction>") < x.indexOf("<m:ParentFolderIds>"));
});

test("yanıt isteği: ReplyToItem, alıcılar, kutudaki postanın kimliği, HTML gövde (şema sırası)", () => {
  const x = yanitIstegi({ kime: ["m@ornek.test"], cc: ["planning@ornek.test"], konu: "RE: k", metin: "شكرا" }, { id: "IT1", degisim: "CK" });
  assert.ok(x.includes("<t:ReplyToItem>") && !x.includes("<t:Message>"));
  const sira = ["<t:ToRecipients>", "<t:CcRecipients>", "<t:ReferenceItemId", "<t:NewBodyContent"].map((e) => x.indexOf(e));
  assert.ok(sira.every((i) => i > 0) && sira.every((i, j) => !j || i > sira[j - 1]), sira.join(","));
  assert.ok(x.includes('Id="IT1"') && x.includes('ChangeKey="CK"') && x.includes('BodyType="HTML"') && x.includes("dir=&quot;rtl&quot;"));
});

const BASARI = `<m:CreateItemResponse><m:ResponseMessages><m:CreateItemResponseMessage ResponseClass="Success"><m:ResponseCode>NoError</m:ResponseCode></m:CreateItemResponseMessage></m:ResponseMessages></m:CreateItemResponse>`;

test("postaGonderOtomatik: yanıtlanan posta kutudaysa gerçek yanıt (ReplyToItem)", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  const yetki = httpYanit("401 Unauthorized", "", `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`);
  const { soket, istekler } = sahteSoket([yetki, httpYanit("200 OK", `<t:Message><t:ItemId Id="IT1" ChangeKey="CK"/></t:Message>`), yetki, httpYanit("200 OK", BASARI)]);
  const r = await postaGonderOtomatik(ayar, async () => soket, Date.now(), { kime: ["m@ornek.test"], konu: "RE: k", metin: "selam", yanitlanan: "<abc@ornek.test>" });
  assert.ok("tamam" in r, JSON.stringify(r));
  const gonderim = istekler.find((x) => x.includes("CreateItem"))!;
  assert.ok(gonderim.includes("ReplyToItem") && gonderim.includes('ReferenceItemId Id="IT1"'), gonderim.slice(-600));
  assert.ok(istekler.some((x) => x.includes("InternetMessageId") && x.includes("&lt;abc@ornek.test&gt;")));
});

test("postaGonderOtomatik: yanıtlanan posta kutuda yoksa bağlı yeni posta (InReplyTo)", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  const yetki = httpYanit("401 Unauthorized", "", `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`);
  const { soket, istekler } = sahteSoket([yetki, httpYanit("200 OK", `<m:FindItemResponse><t:Items/></m:FindItemResponse>`), yetki, httpYanit("200 OK", BASARI)]);
  const r = await postaGonderOtomatik(ayar, async () => soket, Date.now(), { kime: ["m@ornek.test"], konu: "RE: k", metin: "selam", yanitlanan: "<abc@ornek.test>" });
  assert.ok("tamam" in r, JSON.stringify(r));
  const gonderim = istekler.find((x) => x.includes("CreateItem"))!;
  assert.ok(!gonderim.includes("ReplyToItem") && gonderim.includes("InReplyTo"));
});

test("guvenliHtml: biçim kalır, betik, olay, bağlantı ve url() atılır", async () => {
  const { guvenliHtml } = await import("../src/ews.ts");
  const x = guvenliHtml(`<div dir="rtl" style="color:#c00000" onclick="kotu()"><h3 style="margin:0">عنوان</h3><script>alert(1)</script><a href="javascript:x">bag</a><img src=x onerror=y><p style="background:url(http://x)">نص</p><!-- yorum --></div>`);
  assert.ok(x.includes('<div dir="rtl" style="color:#c00000">') && x.includes('<h3 style="margin:0">عنوان</h3>'), x);
  assert.ok(!/script|onclick|onerror|javascript|<a|<img|url\(|yorum/.test(x), x);
  assert.ok(x.includes("bag") && x.includes("<p>نص</p>"), x);
});

test("planı gönder: gönderen adres alıcılardan sonra From'da, yoksa hiç yazılmaz", () => {
  const x = createItemIstegi({ kime: ["a@ornek.local"], bcc: ["b@ornek.local"], konu: "k", metin: "m", gonderen: "grup@ornek.local" });
  assert.ok(x.includes("<t:From><t:Mailbox><t:EmailAddress>grup@ornek.local</t:EmailAddress></t:Mailbox></t:From>"));
  assert.ok(x.indexOf("<t:BccRecipients>") < x.indexOf("<t:From>"));
  assert.ok(!createItemIstegi({ kime: ["a@ornek.local"], konu: "k", metin: "m" }).includes("<t:From>"));
});

test("planı gönder: dosya eki Body'nin hemen ardında Attachments'ta, yoksa hiç yazılmaz", () => {
  const x = createItemIstegi({ kime: ["a@ornek.local"], konu: "k", metin: "m", yanitlanan: "<a@b>", ekler: [{ ad: "plan & hafta.doc", tur: "application/msword", icerik: "QUJD" }] });
  assert.ok(x.includes("<t:Attachments><t:FileAttachment><t:Name>plan &amp; hafta.doc</t:Name><t:ContentType>application/msword</t:ContentType><t:Content>QUJD</t:Content></t:FileAttachment></t:Attachments>"));
  assert.ok(x.indexOf("</t:Body>") < x.indexOf("<t:Attachments>"));
  assert.ok(x.indexOf("</t:Attachments>") < x.indexOf("<t:InReplyTo>"));
  assert.ok(!createItemIstegi({ kime: ["a@ornek.local"], konu: "k", metin: "m" }).includes("<t:Attachments>"));
});

test("okunmamış isteği gelen kutusunda IsRead=false ve Message-ID istiyor", () => {
  const x = okunmamisIstegi();
  assert.ok(x.includes('FieldURI="message:IsRead"') && x.includes('Constant Value="false"'));
  assert.ok(x.includes('FieldURI="message:InternetMessageId"'));
  assert.ok(x.indexOf("<m:Restriction>") < x.indexOf("<m:ParentFolderIds>"));
  assert.ok(x.includes('DistinguishedFolderId Id="inbox"'));
});

test("okunmamış yanıtından Message-ID'ler ayraçsız", () => {
  const xml = `<m:Items><t:Message><t:ItemId Id="A" ChangeKey="1"/><t:InternetMessageId>&lt;abc@ornek.local&gt;</t:InternetMessageId></t:Message><t:Message><t:ItemId Id="B"/><t:InternetMessageId>&lt;x.y@ornek.local&gt;</t:InternetMessageId></t:Message></m:Items>`;
  assert.deepEqual(okunmamisCoz(xml), ["abc@ornek.local", "x.y@ornek.local"]);
});

test("postalariCek: okunmamışlar aynı bağlantıda sorulur, Message-ID'leri döner", async () => {
  const ayar: EwsAyar = { sunucu: "posta.ornek.test", kullanici: "u", parola: "p", alan: "ORNEK" };
  const auth = `WWW-Authenticate: NTLM ${GERCEK_TYPE2}\r\n`;
  const posta = `<t:Message><t:Subject>Deneme</t:Subject><t:Body BodyType="Text">x</t:Body><t:From><t:Mailbox><t:EmailAddress>a@ornek.test</t:EmailAddress></t:Mailbox></t:From></t:Message>`;
  const { soket, istekler } = sahteSoket([
    httpYanit("401 Unauthorized", "", auth),
    httpYanit("200 OK", `<t:Message><t:ItemId Id="A1" ChangeKey="C"/></t:Message>`),
    BOS_ARAMA,
    httpYanit("200 OK", posta),
    httpYanit("200 OK", `<t:Message><t:ItemId Id="A1"/><t:InternetMessageId>&lt;bir@ornek.test&gt;</t:InternetMessageId></t:Message>`),
  ]);
  const r = await postalariCek(ayar, async () => soket, Date.now(), 25);
  assert.ok("mesajlar" in r, JSON.stringify(r));
  assert.deepEqual(r.okunmamis, ["bir@ornek.test"]);
  assert.equal(istekler.length, 5);
});

test("guvenliHtml: kapanmamış etiket metin olur", async () => {
  const { guvenliHtml } = await import("../src/ews.ts");
  const x = guvenliHtml(`<p>نص</p><img src=x onerror=alert(1)`);
  assert.ok(!/<img/i.test(x), x);
  assert.ok(x.includes("&lt;img src=x onerror=alert(1)</body>"), x);
  assert.ok(x.includes("<p>نص</p>"), x);
});

test("guvenliHtml: öznitelik değerindeki etiket metin kalır, izinli etiket bozulmaz", async () => {
  const { guvenliHtml } = await import("../src/ews.ts");
  const x = guvenliHtml(`<p style="x<img src=x onerror=alert(1) ">a</p>`);
  assert.ok(!/<img/i.test(x), x);
  assert.ok(x.includes(`<p style="x&lt;img src=x onerror=alert(1) ">a</p>`), x);
});

test("imzadaki küçük ve gömülü görseller ek sayılmıyor, gerçek dosya ve fotoğraf kalıyor", () => {
  const ek = (ad: string, tur: string, boyut: number, gomulu = false) =>
    `<t:FileAttachment><t:AttachmentId Id="${ad}"/><t:Name>${ad}</t:Name><t:ContentType>${tur}</t:ContentType><t:Size>${boyut}</t:Size><t:IsInline>${gomulu}</t:IsInline></t:FileAttachment>`;
  const xml =
    `<t:Message><t:Subject>k</t:Subject><t:Body BodyType="Text">x</t:Body>` +
    `<t:Attachments>` +
    ek("kanal.png", "image/png", 6200) +
    ek("cevre.jpg", "image/jpeg", 9000, true) +
    ek("gomulu-buyuk.png", "image/png", 60000, true) +
    ek("saha.jpg", "image/jpeg", 850000) +
    ek("rapor.pdf", "application/pdf", 12000) +
    `</t:Attachments>` +
    `<t:From><t:Mailbox><t:EmailAddress>omar@trt.net.tr</t:EmailAddress></t:Mailbox></t:From>` +
    `</t:Message>`;
  assert.deepEqual(getItemCoz(xml)[0].ekler, ["saha.jpg", "rapor.pdf"]);
});

test("HTML postada aktarım bağlantısının adresi yazının yanında kalıyor", () => {
  const m = htmlMetin(`<p>الملفات: <a href="https://ornek.wetransfer.com/downloads/abc?t_exp=1&amp;x=2">Get your files</a></p><p><a href="https://site.example/x">موقعنا</a></p>`);
  assert.equal(m, "الملفات: Get your files https://ornek.wetransfer.com/downloads/abc?t_exp=1&x=2\nموقعنا");
});

test("posta güvenliğinin sardığı aktarım bağlantısı açılıyor (Trend Micro, Safe Links)", () => {
  const tm = "https://ddei5-0-ctp.trendmicro.com:443/wis/clicktime/v1/query?url=https%3a%2f%2fwe.tl%2ft%2dKurgu123&amp;umid=AAA&amp;auth=0419-7952d8ed";
  assert.equal(htmlMetin(`<p><a href="${tm}">Get your files</a></p>`), "Get your files https://we.tl/t-Kurgu123");
  const sl = "https://eur01.safelinks.protection.outlook.com/?url=https%3A%2F%2Fwe.tl%2Ft-Abc&amp;data=05";
  assert.equal(htmlMetin(`<a href="${sl}">https://we.tl/t-Abc</a>`), "https://we.tl/t-Abc");
  assert.equal(htmlMetin(`<a href="https://ddei5-0-ctp.trendmicro.com/wis/clicktime/v1/query?url=https%3a%2f%2fsite.example%2fx">موقع</a>`), "موقع");
});
