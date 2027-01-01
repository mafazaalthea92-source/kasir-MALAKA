{
  "id": "/",
  "name": "KopiKita - POS & Cafe Management",
  "short_name": "KopiKita",
  "description": "Aplikasi Kasir (POS), Kalkulator HPP, dan Manajemen Kafe Modern",
  "lang": "id",
  "dir": "ltr",
  "start_url": "/?source=pwa",
  "scope": "/",
  "display": "standalone",
  "display_override": ["standalone", "minimal-ui"],
  "orientation": "any",
  "background_color": "#f4f7f6",
  "theme_color": "#0a5c5b",
  "categories": ["business", "finance", "productivity"],
  "prefer_related_applications": false,
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icon-maskable-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icon.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "any"
    }
  ],
  "shortcuts": [
    {
      "name": "Kasir (POS)",
      "short_name": "Kasir",
      "description": "Langsung buka layar transaksi kasir",
      "url": "/?view=pos",
      "icons": [
        {
          "src": "/icon-192.png",
          "sizes": "192x192",
          "type": "image/png"
        }
      ]
    },
    {
      "name": "Riwayat Transaksi",
      "short_name": "Transaksi",
      "description": "Lihat transaksi & tutup buku harian",
      "url": "/?view=reports",
      "icons": [
        {
          "src": "/icon-192.png",
          "sizes": "192x192",
          "type": "image/png"
        }
      ]
    }
  ]
}