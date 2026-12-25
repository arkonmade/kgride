import { cpSync, existsSync } from "node:fs";
import { defineConfig } from "vite";
export default defineConfig({
  plugins: [
    {
      name: "world-only",
      writeBundle(options) {
        if (existsSync("public/city"))
          cpSync("public/city", options.dir + "/city", { recursive: true });
        cpSync("public/world", options.dir + "/world", { recursive: true });
      },
      configureServer(server) {
        server.middlewares.use("/sample-reference-images", (_req, res) => {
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
});
