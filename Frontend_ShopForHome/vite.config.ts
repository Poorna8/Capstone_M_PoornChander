import { defineConfig } from 'vite';

export default defineConfig({
  optimizeDeps: {
    exclude: ['@angular/core', '@angular/common', '@angular/router']
  },
  cacheDir: './.vite_cache'
});
