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

  return [internetExplorerRedirect, ...vercelAppToCanonical]
}

export default redirects
