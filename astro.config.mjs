import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';

const isCloudflare = process.env.DEPLOY_TARGET === 'cloudflare';
const site = (process.env.SITE_URL || 'https://visak.ai').replace(/\/$/, '');
const rawBase = process.env.BASE_PATH || '/';
const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  output: 'static',
  adapter: isCloudflare ? cloudflare() : undefined,
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          vi: 'vi'
        }
      },
      filter: (page) => !page.includes('/404') && !page.includes('/admin')
    })
  ],
  build: {
    assets: 'assets',
    inlineStylesheets: 'never'
  },
  vite: {
    build: {
      cssMinify: true,
      minify: 'esbuild'
    }
  }
});
