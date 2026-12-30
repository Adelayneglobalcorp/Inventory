import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    // Solo en local: pruebas de «Importar desde WhatsApp» sin publicar la función dropbox-zip.
    // El navegador pide la carpeta aquí y sigue la redirección al .zip (que sí tiene CORS).
    proxy: {
      "/__dropbox": {
        target: "https://www.dropbox.com",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/__dropbox/, ""),
        headers: { "User-Agent": "Mozilla/5.0" },
      },
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
