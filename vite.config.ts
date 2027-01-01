import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite-plus";

// Static multi-page site. Everything else (blog, fonts, tokens, agent files) lives in public/
// and is copied to dist/ as is.
export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        spaceBrowser: resolve(__dirname, "space-browser/index.html"),
        rustTaskManager: resolve(__dirname, "rust-task-manager/index.html"),
        about: resolve(__dirname, "about.html"),
        contact: resolve(__dirname, "contact.html"),
        privacy: resolve(__dirname, "privacy.html"),
        developers: resolve(__dirname, "developers.html"),
        notfound: resolve(__dirname, "404.html"),
        blog: resolve(__dirname, "blog/index.html"),
        monthly: resolve(__dirname, "blog/monthly/index.html"),
        ...Object.fromEntries(
          readdirSync(resolve(__dirname, "blog/topic")).map((topic) => [
            "topic_" + topic,
            resolve(__dirname, "blog/topic", topic, "index.html"),
          ]),
        ),
        // blog index pages 2, 3, ...
        ...Object.fromEntries(
          (existsSync(resolve(__dirname, "blog/page")) ? readdirSync(resolve(__dirname, "blog/page")) : []).map((n) => ["blog_page_" + n, resolve(__dirname, "blog/page", n, "index.html")]),
        ),
        ...Object.fromEntries(
          readdirSync(resolve(__dirname, "blog"))
            .filter((f) => f.endsWith(".html") && f !== "index.html")
            .map((f) => ["blog_" + f.slice(0, -5), resolve(__dirname, "blog", f)]),
        ),
      },
    },
  },
});
