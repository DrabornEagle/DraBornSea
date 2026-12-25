import { build } from 'esbuild'
await build({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  minify: true,
  legalComments: 'eof',
  outfile: 'web/app.js',
  jsx: 'automatic',
  jsxImportSource: 'preact',
  target: ['chrome99', 'safari15.4'],
  define: { 'process.env.NODE_ENV': '"production"' },
})
