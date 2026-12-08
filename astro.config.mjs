import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import { buildSidebarFromTopics } from './src/features/data/loadTopics';

const siteUrl = process.env.SITE_URL ?? 'https://example.github.io';
const basePath = process.env.BASE_PATH ?? '/';
const normalizedBase = basePath.replace(/\/+$/, '');
const canonicalSiteUrl = `${siteUrl.replace(/\/+$/, '')}${normalizedBase}/`;

const websiteJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'مرجع CCNA 200-301 العربي',
  alternateName: 'CCNA Reference Hub',
  inLanguage: 'ar',
  url: canonicalSiteUrl,
  description:
    'مرجع عربي شامل ومبسط لدراسة شهادة Cisco CCNA 200-301 مع رسوم ومحاكيات تفاعلية ومصادر رسمية موثقة.',
});

export default defineConfig({
  site: siteUrl,
  base: basePath,
  integrations: [
    starlight({
      title: 'مرجع CCNA 200-301',
      description:
        'مرجع عربي شامل ومبسط لدراسة شهادة Cisco CCNA 200-301 مع رسوم توضيحية وتفاعلات تعليمية ومصادر موثقة.',
      favicon: '/favicon.svg',
      logo: {
        src: './src/assets/logo.svg',
        alt: 'شعار مرجع CCNA 200-301 العربي',
      },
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
          tag: 'link',
          attrs: {
            rel: 'icon',
            type: 'image/svg+xml',
            href: `${normalizedBase}/favicon.svg?v=2`,
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'apple-touch-icon',
            href: `${normalizedBase}/icons/icon-192.png`,
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'color-scheme',
            content: 'light dark',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'theme-color',
            content: '#0f172a',
            media: '(prefers-color-scheme: dark)',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'theme-color',
            content: '#0369a1',
            media: '(prefers-color-scheme: light)',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'robots',
            content: 'index, follow',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'keywords',
            content:
              'CCNA 200-301, شرح CCNA بالعربي, شبكات الحاسب, OSI Model, TCP/IP, Subnetting, IPv6, VLAN, 802.1Q, STP, OSPF, NAT, ACL, Cisco',
          },
        },
        {
          tag: 'meta',
          attrs: {
            property: 'og:locale',
            content: 'ar_AR',
          },
        },
        {
          tag: 'meta',
          attrs: {
            property: 'og:type',
            content: 'website',
          },
        },
        {
          tag: 'meta',
          attrs: {
            property: 'og:site_name',
            content: 'مرجع CCNA 200-301 العربي',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'twitter:card',
            content: 'summary',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'manifest',
            href: `${normalizedBase}/site.webmanifest`,
          },
        },
        {
          tag: 'script',
          attrs: {
            type: 'application/ld+json',
          },
          content: websiteJsonLd,
        },
      ],
      components: {
        Header: './src/components/starlight/Header.astro',
        SiteTitle: './src/components/starlight/SiteTitle.astro',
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
