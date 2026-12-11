import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" keeps asset paths relative, so the build works from any folder
// (GitHub Pages, Vercel, or a static host).
export default defineConfig({
  plugins: [react()],
  base: "./",
});
