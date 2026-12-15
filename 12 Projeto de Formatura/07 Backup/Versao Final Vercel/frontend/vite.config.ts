import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const srcDir = path.resolve(__dirname, "src");

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const devPort = Number(env["VITE_DEV_PORT"] || 5173);

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": srcDir,
      },
    },
    server: {
      port: Number.isInteger(devPort) && devPort > 0 ? devPort : 5173,
      strictPort: false,
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes("node_modules")) return undefined;

            if (id.includes("@tanstack/react-query")) return "query";
            if (id.includes("@mui/x-data-grid")) return "mui-x-data-grid";
            if (id.includes("@mui/x-date-pickers")) return "mui-x-date-pickers";
            if (id.includes("@mui/lab")) return "mui-lab";
            if (id.includes("@mui/icons-material")) return "mui-icons";
            if (id.includes("@mui/material")) return "mui-material";
            if (id.includes("@mui/system")) return "mui-system";
            if (id.includes("@mui/base")) return "mui-base";
            if (id.includes("@mui/utils")) return "mui-system";
            if (id.includes("@mui/private-theming")) return "mui-private-theming";
            if (id.includes("@mui/styled-engine")) return "mui-styled-engine";
            if (id.includes("@emotion/")) return "emotion";
            if (id.includes("dayjs")) return "dayjs";
            if (id.includes("react-router-dom")) return "react-router";
            if (id.includes("react-dom")) return "react-dom";
            if (id.includes("/react/")) return "react-core";
            return undefined;
          },
        },
      },
    },
  };
});
