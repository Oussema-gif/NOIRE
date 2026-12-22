import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build } from 'vite'

const output = resolve('.work/demos')
await mkdir(output, { recursive: true })
const temp = await mkdtemp(output + '/stage-')

function pack(folder, name) {
  const zip = name + '.zip'
  // Always start fresh so old files can't survive a rebuild.
  execFileSync('zip', ['-q', '-r', '../' + zip, name], { cwd: folder })
  return copyFile(temp + '/' + zip, output + '/' + zip)
}

try {
  const textures = {}
  for (const scent of ['oud', 'veil', 'rouge']) {
    for (const variant of ['glass', 'print']) {
      const file = scent + '-' + variant + '.webp'
      textures[file] = 'data:image/webp;base64,' + (await readFile('public/media/' + file, 'base64'))
    }
  }
  const collection = temp + '/collection'
  const app = collection + '/NOIRE-Collection'
  await build({
    configFile: false,
    base: './',
    mode: 'offline',
    build: { outDir: app, assetsInlineLimit: 32000, modulePreload: false },
  })
  // The application is one self-contained JS bundle. A classic deferred
  // script can be loaded from disk without a module server or CORS headers.
  await writeFile(app + '/assets/glass.js', 'const offlineGlass = ' + JSON.stringify(textures))
  const page = await readFile(app + '/index.html', 'utf8')
  const offline = page
    .replace(
      '<script type="module" crossorigin src=',
      '<script defer src="./assets/glass.js"></script>\n    <script defer src=',
    )
    .replace('<link rel="stylesheet" crossorigin href=', '<link rel="stylesheet" href=')
    .replaceAll('src="/media/', 'src="./media/')
  if (!offline.includes('<script defer src="./assets/index-') || offline.includes('type="module"')) {
    throw new Error('Check the offline entry point after the Vite build')
  }
  await writeFile(app + '/index.html', offline)
  await pack(collection, 'NOIRE-Collection')

  const comparison = temp + '/comparison'
  const viewer = comparison + '/NOIRE-Comparison'
  for (const era of ['before', 'after']) {
    await mkdir(viewer + '/' + era, { recursive: true })
    for (const width of [1280, 390]) {
      for (const suffix of ['.webm', '-hero.jpg']) {
        const path = era + '/' + width + suffix
        await copyFile('docs/refinement/' + path, viewer + '/' + path)
      }
    }
  }
  const html = await readFile('docs/refinement/compare.html', 'utf8')
  await writeFile(viewer + '/index.html', html.replace('../film/noire-reel.mp4', 'noire-reel.mp4'))
  await copyFile('docs/film/noire-reel.mp4', viewer + '/noire-reel.mp4')
  await copyFile('public/NOTICE.txt', viewer + '/NOTICE.txt')
  await pack(comparison, 'NOIRE-Comparison')
  console.log('Offline demos written to', output)
} finally {
  await rm(temp, { recursive: true, force: true })
}
