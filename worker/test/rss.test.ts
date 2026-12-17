// Haberin fotoğrafı (Dünya masası ve toplantı sahnesi): RSS'in dört yolu ve Telegram; yalnız https.
import { test } from "node:test";
import assert from "node:assert/strict";
import { akisCoz, telegramCoz } from "../src/rss.ts";

const oge = (ic: string) => `<rss><channel><item><title>عنوان</title><link>https://kurgu.example/h/1</link>${ic}</item></channel></rss>`;

test("media:content resmi alınır", () => {
  assert.equal(akisCoz(oge('<media:content url="https://kurgu.example/a.jpg" medium="image" />'))[0].gorsel, "https://kurgu.example/a.jpg");
});

test("media:thumbnail ve resim türündeki enclosure", () => {
  assert.equal(akisCoz(oge('<media:thumbnail url="https://kurgu.example/t.png"/>'))[0].gorsel, "https://kurgu.example/t.png");
  assert.equal(akisCoz(oge('<enclosure url="https://kurgu.example/e.webp" type="image/webp" length="1"/>'))[0].gorsel, "https://kurgu.example/e.webp");
  assert.equal(akisCoz(oge('<enclosure url="https://kurgu.example/s.mp3" type="audio/mpeg"/>'))[0].gorsel, undefined);
});

test("özetteki ilk resim, kaçışlı HTML'de de", () => {
  assert.equal(akisCoz(oge('<description>&lt;img src="https://kurgu.example/o.jpg?w=600&amp;h=400"&gt; metin</description>'))[0].gorsel, "https://kurgu.example/o.jpg?w=600&h=400");
});

test("https olmayan adres alınmaz", () => {
  assert.equal(akisCoz(oge('<media:content url="http://kurgu.example/a.jpg" medium="image"/>'))[0].gorsel, undefined);
  assert.equal(akisCoz(oge('<media:content url="javascript:alert(1)" medium="image"/>'))[0].gorsel, undefined);
});

test("Telegram mesajının fotoğrafı", () => {
  const html = `<html><div class="tgme_widget_message_wrap"><div data-post="kanal/5"><a class="tgme_widget_message_photo_wrap" style="width:100px;background-image:url('https://kurgu.example/tg.jpg')"></a><div class="tgme_widget_message_text">خبر عاجل من غزة</div><time datetime="2026-12-17T08:00:00+00:00"></time></div></div>`;
  assert.equal(telegramCoz(html, "kanal")[0].gorsel, "https://kurgu.example/tg.jpg");
});
