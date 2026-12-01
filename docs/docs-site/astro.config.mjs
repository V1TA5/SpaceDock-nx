import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://docs.spacedock.info',
  integrations: [
    starlight({
      title: 'SpaceDock Docs',
      description: 'Documentation for the SpaceDock mod hosting platform',
      logo: {
        src: './src/assets/logo.svg',
        alt: 'SpaceDock Logo',
      },
      sidebar: [
        {
          label: 'Documentation',
          items: [
            { label: 'Getting Started', link: '/getting-started/' },
            { label: 'API Reference', link: '/api/' },
            { label: 'Components', link: '/components/' },
          ],
        },
        {
          label: 'Python API',
          link: '/api-docs/'
        }
      ],
      social: [
        {
          label: 'GitHub',
          icon: 'github',
          href: 'https://github.com/KSP-SpaceDock/SpaceDock',
        },
      ],
      editLink: {
        base: 'https://github.com/KSP-SpaceDock/SpaceDock/edit/master/docs/docs-site/src/content/docs/',
      },
      lastUpdated: true,
    }),
  ],
});
