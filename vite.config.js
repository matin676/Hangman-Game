import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Dev-only plugin to serve /api/gemini locally without exposing secrets to the client bundle
function localApiDevPlugin() {
  return {
    name: "local-api-dev-middleware",
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), "");
      for (const [key, value] of Object.entries(env)) {
        if (!(key in process.env)) {
          process.env[key] = value;
        }
      }

      server.middlewares.use("/api/gemini", async (req, res, next) => {
        try {
          const { default: apiHandler } = await import("./api/gemini.js");
          await apiHandler(req, res);
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApiDevPlugin()],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: "build",
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          swr: ["swr"],
        },
      },
    },
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    sourcemap: false,
    chunkSizeWarningLimit: 500,
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react-router-dom", "swr"],
  },
});
