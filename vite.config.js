import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

// Three separate sites built from one repo, sharing components/utils via
// src/shared. Each has its own HTML entry and its own JS bundle — they do
// not share client-side routing or navigation with one another.
//   /              -> public buyer-facing site
//   /owners/       -> shop-owner site (signup, onboarding, dashboard)
//   /admin/        -> admin site (verification, reports, feedback)
// In production, deploy each output as its own site/subdomain
// (e.g. foneyard.com, owners.foneyard.com, admin.foneyard.com).
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        owners: resolve(__dirname, "owners/index.html"),
        admin: resolve(__dirname, "admin/index.html"),
      },
    },
  },
});
