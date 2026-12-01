import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative asset URLs so one build works at a domain root
// (piano.libertylinen.com) and under a project subpath (GitHub Pages).
export default defineConfig({
  base: "./",
  plugins: [react()],
});
