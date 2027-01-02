// Only packaged public assets are eligible for offline use. Do not cache API responses.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile() && x.name !== "sw.js")
  .map((x) => x.parentPath.slice(4) + "/" + x.name)
  .sort();
const hash = createHash("sha256");
for (const path of files) hash.update(path).update(readFileSync("dist" + path));
function service(cacheName, paths) {
  self.addEventListener("install", (event) =>
    event.waitUntil(
      caches.open(cacheName).then((cache) => cache.addAll(paths)),
    ),
  );
  self.addEventListener("activate", (event) =>
    event.waitUntil(
      (async () => {
        for (const name of await caches.keys())
          if (name.startsWith("devmind-static-") && name !== cacheName)
            await caches.delete(name);
        await self.clients.claim();
      })(),
    ),
  );
  self.addEventListener("fetch", (event) => {
    const { request } = event;
    const url = new URL(request.url);
    if (
      request.method !== "GET" ||
      url.origin !== self.location.origin ||
      url.search
    )
      return;
    const path = url.pathname === "/" ? "/index.html" : url.pathname;
    if (paths.includes(path))
      event.respondWith(
        caches
          .open(cacheName)
          .then(async (cache) => (await cache.match(path)) || fetch(request)),
      );
  });
}
writeFileSync(
  "dist/sw.js",
  "(" +
    service.toString() +
    ')("devmind-static-' +
    hash.digest("hex").slice(0, 16) +
    '",' +
    JSON.stringify(files) +
    ")",
);
