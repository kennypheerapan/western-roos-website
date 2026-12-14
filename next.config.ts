import type { NextConfig } from "next";
import preview from './president-preview.config.json';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
if (preview.locked && process.env.VERCEL_ENV === 'production') {
  throw new Error('President review branch cannot be built for Vercel Production. Use the existing project Preview environment.');
}
const config: NextConfig = {
  experimental: { cpus: 2 },
  webpack(config) {
    // Prepare Windows output directories serially before Webpack emits files in parallel.
    if (process.platform === 'win32') {
      config.plugins.push({
        apply(compiler: import('next/dist/compiled/webpack/webpack').webpack.Compiler) {
          compiler.hooks.emit.tap('PrepareWindowsOutput', ({assets}: {assets: object}) => {
            const dirs = new Set(Object.keys(assets).map(name => dirname(resolve(compiler.outputPath, name))));
            for (const dir of dirs) mkdirSync(dir, { recursive: true });
          });
        },
      });
    }
    return config;
  },
  images: { unoptimized: true },
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
    ] }];
  },
};
export default config;
