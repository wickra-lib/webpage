import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { applySeo, faqLd, LANGUAGES, sitemapItems, type SeoSite } from './seo'
import wasm from 'vite-plugin-wasm'
import topLevelAwait from 'vite-plugin-top-level-await'

// JSON-LD structured data (Organization + SoftwareApplication) so search
// engines and LLM crawlers can resolve the project's entity, ownership, and
// where it is published. Emitted once in the document <head> below.
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://wickra.org/#organization',
      name: 'Wickra',
      url: 'https://wickra.org/',
      logo: 'https://wickra.org/wickra-mark.svg',
      email: 'support@wickra.org',
      sameAs: [
        'https://github.com/wickra-lib',
        'https://github.com/wickra-lib/wickra',
        'https://docs.wickra.org/',
        'https://crates.io/crates/wickra',
        'https://pypi.org/project/wickra/',
        'https://www.npmjs.com/package/wickra',
        'https://www.nuget.org/packages/Wickra',
        'https://central.sonatype.com/artifact/org.wickra/wickra',
        'https://pkg.go.dev/github.com/wickra-lib/wickra-go/v2',
        'https://wickra-lib.r-universe.dev',
      ],
    },
    {
      '@type': 'SoftwareApplication',
      '@id': 'https://wickra.org/#software',
      name: 'Wickra',
      url: 'https://wickra.org/',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Windows, macOS, Linux, WebAssembly',
      programmingLanguage: ['Rust', 'Python', 'JavaScript', 'WebAssembly', 'C', 'C++', 'C#', 'Go', 'Java', 'R'],
      description:
        'Streaming-first technical indicators. Native Rust, Python, Node.js, WASM + C ABI hub → C, C++, C#, Go, Java, R. Same code for backtesting and live ticks.',
      license: 'https://github.com/wickra-lib/wickra#license',
      publisher: { '@id': 'https://wickra.org/#organization' },
    },
  ],
}

// Per-page canonical, description (<= 155 characters), og/twitter tags and
// JSON-LD; see seo.ts. The API pages carry their own titles in frontmatter.
const SEO: SeoSite = {
  host: 'https://wickra.org',
  name: 'Wickra',
  software: 'https://wickra.org/#software',
  crumbs: (rel, _page, title, url) => {
    const lang = LANGUAGES[rel.match(/^api\/([\w-]+)\.md$/)?.[1] ?? '']
    return lang ? [{ name: 'API', url: 'https://wickra.org/api/rust' }, { name: lang, url }] : [{ name: title, url }]
  },
  // The home page's "Frequently asked" questions as FAQPage data.
  extraLd: (rel, _page, src) => {
    const faq = rel === 'index.md' ? faqLd(src, 3) : undefined
    return faq ? [faq] : []
  },
}

