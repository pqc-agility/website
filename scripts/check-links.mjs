// Fails the build when a page links to a page, file, or heading that does not exist in dist/.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const base = (process.env.SITE_BASE ?? "/website").replace(/\/$/, "");
const pages = readdirSync("dist", { recursive: true }).map(String).filter((f) => f.endsWith(".html"));
const html = (file) => readFileSync(file, "utf8");
let broken = 0;
for (const page of pages) {
  const path = page.replaceAll("\\", "/");
  const at = new URL(`https://site.invalid${base}/${path.replace(/index\.html$/, "")}`);
  for (const [, href] of html(join("dist", page)).matchAll(/<(?:a|link|script|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
    const url = new URL(href.replaceAll("&amp;", "&"), at);
    if (url.origin !== at.origin || path === "404.html" && href.startsWith("#")) continue;
    let file = url.pathname.startsWith(`${base}/`) ? join("dist", decodeURIComponent(url.pathname.slice(base.length))) : "";
    if (file && existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    const anchor = decodeURIComponent(url.hash.slice(1));
    if (!file || !existsSync(file) || (anchor && !html(file).includes(`id="${anchor}"`))) {
      console.error(`${path}: broken link ${href}`);
      broken++;
    }
  }
}
console.log(`links checked on ${pages.length} pages, ${broken} broken`);
process.exit(broken ? 1 : 0);
