import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { defineConfig } from "vite";
import { cellMarkup } from "./src/markup.js";

const PAGES_BASE = "/wrights-showtime-sweets/";

function rewriteUrl(url) {
  if (!url) return url;
  if (
    url.startsWith("#") ||
    url.startsWith("data:") ||
    url.startsWith("mailto:") ||
    url.startsWith("tel:") ||
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith(PAGES_BASE)
  ) {
    return url;
  }
  if (url.startsWith("./")) return PAGES_BASE + url.slice(2);
  if (url.startsWith("/")) return url;
  return PAGES_BASE + url;
}

function absolutize404(html) {
  let next = html.replace(/\s(href|src)="([^"]*)"/g, (match, attr, url) => {
    return ` ${attr}="${rewriteUrl(url)}"`;
  });
  next = next.replace(/\ssrcset="([^"]*)"/g, (match, value) => {
    const rewritten = value.split(",").map((part) => {
      const bits = part.trim().split(/\s+/);
      if (!bits[0]) return part.trim();
      bits[0] = rewriteUrl(bits[0]);
      return bits.join(" ");
    }).join(", ");
    return ` srcset="${rewritten}"`;
  });
  return next;
}

export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "wrights-runs",
      transformIndexHtml(html) {
        const cells = cellMarkup();
        return html.replace(/<div class="run"([^>]*)>\s*<\/div>/g, (match, attrs) => {
          return `<div class="run"${attrs}>${cells}</div>`;
        });
      },
    },
    {
      name: "wrights-404-absolute",
      apply: "build",
      closeBundle() {
        const file = resolve("dist/404.html");
        const html = readFileSync(file, "utf8");
        if (/<base[\s>]/i.test(html)) {
          throw new Error("404.html must not include a base tag");
        }
        writeFileSync(file, absolutize404(html));
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve("index.html"),
        shows: resolve("shows.html"),
        lollies: resolve("lollies.html"),
        story: resolve("story.html"),
        book: resolve("book.html"),
        contact: resolve("contact.html"),
        privacy: resolve("privacy.html"),
        terms: resolve("terms.html"),
        notfound: resolve("404.html"),
      },
    },
  },
});
