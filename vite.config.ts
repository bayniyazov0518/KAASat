import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {questionExport} from './src/platform/questionExport';

// The MathKAA build has no accounts, cloud storage or admin panel, so these modules are swapped.
const platformModules = {
  name: 'mathkaa-platform-modules',
  enforce: 'pre' as const,
  resolveId(source: string) {
    const name = /^\.\/(?:lib|views)\/(firebase|firestoreRepo|AdminView)$/.exec(source)?.[1];
    if (!name) return null;
    return path.resolve(__dirname, 'src/platform', `${name}.${name === 'AdminView' ? 'tsx' : 'ts'}`);
  },
};

// The question bank as a data file, so that MathKAA can give these questions as tasks in KAAKlass.
const questionFile = {
  name: 'mathkaa-question-file',
  apply: 'build' as const,
  generateBundle(this: {emitFile: (file: {type: 'asset'; fileName: string; source: string}) => void}) {
    this.emitFile({type: 'asset', fileName: 'questions.json', source: JSON.stringify(questionExport())});
  },
};

export default defineConfig(({mode}) => {
  const platform = mode === 'mathkaa';
  return {
    base: platform ? './' : '/',
    plugins: [
      ...(platform ? [platformModules, questionFile] : []),
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
