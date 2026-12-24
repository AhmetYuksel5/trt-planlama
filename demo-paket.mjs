/*
 * Kuruma verilen demo paketi (belgeler/demo-paket.md): node demo-paket.mjs <çıktı klasörü>
 * Yalnız demo derlenir (vite --mode yalniz-demo): gerçek giriş ve Firebase yok. Yazı tipleri pakete konur ki
 * kurumun iç ağında internet olmadan da aynı görünsün; bizim sitemize ait sayfalar (uygulama indirme, anket) çıkar.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const cikti = resolve(process.argv[2] ?? "../planners-flow-demo");
const site = join(cikti, "site");
rmSync(site, { recursive: true, force: true });
execFileSync("npx", ["vite", "build", "--mode", "yalniz-demo", "--outDir", site, "--emptyOutDir", "--logLevel", "error"], { stdio: "inherit" });
for (const x of ["download", "indir", "anket", ".well-known"]) rmSync(join(site, x), { recursive: true, force: true });

const sayfa = join(site, "index.html");
let html = readFileSync(sayfa, "utf8");
const adres = html.match(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/)?.[0].replaceAll("&amp;", "&");
if (!adres) throw new Error("yazı tipi adresi bulunamadı");
// Tarayıcı kimliği yeni olmalı: Google eskisine büyük TTF veriyor. Yalnız Latin ve Arapça parçalar alınır.
const css = await (await fetch(adres, { headers: { "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36" } })).text();
const parcalar = [...css.matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face \{[^}]+\})/g)].filter((m) => ["latin", "latin-ext", "arabic"].includes(m[1]));
if (!parcalar.length) throw new Error("yazı tipi parçası yok");
mkdirSync(join(site, "yazitipleri"));
const inen = new Map();
for (const [, , p] of parcalar) {
  const u = p.match(/url\((https:[^)]+)\)/)[1];
  if (inen.has(u)) continue;
  const r = await fetch(u);
  if (!r.ok) throw new Error(`yazı tipi inmedi: ${r.status}`);
  const ad = `y${inen.size + 1}.woff2`;
  inen.set(u, ad);
  writeFileSync(join(site, "yazitipleri", ad), Buffer.from(await r.arrayBuffer()));
}
writeFileSync(join(site, "yazitipleri", "yazitipleri.css"), parcalar.map(([, , p]) => p.replace(/url\((https:[^)]+)\)/, (_, u) => `url(${inen.get(u)})`)).join("\n"));
html = html
  .replace(/<noscript><link[^>]*fonts\.googleapis[^>]*><\/noscript>/g, "")
  .replace(/<link[^>]*fonts\.(googleapis|gstatic)\.com[^>]*>/g, "")
  .replace("</head>", '  <link rel="stylesheet" href="./yazitipleri/yazitipleri.css">\n  </head>');
if (/fonts\.(googleapis|gstatic)/.test(html)) throw new Error("dış yazı tipi bağlantısı kaldı");
writeFileSync(sayfa, html);

// IIS bu uzantıları tanımayabiliyor; öbür sunucular dosyayı yok sayar.
const mime = { ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".wasm": "application/wasm", ".json": "application/json", ".mjs": "text/javascript" };
writeFileSync(
  join(site, "web.config"),
  `<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <staticContent>
${Object.entries(mime).map(([u, m]) => `      <remove fileExtension="${u}" />\n      <mimeMap fileExtension="${u}" mimeType="${m}" />`).join("\n")}
    </staticContent>
    <defaultDocument><files><clear /><add value="index.html" /></files></defaultDocument>
  </system.webServer>
</configuration>
`,
);
writeFileSync(join(cikti, "KURULUM.txt"), `PLANNERS FLOW - DEMO KURULUMU

Kurulum
1. "site" klasörünün içindekileri web sunucusunda bir klasöre kopyalayın (IIS, Apache ya da nginx).
2. O klasörün adresini tarayıcıda açın, "Demo"ya basın ve bir kişi seçin.

Veritabanı, Node.js ya da başka bir program gerekmez; dosyalar olduğu gibi sunulur.
Alt klasörde de çalışır (örnek: http://sunucu/plannersflow/). Yönlendirme kuralı gerekmez.
index.html dosyasını çift tıklayarak açmak çalışmaz; bir web sunucusundan açılmalıdır.

Sunucusuz hızlı deneme (Python olan bilgisayarda, "site" klasöründe):
  python -m http.server 8080
Sonra tarayıcıda: http://localhost:8080

Veriler
- İçindeki kişi, haber ve planların hepsi uydurma örnektir.
- Girilen kayıtlar yalnız o tarayıcıda durur; başka bilgisayar ya da kişi görmez, sunucuya gitmez.
- Tarayıcı verisi silinince örnek veri baştan gelir.

Demoda çalışmayanlar
- Kullanıcı adı ve şifreyle giriş, ortak kayıt.
- E-posta gönderme ve alma, WhatsApp, yapay zeka.
- Örnek haber bağlantıları ve sokak haritası internet ister; gerisi internetsiz çalışır.

Tarayıcı: güncel Chrome, Edge, Firefox ya da Safari.
`);
console.log(`hazır: ${cikti} (${inen.size} yazı tipi dosyası)`);
