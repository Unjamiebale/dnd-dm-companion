// Renders public/icon.svg into the PNG sizes iOS and the web manifest need.
// Run with: npm run icons
import sharp from 'sharp'

const sizes = [
  ['apple-touch-icon.png', 180],
  ['pwa-192.png', 192],
  ['pwa-512.png', 512],
]

for (const [name, size] of sizes) {
  await sharp('public/icon.svg').resize(size, size).png().toFile(`public/${name}`)
  console.log(`public/${name}`)
}
