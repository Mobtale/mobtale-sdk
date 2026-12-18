import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

// Usage: check-file-size.mjs <file> <budget env var> <default budget KB>
const [file, budgetVar, defaultBudgetKb] = process.argv.slice(2);
if (!file || !budgetVar || !defaultBudgetKb) {
  console.error("usage: check-file-size.mjs <file> <budget env var> <default budget KB>");
  process.exit(2);
}
const budgetKb = Number(process.env[budgetVar] ?? defaultBudgetKb);
const sizeKb = gzipSync(readFileSync(file)).length / 1024;
console.log(`${file}: ${sizeKb.toFixed(1)} KB gzipped, budget ${budgetKb} KB`);
if (!(sizeKb <= budgetKb)) {
  console.error(`${file} is over budget`);
  process.exit(1);
}
