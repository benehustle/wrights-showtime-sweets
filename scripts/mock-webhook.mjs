import http from "node:http";
import { appendFile } from "node:fs/promises";

http.createServer(async (request, response) => {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (request.method === "OPTIONS") {
    response.writeHead(204).end();
    return;
  }
  if (request.method !== "POST") {
    response.writeHead(405).end();
    return;
  }
  let body = "";
  for await (const chunk of request) body += chunk;
  try {
    const parsed = JSON.parse(body);
    await appendFile("./mock-received.jsonl", `${JSON.stringify(parsed)}\n`);
    response.writeHead(new URL(request.url, "http://localhost").searchParams.get("fail") === "1" ? 500 : 200, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ ok: true }));
  } catch {
    response.writeHead(400).end();
  }
}).listen(8787, "127.0.0.1", () => console.log("Mock webhook listening on port 8787"));
