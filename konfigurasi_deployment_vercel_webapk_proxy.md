{
  "version": 2,
  "cleanUrls": true,
  "headers": [
    {
      "source": "/sw.js",
      "headers": [
        { "key": "Cache-Control", "value": "no-cache, no-store, must-revalidate" },
        { "key": "Service-Worker-Allowed", "value": "/" }
      ]
    },
    {
      "source": "/manifest.json",
      "headers": [
        { "key": "Content-Type", "value": "application/manifest+json; charset=utf-8" },
        { "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" }
      ]
    },
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "SAMEORIGIN" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ],
  "rewrites": [
    { "source": "/icon-192.png", "destination": "/api/icon?size=192&maskable=0" },
    { "source": "/icon-512.png", "destination": "/api/icon?size=512&maskable=0" },
    { "source": "/icon-maskable-512.png", "destination": "/api/icon?size=512&maskable=1" },
    { "source": "/apple-touch-icon.png", "destination": "/api/icon?size=180&maskable=1" },
    { "source": "/api/(.*)", "destination": "/api/$1" },
    { "source": "/((?!api/|sw\\.js|manifest\\.json|icon\\.svg|icon-192\\.png|icon-512\\.png|icon-maskable-512\\.png|apple-touch-icon\\.png|favicon\\.ico).*)", "destination": "/index.html" }
  ]
}