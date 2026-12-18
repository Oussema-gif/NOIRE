import { defineConfig } from 'vite'

// Keep the private launch desk out of local development requests as well as dist.
export default defineConfig({
  server: {
    fs: {
      deny: [
        '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml',
        '**/.git/**', '**/commercial/**', '**/.work/**', '**/*.zip',
      ],
    },
  },
  plugins: [{
    name: 'share-origin',
    apply: 'build',
    transformIndexHtml(html) {
      const origin = process.env.SITE_ORIGIN || (process.env.NETLIFY && process.env.URL)
      if (!origin) return html
      const url = new URL(origin)
      if (url.protocol !== 'https:' || url.href !== url.origin + '/') {
        throw new Error('Expected a public HTTPS origin for sharing')
      }
      return html.replaceAll('content="/noire-share.jpg"', `content="${url.origin}/noire-share.jpg"`)
        .replace('</head>', `<meta property="og:url" content="${url.origin}/" />\n  </head>`)
    },
  }],
})
