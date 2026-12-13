
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(
  'public/assets/scenes/memories'
)

const categories = [
  'childhood',
  'siblings',
  'family',
  'achievements',
  'portraits',
  'funny',
  'videos',
]

const imageExtensions = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
]

const videoExtensions = [
  '.mp4',
  '.webm',
]

const memories = {}

for (const category of categories) {
  const folder = path.join(root, category)

  if (!fs.existsSync(folder)) {
    memories[category] = []
    continue
  }

  memories[category] = fs
    .readdirSync(folder, { withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => entry.name)
    .sort((a, b) =>
      a.localeCompare(b, undefined, {
        numeric: true,
      })
    )
    .filter(file => {
      const ext = path.extname(file).toLowerCase()

      return (
        imageExtensions.includes(ext) ||
        videoExtensions.includes(ext)
      )
    })
    .map(file => ({
      src: `assets/scenes/memories/${category}/${encodeURIComponent(file)}`,
      type: videoExtensions.includes(
        path.extname(file).toLowerCase()
      )
        ? 'video'
        : 'image',
    }))

  console.log(
    `${category}: ${memories[category].length} files`
  )
}

fs.mkdirSync(root, { recursive: true })

fs.writeFileSync(
  path.join(root, 'manifest.json'),
  JSON.stringify(memories, null, 2)
)

console.log('\nMemories manifest generated successfully!')
