
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // In development, the browser talks to Vite, and Vite forwards API calls to Express.
    proxy: {
      "/api": "http://localhost:4000",
      "/og": "http://localhost:4000",
    },
  },
});