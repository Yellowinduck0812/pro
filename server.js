const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const tourismHandler = require("./api/tourism");

const root = __dirname;
const staticRoot = path.join(root, "public");
try {
  const envText = fs.readFileSync(path.join(root, ".env.local"), "utf8");
  for (const line of envText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
  }
} catch { /* .env.local is optional while using demo data. */ }
const port = Number(process.env.PORT || 4173);
const mime = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8" };

http.createServer((request, response) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  if (requestUrl.pathname === "/api/tourism") {
    return tourismHandler(request, {
      setHeader:(...args)=>response.setHeader(...args),
      status(code){response.statusCode=code;return this;},
      json(body){response.setHeader("Content-Type","application/json; charset=utf-8");response.end(JSON.stringify(body));return this;}
    });
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { "Content-Type":"text/plain; charset=utf-8" });
    return response.end("Method not allowed");
  }
  let requestedPath;
  try { requestedPath = decodeURIComponent(requestUrl.pathname); } catch { response.writeHead(400); return response.end("Bad path"); }
  if (requestedPath === "/") requestedPath = "/index.html";
  const filePath = path.resolve(staticRoot, `.${requestedPath}`);
  if (!filePath.startsWith(staticRoot + path.sep)) { response.writeHead(403); return response.end("Forbidden"); }
  fs.readFile(filePath, (error, content) => {
    if (error) { response.writeHead(404); return response.end("Not found"); }
    response.writeHead(200, { "Content-Type":mime[path.extname(filePath)] || "application/octet-stream" });
    if (request.method === "HEAD") return response.end();
    response.end(content);
  });
}).listen(port, () => console.log(`Weather Trip: http://localhost:${port}`));


