import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// O site é hospedado em GitHub Pages como projeto (/DevMind/).
// Em produção, o base precisa refletir o nome do repositório.
export default defineConfig(({ command, isPreview }) => ({
  // Só o dev (vite) serve na raiz "/". Build E preview usam o subcaminho do
  // Pages: o `vite preview` re-executa o config com command "serve", por isso
  // o teste precisa olhar isPreview — sem isso o preview servia o dist em "/"
  // enquanto o index.html referenciava /DevMind/assets/... (404).
  base: command === "serve" && !isPreview ? "/" : "/DevMind/",
  plugins: [react()],
  build: { target: "es2022", outDir: "dist", assetsInlineLimit: 2048 },
  server: { port: 5173 },
}));
