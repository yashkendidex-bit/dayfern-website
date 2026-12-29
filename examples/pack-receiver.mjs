// node examples/pack-receiver.mjs <Blender output directory>
import sharp from 'sharp'
import { join } from 'node:path'
const frames = Array.from({ length: 30 }, (_, i) => ({
  input: join(process.argv[2], 'receiver-' + String(i).padStart(2, '0') + '.webp'),
  left: (i % 6) * 240,
  top: Math.floor(i / 6) * 240,
}))
await sharp({ create: { width: 1440, height: 1200, channels: 4, background: '#0000' } })
  .composite(frames)
  .webp({ quality: 90 })
  .toFile('public/studio/receiver.webp')
