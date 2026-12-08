import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" để chạy được ở đường dẫn con của GitHub Pages (/Web-revise-Tu-Tuong-HCM/)
export default defineConfig({
  plugins: [react()],
  base: "./",
});
