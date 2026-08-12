import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
  build: {
    target: "es2020",
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id || !id.includes("node_modules")) return;
          if (id.includes("recharts")) return "vendor-recharts";
          if (id.includes("lucide-react")) return "vendor-lucide";
          if (id.includes("@tanstack/react-query")) return "vendor-react-query";
          if (id.includes("react-hot-toast")) return "vendor-toast";
          if (id.includes("framer-motion")) return "vendor-framer-motion";
          if (id.includes("date-fns")) return "vendor-date-fns";
          return "vendor";
        },
      },
    },
  },
});
