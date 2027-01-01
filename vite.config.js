import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  plugins: [{
    name: 'henglish-classroom-endpoint',
    transformIndexHtml(html) {
      const value = process.env.HENGLISH_CLASSROOM_API?.trim();
      if (!value) return html; // Preserve the meta value in index.html by default.
      if (value !== '/api/classroom') {
        const u = new URL(value);
        if (u.protocol !== 'https:' || u.username || u.password || u.search || u.hash) {
          throw new Error('HENGLISH_CLASSROOM_API must be an HTTPS endpoint or /api/classroom.');
        }
      }
      return html.replace(/(<meta name="henglish-classroom-api" content=")[^"]*(")/, (_, before, after) =>
        before + value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + after);
    }
  }],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    manifest: false,
    target: 'es2022',
    minify: 'terser',
    // Keep the exact CSS cascade and values. JS local names are mangled, NOT object properties or storage keys.
    cssMinify: false,
    assetsInlineLimit: 0,
    terserOptions: {
      compress: { defaults: false, dead_code: true, drop_debugger: true, passes: 1 },
      mangle: { toplevel: true, properties: false },
      format: { comments: false, ascii_only: false }
    },
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app-[hash].js',
        chunkFileNames: 'assets/c-[hash].js',
        assetFileNames: 'assets/a-[hash][extname]',
        manualChunks(id) {
          // Small real ESM factory chunks. The registry invokes factories in the original order.
          if (id.includes('/src/') && id.endsWith('.js') && !id.endsWith('/main.js')) {
            const m=id.match(/\/src\/(?:core|engines|modules\/[^/]+)\/([^/]+)\.js$/);
            if(m) return 'm-'+m[1];
          }
          // The LC iframe template remains a truly lazy dynamic import, not a startup dependency.
        }
      }
    }
  }
});
