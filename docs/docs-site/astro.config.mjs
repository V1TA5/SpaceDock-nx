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
            { label: 'OpenAPI Spec', link: '/openapi/' },
            { label: 'Components', link: '/components/' },
            {
              label: 'Architecture',
              items: [
                { label: 'System Architecture', link: '/architecture/system/' },
                { label: 'Backend Architecture', link: '/architecture/backend/' },
                { label: 'Frontend Architecture', link: '/architecture/frontend/' },
              ],
            },
            {
              label: 'Frontend',
              items: [
                { label: 'Development Guide', link: '/frontend-development/' },
                { label: 'Frontend Stack', link: '/frontend-stack/' },
                { label: 'Frontend Performance', link: '/frontend-performance/' },
                { label: 'Migration Guide', link: '/frontend-migration/' },
              ],
            },
            {
              label: 'Deployment',
              items: [
                { label: 'Production Deployment', link: '/deployment/' },
                { label: 'Docker Swarm', link: '/deployment-swarm/' },
              ],
            },
            { label: 'Matomo Integration', link: '/matomo-integration/' },
            { label: 'Testing', link: '/testing/' },
            { label: 'Configuration Reference', link: '/configuration/' },
            { label: 'Database Schema', link: '/database-schema/' },
            { label: 'Observability Stack', link: '/observability/' },
            { label: 'Doc System', link: '/doc-system/' },
            { label: 'Contributing', link: '/contributing/' },
            { label: 'FAQ', link: '/faq/' },
            { label: 'Changelog', link: '/changelog/' },
          ],
        },
        {
          label: 'Python API',
          link: '/api-docs/'
        },
        {
          label: 'TypeScript Docs',
          link: '/typedoc/'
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
