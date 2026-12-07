import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import { buildSidebarFromTopics } from './src/features/data/loadTopics';

const siteUrl = process.env.SITE_URL ?? 'https://example.github.io';
const basePath = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site: siteUrl,
  base: basePath,
  integrations: [
    starlight({
      title: 'مرجع CCNA 200-301',
      description:
        'مرجع عربي شامل ومبسط لدراسة شهادة Cisco CCNA 200-301 مع رسوم توضيحية وتفاعلات تعليمية ومصادر موثقة.',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'العربية',
          lang: 'ar',
          dir: 'rtl',
        },
      },
      pagefind: true,
      head: [
        {
          tag: 'meta',
          attrs: {
            name: 'color-scheme',
            content: 'light dark',
          },
        },
      ],
      components: {
        PageTitle: './src/components/starlight/PageTitle.astro',
        Footer: './src/components/starlight/Footer.astro',
        Sidebar: './src/components/starlight/Sidebar.astro',
      },
      customCss: [
        '@fontsource/ibm-plex-sans-arabic/400.css',
        '@fontsource/ibm-plex-sans-arabic/500.css',
        '@fontsource/ibm-plex-sans-arabic/600.css',
        '@fontsource/ibm-plex-sans-arabic/700.css',
        '@fontsource/ibm-plex-mono/400.css',
        '@fontsource/ibm-plex-mono/500.css',
        './src/styles/custom.css',
      ],
      sidebar: buildSidebarFromTopics(),
    }),
    react(),
  ],
});
