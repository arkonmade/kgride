import { cpSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { defineConfig } from "vite";
export default defineConfig(({ mode }) => ({
  server: { watch: { ignored: ["**/data/**", "**/docs/licenses/**"] } },
  plugins: [
    {
      name: "world-only",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          return mode === "beta"
            ? execFileSync("git", ["show", "HEAD:index.html"], {
                encoding: "utf8",
              }).replace(
                "<head>",
                '<head><meta name="build" content="kgride-private-review">',
              )
            : html;
        },
      },
      writeBundle(options) {
        for (const file of [
          "Apache-2.0",
          "CDLA-Permissive-2.0",
          "ODbL-1.0",
          "NOTICE",
        ])
          cpSync(
            "docs/licenses/" + file + ".txt",
            options.dir + "/" + file + ".txt",
          );
        cpSync("public/activity.bin", options.dir + "/activity.bin");
        cpSync(
          "node_modules/three/LICENSE",
          options.dir + "/THREE-LICENSE.txt",
        );
        cpSync("docs/ASSETS.md", options.dir + "/CREDITS.md");
        if (existsSync("public/city"))
          cpSync("public/city", options.dir + "/city", { recursive: true });
        cpSync("public/world", options.dir + "/world", { recursive: true });
      },
      configureServer(server) {
        for (const route of [
          "/experiments",
          "/data/capture692",
          "/data/capture693",
          "/data/geo691",
          "/public/sample-reference-images",
          "/kg-review-images",
          "/public/kg-review-images",
          "/sample-reference-images",
        ])
          server.middlewares.use(route, (_req, res) => {
            res.statusCode = 404;
            res.end();
          });
      },
    },
  ],
  build: {
    copyPublicDir: false,
    rollupOptions: { output: { manualChunks: { three: ["three"] } } },
  },
}));