export default defineConfig({
  title: 'Wickra',
  description:
    'Streaming-first technical indicators: 515 indicators from one Rust core, native in Python, Node.js, WASM, C, C++, C#, Go, Java and R — backtest and live.',
  lang: 'en-US',
  cleanUrls: true,

  // VitePress prefetches the page chunk of every link in view
  // (/assets/<page>.md.<hash>.js). With Cloudflare's Speed Brain on, a prefetch
  // that misses the edge cache is answered 503, and Search Console counted those
  // as server errors on 40 % of Googlebot's requests. Pages load their chunk on
  // navigation instead.
  router: { prefetchLinks: false },

  // Served at the domain root (wickra.org via Cloudflare Pages), so the base is
  // '/'. Do NOT reintroduce a '/<repo>/' sub-path — that was only needed for the
  // old GitHub Pages preview.
  base: '/',

  // Sitemap is emitted into the build output by VitePress' built-in generator
  // (no extra dependency); CF Pages serves dist/sitemap.xml at the domain root.
  // robots.txt points discovery here.
  sitemap: { hostname: 'https://wickra.org', transformItems: sitemapItems },

  // README.md is repo documentation, not a site page — keep it out of the build
  // so it never becomes a /README route or a stray sitemap entry.
  srcExclude: ['README.md'],

  head: [
    // SVG favicon first: modern browsers prefer the scalable mark, which fills
    // the tab edge-to-edge. The .ico/.png below are rendered from the same
    // transparent mark (not the dark-square avatar), so the hexagon is large at
    // every size instead of floating in padding. .ico is the legacy fallback.
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/wickra-mark.svg' }],
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: 'any' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16.png' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' }],
    // PWA manifest with 192/512 maskable PNGs so Android / installable contexts
    // get a real icon instead of a generic placeholder.
    ['link', { rel: 'manifest', href: '/site.webmanifest' }],
    ['meta', { name: 'theme-color', content: '#0ea5e9' }],
    ['meta', { property: 'og:type', content: 'website' }],
    // og:title / og:description / twitter:* are per page (seo.ts). The social
    // card is 1200x630; the large og-banner.webp stays for READMEs that embed it.
    ['meta', { property: 'og:image', content: 'https://wickra.org/og-card.jpg' }],
    ['meta', { property: 'og:image:type', content: 'image/jpeg' }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'Wickra — streaming-first technical indicators.' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: 'https://wickra.org/og-card.jpg' }],
    ['meta', { name: 'twitter:image:alt', content: 'Wickra — streaming-first technical indicators.' }],
    ['script', { type: 'application/ld+json' }, JSON.stringify(structuredData)],
  ],

  transformPageData(pageData, ctx) {
    applySeo(pageData, ctx, SEO)
  },

  themeConfig: {
    siteTitle: 'Wickra',
    logo: { src: '/wickra-mark.svg', alt: 'Wickra', width: 30, height: 30 },

    // Shared top-level nav, kept 1:1 with the docs site (docs.wickra.org).
    // On-site targets are relative (SPA navigation); targets that live on the
    // docs site are absolute. The docs site mirrors this list with the
    // resolution flipped.
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Demo', link: '/demo' },
      { text: 'Live', link: 'https://live.wickra.org' },
      { text: 'Benchmarks', link: '/benchmarks' },
      { text: 'Overview', link: 'https://docs.wickra.org/overview' },
      {
        text: 'Quickstart',
        items: [
          { text: 'Rust quickstart', link: 'https://docs.wickra.org/Quickstart-Rust' },
          { text: 'Python quickstart', link: 'https://docs.wickra.org/Quickstart-Python' },
          { text: 'Node quickstart', link: 'https://docs.wickra.org/Quickstart-Node' },
          { text: 'WASM quickstart', link: 'https://docs.wickra.org/Quickstart-WASM' },
          { text: 'C quickstart', link: 'https://docs.wickra.org/Quickstart-C' },
          { text: 'C# quickstart', link: 'https://docs.wickra.org/Quickstart-CSharp' },
          { text: 'Go quickstart', link: 'https://docs.wickra.org/Quickstart-Go' },
          { text: 'Java quickstart', link: 'https://docs.wickra.org/Quickstart-Java' },
          { text: 'R quickstart', link: 'https://docs.wickra.org/Quickstart-R' },
        ],
      },
      { text: 'Indicators', link: 'https://docs.wickra.org/Indicators-Overview' },
      {
        text: 'API',
        items: [
          { text: 'Rust API', link: '/api/rust' },
          { text: 'Python API', link: '/api/python' },
          { text: 'Node API', link: '/api/node' },
          { text: 'WASM API', link: '/api/wasm' },
          { text: 'C API', link: '/api/c' },
          { text: 'C# API', link: '/api/csharp' },
          { text: 'Go API', link: '/api/go' },
          { text: 'Java API', link: '/api/java' },
          { text: 'R API', link: '/api/r' },
        ],
      },
      {
        text: 'Links',
        items: [
          { text: 'crates.io', link: 'https://crates.io/crates/wickra' },
          { text: 'PyPI', link: 'https://pypi.org/project/wickra/' },
          { text: 'npm', link: 'https://www.npmjs.com/package/wickra' },
          { text: 'NuGet', link: 'https://www.nuget.org/packages/Wickra' },
          { text: 'Maven Central', link: 'https://central.sonatype.com/artifact/org.wickra/wickra' },
          { text: 'Go module', link: 'https://pkg.go.dev/github.com/wickra-lib/wickra-go/v2' },
          { text: 'r-universe', link: 'https://wickra-lib.r-universe.dev' },
        ],
      },
      {
        text: 'Ecosystem',
        items: [
          {
            text: 'Core',
            items: [
              { text: 'Wickra', link: 'https://wickra.org' },
              { text: 'Docs', link: 'https://docs.wickra.org' },
              { text: 'Live demo', link: 'https://live.wickra.org' },
            ],
          },
          {
            text: 'Data',
            items: [
              { text: 'Exchange', link: 'https://exchange.wickra.org' },
              { text: 'Synth', link: 'https://synth.wickra.org' },
              { text: 'Time Machine', link: 'https://timemachine.wickra.org' },
              { text: 'Genome', link: 'https://genome.wickra.org' },
              { text: 'Feature Store', link: 'https://feature-store.wickra.org' },
            ],
          },
          {
            text: 'Research',
            items: [
              { text: 'Backtest', link: 'https://backtest.wickra.org' },
              { text: 'Screener', link: 'https://screener.wickra.org' },
              { text: 'Darwin', link: 'https://darwin.wickra.org' },
              { text: 'Gym', link: 'https://gym.wickra.org' },
              { text: 'Impact', link: 'https://impact.wickra.org' },
            ],
          },
          {
            text: 'Trust',
            items: [
              { text: 'Verify', link: 'https://verify.wickra.org' },
              { text: 'Proof', link: 'https://proof.wickra.org' },
              { text: 'ZK', link: 'https://zk.wickra.org' },
              { text: 'Strategy-CI', link: 'https://strategy-ci.wickra.org' },
              { text: 'Benchmark', link: 'https://benchmark.wickra.org' },
            ],
          },
          {
            text: 'Surface',
            items: [
              { text: 'Terminal', link: 'https://terminal.wickra.org' },
              { text: 'X-Ray', link: 'https://xray.wickra.org' },
              { text: 'Radar', link: 'https://radar.wickra.org' },
              { text: 'Copilot', link: 'https://copilot.wickra.org' },
              { text: 'Shazam', link: 'https://shazam.wickra.org' },
            ],
          },
          {
            text: 'Edge',
            items: [
              { text: 'Compile', link: 'https://compile.wickra.org' },
              { text: 'Embed', link: 'https://embed.wickra.org' },
              { text: 'Pico', link: 'https://pico.wickra.org' },
            ],
          },
        ],
      },
      {
        text: 'v2.2.1',
        items: [
          { text: 'Release notes', link: 'https://github.com/wickra-lib/wickra/releases' },
          { text: 'Changelog', link: 'https://github.com/wickra-lib/wickra/blob/main/CHANGELOG.md' },
          { text: 'Docs', link: 'https://docs.wickra.org/' },
          { text: 'docs.rs', link: 'https://docs.rs/wickra/latest/wickra/' },
        ],
      },
    ],

    sidebar: {
      '/api/': [
        {
          text: 'Bindings',
          items: [
            { text: 'Rust API', link: '/api/rust' },
            { text: 'Python API', link: '/api/python' },
            { text: 'Node API', link: '/api/node' },
            { text: 'WASM API', link: '/api/wasm' },
            { text: 'C API', link: '/api/c' },
            { text: 'C# API', link: '/api/csharp' },
            { text: 'Go API', link: '/api/go' },
            { text: 'Java API', link: '/api/java' },
            { text: 'R API', link: '/api/r' },
          ],
        },
        {
          text: 'More',
          items: [
            { text: 'Live demo', link: '/demo' },
            { text: 'Benchmarks', link: '/benchmarks' },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/wickra-lib/wickra' },
    ],

    // The footer is rendered by a custom component (theme/SiteFooter.vue via
    // the layout-bottom slot) so it can carry the badge row + the per-page
    // "Updated" date, which a static themeConfig.footer string cannot.

    search: {
      provider: 'local',
    },

    outline: {
      level: [2, 3],
      label: 'On this page',
    },

    lastUpdated: {
      text: 'Updated',
      formatOptions: { dateStyle: 'medium' },
    },
  },

  markdown: {
    // No permalink anchor in the H1: its zero-width-space symbol became part of
    // the heading text that search engines read.
    anchor: { level: [2, 3, 4, 5, 6] },
    theme: { light: 'github-light', dark: 'github-dark' },
    lineNumbers: false,
  },

  vite: {
    resolve: {
      // The home page's root as a <main> landmark (theme/HomeMain.vue).
      alias: [
        {
          find: /^.*\/VPHome\.vue$/,
          replacement: fileURLToPath(new URL('./theme/HomeMain.vue', import.meta.url)),
        },
      ],
    },
    // wickra-wasm is a wasm-pack `--target bundler` build: its JS glue does
    // `import * as wasm from './wickra_wasm_bg.wasm'` and expects the bundler
    // to instantiate the module and expose its exports. vite-plugin-wasm does
    // exactly that (the previous `assetsInclude: ['**/*.wasm']` made Vite hand
    // back the asset URL instead, so `wasm.__wbindgen_*` was undefined and the
    // demo failed with "__wbindgen_add_to_stack_pointer is not a function").
    // vite-plugin-top-level-await is required because the wasm init the plugin
    // emits uses top-level await.
    plugins: [wasm(), topLevelAwait()],
    optimizeDeps: {
      // esbuild's dep pre-bundling can't follow the .wasm ESM import, so keep
      // wickra-wasm out of it and let vite-plugin-wasm handle it on demand.
      exclude: ['wickra-wasm'],
    },
    server: {
      fs: {
        // Allow VitePress to serve files from the workspace root if needed.
        allow: ['..'],
      },
    },
  },
})
