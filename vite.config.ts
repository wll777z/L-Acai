import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base:'./',
  plugins:[tailwindcss()],
  build:{
    rollupOptions:{
      onwarn(warning, warn) {
        if (warning.code==='MODULE_LEVEL_DIRECTIVE' && warning.id?.includes('/node_modules/framer-motion/')) return;
        warn(warning);
      },
      output:{
        manualChunks(id) {
          if (id.includes('/node_modules/gsap/')) return 'gsap';
          if (/\/node_modules\/(?:react|react-dom|scheduler)\//.test(id)) return 'react';
        },
      },
    },
  },
});
