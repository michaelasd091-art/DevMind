import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// O site é hospedado em GitHub Pages como projeto (/DevMind/).
// Em produção, o base precisa refletir o nome do repositório.
export default defineConfig(({ command }) => ({
  // dev e preview servem em "/"; somente o build usa o subcaminho do Pages
  base: command === "serve" ? "/" : "/DevMind/",
  plugins: [react()],
  build: { target: "es2022", outDir: "dist", assetsInlineLimit: 2048 },
  server: { port: 5173 },
}));
