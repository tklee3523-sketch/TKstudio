import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const disableHmr =
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env?.DISABLE_HMR === 'true';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // HMR is disabled in AI Studio via DISABLE_HMR env var to prevent flickering during agent edits.
    hmr: !disableHmr,
  },
});
