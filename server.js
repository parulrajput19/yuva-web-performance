import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, "public");
const DEFAULT_PORT = Number(process.env.PORT || 4173);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2"
};

const COMPRESSIBLE_EXTS = new Set([".html", ".css", ".js", ".json", ".svg"]);

export function createAppServer(publicDir = PUBLIC_DIR) {
  return http.createServer((req, res) => {
    const reqPath = (req.url || "/").split("?")[0];
    let safePath = reqPath === "/" ? "/index.html" : reqPath;
    if (safePath === "/favicon.ico") {
      safePath = "/favicon.svg";
    }
    const fullPath = path.normalize(path.join(publicDir, safePath));

    if (!fullPath.startsWith(publicDir)) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    fs.readFile(fullPath, (err, content) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
        return;
      }

      const ext = path.extname(fullPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || "application/octet-stream";
      const etag = `"${crypto.createHash("sha1").update(content).digest("hex").slice(0, 16)}"`;

      if (req.headers["if-none-match"] === etag) {
        res.writeHead(304, { ETag: etag });
        res.end();
        return;
      }

      const cacheControl =
        ext === ".html"
          ? "public, max-age=0, must-revalidate"
          : "public, max-age=31536000, immutable";

      const headers = {
        "Content-Type": contentType,
        "Cache-Control": cacheControl,
        ETag: etag,
        Vary: "Accept-Encoding",
        "X-Content-Type-Options": "nosniff"
      };

      const acceptEncoding = String(req.headers["accept-encoding"] || "");
      if (COMPRESSIBLE_EXTS.has(ext) && content.length > 256) {
        if (acceptEncoding.includes("br")) {
          zlib.brotliCompress(content, (zErr, compressed) => {
            if (zErr) {
              res.writeHead(200, headers);
              res.end(content);
              return;
            }
            headers["Content-Encoding"] = "br";
            res.writeHead(200, headers);
            res.end(compressed);
          });
          return;
        }
        if (acceptEncoding.includes("gzip")) {
          zlib.gzip(content, (zErr, compressed) => {
            if (zErr) {
              res.writeHead(200, headers);
              res.end(content);
              return;
            }
            headers["Content-Encoding"] = "gzip";
            res.writeHead(200, headers);
            res.end(compressed);
          });
          return;
        }
      }

      res.writeHead(200, headers);
      res.end(content);
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const server = createAppServer();
  server.listen(DEFAULT_PORT, "127.0.0.1", () => {
    console.log(`Yuva optimized server running at http://127.0.0.1:${DEFAULT_PORT}`);
  });
}
