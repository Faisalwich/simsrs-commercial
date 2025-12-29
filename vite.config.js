import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/simsrs-commercial/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      // --- TAMBAHAN PENTING UNTUK MODE DEV ---
      devOptions: {
        enabled: true,
      },
      // ----------------------------------------
      includeAssets: ["favicon.ico", "apple-touch-icon.png", "masked-icon.svg"],
      manifest: {
        name: "SIMRS Pro",
        short_name: "SIMRS",
        description: "Sistem Informasi Manajemen Rumah Sakit",
        theme_color: "#ffffff",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],
});
