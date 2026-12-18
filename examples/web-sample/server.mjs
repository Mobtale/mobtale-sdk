import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { handleSampleRequest } from "./lib/handle-sample-request.mjs";
import { readSampleConfig } from "./lib/read-sample-config.mjs";

const here = new URL(".", import.meta.url);
const result = readSampleConfig(process.env);
if (!result.ok) {
  for (const problem of result.problems) console.error(problem);
  process.exit(1);
}
const config = result.config;

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url ?? "/", "http://localhost").pathname;
  const answer = await handleSampleRequest(request.method ?? "GET", pathname, config, {
    readFile: (path) => readFile(new URL(path, here)),
    fetchFn: fetch,
  });
  response.writeHead(answer.status, { "Content-Type": answer.type, "Cache-Control": "no-store" });
  response.end(answer.body);
});

server.listen(config.port, config.host, () => {
  console.log(`Mobtale web sample (${config.environment}) on http://${config.host}:${config.port}`);
});
