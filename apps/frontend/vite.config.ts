import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (id.includes("/node_modules/echarts/")) return "charts";
          if (id.includes("/node_modules/zrender/")) return "renderer";
          if (id.includes("/node_modules/antd/")) return "antd";
          if (
            id.includes("/node_modules/rc-") ||
            id.includes("/node_modules/@rc-component/")
          )
            return "controls";
        },
      },
    },
  },
  server: { proxy: { "/api": "http://127.0.0.1:3080" } },
});
