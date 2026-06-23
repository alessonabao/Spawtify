import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // Allowing the server to be accessible externally (hosted on network)
    strictPort: true, // Ensuring the specified port must be used (no fallback to another port)
    port: 8000, // Specifying the port to run the development server
    allowedHosts: true // Allowing all hosts for server access
  },
  preview: {
    host: true, // Enabling preview mode for external access
    strictPort: true, // Ensuring the preview port is strictly used
    port: 4173, // Specifying the port for preview mode
    allowedHosts: true // Allowing all hosts for preview access
  }
});
