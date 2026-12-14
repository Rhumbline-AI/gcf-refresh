const redirects = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header',
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  // The production *.vercel.app alias still serves the same app as www. Keep
  // the path so old POV / shared links land on the matching gcfactory.com URL.
  const vercelAppHost = {
    type: 'host',
    value: 'gcf-refresh-2026.vercel.app',
  }

  const vercelAppToCanonical = [
    {
      source: '/',
      has: [vercelAppHost],
      destination: 'https://www.gcfactory.com/',
      permanent: true,
    },
    {
      source: '/:path*',
      has: [vercelAppHost],
      destination: 'https://www.gcfactory.com/:path*',
      permanent: true,
    },
  ]

  // Case studies live at /work/*; /projects/* was a duplicate that got indexed.
  // The template's /posts listing is superseded by the curated /pov page.
  const canonicalPaths = [
    { source: '/projects/:slug', destination: '/work/:slug', permanent: true },
    { source: '/posts', destination: '/pov', permanent: true },
    { source: '/posts/page/:pageNumber', destination: '/pov', permanent: true },
    { source: '/pages-sitemap.xml', destination: '/sitemap.xml', permanent: true },
    { source: '/posts-sitemap.xml', destination: '/sitemap.xml', permanent: true },
  ]

  return [internetExplorerRedirect, ...vercelAppToCanonical, ...canonicalPaths]
}

export default redirects
