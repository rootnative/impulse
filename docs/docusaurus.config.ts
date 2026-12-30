import type * as Preset from '@docusaurus/preset-classic'
import type { Config } from '@docusaurus/types'
import { analyticsScript } from './analytics'

// Docusaurus resolves `baseUrl` for `favicon` and `themeConfig.image`, but not
// for `headTags` hrefs — those are emitted verbatim, so they have to be built
// from the same constant rather than hard-coded.
const baseUrl = '/impulse/'

// Inter is in `static/fonts/` and the page preloads it, so the first paint has
// it. A font that loads late changes the line breaks and moves the page. The
// files and the ranges are from `@fontsource-variable/inter` 5.3.2.
const interFontFaces = ['latin', 'latin-ext']
  .map(
    (subset) => `@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-display: swap;
  font-weight: 100 900;
  src: url(${baseUrl}fonts/inter-${subset}-wght-normal.woff2) format('woff2');
  unicode-range: ${
    subset === 'latin'
      ? 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
      : 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF'
  };
}`,
  )
  .join('\n')

const config: Config = {
  title: 'Impulse',
  tagline: 'Declarative gestures for React Native, built on Gesture Handler',
  url: 'https://rootnative.org',
  baseUrl,
  // GitHub Pages serves a page at its address with a final slash and sends
  // the address without one there with a 301. The links, the canonical tags
  // and the sitemap must name the final address.
  trailingSlash: true,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',

  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  // A PNG, not an `.ico`. `scripts/build-brand.mjs` carries a hand-written PNG
  // encoder and no ICO writer, and every browser in the support band reads a
  // PNG favicon. Adding an `.ico` means porting `inertia`'s `buildIco`.
  favicon: 'img/favicon.png',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  headTags: [
    {
      tagName: 'link',
      attributes: {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: `${baseUrl}img/favicon.png`,
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'preload',
        as: 'font',
        type: 'font/woff2',
        href: `${baseUrl}fonts/inter-latin-wght-normal.woff2`,
        crossorigin: 'anonymous',
      },
    },
    {
      tagName: 'style',
      attributes: {},
      innerHTML: interFontFaces,
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'preconnect',
        href: 'https://fonts.googleapis.com',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossorigin: 'anonymous',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap',
      },
    },
    {
      tagName: 'script',
      attributes: {},
      innerHTML: analyticsScript,
    },
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          routeBasePath: '/',
          editUrl: 'https://github.com/rootnative/impulse/edit/main/docs/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        docsRouteBasePath: '/',
        indexBlog: false,
      },
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Impulse',
      logo: {
        alt: 'Impulse',
        src: 'img/logo.svg',
        srcDark: 'img/logo-dark.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docs',
          label: 'Docs',
          position: 'left',
        },
        {
          href: 'https://rootnative.org/impulse/example/',
          label: 'Example',
          position: 'right',
        },
        {
          href: 'https://github.com/rootnative/impulse',
          position: 'right',
          className: 'navbar-github-link',
          'aria-label': 'GitHub repository',
        },
      ],
    },
    footer: {
      links: [
        {
          title: 'Docs',
          items: [{ label: 'Introduction', to: '/introduction' }],
        },
        {
          title: 'More',
          items: [
            {
              label: 'Example app',
              href: 'https://rootnative.org/impulse/example/',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/rootnative/impulse',
            },
            {
              label: 'npm',
              href: 'https://www.npmjs.com/package/@rootnative/impulse',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} RootNative — MIT Licensed`,
    },
    prism: {
      additionalLanguages: ['bash'],
    },
  } satisfies Preset.ThemeConfig,
}

export default config
