// Crea un PDF con le cartelle della tombola, 3 per foglio A4.
// Uso: node cartelle-pdf.mjs [SERIE=5822] [NUMERO_CARTELLE=23] [file.pdf]
// Le cartelle sono le stesse che la pagina index.html genera con quella serie.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const seed = parseInt(process.argv[2] || "5822", 10);
const n = parseInt(process.argv[3] || "23", 10);
const out = resolve(process.argv[4] || join(here, `cartelle-serie-${seed}-${n}.pdf`));

// prende il generatore dalla pagina, per avere esattamente le stesse cartelle
const page = readFileSync(join(here, "index.html"), "utf8");
const code = page.slice(page.indexOf("const rng="), page.indexOf("let ser=null"));
const series = new Function(code + "return series;")();
const cards = [0, 1, 2, 3, 4].flatMap(i => series(seed * 7 + i)).slice(0, n);

const holly = `<svg viewBox="0 0 90 70"><path d="M44 36C30 22 14 26 4 16c4 10-2 16 6 22s20-2 34-2z" fill="#1d7a48"/><path d="M44 36C30 22 14 26 4 16c10 8 26 12 40 20z" fill="#0f5a32"/><path d="M46 36c4-18 20-26 24-34 0 10 10 14 4 22s-16 6-28 12z" fill="#24924f"/><path d="M46 36c4-18 20-26 24-34-6 12-14 22-24 34z" fill="#14683a"/><circle cx="40" cy="42" r="8" fill="#d11b25"/><circle cx="52" cy="44" r="7" fill="#b3141d"/><circle cx="46" cy="52" r="7" fill="#d11b25"/><circle cx="37" cy="39" r="2.5" fill="#fff" opacity=".6"/><circle cx="43" cy="49" r="2" fill="#fff" opacity=".6"/></svg>`;

const card = (c, k) => `<div class="tc">
  <div class="h1">${holly}</div><div class="h2">${holly}</div>
  <div class="tch"><b>Buon Natale</b><span>Tombola · cartella <strong>${k + 1}</strong> · serie ${seed}-${"ABCDE"[Math.floor(k / 6)]}</span></div>
  <div class="tg">${c.flat().map(x => x ? `<span>${x}</span>` : `<span class="e"></span>`).join("")}</div>
  <div class="tcn"><span>Giocatore:</span><small>Maestra Valeria</small></div>
</div>`;

const pages = [];
for (let i = 0; i < cards.length; i += 3) pages.push(cards.slice(i, i + 3).map((c, j) => card(c, i + j)).join(""));

const html = `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Mountains+of+Christmas:wght@700&family=Fredoka:wght@500;600&display=swap" rel="stylesheet">
<style>
@page{size:A4;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Fredoka,sans-serif;color:#2a1a12}
.pg{width:210mm;height:297mm;padding:9mm 10mm;display:flex;flex-direction:column;justify-content:space-between;page-break-after:always;break-after:page}
.pg:last-child{page-break-after:auto;break-after:auto}
.tc{position:relative;height:88mm;background:#fff7e8;border:2.2mm solid #8e1219;border-radius:5mm;padding:4mm 6mm 3mm;outline:.6mm dashed #f2c14e;outline-offset:-3.4mm;display:flex;flex-direction:column}
.h1,.h2{position:absolute;width:20mm;top:-5mm}
.h1{left:-5mm}.h2{right:-5mm;transform:scaleX(-1)}
.tch{display:flex;justify-content:space-between;align-items:baseline;margin:0 8mm 2.5mm;font-size:4.2mm}
.tch b{font:700 10mm/1 "Mountains of Christmas",serif;color:#8e1219}
.tch strong{font-size:6mm;color:#8e1219}
.tg{flex:1;display:grid;grid-template-columns:repeat(9,1fr);grid-template-rows:repeat(3,1fr);border:.8mm solid #8e1219;border-radius:2mm;overflow:hidden}
.tg span{display:grid;place-items:center;font-weight:600;font-size:10mm;border-right:.3mm solid #d9bf9a;border-bottom:.3mm solid #d9bf9a;background:#fff}
.tg span:nth-child(9n){border-right:0}.tg span:nth-child(n+19){border-bottom:0}
.tg span.e{background:radial-gradient(circle at 28% 30%,#fff 0 .5mm,transparent .6mm),radial-gradient(circle at 72% 66%,#fff 0 .4mm,transparent .5mm),radial-gradient(circle at 58% 20%,#fff 0 .35mm,transparent .45mm),radial-gradient(circle at 35% 78%,#fff 0 .3mm,transparent .4mm),#145c35}
.tcn{margin-top:2mm;font-size:4mm;display:flex;justify-content:space-between;align-items:end}
.tcn span{width:60%;border-bottom:.3mm dashed #b89a74}
.tcn small{font-size:3.2mm;color:#6b4a35}
</style></head><body>${pages.map(p => `<div class="pg">${p}</div>`).join("")}</body></html>`;

const dir = mkdtempSync(join(tmpdir(), "tombola-"));
const htmlFile = join(dir, "cartelle.html");
writeFileSync(htmlFile, html);
execFileSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=8000",
  `--print-to-pdf=${out}`, "file://" + htmlFile,
], { stdio: "ignore" });
console.log(`${cards.length} cartelle, serie ${seed}: ${out}`);
