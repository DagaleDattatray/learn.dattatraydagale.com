import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({ site: 'https://learn.dattatraydagale.com', integrations: [sitemap()], markdown: { shikiConfig: { theme: 'github-dark-default' } } });
