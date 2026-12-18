import { readdir, stat, mkdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const source = path.resolve('public/uploads')
const output = path.resolve('public/generated')
await mkdir(output, { recursive: true })
const files = (await readdir(source)).filter(file => /\.(jpe?g|png|webp)$/i.test(file))
async function generate(file) {
  const input = path.join(source, file), modified = (await stat(input)).mtimeMs
  const base = path.parse(file).name
  for (const width of [480, 960, 1440]) {
    for (const format of ['webp', 'avif']) {
      const target = path.join(output, `${base}-${width}.${format}`)
      const current = await stat(target).catch(() => null)
      if (current && current.mtimeMs >= modified) continue
      let pipeline = sharp(input).rotate().resize({ width })
      pipeline = format === 'avif' ? pipeline.avif({ quality: 48, effort: 1 }) : pipeline.webp({ quality: 78 })
      await pipeline.toFile(target)
    }
  }
}
for (let i = 0; i < files.length; i += 3) await Promise.all(files.slice(i, i + 3).map(generate))
console.log(`Prepared responsive images for ${files.length} originals.`)
