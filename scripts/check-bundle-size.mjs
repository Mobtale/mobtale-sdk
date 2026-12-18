import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

// First-load budget for the hosted Gig UI. Lazily loaded chunks (hls.js) are reported, not counted.
const defaultBudgetKb = 150;
const budgetKb = Number(process.env.MOBTALE_GIG_UI_BUDGET_KB ?? defaultBudgetKb);
const distDir = process.argv[2] ?? "dist";

const html = readFileSync(join(distDir, "index.html"), "utf8");
const firstLoad = new Set([...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]));
const gzipKb = (file) => gzipSync(readFileSync(join(distDir, file))).length / 1024;

let firstLoadKb = 0;
for (const name of readdirSync(join(distDir, "assets")).filter((n) => /\.(js|css)$/.test(n))) {
  const file = `assets/${name}`;
  const size = gzipKb(file);
  const isFirstLoad = firstLoad.has(file);
  if (isFirstLoad) firstLoadKb += size;
  console.log(`${isFirstLoad ? "first load" : "lazy      "}  ${size.toFixed(1).padStart(7)} KB  ${file}`);
}
console.log(`first load total ${firstLoadKb.toFixed(1)} KB gzipped, budget ${budgetKb} KB`);
if (!(firstLoadKb <= budgetKb)) {
  console.error("Gig UI first load is over budget");
  process.exit(1);
}
