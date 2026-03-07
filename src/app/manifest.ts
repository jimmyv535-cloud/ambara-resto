import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Ambara Resto',
    short_name: 'Ambara',
    description: 'Restoran tradisional modern dengan suasana elegan dan hangat.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#863F24',
    icons: [
      {
        src: 'https://i.imgur.com/x6SPOOI.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: 'https://i.imgur.com/x6SPOOI.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
