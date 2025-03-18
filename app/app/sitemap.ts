import { MetadataRoute } from 'next'
 
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://sketchconnect.vercel.app',
      lastModified: new Date(),
      changeFrequency: 'never',
      priority: 1,
    },
    {
      url: 'https://sketchconnect.vercel.app/game',
      lastModified: new Date(),
      changeFrequency: 'never',
      priority: 0.9,
    }
  ]
}