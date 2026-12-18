import { copyFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";

const source = process.env.MOBTALE_BACKEND_SPEC ?? "../mobtale-backend/api/openapi.yaml";
const target = "packages/api-client/openapi.yaml";

if (!existsSync(source)) {
  console.error(`Spec not found at ${source}. Clone mobtale-backend next to this repo or set MOBTALE_BACKEND_SPEC.`);
  process.exit(1);
}
copyFileSync(source, target);
execSync("npm run generate -w @mobtale/api-client", { stdio: "inherit" });
console.log(`Synced ${source} and regenerated types.`);
